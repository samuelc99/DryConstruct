import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { paths } from '../../config/routes';
import { useAdmin } from '../../admin/adminContext';
import type { Service } from '../../data/services';
import { ResponsiveImage } from '../ResponsiveImage/ResponsiveImage';
import { SourceTag } from '../SourceTag/SourceTag';

/** Card de serviço: imagem 4:3, categoria, título, descrição e link. O card inteiro é clicável. */
export function ServiceCard({ service, wideOnTablet = false }: { service: Service; /** No tablet, quando ocupa 2 colunas, vira horizontal */ wideOnTablet?: boolean }) {
  const href = `${paths.services}#${service.anchor}`;
  const cover = useAdmin().cover(service.id);
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-lg ${wideOnTablet ? 'md:flex-row lg:flex-col' : ''} border border-borda bg-white transition-[box-shadow,transform] duration-300 ease-[var(--ease-suave)] hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgb(16_44_64/0.45)]`}>
      <div className={`relative aspect-[4/3] overflow-hidden bg-gesso ${wideOnTablet ? 'md:w-1/2 md:shrink-0 lg:w-auto' : ''}`}>
        <ResponsiveImage
          name={cover.image}
          upload={cover.upload}
          preview={cover.preview}
          alt={cover.alt}
          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
          className="img-zoom size-full object-cover"
        />
        <SourceTag real={cover.real} className="absolute bottom-3 left-3" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-aux font-semibold text-verde-700">{service.category}</p>
        <h3 className="mt-2 text-h3 text-marinho-900">
          <Link to={href} className="after:absolute after:inset-0 after:content-['']">
            {service.name}
          </Link>
        </h3>
        <p className="mt-3 text-[0.9375rem] text-tinta-suave">{service.summary}</p>
        <span className="link-acao mt-auto pt-6" aria-hidden="true">
          Conhecer serviço
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
