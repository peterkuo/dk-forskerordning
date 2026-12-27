# KNOWLEDGE — `dk-forskerordning` (`DK Expat Tax 32.84%`)

## 🎯 願景、憲法與真人原話
- **最高原則（真人原話，2026-12-27）**：「**真人比評審團更貴。減少真人的介入**」——出廠前必完成硬防線全綠與獨立評審團 2.1 ≥ 90 分閉環。
- **核心定位**：`(A)` 類丹麥地區限定稅務對比工具（`data-region="DK"`），協助赴丹麥外籍專家與博士研究員即時評估 Kildeskatteloven § 48 E–F **32.84% 平稅制**（8% AM-bidrag + 27% A-skat）與一般累進稅制之間的淨領差異、門檻資格與 7 年（84 個月）累積影響。
- **雙語 Beta 與隱私底線**：Beta 期採 `[da, en]` 雙語並將 `#language` 收折於「？」彈窗頂端（`R127`），零上傳、純本機整數 øre 試算、A4 可列印且無外部 CDN。

## 💡 給人看的技術真相與決策依據
- **2025 vs 2026 稅制結構大幅改變**：
  - 2026 年起非博士高薪關鍵人才門檻從 **78,000 kr./mo**（2025）大幅調降至 **65,400 kr./mo**（2026，不含 ATP、扣 AM-bidrag 前）。
  - 2026 年一般累進所得稅改為三階國家稅：Mellemskat（7.5% > 641,200 kr.）、Topskat（7.5% > 777,900 kr.）、Toptopskat（5.0% > 2,592,700 kr.），且受雙重上限（*skråt skatteloft*）節制：`Bundskat + Mellemskat + Kommuneskat ≤ 44.57%`，再加 `Topskat ≤ 52.07%`，而 `Toptopskat` 獨立疊加於上限之上。
- **為什麼提供「損益平衡月薪（Break-even）」提示**：持有博士學位的研究員可豁免 65,400 kr. 薪資門檻，但在較低薪資區間（約 3.7–4 萬 kr./mo 以下），一般稅制的 Personfradrag 與 Beskæftigelsesfradrag 免稅額反而可能讓一般稅負低於 32.84% 平稅，故提供自動二分搜尋損益平衡點供參考。
- **法規跨年度保護（R130）**：`calc.js` 導出 `LAW_META`（`reviewDue: '2027-01-01'`）；系統日期跨過 `reviewDue` 時自動顯示黃色 `#lawReviewBanner` 提醒核對 Skattestyrelsen 最新公告，同時維持開放試算舊年度。

## ⭐ 核心決策與踩坑解法
- **整數 øre 與 `Date.UTC()`**：所有 DKK 金額在 `calc.js` 統一乘以 100 化為整數 øre 計算，並以 `amBidragOre + flatTaxOre + annualNetOre === annualGrossOre` 確保零尾差守恆；84 個月結束日採 `Date.UTC()` 加月末夾緊，2024-02-29 起算可準確落於 2031-02-28。
- **`LAW_META` 靜態掃描規則**：`stability-lint.mjs` 掃描 `LAW_META` 時會取第一個 `}` 作為物件邊界，故 `LAW_META` 不可含巢狀 `{}`，且 `reviewDue` 在所有合併 JS 中需至少出現 2 次（定義 + 檢查邏輯）。
- **列印顯示與隱藏橫幅互斥修復**：依 R161 將 `[hidden] { display: none !important; }` 包在 `@media screen` 內，並於 `@media print` 補上 `.law-banner[hidden] { display: none !important; }`，防止 `display: flex` 在列印時蓋過未到期的 `[hidden]` 警示條。

## 📥 近期收件區
- 無待處理變更。已於第 2 輪評審團 2.1 獲 **95 / 100**（零 P0/P1），待 GH 發布員統一建倉與上架。
