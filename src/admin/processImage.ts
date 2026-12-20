import { limits, type UploadInfo } from '../content/schema';

export interface ProcessedImage {
  ratio: number;
  format: UploadInfo['format'];
  files: { width: number; blob: Blob }[];
  /** Endereço local da versão média, para mostrar a foto antes de o site ser publicado de novo */
  preview: string;
}

/**
 * Reduz a foto no próprio navegador e gera as versões usadas pelo site (480, 960 e 1600 px).
 * Uma foto de 4 MB do celular vira algo em torno de 300 KB, sem pesar o site.
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(`Não foi possível abrir "${file.name}". Use fotos em JPG, PNG ou WebP.`);
  }

  const sourceWidth = img.naturalWidth;
  const sourceHeight = img.naturalHeight;
  const ratio = sourceWidth / sourceHeight;
  const widths: number[] = limits.widths.filter((w) => w < sourceWidth);
  const top = Math.min(sourceWidth, limits.maxWidth);
  if (!widths.length || widths[widths.length - 1] < top) widths.push(top);

  const format: UploadInfo['format'] = (await supportsWebp()) ? 'webp' : 'jpg';
  const files: ProcessedImage['files'] = [];
  for (const width of widths) {
    const canvas = resize(img, width, Math.round(width / ratio));
    files.push({ width, blob: await toBlob(canvas, format) });
  }
  URL.revokeObjectURL(url);

  const middle = files.find((f) => f.width >= 960) ?? files[files.length - 1];
  return { ratio, format, files, preview: URL.createObjectURL(middle.blob) };
}

/** Redução em etapas (metade por vez) para a foto pequena não ficar serrilhada. */
function resize(source: CanvasImageSource & { naturalWidth: number; naturalHeight: number }, width: number, height: number) {
  let current: CanvasImageSource = source;
  let w = source.naturalWidth;
  let h = source.naturalHeight;
  while (w / 2 >= width) {
    w = Math.round(w / 2);
    h = Math.round(h / 2);
    current = draw(current, w, h);
  }
  return draw(current, width, height);
}

function draw(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}

function toBlob(canvas: HTMLCanvasElement, format: UploadInfo['format']): Promise<Blob> {
  const type = format === 'webp' ? 'image/webp' : 'image/jpeg';
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao processar a foto.'))), type, format === 'webp' ? 0.8 : 0.85),
  );
}

let webp: Promise<boolean> | undefined;
/** Alguns navegadores (Safari antigo) não geram WebP; nesses casos a foto vai em JPG. */
function supportsWebp(): Promise<boolean> {
  webp ??= new Promise((resolve) => {
    const c = document.createElement('canvas');
    c.width = c.height = 2;
    c.toBlob((b) => resolve(b?.type === 'image/webp'), 'image/webp');
  });
  return webp;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
