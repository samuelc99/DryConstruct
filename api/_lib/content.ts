import { randomBytes } from 'node:crypto';
import {
  collections,
  contentFile,
  coversFile,
  galleryCollections,
  ORIGINAL_COVERS,
  originalCovers,
  inspirationCategories,
  limits,
  uploadPath,
  type Collection,
  type Covers,
  type GalleryCollection,
  type ContentItem,
  type GalleryItem,
  type Inspiration,
  type UploadInfo,
} from '../../src/content/schema.js';
import type { Change, Storage } from './storage.js';

/** Erro de dados enviados (vira resposta 400 com a mensagem). */
export class InputError extends Error {}

const collectionNames: Record<Collection, string> = {
  drywall: 'Galeria Drywall',
  'steel-frame': 'Galeria Steel Frame',
  'forro-removivel': 'Galeria Forros removíveis',
  inspiracoes: 'Inspirações',
};

/* ----------------------------- Validação ----------------------------- */

function text(value: unknown, max: number, field: string, required = true): string {
  // Troca caracteres de controle (quebras de linha, tabulações…) por espaço
  const s = typeof value === 'string' ? [...value].map((ch) => (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? ' ' : ch)).join('').replace(/\s+/g, ' ').trim() : '';
  if (required && !s) throw new InputError(`Preencha o campo "${field}".`);
  if (s.length > max) throw new InputError(`O campo "${field}" aceita até ${max} caracteres.`);
  return s;
}

function asCollection(value: unknown): Collection {
  if (typeof value === 'string' && (collections as readonly string[]).includes(value)) return value as Collection;
  throw new InputError('Galeria inválida.');
}

const isWebp = (b: Buffer) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
const isJpeg = (b: Buffer) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

interface IncomingFile {
  width: unknown;
  data: unknown;
}

function decodeFiles(files: unknown, format: UploadInfo['format']): { width: number; data: Buffer }[] {
  if (!Array.isArray(files) || files.length < 1 || files.length > limits.widths.length) {
    throw new InputError('Arquivos da foto inválidos.');
  }
  const out = (files as IncomingFile[]).map((f) => {
    const width = Number(f.width);
    if (!Number.isInteger(width) || width < 120 || width > limits.maxWidth) throw new InputError('Largura de foto inválida.');
    if (typeof f.data !== 'string') throw new InputError('Arquivo de foto inválido.');
    const data = Buffer.from(f.data, 'base64');
    if (data.length > limits.maxFileBytes) throw new InputError('Foto grande demais.');
    if (!(format === 'webp' ? isWebp(data) : isJpeg(data))) throw new InputError('O arquivo enviado não é uma imagem válida.');
    return { width, data };
  });
  const widths = out.map((f) => f.width);
  if (new Set(widths).size !== widths.length) throw new InputError('Larguras repetidas.');
  return out.sort((a, b) => a.width - b.width);
}

function newId(collection: Collection): string {
  return `${collection}-${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`;
}

/* ------------------------------ Operações ----------------------------- */

interface IncomingItem {
  alt?: unknown;
  real?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
  ratio?: unknown;
  format?: unknown;
  files?: unknown;
}

export async function addItems(storage: Storage, body: { collection?: unknown; items?: unknown }): Promise<ContentItem[]> {
  const collection = asCollection(body.collection);
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > limits.maxPhotosPerSend) {
    throw new InputError(`Envie de 1 a ${limits.maxPhotosPerSend} fotos por vez.`);
  }

  // Valida tudo antes de gravar qualquer coisa
  const prepared = (body.items as IncomingItem[]).map((raw) => {
    const format: UploadInfo['format'] = raw.format === 'jpg' ? 'jpg' : 'webp';
    const files = decodeFiles(raw.files, format);
    const ratio = Number(raw.ratio);
    if (!(ratio > 0.2 && ratio < 5)) throw new InputError('Proporção da foto inválida.');
    const id = newId(collection);
    const upload: UploadInfo = { widths: files.map((f) => f.width), ratio: Math.round(ratio * 10000) / 10000, format };

    let item: ContentItem;
    if (collection === 'inspiracoes') {
      const category = String(raw.category ?? '');
      if (!inspirationCategories.some((c) => c.id === category)) throw new InputError('Escolha uma categoria.');
      const title = text(raw.title, limits.title, 'Título');
      item = {
        id,
        title,
        category: category as Inspiration['category'],
        description: text(raw.description, limits.description, 'Descrição', false),
        image: id,
        alt: text(raw.alt, limits.alt, 'Descrição da imagem', false) || title,
        upload,
      } satisfies Inspiration;
    } else {
      item = {
        id,
        image: id,
        alt: text(raw.alt, limits.alt, 'Descrição da foto'),
        real: raw.real !== false,
        upload,
      } satisfies GalleryItem;
    }
    return { item, files, format };
  });

  await storage.apply(async (readJson) => {
    const file = contentFile(collection);
    const data = await readJson(file);
    const list = listOf(data, collection);
    const room = limits.maxPerCollection - list.length;
    if (prepared.length > room) {
      throw new InputError(
        room <= 0
          ? `${collectionNames[collection]} já tem ${limits.maxPerCollection} fotos, o limite. Remova alguma antes de adicionar.`
          : `${collectionNames[collection]} só tem espaço para mais ${room} ${room === 1 ? 'foto' : 'fotos'} (limite de ${limits.maxPerCollection}).`,
      );
    }
    list.push(...prepared.map((p) => p.item));
    const writes: Change['writes'] = [{ path: file, content: JSON.stringify(data, null, 2) + '\n' }];
    for (const p of prepared) {
      for (const f of p.files) writes.push({ path: uploadPath(p.item.image, f.width, p.format), content: f.data });
    }
    const n = prepared.length;
    return {
      message: `${collectionNames[collection]}: adiciona ${n} ${n === 1 ? 'foto' : 'fotos'} pelo painel`,
      writes,
      deletes: [],
    };
  });

  return prepared.map((p) => p.item);
}

export async function removeItem(storage: Storage, body: { collection?: unknown; id?: unknown }): Promise<void> {
  const collection = asCollection(body.collection);
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) throw new InputError('Foto não informada.');

  await storage.apply(async (readJson) => {
    const file = contentFile(collection);
    const data = await readJson(file);
    const list = listOf(data, collection);
    const index = list.findIndex((i) => i.id === id);
    if (index === -1) throw new InputError('Essa foto já foi removida.');
    const [removed] = list.splice(index, 1);
    // Só apaga arquivos de fotos enviadas pelo painel (as originais do site ficam guardadas)
    // e nunca os de uma foto que esteja sendo usada como capa de um serviço.
    const covers = (await readJson(coversFile)) as Covers;
    const usedAsCover = Object.values(covers).some((cv) => cv.image === removed.image);
    const deletes = removed.upload && !usedAsCover ? uploadFiles(removed) : [];
    const label = 'title' in removed ? removed.title : removed.alt;
    return {
      message: `${collectionNames[collection]}: remove "${label.slice(0, 60)}" pelo painel`,
      writes: [{ path: file, content: JSON.stringify(data, null, 2) + '\n' }],
      deletes,
    };
  });
}

function uploadFiles(item: { image: string; upload?: UploadInfo }): string[] {
  return item.upload ? item.upload.widths.map((w) => uploadPath(item.image, w, item.upload!.format)) : [];
}

function asService(value: unknown): GalleryCollection {
  if (typeof value === 'string' && (galleryCollections as readonly string[]).includes(value)) return value as GalleryCollection;
  throw new InputError('Serviço inválido.');
}

/**
 * Troca a imagem principal (capa) de um serviço por uma foto já existente:
 * de qualquer galeria de serviço ou uma das imagens originais.
 */
export async function setCover(
  storage: Storage,
  body: { service?: unknown; collection?: unknown; id?: unknown },
): Promise<GalleryItem> {
  const service = asService(body.service);
  const id = typeof body.id === 'string' ? body.id : '';
  let chosen: GalleryItem | undefined;

  await storage.apply(async (readJson) => {
    const galleries = (await readJson(contentFile('drywall'))) as Record<GalleryCollection, GalleryItem[]>;
    chosen =
      body.collection === ORIGINAL_COVERS
        ? Object.values(originalCovers).find((cv) => cv.id === id)
        : galleries[asService(body.collection)]?.find((g) => g.id === id);
    if (!chosen) throw new InputError('Essa foto não está mais disponível. Recarregue a página.');

    const covers = (await readJson(coversFile)) as Covers;
    const previous = covers[service];
    const { id: cid, image, alt, real, upload } = chosen;
    covers[service] = upload ? { id: cid, image, alt, real, upload } : { id: cid, image, alt, real };

    // Uma capa antiga enviada pelo painel que não está mais em nenhuma galeria nem em
    // outra capa deixaria arquivos perdidos: eles são apagados junto com a troca.
    const stillUsed = [...Object.values(covers), ...Object.values(galleries).flat()].some(
      (item) => item.image === previous?.image,
    );
    return {
      message: `Capa ${collectionNames[service].replace('Galeria ', '')}: troca a imagem pelo painel`,
      writes: [{ path: coversFile, content: JSON.stringify(covers, null, 2) + '\n' }],
      deletes: previous?.upload && !stillUsed ? uploadFiles(previous) : [],
    };
  });

  return chosen!;
}

function listOf(data: unknown, collection: Collection): ContentItem[] {
  if (collection === 'inspiracoes') {
    if (!Array.isArray(data)) throw new Error('inspiracoes.json inválido');
    return data as ContentItem[];
  }
  const record = data as Record<string, ContentItem[]>;
  if (!record || typeof record !== 'object') throw new Error('galerias.json inválido');
  record[collection] ??= [];
  return record[collection];
}
