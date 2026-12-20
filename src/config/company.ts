/**
 * Informações comerciais centralizadas da Dry Construct.
 *
 * ⚠ PENDENTE DE CONFIRMAÇÃO: WhatsApp e e-mail foram recuperados de uma captura
 * antiga do site (Web Archive, março/2025). Confirme com a empresa antes da
 * publicação definitiva e altere `contactConfirmed` para `true`.
 */
export const company = {
  name: 'Dry Construct',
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
  contactConfirmed: false,
} as const;

if (import.meta.env.DEV && !company.contactConfirmed) {
  console.info(
    '[Dry Construct] Contatos (WhatsApp/e-mail) ainda não confirmados — veja src/config/company.ts',
  );
}
