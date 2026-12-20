import { Expand } from 'lucide-react';
import type { Project } from '../../data/projects';
import { getService } from '../../data/services';
import { ResponsiveImage } from '../ResponsiveImage/ResponsiveImage';
import { SourceTag } from '../SourceTag/SourceTag';

interface ProjectCardProps {
  project: Project;
  onOpen: (project: Project) => void;
  /** Peça grande do mosaico */
  large?: boolean;
  className?: string;
}

/** Obra realizada na galeria de portfólio: foto ampliável com serviço, tipo e título. */
export function ProjectCard({ project, onOpen, large = false, className = '' }: ProjectCardProps) {
  const cover = project.photos[0];
  const service = getService(project.service);
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className={`group relative isolate flex overflow-hidden rounded-lg bg-borda text-left ${className}`}
      aria-label={`Ampliar foto: ${project.title}`}
    >
      <ResponsiveImage
        name={cover.image}
        alt={cover.alt}
        sizes={large ? '(min-width: 768px) 720px, 100vw' : '(min-width: 768px) 520px, 100vw'}
        className="img-zoom absolute inset-0 -z-10 size-full object-cover"
      />
      <SourceTag real className="absolute top-4 left-4" />
      <span className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-full bg-white/90 text-marinho-900 transition-colors duration-200 group-hover:bg-verde-500">
        <Expand className="size-4" aria-hidden="true" />
      </span>
      <span className="mt-auto block w-full bg-gradient-to-t from-marinho-950/90 via-marinho-950/45 to-transparent p-5 pt-20 text-white sm:p-6">
        <span className="block text-aux font-semibold text-verde-400">
          {service.name} <span className="text-white/60">· {project.type}</span>
        </span>
        <span className={`mt-1 block font-bold tracking-tight ${large ? 'text-h3' : 'text-lg'}`}>{project.title}</span>
        {large && <span className="mt-2 hidden max-w-lg text-sm text-white/75 sm:block">{project.description}</span>}
      </span>
    </button>
  );
}
