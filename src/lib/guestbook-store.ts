/*
 * 방명록 글을 살펴보고, 구글 시트에 적고 읽어 오는 일 (서버에서만 쓴다).
 * 시트 쪽 스크립트는 scripts/rsvp-google-sheet.gs 에 있다 (참석 답과 같은 시트의 "방명록" 탭).
 */

export interface GuestbookEntry {
  name: string;
  message: string;
}

export interface GuestbookItem extends GuestbookEntry {
  /** 남긴 날 (예: "2030-03-01") */
  at: string;
}

export const MAX_NAME = 20;
export const MAX_MESSAGE = 200;

/** 화면에서 온 값이 제대로 된 글인지 살펴보고, 아니면 null 을 돌려준다 */
export const parseGuestbook = (data: unknown): GuestbookEntry | null => {
  if (!data || typeof data !== 'object') return null;
  const raw = data as Record<string, unknown>;

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';
  if (!name || name.length > MAX_NAME) return null;
  if (!message || message.length > MAX_MESSAGE) return null;

  return { name, message };
};

/**
 * 시트에서 방명록 글을 최근 것부터 읽어 온다.
 * 시트 스크립트가 방명록을 아직 모르는 옛 판이면 null 을 돌려준다.
 */
export const listGuestbook = async (url: string): Promise<GuestbookItem[] | null> => {
  const response = await fetch(`${url}?type=guestbook`, {
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) return null;

  const result = (await response.json().catch(() => null)) as { ok?: boolean; items?: unknown } | null;
  if (result?.ok !== true || !Array.isArray(result.items)) return null;

  return result.items
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item) => ({
      name: String(item.name ?? '').slice(0, MAX_NAME),
      message: String(item.message ?? '').slice(0, MAX_MESSAGE),
      at: String(item.at ?? '').slice(0, 10),
    }))
    .filter((item) => item.name && item.message);
};

/** 시트의 "방명록" 탭에 글 한 줄을 보탠다. 잘 적혔으면 true */
export const saveGuestbook = async (url: string, entry: GuestbookEntry): Promise<boolean> => {
  const response = await fetch(url, {
    method: 'POST',
    // Apps Script 는 한 번 다른 주소로 넘겨서 답하므로 따라가야 한다
    redirect: 'follow',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'guestbook', ...entry }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) return false;

  // 방명록 탭에 적었다는 표시가 있어야 한다 (옛 판 스크립트는 이 표시를 주지 않는다)
  const result = (await response.json().catch(() => null)) as { ok?: boolean; saved?: string } | null;
  return result?.ok === true && result.saved === 'guestbook';
};
