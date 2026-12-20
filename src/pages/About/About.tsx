import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { paths } from '../../config/routes';
import { projects } from '../../data/projects';
import { services } from '../../data/services';
import { CtaBand } from '../../components/CtaBand/CtaBand';
import { DifferentialsStrip } from '../../components/DifferentialsStrip/DifferentialsStrip';
import { PageHero } from '../../components/PageHero/PageHero';
import { ResponsiveImage } from '../../components/ResponsiveImage/ResponsiveImage';
import { Seo } from '../../components/Seo/Seo';

/** Etapas reais de um atendimento — por isso numeradas. */
const steps = [
  {
    title: 'Conversa inicial',
    text: 'Você conta o que precisa: tipo de ambiente, medidas aproximadas, cidade e prazo desejado.',
  },
  {
    title: 'Avaliação e proposta',
    text: 'Analisamos o projeto, indicamos o sistema mais adequado e apresentamos o orçamento com o escopo definido.',
  },
  {
    title: 'Fornecimento dos materiais',
    text: 'Providenciamos perfis, chapas, placas e acessórios necessários para a execução.',
  },
  {
    title: 'Execução e acabamento',
    text: 'Nossa equipe monta a estrutura, faz o fechamento e entrega a superfície pronta para o acabamento final.',
  },
];

const gallery = ['drywall-ambiente-comercial', 'forro-removivel-corporativo', 'ampliacao-terraco'].map(
  (id) => projects.find((p) => p.id === id)!,
);

export function About() {
  return (
    <>
      <Seo
        title="A Empresa"
        description="Conheça a Dry Construct: construção a seco em Curitiba com fornecimento de materiais e execução completa em Drywall, Steel Frame e forros removíveis."
        path={paths.about}
      />

      <PageHero
        eyebrow="A Empresa"
        title="Execuções em"
        highlight="construções a seco"
        intro="Fornecimento de materiais e mão de obra especializada em Drywall, Steel Frame e forros removíveis, em Curitiba."
        image="steel-frame-edificacao-comercial"
        imageAlt="Edificação em construção a seco executada pela Dry Construct em Curitiba"
        imageNote="Obra Dry Construct"
      />

      {/* QUEM SOMOS */}
      <section className="secao bg-white" aria-labelledby="quem-titulo">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5">
            <p className="rotulo">Quem somos</p>
            <h2 id="quem-titulo" className="mt-5 text-h2 text-marinho-900">
              Uma empresa dedicada à construção a seco.
            </h2>
          </div>
          <div data-reveal className="space-y-4 text-lead text-tinta-suave lg:col-span-7 lg:pt-10">
            <p>
              A Dry Construct é uma empresa de Curitiba especializada em construção a seco. Trabalhamos com sistemas
              que substituem a alvenaria convencional em paredes, forros e estruturas, com obras mais limpas e
              organizadas.
            </p>
            <p>
              Nosso modelo de trabalho une as duas pontas da obra: fornecemos os materiais e executamos a mão de obra.
              Assim, quem contrata tem um único responsável pelo resultado, do planejamento ao acabamento.
            </p>
            <p>
              Nossa equipe é composta por profissionais preparados para analisar cada projeto e apresentar
              alternativas viáveis, que atendam às expectativas de cada cliente.
            </p>
          </div>
        </div>

        <div className="container-site mt-16 grid grid-cols-2 gap-4 md:grid-cols-12 lg:mt-20">
          {gallery.map((p, i) => (
            <figure
              key={p.id}
              data-reveal
              className={`flex flex-col ${i === 0 ? 'col-span-2 md:col-span-6' : 'md:col-span-3'}`}
            >
              <div className={`relative overflow-hidden rounded-lg bg-gesso ${i === 0 ? 'aspect-[16/10]' : 'aspect-[3/4] md:aspect-auto md:min-h-0 md:flex-1'}`}>
                <ResponsiveImage
                  name={p.photos[0].image}
                  alt={p.photos[0].alt}
                  sizes={i === 0 ? '(min-width: 768px) 600px, 100vw' : '(min-width: 768px) 300px, 50vw'}
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-aux text-tinta-suave">{p.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ÁREAS DE ATUAÇÃO */}
      <section className="secao bg-gesso" aria-labelledby="atuacao-titulo">
        <div className="container-site">
          <div data-reveal>
            <p className="rotulo">Áreas de atuação</p>
            <h2 id="atuacao-titulo" className="mt-5 text-h2 text-marinho-900">
              Três sistemas, uma mesma equipe
            </h2>
          </div>
          <ul data-reveal className="mt-12 overflow-hidden rounded-lg border border-borda bg-white">
            {services.map((s, i) => (
              <li key={s.id} className={i > 0 ? 'border-t border-borda' : ''}>
                <Link
                  to={`${paths.services}#${s.anchor}`}
                  className="group grid items-center gap-2 p-6 transition-colors duration-200 hover:bg-gesso/60 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] md:gap-10 lg:px-8"
                >
                  <span>
                    <span className="block text-aux font-semibold text-verde-700">{s.category}</span>
                    <span className="mt-1 block text-h3 text-marinho-900">{s.name}</span>
                  </span>
                  <span className="text-tinta-suave">{s.summary}</span>
                  <span className="mt-2 flex size-11 items-center justify-center rounded-full border border-borda text-marinho-900 transition-colors duration-200 group-hover:border-verde-500 group-hover:bg-verde-500 md:mt-0">
                    <ArrowRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">Conhecer {s.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FORMA DE TRABALHO */}
      <section className="textura-linhas secao bg-marinho-900 text-white" aria-labelledby="processo-titulo">
        <div className="container-site">
          <div data-reveal className="max-w-2xl">
            <p className="rotulo rotulo-claro">Forma de trabalho</p>
            <h2 id="processo-titulo" className="mt-5 text-h2">
              Do primeiro contato à entrega
            </h2>
          </div>
          <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li
                key={step.title}
                data-reveal
                style={{ transitionDelay: `${i * 60}ms` }}
                className="rounded-lg border border-white/12 bg-white/4 p-6 lg:p-8"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-verde-500 text-sm font-bold text-marinho-900">
                  {i + 1}
                </span>
                <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DIFERENCIAIS */}
      <section className="secao bg-white" aria-labelledby="dif-titulo">
        <div className="container-site">
          <div data-reveal className="max-w-2xl">
            <p className="rotulo">Diferenciais</p>
            <h2 id="dif-titulo" className="mt-5 text-h2 text-marinho-900">
              O que você encontra na Dry Construct
            </h2>
          </div>
          <DifferentialsStrip className="mt-12" />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
