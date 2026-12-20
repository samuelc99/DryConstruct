import type { ImageName } from './images';
import type { ServiceId } from './services';

/**
 * Obras efetivamente executadas pela Dry Construct.
 * Fotografias recuperadas do site antigo (dryconstruct.com.br, via Web Archive).
 *
 * Para adicionar uma obra: coloque as fotos em assets-src/obras/, rode `npm run images`
 * e acrescente um item abaixo. Somente fotos reais da empresa devem entrar nesta lista.
 *
 * ⚠ Títulos e descrições foram escritos a partir do que é visível nas fotos;
 * confirme os detalhes (tipo de obra, local) com a empresa.
 */
export interface Project {
  id: string;
  title: string;
  service: ServiceId;
  type: 'Residencial' | 'Comercial';
  description: string;
  photos: { image: ImageName; alt: string }[];
}

export const projects: Project[] = [
  {
    id: 'drywall-ambiente-comercial',
    title: 'Forro e paredes em ambiente comercial',
    service: 'drywall',
    type: 'Comercial',
    description:
      'Execução de forro e paredes em drywall em um salão amplo, com aberturas para janelas internas. Na foto, a etapa de tratamento de juntas antes do acabamento.',
    photos: [
      {
        image: 'drywall-comercial-forro-paredes',
        alt: 'Salão comercial com forro e paredes em drywall em fase de tratamento de juntas',
      },
    ],
  },
  {
    id: 'steel-frame-edificacao',
    title: 'Edificação com fechamento externo',
    service: 'steel-frame',
    type: 'Comercial',
    description:
      'Edificação em construção a seco em Curitiba, com fechamento externo em placas e tratamento de juntas em andamento.',
    photos: [
      {
        image: 'steel-frame-edificacao-comercial',
        alt: 'Fachada de edificação em construção a seco com placas e juntas tratadas, em Curitiba',
      },
    ],
  },
  {
    id: 'forro-removivel-corporativo',
    title: 'Instalação de forro removível',
    service: 'forro-removivel',
    type: 'Comercial',
    description:
      'Forro modular com placas lisas e perfuradas sobre perfis aparentes, com acesso ao entreforro para manutenção das instalações.',
    photos: [
      {
        image: 'forro-removivel-instalacao',
        alt: 'Forro removível em instalação, com placas perfuradas, placa lisa e estrutura metálica visível',
      },
    ],
  },
  {
    id: 'ampliacao-terraco',
    title: 'Ampliação em terraço residencial',
    service: 'steel-frame',
    type: 'Residencial',
    description:
      'Novo ambiente construído a seco sobre o terraço de um edifício, com aberturas para porta e janela já definidas.',
    photos: [
      {
        image: 'steel-frame-ampliacao-residencial',
        alt: 'Ampliação em construção a seco no terraço de um edifício residencial',
      },
    ],
  },
];
