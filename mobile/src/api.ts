import type { Pair } from './calc';
import { DICTS, type Lang } from './i18n';
import { load, save } from './storage';

export const SITE = process.env.EXPO_PUBLIC_SITE || 'https://aliobmen.site';
const API = `${SITE}/api/app`;
const TIMEOUT = 30_000;

export type Field = { key: string; label: string; hint?: string; type: string; required: boolean };
export type System = { id: number; name: string; currency: string; fields: Field[] };
export type Status = 'new' | 'awaiting' | 'paid' | 'done' | 'rejected' | 'cancelled' | 'expired';
export type OrderBrief = {
  token: string; number: number; status: Status; status_text: string;
  give: string; give_currency: string; get: string; get_currency: string; created_at: string;
};
export type Start = {
  name: string; title: string; text: string; bot: string; closed: string | null; empty: string | null; open: boolean;
  rates: Partial<Record<'buy' | 'sell', string>>; offer: number; unread: number; orders: OrderBrief[];
  systems: Record<'in' | 'out', System[]>; pairs: Pair[];
};
export type Ask = { name: string; label: string; hint: string; type: string };
export type Remote = { url: string; image: boolean; label?: string };
export type Order = OrderBrief & {
  text: string; labels: Record<string, string>; rate: string; in_name: string; out_name: string;
  copy: string | null; qr: string | null; seconds_left: number | null; need_receipt: boolean; proof: Remote | null;
  messages: { id: number; text: string; time: string; file: Remote | null }[];
  telegram: string | null; linked: boolean; ask: Ask[]; stamp: string; live: boolean;
};
export type Chat = {
  ask: Ask[]; unread: number;
  messages: { id: number; mine: boolean; text: string; time: string; file: Remote | null }[];
};

let guest = '';
let lang: Lang = 'ru';

export async function restore() {
  guest = (await load('guest')) ?? '';
}
export const speak = (l: Lang) => {
  lang = l;
};

export class ApiError extends Error {
  /** Сервер посчитал другие суммы: курс обновился, пока экран был открыт. */
  constructor(message: string, readonly stale = false) {
    super(message);
  }
}

/** Адрес и заголовки файла: картинки заявки и переписки сервер отдаёт только своему гостю. */
export const remote = (path: string) => ({ uri: API + path, headers: guest ? { 'X-Guest': guest } : undefined });

export async function api<R>(path: string, body?: FormData): Promise<R> {
  const say = DICTS[lang];
  const stop = new AbortController();
  // Чек до 8 МБ по слабой связи уходит долго.
  const timer = setTimeout(() => stop.abort(), body ? TIMEOUT * 4 : TIMEOUT);
  let status: number;
  let data: any;
  try {
    const r = await fetch(API + path, {
      method: body ? 'POST' : 'GET', body, signal: stop.signal,
      headers: { Accept: 'application/json', 'Accept-Language': lang, ...(guest ? { 'X-Guest': guest } : {}) },
    });
    status = r.status;
    const fresh = r.headers.get('X-Guest');
    if (fresh && fresh !== guest) {
      guest = fresh;
      await save('guest', fresh);
    }
    data = await r.json().catch(() => null);
  } catch {
    throw new ApiError(say.offline);
  } finally {
    clearTimeout(timer);
  }
  if (status === 429) throw new ApiError(say.busy);
  if (status === 413) throw new ApiError(say.tooBig);
  if (status >= 400 || !data || data.error) throw new ApiError(data?.error || say.failed, !!data?.quote);
  return data;
}

export function formData(values: Record<string, string | Blob | null | undefined>) {
  const d = new FormData();
  for (const [k, v] of Object.entries(values)) if (v !== null && v !== undefined) d.append(k, v as string);
  return d;
}

export const errorText = (e: unknown) => (e instanceof ApiError ? e.message : DICTS[lang].failed);
