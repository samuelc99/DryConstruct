import { RemoveButton } from '../../admin/AdminControls';
import type { Pending } from '../../admin/adminContext';
import { categoryLabel, type Inspiration } from '../../data/inspirations';
import { inspirationMessage, whatsappLink } from '../../utils/whatsapp';
import { ResponsiveImage } from '../ResponsiveImage/ResponsiveImage';
import { WhatsAppIcon } from '../WhatsAppButton/WhatsAppIcon';

interface Props {
  item: Pending<Inspiration>;
  /** Modo administrador: mostra a lixeira sobre a referência */
  onRemove?: () => void;
  /** Peças grandes do mosaico exibem a descrição */
  large?: boolean;
  className?: string;
  sizes?: string;
}

/** Peça da galeria de inspirações: foto com categoria, título e "Quero algo parecido" (WhatsApp). */
export function InspirationCard({ item, onRemove, large = false, className = '', sizes = '(min-width: 1024px) 400px, 100vw' }: Props) {
  const category = categoryLabel(item.category);
  return (
    <article className={`group relative isolate flex overflow-hidden rounded-lg bg-borda ${className}`}>
      <ResponsiveImage name={item.image} upload={item.upload} preview={item.preview} alt={item.alt} sizes={sizes} className="img-zoom absolute inset-0 -z-10 size-full object-cover" />
      <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-tinta backdrop-blur-sm">
        Referência
      </span>
      {onRemove && <RemoveButton onClick={onRemove} label={item.title} className="absolute top-3 right-3" />}
      <div className={`mt-auto w-full bg-gradient-to-t from-marinho-950/95 via-marinho-950/60 to-transparent p-5 text-white sm:p-6 ${large ? 'pt-24' : 'pt-16 lg:p-4 lg:pt-12'}`}>
        <h3 className={`font-bold tracking-tight ${large ? 'text-h3' : 'text-lg leading-snug'}`}>{item.title}</h3>
        <p className="mt-1 text-aux font-semibold text-white/70">{category}</p>
        {large && <p className="mt-2 hidden max-w-md text-sm text-white/80 sm:block">{item.description}</p>}
        <a
          href={whatsappLink(inspirationMessage(item.title, category))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-btn font-semibold text-marinho-900 transition-colors duration-200 hover:bg-verde-500"
        >
          <WhatsAppIcon className="size-4" />
          Quero algo parecido
          <span className="sr-only"> com “{item.title}” (abre o WhatsApp)</span>
        </a>
      </div>
    </article>
  );
}
