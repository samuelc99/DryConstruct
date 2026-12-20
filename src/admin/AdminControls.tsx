import { Trash2 } from 'lucide-react';

interface AddButtonProps {
  onClick: () => void;
  /** Nome da galeria, para leitores de tela (ex.: "galeria Drywall") */
  target: string;
}

/** Texto discreto "ADD" no canto da galeria: abre o login do administrador e o envio de fotos. */
export function AddButton({ onClick, target }: AddButtonProps) {
  return (
    <div className="mt-2 flex justify-end">
      <button
        type="button"
        onClick={onClick}
        aria-label={`Adicionar fotos à ${target}`}
        className="-mr-2 inline-flex h-10 items-center px-2 text-xs font-semibold tracking-[0.14em] text-tinta-suave/60 transition-colors duration-200 hover:text-verde-700"
      >
        ADD
      </button>
    </div>
  );
}

interface RemoveButtonProps {
  onClick: () => void;
  label: string;
  className?: string;
}

/** Lixeira sobre a foto, visível só no modo administrador. */
export function RemoveButton({ onClick, label, className = '' }: RemoveButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Remover: ${label}`}
      className={`z-20 inline-flex size-10 items-center justify-center rounded-full bg-white text-red-700 shadow-md transition-colors hover:bg-red-700 hover:text-white ${className}`}
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </button>
  );
}
