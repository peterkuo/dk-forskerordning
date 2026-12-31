'use strict';

// Single-source-of-truth adapter delegating all Denmark Forskerordning (Kildeskatteloven § 48 E–F)
// 32.84% flat expat tax and ordinary Danish progressive tax (2025 & 2026) calculations
// to calculator-kit + descriptor.json. All monetary calculations operate in exact integer øre.
const DKCalc = (() => {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
  }

  const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const p2025 = DESCRIPTOR.params.dk2025;
  const p2026 = DESCRIPTOR.params.dk2026;

  // Annual data checkpoint, not a statutory sunset (R130). No nested braces for stability-lint.
  const LAW_META = Object.freeze({
    region: DESCRIPTOR.LAW_META.region,
    taxYear: DESCRIPTOR.LAW_META.taxYear,
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl
  });

  const TAX_YEARS = Object.freeze({
    '2025': Object.freeze({
      year: 2025,
      thresholdMonthlyOre: Number(p2025.thresholdMonthlyOre),
      personfradragOre: Number(p2025.personfradragOre),
      beskRateBp: Number(p2025.beskRateBp),
      beskCapOre: Number(p2025.beskCapOre),
      bundRateBp: Number(p2025.bundRateBp),
      mellemThresholdOre: null,
      mellemRateBp: 0,
      mellemCeilingBp: Number(p2025.mellemCeilingBp),
      topThresholdOre: Number(p2025.topThresholdOre),
      topRateBp: Number(p2025.topRateBp),
      topTopThresholdOre: null,
      topTopRateBp: 0,
      ceilingBp: Number(p2025.ceilingBp)
    }),
    '2026': Object.freeze({
      year: 2026,
      thresholdMonthlyOre: Number(p2026.thresholdMonthlyOre),
      personfradragOre: Number(p2026.personfradragOre),
      beskRateBp: Number(p2026.beskRateBp),
      beskCapOre: Number(p2026.beskCapOre),
      bundRateBp: Number(p2026.bundRateBp),
      mellemThresholdOre: Number(p2026.mellemThresholdOre),
      mellemRateBp: Number(p2026.mellemRateBp),
      mellemCeilingBp: Number(p2026.mellemCeilingBp),
      topThresholdOre: Number(p2026.topThresholdOre),
      topRateBp: Number(p2026.topRateBp),
      topTopThresholdOre: Number(p2026.topTopThresholdOre),
      topTopRateBp: Number(p2026.topTopRateBp),
      ceilingBp: Number(p2026.ceilingBp)
    })
  });

  const AM_RATE_BP = Number(p2026.amRateBp);
  const FORSKER_A_RATE_BP = Number(p2026.forskerARateBp);
  const KIRKE_AVG_BP = Number(p2026.kirkeAvgBp);
  const DEFAULT_KOMMUNE_PCT = 25.07;
  const MAX_MONTHLY_DKK = Number(p2026.maxMonthlyOre) / 100;
  const MIN_KOMMUNE_PCT = Number(p2026.minKommuneBp) / 100;
  const MAX_KOMMUNE_PCT = Number(p2026.maxKommuneBp) / 100;
  const MAX_YEARS = 7; // Up to 84 months (7 years)

  function clampMonthlyDkk(val, fallback = 85000) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(MAX_MONTHLY_DKK, Math.max(0, Math.round(n)));
  }

  function clampKommunePct(val, fallback = DEFAULT_KOMMUNE_PCT) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(MAX_KOMMUNE_PCT, Math.max(MIN_KOMMUNE_PCT, Math.round(n * 100) / 100));
  }

  function clampYears(val, fallback = 7) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(MAX_YEARS, Math.max(1, Math.round(n)));
  }

  function normalizeStartDate(val, fallback = '2026-01-01') {
    const str = String(val || '').trim();
    const parsed = CK.parseStrictIsoDate(str);
    if (parsed.status !== 'ok') return fallback;
    if (parsed.value.year < 2015 || parsed.value.year > 2040) return fallback;
    return parsed.value.iso;
  }

  function normalizeConfig(input = {}) {
    const src = input && typeof input === 'object' ? input : {};
    const taxYear = src.taxYear === '2025' ? '2025' : '2026';
    const monthlyGrossDkk = clampMonthlyDkk(src.monthlyGrossDkk, 85000);
    const kommunePct = clampKommunePct(src.kommunePct, DEFAULT_KOMMUNE_PCT);
    const includeChurch = Boolean(src.includeChurch);
    const isPhdExempt = Boolean(src.isPhdExempt);
    const years = clampYears(src.years, 7);
    const startDate = normalizeStartDate(src.startDate, taxYear === '2025' ? '2025-01-01' : '2026-01-01');
    return { taxYear, monthlyGrossDkk, kommunePct, includeChurch, isPhdExempt, years, startDate };
  }

  function evalYearDate(taxYear) {
    return taxYear === '2025' ? '2025-01-01' : '2026-01-01';
  }

  function toMoneyInputStr(monthlyGrossOre) {
    const clampedOre = Math.min(MAX_MONTHLY_DKK * 100, Math.max(0, Math.round(Number(monthlyGrossOre) || 0)));
    return CK.formatMinorToDecimalString(BigInt(clampedOre), 2, '.');
  }

  function runKit({
    monthlyGrossOre = 8500000,
    taxYear = '2026',
    isPhdExempt = false,
    kommunePct = DEFAULT_KOMMUNE_PCT,
    includeChurch = false,
    durationMonths = 84
  }) {
    const safeYear = taxYear === '2025' ? '2025' : '2026';
    const safeKom = clampKommunePct(kommunePct, DEFAULT_KOMMUNE_PCT).toFixed(2);
    const safeDur = Math.min(84, Math.max(1, Math.round(Number(durationMonths) || 84)));
    const res = kitEngine.evaluate(
      {
        monthlyGrossDkk: toMoneyInputStr(monthlyGrossOre),
        track: isPhdExempt ? 'researcher' : 'high_earner',
        durationMonths: String(safeDur),
        kommunePct: safeKom,
        includeChurch: Boolean(includeChurch)
      },
      { evaluationDate: evalYearDate(safeYear) }
    );
    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error(`DK calculator-kit evaluation failed: ${res.errorField || ''} ${res.reason || res.status}`);
    }
    return res.snapshot.outputs;
  }

  function toNum(v) {
    return CK.toSafeIntegerOrThrow(v);
  }

  function projectForsker(out, monthlyGrossOre, isPhdExempt) {
    const annualGrossOre = toNum(out.annualGrossOre);
    const totalTaxOre = toNum(out.fAnnualTotalTaxOre);
    return {
      annualGrossOre,
      monthlyGrossOre: Math.round(Math.min(MAX_MONTHLY_DKK * 100, Math.max(0, Number(monthlyGrossOre) || 0))),
      amBidragOre: toNum(out.fAnnualAmOre),
      afterAmOre: toNum(out.fAnnualAfterAmOre),
      flatTaxOre: toNum(out.fAnnualFlatTaxOre),
      totalTaxOre,
      annualNetOre: toNum(out.fAnnualNetOre),
      monthlyNetOre: toNum(out.fMonthlyNetAvgOre),
      effectiveRatePct: annualGrossOre > 0 ? (totalTaxOre / annualGrossOre) * 100 : 32.84,
      thresholdMonthlyOre: toNum(out.thresholdMonthlyOre),
      meetsSalaryThreshold: Boolean(out.meetsSalaryThreshold),
      isPhdExempt: Boolean(isPhdExempt),
      eligible: Boolean(out.eligible),
      shortfallMonthlyOre: toNum(out.shortfallMonthlyOre)
    };
  }

  function projectOrdinary(out, monthlyGrossOre) {
    const annualGrossOre = toNum(out.annualGrossOre);
    const totalTaxOre = toNum(out.oTotalTaxOre);
    return {
      annualGrossOre,
      monthlyGrossOre: Math.round(Math.min(MAX_MONTHLY_DKK * 100, Math.max(0, Number(monthlyGrossOre) || 0))),
      amBidragOre: toNum(out.fAnnualAmOre),
      afterAmOre: toNum(out.fAnnualAfterAmOre),
      beskFradragOre: toNum(out.oBeskFradragOre),
      personfradragOre: toNum(out.oPersonfradragOre),
      bundSkatOre: toNum(out.oBundSkatOre),
      mellemSkatOre: toNum(out.oMellemSkatOre),
      topSkatOre: toNum(out.oTopSkatOre),
      topTopSkatOre: toNum(out.oTopTopSkatOre),
      stateTaxOre: toNum(out.oStateTaxOre),
      kommuneSkatOre: toNum(out.oKommuneSkatOre),
      kirkeSkatOre: toNum(out.oKirkeSkatOre),
      totalTaxOre,
      annualNetOre: toNum(out.oAnnualNetOre),
      monthlyNetOre: toNum(out.oMonthlyNetAvgOre),
      effectiveRatePct: annualGrossOre > 0 ? (totalTaxOre / annualGrossOre) * 100 : 0
    };
  }

  function calculateForskerordning(monthlyGrossOre, taxYear = '2026', isPhdExempt = false) {
    const out = runKit({ monthlyGrossOre, taxYear, isPhdExempt });
    return projectForsker(out, monthlyGrossOre, isPhdExempt);
  }

  function calculateOrdinaryTax(monthlyGrossOre, taxYear = '2026', kommunePct = DEFAULT_KOMMUNE_PCT, includeChurch = false) {
    const out = runKit({ monthlyGrossOre, taxYear, kommunePct, includeChurch });
    return projectOrdinary(out, monthlyGrossOre);
  }

  const breakEvenCache = new Map();
  function findBreakEvenMonthlyDkk(taxYear = '2026', kommunePct = DEFAULT_KOMMUNE_PCT, includeChurch = false) {
    const safeYear = taxYear === '2025' ? '2025' : '2026';
    const safeKom = clampKommunePct(kommunePct, DEFAULT_KOMMUNE_PCT);
    const safeChurch = Boolean(includeChurch);
    const key = `${safeYear}|${safeKom.toFixed(2)}|${safeChurch ? 1 : 0}`;
    if (breakEvenCache.has(key)) return breakEvenCache.get(key);

    let lo = 10000;
    let hi = 160000;
    let ans = null;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const out = runKit({
        monthlyGrossOre: mid * 100,
        taxYear: safeYear,
        isPhdExempt: true,
        kommunePct: safeKom,
        includeChurch: safeChurch,
        durationMonths: 12
      });
      if (out.fAnnualNetOre > out.oAnnualNetOre) {
        ans = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    }
    breakEvenCache.set(key, ans);
    return ans;
  }

  // Compute 7-year (84-month) eligibility window end date using Date.UTC to stay immune to DST.
  function computeSchemeEndDate(startIsoDate) {
    const iso = normalizeStartDate(startIsoDate, '2026-01-01');
    const [y, m, d] = iso.split('-').map(Number);
    const totalMonths = (y * 12 + (m - 1)) + 84;
    const endY = Math.floor(totalMonths / 12);
    const endM = totalMonths % 12;
    const daysInMonth = new Date(Date.UTC(endY, endM + 1, 0)).getUTCDate();
    const endD = Math.min(d, daysInMonth);
    const dt = new Date(Date.UTC(endY, endM, endD));
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${dt.getUTCFullYear()}-${mm}-${dd}`;
  }

  function isLawReviewDue(now = new Date()) {
    const [ry, rm, rd] = LAW_META.reviewDue.split('-').map(Number);
    const dueUtc = Date.UTC(ry, rm - 1, rd);
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return todayUtc >= dueUtc;
  }

  function evaluateComparison(input = {}) {
    const config = normalizeConfig(input);
    const monthlyGrossOre = config.monthlyGrossDkk * 100;
    const out = runKit({
      monthlyGrossOre,
      taxYear: config.taxYear,
      isPhdExempt: config.isPhdExempt,
      kommunePct: config.kommunePct,
      includeChurch: config.includeChurch,
      durationMonths: config.years * 12
    });
    const forsker = projectForsker(out, monthlyGrossOre, config.isPhdExempt);
    const ordinary = projectOrdinary(out, monthlyGrossOre);
    const breakEvenMonthlyDkk = findBreakEvenMonthlyDkk(config.taxYear, config.kommunePct, config.includeChurch);
    const schemeEndDate = computeSchemeEndDate(config.startDate);

    return {
      config,
      forsker,
      ordinary,
      annualSavingsOre: toNum(out.annualSavingsOre),
      monthlySavingsOre: toNum(out.monthlySavingsOre),
      cumulativeSavingsOre: toNum(out.cumulativeSavingsOre),
      cumulativeForskerNetOre: toNum(out.cumulativeForskerNetOre),
      cumulativeOrdinaryNetOre: toNum(out.cumulativeOrdinaryNetOre),
      breakEvenMonthlyDkk,
      schemeEndDate
    };
  }

  function encodeShareHash(config) {
    const c = normalizeConfig(config);
    const params = new URLSearchParams({
      y: c.taxYear,
      s: String(c.monthlyGrossDkk),
      k: String(c.kommunePct),
      c: c.includeChurch ? '1' : '0',
      p: c.isPhdExempt ? '1' : '0',
      n: String(c.years),
      d: c.startDate
    });
    return '#' + params.toString();
  }

  function decodeShareHash(hashStr) {
    if (!hashStr || !hashStr.startsWith('#')) return null;
    const raw = hashStr.slice(1);
    if (!raw.includes('=')) return null;
    const p = new URLSearchParams(raw);
    if (!p.has('s') && !p.has('y')) return null;
    return normalizeConfig({
      taxYear: p.get('y') || undefined,
      monthlyGrossDkk: p.get('s') || undefined,
      kommunePct: p.get('k') || undefined,
      includeChurch: p.get('c') === '1',
      isPhdExempt: p.get('p') === '1',
      years: p.get('n') || undefined,
      startDate: p.get('d') || undefined
    });
  }

  function isValidConfigShape(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    if (obj.taxYear !== '2025' && obj.taxYear !== '2026') return false;
    if (typeof obj.monthlyGrossDkk !== 'number' || !Number.isFinite(obj.monthlyGrossDkk) || obj.monthlyGrossDkk < 0 || obj.monthlyGrossDkk > MAX_MONTHLY_DKK) return false;
    if (typeof obj.kommunePct !== 'number' || !Number.isFinite(obj.kommunePct) || obj.kommunePct < MIN_KOMMUNE_PCT || obj.kommunePct > MAX_KOMMUNE_PCT) return false;
    if (typeof obj.includeChurch !== 'boolean' || typeof obj.isPhdExempt !== 'boolean') return false;
    if (typeof obj.years !== 'number' || !Number.isInteger(obj.years) || obj.years < 1 || obj.years > MAX_YEARS) return false;
    if (typeof obj.startDate !== 'string' || CK.parseStrictIsoDate(obj.startDate).status !== 'ok') return false;
    return true;
  }

  return Object.freeze({
    LAW_META,
    TAX_YEARS,
    AM_RATE_BP,
    FORSKER_A_RATE_BP,
    KIRKE_AVG_BP,
    DEFAULT_KOMMUNE_PCT,
    MAX_MONTHLY_DKK,
    MIN_KOMMUNE_PCT,
    MAX_KOMMUNE_PCT,
    MAX_YEARS,
    clampMonthlyDkk,
    clampKommunePct,
    clampYears,
    normalizeStartDate,
    normalizeConfig,
    calculateForskerordning,
    calculateOrdinaryTax,
    findBreakEvenMonthlyDkk,
    computeSchemeEndDate,
    isLawReviewDue,
    evaluateComparison,
    encodeShareHash,
    decodeShareHash,
    isValidConfigShape
  });
})();

const {
  LAW_META,
  TAX_YEARS,
  AM_RATE_BP,
  FORSKER_A_RATE_BP,
  KIRKE_AVG_BP,
  DEFAULT_KOMMUNE_PCT,
  clampMonthlyDkk,
  clampKommunePct,
  clampYears,
  normalizeStartDate,
  normalizeConfig,
  calculateForskerordning,
  calculateOrdinaryTax,
  findBreakEvenMonthlyDkk,
  computeSchemeEndDate,
  isLawReviewDue,
  evaluateComparison,
  encodeShareHash,
  decodeShareHash,
  isValidConfigShape
} = DKCalc;

if (typeof module !== 'undefined') {
  module.exports = DKCalc;
}
