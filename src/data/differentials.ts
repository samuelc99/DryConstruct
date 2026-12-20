import { ClipboardCheck, Hammer, PackageCheck, Ruler, type LucideIcon } from 'lucide-react';

export interface Differential {
  icon: LucideIcon;
  title: string;
  text: string;
}

/** Diferenciais descritos sem promessas técnicas ou comerciais não comprovadas. */
export const differentials: Differential[] = [
  {
    icon: PackageCheck,
    title: 'Material e mão de obra',
    text: 'Fornecemos os materiais e executamos o serviço. Você trata com uma única empresa do início ao fim.',
  },
  {
    icon: Ruler,
    title: 'Soluções sob medida',
    text: 'Cada ambiente é avaliado para definir o sistema, os materiais e o acabamento mais adequados.',
  },
  {
    icon: Hammer,
    title: 'Cuidado na execução',
    text: 'Estrutura alinhada, juntas bem tratadas e superfície pronta para o acabamento final.',
  },
  {
    icon: ClipboardCheck,
    title: 'Atendimento direto',
    text: 'Conversa clara sobre escopo, etapas e orçamento, pelo WhatsApp ou por e-mail.',
  },
];
