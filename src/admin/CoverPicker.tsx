import { useState } from 'react';
import { Check, LoaderCircle } from 'lucide-react';
import { buttonClasses } from '../components/Button/buttonStyles';
import { ResponsiveImage } from '../components/ResponsiveImage/ResponsiveImage';
import { galleryCollections, ORIGINAL_COVERS, originalCovers, type GalleryCollection, type GalleryItem } from '../content/schema';
import { SessionExpired, setCover, type SendResult } from './api';
import type { Pending } from './adminContext';
import { Modal } from './Modal';

const serviceName: Record<GalleryCollection, string> = {
  drywall: 'Drywall',
  'steel-frame': 'Steel Frame',
  'forro-removivel': 'Forros removíveis',
};

interface Choice {
  collection: string;
  item: Pending<GalleryItem>;
}

interface CoverPickerProps {
  service: GalleryCollection;
  current: GalleryItem;
  token: string;
  gallery: (collection: GalleryCollection) => Pending<GalleryItem>[];
  onDone: (cover: Pending<GalleryItem>, result: SendResult) => void;
  onSessionExpired: () => void;
  onClose: () => void;
}

/** Escolha da imagem principal de um serviço entre todas as fotos das galerias. */
export function CoverPicker({ service, current, token, gallery, onDone, onSessionExpired, onClose }: CoverPickerProps) {
  const [selected, setSelected] = useState<Choice | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // A galeria do próprio serviço vem primeiro.
  const order = [service, ...galleryCollections.filter((c) => c !== service)];
  const galleryImages = new Set(order.flatMap((c) => gallery(c).map((g) => g.image)));
  const groups: { key: string; title: string; collection: string; items: Pending<GalleryItem>[] }[] = [
    ...order.map((c) => ({ key: c, title: `Galeria ${serviceName[c]}`, collection: c, items: gallery(c) })),
    {
      key: ORIGINAL_COVERS,
      title: 'Imagens originais do site',
      collection: ORIGINAL_COVERS,
      items: Object.values(originalCovers).filter((o) => !galleryImages.has(o.image)),
    },
  ].filter((g) => g.items.length > 0);

  async function confirm() {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      const result = await setCover(token, service, selected.collection, selected.item.id);
      onDone(selected.item, result);
    } catch (err) {
      if (err instanceof SessionExpired) return onSessionExpired();
      setError(err instanceof Error ? err.message : 'Não foi possível trocar a imagem.');
      setBusy(false);
    }
  }

  return (
    <Modal title={`Trocar imagem · ${serviceName[service]}`} onClose={onClose} locked={busy} wide>
      <p className="text-sm text-tinta-suave">Escolha a foto que vai aparecer como imagem principal do serviço.</p>

      {groups.map((group) => (
        <section key={group.key} className="mt-6">
          <h3 className="text-sm font-bold text-marinho-900">{group.title}</h3>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {group.items.map((item) => {
              const isCurrent = item.image === current.image;
              const isSelected = selected?.item.image === item.image;
              return (
                <li key={`${group.key}:${item.id}`}>
                  <button
                    type="button"
                    disabled={isCurrent || busy}
                    aria-pressed={isSelected}
                    onClick={() => setSelected({ collection: group.collection, item })}
                    className={`relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-borda outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-verde-500/60 ${
                      isSelected ? 'ring-3 ring-verde-500' : 'hover:ring-2 hover:ring-marinho-900/40'
                    } ${isCurrent ? 'cursor-default' : ''}`}
                  >
                    <ResponsiveImage
                      name={item.image}
                      upload={item.upload}
                      preview={item.preview}
                      alt={item.alt}
                      sizes="240px"
                      className={`size-full object-cover ${isCurrent ? 'opacity-60' : ''}`}
                    />
                    {isCurrent && (
                      <span className="absolute top-2 left-2 rounded-full bg-marinho-900 px-2.5 py-1 text-xs font-semibold text-white">
                        Atual
                      </span>
                    )}
                    {isSelected && (
                      <span className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-verde-500 text-marinho-900">
                        <Check className="size-4" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="sticky -bottom-5 -mx-5 mt-6 flex flex-col gap-3 border-t border-borda bg-white px-5 py-4 sm:-mx-6 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        {error && (
          <p role="alert" className="text-sm text-red-700 sm:mr-auto">
            {error}
          </p>
        )}
        <button type="button" onClick={onClose} disabled={busy} className={buttonClasses('outline')}>
          Cancelar
        </button>
        <button type="button" onClick={confirm} disabled={!selected || busy} className={buttonClasses('primary', 'disabled:opacity-50')}>
          {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? 'Trocando…' : 'Usar como capa'}
        </button>
      </div>
    </Modal>
  );
}
