import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { UploadInfo } from '../../content/schema';
import { ResponsiveImage } from '../ResponsiveImage/ResponsiveImage';

interface LightboxProps {
  image: string | null;
  upload?: UploadInfo;
  preview?: string;
  alt: string;
  caption?: ReactNode;
  onClose: () => void;
}

/** Visualização ampliada de uma foto, usando <dialog> nativo (foco e Esc gerenciados pelo navegador). */
export function Lightbox({ image, upload, preview, alt, caption, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (image && !dialog.open) dialog.showModal();
    if (!image && dialog.open) dialog.close();
  }, [image]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={alt}
      className="m-auto max-h-[100dvh] w-full max-w-6xl bg-transparent p-3 backdrop:bg-marinho-950/90 sm:p-6"
    >
      {image && (
        <figure className="relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-2 right-2 z-10 inline-flex size-12 items-center justify-center rounded-full bg-marinho-950/80 text-white transition-colors hover:bg-marinho-950"
            aria-label="Fechar foto ampliada"
          >
            <X className="size-6" />
          </button>
          <ResponsiveImage
            name={image}
            upload={upload}
            preview={preview}
            alt={alt}
            sizes="(min-width: 1200px) 1152px, 100vw"
            className="max-h-[80dvh] w-full object-contain"
          />
          {caption && <figcaption className="mt-3 text-white/85">{caption}</figcaption>}
        </figure>
      )}
    </dialog>
  );
}
