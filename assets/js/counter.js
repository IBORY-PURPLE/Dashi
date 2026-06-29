/* ============================================================
   다시(Dasi) — 사전 신청 카운터
   Apps Script doGet으로 실제 count를 받아 표시.
   임계값 미만이면 대체 문구(0명 노출 방지). 제출 성공 시 +1 즉시 반영.
   ============================================================ */
import { CONFIG } from './config.js';
import { prefersReduced } from './motion.js';

let current = null;

export function initCounter() {
  if (!CONFIG.APPS_SCRIPT_URL) { renderAll(null); return; }
  fetch(CONFIG.APPS_SCRIPT_URL, { method: 'GET' })
    .then((r) => r.json())
    .then((d) => {
      if (d && typeof d.count === 'number') {
        current = d.count + (CONFIG.COUNTER_BASELINE || 0);
        renderAll(current);
      } else { renderAll(null); }
    })
    .catch(() => renderAll(null));
}

/* 제출 성공 시 서버 count로 갱신(스테일 방지) */
export function bumpCounter(serverCount) {
  if (typeof serverCount === 'number') {
    current = serverCount + (CONFIG.COUNTER_BASELINE || 0);
  } else if (current != null) {
    current += 1;
  }
  renderAll(current);
}

function renderAll(count) {
  document.querySelectorAll('[data-counter] .trust__text').forEach((el) => {
    if (count != null && count >= CONFIG.COUNTER_THRESHOLD) {
      el.innerHTML = `지금까지 <span class="trust__num tnum">${count.toLocaleString('ko-KR')}</span>명이 다시의 소식을 기다려요`;
      animateNum(el.querySelector('.trust__num'), count);
    } else {
      el.textContent = '다시의 소식을 받아보세요';
    }
  });
}

/* 짧은 카운트업 (tabular) */
function animateNum(node, target) {
  if (!node || prefersReduced) return;
  const dur = 700, start = performance.now();
  const from = Math.max(0, target - Math.min(target, 24));
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = Math.round(from + (target - from) * eased).toLocaleString('ko-KR');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
