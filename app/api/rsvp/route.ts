import { NextResponse } from 'next/server';
import { weddingConfig } from '../../../src/config/wedding-config';
import { parseRsvp, saveToSheet, type RsvpAnswer } from '../../../src/lib/rsvp-store';

/*
 * 참석 답을 받는 곳.
 *  - 구글 시트: 환경 변수 RSVP_SHEET_URL 에 시트 스크립트의 웹 앱 주소가 있으면 표에 한 줄을 보탠다.
 *  - Slack 알림: 연결 주소가 있으면 알림도 보낸다 (없어도 된다).
 * 어디에도 남기지 못했으면 실패로 답해서, 손님 화면에 "다시 눌러 주세요"가 뜨게 한다.
 */

const failure = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

/** Slack 채팅방에 알림 한 건을 보낸다. 잘 갔으면 true */
const notifySlack = async (webhookUrl: string, answer: RsvpAnswer): Promise<boolean> => {
  const fields = [
    { type: 'mrkdwn', text: `*이름:* ${answer.name} (${answer.side})` },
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
  const answer = parseRsvp(await request.json().catch(() => null));
  if (!answer) return failure('보내 주신 내용을 다시 확인해 주세요.', 400);

  const sheetUrl = process.env.RSVP_SHEET_URL;
  const slackUrl = weddingConfig.slack.webhookUrl;

  if (!sheetUrl && !slackUrl) {
    console.error('참석 답을 남길 곳이 없습니다. 환경 변수 RSVP_SHEET_URL 을 넣어 주세요.');
    return failure('아직 참석 답을 받을 준비가 되지 않았습니다.', 503);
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
  if (!kept) return failure('전송하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.', 502);

  return NextResponse.json({ success: true });
}
