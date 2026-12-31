# LAW-SPEC: Denmark 2026 Expat & Researcher Tax Scheme (Forskerordning) (`dk-forskerordning`)

## 1. Metadata & Effective Window
- **App Slug**: `dk-forskerordning`
- **Jurisdiction**: Denmark (DK — Skattestyrelsen)
- **Statute / Scheme**: Kildeskatteloven §§ 48 E – 48 F (27% Flat A-Tax + 8% AM-Bidrag = 32.84% Effective Rate; 2026 Lowered Minimum Monthly Salary DKK 65,400/mo; Max 84 Months)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: DKK (kr); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skattestyrelsen (Skat.dk) | Forskerskatteordningen (2026 Salary Threshold DKK 65,400/mo, 27% + 8% AM = 32.84%, Max 84 Months) | https://skat.dk/erhverv/ansatte-og-loen/udland/forskerskatteordningen |
| S2 | Retsinformation (Skatteministeriet) | Kildeskatteloven §§ 48 E – 48 F (Special Tax Scheme for Researchers & Key Employees) | https://www.retsinformation.dk/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyGrossDkk` | number | `>= 0` | `80000` | Monthly gross cash salary (after ATP) in DKK. |
| `track` | enum | `high_earner` \| `researcher` | `high_earner` | `high_earner` requires `>= DKK 65,400/mo` in 2026; `researcher` has no floor. |
| `durationMonths` | integer | `1..84` | `84` | Maximum scheme duration is `84 months` (7 years). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Effective Tax Rate**: `8%` AM-bidrag + `27%` of remaining `92%` = **`32.84%`** (`0.3284`); net factor **`67.16%`** (`0.6716`).
2. **2026 Salary Floor (High-Earner Track)**: **`DKK 65,400 / month`** (`DKK 784,800 / year`), lowered from `DKK 78,000` in 2025 for contracts starting from 1 January 2026.
3. **Max Duration**: **`84 months`** (7 years); zero personal deductions allowed against scheme income.

### 3.3 Exact Calculation Algorithm
```text
eligible = (track == 'researcher') or (monthlyGrossDkk >= 65400)
amDkk = round2(monthlyGrossDkk * 0.08)
flatTaxDkk = round2((monthlyGrossDkk - amDkk) * 0.27)
totalTaxDkk = round2(amDkk + flatTaxDkk)
netMonthlyDkk = round2(monthlyGrossDkk - totalTaxDkk)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 floor DKK 65,400/mo high earner -> eligible, tax DKK 21,477.36, net DKK 43,922.64)**: `monthlyGrossDkk=65400, track=high_earner, eligible=true, totalTaxDkk=21477.36, netMonthlyDkk=43922.64` (S1).
2. **Case 2 (Below 2026 floor DKK 60,000/mo high earner -> ineligible)**: `monthlyGrossDkk=60000, track=high_earner, eligible=false` (S1).
3. **Case 3 (DKK 100,000/mo high earner -> AM 8,000, 27% tax 24,840, total 32,840, net DKK 67,160)**: `monthlyGrossDkk=100000, track=high_earner, totalTaxDkk=32840, netMonthlyDkk=67160` (S1, S2).
4. **Case 4 (Approved researcher DKK 50,000/mo -> eligible, tax DKK 16,420, net DKK 33,580)**: `monthlyGrossDkk=50000, track=researcher, eligible=true, totalTaxDkk=16420, netMonthlyDkk=33580` (S1).
5. **Case 5 (84-month cumulative at DKK 80,000/mo -> total tax DKK 2,206,848, total net DKK 4,513,152)**: `monthlyGrossDkk=80000, durationMonths=84, totalTax84m=2206848, totalNet84m=4513152` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Denmark 2026 Forskerskatteordning (32.84% effective rate, lowered DKK 65,400/mo threshold, 84-month cap) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B8 DK | `verified-enacted-in-force` | MATCH (LOW): calc.js TAX_YEARS[2026] (DKK 65,400/mo floor, 32.84% rate, 84-month cap) matches all 5 spot checks in øre. | S1, S2 |
