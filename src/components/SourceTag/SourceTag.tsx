interface SourceTagProps {
  real: boolean;
  className?: string;
}

/** Identifica se a foto é de uma obra da empresa ou uma imagem ilustrativa. */
export function SourceTag({ real, className = '' }: SourceTagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${
        real ? 'bg-marinho-900/85 text-white' : 'bg-white/85 text-tinta'
      } ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${real ? 'bg-verde-400' : 'bg-tinta-suave'}`} />
      {real ? 'Obra Dry Construct' : 'Imagem ilustrativa'}
    </span>
  );
}
