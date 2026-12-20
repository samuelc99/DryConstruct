import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { mainNav, paths } from '../../config/routes';
import { company } from '../../config/company';
import { defaultWhatsappMessage, whatsappLink } from '../../utils/whatsapp';
import { buttonClasses } from '../Button/buttonStyles';
import { ButtonLink } from '../Button/Button';
import { Logo } from '../Logo/Logo';
import { WhatsAppIcon } from '../WhatsAppButton/WhatsAppIcon';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Fecha o menu ao navegar
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Menu mobile: trava a rolagem, leva o foco ao primeiro link e fecha com Esc
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      {/* Altura fixa (64px mobile / 76px desktop): o sticky só acrescenta uma sombra, sem saltos. */}
      <header
        className={`sticky top-0 z-50 border-b bg-white transition-[border-color,box-shadow] duration-300 ${
          scrolled ? 'border-borda shadow-[0_6px_24px_-16px_rgb(16_44_64/0.35)]' : 'border-transparent'
        }`}
      >
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-marinho-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Pular para o conteúdo
        </a>
        <div className="container-site flex h-16 items-center gap-3 sm:gap-4 lg:h-19">
          <Logo className="h-10 sm:h-12 lg:h-16" />

          <nav aria-label="Principal" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-8">
              {mainNav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `relative inline-flex h-19 items-center text-btn font-medium transition-colors duration-200 after:absolute after:bottom-5 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-verde-500 after:transition-transform after:duration-300 ${
                        isActive
                          ? 'text-marinho-900 after:scale-x-100'
                          : 'text-tinta-suave after:scale-x-0 hover:text-marinho-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              to={paths.contact}
              className={buttonClasses('primary', 'h-11 px-4 max-[359px]:hidden sm:px-5')}
            >
              <span className="lg:hidden">Orçamento</span>
              <span className="hidden lg:inline">Solicitar orçamento</span>
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="-mr-2 inline-flex size-12 items-center justify-center rounded-md text-marinho-900 lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Painel mobile — fora do <header> para que `fixed` use a janela como referência */}
      <div
        id="menu-mobile"
        ref={panelRef}
        hidden={!open}
        className="textura-linhas fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto bg-marinho-900 lg:hidden"
      >
        <nav aria-label="Menu mobile" className="container-site flex min-h-full flex-col py-8">
          <ul className="border-t border-white/10">
            {mainNav.map((item) => (
              <li key={item.to} className="border-b border-white/10">
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-16 items-center justify-between text-2xl font-bold tracking-tight ${
                      isActive ? 'text-verde-400' : 'text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive && <span aria-hidden="true" className="h-0.5 w-5 rounded-full bg-verde-500" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <ButtonLink to={paths.contact}>Solicitar orçamento</ButtonLink>
            <ButtonLink to={whatsappLink(defaultWhatsappMessage)} external variant="ghost-light">
              <WhatsAppIcon /> {company.whatsapp.display}
            </ButtonLink>
          </div>
        </nav>
      </div>
    </>
  );
}
