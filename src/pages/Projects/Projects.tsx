import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { paths } from '../../config/routes';
import { AddButton } from '../../admin/AdminControls';
import { useAdmin } from '../../admin/adminContext';
import { inspirationCategories, type InspirationCategoryId } from '../../data/inspirations';
import { projects, type Project } from '../../data/projects';
import { getService } from '../../data/services';
import { CtaBand } from '../../components/CtaBand/CtaBand';
import { InspirationCard } from '../../components/InspirationCard/InspirationCard';
import { Lightbox } from '../../components/Lightbox/Lightbox';
import { PageHero } from '../../components/PageHero/PageHero';
import { ProjectCard } from '../../components/ProjectCard/ProjectCard';
import { Seo } from '../../components/Seo/Seo';
import { WhatsAppIcon } from '../../components/WhatsAppButton/WhatsAppIcon';
import { whatsappLink } from '../../utils/whatsapp';

const isCategory = (v: string | null): v is InspirationCategoryId => inspirationCategories.some((c) => c.id === v);

/**
 * Mosaico das inspirações (desktop, 12 colunas): blocos de 5 peças — uma grande (6×2) e quatro
 * menores (3×1) —, alternando o lado da peça grande. Sobras ocupam a linha inteira, divididas por igual.
 */
function mosaicClass(index: number, total: number): { cls: string; large: boolean } {
  const fullBlocks = Math.floor(total / 5) * 5;
  if (index >= fullBlocks) {
    const rest = total - fullBlocks;
    const span = { 1: 'lg:col-span-12', 2: 'lg:col-span-6', 3: 'lg:col-span-4', 4: 'lg:col-span-3' }[rest];
    return { cls: `${span} lg:row-span-1`, large: rest <= 2 };
  }
  const pos = index % 5;
  const block = Math.floor(index / 5);
  if (pos === 0) {
    return { cls: `lg:col-span-6 lg:row-span-2 ${block % 2 === 1 ? 'lg:col-start-7' : ''}`, large: true };
  }
  return { cls: 'lg:col-span-3 lg:row-span-1', large: false };
}

/** Tablet: a cada três peças, uma ocupa as duas colunas. */
const tabletClass = (index: number) => (index % 3 === 0 ? 'md:col-span-2' : '');

export function Projects() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('categoria');
  const category = isCategory(raw) ? raw : null;
  const [open, setOpen] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);
  const admin = useAdmin();
  const inspirations = admin.inspirations();

  const filtered = category ? inspirations.filter((i) => i.category === category) : inspirations;

  const selectCategory = (id: InspirationCategoryId | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set('categoria', id);
    else next.delete('categoria');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  /** Sem filtro, mostra dois blocos do mosaico (10 peças) e o restante sob demanda. */
  const INITIAL = 10;
  const visible = category || showAll ? filtered : filtered.slice(0, INITIAL);
  const canShowMore = !category && !showAll && filtered.length > INITIAL;
  // ADD aparece quando todas as referências estão à vista (depois de "Ver todas" ou com um filtro)
  const showAdd = !canShowMore && (filtered.length > 0 || admin.isAdmin);
  const removeHandler = (item: { id: string; title: string }) =>
    admin.isAdmin ? () => admin.remove('inspiracoes', item.id, item.title) : undefined;

  const [p1, p2, p3, p4] = projects;

  return (
    <>
      <Seo
        title="Projetos e Inspirações"
        description="Veja obras de Drywall, Steel Frame e forros removíveis executadas pela Dry Construct e encontre inspirações de forros, sancas, paredes, molduras, divisórias e fachadas."
        path={paths.projects}
      />

      <PageHero
        eyebrow="Projetos"
        title="Projetos e"
        highlight="inspirações"
        intro="Conheça obras executadas pela nossa equipe e encontre referências para o seu próximo projeto."
        image="forro-lobby-iluminacao"
        imageAlt="Lobby com forro com iluminação linear embutida e parede ripada em madeira"
        imageNote="Imagem ilustrativa"
      >
        <div className="flex flex-wrap gap-3">
          <a href="#obras" className="inline-flex h-11 items-center rounded-full bg-white px-5 text-btn font-semibold text-marinho-900 transition-colors duration-200 hover:bg-verde-500">
            Projetos realizados
          </a>
          <a href="#inspiracoes" className="inline-flex h-11 items-center rounded-full border border-white/35 px-5 text-btn font-semibold text-white transition-colors duration-200 hover:border-white hover:bg-white/10">
            Inspirações
          </a>
        </div>
      </PageHero>

      {/* ============ A. PROJETOS REALIZADOS (fotos reais) ============ */}
      <section id="obras" aria-labelledby="obras-titulo" className="secao bg-white">
        <div className="container-site">
          <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="rotulo">Portfólio</p>
              <h2 id="obras-titulo" className="mt-5 text-h2 text-marinho-900">
                Projetos realizados
              </h2>
            </div>
            <p className="max-w-sm text-tinta-suave md:text-right">
              Fotos de obras executadas pela Dry Construct. Toque em uma foto para ampliar.
            </p>
          </div>

          <div
            data-reveal
            className="mt-12 grid gap-4 md:grid-cols-12 md:grid-rows-[repeat(3,15rem)] lg:grid-rows-[repeat(3,17.5rem)]"
          >
            <ProjectCard project={p1} onOpen={setOpen} large className="aspect-[4/3] md:col-span-7 md:row-span-2 md:aspect-auto" />
            <ProjectCard project={p2} onOpen={setOpen} className="aspect-[4/3] md:col-span-5 md:aspect-auto" />
            <ProjectCard project={p3} onOpen={setOpen} className="aspect-[4/3] md:col-span-5 md:aspect-auto" />
            <div className="textura-linhas flex flex-col justify-between gap-6 rounded-lg bg-marinho-900 p-6 text-white md:col-span-7 lg:p-10">
              <div>
                <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-verde-500" />
                <h3 className="mt-5 text-h3">Quer ver obras parecidas com o seu projeto?</h3>
                <p className="mt-3 max-w-md text-white/70">Peça mais referências à nossa equipe pelo WhatsApp.</p>
              </div>
              <a
                href={whatsappLink('Olá! Gostaria de ver mais referências de obras da Dry Construct.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 self-start rounded-md bg-verde-500 px-6 text-btn font-semibold text-marinho-900 transition-colors duration-200 hover:bg-verde-400"
              >
                <WhatsAppIcon className="size-4" /> Pedir referências
              </a>
            </div>
            {p4 && <ProjectCard project={p4} onOpen={setOpen} className="aspect-[4/3] md:col-span-5 md:aspect-auto" />}
          </div>
        </div>
      </section>

      {/* ============ B. INSPIRAÇÕES (imagens de referência) ============ */}
      <section id="inspiracoes" aria-labelledby="insp-titulo" className="secao bg-gesso">
        <div className="container-site">
          <div data-reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="rotulo">Referências</p>
              <h2 id="insp-titulo" className="mt-5 text-h2 text-marinho-900">
                Inspirações para o seu projeto
              </h2>
              <p className="mt-4 max-w-xl text-tinta-suave">
                Viu um forro, uma sanca, uma parede ou uma fachada que combina com você? Toque em “Quero algo parecido” e fale com a gente pelo WhatsApp.
              </p>
            </div>
            <p className="flex gap-3 rounded-lg border border-borda bg-white p-4 text-sm text-tinta lg:col-span-5">
              <Info className="mt-0.5 size-5 shrink-0 text-verde-700" aria-hidden="true" />
              <span>
                <strong className="font-bold">Imagens ilustrativas.</strong> As fotos desta galeria são referências
                visuais e não são obras executadas pela Dry Construct.
              </span>
            </p>
          </div>

          <div role="group" aria-label="Filtrar inspirações por categoria" className="-mx-5 mt-10 overflow-x-auto px-5 md:mx-0 md:px-0">
            <ul className="flex gap-2 pb-2 lg:flex-wrap">
              <li className="shrink-0">
                <FilterChip active={!category} onClick={() => selectCategory(null)}>
                  Todas
                </FilterChip>
              </li>
              {inspirationCategories.map((c) => (
                <li key={c.id} className="shrink-0">
                  <FilterChip active={category === c.id} onClick={() => selectCategory(c.id)}>
                    {c.short}
                  </FilterChip>
                </li>
              ))}
            </ul>
          </div>

          <p className="sr-only" aria-live="polite">
            {filtered.length} inspirações exibidas
          </p>

          {category ? (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <li key={item.id} data-reveal className="flex">
                  <InspirationCard item={item} onRemove={removeHandler(item)} large className="aspect-[4/3] w-full" />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-8 grid grid-flow-dense gap-4 md:auto-rows-[16rem] md:grid-cols-2 lg:auto-rows-[15rem] lg:grid-cols-12">
              {visible.map((item, i) => {
                const m = mosaicClass(i, visible.length);
                return (
                  <li key={item.id} data-reveal className={`flex ${tabletClass(i)} ${m.cls}`}>
                    <InspirationCard
                      item={item}
                      onRemove={removeHandler(item)}
                      large={m.large}
                      className="aspect-[16/11] w-full md:aspect-auto"
                      sizes={m.large ? '(min-width: 1024px) 620px, 100vw' : '(min-width: 1024px) 300px, (min-width: 768px) 50vw, 100vw'}
                    />
                  </li>
                );
              })}
            </ul>
          )}

          {canShowMore && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex h-12 items-center rounded-md border border-borda bg-white px-6 text-btn font-semibold text-marinho-900 transition-colors duration-200 hover:border-marinho-900"
              >
                Ver todas as inspirações ({filtered.length})
              </button>
            </div>
          )}
          {showAdd && (
            <AddButton
              onClick={() => admin.openAdd('inspiracoes', { category: category ?? undefined })}
              target="galeria de inspirações"
            />
          )}
        </div>
      </section>

      <CtaBand surface="gesso" />

      <Lightbox
        image={open?.photos[0].image ?? null}
        alt={open?.photos[0].alt ?? ''}
        caption={
          open && (
            <>
              <strong className="font-semibold text-white">{open.title}</strong>
              <span className="mt-1 block text-sm text-white/70">
                {getService(open.service).name}, obra {open.type.toLowerCase()}. {open.description}
              </span>
            </>
          )
        }
        onClose={() => setOpen(null)}
      />
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-11 items-center rounded-full border px-5 text-btn font-semibold whitespace-nowrap transition-colors duration-200 ${
        active ? 'border-marinho-900 bg-marinho-900 text-white' : 'border-borda bg-white text-tinta hover:border-marinho-900'
      }`}
    >
      {children}
    </button>
  );
}
