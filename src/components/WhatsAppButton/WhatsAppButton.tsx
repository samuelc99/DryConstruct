import { defaultWhatsappMessage, whatsappLink } from '../../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

/** Botão flutuante presente em todas as páginas. */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink(defaultWhatsappMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com a Dry Construct pelo WhatsApp"
      className="group fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_20px_-4px_rgb(12_29_42/0.45)] transition-transform duration-200 hover:scale-105 sm:right-6 sm:bottom-6 sm:size-15"
    >
      <WhatsAppIcon className="size-7 sm:size-8" />
      <span className="pointer-events-none absolute right-full mr-3 hidden rounded-[3px] bg-marinho-900 px-3 py-1.5 text-sm font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
        Fale conosco no WhatsApp
      </span>
    </a>
  );
}
