import manifest from './image-manifest.json';
import type { UploadInfo } from '../content/schema';

/** Nome de uma imagem processada por `npm run images` (arquivo em assets-src/, sem extensão). */
export type ImageName = keyof typeof manifest;

export interface ImageInfo {
  widths: number[];
  ratio: number;
}

export function getImage(name: ImageName): ImageInfo {
  return manifest[name] as ImageInfo;
}

/**
 * Resolve qualquer imagem do site: do pipeline (public/images/*.webp) ou enviada pelo painel
 * (public/uploads/*). Retorna null se a imagem não existir, para a página não quebrar.
 */
export function resolveImage(
  name: string,
  upload?: UploadInfo,
): { ratio: number; src: string; srcSet: string } | null {
  let widths: number[];
  let ratio: number;
  let url: (w: number) => string;
  if (upload) {
    ({ widths, ratio } = upload);
    url = (w) => `/uploads/${name}-${w}.${upload.format}`;
  } else {
    const info = (manifest as Record<string, ImageInfo | undefined>)[name];
    if (!info) return null;
    ({ widths, ratio } = info);
    url = (w) => `/images/${name}-${w}.webp`;
  }
  const preferred = widths.find((w) => w >= 960) ?? widths[widths.length - 1];
  return { ratio, src: url(preferred), srcSet: widths.map((w) => `${url(w)} ${w}w`).join(', ') };
}

export function imageSrcSet(name: ImageName): string {
  return resolveImage(name)!.srcSet;
}

export function imageSrc(name: ImageName, preferred = 960): string {
  const { widths } = getImage(name);
  const w = widths.find((x) => x >= preferred) ?? widths[widths.length - 1];
  return `/images/${name}-${w}.webp`;
}
