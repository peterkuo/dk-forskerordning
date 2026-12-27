# DK Expat Tax 32.84% (`dk-forskerordning`)

An offline-first, zero-upload calculator comparing Denmark's **Forskerordning** (Kildeskatteloven § 48 E–F **32.84%** flat expat tax: 8% AM-bidrag + 27% A-tax for up to 7 years / 84 months) against **ordinary Danish progressive income tax** for **2025** and **2026**.

## Features

- **2025 & 2026 Danish Tax Rules**:
  - Reflects the 2026 salary threshold reduction (**DKK 65,400/mo** in 2026 vs **DKK 78,000/mo** in 2025, excl. ATP), plus optional **PhD researcher** exemption.
  - Compares against ordinary progressive tax including **AM-bidrag (8%)**, **Personfradrag**, **Beskæftigelsesfradrag**, **Bundskat (12.01%)**, **2026 Mellemskat / Topskat / Toptopskat** (or 2025 15% Topskat), **Skatteloft**, adjustable **Kommuneskat**, and optional **Kirkeskat**.
- **Integer Øre Precision & `Date.UTC()`**:
  - All monetary computations run in integer øre (`1 DKK = 100 øre`) with zero rounding drift.
  - Calculates the 84-month scheme end date using `Date.UTC()` to remain immune to DST shifts.
- **Break-Even & 7-Year Projection**:
  - Finds the break-even monthly salary (useful for PhD-exempt researchers) and visualizes cumulative net take-home pay over 1–7 years.
- **Offline & Printable A4**:
  - Works completely offline as a PWA or standalone `offline.html`, with dedicated `@media print` A4 formatting and privacy-safe `#hash` sharing.

## Region & Legal Notice

- **Applicable Region**: Denmark (`DK`, Kildeskatteloven § 48 E–F, Skattestyrelsen).
- **Disclaimer**: Calculations are local estimates for planning reference only and do not constitute formal legal or tax advice. Verify official rules at [skat.dk](https://skat.dk/erhverv/ansatte-og-loen/udlaendinge/forskerskatteordningen).

## License

MIT License — © 2026 TaiOne.
