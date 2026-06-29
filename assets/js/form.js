/* ============================================================
   다시(Dasi) — 이메일 캡처 폼
   검증(이메일·필수동의) · 허니팟 · 제출(Apps Script) · 상태 · 인라인 성공 · 공유
   ============================================================ */
import { CONFIG } from './config.js';
import { bumpCounter } from './counter.js';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function initForms() {
  document.querySelectorAll('[data-signup]').forEach(bindForm);
  document.querySelectorAll('[data-share]').forEach((btn) =>
    btn.addEventListener('click', () => share(btn))
  );
}

function bindForm(form) {
  const wrap = form.closest('[data-signup-wrap]');
  const input = form.querySelector('input[name="email"]');
  const honey = form.querySelector('input[name="website"]');
  const consent = form.querySelector('input[name="consentRequired"]');
  const marketing = form.querySelector('input[name="consentMarketing"]');
  const submit = form.querySelector('.signup__submit');
  const status = form.querySelector('.signup__status');

  const clearError = () => { status.textContent = ''; status.classList.remove('is-error'); input.removeAttribute('aria-invalid'); };
  input.addEventListener('input', clearError);
  consent.addEventListener('change', clearError);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (honey && honey.value) { showSuccess(wrap); return; } // 봇

    const email = input.value.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      fail(status, input, '이메일 형식을 다시 확인해 주세요.');
      return;
    }
    if (!consent.checked) {
      fail(status, consent, '[필수] 개인정보 수집·이용에 동의해 주세요.');
      return;
    }

    setLoading(submit, true);
    clearError();

    const payload = {
      email,
      marketing: !!(marketing && marketing.checked),
      source: form.dataset.source || 'unknown',
      ts: new Date().toISOString(),
    };

    try {
      if (CONFIG.APPS_SCRIPT_URL) {
        // Content-Type 미설정 → simple request → CORS preflight 회피
        const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
          method: 'POST',
          body: JSON.stringify(payload),
          redirect: 'follow',
        });
        const data = await res.json().catch(() => ({ ok: true }));
        if (data.ok === false) throw new Error(data.error || 'server');
        bumpCounter(data.count);
      } else {
        await new Promise((r) => setTimeout(r, 500)); // 데모 모드
        bumpCounter();
        console.info('[다시] 데모 모드: APPS_SCRIPT_URL 미설정 — 저장 생략', payload);
      }
      showSuccess(wrap);
    } catch (err) {
      fail(status, input, '잠시 후 다시 시도해 주세요. 계속 안 되면 메일로 알려주세요.');
      console.error('[다시] 제출 실패:', err);
    } finally {
      setLoading(submit, false);
    }
  });
}

function fail(status, focusEl, msg) {
  status.textContent = msg;
  status.classList.add('is-error');
  if (focusEl) { focusEl.setAttribute('aria-invalid', 'true'); focusEl.focus(); }
}

function setLoading(btn, on) {
  btn.classList.toggle('is-loading', on);
  btn.disabled = on;
}

function showSuccess(wrap) {
  if (!wrap) return;
  wrap.classList.add('is-done');
  const check = wrap.querySelector('.signup-success__check');
  if (check) { check.classList.add('is-pop'); }
  const success = wrap.querySelector('.signup-success');
  if (success) { success.setAttribute('tabindex', '-1'); success.focus({ preventScroll: true }); }
}

async function share(btn) {
  const url = CONFIG.SHARE_URL || location.href;
  const shareData = { title: CONFIG.SHARE_TITLE, text: CONFIG.SHARE_TEXT, url };
  try {
    if (navigator.share) { await navigator.share(shareData); return; }
    await navigator.clipboard.writeText(`${CONFIG.SHARE_TEXT} ${url}`);
    flash(btn, '링크를 복사했어요!');
  } catch (_) { /* 사용자가 취소 — 무시 */ }
}

function flash(btn, msg) {
  const original = btn.textContent;
  btn.textContent = msg;
  setTimeout(() => { btn.textContent = original; }, 1800);
}
