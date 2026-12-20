import { useEffect } from 'react';

/**
 * Revela suavemente os elementos marcados com `data-reveal` quando entram na tela.
 * Também acompanha elementos adicionados depois (filtros, "ver mais").
 * A classe `js-reveal` no <html> só é aplicada com JS ativo — sem JS, tudo fica visível.
 */
export function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-reveal');

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches('[data-reveal]:not(.is-visible)')) io.observe(root);
      root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    };
    scan(document);

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) m.addedNodes.forEach((n) => n instanceof HTMLElement && scan(n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
