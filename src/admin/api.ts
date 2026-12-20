import type { Collection, ContentItem, GalleryCollection } from '../content/schema';

const SESSION_KEY = 'dryconstruct-painel';

export interface Session {
  token: string;
  expires: number;
}

export class SessionExpired extends Error {}

export function loadSession(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Session | null;
    return s && s.expires > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null): void {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

async function post<T>(url: string, body: unknown, token?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Verifique a internet e tente de novo.');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 401 && token) throw new SessionExpired(data.error ?? 'Sua sessão expirou. Entre de novo.');
  if (res.status === 404) throw new Error('O painel não está disponível nesta hospedagem.');
  if (!res.ok) throw new Error(data.error ?? 'Não foi possível concluir. Tente de novo.');
  return data;
}

export function login(email: string, password: string): Promise<Session> {
  return post<Session>('/api/login', { email, password });
}

export interface SendResult {
  mode: 'github' | 'local';
  items?: ContentItem[];
}

export function addItems(token: string, collection: Collection, items: unknown[]): Promise<SendResult> {
  return post<SendResult>('/api/conteudo', { action: 'add', collection, items }, token);
}

export function removeItem(token: string, collection: Collection, id: string): Promise<SendResult> {
  return post<SendResult>('/api/conteudo', { action: 'remove', collection, id }, token);
}

export function setCover(token: string, service: GalleryCollection, collection: string, id: string): Promise<SendResult> {
  return post<SendResult>('/api/conteudo', { action: 'cover', service, collection, id }, token);
}
