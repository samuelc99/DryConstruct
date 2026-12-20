import type { ReactNode } from 'react';
import type { ImageName } from '../../data/images';
import { ResponsiveImage } from '../ResponsiveImage/ResponsiveImage';

interface PageHeroProps {
  /** Rótulo verde acima do título (ex.: "Serviços") */
  eyebrow: string;
  title: string;
  /** Trecho final do título destacado em verde */
  highlight?: string;
  intro: ReactNode;
  image: ImageName;
  imageAlt: string;
  /** Legenda curta sobre a imagem (ex.: "Imagem ilustrativa") */
  imageNote?: string;
  children?: ReactNode;
  /** Espaço extra embaixo para um bloco sobreposto (ex.: formulário) */
  overlap?: boolean;
}

/** Cabeçalho das páginas internas: texto sobre marinho + fotografia sangrando à direita. */
export function PageHero({ eyebrow, title, highlight, intro, image, imageAlt, imageNote, children, overlap }: PageHeroProps) {
  return (
    <section className="textura-linhas relative flex flex-col overflow-hidden bg-marinho-900 text-white md:block">
      {/* Fotografia: abaixo do texto no mobile, à direita no desktop */}
      <figure className="relative aspect-[16/9] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[52%] lg:w-[56%]">
        <ResponsiveImage
          name={image}
          alt={imageAlt}
          priority
          sizes="(min-width: 1024px) 56vw, (min-width: 768px) 52vw, 100vw"
          className="absolute inset-0 size-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-marinho-900 via-marinho-900/40 to-transparent md:block md:w-1/2"
        />
        {imageNote && (
          <figcaption className={`absolute right-3 rounded-full ${overlap ? 'top-3' : 'bottom-3'} bg-marinho-950/70 px-2.5 py-1 text-xs text-white/85`}>
            {imageNote}
          </figcaption>
        )}
      </figure>

      <div className={`container-site relative order-first ${overlap ? 'md:pb-32 lg:pb-40' : ''}`}>
        <div className={`py-12 md:max-w-[44%] md:py-20 lg:max-w-[40%] lg:py-24 ${overlap ? 'md:pb-0 lg:pb-0' : ''}`}>
          <p className="rotulo rotulo-claro anim-surgir">{eyebrow}</p>
          <h1 className="anim-surgir mt-5 text-h1 [animation-delay:60ms]">
            {title}
            {highlight && (
              <>
                {' '}
                <span className="text-verde-500">{highlight}</span>
              </>
            )}
          </h1>
          <div className="anim-surgir mt-5 max-w-[440px] text-lead text-white/75 [animation-delay:120ms]">{intro}</div>
          {children && <div className="anim-surgir mt-8 [animation-delay:180ms]">{children}</div>}
        </div>
      </div>
    </section>
  );
}
