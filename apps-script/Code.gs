/* ============================================================
   다시(Dasi) — 사전 신청 백엔드 (Google Apps Script)
   Google Sheet에 이메일 리드를 적재. doPost(저장) / doGet(카운트).
   배포: 새 배포 → 웹 앱 → 실행: 나 / 액세스: 모든 사용자 → /exec URL 사용.
   ============================================================ */

// ── 설정 ─────────────────────────────────────────────────────
// 이 .gs를 해당 스프레드시트의 "확장 프로그램 > Apps Script"에서 만들면
// SpreadsheetApp.getActiveSpreadsheet()로 충분. 외부 스크립트면 ID 지정.
var SHEET_NAME = 'leads';
var SHEET_ID = '';   // 별도 스크립트 프로젝트로 만들 때만 스프레드시트 ID 입력

function getSheet_() {
  var ss = SHEET_ID
    ? SpreadsheetApp.openById(SHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['timestamp', 'email', 'marketing', 'source', 'userAgent']);
  }
  return sh;
}

// ── 신청 저장 ────────────────────────────────────────────────
function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // 허니팟: 봇이면 조용히 성공 응답(저장 안 함)
    if (d.website) return json_({ ok: true, count: countLeads_() });

    var email = String(d.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return json_({ ok: false, error: 'invalid_email' });
    }

    var sh = getSheet_();
    var emails = sh.getLastRow() > 1
      ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; })
      : [];

    if (emails.indexOf(email) === -1) {
      sh.appendRow([
        new Date(),
        email,
        d.marketing ? 'Y' : 'N',
        String(d.source || ''),
        String((e && e.parameter && e.parameter.ua) || '')
      ]);
    }
    return json_({ ok: true, count: countLeads_() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// ── 카운트 조회 ──────────────────────────────────────────────
function doGet() {
  return json_({ ok: true, count: countLeads_() });
}

function countLeads_() {
  var sh = getSheet_();
  return Math.max(0, sh.getLastRow() - 1); // 헤더 1행 제외
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
