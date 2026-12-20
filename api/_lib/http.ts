import { ConfigError } from './auth.js';
import { InputError } from './content.js';

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

export async function readJsonBody<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new InputError('Requisição inválida.');
  }
}

/** Converte erros em respostas, sem expor detalhes internos ao navegador. */
export function failure(error: unknown): Response {
  if (error instanceof InputError) return json({ error: error.message }, 400);
  if (error instanceof ConfigError) {
    console.error('[painel] configuração:', error.message);
    return json({ error: 'O painel ainda não foi configurado no servidor.' }, 503);
  }
  console.error('[painel] erro:', error);
  return json({ error: 'Não foi possível salvar agora. Tente de novo em instantes.' }, 500);
}
