import { adminCredentials, clearFailures, createSession, isLocked, registerFailure, verifyPassword } from './_lib/auth.js';
import { clientIp, failure, json, readJsonBody } from './_lib/http.js';

/** POST /api/login  { user, password }  →  { token, expires } */
export async function POST(request: Request): Promise<Response> {
  try {
    const ip = clientIp(request);
    if (isLocked(ip)) {
      return json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' }, 429);
    }
    const body = await readJsonBody<{ user?: unknown; password?: unknown }>(request);
    const user = typeof body.user === 'string' ? body.user.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const admin = adminCredentials();

    // Confere a senha mesmo com usuário errado, para o tempo de resposta não revelar qual dos dois falhou.
    const passwordOk = password.length > 0 && password.length <= 200 && verifyPassword(password, admin.hash);
    if (user !== admin.user || !passwordOk) {
      registerFailure(ip);
      await new Promise((r) => setTimeout(r, 700));
      return json({ error: 'Usuário ou senha incorretos.' }, 401);
    }
    clearFailures(ip);
    return json(createSession(admin.user));
  } catch (error) {
    return failure(error);
  }
}
