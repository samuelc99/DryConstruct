import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { paths } from '../../config/routes';
import { inspirations, categoryLabel } from '../../data/inspirations';
import { projects } from '../../data/projects';
import { getService, services } from '../../data/services';
import { ButtonLink } from '../../components/Button/Button';
import { CtaBand } from '../../components/CtaBand/CtaBand';
import { DifferentialsStrip } from '../../components/DifferentialsStrip/DifferentialsStrip';
import { ResponsiveImage } from '../../components/ResponsiveImage/ResponsiveImage';
import { Seo } from '../../components/Seo/Seo';
import { ServiceCard } from '../../components/ServiceCard/ServiceCard';
import { SourceTag } from '../../components/SourceTag/SourceTag';

/**
 * Inspirações em destaque na Home. Se alguma for removida pelo painel, completa com as próximas
 * da galeria para o bloco continuar com quatro peças.
 */
const preferredInspirations = ['forro-rebaixado', 'sanca-pe-direito', 'parede-molduras', 'steel-frame-casa'];
const featuredInspirations = [
  ...preferredInspirations.flatMap((id) => inspirations.filter((i) => i.id === id)),
  ...inspirations.filter((i) => !preferredInspirations.includes(i.id)),
].slice(0, 4);

/** Obras em destaque: as três fotos reais de melhor leitura. */
const featuredProjects = ['drywall-ambiente-comercial', 'forro-removivel-corporativo', 'steel-frame-edificacao'].map(
  (id) => projects.find((p) => p.id === id)!,
);

export function Home() {
  const [main, ...side] = featuredProjects;

  return (
    <>
      <Seo
        title="Dry Construct | Drywall e Steel Frame em Curitiba"
        description="Construção a seco com qualidade do início ao acabamento: fornecimento de materiais e execução completa em Drywall, Steel Frame e forros removíveis em Curitiba – PR."
        path={paths.home}
      />

      {/* ============ HERO ============ */}
      {/* Mesmo recurso das páginas internas: fotografia sangrando à direita, fundindo-se ao marinho em degradê */}
      <section className="textura-linhas relative flex flex-col overflow-hidden bg-marinho-900 text-white md:block">
        <figure className="relative aspect-[4/3] sm:aspect-[16/9] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[54%] lg:w-[58%]">
          <ResponsiveImage
            name="sala-painel-amadeirado"
            alt="Sala integrada finalizada, com forro liso, spots embutidos e parede revestida em madeira"
            priority
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 54vw, 100vw"
            className="absolute inset-0 size-full object-cover object-[60%_50%]"
          />
          {/* Degradê lateral (desktop/tablet) e inferior (mobile) */}
          <span
            aria-hidden="true"
            className="absolute inset-0 hidden bg-gradient-to-r from-marinho-900 via-marinho-900/45 to-transparent md:block md:w-3/5"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-marinho-900 to-transparent md:hidden"
          />
          <figcaption className="absolute right-3 bottom-3 rounded-full bg-marinho-950/70 px-2.5 py-1 text-xs text-white/85">
            Imagem ilustrativa
          </figcaption>
        </figure>

        <div className="container-site relative order-first">
          <div className="flex flex-col justify-center py-14 md:min-h-[540px] md:max-w-[46%] md:py-16 lg:min-h-[594px] lg:max-w-[40%] lg:py-14">
            <span aria-hidden="true" className="anim-surgir block h-1 w-12 rounded-full bg-verde-500" />
            <h1 className="anim-surgir mt-6 text-h1 [animation-delay:60ms]">
              Construção a seco com qualidade do <span className="text-verde-500">início ao acabamento.</span>
            </h1>
            <p className="anim-surgir mt-6 max-w-[440px] text-lead text-white/75 [animation-delay:120ms]">
              Oferecemos soluções completas em Drywall e Steel Frame, com fornecimento de materiais e execução
              especializada.
            </p>
            <div className="anim-surgir mt-10 flex flex-col gap-3 sm:flex-row [animation-delay:180ms]">
              <ButtonLink to={paths.contact}>
                Solicitar orçamento <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to={paths.services} variant="ghost-light">
                Conheça nossos serviços
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SOBRE ============ */}
      <section className="secao bg-white" aria-labelledby="sobre-titulo">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-6">
              <p className="rotulo">Sobre a Dry Construct</p>
              <h2 id="sobre-titulo" className="mt-5 text-h2 text-marinho-900">
                Material e mão de obra com um único responsável.
              </h2>
              <div className="mt-6 space-y-4 text-tinta-suave">
                <p>
                  A Dry Construct atua em Curitiba com Drywall, Steel Frame e forros removíveis. Cuidamos do
                  fornecimento dos materiais e da execução do serviço, para que o seu projeto avance com organização,
                  do planejamento ao acabamento.
                </p>
                <p>
                  Nossa equipe analisa cada projeto e apresenta alternativas viáveis, que atendam às suas expectativas
                  de prazo, uso e acabamento.
                </p>
              </div>
              <Link to={paths.about} className="link-acao mt-8 h-11">
                Conheça a empresa <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div data-reveal className="relative pb-8 lg:col-span-6 lg:pb-0">
              <div className="aspect-[5/4] overflow-hidden rounded-lg bg-gesso">
                <ResponsiveImage
                  name="projeto-planejamento"
                  alt="Profissional analisando o projeto de uma obra sobre a prancheta"
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="size-full object-cover"
                />
              </div>
              <SourceTag real={false} className="absolute top-4 right-4" />
              {/* Foto real sobreposta */}
              <figure className="absolute bottom-0 left-4 w-[38%] rounded-lg bg-white p-2 shadow-[0_24px_48px_-24px_rgb(16_44_64/0.45)] sm:left-8 lg:-bottom-8 lg:-left-8">
                <div className="aspect-[4/3] overflow-hidden rounded-md">
                  <ResponsiveImage
                    name="steel-frame-ampliacao-residencial"
                    alt="Ampliação em construção a seco no terraço de um edifício residencial, obra da Dry Construct"
                    sizes="260px"
                    className="size-full object-cover"
                  />
                </div>
                <figcaption className="px-1 pt-2 pb-1 text-aux font-semibold text-marinho-900">
                  Obra Dry Construct
                </figcaption>
              </figure>
            </div>
          </div>

          <DifferentialsStrip className="mt-16 lg:mt-24" />
        </div>
      </section>

      {/* ============ SERVIÇOS ============ */}
      <section className="secao bg-gesso" aria-labelledby="servicos-titulo">
        <div className="container-site">
          <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="rotulo">Nossos serviços</p>
              <h2 id="servicos-titulo" className="mt-5 text-h2 text-marinho-900">
                Soluções completas em construção a seco
              </h2>
            </div>
            <Link to={paths.services} className="link-acao h-11 shrink-0">
              Ver todos os serviços <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <li
                key={s.id}
                data-reveal
                style={{ transitionDelay: `${i * 60}ms` }}
                className={i === 2 ? 'md:col-span-2 lg:col-span-1' : ''}
              >
                <ServiceCard service={s} wideOnTablet={i === 2} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ PROJETOS REALIZADOS ============ */}
      <section className="secao bg-white" aria-labelledby="obras-titulo">
        <div className="container-site">
          <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="rotulo">Portfólio</p>
              <h2 id="obras-titulo" className="mt-5 text-h2 text-marinho-900">
                Projetos realizados
              </h2>
              <p className="mt-4 text-tinta-suave">Registros de obras executadas pela nossa equipe.</p>
            </div>
            <Link to={`${paths.projects}#obras`} className="link-acao h-11 shrink-0">
              Ver todos os projetos <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            data-reveal
            className="mt-12 grid gap-4 md:grid-cols-12 md:grid-rows-[repeat(2,15rem)] lg:grid-rows-[repeat(2,17rem)]"
          >
            <ProjectTile project={main} className="aspect-[4/3] md:col-span-7 md:row-span-2 md:aspect-auto" large />
            {side.map((p) => (
              <ProjectTile key={p.id} project={p} className="aspect-[16/10] md:col-span-5 md:aspect-auto" />
            ))}
          </div>
        </div>
      </section>

      {/* ============ INSPIRAÇÕES ============ */}
      <section className="secao bg-gesso" aria-labelledby="insp-titulo">
        <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="lg:col-span-3">
            <p className="rotulo">Referências</p>
            <h2 id="insp-titulo" className="mt-5 text-h2 text-marinho-900">
              Inspirações
            </h2>
            <p className="mt-4 text-tinta-suave">
              Forros, sancas, paredes, molduras e fachadas para inspirar o seu projeto. São imagens ilustrativas, não obras da empresa.
            </p>
            <Link to={`${paths.projects}#inspiracoes`} className="link-acao mt-6 h-11">
              Ver galeria completa <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul data-reveal className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:col-span-9">
            {featuredInspirations.map((item) => (
              <li key={item.id}>
                <Link
                  to={`${paths.projects}?categoria=${item.category}#inspiracoes`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-lg bg-borda"
                >
                  <ResponsiveImage
                    name={item.image}
                    upload={item.upload}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 220px, (min-width: 768px) 25vw, 50vw"
                    className="img-zoom size-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-marinho-950/85 via-marinho-950/30 to-transparent p-4 pt-12 text-sm font-semibold text-white">
                    {categoryLabel(item.category)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand surface="gesso" />
    </>
  );
}

function ProjectTile({
  project,
  className = '',
  large = false,
}: {
  project: (typeof projects)[number];
  className?: string;
  large?: boolean;
}) {
  const photo = project.photos[0];
  return (
    <Link to={`${paths.projects}#obras`} className={`group relative block overflow-hidden rounded-lg bg-gesso ${className}`}>
      <ResponsiveImage
        name={photo.image}
        alt={photo.alt}
        sizes={large ? '(min-width: 768px) 700px, 100vw' : '(min-width: 768px) 500px, 100vw'}
        className="img-zoom absolute inset-0 size-full object-cover"
      />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-marinho-950/90 via-marinho-950/40 to-transparent p-5 pt-16 text-white sm:p-6">
        <span className="block text-aux font-semibold text-verde-400">{getService(project.service).name}</span>
        <span className={`mt-1 block font-bold tracking-tight ${large ? 'text-h3' : 'text-lg'}`}>{project.title}</span>
      </span>
      <SourceTag real className="absolute top-4 left-4" />
    </Link>
  );
}
