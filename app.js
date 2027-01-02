'use strict';

const el = id => document.getElementById(id);
const storageKey = 'dk-forskerordning.language';
const stateStorageKey = 'dk-forskerordning.state';
const stateStorageV2Key = 'dk-forskerordning.state.v2';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');
const mainEl = document.querySelector('main');

let toastTimer = 0;
let undoSnapshot = null;

function showToast(message, durationMs = 2200, undoState = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoSnapshot = undoState ? { ...undoState } : null;
  if (undoBtn) undoBtn.hidden = !undoSnapshot;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoSnapshot = null;
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

const DEFAULT_STATE = Object.freeze({
  taxYear: '2026',
  monthlyGrossDkk: 85000,
  kommunePct: 25.07,
  includeChurch: false,
  isPhdExempt: false,
  years: 7,
  startDate: '2026-01-01'
});

const stateStore = CalculatorKit.createRevisionSafeStorage({
  appId: 'dk-forskerordning',
  legacyKey: stateStorageKey,
  v2Key: stateStorageV2Key,
  targetSchemaVersion: 2,
  defaultState: { schemaVersion: 2, ...DEFAULT_STATE },
  validateV2: obj => Boolean(obj && obj.schemaVersion === 2 && isValidConfigShape(obj)),
  transformV1ToV2: v1 => ({ schemaVersion: 2, ...normalizeConfig(v1) }),
  projectV2ToV1: v2 => ({ lossless: true, v1State: normalizeConfig(v2) })
});

function loadInitialState() {
  const fromHash = decodeShareHash(location.hash);
  const loaded = stateStore.load();
  if (fromHash) return fromHash;
  return normalizeConfig(loaded.state);
}

let state = loadInitialState();
let mobileTab = 'compare';
let lastEval = null;

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtKr(ore, withSign = false) {
  const dkk = Math.round(ore / 100);
  const abs = Math.abs(dkk);
  const lang = currentLang();
  const formatted = new Intl.NumberFormat(lang === 'da' ? 'da-DK' : 'en-US').format(abs);
  const prefix = dkk < 0 ? '−' : (withSign && dkk > 0 ? '+' : '');
  return `${prefix}${formatted} kr.`;
}

function fmtNum(val) {
  const lang = currentLang();
  return new Intl.NumberFormat(lang === 'da' ? 'da-DK' : 'en-US').format(Math.round(val));
}

function fmtPct(val) {
  return `${val.toFixed(2)}%`;
}

function saveState() {
  try {
    stateStore.save({ schemaVersion: 2, ...state });
  } catch {}
}

function setMobileTab(tab) {
  mobileTab = ['compare', 'breakdown', 'horizon'].includes(tab) ? tab : 'compare';
  if (mainEl) mainEl.dataset.mobileTab = mobileTab;
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === mobileTab));
  }
}

function syncControls() {
  el('year2026Btn').setAttribute('aria-pressed', String(state.taxYear === '2026'));
  el('year2025Btn').setAttribute('aria-pressed', String(state.taxYear === '2025'));

  const salInput = el('salaryInput');
  if (document.activeElement !== salInput) salInput.value = String(state.monthlyGrossDkk);

  for (const btn of document.querySelectorAll('.preset-btn')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === state.monthlyGrossDkk));
  }

  const komInput = el('kommuneInput');
  if (document.activeElement !== komInput) komInput.value = String(state.kommunePct);

  el('yearsSelect').value = String(state.years);
  el('phdBtn').setAttribute('aria-pressed', String(state.isPhdExempt));
  el('churchBtn').setAttribute('aria-pressed', String(state.includeChurch));
  el('startDateInput').value = state.startDate;
}

function renderCalculation() {
  const t = messages[currentLang()];
  const res = evaluateComparison(state);
  lastEval = res;

  const banner = el('lawReviewBanner');
  if (banner) banner.hidden = !isLawReviewDue();

  const { forsker, ordinary } = res;
  const isGain = res.monthlySavingsOre >= 0;
  const prefix = forsker.eligible ? '' : t.hypothetical;
  document.querySelector('[data-text="breakdownTitle"]').textContent = prefix + t.breakdownTitle;

  el('verdictLabel').textContent = prefix + (isGain ? t.verdictLabel : t.verdictLossLabel);
  const mOut = el('monthlySavingsOut');
  mOut.textContent = fmtKr(res.monthlySavingsOre, true);
  mOut.classList.toggle('is-loss', !isGain);

  el('annualSavingsOut').textContent = fmtKr(res.annualSavingsOre, true);
  el('cumSavingsLabel').textContent = prefix + t.cumSavingsLabel.replace('{n}', String(state.years));
  el('cumSavingsOut').textContent = fmtKr(res.cumulativeSavingsOre, true);
  el('forskerRateOut').textContent = fmtPct(forsker.effectiveRatePct);
  el('ordinaryRateOut').textContent = fmtPct(ordinary.effectiveRatePct);

  const minDkk = fmtNum(forsker.thresholdMonthlyOre / 100);
  const pill = el('eligibilityPill');
  pill.classList.toggle('is-warn', !forsker.eligible);
  if (forsker.isPhdExempt) {
    pill.textContent = t.statusPhdExempt;
    el('thresholdNote').textContent = t.thresholdNotePhd.replace('{min}', minDkk);
  } else if (forsker.meetsSalaryThreshold) {
    pill.textContent = t.statusEligible.replace('{min}', minDkk);
    el('thresholdNote').textContent = t.thresholdNoteOk
      .replace('{year}', state.taxYear)
      .replace('{min}', minDkk);
  } else {
    pill.textContent = t.statusBelow.replace('{min}', minDkk);
    const diffDkk = fmtNum(forsker.shortfallMonthlyOre / 100);
    el('thresholdNote').textContent = t.thresholdNoteBelow
      .replace('{diff}', diffDkk)
      .replace('{year}', state.taxYear);
  }

  const beEl = el('breakEvenNote');
  if (res.breakEvenMonthlyDkk) {
    beEl.textContent = t.breakEvenHint.replace('{be}', fmtNum(res.breakEvenMonthlyDkk));
    beEl.hidden = false;
  } else {
    beEl.hidden = true;
  }

  el('endDateOutput').textContent = res.schemeEndDate;

  // Breakdown table
  el('fGross').textContent = fmtKr(forsker.annualGrossOre);
  el('oGross').textContent = fmtKr(ordinary.annualGrossOre);
  el('fAm').textContent = fmtKr(forsker.amBidragOre);
  el('oAm').textContent = fmtKr(ordinary.amBidragOre);
  el('fAllow').textContent = fmtKr(0);
  el('oAllow').textContent = fmtKr(ordinary.personfradragOre + ordinary.beskFradragOre);
  el('fFlat').textContent = fmtKr(forsker.flatTaxOre);
  el('oFlat').textContent = '—';
  el('fState').textContent = '—';
  el('oState').textContent = fmtKr(ordinary.stateTaxOre);
  el('fKommune').textContent = '—';
  el('oKommune').textContent = fmtKr(ordinary.kommuneSkatOre + ordinary.kirkeSkatOre);
  el('fTotalTax').textContent = fmtKr(forsker.totalTaxOre);
  el('oTotalTax').textContent = fmtKr(ordinary.totalTaxOre);
  el('fEffRate').textContent = fmtPct(forsker.effectiveRatePct);
  el('oEffRate').textContent = fmtPct(ordinary.effectiveRatePct);
  el('fNetYear').textContent = fmtKr(forsker.annualNetOre);
  el('oNetYear').textContent = fmtKr(ordinary.annualNetOre);
  el('fNetMonth').textContent = fmtKr(forsker.monthlyNetOre);
  el('oNetMonth').textContent = fmtKr(ordinary.monthlyNetOre);

  // Horizon comparison bars
  el('horizonTitle').textContent = prefix + t.horizonTitle.replace('{n}', String(state.years));
  el('horizonSub').textContent = t.horizonSub
    .replace('{n}', String(state.years))
    .replace('{months}', String(state.years * 12));
  el('horizonDiffBadge').textContent = fmtKr(res.cumulativeSavingsOre, true);
  el('barForskerVal').textContent = fmtKr(res.cumulativeForskerNetOre);
  el('barOrdinaryVal').textContent = fmtKr(res.cumulativeOrdinaryNetOre);

  const maxNet = Math.max(1, res.cumulativeForskerNetOre, res.cumulativeOrdinaryNetOre);
  el('barForskerFill').style.width = `${Math.round((res.cumulativeForskerNetOre / maxNet) * 100)}%`;
  el('barOrdinaryFill').style.width = `${Math.round((res.cumulativeOrdinaryNetOre / maxNet) * 100)}%`;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  document.title = t.appTitle;

  const ySelect = el('yearsSelect');
  for (const opt of ySelect.options) {
    const n = Number(opt.value);
    opt.textContent = (n === 1 ? t.yearUnit : t.yearsUnit).replace('{n}', String(n));
  }

  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'dk-forskerordning', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderCalculation();
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  syncControls();
  renderCalculation();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Mobile tabs
for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.onclick = () => setMobileTab(btn.dataset.tab);
}

// Year selector
el('year2026Btn').onclick = () => updateState({ taxYear: '2026' });
el('year2025Btn').onclick = () => updateState({ taxYear: '2025' });

// Salary controls
el('salaryInput').oninput = e => {
  const val = e.target.value;
  if (val === '') return;
  updateState({ monthlyGrossDkk: Number(val) });
};
el('salaryInput').onblur = () => syncControls();
el('salaryDown').onclick = () => updateState({ monthlyGrossDkk: Math.max(0, state.monthlyGrossDkk - 2000) });
el('salaryUp').onclick = () => updateState({ monthlyGrossDkk: state.monthlyGrossDkk + 2000 });

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => updateState({ monthlyGrossDkk: Number(btn.dataset.preset) });
}

// Municipal & Scheme options
el('kommuneInput').oninput = e => {
  const val = e.target.value;
  if (val === '') return;
  updateState({ kommunePct: Number(val) });
};
el('kommuneInput').onblur = () => syncControls();
el('yearsSelect').onchange = e => updateState({ years: Number(e.target.value) });
el('phdBtn').onclick = () => updateState({ isPhdExempt: !state.isPhdExempt });
el('churchBtn').onclick = () => updateState({ includeChurch: !state.includeChurch });
el('startDateInput').onchange = e => updateState({ startDate: e.target.value });

// Actions
el('loadExampleBtn').onclick = () => {
  const prev = { ...state };
  updateState({
    taxYear: '2026',
    monthlyGrossDkk: 115000,
    kommunePct: 23.5,
    includeChurch: false,
    isPhdExempt: false,
    years: 7,
    startDate: '2026-01-01'
  });
  showToast(messages[currentLang()].exampleLoaded, 3200, prev);
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  updateState({
    taxYear: '2026',
    monthlyGrossDkk: 65400,
    kommunePct: 25.07,
    includeChurch: false,
    isPhdExempt: false,
    years: 7,
    startDate: '2026-01-01'
  });
  showToast(messages[currentLang()].resetDone, 3200, prev);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

if (undoBtn) {
  undoBtn.onclick = () => {
    if (!undoSnapshot) return;
    const restore = undoSnapshot;
    undoSnapshot = null;
    updateState(restore);
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  };
}

// R053 Share button with summary + privacy-safe hash URL
const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const hash = encodeShareHash(state);
    const baseUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const shareUrl = baseUrl ? baseUrl + hash : '';
    const monthlyGain = lastEval ? fmtKr(lastEval.monthlySavingsOre, true) : '';
    const cumGain = lastEval ? fmtKr(lastEval.cumulativeSavingsOre, true) : '';
    const summaryText = (lastEval && !lastEval.forsker.eligible ? t.hypothetical : '') + `${t.appTitle} (${state.taxYear}, ${fmtNum(state.monthlyGrossDkk)} kr./mo): ${monthlyGain}/mo | ${state.years}y: ${cumGain}` +
      (shareUrl ? `\n${shareUrl}` : '');

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareUrl ? { title: t.appTitle, text: summaryText, url: shareUrl } : { title: t.appTitle, text: summaryText });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summaryText);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summaryText;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

setMobileTab('compare');
syncControls();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
