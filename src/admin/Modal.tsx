import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  /** Impede fechar enquanto algo está sendo enviado */
  locked?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/** Janela do painel, com <dialog> nativo (foco preso e Esc gerenciados pelo navegador). */
export function Modal({ title, onClose, locked = false, wide = false, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="painel-titulo"
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-24px)] ${wide ? 'max-w-3xl' : 'max-w-md'} overflow-y-auto rounded-xl bg-white p-0 text-tinta shadow-2xl backdrop:bg-marinho-950/70`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-borda bg-white px-5 py-4 sm:px-6">
        <h2 id="painel-titulo" className="text-lg font-bold text-marinho-900">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          disabled={locked}
          className="inline-flex size-11 items-center justify-center rounded-md text-tinta-suave transition-colors hover:bg-gesso hover:text-marinho-900 disabled:opacity-40"
          aria-label="Fechar"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </dialog>
  );
}
