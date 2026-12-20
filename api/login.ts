import { adminCredentials, clearFailures, createSession, isLocked, registerFailure, verifyPassword } from './_lib/auth.js';
import { clientIp, failure, json, readJsonBody } from './_lib/http.js';

/** POST /api/login  { email, password }  →  { token, expires } */
export async function POST(request: Request): Promise<Response> {
  try {
    const ip = clientIp(request);
    if (isLocked(ip)) {
      return json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' }, 429);
    }
    const body = await readJsonBody<{ email?: unknown; password?: unknown }>(request);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const admin = adminCredentials();

    // Confere a senha mesmo com e-mail errado, para o tempo de resposta não revelar qual dos dois falhou.
    const passwordOk = password.length > 0 && password.length <= 200 && verifyPassword(password, admin.hash);
    if (email !== admin.email || !passwordOk) {
      registerFailure(ip);
      await new Promise((r) => setTimeout(r, 700));
      return json({ error: 'E-mail ou senha incorretos.' }, 401);
    }
    clearFailures(ip);
    return json(createSession(admin.email));
  } catch (error) {
    return failure(error);
  }
}
