/**
 * Estrutura do conteúdo editável pelo painel (botão ADD).
 *
 * Este arquivo é compartilhado entre o site (src/) e as funções do servidor (api/):
 * não importe nada de React ou do navegador aqui.
 *
 *   src/content/galerias.json    -> galerias das seções da página Serviços
 *   src/content/inspiracoes.json -> galeria "Inspirações para o seu projeto"
 *   src/content/capas.json       -> imagem principal (capa) de cada serviço
 *   public/uploads/              -> fotos enviadas pelo painel (já otimizadas pelo navegador)
 */

export const galleryCollections = ['drywall', 'steel-frame', 'forro-removivel'] as const;
export type GalleryCollection = (typeof galleryCollections)[number];

export type Collection = GalleryCollection | 'inspiracoes';
export const collections: readonly Collection[] = [...galleryCollections, 'inspiracoes'];

export const inspirationCategories = [
  { id: 'forros', label: 'Forros rebaixados', short: 'Forros' },
  { id: 'iluminacao', label: 'Sancas e iluminação', short: 'Sancas e iluminação' },
  { id: 'paredes', label: 'Paredes, painéis e nichos', short: 'Paredes e nichos' },
  { id: 'molduras', label: 'Molduras e boiseries', short: 'Molduras' },
  { id: 'divisorias', label: 'Divisórias e escritórios', short: 'Divisórias' },
  { id: 'comerciais', label: 'Forros comerciais', short: 'Comerciais' },
  { id: 'steel-frame', label: 'Fachadas e Steel Frame', short: 'Fachadas e Steel Frame' },
] as const;
export type InspirationCategoryId = (typeof inspirationCategories)[number]['id'];

/** Foto enviada pelo painel: arquivos em /uploads/<image>-<largura>.<formato>. */
export interface UploadInfo {
  widths: number[];
  ratio: number;
  format: 'webp' | 'jpg';
}

export interface GalleryItem {
  id: string;
  /** Nome da imagem: do pipeline (public/images) ou, com `upload`, de public/uploads */
  image: string;
  alt: string;
  /** true = obra executada pela Dry Construct; false = imagem ilustrativa */
  real: boolean;
  upload?: UploadInfo;
}

export interface Inspiration {
  id: string;
  title: string;
  category: InspirationCategoryId;
  description: string;
  image: string;
  alt: string;
  upload?: UploadInfo;
}

export type ContentItem = GalleryItem | Inspiration;

/** Imagem principal de cada serviço (ao lado do texto, em Serviços e nos cards da Home). */
export const coversFile = 'src/content/capas.json';
export type Covers = Record<GalleryCollection, GalleryItem>;

/** Grupo de escolha "Imagens originais" no seletor de capa (permite voltar à capa de antes). */
export const ORIGINAL_COVERS = 'originais';
export const originalCovers: Covers = {
  drywall: {
    id: 'original-drywall',
    image: 'drywall-comercial-forro-paredes',
    alt: 'Ambiente comercial com forro e paredes em drywall durante o tratamento de juntas',
    real: true,
  },
  'steel-frame': {
    id: 'original-steel-frame',
    image: 'estrutura-steel-frame-edificio',
    alt: 'Edifício em construção com estrutura de perfis metálicos leves aparente',
    real: false,
  },
  'forro-removivel': {
    id: 'original-forro-removivel',
    image: 'forro-removivel-instalacao',
    alt: 'Forro removível com placas lisas e perfuradas instalado sobre estrutura metálica',
    real: true,
  },
};

/** Caminho (no repositório) do arquivo de conteúdo de cada coleção. */
export function contentFile(collection: Collection): string {
  return collection === 'inspiracoes' ? 'src/content/inspiracoes.json' : 'src/content/galerias.json';
}

export function uploadPath(image: string, width: number, format: UploadInfo['format']): string {
  return `public/uploads/${image}-${width}.${format}`;
}

/** Limites aplicados no navegador e conferidos de novo no servidor. */
export const limits = {
  maxPhotosPerSend: 12,
  /** Máximo de fotos em cada galeria e nas Inspirações, para o site não ficar poluído. */
  maxPerCollection: 60,
  maxWidth: 1600,
  widths: [480, 960, 1600],
  maxFileBytes: 1_500_000,
  /** Corpo de cada requisição (a Vercel aceita até 4,5 MB). */
  maxRequestBytes: 3_600_000,
  alt: 200,
  title: 80,
  description: 240,
} as const;
