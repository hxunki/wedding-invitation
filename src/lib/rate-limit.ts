import { weddingText as TEXT } from '../config/wedding-text';

/*
 * 도배 막기 (서버에서만 쓴다).
 * 같은 곳에서 짧은 시간에 너무 여러 번 보내면 잠시 받지 않는다.
 *
 * 횟수는 서버의 기억에만 적어 둔다. Netlify 는 서버를 여러 개 띄웠다가 내리기도 하므로
 * 아주 정확한 제한은 아니지만, 자동 프로그램이 수백 건을 한꺼번에 넣는 것은 막아 준다.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** 기억해 두는 곳이 끝없이 커지지 않도록, 이 수를 넘으면 지난 기록을 지운다 */
const MAX_BUCKETS = 5000;

const sweep = (now: number) => {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  // 그래도 많으면(공격 중) 통째로 비운다. 전체 제한이 따로 있으므로 뚫리지 않는다
  if (buckets.size > MAX_BUCKETS) buckets.clear();
};

/** key 가 windowMs 동안 limit 번까지만 통과한다. 넘으면 false */
export const allow = (key: string, limit: number, windowMs: number): boolean => {
  const now = Date.now();
  if (buckets.size > MAX_BUCKETS) sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
};

/** 보낸 곳의 주소(IP). Netlify 가 붙여 주는 값을 먼저 본다 */
export const clientKey = (request: Request): string => {
  const headers = request.headers;
  const ip =
    headers.get('x-nf-client-connection-ip') ||
    headers.get('x-forwarded-for')?.split(',')[0] ||
    headers.get('x-real-ip') ||
    'unknown';
  return ip.trim().slice(0, 64);
};

/**
 * 다른 사이트의 화면에서 몰래 보낸 요청인지 본다.
 * 브라우저는 어느 사이트에서 보냈는지(Origin)를 붙여 주는데, 그것이 이 청첩장 주소가 아니면 거절한다.
 * (Origin 이 없는 요청은 브라우저가 아닌 곳에서 온 것이라 여기서는 가리지 못한다. 횟수 제한이 맡는다)
 */
export const sameSite = (request: Request): boolean => {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  // 이 청첩장의 주소로 볼 수 있는 것들: 요청이 도착한 주소, 그리고 정해 둔 배포 주소
  const own = new Set<string>();
  const add = (value: string | null | undefined) => {
    if (!value) return;
    try {
      own.add(new URL(value.includes('://') ? value : `https://${value}`).host);
    } catch {
      // 주소 모양이 아니면 넘어간다
    }
  };
  add(request.headers.get('x-forwarded-host'));
  add(request.headers.get('host'));
  add(request.url);
  add(process.env.NEXT_PUBLIC_SITE_URL);

  try {
    return own.has(new URL(origin).host);
  } catch {
    return false;
  }
};

/** 너무 큰 내용은 읽기 전에 거절한다 (이름과 글 몇 줄이면 충분하다) */
export const tooLarge = (request: Request, maxBytes = 4096): boolean => {
  const length = Number(request.headers.get('content-length') || 0);
  return length > maxBytes;
};

interface GuardOptions {
  /** 제한을 따로 세는 이름 (예: 'guestbook') */
  name: string;
  /** 한 곳에서 windowMs 동안 보낼 수 있는 횟수 */
  perClient: number;
  /** 모두 합쳐 windowMs 동안 받을 수 있는 횟수 */
  total: number;
  windowMs: number;
}

export type GuardResult = 'ok' | 'forbidden' | 'too-large' | 'too-many';

/** 글·답을 받기 전에 한 번에 살펴본다 */
export const guard = (request: Request, options: GuardOptions): GuardResult => {
  if (!sameSite(request)) return 'forbidden';
  if (tooLarge(request)) return 'too-large';
  if (!allow(`${options.name}:${clientKey(request)}`, options.perClient, options.windowMs)) return 'too-many';
  if (!allow(`${options.name}:*`, options.total, options.windowMs)) return 'too-many';
  return 'ok';
};

/** 내용을 읽되, 너무 크거나 형식이 틀리면 null 을 돌려준다 */
export const readSmallJson = async (request: Request, maxChars = 4096): Promise<unknown> => {
  const text = await request.text().catch(() => '');
  if (!text || text.length > maxChars) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** 막았을 때 손님 화면에 보여 줄 말과 응답 번호 */
export const GUARD_REPLY: Record<Exclude<GuardResult, 'ok'>, { message: string; status: number }> = {
  forbidden: { message: TEXT.server.forbidden, status: 403 },
  'too-large': { message: TEXT.server.tooLarge, status: 413 },
  'too-many': { message: TEXT.server.tooMany, status: 429 },
};
