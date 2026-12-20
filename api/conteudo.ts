import { verifySession } from './_lib/auth.js';
import { addItems, removeItem, setCover } from './_lib/content.js';
import { failure, json, readJsonBody } from './_lib/http.js';
import { getStorage } from './_lib/storage.js';

/**
 * POST /api/conteudo  (exige sessão do painel)
 *   { action: "add", collection, items: [...] }   → adiciona fotos
 *   { action: "remove", collection, id }          → remove uma foto
 *   { action: "cover", service, collection, id }  → usa uma foto como capa do serviço
 */
export async function POST(request: Request): Promise<Response> {
  try {
    if (!verifySession(request.headers.get('authorization'))) {
      return json({ error: 'Sua sessão expirou. Entre de novo.' }, 401);
    }
    const body = await readJsonBody<{ action?: unknown; collection?: unknown; items?: unknown; id?: unknown; service?: unknown }>(request);
    const storage = getStorage();
    if (body.action === 'add') {
      const items = await addItems(storage, body);
      return json({ ok: true, mode: storage.mode, items });
    }
    if (body.action === 'remove') {
      await removeItem(storage, body);
      return json({ ok: true, mode: storage.mode });
    }
    if (body.action === 'cover') {
      const cover = await setCover(storage, body);
      return json({ ok: true, mode: storage.mode, cover });
    }
    return json({ error: 'Ação inválida.' }, 400);
  } catch (error) {
    return failure(error);
  }
}
