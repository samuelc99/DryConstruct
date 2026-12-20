import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { company } from '../../config/company';
import { mainNav, paths } from '../../config/routes';
import { services } from '../../data/services';
import { defaultWhatsappMessage, whatsappLink } from '../../utils/whatsapp';
import { Logo } from '../Logo/Logo';
import { WhatsAppIcon } from '../WhatsAppButton/WhatsAppIcon';

const YEAR = new Date().getFullYear();
const linkCls = 'inline-flex min-h-9 items-center text-[0.9375rem] text-white/70 transition-colors duration-200 hover:text-white';
const headCls = 'text-aux font-bold tracking-[0.12em] text-verde-400 uppercase';

export function Footer() {
  const socials = Object.entries(company.social).filter(([, url]) => url) as [string, string][];

  return (
    <footer className="textura-linhas bg-marinho-900 text-white [--passo:120px]">
      <div className="container-site grid gap-10 py-16 md:grid-cols-12 md:gap-8 lg:py-20">
        <div className="md:col-span-12 lg:col-span-4">
          <Logo variant="negativo" className="h-14" />
          <p className="mt-5 max-w-xs text-[0.9375rem] text-white/65">
            Drywall, Steel Frame e forros removíveis com fornecimento de materiais e execução completa.
          </p>
          <img
            src="/images/selo-meio-ambiente.png"
            alt="Selo Empresa Parceira do Meio Ambiente"
            width={382}
            height={220}
            loading="lazy"
            className="mt-6 h-20 w-auto"
          />
        </div>

        <nav aria-label="Rodapé" className="md:col-span-3 lg:col-span-2 lg:col-start-6">
          <h2 className={headCls}>Navegação</h2>
          <ul className="mt-4 space-y-0.5">
            {mainNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={linkCls}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3 lg:col-span-2">
          <h2 className={headCls}>Serviços</h2>
          <ul className="mt-4 space-y-0.5">
            {services.map((s) => (
              <li key={s.id}>
                <Link to={`${paths.services}#${s.anchor}`} className={linkCls}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-6 lg:col-span-3">
          <h2 className={headCls}>Contato</h2>
          <ul className="mt-4 space-y-0.5">
            <li>
              <a href={whatsappLink(defaultWhatsappMessage)} target="_blank" rel="noopener noreferrer" className={`${linkCls} gap-2.5`}>
                <WhatsAppIcon className="size-4" /> {company.whatsapp.display}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className={`${linkCls} gap-2.5 break-all`}>
                <Mail className="size-4 shrink-0" aria-hidden="true" /> {company.email}
              </a>
            </li>
            <li className="flex min-h-9 items-center gap-2.5 text-white/75">
              <MapPin className="size-4" aria-hidden="true" /> {company.location.label}
            </li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-4">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={`${linkCls} capitalize`}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-aux text-white/50 sm:flex-row sm:justify-between">
          <p>
            © {YEAR} {company.name}. {company.tagline}.
          </p>
          <p>dryconstruct.com.br</p>
        </div>
      </div>
    </footer>
  );
}
