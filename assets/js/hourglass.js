/* ============================================================
   다시(Dasi) — 모래시계 (시그니처 인터랙션)
   스크롤 → 모래(쉬는시간)가 빠진다. GSAP ScrollTrigger pin+scrub.
   transform(scaleY)만 사용. reduced-motion/비지원 시 정적 '반쯤 빠진' 폴백.
   ============================================================ */
import { prefersReduced } from './motion.js';

const NECK_Y = 180;
const BOTTOM_Y = 316;
const TOTAL_SECONDS = 600; // 10:00

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function initHourglass() {
  const section = document.getElementById('hourglass');
  if (!section) return;

  const sandTop = section.querySelector('[data-hg-sand-top]');
  const sandBot = section.querySelector('[data-hg-sand-bot]');
  const stream = section.querySelector('[data-hg-stream]');
  const timeEl = section.querySelector('[data-hg-time]');
  const returnEl = section.querySelector('[data-hg-return]');
  if (!sandTop || !sandBot) return;

  const gsap = window.gsap;
  const dynamic = !prefersReduced && gsap && window.ScrollTrigger;

  if (!dynamic) {
    renderStatic(sandTop, sandBot, stream, timeEl);
    return;
  }

  // 초기 상태
  gsap.set(sandTop, { scaleY: 1, svgOrigin: `110 ${NECK_Y}`, willChange: 'transform' });
  gsap.set(sandBot, { scaleY: 0, svgOrigin: `110 ${BOTTOM_Y}`, willChange: 'transform' });
  if (stream) gsap.set(stream, { scaleY: 0, svgOrigin: `110 ${NECK_Y + 2}`, willChange: 'transform' });

  // 핀(스크롤 고정) 없음 → 스크롤은 네이티브 그대로. 섹션이 화면을 지나가는
  // 동안 모래가 빠지도록 scrub로 연동(스크롤을 가두지 않는 인터랙션).
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top 75%',
      end: 'bottom 25%',
      scrub: 0.3,
      onUpdate: (self) => {
        const p = self.progress;
        if (timeEl) timeEl.textContent = fmt((1 - p) * TOTAL_SECONDS);
        if (returnEl) returnEl.classList.toggle('is-on', p > 0.82);
      },
    },
  });

  tl.to(sandTop, { scaleY: 0, duration: 1 }, 0)
    .to(sandBot, { scaleY: 1, duration: 1 }, 0);

  if (stream) {
    tl.to(stream, { scaleY: 1, duration: 0.12 }, 0.04)
      .to(stream, { scaleY: 0, duration: 0.12 }, 0.86);
  }
}

/* 정적 폴백: 속성 직접 설정으로 '반쯤 빠진' 상태 */
function renderStatic(sandTop, sandBot, stream, timeEl) {
  // 위 모래: 목 근처 절반만 (y 112 → 180)
  sandTop.setAttribute('y', '112');
  sandTop.setAttribute('height', '68');
  // 아래 모래: 바닥에 절반 쌓임 (y 248 → 316)
  sandBot.setAttribute('y', '248');
  sandBot.setAttribute('height', '68');
  if (stream) stream.setAttribute('height', '0');
  if (timeEl) timeEl.textContent = '05:00';
}
