import type { GalleryCollection, GalleryItem } from '../content/schema';
import { covers } from './covers';

/** O id do serviço também identifica a galeria dele em src/content/galerias.json. */
export type ServiceId = GalleryCollection;

export interface Service {
  id: ServiceId;
  /** Âncora usada em /servicos#<anchor> */
  anchor: string;
  name: string;
  /** Valor exibido no campo "Tipo de projeto" do formulário */
  formLabel: string;
  /** Rótulo curto de categoria exibido nos cards */
  category: string;
  /** Texto do link "Conhecer ..." */
  linkLabel: string;
  summary: string;
  description: string[];
  applications: string[];
  benefits: string[];
  /** Imagem principal: vem de src/content/capas.json (pode ser trocada pelo painel) */
  cover: GalleryItem;
}

export const services: Service[] = [
  {
    id: 'drywall',
    anchor: 'drywall',
    name: 'Drywall',
    formLabel: 'Drywall',
    linkLabel: 'Conhecer o Drywall',
    category: 'Paredes, forros e revestimentos',
    summary:
      'Paredes, divisórias, forros e revestimentos em chapas de gesso sobre estrutura metálica.',
    description: [
      'O drywall é um sistema de construção a seco formado por perfis de aço galvanizado e chapas de gesso. Com ele é possível criar paredes, fechar ambientes, rebaixar tetos e revestir superfícies sem a umidade e o entulho de uma obra convencional.',
      'Fornecemos as chapas, os perfis e os acessórios e executamos a montagem completa, do alinhamento da estrutura ao tratamento de juntas, deixando a superfície pronta para pintura.',
    ],
    applications: [
      'Paredes e divisórias internas',
      'Forros lisos, rebaixados e com sancas para iluminação',
      'Revestimento de paredes existentes',
      'Ambientes residenciais, comerciais e corporativos',
    ],
    benefits: [
      'Obra mais limpa e com menos entulho',
      'Instalações elétricas e hidráulicas embutidas na estrutura',
      'Possibilidade de isolamento acústico com lã mineral',
      'Facilidade para reformar e reorganizar ambientes',
    ],
    cover: covers['drywall'],
  },
  {
    id: 'steel-frame',
    anchor: 'steel-frame',
    name: 'Steel Frame',
    formLabel: 'Steel Frame',
    linkLabel: 'Conhecer o Steel Frame',
    category: 'Sistema estrutural',
    summary:
      'Construções e ampliações com estrutura de perfis leves de aço galvanizado.',
    description: [
      'No Steel Frame, a estrutura da edificação é formada por perfis leves de aço galvanizado, fechados com placas e preenchidos com isolantes. O sistema permite construir de forma racionalizada, com controle das medidas e menos desperdício de material.',
      'Atuamos na montagem da estrutura e no fechamento, em construções novas e em ampliações, com fornecimento dos materiais e mão de obra própria.',
    ],
    applications: [
      'Estruturas metálicas leves',
      'Construções residenciais e comerciais',
      'Ampliações e novos pavimentos',
      'Estruturas de telhado',
    ],
    benefits: [
      'Estrutura leve, que reduz a carga sobre a fundação',
      'Canteiro organizado e obra a seco',
      'Precisão de medidas na montagem',
      'Compatível com diferentes acabamentos de fachada e interiores',
    ],
    cover: covers['steel-frame'],
  },
  {
    id: 'forro-removivel',
    anchor: 'forro-removivel',
    name: 'Forros removíveis',
    formLabel: 'Forro removível',
    linkLabel: 'Conhecer os forros removíveis',
    category: 'Forros modulares',
    summary:
      'Forros modulares em placas que podem ser retiradas para acesso às instalações.',
    description: [
      'O forro removível é composto por placas modulares apoiadas em perfis aparentes. Cada placa pode ser retirada individualmente, o que facilita a manutenção de instalações elétricas, de dados e de climatização acima do forro.',
      'Instalamos forros removíveis em escritórios, lojas e outros ambientes que precisam de acesso frequente ao entreforro, com placas lisas ou perfuradas conforme o projeto.',
    ],
    applications: [
      'Escritórios e ambientes corporativos',
      'Lojas e espaços comerciais',
      'Salas técnicas e áreas com muitas instalações',
      'Ambientes internos residenciais',
    ],
    benefits: [
      'Acesso rápido às instalações sem quebrar o forro',
      'Substituição individual de placas',
      'Integração com luminárias e grelhas de ar-condicionado',
      'Opções de placas lisas ou perfuradas',
    ],
    cover: covers['forro-removivel'],
  },
];

export function getService(id: ServiceId): Service {
  return services.find((s) => s.id === id)!;
}
