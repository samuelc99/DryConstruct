import { ArrowRight } from 'lucide-react';
import { paths } from '../../config/routes';
import { defaultWhatsappMessage, whatsappLink } from '../../utils/whatsapp';
import { ButtonLink } from '../Button/Button';
import { WhatsAppIcon } from '../WhatsAppButton/WhatsAppIcon';

interface CtaBandProps {
  title?: string;
  text?: string;
  /** Fundo da seção ao redor do painel (para casar com a seção anterior) */
  surface?: 'white' | 'gesso';
}

/** Chamada comercial antes do rodapé: painel marinho contido no container. */
export function CtaBand({
  title = 'Vamos tirar seu projeto do papel?',
  text = 'Conte o que você precisa e receba o retorno da nossa equipe com os próximos passos para o orçamento.',
  surface = 'white',
}: CtaBandProps) {
  return (
    <section className={`pb-16 md:pb-20 lg:pb-24 ${surface === 'gesso' ? 'bg-gesso' : 'bg-white'}`}>
      <div className="container-site">
        <div
          data-reveal
          className="textura-linhas relative overflow-hidden rounded-xl bg-marinho-900 px-6 py-12 text-white sm:px-10 md:py-14 lg:px-16 lg:py-16"
        >
          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-verde-500" />
              <h2 className="mt-5 text-h2">{title}</h2>
              <p className="mt-4 max-w-xl text-white/75">{text}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <ButtonLink to={paths.contact}>
                Solicitar orçamento <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to={whatsappLink(defaultWhatsappMessage)} external variant="ghost-light">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
