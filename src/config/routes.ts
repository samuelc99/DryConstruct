/**
 * Rotas e navegação principal.
 * Para adicionar uma nova página (por exemplo, a futura calculadora de orçamento),
 * registre o caminho aqui e a rota correspondente em src/App.tsx.
 */
export const paths = {
  home: '/',
  about: '/a-empresa',
  services: '/servicos',
  projects: '/projetos',
  contact: '/contato',
} as const;

export const mainNav = [
  { label: 'Início', to: paths.home },
  { label: 'A Empresa', to: paths.about },
  { label: 'Serviços', to: paths.services },
  { label: 'Projetos', to: paths.projects },
  { label: 'Contato', to: paths.contact },
] as const;
