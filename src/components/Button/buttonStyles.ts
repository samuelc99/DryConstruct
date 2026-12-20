export type Variant = 'primary' | 'secondary' | 'ghost-light' | 'outline';

const base =
  'inline-flex h-12 items-center justify-center gap-2 rounded-md px-6 text-btn font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-200 ease-[var(--ease-suave)]';

/*
 * Botão primário: verde institucional com texto marinho.
 * (Texto branco sobre #78B33F tem contraste 2,5:1 e reprova no WCAG AA;
 *  o marinho #102C40 alcança 6,4:1.)
 */
const variants: Record<Variant, string> = {
  primary: 'bg-verde-500 text-marinho-900 hover:bg-verde-400 hover:shadow-[0_8px_20px_-8px_rgb(120_179_63/0.7)]',
  secondary: 'bg-marinho-900 text-white hover:bg-marinho-700',
  'ghost-light': 'border border-white/35 text-white hover:border-white hover:bg-white/10',
  outline: 'border border-borda bg-white text-marinho-900 hover:border-marinho-900',
};

export function buttonClasses(variant: Variant = 'primary', extra = '') {
  return `${base} ${variants[variant]} ${extra}`;
}
