import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, type Variant } from './buttonStyles';

interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Links externos (WhatsApp, e-mail) abrem fora do roteador. */
  external?: boolean;
}

export function ButtonLink({ to, children, variant = 'primary', className = '', external }: ButtonLinkProps) {
  const cls = buttonClasses(variant, className);
  if (external) {
    const newTab = to.startsWith('http');
    return (
      <a href={to} className={cls} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
}
