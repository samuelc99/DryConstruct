import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { buttonClasses } from '../components/Button/buttonStyles';
import {
  inspirationCategories,
  limits,
  type Collection,
  type ContentItem,
  type InspirationCategoryId,
} from '../content/schema';
import { addItems, SessionExpired, type SendResult } from './api';
import { Modal } from './Modal';
import { blobToBase64, processImage } from './processImage';

const collectionTitle: Record<Collection, string> = {
  drywall: 'Adicionar fotos · Drywall',
  'steel-frame': 'Adicionar fotos · Steel Frame',
  'forro-removivel': 'Adicionar fotos · Forros removíveis',
  inspiracoes: 'Adicionar referências',
};

const inputCls =
  'h-11 w-full rounded-md border border-borda bg-gesso/50 px-3 text-[0.9375rem] text-tinta outline-none transition-colors focus:border-verde-500 focus:bg-white focus:ring-3 focus:ring-verde-500/25';
const labelCls = 'mb-1 block text-sm font-semibold text-marinho-900';

interface Draft {
  key: string;
  file: File;
  thumb: string;
  alt: string;
  real: boolean;
  title: string;
  category: InspirationCategoryId;
  description: string;
}

interface AddDialogProps {
  collection: Collection;
  token: string;
  defaultCategory?: string;
  /** Quantas fotos a galeria já tem (para respeitar o limite por galeria). */
  existing: number;
  onSent: (items: (ContentItem & { preview?: string })[], result: SendResult) => void;
  onSessionExpired: () => void;
  onClose: () => void;
}

export function AddDialog({ collection, token, defaultCategory, existing, onSent, onSessionExpired, onClose }: AddDialogProps) {
  const isInspiration = collection === 'inspiracoes';
  const firstCategory = (inspirationCategories.find((c) => c.id === defaultCategory) ?? inspirationCategories[0]).id;
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const busy = progress !== '';
  const space = Math.max(0, limits.maxPerCollection - existing);
  const full = space === 0;
  const perSend = Math.min(limits.maxPhotosPerSend, space);
  const inputRef = useRef<HTMLInputElement>(null);
  const draftsRef = useRef(drafts);
  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);

  // Libera as miniaturas da memória ao fechar
  useEffect(() => () => draftsRef.current.forEach((d) => URL.revokeObjectURL(d.thumb)), []);

  function pick(files: FileList | null) {
    if (!files) return;
    const room = perSend - drafts.length;
    const chosen = [...files].filter((f) => f.type.startsWith('image/')).slice(0, Math.max(0, room));
    if (files.length > room)
      setError(
        perSend < limits.maxPhotosPerSend
          ? `Esta galeria tem espaço para mais ${space} ${space === 1 ? 'foto' : 'fotos'} (limite de ${limits.maxPerCollection}).`
          : `Envie até ${limits.maxPhotosPerSend} fotos por vez.`,
      );
    else setError('');
    setDrafts((prev) => [
      ...prev,
      ...chosen.map((file) => ({
        key: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        thumb: URL.createObjectURL(file),
        alt: '',
        real: true,
        title: '',
        category: firstCategory,
        description: '',
      })),
    ]);
    if (inputRef.current) inputRef.current.value = '';
  }

  function update(key: string, patch: Partial<Draft>) {
    setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  }

  function discard(key: string) {
    setDrafts((prev) => {
      const d = prev.find((x) => x.key === key);
      if (d) URL.revokeObjectURL(d.thumb);
      return prev.filter((x) => x.key !== key);
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!drafts.length) return setError('Escolha pelo menos uma foto.');
    const missing = drafts.findIndex((d) => (isInspiration ? !d.title.trim() : !d.alt.trim()));
    if (missing !== -1) {
      setError(isInspiration ? `Dê um título para a foto ${missing + 1}.` : `Descreva a foto ${missing + 1}.`);
      document.getElementById(`campo-${drafts[missing].key}`)?.focus();
      return;
    }
    setError('');

    const sent: (ContentItem & { preview?: string })[] = [];
    let lastResult: SendResult | null = null;
    try {
      // 1. Otimiza as fotos no navegador
      const prepared: { payload: Record<string, unknown>; bytes: number; preview: string }[] = [];
      for (const [i, d] of drafts.entries()) {
        setProgress(`Otimizando foto ${i + 1} de ${drafts.length}…`);
        const img = await processImage(d.file);
        const files = await Promise.all(
          img.files.map(async (f) => ({ width: f.width, data: await blobToBase64(f.blob) })),
        );
        prepared.push({
          preview: img.preview,
          bytes: files.reduce((n, f) => n + f.data.length, 0),
          payload: {
            ratio: img.ratio,
            format: img.format,
            files,
            ...(isInspiration
              ? { title: d.title, category: d.category, description: d.description, alt: d.title }
              : { alt: d.alt, real: d.real }),
          },
        });
      }

      // 2. Envia em lotes que caibam no limite de tamanho de cada requisição
      const batches: (typeof prepared)[] = [];
      for (const p of prepared) {
        const last = batches[batches.length - 1];
        const size = last?.reduce((n, x) => n + x.bytes, 0) ?? Infinity;
        if (!last || size + p.bytes > limits.maxRequestBytes) batches.push([p]);
        else last.push(p);
      }
      for (const batch of batches) {
        setProgress(`Enviando ${sent.length + batch.length} de ${prepared.length}…`);
        lastResult = await addItems(
          token,
          collection,
          batch.map((b) => b.payload),
        );
        lastResult.items?.forEach((item, i) => sent.push({ ...item, preview: batch[i].preview }));
      }
      onSent(sent, lastResult!);
    } catch (err) {
      setProgress('');
      if (sent.length && lastResult) onSent(sent, lastResult);
      if (err instanceof SessionExpired) return onSessionExpired();
      const partial = sent.length ? ` (${sent.length} de ${drafts.length} já foram enviadas.)` : '';
      setError((err instanceof Error ? err.message : 'Falha ao enviar.') + partial);
    }
  }

  return (
    <Modal title={collectionTitle[collection]} onClose={onClose} locked={busy} wide>
      <p className="mb-4 text-sm text-tinta-suave">
        {existing} de {limits.maxPerCollection} fotos nesta {collection === 'inspiracoes' ? 'seção' : 'galeria'}.
      </p>
      {full ? (
        <p role="alert" className="rounded-lg border border-borda bg-gesso/50 px-4 py-6 text-center text-sm text-marinho-900">
          A {collection === 'inspiracoes' ? 'seção' : 'galeria'} chegou ao limite de {limits.maxPerCollection} fotos.
          <br />
          Remova alguma (lixeira sobre a foto) para adicionar novas.
        </p>
      ) : (
      <form onSubmit={submit} noValidate>
        <label
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-borda bg-gesso/50 px-4 py-8 text-center transition-colors hover:border-verde-500 hover:bg-verde-500/5 ${busy ? 'pointer-events-none opacity-50' : ''}`}
        >
          <ImagePlus className="size-8 text-verde-700" aria-hidden="true" />
          <span className="font-semibold text-marinho-900">Escolher fotos</span>
          <span className="text-sm text-tinta-suave">
            JPG, PNG ou WebP, até {perSend} por vez. As fotos são otimizadas automaticamente.
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => pick(e.target.files)}
            className="sr-only"
          />
        </label>

        {drafts.length > 0 && (
          <ul className="mt-5 space-y-4">
            {drafts.map((d, i) => (
              <li key={d.key} className="flex gap-4 rounded-lg border border-borda p-3">
                <img src={d.thumb} alt="" className="size-24 shrink-0 rounded-md object-cover sm:size-28" />
                <div className="min-w-0 flex-1 space-y-3">
                  {isInspiration ? (
                    <>
                      <div>
                        <label htmlFor={`campo-${d.key}`} className={labelCls}>
                          Título <span className="text-red-700">*</span>
                        </label>
                        <input
                          id={`campo-${d.key}`}
                          value={d.title}
                          maxLength={limits.title}
                          placeholder="Ex.: Sanca com luz indireta na sala"
                          onChange={(e) => update(d.key, { title: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`cat-${d.key}`} className={labelCls}>
                            Categoria
                          </label>
                          <select
                            id={`cat-${d.key}`}
                            value={d.category}
                            onChange={(e) => update(d.key, { category: e.target.value as InspirationCategoryId })}
                            className={inputCls}
                          >
                            {inspirationCategories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`desc-${d.key}`} className={labelCls}>
                            Descrição <span className="font-normal text-tinta-suave">(opcional)</span>
                          </label>
                          <input
                            id={`desc-${d.key}`}
                            value={d.description}
                            maxLength={limits.description}
                            onChange={(e) => update(d.key, { description: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label htmlFor={`campo-${d.key}`} className={labelCls}>
                          Descrição da foto <span className="text-red-700">*</span>
                        </label>
                        <input
                          id={`campo-${d.key}`}
                          value={d.alt}
                          maxLength={limits.alt}
                          placeholder="Ex.: Forro em drywall com sanca em sala de estar"
                          onChange={(e) => update(d.key, { alt: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <label className="flex min-h-11 items-start gap-2.5 text-sm text-tinta">
                        <input
                          type="checkbox"
                          checked={d.real}
                          onChange={(e) => update(d.key, { real: e.target.checked })}
                          className="mt-0.5 size-5 shrink-0 accent-verde-700"
                        />
                        <span>
                          Obra executada pela Dry Construct
                          <span className="block text-xs text-tinta-suave">Desmarque se for imagem ilustrativa</span>
                        </span>
                      </label>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => discard(d.key)}
                  disabled={busy}
                  className="inline-flex size-11 shrink-0 items-center justify-center self-start rounded-md text-tinta-suave transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                  aria-label={`Tirar a foto ${i + 1} do envio`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <p role="status" className="sr-only">
          {progress}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" onClick={onClose} disabled={busy} className={buttonClasses('outline', 'disabled:opacity-50')}>
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy || drafts.length === 0}
            className={buttonClasses('primary', 'disabled:cursor-not-allowed disabled:opacity-60')}
          >
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {busy
              ? progress
              : drafts.length > 1
                ? `Enviar ${drafts.length} fotos`
                : 'Enviar foto'}
          </button>
        </div>
      </form>
      )}
    </Modal>
  );
}
