import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { company } from '../../config/company';
import { paths } from '../../config/routes';
import { ButtonLink } from '../../components/Button/Button';
import { ContactForm } from '../../components/ContactForm/ContactForm';
import { PageHero } from '../../components/PageHero/PageHero';
import { Seo } from '../../components/Seo/Seo';
import { WhatsAppIcon } from '../../components/WhatsAppButton/WhatsAppIcon';
import { defaultWhatsappMessage, whatsappLink } from '../../utils/whatsapp';

export function Contact() {
  const [params] = useSearchParams();
  const initialProjectType = params.get('servico') ?? '';

  const channels = [
    {
      icon: <WhatsAppIcon className="size-5" />,
      label: company.whatsapp.display,
      hint: 'Atendimento pelo WhatsApp',
      href: whatsappLink(defaultWhatsappMessage),
      external: true,
    },
    {
      icon: <Mail className="size-5" aria-hidden="true" />,
      label: company.email,
      hint: 'Envie um e-mail',
      href: `mailto:${company.email}`,
      external: false,
    },
    {
      icon: <MapPin className="size-5" aria-hidden="true" />,
      label: company.location.label,
      hint: 'Localização de referência',
      href: null,
      external: false,
    },
  ];

  return (
    <>
      <Seo
        title="Contato e Orçamento"
        description="Solicite um orçamento de Drywall, Steel Frame ou forro removível. Fale com a Dry Construct pelo WhatsApp ou por e-mail."
        path={paths.contact}
      />

      <PageHero
        eyebrow="Contato"
        title="Entre em"
        highlight="contato"
        intro="Estamos prontos para tirar suas dúvidas e preparar o seu orçamento."
        image="sala-estar-luz-natural"
        imageAlt="Sala de estar clara com paredes lisas e janelas amplas"
        imageNote="Imagem ilustrativa"
        overlap
      />

      <section className="bg-white pb-16 lg:pb-20">
        <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Canais de contato */}
          <div className="pt-2 lg:col-span-4 lg:sticky lg:top-28 lg:self-start lg:pt-16">
            <h2 className="text-h3 text-marinho-900">Fale direto com a equipe</h2>
            <p className="mt-2 text-tinta-suave">Prefere conversar antes de preencher? Use um dos canais abaixo.</p>
            <ul className="mt-8 space-y-2">
              {channels.map((c) => {
                const content = (
                  <>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-verde-500/12 text-verde-700">
                      {c.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold break-words text-marinho-900">{c.label}</span>
                      <span className="block text-aux text-tinta-suave">{c.hint}</span>
                    </span>
                  </>
                );
                return (
                  <li key={c.hint}>
                    {c.href ? (
                      <a
                        href={c.href}
                        {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="-mx-3 flex items-center gap-4 rounded-lg p-3 transition-colors duration-200 hover:bg-gesso"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="-mx-3 flex items-center gap-4 p-3">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <ButtonLink to={whatsappLink(defaultWhatsappMessage)} external className="mt-8 w-full">
              <WhatsAppIcon className="size-4" /> Falar no WhatsApp
            </ButtonLink>
          </div>

          {/* Formulário sobreposto ao hero no desktop */}
          <div className="relative z-10 -order-1 pt-10 md:-mt-32 md:pt-0 lg:order-none lg:col-span-8 lg:-mt-40">
            <div className="rounded-xl border border-borda bg-white p-6 shadow-[0_32px_64px_-32px_rgb(16_44_64/0.35)] sm:p-10">
              <p className="rotulo">Orçamento</p>
              <h2 className="mt-4 text-h3 text-marinho-900">Solicite um orçamento</h2>
              <p className="mt-2 mb-8 text-tinta-suave">Quanto mais detalhes, mais rápido conseguimos responder.</p>
              <ContactForm initialProjectType={initialProjectType} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
