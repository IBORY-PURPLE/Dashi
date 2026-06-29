/* ============================================================
   다시(Dasi) — Motion core
   네이티브 스크롤(스무스 스크롤 라이브러리 미사용 → 즉각적인 감도).
   스크롤에 '반응'하는 효과만: nav 상태 · 진행바 · 앵커 스무스 스크롤.
   모래시계의 스크롤 연동(scrub)은 hourglass.js가 ScrollTrigger로 담당(핀 없음).
   ============================================================ */

export const prefersReduced =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initMotion() {
  // ScrollTrigger는 네이티브 스크롤에서 그대로 동작(스무스 스크롤 불필요).
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  initNavState();
  initProgressFallback();
}

/* nav 배경/그림자 토글 (스크롤 8px 이후) */
function initNavState() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  let ticking = false;
  const update = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* 진행바: CSS scroll-timeline 미지원(Safari 등)일 때만 JS 폴백 */
function initProgressFallback() {
  const supportsTimeline = CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (supportsTimeline) return;
  const bar = document.querySelector('.scroll-progress span');
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* 앵커/CTA 스무스 스크롤 (네이티브, 점프 이동에만 적용 — 휠 감도엔 영향 없음) */
export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
}
