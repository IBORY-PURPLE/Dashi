# TSD — 다시(Dasi) 랜딩페이지 기술 명세

> **연관 문서**: `landing/PRD.md`
> **상태**: Draft v1 (2026-06-29)
> **확정 스택**: Vanilla HTML/CSS/JS + GSAP/Lenis · Google Apps Script(Sheets) · Vercel

---

## 1. 아키텍처 개요

```
[브라우저] ──(정적 HTML/CSS/JS, CDN: GSAP·Lenis·Pretendard)── [Vercel 정적 호스팅]
     │
     ├─ GET  count        ─┐
     └─ POST {email,...}  ─┴──▶ [Google Apps Script Web App] ──▶ [Google Sheet (리드 DB)]
```

- **빌드 스텝 없음**: 순수 정적 자산. npm/번들러 불필요 → Vercel에 그대로 배포, 어디서나 호스팅 가능.
- **의존성은 CDN**: GSAP(+ScrollTrigger), Lenis, Pretendard. 버전 핀 고정.
- **이메일 백엔드**: Google Apps Script Web App(`doPost`/`doGet`) → Google Sheet. 데이터는 팀이 소유.
- **서버리스 불필요**: Apps Script가 백엔드 역할을 모두 수행하므로 Vercel은 정적 호스팅만.

### 설계 원칙
1. **점진적 향상(Progressive Enhancement)**: JS·모션이 실패해도 콘텐츠와 폼은 동작.
2. **모션은 한 군데만 무겁게**: 모래시계만 GSAP, 나머지는 IntersectionObserver.
3. **단일 rAF 루프**: Lenis를 GSAP ticker로 구동(스터터 방지).
4. **접근성·성능을 1급 요구사항으로**: `prefers-reduced-motion`, LCP < 2.5s.

---

## 2. 기술 스택 & 의존성

| 영역 | 선택 | 버전(핀) | 로드 방식 | 비고 |
|---|---|---|---|---|
| 마크업 | HTML5 (semantic) | — | — | 단일 `index.html` |
| 스타일 | CSS3 (custom properties) | — | 자체 | 토큰 = CSS 변수 |
| 폰트 | Pretendard | dynamic-subset | CDN (jsdelivr) | 400/600/700, `font-display:swap`. 운영 시 self-host subset 권장 |
| 스무스 스크롤 | Lenis | `1.1.x` | CDN (unpkg/jsdelivr) | reduced-motion·모바일 정책 적용 |
| 애니메이션 | GSAP + ScrollTrigger | `3.12.x` | CDN (cdnjs) | 모래시계 pin+scrub + 코인 스프링 전용 |
| 리빌 | IntersectionObserver | native | — | 모든 페이드/슬라이드 |
| 진행 바 | CSS `animation-timeline: scroll()` | native | — | `@supports` + JS 폴백 |
| 백엔드 | Google Apps Script | — | Web App URL | `doGet`(count)/`doPost`(submit) |
| 저장소 | Google Sheets | — | — | 리드 DB |
| 호스팅 | Vercel | — | — | 정적 + 커스텀 도메인 |

> **CDN vs self-host**: MVP는 CDN으로 빠르게 출시. 운영 안정화 시 ① Pretendard subset woff2 self-host, ② GSAP/Lenis 로컬 번들로 전환 권장(`/assets/vendor/`). TSD는 둘 다 지원하도록 경로를 추상화.

---

## 3. 프로젝트 구조

```
landing/
├── PRD.md
├── TSD.md
├── README.md                  # 셋업·배포·에셋 교체 가이드
├── index.html                 # 단일 페이지 (semantic sections)
├── vercel.json                # 캐시 헤더·정적 설정(선택)
├── assets/
│   ├── css/
│   │   ├── tokens.css          # 디자인 토큰 (CSS 변수)
│   │   ├── base.css            # reset, typography, grain, a11y
│   │   ├── layout.css          # grid, container, section rhythm
│   │   ├── components.css      # nav, button, form, card, slot, counter
│   │   └── sections.css        # 섹션별 스타일 (hero, hourglass, ...)
│   ├── js/
│   │   ├── config.js           # APPS_SCRIPT_URL, 카운터 임계값 등 설정
│   │   ├── motion.js           # Lenis + GSAP ticker 단일 rAF, reduced-motion
│   │   ├── reveal.js           # IntersectionObserver 리빌 + 스태거
│   │   ├── hourglass.js        # 모래시계 ScrollTrigger pin+scrub
│   │   ├── counter.js          # 와이씨 카운터 fetch + 카운트업
│   │   ├── form.js             # 폼 검증·제출·상태·동의
│   │   └── main.js             # 부트스트랩(엔트리), 모듈 조립
│   ├── fonts/                  # (운영) self-host Pretendard subset
│   ├── img/
│   │   ├── grain.svg|png        # 미세 그레인 텍스처
│   │   ├── favicon / og 이미지
│   │   └── (hero/team 실제 에셋 교체 위치)
│   └── vendor/                 # (운영) 로컬 번들 GSAP/Lenis (선택)
└── apps-script/
    ├── Code.gs                 # doPost/doGet, Sheet append, 검증, CORS
    └── README.md               # Apps Script 배포 단계별 가이드
```

> JS는 `<script type="module">`로 로드. CSS는 `index.html`에서 순서대로 link(토큰→base→layout→components→sections).

---

## 4. 디자인 시스템 구현 (토큰)

`assets/css/tokens.css` — 리서치 브리프 값을 1:1로 CSS 변수화.

```css
:root {
  /* ── Color (hex 고정 · 역할 분리) ───────────────── */
  --c-bg:           #FBF9F4;  /* base off-white */
  --c-surface:      #FFFFFF;  /* cards/inputs */
  --c-cream:        #F4EFE6;  /* callouts */
  --c-navy:         #2B3A4A;  /* headlines / dark sections */
  --c-text:         #45525E;  /* body */
  --c-caption:      #7E8893;  /* captions/labels */
  --c-placeholder:  #AEB4BB;
  --c-hairline:     #E8E2D6;
  /* 인터랙션 전용 (틸) */
  --c-primary:      #3D7A6B;
  --c-primary-press:#336A5D;
  --c-primary-tint: #E8F1ED;
  /* 내러티브 전용 (앰버: 모래·코인) */
  --c-amber:        #D68A2E;
  --c-amber-deep:   #B06F1F;
  --c-amber-tint:   #F7EBD7;

  /* ── Typography ─────────────────────────────────── */
  --font-sans: 'Pretendard Variable', Pretendard, -apple-system,
               BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo',
               'Noto Sans KR', sans-serif;
  --fw-regular: 400; --fw-semibold: 600; --fw-bold: 700;
  /* type scale (clamp 기반) */
  --fs-display: clamp(40px, 6vw, 72px);
  --fs-h1: 32px; --fs-h2: 24px; --fs-subtitle: 20px;
  --fs-body-l: 18px; --fs-body: 16px; --fs-caption: 13px;

  /* ── Spacing (8pt 기반) ─────────────────────────── */
  --s-1:4px; --s-2:8px; --s-3:12px; --s-4:16px; --s-5:20px;
  --s-6:24px; --s-8:32px; --s-10:40px; --s-12:48px;
  --s-16:64px; --s-20:80px; --s-24:96px;

  /* ── Radius ─────────────────────────────────────── */
  --r-badge:4px; --r-sm:8px; --r-card:12px; --r-feature:16px;
  --r-plate:22px; --r-pill:9999px;

  /* ── Shadow (단일 레이어 · pure black · 저투명) ──── */
  --sh-1:0 1px 3px rgba(0,0,0,.06);
  --sh-2:0 2px 8px rgba(0,0,0,.08);
  --sh-3:0 4px 12px rgba(0,0,0,.12);
  --sh-4:0 8px 24px rgba(0,0,0,.16);

  /* ── Motion ─────────────────────────────────────── */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in:  cubic-bezier(0.4, 0, 1, 1);
  --d-micro:180ms; --d-reveal:420ms;

  /* layout */
  --container: 1120px; --gutter: clamp(20px, 5vw, 64px);
}
```

**규칙(린트 차원에서 지킬 것)**
- `--c-primary`(틸)는 **CTA/링크/포커스/액티브에만**. 헤딩·장식 사용 금지.
- `--c-amber`는 **모래·코인·정시복귀 하이라이트에만**. "pop of color"로 흩뿌리지 않는다.
- 숫자(시간/코인/카운터)에 `font-feature-settings:'tnum'` + `font-variant-numeric: tabular-nums` 필수.
- 분리는 **헤어라인/크림 채움 우선**, 그림자는 최후.
- 라운드는 가장 낮은 값부터. 모든 요소 라운딩 금지.

---

## 5. 모션 구현 명세

### 5.1 단일 rAF 루프 (motion.js)
```js
// reduced-motion이면 Lenis/GSAP 스크럽을 아예 켜지 않는다.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce) {
  const lenis = new Lenis({ duration: 1.2, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
```
- Lenis `autoRaf` 사용 안 함 — **GSAP ticker가 유일한 rAF**.
- 모바일 `syncTouch:false`(네이티브 스크롤 보존). 앵커 클릭은 `lenis.scrollTo`.

### 5.2 리빌 (reveal.js)
- 기본 리빌: `opacity 0→1` + `translateY(16–24px)→0`, `--ease-out`, 300–450ms.
- 그룹 스태거 60–120ms. 이동량 ≤24px.
- **transform/opacity만** 애니메이트(레이아웃 속성 금지).
- `IntersectionObserver(threshold≈0.15)` → 최초 1회 후 `unobserve`.
- 유사 카드 다수는 `ScrollTrigger.batch()` 또는 단일 IO + index 기반 stagger.

### 5.3 모래시계 (hourglass.js) ★시그니처
- **구현**: 인라인 SVG. 위/아래 모래는 각각 `<rect>`를 bulb 실루엣 `clipPath`로 클립.
  - 위 모래: `transform: scaleY(1→0)`, `transform-origin` = 목(아래쪽).
  - 아래 모래: `transform: scaleY(0→1)`, `transform-origin` = 바닥.
  - 목에 떨어지는 모래 stream(가는 라인) — 진행 중에만 표시.
- **스크롤 매핑**: `ScrollTrigger { trigger: '#hourglass', start:'top top', end:'+=150%', pin:true, scrub:1 }`. 진행률 0→1을 위/아래 모래 scaleY에 매핑(`gsap.timeline`).
- **남은 시간 숫자**: 10:00→00:00을 진행률에 매핑, **slide+fade로 갱신(크로스페이드 금지)**, tabular.
- **복귀 카피**: 진행률 > 0.85에서 "이제 돌아갈 시간이에요" 페이드인(초대 톤).
- **will-change**: 모래시계 진입 직전 sand rect에만 부여, 종료 후 제거.
- **모바일**: SVG는 그대로(벡터), 입자 흔들림 등 보조 효과만 축소.
- **reduced-motion 폴백**: ScrollTrigger 미생성. 정적 '반쯤 빠진' 모래시계 + 카피 동시 표시.

### 5.4 진행 바 / 패럴랙스
- 상단 1px 진행 바: `@supports (animation-timeline: scroll())` → CSS만. 미지원(Safari) → IO/스크롤 리스너 폴백으로 `scaleX` 갱신(passive).
- 히어로 슬롯 패럴랙스 10–20%, reduced-motion 시 정지.

### 5.5 코인/폼 성공
- 복귀 코인 적립·이메일 성공 체크마크에만 **스프링 이징**(~400–500ms). 그 외 스프링 금지.

### 5.6 성능 가드
- 모든 scroll/touch/wheel 리스너 `passive:true`.
- below-fold 자산 lazy-load. LCP 요소(히어로 헤드라인/슬롯)는 즉시.
- `will-change`는 활성 구간에만 국소 적용.

---

## 6. 이메일 캡처 플로우 & 백엔드

### 6.1 프런트 폼 (form.js)
- 필드: `email`(필수, `type=email` + `inputmode=email`), `consentRequired`(필수 체크), `consentMarketing`(선택), `website`(허니팟, 시각 숨김).
- 검증: 빈/형식 오류 인라인 메시지, 필수 동의 미체크 시 차단.
- 제출: 버튼 로딩/비활성, 중복 제출 방지.
- 성공: 인라인 상태 전환(폼 → 감사 메시지 + 공유 버튼). 실패: 재시도 안내.
- 두 폼(히어로·최종) 동일 로직 공유. 스티키 CTA는 폼이 아니라 **가까운 폼으로 스크롤**.

### 6.2 전송 방식 (CORS 회피)
```js
// Content-Type을 application/json으로 '설정하지 않음' → simple request → preflight 없음
await fetch(APPS_SCRIPT_URL, {
  method: 'POST',
  body: JSON.stringify({ email, marketing, source, ts }),
  // headers 미설정 (text/plain;charset=UTF-8 로 전송됨)
  redirect: 'follow',
});
```
- Apps Script `/exec`는 googleusercontent로 302되며 응답에 `Access-Control-Allow-Origin:*` 포함 → JSON 응답 읽기 가능.
- **폴백**: 응답 읽기 실패 시 `mode:'no-cors'` fire-and-forget + 낙관적 성공 처리(README에 명시).

### 6.3 Google Apps Script (apps-script/Code.gs)
```js
const SHEET_ID = '<<스프레드시트 ID>>';
const SHEET_NAME = 'leads';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return json({ ok:true });               // 허니팟 → 조용히 무시
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return json({ ok:false, error:'invalid_email' });
    const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    const existing = sh.getRange('B2:B').getValues().flat();  // 간단 중복 체크
    if (existing.indexOf(email) === -1) {
      sh.appendRow([ new Date(), email, d.marketing ? 'Y':'N',
                     d.source || '', (e.parameter.ua||'') ]);
    }
    return json({ ok:true, count: sh.getLastRow() - 1 });
  } catch (err) { return json({ ok:false, error:String(err) }); }
}

function doGet() {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  return json({ ok:true, count: Math.max(0, sh.getLastRow() - 1) });
}

function json(o){
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
```
- **Sheet 스키마(`leads`)**: `A:timestamp | B:email | C:marketing(Y/N) | D:source | E:userAgent`. (B2:B 중복 체크 전제로 1행은 헤더)
- **배포**: 새 배포 → 유형 "웹 앱" → 실행 주체 "나", 액세스 "모든 사용자" → `/exec` URL을 `config.js`에 입력.
- 스팸: 허니팟 + 이메일 정규식 + (선택) 시간 임계/레이트리밋.

### 6.4 카운터 (counter.js)
- 로드 시 `doGet`으로 실제 count fetch.
- `count >= THRESHOLD`(예: 30)면 "N명이 먼저 신청했어요" 카운트업(tabular), 미만이면 대체 문구("가장 먼저 신청해보세요" / "사전 신청 오픈").
- 제출 성공 시 응답 count로 즉시 +1 갱신(스테일 방지).

---

## 7. 접근성 (a11y)

- 시맨틱 마크업: `header/nav/main/section/footer`, 하나의 `h1`, 논리적 헤딩 위계.
- 키보드: 모든 인터랙션 포커스 가능, **틸 포커스 링** 가시(`:focus-visible`).
- 폼: `<label>` 연결, `aria-invalid`/`aria-describedby`로 에러 안내, 동의 체크박스 라벨 명확.
- 대비: 본문/캡션 ≥ 4.5:1(팔레트가 충족하도록 선정됨), 큰 텍스트 ≥ 3:1.
- 모션: `prefers-reduced-motion: reduce` 완전 대응(Lenis off, 스크럽 off, opacity-only). CSS 0값은 `0.01ms`로 두어 `animationend` 보장.
- 대체 텍스트: 슬롯/장식 SVG는 `aria-hidden`, 의미 이미지는 `alt`.

---

## 8. 성능 예산

| 항목 | 목표 |
|---|---|
| LCP (모바일) | < 2.5s |
| CLS | < 0.1 (슬롯·이미지 크기 예약) |
| INP | < 200ms |
| JS 총량(gzip) | < ~120KB (GSAP+ScrollTrigger 포함) |
| 폰트 | subset, `font-display:swap`, 가중치 3종 |
| 이미지 | 그레인은 경량 SVG/타일, below-fold lazy |
| Lighthouse | 성능·접근성·SEO·Best Practices 90+ |

- below-fold 스크립트/자산 지연 로드, GSAP는 모래시계 직전 보장.
- 단일 rAF, transform/opacity-only로 메인스레드 부담 최소화.

---

## 9. SEO / 메타 / 공유

- `<title>`, `meta description`(한국어, 가치 한 줄), `lang="ko"`.
- Open Graph / Twitter Card: og:title/description/image(1200×630, 모래시계+카피), og:url.
- favicon(틸 '다시' 마크), `theme-color`.
- 단일 페이지이므로 sitemap/robots 단순.

---

## 10. 분석 (선택)

- 경량·프라이버시 우선: Vercel Web Analytics 또는 Plausible(쿠키리스) 중 택1(추후).
- 커스텀 이벤트(권장): `email_submit_success`, `scroll_reach_hourglass`, `scroll_reach_final_cta`, `share_click`.
- 도입 전이라도 Google Sheet의 신청 수가 1차 지표.

---

## 11. 배포 (Vercel)

1. `landing/`를 정적 프로젝트로 배포(빌드 명령 없음, output = 루트).
2. `vercel.json`로 정적 자산 장기 캐시 + HTML no-cache(선택).
3. 커스텀 도메인 연결.
4. `apps-script/README.md` 절차로 Apps Script 배포 → `/exec` URL을 `assets/js/config.js`에 입력 후 재배포.
5. 환경값은 클라이언트 노출 무방한 것만(Apps Script URL은 공개 OK, 쓰기 전용 엔드포인트).

---

## 12. 개발/실행 워크플로우

- 빌드리스. 로컬 미리보기: 정적 서버(예: `python -m http.server` 또는 `npx serve landing`).
- 모듈 경로 상대 고정, CDN 핀 버전.
- 에셋 교체: 히어로/팀 이미지는 `assets/img/`에 넣고 슬롯 `src`/배경만 교체(마크업 1–2줄).

---

## 13. 테스트 매트릭스

- 브라우저: iOS Safari, Android Chrome(중급기), 데스크톱 Chrome/Safari/Edge.
- 입력: 트랙패드/휠/키보드(PageDown)/터치.
- 모드: `prefers-reduced-motion` ON/OFF, 4x CPU 스로틀, 저속 네트워크.
- 폼: 정상/형식오류/필수동의 누락/중복 이메일/네트워크 실패/허니팟.
- 회귀: 모래시계 핀 구간 레이아웃, 스크롤 점프 없음, 60fps.

---

## 14. 구현 마일스톤

| 단계 | 산출물 | 핵심 |
|---|---|---|
| M0 | 스캐폴드 + 토큰/베이스 CSS + index 골격 | 그리드·타이포·그레인·컨테이너 |
| M1 | 컴포넌트(nav, button, form, slot, counter, card) | 디자인 시스템 컴포넌트 |
| M2 | 섹션 마크업·스타일(히어로~푸터) 정적 완성 | 모션 없이도 완성된 페이지 |
| M3 | 모션(motion.js, reveal.js, 진행바) | Lenis+IO 리빌, reduced-motion |
| M4 | 모래시계 ★ | ScrollTrigger pin+scrub, 폴백 |
| M5 | 폼+백엔드+카운터 | Apps Script 연동, 동의, 성공상태 |
| M6 | a11y·성능·메타·QA | Lighthouse, 테스트 매트릭스, AI슬롭 체크 |

---

## 15. 오픈 이슈 (기술)

- Apps Script CORS 응답 읽기: 환경별 1회 확인 필요(폴백 준비됨).
- 14세 미만 동의 게이트 필요 여부(법무 판단) → 필요 시 연령 확인 1줄 추가.
- 폰트/벤더 CDN→self-host 전환 시점(운영 안정성 vs 셋업 비용).
- 커스텀 도메인/메일 발신(런칭 알림 실제 발송 채널)은 본 랜딩 범위 밖(수집까지가 범위).
