import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useReveal } from '../../hooks/useReveal';
import { Footer } from '../Footer/Footer';
import { Header } from '../Header/Header';
import { WhatsAppButton } from '../WhatsAppButton/WhatsAppButton';

/** Ao trocar de página: volta ao topo, ou rola até a âncora (/servicos#drywall). */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // aguarda a renderização da página antes de rolar
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  useReveal();
  return (
    <>
      <ScrollManager />
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
