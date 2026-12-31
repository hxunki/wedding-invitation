import { NextResponse } from 'next/server';
import { weddingText as TEXT } from '../../../src/config/wedding-text';
import { listGuestbook, parseGuestbook, saveGuestbook, type GuestbookItem } from '../../../src/lib/guestbook-store';
import { guard, GUARD_REPLY, readSmallJson } from '../../../src/lib/rate-limit';

/*
 * 방명록: 글 읽기(GET)와 남기기(POST).
 * 글은 참석 답과 같은 구글 시트의 "방명록" 탭에 쌓인다 (환경 변수 RSVP_SHEET_URL).
 * 시트에서 줄을 지우면 청첩장에서도 사라진다.
 * 도배를 막으려고, 한 곳에서 10분에 5개까지만 받는다 (모두 합쳐 10분에 40개).
 */

export const dynamic = 'force-dynamic';

/** 시트를 너무 자주 부르지 않도록 읽어 온 목록을 잠깐 들고 있는다 */
const KEEP_MS = 20_000;
let kept: { at: number; items: GuestbookItem[] } | null = null;

/** 시트 스크립트가 방명록을 아는 판인 것을 한 번이라도 확인했는지 */
let known = false;

/*
 * 이 PC에서 미리 볼 때(시트 주소가 없을 때)만 쓰는 보기용 글.
 * 실제 주소에서는 쓰이지 않고, 여기 남긴 글은 이 PC의 서버를 끄면 사라진다.
 */
const DEMO = process.env.NODE_ENV !== 'production' && !process.env.RSVP_SHEET_URL;
const demoItems: GuestbookItem[] = [
  { name: '김하늘', message: '두 분 결혼 진심으로 축하드려요! 오래오래 행복하세요.', at: '2030-03-02' },
  { name: '이바다', message: '드디어 가는구나. 누구보다 잘 어울리는 두 사람,\n지금처럼 서로 아끼면서 예쁘게 살아.', at: '2030-03-01' },
  { name: '박솔', message: '청첩장 너무 예쁘다. 그날 꼭 갈게!', at: '2030-02-27' },
];

const failure = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

const read = async (url: string, fresh = false) => {
  if (!fresh && kept && Date.now() - kept.at < KEEP_MS) return kept.items;
  const items = await listGuestbook(url).catch(() => null);
  if (items) {
    kept = { at: Date.now(), items };
    known = true;
  }
  return items;
};

export async function GET() {
  if (DEMO) return NextResponse.json({ success: true, items: demoItems });

  const url = process.env.RSVP_SHEET_URL;
  if (!url) return failure(TEXT.server.guestbookNotReady, 503);

  const items = await read(url);
  if (!items) return failure(TEXT.server.guestbookLoadFailed, 503);

  return NextResponse.json({ success: true, items });
}

export async function POST(request: Request) {
  const checked = guard(request, { name: 'guestbook', perClient: 5, total: 40, windowMs: 10 * 60_000 });
  if (checked !== 'ok') return failure(GUARD_REPLY[checked].message, GUARD_REPLY[checked].status);

  const data = await readSmallJson(request);

  // 사람 눈에는 안 보이는 칸이 채워져 있으면 자동 프로그램이므로, 받은 척만 한다
  if (data && typeof data === 'object' && (data as Record<string, unknown>).website) {
    return NextResponse.json({ success: true });
  }

  const entry = parseGuestbook(data);
  if (!entry) return failure(TEXT.server.guestbookInvalid, 400);

  if (DEMO) {
    demoItems.unshift({ ...entry, at: new Date().toISOString().slice(0, 10) });
    return NextResponse.json({ success: true });
  }

  const url = process.env.RSVP_SHEET_URL;
  if (!url) return failure(TEXT.server.guestbookNotReady, 503);

  // 시트 스크립트가 방명록을 아는 판인지 먼저 본다.
  // (옛 판에 그대로 보내면 글이 "참석 답" 탭에 잘못 적힌다)
  if (!known && !(await read(url, true))) return failure(TEXT.server.guestbookNotReady, 503);

  const saved = await saveGuestbook(url, entry).catch(() => false);
  if (!saved) return failure(TEXT.server.guestbookFailed, 502);

  kept = null;
  return NextResponse.json({ success: true });
}
