import data from '../content/galerias.json';
import type { GalleryCollection, GalleryItem } from '../content/schema';

/**
 * Galerias de fotos das seções da página Serviços.
 * O conteúdo fica em src/content/galerias.json e pode ser editado pelo painel (botão ADD).
 */
export const galleries = data as Record<GalleryCollection, GalleryItem[]>;

// npm run dev: quando o painel grava o JSON, recarrega a página para mostrar o conteúdo novo.
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
