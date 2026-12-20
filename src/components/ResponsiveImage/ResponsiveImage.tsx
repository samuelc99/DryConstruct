import { resolveImage } from '../../data/images';
import type { UploadInfo } from '../../content/schema';

interface ResponsiveImageProps {
  /** Nome da imagem (pipeline em public/images ou, com `upload`, enviada pelo painel). */
  name: string;
  upload?: UploadInfo;
  /** Endereço local temporário (foto recém-enviada, enquanto o site é publicado de novo). */
  preview?: string;
  alt: string;
  /** Atributo `sizes` — descreva a largura ocupada pela imagem em cada breakpoint. */
  sizes?: string;
  className?: string;
  /** Imagens acima da dobra: carregamento imediato e prioridade alta. */
  priority?: boolean;
}

export function ResponsiveImage({
  name,
  upload,
  preview,
  alt,
  sizes = '100vw',
  className = '',
  priority = false,
}: ResponsiveImageProps) {
  if (preview) {
    return <img src={preview} alt={alt} decoding="async" className={className} />;
  }
  const image = resolveImage(name, upload);
  if (!image) return null;
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      alt={alt}
      width={1600}
      height={Math.round(1600 / image.ratio)}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
    />
  );
}
