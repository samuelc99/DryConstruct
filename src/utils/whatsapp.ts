import { company } from '../config/company';

/** Monta o link wa.me com uma mensagem já preenchida. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${company.whatsapp.number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoLink(subject: string, body: string): string {
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const defaultWhatsappMessage =
  'Olá! Vim pelo site da Dry Construct e gostaria de mais informações.';

export interface QuoteRequest {
  name: string;
  phone: string;
  email: string;
  projectType: string;
  city: string;
  message: string;
}

/** Mensagem organizada com os dados do formulário de orçamento. */
export function formatQuoteMessage(data: QuoteRequest): string {
  const lines = [
    'Olá! Gostaria de solicitar um orçamento.',
    '',
    `*Nome:* ${data.name}`,
    `*Telefone/WhatsApp:* ${data.phone}`,
    data.email ? `*E-mail:* ${data.email}` : null,
    `*Tipo de projeto:* ${data.projectType}`,
    `*Cidade:* ${data.city}`,
    '',
    '*Descrição:*',
    data.message,
  ];
  return lines.filter((l) => l !== null).join('\n');
}

export function inspirationMessage(title: string, category: string): string {
  return `Olá! Vi a inspiração "${title}" (${category}) no site da Dry Construct e quero algo parecido. Podem me ajudar com um orçamento?`;
}
