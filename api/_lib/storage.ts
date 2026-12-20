import fs from 'node:fs/promises';
import path from 'node:path';
import { ConfigError } from './auth.js';

/**
 * Onde as alterações do painel são gravadas.
 *
 * - Produção (Vercel): commit no repositório do GitHub. A Vercel percebe o commit e publica
 *   o site de novo em 1–2 minutos, então as fotos passam a fazer parte dos arquivos do site.
 *   Variáveis: GITHUB_TOKEN (token com permissão "Contents: read and write" só neste
 *   repositório), GITHUB_REPO ("usuario/repositorio") e GITHUB_BRANCH (padrão "main").
 * - Computador (npm run dev, sem GITHUB_TOKEN): grava direto na pasta do projeto.
 */

export interface Change {
  message: string;
  /** Arquivos a criar ou substituir: caminho no repositório → conteúdo */
  writes: { path: string; content: Buffer | string }[];
  deletes: string[];
}

export interface Storage {
  mode: 'github' | 'local';
  /** Executa `build` sobre o estado atual; repete se outra alteração chegar ao mesmo tempo. */
  apply(build: (readJson: (p: string) => Promise<unknown>) => Promise<Change>): Promise<void>;
}

export function getStorage(): Storage {
  if (process.env.GITHUB_TOKEN) return githubStorage();
  if (process.env.VERCEL) throw new ConfigError('GITHUB_TOKEN não configurado na Vercel.');
  return localStorage();
}

/* ---------------------------- Pasta local ---------------------------- */

function localStorage(): Storage {
  const root = process.cwd();
  const safe = (p: string) => {
    const full = path.resolve(root, p);
    if (!full.startsWith(root + path.sep)) throw new Error(`Caminho inválido: ${p}`);
    return full;
  };
  return {
    mode: 'local',
    async apply(build) {
      const change = await build(async (p) => JSON.parse(await fs.readFile(safe(p), 'utf8')));
      // Imagens primeiro e JSON por último: no npm run dev, o JSON é o que recarrega a página.
      const ordered = [...change.writes].sort((a, b) => Number(a.path.endsWith('.json')) - Number(b.path.endsWith('.json')));
      for (const w of ordered) {
        await fs.mkdir(path.dirname(safe(w.path)), { recursive: true });
        await fs.writeFile(safe(w.path), w.content);
      }
      for (const d of change.deletes) await fs.rm(safe(d), { force: true });
    },
  };
}

/* ------------------------------ GitHub ------------------------------- */

function githubStorage(): Storage {
  const token = process.env.GITHUB_TOKEN!;
  const repo = process.env.GITHUB_REPO ?? '';
  const branch = process.env.GITHUB_BRANCH || 'main';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new ConfigError('GITHUB_REPO deve estar no formato usuario/repositorio.');

  async function gh<T>(method: string, url: string, body?: unknown): Promise<T> {
    const res = await fetch(`https://api.github.com/repos/${repo}${url}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'dryconstruct-painel',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new GitHubError(res.status, `GitHub ${method} ${url}: ${res.status} ${text.slice(0, 300)}`);
    }
    return (await res.json()) as T;
  }

  return {
    mode: 'github',
    async apply(build) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const ref = await gh<{ object: { sha: string } }>('GET', `/git/ref/heads/${branch}`);
        const head = ref.object.sha;
        const commit = await gh<{ tree: { sha: string } }>('GET', `/git/commits/${head}`);

        const change = await build(async (p) => {
          const file = await gh<{ content: string }>('GET', `/contents/${p}?ref=${head}`);
          return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
        });

        const tree: { path: string; mode: '100644'; type: 'blob'; sha: string | null }[] = [];
        for (const w of change.writes) {
          const content = Buffer.isBuffer(w.content) ? w.content : Buffer.from(w.content, 'utf8');
          const blob = await gh<{ sha: string }>('POST', '/git/blobs', {
            content: content.toString('base64'),
            encoding: 'base64',
          });
          tree.push({ path: w.path, mode: '100644', type: 'blob', sha: blob.sha });
        }
        for (const d of change.deletes) tree.push({ path: d, mode: '100644', type: 'blob', sha: null });

        const newTree = await gh<{ sha: string }>('POST', '/git/trees', { base_tree: commit.tree.sha, tree });
        const newCommit = await gh<{ sha: string }>('POST', '/git/commits', {
          message: change.message,
          tree: newTree.sha,
          parents: [head],
        });
        try {
          await gh('PATCH', `/git/refs/heads/${branch}`, { sha: newCommit.sha, force: false });
          return;
        } catch (e) {
          // 422 = o branch andou enquanto montávamos o commit: tenta de novo sobre o estado novo
          if (e instanceof GitHubError && e.status === 422 && attempt < 2) continue;
          throw e;
        }
      }
    },
  };
}

class GitHubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
