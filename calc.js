'use strict';

// Denmark Forskerordning (Kildeskatteloven § 48 E–F) 32.84% flat expat tax
// vs. ordinary Danish progressive income tax (2025 & 2026).
// All monetary calculations use integer øre (1 DKK = 100 øre) to avoid floating-point drift.

const LAW_META = Object.freeze({
  region: 'DK',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Skattestyrelsen (Danish Tax Agency)',
  officialUrl: 'https://skat.dk/erhverv/ansatte-og-loen/udlaendinge/forskerskatteordningen'
});

const TAX_YEARS = Object.freeze({
  '2025': Object.freeze({
    year: 2025,
    thresholdMonthlyOre: 7_800_000, // DKK 78,000 / mo (2025)
    personfradragOre: 5_160_000, // DKK 51,600 / yr (Skattestyrelsen 2025)
    beskRateBp: 1230, // 12.30%
    beskCapOre: 5_560_000, // DKK 55,600 / yr
    bundRateBp: 1201, // 12.01%
    mellemThresholdOre: null,
    mellemRateBp: 0,
    mellemCeilingBp: 5207,
    topThresholdOre: 61_180_000, // DKK 611,800 / yr after AM-bidrag
    topRateBp: 1500, // 15.00%
    topTopThresholdOre: null,
    topTopRateBp: 0,
    ceilingBp: 5207 // 52.07% marginal ceiling excl. AM-bidrag & church
  }),
  '2026': Object.freeze({
    year: 2026,
    thresholdMonthlyOre: 6_540_000, // DKK 65,400 / mo (2026)
    personfradragOre: 5_410_000, // DKK 54,100 / yr
    beskRateBp: 1275, // 12.75%
    beskCapOre: 6_330_000, // DKK 63,300 / yr
    bundRateBp: 1201, // 12.01%
    mellemThresholdOre: 64_120_000, // DKK 641,200 / yr after AM-bidrag
    mellemRateBp: 750, // 7.50%
    mellemCeilingBp: 4457, // 44.57% skråt skatteloft for bund + mellem + kommune
    topThresholdOre: 77_790_000, // DKK 777,900 / yr after AM-bidrag
    topRateBp: 750, // 7.50%
    topTopThresholdOre: 259_270_000, // DKK 2,592,700 / yr after AM-bidrag
    topTopRateBp: 500, // 5.00%
    ceilingBp: 5207 // 52.07% ceiling before toptopskat
  })
});

const AM_RATE_BP = 800; // 8.00% AM-bidrag
const FORSKER_A_RATE_BP = 2700; // 27.00% flat A-tax on income after AM-bidrag (total 32.84%)
const KIRKE_AVG_BP = 87; // ~0.87% national average church tax
const DEFAULT_KOMMUNE_PCT = 25.07; // National average municipal tax ~25.07%
const MAX_MONTHLY_DKK = 2_000_000;
const MIN_KOMMUNE_PCT = 20.0;
const MAX_KOMMUNE_PCT = 30.0;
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
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (!m) return fallback;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 2015 || y > 2040 || mo < 1 || mo > 12 || d < 1 || d > 31) return fallback;
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return fallback;
  return str;
}

function normalizeConfig(input = {}) {
  const taxYear = input.taxYear === '2025' ? '2025' : '2026';
  const monthlyGrossDkk = clampMonthlyDkk(input.monthlyGrossDkk, 85000);
  const kommunePct = clampKommunePct(input.kommunePct, DEFAULT_KOMMUNE_PCT);
  const includeChurch = Boolean(input.includeChurch);
  const isPhdExempt = Boolean(input.isPhdExempt);
  const years = clampYears(input.years, 7);
  const startDate = normalizeStartDate(input.startDate, taxYear === '2025' ? '2025-01-01' : '2026-01-01');
  return { taxYear, monthlyGrossDkk, kommunePct, includeChurch, isPhdExempt, years, startDate };
}

function bpOf(amountOre, bp) {
  return Math.round((amountOre * bp) / 10000);
}

function calculateForskerordning(monthlyGrossOre, taxYear = '2026', isPhdExempt = false) {
  const rules = TAX_YEARS[taxYear] || TAX_YEARS['2026'];
  const annualGrossOre = Math.max(0, Math.round(monthlyGrossOre)) * 12;
  const amBidragOre = bpOf(annualGrossOre, AM_RATE_BP);
  const afterAmOre = annualGrossOre - amBidragOre;
  const flatTaxOre = bpOf(afterAmOre, FORSKER_A_RATE_BP);
  const totalTaxOre = amBidragOre + flatTaxOre;
  const annualNetOre = annualGrossOre - totalTaxOre;
  const monthlyNetOre = Math.round(annualNetOre / 12);
  const effectiveRatePct = annualGrossOre > 0 ? (totalTaxOre / annualGrossOre) * 100 : 32.84;
  const meetsSalaryThreshold = monthlyGrossOre >= rules.thresholdMonthlyOre;
  const eligible = Boolean(isPhdExempt) || meetsSalaryThreshold;
  const shortfallMonthlyOre = meetsSalaryThreshold ? 0 : Math.max(0, rules.thresholdMonthlyOre - monthlyGrossOre);

  return {
    annualGrossOre,
    monthlyGrossOre: Math.round(monthlyGrossOre),
    amBidragOre,
    afterAmOre,
    flatTaxOre,
    totalTaxOre,
    annualNetOre,
    monthlyNetOre,
    effectiveRatePct,
    thresholdMonthlyOre: rules.thresholdMonthlyOre,
    meetsSalaryThreshold,
    isPhdExempt: Boolean(isPhdExempt),
    eligible,
    shortfallMonthlyOre
  };
}

function calculateOrdinaryTax(monthlyGrossOre, taxYear = '2026', kommunePct = DEFAULT_KOMMUNE_PCT, includeChurch = false) {
  const rules = TAX_YEARS[taxYear] || TAX_YEARS['2026'];
  const annualGrossOre = Math.max(0, Math.round(monthlyGrossOre)) * 12;
  const amBidragOre = bpOf(annualGrossOre, AM_RATE_BP);
  const afterAmOre = annualGrossOre - amBidragOre;

  const beskFradragOre = Math.min(rules.beskCapOre, bpOf(annualGrossOre, rules.beskRateBp));
  const personfradragOre = rules.personfradragOre;

  const bundBaseOre = Math.max(0, afterAmOre - personfradragOre);
  const bundSkatOre = bpOf(bundBaseOre, rules.bundRateBp);

  const kommuneBp = Math.round(clampKommunePct(kommunePct) * 100);
  const kirkeBp = includeChurch ? KIRKE_AVG_BP : 0;
  const taxableBaseOre = Math.max(0, afterAmOre - beskFradragOre - personfradragOre);
  const kommuneSkatOre = bpOf(taxableBaseOre, kommuneBp);
  const kirkeSkatOre = bpOf(taxableBaseOre, kirkeBp);

  // Skatteloft: 44.57% on bund + mellem + kommune (2026); 52.07% incl. topskat
  let mellemCapBp = 0;
  let mellemSkatOre = 0;
  let topSkatOre = 0;
  let topTopSkatOre = 0;

  if (rules.mellemThresholdOre !== null) {
    const mellemBaseOre = Math.max(0, afterAmOre - rules.mellemThresholdOre);
    mellemCapBp = Math.max(0, Math.min(rules.mellemRateBp, rules.mellemCeilingBp - rules.bundRateBp - kommuneBp));
    mellemSkatOre = bpOf(mellemBaseOre, mellemCapBp);
  }

  const topBaseOre = Math.max(0, afterAmOre - rules.topThresholdOre);
  const usedStatePlusKommune = rules.bundRateBp + mellemCapBp + kommuneBp;
  const topCapBp = Math.max(0, Math.min(rules.topRateBp, rules.ceilingBp - usedStatePlusKommune));
  topSkatOre = bpOf(topBaseOre, topCapBp);

  if (rules.topTopThresholdOre !== null) {
    const topTopBaseOre = Math.max(0, afterAmOre - rules.topTopThresholdOre);
    topTopSkatOre = bpOf(topTopBaseOre, rules.topTopRateBp);
  }

  const stateTaxOre = bundSkatOre + mellemSkatOre + topSkatOre + topTopSkatOre;
  const totalTaxOre = amBidragOre + stateTaxOre + kommuneSkatOre + kirkeSkatOre;
  const annualNetOre = Math.max(0, annualGrossOre - totalTaxOre);
  const monthlyNetOre = Math.round(annualNetOre / 12);
  const effectiveRatePct = annualGrossOre > 0 ? (totalTaxOre / annualGrossOre) * 100 : 0;

  return {
    annualGrossOre,
    monthlyGrossOre: Math.round(monthlyGrossOre),
    amBidragOre,
    afterAmOre,
    beskFradragOre,
    personfradragOre,
    bundSkatOre,
    mellemSkatOre,
    topSkatOre,
    topTopSkatOre,
    stateTaxOre,
    kommuneSkatOre,
    kirkeSkatOre,
    totalTaxOre,
    annualNetOre,
    monthlyNetOre,
    effectiveRatePct
  };
}

function findBreakEvenMonthlyDkk(taxYear = '2026', kommunePct = DEFAULT_KOMMUNE_PCT, includeChurch = false) {
  let lo = 10000;
  let hi = 160000;
  let ans = null;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const ore = mid * 100;
    const f = calculateForskerordning(ore, taxYear, true);
    const o = calculateOrdinaryTax(ore, taxYear, kommunePct, includeChurch);
    if (f.annualNetOre > o.annualNetOre) {
      ans = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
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
  const forsker = calculateForskerordning(monthlyGrossOre, config.taxYear, config.isPhdExempt);
  const ordinary = calculateOrdinaryTax(monthlyGrossOre, config.taxYear, config.kommunePct, config.includeChurch);

  const annualSavingsOre = forsker.annualNetOre - ordinary.annualNetOre;
  const monthlySavingsOre = Math.round(annualSavingsOre / 12);
  const cumulativeSavingsOre = annualSavingsOre * config.years;
  const cumulativeForskerNetOre = forsker.annualNetOre * config.years;
  const cumulativeOrdinaryNetOre = ordinary.annualNetOre * config.years;
  const breakEvenMonthlyDkk = findBreakEvenMonthlyDkk(config.taxYear, config.kommunePct, config.includeChurch);
  const schemeEndDate = computeSchemeEndDate(config.startDate);

  return {
    config,
    forsker,
    ordinary,
    annualSavingsOre,
    monthlySavingsOre,
    cumulativeSavingsOre,
    cumulativeForskerNetOre,
    cumulativeOrdinaryNetOre,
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

if (typeof module !== 'undefined') {
  module.exports = {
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
    decodeShareHash
  };
}
