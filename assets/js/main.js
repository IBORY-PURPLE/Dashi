/* ============================================================
   다시(Dasi) — Entry point
   모듈 조립 순서: motion → reveal → hourglass → counter → forms → links
   GSAP/Lenis는 index.html에서 일반 스크립트로 먼저 로드됨(전역).
   ============================================================ */
import { initMotion, scrollToTarget } from './motion.js';
import { initReveal } from './reveal.js';
import { initHourglass } from './hourglass.js';
import { initCounter } from './counter.js';
import { initForms } from './form.js';

function boot() {
  initMotion();
  initReveal();
  initHourglass();
  initCounter();
  initForms();
  initSmoothLinks();
}

/* 앵커(data-scroll) + nav CTA(data-scroll-cta) 스무스 스크롤 */
function initSmoothLinks() {
  document.querySelectorAll('a[data-scroll]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id && id.startsWith('#')) { e.preventDefault(); scrollToTarget(id); }
    });
  });

  document.querySelectorAll('[data-scroll-cta]').forEach((btn) => {
    btn.addEventListener('click', () => scrollToTarget(nearestForm()));
  });
}

/* nav CTA: 화면 위쪽이면 히어로 폼, 이미 지났으면 최종 폼으로 */
function nearestForm() {
  const hero = document.querySelector('#hero [data-signup-wrap]');
  const heroRect = hero ? hero.getBoundingClientRect() : null;
  if (heroRect && heroRect.bottom > 120) return '#hero';
  return '#join';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
