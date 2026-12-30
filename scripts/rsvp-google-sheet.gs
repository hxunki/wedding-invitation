/**
 * 청첩장의 참석 답과 방명록 글을 구글 시트에 쌓는 스크립트.
 *
 * 아래 한 줄은 "이 스크립트가 붙어 있는 시트 하나만 다루겠다"는 표시다.
 * 이 줄이 있으면 구글이 내 드라이브의 다른 시트까지 볼 권한을 묻지 않는다.
 * @OnlyCurrentDoc
 *
 * 처음 쓰는 법 (한 번만 하면 됩니다)
 *  1. 구글 시트를 새로 하나 만든다.
 *  2. 메뉴에서 [확장 프로그램] → [Apps Script] 를 연다.
 *  3. 처음부터 들어 있는 내용을 모두 지우고, 이 파일의 내용을 통째로 붙여 넣은 뒤 저장한다.
 *  4. 오른쪽 위 [배포] → [새 배포] → 유형 "웹 앱" 을 고른다.
 *       · 다음 사용자 인증 정보로 실행: "나"
 *       · 액세스 권한이 있는 사용자: "모든 사용자"
 *     [배포] 를 누르고, 권한을 묻는 창이 뜨면 허용한다.
 *  5. 나온 "웹 앱 URL" (https://script.google.com/macros/s/…/exec) 을 복사해
 *     Netlify 의 환경 변수 RSVP_SHEET_URL 에 넣는다.
 *
 * 이미 쓰고 있다가 이 파일로 바꿀 때 (주소는 그대로 둔다)
 *  1. Apps Script 의 내용을 모두 지우고 이 파일을 통째로 붙여 넣은 뒤 저장한다.
 *  2. [배포] → [배포 관리] → 연필 모양(수정) → 버전을 "새 버전" 으로 바꾸고 [배포] 를 누른다.
 *     ("새 배포" 를 누르면 주소가 바뀌니, 반드시 "배포 관리" 에서 고친다)
 *
 * 탭은 첫 글이 들어올 때 저절로 만들어집니다: "참석 답", "합계", "방명록".
 * 방명록에서 줄을 지우면 청첩장에서도 그 글이 사라집니다.
 * 이 주소를 아는 사람은 누구나 시트에 줄을 보탤 수 있으니, 주소는 남에게 알려 주지 마세요.
 */

var ANSWERS = '참석 답';
var SUMMARY = '합계';
var GUESTBOOK = '방명록';

/** 청첩장에 한 번에 보여 줄 방명록 글 수 (최근 것부터) */
var GUESTBOOK_SHOWN = 100;

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var data = JSON.parse(e.postData.contents);
    var book = SpreadsheetApp.getActiveSpreadsheet();

    // 방명록 글
    if (data.type === 'guestbook') {
      var notes = book.getSheetByName(GUESTBOOK) || makeGuestbook_(book);
      notes.appendRow([new Date(), safe_(data.name, 20), safe_(data.message, 200)]);
      return reply_({ ok: true, saved: 'guestbook' });
    }

    // 참석 답
    var sheet = book.getSheetByName(ANSWERS) || makeAnswers_(book);
    if (!book.getSheetByName(SUMMARY)) makeSummary_(book);

    var attending = data.isAttending === true;
    sheet.appendRow([
      new Date(),
      safe_(data.name, 40),
      safe_(data.side, 40),
      attending ? '참석' : '불참',
      attending ? Number(data.guestCount) || 1 : 0,
      attending ? (data.hasMeal ? '식사' : '식사 안 함') : '',
    ]);

    return reply_({ ok: true });
  } catch (error) {
    return reply_({ ok: false, message: String(error) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * 주소 뒤에 ?type=guestbook 을 붙이면 방명록 글을 최근 것부터 돌려준다.
 * 그냥 열면 연결이 됐는지만 알려 준다.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.type === 'guestbook') {
    return reply_({ ok: true, items: readGuestbook_() });
  }
  return reply_({ ok: true, message: '참석 답을 받을 준비가 됐습니다.' });
}

function readGuestbook_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GUESTBOOK);
  if (!sheet) return [];

  var last = sheet.getLastRow();
  if (last < 2) return [];

  var first = Math.max(2, last - GUESTBOOK_SHOWN + 1);
  var rows = sheet.getRange(first, 1, last - first + 1, 3).getValues();
  var items = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var name = String(rows[i][1] || '').trim();
    var message = String(rows[i][2] || '').trim();
    if (!name || !message) continue;

    var when = rows[i][0];
    items.push({
      name: name,
      message: message,
      at: when instanceof Date ? Utilities.formatDate(when, 'Asia/Seoul', 'yyyy-MM-dd') : '',
    });
  }

  return items;
}

function makeGuestbook_(book) {
  var sheet = book.insertSheet(GUESTBOOK);
  sheet.appendRow(['남긴 시각', '이름', '글']);
  sheet.setFrozenRows(1);
  sheet.getRange('A1:C1').setFontWeight('bold');
  sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  sheet.getRange('C:C').setWrap(true);
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(3, 420);
  return sheet;
}

function makeAnswers_(book) {
  var sheet = book.insertSheet(ANSWERS, 0);
  sheet.appendRow(['받은 시각', '성함', '어느 쪽', '참석', '인원', '식사']);
  sheet.setFrozenRows(1);
  sheet.getRange('A1:F1').setFontWeight('bold');
  sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  sheet.setColumnWidth(1, 150);
  return sheet;
}

function makeSummary_(book) {
  var sheet = book.insertSheet(SUMMARY, 1);
  var a = "'" + ANSWERS + "'!";
  sheet.getRange('A1:B8').setValues([
    ['항목', '수'],
    ['참석 인원 (전체)', '=SUMIF(' + a + 'D:D,"참석",' + a + 'E:E)'],
    ['  신랑 측', '=SUMIFS(' + a + 'E:E,' + a + 'C:C,"신랑측",' + a + 'D:D,"참석")'],
    ['  신부 측', '=SUMIFS(' + a + 'E:E,' + a + 'C:C,"신부측",' + a + 'D:D,"참석")'],
    ['식사 인원', '=SUMIF(' + a + 'F:F,"식사",' + a + 'E:E)'],
    ['참석 답 수', '=COUNTIF(' + a + 'D:D,"참석")'],
    ['불참 답 수', '=COUNTIF(' + a + 'D:D,"불참")'],
    ['받은 답 (전체)', '=COUNTA(' + a + 'B2:B)'],
  ]);
  sheet.getRange('A1:B1').setFontWeight('bold');
  sheet.setColumnWidth(1, 170);
  return sheet;
}

/** 너무 긴 글은 자르고, 수식으로 읽힐 수 있는 글자로 시작하면 그냥 글자로 적히게 한다 */
function safe_(value, max) {
  var text = String(value == null ? '' : value).slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
