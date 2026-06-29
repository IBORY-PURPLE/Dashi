/* ============================================================
   다시(Dasi) — Runtime config
   배포 후 Apps Script /exec URL을 APPS_SCRIPT_URL에 넣으세요.
   비워두면 폼은 "데모 모드"로 동작(검증·성공 UI는 그대로, 저장만 생략).
   ============================================================ */
export const CONFIG = {
  // 예) 'https://script.google.com/macros/s/AKfyc.../exec'
  APPS_SCRIPT_URL: '',

  // 카운터를 실제 숫자로 보여주기 시작할 임계값(미만이면 대체 문구)
  COUNTER_THRESHOLD: 30,

  // 표시용 베이스라인(실측 + baseline). 팀 정책상 0이면 순수 실측만 노출.
  COUNTER_BASELINE: 0,

  // 공유 시 사용할 URL/문구
  SHARE_URL: '',                 // 비우면 location.href 사용
  SHARE_TITLE: '다시(Dasi) — 쉬는시간을 가장 먼저 여는 앱',
  SHARE_TEXT: '쉬는시간을 모래시계로 보여주고, 제때 돌아오면 코인으로 보상하는 앱이래. 사전 신청 같이 할래?',
};
