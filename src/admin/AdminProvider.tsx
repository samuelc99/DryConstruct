import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { covers } from '../data/covers';
import { galleries } from '../data/galleries';
import { inspirations as baseInspirations } from '../data/inspirations';
import type { Collection, ContentItem, GalleryCollection, GalleryItem, Inspiration } from '../content/schema';
import { AdminContext, type AdminApi, type Pending } from './adminContext';
import { loadSession, removeItem, saveSession, SessionExpired, type SendResult, type Session } from './api';
import { AddDialog } from './AddDialog';
import { CoverPicker } from './CoverPicker';
import { LoginDialog } from './LoginDialog';

type Dialog =
  | { kind: 'login'; then?: { collection: Collection; category?: string } }
  | { kind: 'add'; collection: Collection; category?: string }
  | { kind: 'cover'; service: GalleryCollection }
  | null;

const PUBLISH_NOTE = 'O site é atualizado para todos em cerca de 1 a 2 minutos.';

/**
 * Painel ADD: guarda a sessão do administrador, abre as janelas de login e de envio
 * e mostra na hora as fotos enviadas/removidas (antes de o site ser publicado de novo).
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [pending, setPending] = useState<Partial<Record<Collection, Pending<ContentItem>[]>>>({});
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [pendingCovers, setPendingCovers] = useState<Partial<Record<GalleryCollection, Pending<GalleryItem>>>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 9000);
    return () => clearTimeout(t);
  }, [toast]);

  const updateSession = useCallback((s: Session | null) => {
    saveSession(s);
    setSession(s);
  }, []);

  const openAdd = useCallback<AdminApi['openAdd']>(
    (collection, defaults) => {
      const target = { collection, category: defaults?.category };
      setDialog(session ? { kind: 'add', ...target } : { kind: 'login', then: target });
    },
    [session],
  );

  const remove = useCallback<AdminApi['remove']>(
    (collection, id, label) => {
      if (!session) return;
      if (!window.confirm(`Remover "${label}" do site?\n\nEssa ação não pode ser desfeita pelo painel.`)) return;
      setToast('Removendo…');
      removeItem(session.token, collection, id)
        .then((result) => {
          setRemoved((prev) => new Set(prev).add(`${collection}:${id}`));
          setToast(result.mode === 'local' ? 'Removida dos arquivos do projeto.' : `Foto removida. ${PUBLISH_NOTE}`);
        })
        .catch((err: unknown) => {
          if (err instanceof SessionExpired) {
            updateSession(null);
            setDialog({ kind: 'login' });
          }
          setToast(err instanceof Error ? err.message : 'Não foi possível remover.');
        });
    },
    [session, updateSession],
  );

  const onSent = useCallback((collection: Collection, items: Pending<ContentItem>[], result: SendResult) => {
    setPending((prev) => ({ ...prev, [collection]: [...(prev[collection] ?? []), ...items] }));
    setDialog(null);
    const n = items.length;
    const what = n === 1 ? 'Foto enviada' : `${n} fotos enviadas`;
    setToast(result.mode === 'local' ? `${what} para os arquivos do projeto.` : `${what}! ${PUBLISH_NOTE}`);
  }, []);

  const openCover = useCallback<AdminApi['openCover']>(
    (service) => setDialog(session ? { kind: 'cover', service } : { kind: 'login' }),
    [session],
  );

  const api = useMemo<AdminApi>(() => {
    const visible = <T extends ContentItem>(collection: Collection, base: T[]) =>
      [...base, ...((pending[collection] ?? []) as Pending<T>[])].filter((i) => !removed.has(`${collection}:${i.id}`));
    return {
      isAdmin: session !== null,
      openAdd,
      remove,
      gallery: (collection: GalleryCollection) => visible<GalleryItem>(collection, galleries[collection] ?? []),
      inspirations: () => visible<Inspiration>('inspiracoes', baseInspirations),
      cover: (service: GalleryCollection) => pendingCovers[service] ?? covers[service],
      openCover,
    };
  }, [session, openAdd, remove, openCover, pending, removed, pendingCovers]);

  return (
    <AdminContext.Provider value={api}>
      {children}

      {dialog?.kind === 'login' && (
        <LoginDialog
          onClose={() => setDialog(null)}
          onSuccess={(s) => {
            updateSession(s);
            setDialog(dialog.then ? { kind: 'add', ...dialog.then } : null);
          }}
        />
      )}
      {dialog?.kind === 'add' && session && (
        <AddDialog
          collection={dialog.collection}
          defaultCategory={dialog.category}
          existing={
            dialog.collection === 'inspiracoes' ? api.inspirations().length : api.gallery(dialog.collection).length
          }
          token={session.token}
          onClose={() => setDialog(null)}
          onSent={(items, result) => onSent(dialog.collection, items, result)}
          onSessionExpired={() => {
            updateSession(null);
            setDialog({ kind: 'login', then: { collection: dialog.collection, category: dialog.category } });
          }}
        />
      )}

      {dialog?.kind === 'cover' && session && (
        <CoverPicker
          service={dialog.service}
          current={api.cover(dialog.service)}
          token={session.token}
          gallery={api.gallery}
          onClose={() => setDialog(null)}
          onDone={(cover, result) => {
            setPendingCovers((prev) => ({ ...prev, [dialog.service]: cover }));
            setDialog(null);
            setToast(result.mode === 'local' ? 'Imagem trocada nos arquivos do projeto.' : `Imagem trocada! ${PUBLISH_NOTE}`);
          }}
          onSessionExpired={() => {
            updateSession(null);
            setDialog({ kind: 'login' });
          }}
        />
      )}

      {session && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-1 rounded-full bg-marinho-900 py-1 pr-1 pl-3 text-sm text-white shadow-lg">
          <ShieldCheck className="size-4 text-verde-400" aria-hidden="true" />
          <span className="ml-1 hidden sm:inline">Modo administrador</span>
          <button
            type="button"
            onClick={() => updateSession(null)}
            className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold transition-colors hover:bg-white/10"
          >
            <LogOut className="size-4" aria-hidden="true" /> Sair
          </button>
        </div>
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-[60] flex justify-center sm:inset-x-auto sm:left-4">
        {toast && (
          <p className="pointer-events-auto flex max-w-sm items-start gap-3 rounded-lg bg-marinho-950 px-4 py-3 text-sm text-white shadow-xl">
            <span className="pt-0.5">{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="-m-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white/70 hover:text-white"
              aria-label="Fechar aviso"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </p>
        )}
      </div>
    </AdminContext.Provider>
  );
}
