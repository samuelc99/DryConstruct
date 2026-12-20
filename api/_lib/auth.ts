import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Autenticação do painel ADD.
 *
 * Variáveis de ambiente (configure na Vercel em Settings → Environment Variables,
 * ou em .env.local para testar no computador):
 *   ADMIN_USER            usuário de acesso (ex.: dryconstruct.jeff; não diferencia maiúsculas)
 *   ADMIN_PASSWORD_HASH   hash da senha, gerado com `npm run admin:senha -- "sua senha"`
 *   ADMIN_SESSION_SECRET  texto aleatório longo (32+ caracteres), assina as sessões
 *
 * A senha nunca fica no código nem no navegador: só o hash fica no servidor.
 */

const SESSION_HOURS = 8;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  // Separador ":" (e não "$") para não ser interpretado como variável em arquivos .env
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [kind, saltHex, hashHex] = stored.split(':');
  if (kind !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET ?? '';
  if (s.length < 32) throw new ConfigError('ADMIN_SESSION_SECRET ausente ou curto demais (mínimo 32 caracteres).');
  return s;
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function createSession(user: string): { token: string; expires: number } {
  const expires = Date.now() + SESSION_HOURS * 3600_000;
  const payload = Buffer.from(JSON.stringify({ sub: user, exp: expires })).toString('base64url');
  return { token: `${payload}.${sign(payload)}`, expires };
}

export function verifySession(header: string | null): boolean {
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp: number };
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

export function adminCredentials(): { user: string; hash: string } {
  const user = (process.env.ADMIN_USER ?? '').trim().toLowerCase();
  const hash = (process.env.ADMIN_PASSWORD_HASH ?? '').trim();
  if (!user || !hash) throw new ConfigError('ADMIN_USER ou ADMIN_PASSWORD_HASH não configurados.');
  return { user, hash };
}

/** Erro de configuração do servidor (variável de ambiente faltando). */
export class ConfigError extends Error {}

/**
 * Limite simples de tentativas de login por IP (em memória, por instância do servidor).
 * Não substitui uma senha forte, mas atrapalha tentativas em sequência.
 */
const attempts = new Map<string, { count: number; until: number }>();
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60_000;

export function isLocked(ip: string): boolean {
  const a = attempts.get(ip);
  return !!a && a.count >= MAX_FAILS && a.until > Date.now();
}

export function registerFailure(ip: string): void {
  const a = attempts.get(ip);
  const fresh = !a || a.until < Date.now();
  attempts.set(ip, { count: fresh ? 1 : a.count + 1, until: Date.now() + LOCK_MS });
}

export function clearFailures(ip: string): void {
  attempts.delete(ip);
}
