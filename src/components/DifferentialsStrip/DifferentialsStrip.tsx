import { differentials } from '../../data/differentials';

interface Props {
  className?: string;
  /** `dark` para uso sobre fundo marinho */
  tone?: 'light' | 'dark';
}

/** Faixa com os diferenciais, separados por divisórias verticais. */
export function DifferentialsStrip({ className = '', tone = 'light' }: Props) {
  const dark = tone === 'dark';
  return (
    <ul
      data-reveal
      className={`grid overflow-hidden rounded-lg border sm:grid-cols-2 lg:grid-cols-4 ${
        dark ? 'border-white/12 bg-white/4' : 'border-borda bg-white'
      } ${className}`}
    >
      {differentials.map(({ icon: Icon, title, text }, i) => (
        <li
          key={title}
          className={`flex gap-4 p-6 lg:p-8 ${dark ? 'border-white/12' : 'border-borda'} ${
            i > 0 ? 'border-t sm:border-t-0' : ''
          } ${i % 2 === 1 ? 'sm:border-l' : ''} ${i >= 2 ? 'sm:border-t lg:border-t-0' : ''} ${
            i === 2 ? 'lg:border-l' : ''
          }`}
        >
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
              dark ? 'bg-verde-500/15 text-verde-400' : 'bg-verde-500/12 text-verde-700'
            }`}
          >
            <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h3 className={`text-base font-bold ${dark ? 'text-white' : 'text-marinho-900'}`}>{title}</h3>
            <p className={`mt-1.5 text-sm leading-relaxed ${dark ? 'text-white/65' : 'text-tinta-suave'}`}>{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
