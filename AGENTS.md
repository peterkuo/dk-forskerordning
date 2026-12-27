# dk-forskerordning (DK Expat Tax 32.84%)

- **分類與地區**：`(A)` 類硬法規／硬格式地區限定 App，`data-region="DK"`（Denmark / 丹麥）。
- **核心領域**：丹麥外籍專家／研究員 32.84% 平稅制（Forskerordning / Kildeskatteloven § 48 E–F：8% AM-bidrag + 27% 平稅 = 32.84%，最長 7 年 / 84 個月）與丹麥一般累進所得稅（2025 vs 2026 稅改：Bundskat 12.01%、Mellemskat 7.5%、Topskat 7.5%／15%、Toptopskat 5%、Kommuneskat 與 Kirkeskat）對比試算。
- **語系政策**：依 `R127` 於 Beta 期採雙語 `['da', 'en']`（非 `da`/`en` 首選自動回退 `en`），`#language` 收折進「？」彈窗頂端；正式摘除 `Beta` 前須補齊 18 語 UI。
- **法規保護**：純邏輯檔 `calc.js` 導出 `LAW_META`（`reviewDue: '2027-01-01'`），系統日期跨過 `reviewDue` 時自動顯示低調黃色警示條並維持開放試算；所有金額以整數 øre（1 DKK = 100 øre）運算，84 個月屆滿日以 `Date.UTC()` 計算免疫 DST 誤差。
- **協作流程**：使用繁體中文（台灣）記錄交接與知識；開工先讀 [webApp 工作區規範](../AGENTS.md)、`docs/HANDOFF.md` 與 `docs/KNOWLEDGE.md`，修改前依 `webapp-kit/tools/lock.mjs` 取鎖。
