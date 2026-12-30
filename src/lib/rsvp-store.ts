/*
 * 참석 답을 받아서 살펴보고, 구글 시트로 보내는 일 (서버에서만 쓴다).
 * 시트 쪽 스크립트는 scripts/rsvp-google-sheet.gs 에 있다.
 */

export interface RsvpAnswer {
  name: string;
  side: '신랑측' | '신부측';
  isAttending: boolean;
  guestCount: number;
  hasMeal: boolean;
}

const MAX_NAME = 20;
const MAX_GUESTS = 9;

/** 화면에서 온 값이 제대로 된 답인지 살펴보고, 아니면 null 을 돌려준다 */
export const parseRsvp = (data: unknown): RsvpAnswer | null => {
  if (!data || typeof data !== 'object') return null;
  const raw = data as Record<string, unknown>;

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name || name.length > MAX_NAME) return null;
  if (raw.side !== '신랑측' && raw.side !== '신부측') return null;
  if (typeof raw.isAttending !== 'boolean') return null;

  const isAttending = raw.isAttending;
  const count = Number(raw.guestCount);
  if (isAttending && (!Number.isInteger(count) || count < 1 || count > MAX_GUESTS)) return null;

  return {
    name,
    side: raw.side,
    isAttending,
    guestCount: isAttending ? count : 0,
    hasMeal: isAttending && raw.hasMeal === true,
  };
};

/** 구글 시트(Apps Script 웹 앱 주소)에 답 한 줄을 보탠다. 잘 적혔으면 true */
export const saveToSheet = async (url: string, answer: RsvpAnswer): Promise<boolean> => {
  const response = await fetch(url, {
    method: 'POST',
    // Apps Script 는 한 번 다른 주소로 넘겨서 답하므로 따라가야 한다
    redirect: 'follow',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answer),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) return false;

  // 스크립트가 { ok: true } 를 돌려줘야 실제로 적힌 것이다
  const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
  return result?.ok === true;
};
