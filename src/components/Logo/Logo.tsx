import { Link } from 'react-router-dom';
import { company } from '../../config/company';

interface LogoProps {
  /** `negativo` = versão com texto branco para fundos escuros */
  variant?: 'padrao' | 'negativo';
  className?: string;
}

/** Logotipo original recuperado do site antigo (assets-src/brand/marca-original.png). */
export function Logo({ variant = 'padrao', className = 'h-10' }: LogoProps) {
  const src = variant === 'negativo' ? '/images/logo-dry-construct-negativo.png' : '/images/logo-dry-construct.png';
  return (
    <Link to="/" className="inline-flex shrink-0" aria-label={`${company.name} — página inicial`}>
      <img src={src} alt={company.name} width={553} height={160} className={`w-auto ${className}`} />
    </Link>
  );
}
