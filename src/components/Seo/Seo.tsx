import { useEffect } from 'react';
import { company } from '../../config/company';

interface SeoProps {
  title: string;
  description: string;
  /** Caminho da página, ex.: "/servicos" */
  path: string;
  noindex?: boolean;
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Atualiza título, descrição, canonical e Open Graph de cada página. */
export function Seo({ title, description, path, noindex = false }: SeoProps) {
  useEffect(() => {
    const fullTitle = path === '/' ? title : `${title} | ${company.name}`;
    const url = `${company.siteUrl}${path === '/' ? '/' : path}`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex' : 'index, follow');
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = url;
  }, [title, description, path, noindex]);

  return null;
}
