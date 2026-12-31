import { NextResponse } from 'next/server';
import { weddingText as TEXT } from '../../../src/config/wedding-text';
import { weddingConfig } from '../../../src/config/wedding-config';
import { guard, GUARD_REPLY, readSmallJson } from '../../../src/lib/rate-limit';
import { parseRsvp, saveToSheet, type RsvpAnswer } from '../../../src/lib/rsvp-store';

/*
 * 참석 답을 받는 곳.
 *  - 구글 시트: 환경 변수 RSVP_SHEET_URL 에 시트 스크립트의 웹 앱 주소가 있으면 표에 한 줄을 보탠다.
 *  - Slack 알림: 환경 변수 SLACK_WEBHOOK_URL 에 연결 주소가 있으면 알림도 보낸다 (없어도 된다).
 *    이 주소는 서버에서만 읽는다. 이름을 NEXT_PUBLIC_ 으로 시작하게 지으면 화면 코드에 섞여
 *    누구나 볼 수 있게 되므로 그렇게 짓지 않는다.
 * 도배를 막으려고, 한 곳에서 10분에 10번까지만 받는다 (모두 합쳐 10분에 120번).
 * 어디에도 남기지 못했으면 실패로 답해서, 손님 화면에 "다시 눌러 주세요"가 뜨게 한다.
 */

const failure = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

/** 진짜 Slack 연결 주소만 받는다 (예시 글자가 들어 있거나 다른 곳 주소면 쓰지 않는다) */
const SLACK_URL = /^https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{6,}\/B[A-Z0-9]{6,}\/[A-Za-z0-9]{16,}$/;
const slackWebhookUrl = () => {
  const url = (process.env.SLACK_WEBHOOK_URL || '').trim();
  return SLACK_URL.test(url) ? url : '';
};

/** Slack 이 꾸밈 기호나 호출(@channel 등)로 읽지 않도록 글자를 바꾼다 */
const plain = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Slack 채팅방에 알림 한 건을 보낸다. 잘 갔으면 true */
const notifySlack = async (webhookUrl: string, answer: RsvpAnswer): Promise<boolean> => {
  const fields = [
    { type: 'mrkdwn', text: `*이름:* ${plain(answer.name)} (${answer.side})` },
    { type: 'mrkdwn', text: `*참석 여부:* ${answer.isAttending ? '✅ 참석' : '❌ 불참'}` },
  ];

  if (answer.isAttending) {
    fields.push({ type: 'mrkdwn', text: `*참석 인원:* ${answer.guestCount}명` });
    if (weddingConfig.rsvp.showMealOption) {
      fields.push({ type: 'mrkdwn', text: `*식사 여부:* ${answer.hasMeal ? '✅ 식사 함' : '❌ 식사 안 함'}` });
    }
  }

  const received = new Date().toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      blocks: [
        { type: 'header', text: { type: 'plain_text', text: '💌 새로운 참석 여부 응답', emoji: true } },
        { type: 'divider' },
        { type: 'section', fields },
        { type: 'context', elements: [{ type: 'mrkdwn', text: `접수 시간: ${received} (KST)` }] },
      ],
    }),
    signal: AbortSignal.timeout(10000),
  });

  return response.ok;
};

export async function POST(request: Request) {
  const checked = guard(request, { name: 'rsvp', perClient: 10, total: 120, windowMs: 10 * 60_000 });
  if (checked !== 'ok') return failure(GUARD_REPLY[checked].message, GUARD_REPLY[checked].status);

  const answer = parseRsvp(await readSmallJson(request));
  if (!answer) return failure(TEXT.server.rsvpInvalid, 400);

  const sheetUrl = process.env.RSVP_SHEET_URL;
  const slackUrl = slackWebhookUrl();

  if (!sheetUrl && !slackUrl) {
    console.error('참석 답을 남길 곳이 없습니다. 환경 변수 RSVP_SHEET_URL 을 넣어 주세요.');
    return failure(TEXT.server.rsvpNotReady, 503);
  }

  // 시트와 알림을 함께 보내고, 한쪽이 실패해도 다른 쪽은 끝까지 보낸다
  const [sheet, slack] = await Promise.allSettled([
    sheetUrl ? saveToSheet(sheetUrl, answer) : Promise.resolve(false),
    slackUrl ? notifySlack(slackUrl, answer) : Promise.resolve(false),
  ]);

  const sheetSaved = sheet.status === 'fulfilled' && sheet.value;
  const slackSent = slack.status === 'fulfilled' && slack.value;

  if (sheetUrl && !sheetSaved) console.error('구글 시트에 적지 못했습니다.', sheet.status === 'rejected' ? sheet.reason : '');
  if (slackUrl && !slackSent) console.error('Slack 알림을 보내지 못했습니다.', slack.status === 'rejected' ? slack.reason : '');

  // 시트를 쓰는 동안에는 시트에 적혀야 성공이다. 시트가 없을 때만 알림으로 갈음한다
  const kept = sheetUrl ? sheetSaved : slackSent;
  if (!kept) return failure(TEXT.server.rsvpFailed, 502);

  return NextResponse.json({ success: true });
}
