# 다시(Dasi) — 스타트업 소개 랜딩페이지

> 쉬는 시간을 관리해 흐트러진 집중을 되돌리는 에듀테크 스타트업 **다시(Dasi)** 와 팀 **theOne** 의 소개 랜딩페이지.
> 프라이머 배치 29기 · 에듀테크 · 생산성.

스크롤 기반 모션과 시그니처 **모래시계 인터랙션**으로 회사 서사(문제 → 솔루션 → 제품 → 고유가치(축의 전환) → 여정/검증 → 미션 → 팀)를 전달하고, 관심 있는 사람의 이메일을 받아 소식을 전하는 단일 페이지입니다.

- 기획: [`PRD.md`](./PRD.md) · 기술명세: [`TSD.md`](./TSD.md)
- 스택: **Vanilla HTML/CSS/JS + GSAP·Lenis(CDN)** · 빌드리스
- 백엔드: **Google Apps Script → Google Sheets** ([셋업](./apps-script/README.md))
- 배포: **Vercel** (정적)

## 로컬 미리보기
빌드 단계가 없습니다. 정적 서버로 바로 띄우면 됩니다.

```bash
# 아무거나 하나
npx serve landing
# 또는
python -m http.server 5173 --directory landing
```
→ 브라우저에서 `http://localhost:5173` (포트는 도구에 따라)

> 파일을 `file://` 로 직접 열면 ES 모듈 로딩이 막힐 수 있으니 **로컬 서버**로 여세요.

## 폴더 구조
```
landing/
├── index.html              # 단일 페이지 (8개 섹션)
├── assets/
│   ├── css/   tokens · base · layout · components · sections
│   ├── js/    config · motion · reveal · hourglass · counter · form · main
│   └── img/   hero.png · service.png · og.png · favicon.svg
├── apps-script/  Code.gs + 셋업 가이드
├── vercel.json
├── PRD.md · TSD.md
```

## 이메일 '소식 받기' 켜기 (선택 — 보조 기능)
회사 소개가 1차 목적이고, '소식 받기' 폼은 관심자 연락 확보용 보조 기능입니다.
1. [`apps-script/README.md`](./apps-script/README.md) 순서대로 Apps Script 배포.
2. 받은 `/exec` URL을 [`assets/js/config.js`](./assets/js/config.js) 의 `APPS_SCRIPT_URL` 에 입력.
3. 재배포. (URL 미입력 시 폼은 **데모 모드** — UI는 동작하나 저장은 생략)

## 에셋 교체
- **히어로 아트**: `assets/img/hero.png` 교체 (정사각 권장).
- **앱 화면**: `assets/img/service.png` 교체.
- **팀 사진**: `index.html` 의 `.member__photo` 슬롯(현재 모노그램 플레이스홀더)을 `<img>` 로 교체.
- **OG 이미지**: `assets/img/og.png` 를 1200×630 으로 교체 권장.

## 배포 (Vercel)
1. `landing/` 를 프로젝트 루트로 임포트(프레임워크 없음, 빌드 명령 없음).
2. 배포 후 커스텀 도메인 연결.
3. `config.js` 에 Apps Script URL 반영 후 재배포.

## 성능/접근성 메모
- `prefers-reduced-motion` 완전 대응(Lenis·모래시계 스크럽 자동 비활성, 정적 폴백).
- 모션은 **transform/opacity** 만 사용, 단일 rAF(Lenis via GSAP ticker).
- ⚠️ **이미지 최적화 권장**: `hero.png`(~1.8MB)·`service.png`(~1.5MB)는 LCP에 부담. 배포 전 **WebP 변환 + 리사이즈**(예: 1200px, `cwebp`/squoosh) 권장. 변환 후 `index.html` 의 `<img src>` 만 교체.

## 디자인 원칙 (요약)
- 틸 `#3D7A6B` = 인터랙션 전용 / 앰버 `#D68A2E` = 모래·코인 내러티브 전용 / 네이비 `#2B3A4A` = 헤드라인·다크 / 크림 `#F4EFE6` = 콜아웃.
- 시그니처 모먼트는 모래시계 단 하나. 나머지는 차분한 리빌.
- AI 슬롭 회피: 보라 그라데이션·글래스모피즘·데드센터·스톡 이미지·라운드 에브리띵 금지. 일관된 해요체.
