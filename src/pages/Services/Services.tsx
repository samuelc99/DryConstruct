import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Expand, ImageUp } from 'lucide-react';
import { paths } from '../../config/routes';
import { AddButton, RemoveButton } from '../../admin/AdminControls';
import { useAdmin, type Pending } from '../../admin/adminContext';
import type { GalleryItem } from '../../content/schema';
import { services, type Service } from '../../data/services';
import { ButtonLink } from '../../components/Button/Button';
import { buttonClasses } from '../../components/Button/buttonStyles';
import { CtaBand } from '../../components/CtaBand/CtaBand';
import { Lightbox } from '../../components/Lightbox/Lightbox';
import { PageHero } from '../../components/PageHero/PageHero';
import { ResponsiveImage } from '../../components/ResponsiveImage/ResponsiveImage';
import { Seo } from '../../components/Seo/Seo';
import { SourceTag } from '../../components/SourceTag/SourceTag';
import { WhatsAppIcon } from '../../components/WhatsAppButton/WhatsAppIcon';
import { whatsappLink } from '../../utils/whatsapp';

/** Marca no submenu a última seção cujo topo já passou de 40% da tela (padrão: a primeira). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ids]);
  return active;
}

const anchors = services.map((s) => s.anchor);

type Zoom = Pending<GalleryItem> | null;

export function Services() {
  const active = useActiveSection(anchors);
  const [zoom, setZoom] = useState<Zoom>(null);

  return (
    <>
      <Seo
        title="Serviços: Drywall, Steel Frame e Forros Removíveis"
        description="Paredes, divisórias, forros e revestimentos em drywall, construções em Steel Frame e instalação de forros removíveis, com materiais e execução pela Dryconstruct."
        path={paths.services}
      />

      <PageHero
        eyebrow="Serviços"
        title="Nossos"
        highlight="serviços"
        intro="Soluções completas em Drywall, Steel Frame e forros removíveis, do material à execução."
        image="parede-drywall-montagem"
        imageAlt="Parede em drywall com a estrutura metálica aparente e chapas de gesso sendo instaladas"
        imageNote="Imagem ilustrativa"
      />

      {/* Submenu fixo logo abaixo do cabeçalho */}
      <nav aria-label="Serviços" className="sticky top-16 z-30 border-b border-borda bg-white/95 backdrop-blur-sm lg:top-19">
        <ul className="container-site flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
          {services.map((s) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.anchor}`}
                aria-current={active === s.anchor ? 'true' : undefined}
                className={`inline-flex h-11 items-center rounded-full px-5 text-btn font-semibold transition-colors duration-200 ${
                  active === s.anchor
                    ? 'bg-marinho-900 text-white'
                    : 'text-tinta-suave hover:bg-gesso hover:text-marinho-900'
                }`}
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {services.map((s, i) => (
        <ServiceSection key={s.id} service={s} reverse={i % 2 === 1} tinted={i % 2 === 1} onZoom={setZoom} />
      ))}

      <CtaBand
        title="Não sabe qual sistema é o ideal?"
        text="Descreva o ambiente e o que você quer alcançar. Ajudamos a definir a melhor solução antes do orçamento."
        surface={services.length % 2 === 0 ? 'gesso' : 'white'}
      />

      <Lightbox
        image={zoom?.image ?? null}
        upload={zoom?.upload}
        preview={zoom?.preview}
        alt={zoom?.alt ?? ''}
        caption={zoom && (zoom.real ? 'Obra executada pela Dryconstruct.' : 'Imagem ilustrativa.')}
        onClose={() => setZoom(null)}
      />
    </>
  );
}

/** Quantas fotos da galeria aparecem antes do botão "Mostrar mais fotos". */
const GALLERY_PREVIEW = 2;

interface ServiceSectionProps {
  service: Service;
  reverse: boolean;
  tinted: boolean;
  onZoom: (z: Zoom) => void;
}

function ServiceSection({ service: s, reverse, tinted, onZoom }: ServiceSectionProps) {
  const quoteUrl = `${paths.contact}?servico=${encodeURIComponent(s.formLabel)}`;
  const admin = useAdmin();
  const cover = admin.cover(s.id);
  // A foto escolhida como capa não se repete na galeria logo abaixo.
  const gallery = admin.gallery(s.id).filter((g) => g.image !== cover.image);
  const preview = gallery.slice(0, GALLERY_PREVIEW);
  const rest = gallery.slice(GALLERY_PREVIEW);
  const [expanded, setExpanded] = useState(false);
  // ADD aparece quando a galeria inteira está à vista (depois de "Mostrar mais", ou se não houver mais fotos)
  const showAdd = expanded || rest.length === 0;
  const onRemove = admin.isAdmin ? (g: GalleryItem) => admin.remove(s.id, g.id, g.alt) : undefined;

  function toggleGallery() {
    if (expanded) {
      // Ao recolher, volta ao início da galeria para o usuário não ficar perdido mais abaixo.
      document.getElementById(`${s.anchor}-galeria`)?.scrollIntoView({ block: 'start' });
    }
    setExpanded(!expanded);
  }
  return (
    <section
      id={s.anchor}
      aria-labelledby={`${s.anchor}-titulo`}
      className={`secao ${tinted ? 'bg-gesso' : 'bg-white'}`}
    >
      <div className="container-site">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <figure data-reveal className={`relative ${reverse ? 'lg:order-2' : ''}`}>
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-borda">
              <ResponsiveImage
                name={cover.image}
                upload={cover.upload}
                preview={cover.preview}
                alt={cover.alt}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="size-full object-cover"
              />
            </div>
            <SourceTag real={cover.real} className="absolute bottom-4 left-4" />
            {admin.isAdmin && (
              <button
                type="button"
                onClick={() => admin.openCover(s.id)}
                className="absolute top-3 right-3 inline-flex h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold text-marinho-900 shadow-md transition-colors hover:bg-verde-500"
              >
                <ImageUp className="size-4" aria-hidden="true" /> Trocar imagem
              </button>
            )}
          </figure>

          <div data-reveal>
            <p className="rotulo">{s.category}</p>
            <h2 id={`${s.anchor}-titulo`} className="mt-5 text-h2 text-marinho-900">
              {s.name}
            </h2>
            <div className="mt-5 space-y-4 text-tinta-suave">
              {s.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={quoteUrl}>
                Solicitar orçamento <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                to={whatsappLink(`Olá! Gostaria de mais informações sobre ${s.formLabel}.`)}
                external
                variant="outline"
              >
                <WhatsAppIcon className="size-4" /> Tirar dúvidas
              </ButtonLink>
            </div>
          </div>
        </div>

        <div data-reveal className="mt-12 grid overflow-hidden rounded-lg border border-borda bg-white md:grid-cols-2 lg:mt-16">
          <FeatureList title="Aplicações" items={s.applications} />
          <FeatureList title="Benefícios" items={s.benefits} className="border-t border-borda md:border-t-0 md:border-l" />
        </div>

        {(gallery.length > 0 || admin.isAdmin) && (
          <div data-reveal className="mt-12">
            <h3
              id={`${s.anchor}-galeria`}
              className="scroll-mt-36 text-aux font-bold tracking-[0.12em] text-tinta-suave uppercase"
            >
              Galeria
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
              {preview.map((g) => (
                <GalleryTile key={g.id} item={g} onZoom={onZoom} onRemove={onRemove} sizes="(min-width: 1024px) 600px, 50vw" />
              ))}
            </ul>

            {expanded && rest.length > 0 && (
              <ul
                id={`${s.anchor}-mais-fotos`}
                className="anim-surgir mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
              >
                {rest.map((g) => (
                  <GalleryTile
                    key={g.id}
                    item={g}
                    onZoom={onZoom}
                    onRemove={onRemove}
                    aspect="aspect-[4/3]"
                    sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
                  />
                ))}
              </ul>
            )}

            {rest.length > 0 && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${s.anchor}-mais-fotos`}
                  onClick={toggleGallery}
                  className={buttonClasses('outline')}
                >
                  {expanded ? 'Mostrar menos' : `Mostrar mais fotos (${rest.length})`}
                  <ChevronDown
                    className={`size-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
            {showAdd && <AddButton onClick={() => admin.openAdd(s.id)} target={`galeria ${s.name}`} />}
          </div>
        )}
        {/* Galeria vazia: para o visitante só aparece o ADD discreto (que pede o login) */}
        {gallery.length === 0 && !admin.isAdmin && (
          <AddButton onClick={() => admin.openAdd(s.id)} target={`galeria ${s.name}`} />
        )}
      </div>
    </section>
  );
}

interface GalleryTileProps {
  item: NonNullable<Zoom>;
  onZoom: (z: Zoom) => void;
  onRemove?: (item: GalleryItem) => void;
  sizes: string;
  aspect?: string;
}

function GalleryTile({ item, onZoom, onRemove, sizes, aspect = 'aspect-[16/9]' }: GalleryTileProps) {
  return (
    <li className="relative">
      <button
        type="button"
        onClick={() => onZoom(item)}
        className={`group relative block ${aspect} w-full overflow-hidden rounded-lg bg-borda`}
        aria-label={`Ampliar: ${item.alt}`}
      >
        <ResponsiveImage
          name={item.image}
          upload={item.upload}
          preview={item.preview}
          alt={item.alt}
          sizes={sizes}
          className="img-zoom size-full object-cover"
        />
        <SourceTag real={item.real} className="absolute bottom-3 left-3" />
        <span className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-marinho-900 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand className="size-4" aria-hidden="true" />
        </span>
      </button>
      {onRemove && (
        <RemoveButton onClick={() => onRemove(item)} label={item.alt} className="absolute top-3 right-3" />
      )}
    </li>
  );
}

function FeatureList({ title, items, className = '' }: { title: string; items: string[]; className?: string }) {
  return (
    <div className={`p-6 lg:p-8 ${className}`}>
      <h3 className="text-lg font-bold text-marinho-900">{title}</h3>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[0.9375rem] text-tinta">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-verde-500/15 text-verde-700">
              <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
