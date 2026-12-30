/**
 * 청첩장의 참석 답을 구글 시트에 쌓는 스크립트.
 *
 * 아래 한 줄은 "이 스크립트가 붙어 있는 시트 하나만 다루겠다"는 표시다.
 * 이 줄이 있으면 구글이 내 드라이브의 다른 시트까지 볼 권한을 묻지 않는다.
 * @OnlyCurrentDoc
 *
 * 쓰는 법 (한 번만 하면 됩니다)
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
 * 첫 답이 들어오면 "참석 답" 시트와 "합계" 시트가 저절로 만들어집니다.
 * 이 주소를 아는 사람은 누구나 시트에 줄을 보탤 수 있으니, 주소는 남에게 알려 주지 마세요.
 */

var ANSWERS = '참석 답';
var SUMMARY = '합계';

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var data = JSON.parse(e.postData.contents);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName(ANSWERS) || makeAnswers_(book);
    if (!book.getSheetByName(SUMMARY)) makeSummary_(book);

    var attending = data.isAttending === true;
    sheet.appendRow([
      new Date(),
      safe_(data.name),
      safe_(data.side),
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

/** 주소를 브라우저로 열어 봤을 때 연결이 됐는지 알려 준다 */
function doGet() {
  return reply_({ ok: true, message: '참석 답을 받을 준비가 됐습니다.' });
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

/** 수식으로 읽힐 수 있는 글자로 시작하면 그냥 글자로 적히게 한다 */
function safe_(value) {
  var text = String(value == null ? '' : value).slice(0, 40);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
