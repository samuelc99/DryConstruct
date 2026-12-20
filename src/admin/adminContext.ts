import { createContext, useContext } from 'react';
import type { Collection, GalleryCollection, GalleryItem, Inspiration } from '../content/schema';

/** Item recém-enviado pelo painel, mostrado com a foto local até o site ser publicado de novo. */
export type Pending<T> = T & { preview?: string };

export interface AdminApi {
  isAdmin: boolean;
  /** Abre o envio de fotos (pede usuário e senha antes, se precisar). */
  openAdd: (collection: Collection, defaults?: { category?: string }) => void;
  /** Remove um item, depois de confirmar com o usuário. */
  remove: (collection: Collection, id: string, label: string) => void;
  gallery: (collection: GalleryCollection) => Pending<GalleryItem>[];
  inspirations: () => Pending<Inspiration>[];
  /** Imagem principal (capa) atual de um serviço. */
  cover: (service: GalleryCollection) => Pending<GalleryItem>;
  /** Abre a escolha de outra foto para a capa do serviço. */
  openCover: (service: GalleryCollection) => void;
}

export const AdminContext = createContext<AdminApi | null>(null);

export function useAdmin(): AdminApi {
  const api = useContext(AdminContext);
  if (!api) throw new Error('useAdmin precisa estar dentro de <AdminProvider>');
  return api;
}
