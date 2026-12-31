# KNOWLEDGE — `dk-forskerordning` (`DK Expat Tax 32.84%`)

## 🎯 願景、憲法與真人原話
- **最高原則（真人原話，2026-12-27）**：「**真人比評審團更貴。減少真人的介入**」——出廠前必完成硬防線全綠與獨立評審團 2.1 ≥ 90 分閉環。
- **核心定位**：`(A)` 類丹麥地區限定稅務對比工具（`data-region="DK"`），協助赴丹麥外籍專家與博士研究員即時評估 Kildeskatteloven § 48 E–F **32.84% 平稅制**（8% AM-bidrag + 27% A-skat）與一般累進稅制之間的淨領差異、門檻資格與 7 年（84 個月）累積影響。
- **雙語 Beta 與隱私底線**：Beta 期採 `[da, en]` 雙語並將 `#language` 收折於「？」彈窗頂端（`R127`），零上傳、純本機整數 øre 試算、A4 可列印且無外部 CDN。

## 💡 給人看的技術真相與決策依據
- **2025 vs 2026 稅制結構大幅改變**：
  - 2026 年起非博士高薪關鍵人才門檻從 **78,000 kr./mo**（2025）大幅調降至 **65,400 kr./mo**（2026，不含 ATP、扣 AM-bidrag 前）。
  - 2026 年一般累進所得稅改為三階國家稅：Mellemskat（7.5% > 641,200 kr.）、Topskat（7.5% > 777,900 kr.）、Toptopskat（5.0% > 2,592,700 kr.），且受雙重上限（*skråt skatteloft*）節制：`Bundskat + Mellemskat + Kommuneskat ≤ 44.57%`，再加 `Topskat ≤ 52.07%`，而 `Toptopskat` 獨立疊加於上限之上。
- **為什麼提供「損益平衡月薪（Break-even）」提示**：持有博士學位的研究員可豁免 65,400 kr. 薪資門檻，但在較低薪資區間（約 2.75–3.1 萬 kr./mo 以下，視市政稅與年度而異），一般稅制的 Personfradrag 與 Beskæftigelsesfradrag 免稅額反而可能讓一般稅負低於 32.84% 平稅，故提供自動二分搜尋損益平衡點供參考（委派 `kitEngine.evaluate` 計算並依年度／市政稅／教會稅快取，無第二套稅率公式）。
- **月度法規公式與年度稅務基礎併存**：`descriptor.json` 同時輸出 `LAW-SPEC.md` §3.3 的逐月公式節點（`fMonthlyAmOre`、`fMonthlyFlatTaxOre`、`fMonthlyTotalTaxOre`、`fMonthlyNetOre`、`fTotalTaxDurationOre`、`fTotalNetDurationOre`）與丹麥年度申報基礎（`fAnnual*`、`o*`、`annualSavingsOre`、`monthlySavingsOre`），消除非 25 倍數月薪之月／年尾差混淆。
- **法規跨年度保護（R130）與覆核日未順延**：`LAW_META.reviewDue` 維持 `'2027-01-01'`（與原碼及 `verify.mjs` 一致，未因換代順延至 `LAW-SPEC.md` 中的 `2027-01-15`）；UTC 系統日期達 `2027-01-01` 後自動顯示黃色 `#lawReviewBanner` 提醒核對 Skattestyrelsen 最新公告，同時維持開放試算 2025/2026 年度。
- **`#fragment` 分享契約與 `privacy.share`**：既有 `#share` 按鈕將參數寫入純前端 `#hash`（不經伺服器），依 A 軌慣例於 `descriptor.json` 明確宣告 `privacy.share="allowlist"`（涵蓋 5 個分享參數），通過 `stability-lint --strict` 且完整保留舊分享連結相容性。

## ⭐ 核心決策與踩坑解法
- **A 軌 `calculator-kit` 單一真相來源**：`calc.js` 委派 `calc-kit.js` + `calc-descriptor.js` 執行全部稅務 BigInt øre 計算，僅保留 UTC `computeSchemeEndDate`、快取式 `findBreakEvenMonthlyDkk`、`isLawReviewDue` 與 `#hash` 編解碼。
- **修正舊版 JS `Math.round(-x.5)` 負半整數不對稱缺陷**：5,003 組三方對拍抓出 50 組 `annualSavingsOre < 0 && (-annualSavingsOre) % 12 === 6` 時舊版 `Math.round(-29225.5)` 回傳 `-29225`，與 `fMonthlyNetOre - oMonthlyNetOre = -29226` 差 1 øre。改用 `calculator-kit` 對稱 `HALF_UP`（`-29226`）後精確一致，並入帳永久回歸案例 `DK-BUGFIX-2025-NEG-HALF-UP-25K`。
- **無損雙向儲存遷移**：以 `CalculatorKit.createRevisionSafeStorage` 保留既有鍵 `dk-forskerordning.state` 唯讀遷移並鏡像回寫至 `dk-forskerordning.state.v2`，損毀 JSON 或未來 `schemaVersion > 2` 一律原樣保留不覆寫；回退舊版仍可讀取最新資料。
- **`compare.cost` 對應 R230 `comparison` probe**：`batch-regression.mjs` 的 `comparison` 檢驗採 `Math.min(...totals)`，因此比較兩方案時以 `compare.cost` 比較年總稅負（`fAnnualTotalTaxOre` vs `oTotalTaxOre`），在相同年薪下等價於最大化淨領。
- **`LAW_META` 靜態掃描與列印防護**：`LAW_META` 不可含巢狀 `{}` 且 `reviewDue` 需至少出現 2 次；`@media print` 頂端補齊 `[hidden] { display: none !important; }`（R202），防止列印時覆蓋隱藏狀態。

## 📥 近期收件區
- `v002` 已完成 `calculator-kit` 同位取代與 `DK-FORSKERORDNING-P2-001` 合併，待後續 2027 年 Skattestyrelsen 公告後新增 `dk-forsker-2027` `ruleSet`。
