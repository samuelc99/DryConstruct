/**
 * Informações comerciais centralizadas da Dryconstruct.
 *
 * WhatsApp e e-mail confirmados pela empresa em dezembro/2026.
 */
export const company = {
  name: 'Dryconstruct',
  tagline: 'Execuções em construções a seco',
  siteUrl: 'https://www.dryconstruct.com.br',
  location: {
    city: 'Curitiba',
    state: 'PR',
    label: 'Curitiba – PR',
  },
  whatsapp: {
    /** Somente dígitos, com DDI e DDD — usado no link wa.me */
    number: '5541999108797',
    display: '(41) 99910-8797',
  },
  email: 'contato@dryconstruct.com.br',
  /** Preencha com a URL completa quando a empresa fornecer. `null` oculta o link. */
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
  },
  contactConfirmed: true,
} as const;

if (import.meta.env.DEV && !company.contactConfirmed) {
  console.info(
    '[Dryconstruct] Contatos (WhatsApp/e-mail) ainda não confirmados — veja src/config/company.ts',
  );
}
