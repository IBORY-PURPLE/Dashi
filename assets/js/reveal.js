/* ============================================================
   다시(Dasi) — Reveal on scroll (IntersectionObserver)
   .reveal 요소를 한 번만 인뷰 시 .is-in 부여.
   [data-stagger] 부모의 .reveal 자식은 순차 지연(stagger).
   transform/opacity만 사용 — CSS에서 정의. reduced-motion이면 즉시 표시.
   ============================================================ */
import { prefersReduced } from './motion.js';

export function initReveal() {
  const items = Array.from(document.querySelectorAll('.reveal'));
  if (!items.length) return;

  // reduced-motion: 관찰 없이 즉시 표시
  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  // stagger 그룹 내 인덱스를 CSS 변수로
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const kids = group.querySelectorAll(':scope > .reveal, :scope .reveal');
    kids.forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, 8) * 80}ms`);
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target); // 1회성 — 이후 비용 0
      }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

  items.forEach((el) => io.observe(el));
}
