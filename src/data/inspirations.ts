import data from '../content/inspiracoes.json';
import { inspirationCategories, type Inspiration, type InspirationCategoryId } from '../content/schema';

/**
 * Galeria de INSPIRAÇÕES — imagens de referência (Pexels e Unsplash, licenças livres para uso comercial).
 * Não são obras executadas pela Dry Construct. Créditos em assets-src/ilustrativas/CREDITOS.md.
 *
 * O conteúdo fica em src/content/inspiracoes.json e pode ser editado pelo painel (botão ADD).
 * As categorias são organizadas pelo TIPO DE SOLUÇÃO (forro, sanca, parede, moldura, divisória,
 * fachada), não pelo cômodo: toda referência precisa mostrar algo que a empresa executa em
 * drywall ou steel frame, para que o "Quero algo parecido" faça sentido.
 */
export { inspirationCategories };
export type { Inspiration, InspirationCategoryId };

export const inspirations = data as Inspiration[];

export function categoryLabel(id: InspirationCategoryId): string {
  return inspirationCategories.find((c) => c.id === id)?.label ?? '';
}

// npm run dev: quando o painel grava o JSON, recarrega a página para mostrar o conteúdo novo.
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
