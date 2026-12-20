import data from '../content/capas.json';
import type { Covers } from '../content/schema';

/**
 * Imagem principal (capa) de cada serviço.
 * O conteúdo fica em src/content/capas.json e pode ser trocado pelo painel ("Trocar imagem").
 */
export const covers = data as Covers;

// npm run dev: quando o painel grava o JSON, recarrega a página para mostrar o conteúdo novo.
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
