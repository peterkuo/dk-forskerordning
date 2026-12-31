# HANDOFF — `dk-forskerordning` (`DK Expat Tax 32.84%`)

## 基本檔案狀態
- **Slug / 資料夾**：`dk-forskerordning`（`C:\projects\webApp\dk-forskerordning`）
- **顯示名稱**：`DK Expat Tax 32.84%`（中文：`丹麥外籍專家 32.84% 平稅`）
- **版本**：`v002 · Beta`（`version.js`: `const RELEASE = 'v002';`）
- **地區分類**：`(A)` 類硬法規地區限定 App，`data-region="DK"`（Denmark / 丹麥）
- **語系**：Beta 期採雙語 `['da', 'en']`（非 `da`/`en` 首選回退 `en`），`#language` 收折於「？」彈窗頂端（`R127`）；`tools/directory-names.json` 已補齊 18 語系並註明適用地區。
- **架構**：已完成 A 軌 `calculator-kit`（`engineVersion 1.1.0` / `uiVersion 1.2.0` / `compilerVersion 1.1.0`）同位取代；`calc.js` 轉為委派 `calc-kit.js` + `calc-descriptor.js` 之單一真相來源轉接層。

## v002 `calculator-kit` 同位取代與 Parity Matrix
- **完整承接未提交 `v002` 本機候選修正**：保留 `DK-FORSKERORDNING-P2-001`（未達門檻時於標題／七年總差／明細／比較條／分享文字加上 `Hypothetical · ` / `Hypotetisk · `）。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：2025（`78,000 kr./mo`）／2026（`65,400 kr./mo`）年度切換、32.84% 平稅（8% AM + 27% A-skat）、一般累進稅（Personfradrag、Beskæftigelsesfradrag、Bundskat、2025 Topskat、2026 Mellemskat／Topskat／Toptopskat、44.57% & 52.07% skråt skatteloft、Kommuneskat、Kirkeskat）、PhD 豁免、1 kr. 門檻差額、損益平衡月薪二分搜尋（委派 `kitEngine.evaluate` 並快取）、1–7 年累積對比條、`Date.UTC()` 84 個月屆滿日（含閨年夾緊）、`R127` 雙語、`R130` `LAW_META.reviewDue='2027-01-01'`、`R053` `#fragment` 分享（`privacy.share="allowlist"`）、`v002` `DK-FORSKERORDNING-P2-001`、`offline.html` / `sw.js` / `preview.mjs` 離線單檔與快取。
  - `improved`：儲存層升級為 `CalculatorKit.createRevisionSafeStorage`（保留原鍵 `dk-forskerordning.state` 唯讀解析與無損雙向鏡像回寫至 `.v2`、損毀／未來 `schemaVersion` 保護不覆寫）；`@media print` 補齊通用 `[hidden] { display: none !important; }`（R202）。
  - `corrected`：三方對拍抓出舊版 `Math.round(annualSavingsOre / 12)` 對負半整數（`(-annualSavingsOre) % 12 === 6`，共 50 組）朝 `+∞` 捨入的不對稱缺陷；新版 `divRoundBigInt(..., 'HALF_UP')` 與 `fMonthlyNetOre - oMonthlyNetOre` 精確一致（例如 2025 / 25,000 kr. / 23.5% kommune：`annualSavingsOre = -350706`、`monthlySavingsOre = -29226`），已登錄永久回歸案例 `DK-BUGFIX-2025-NEG-HALF-UP-25K`。
- **法規覆核日註記**：`docs/LAW-SPEC.md` 載明 `reviewDue: 2027-01-15`，但原碼與 `verify.mjs` 既有測試為 `reviewDue: '2027-01-01'`；依同位取代 SOP 第 5 步**未因換代自動順延覆核日**，維持 `'2027-01-01'`。

## 驗收與評審團 2.1 紀錄
- **R0 法規驗證**：`check-law-spec.mjs dk-forskerordning --require-r0-verified` → **OK** (`R0-VERIFIED`, 2 official URLs, 5 spot checks, 2 log rows)。
- **三方對拍（舊引擎 × 新引擎 × 獨立 Oracle）**：**5,003 組**、`matched: 4,952`、`oracleVerifiedCount: 16`、`legacyBugsFixed: 1`、`documentedHalfUpFixes: 50`、`regressions: 0`、`bothWrong: 0`、`nonRoundingDiffs: 0`、`invariantFailures: 0`（25,015/25,015 不變量通過）、變形性質全過、雙向回退與損毀／未來版本保護通過、8/8 突變全數攔截。
- **硬防線**：
  - `node --test tools/verify.mjs`：**21 / 21 Pass**
  - `node tools/verify-calc-app.mjs dk-forskerordning --require-law-spec --smoke`：**OK**（16 Oracles、8 R230 checks、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
- **雙端截圖自評（評審團 2.1，隔離 Chromium）**：**94 / 100**（0 P0 / 0 P1，含 `R203` 最短路徑；桌機 `1280×800` `shRatio = 1.141`、header `46px`、零溢位；手機 `390×844` Overview `shRatio = 1.000`、header `46px`、零溢位；`65,399` / `45,000` 未達門檻態在桌機及手機 `7-Year Plan` / `Breakdown` 皆清晰顯示 `Hypothetical ·`）。
- **歷次紀錄**：v001 評審團 2.1 第 2 輪 95/100（第 1 輪 87/100）。

## 公開清單 18 語系一句話自然簡介草稿（R040）

| 語系 | 公開名稱 (`tools/directory-names.json`) | 一句話簡介草稿 |
| --- | --- | --- |
| `en` | DK Expat Tax 32.84% (Denmark) | Compare Denmark's 32.84% flat expat tax (§ 48 E–F) against ordinary progressive tax over 1–7 years. |
| `zh-TW` | 丹麥外籍專家 32.84% 平稅（丹麥） | 試算並比較丹麥 32.84% 外籍專家平稅（§ 48 E–F）與一般累進所得稅 1 至 7 年淨領差異。 |
| `zh-CN` | 丹麦外籍专家 32.84% 平税（丹麦） | 试算并比较丹麦 32.84% 外籍专家平税（§ 48 E–F）与一般累进所得税 1 至 7 年净领差异。 |
| `ja` | デンマーク研究者税制 32.84%（デンマーク） | デンマークの外国人研究者向け一律32.84%税制（§ 48 E–F）と通常累進課税の1〜7年手取りを比較します。 |
| `ko` | 덴마크 외국인 32.84% 단일세（덴마크） | 덴마크 외국인 전문가 32.84% 단일세(§ 48 E–F)와 일반 누진소득세의 1~7년 실수령액을 비교합니다. |
| `es` | Impuesto Expat DK 32,84% (Dinamarca) | Compara el impuesto fijo del 32,84% para expatriados en Dinamarca (§ 48 E–F) frente al IRPF progresivo en 1–7 años. |
| `pt` | Imposto Expat DK 32,84% (Dinamarca) | Compare a alíquota fixa de 32,84% para expatriados na Dinamarca (§ 48 E–F) com o imposto progressivo em 1–7 anos. |
| `fr` | Impôt Expat DK 32,84 % (Danemark) | Comparez l'impôt forfaitaire de 32,84 % au Danemark (§ 48 E–F) à l'impôt progressif ordinaire sur 1 à 7 ans. |
| `de` | DK Expat-Steuer 32,84 % (Dänemark) | Vergleichen Sie Dänemarks pauschale 32,84 %-Expat-Steuer (§ 48 E–F) mit der regulären Einkommensteuer über 1–7 Jahre. |
| `it` | Tassa Expat DK 32,84% (Danimarca) | Confronta l'aliquota fissa del 32,84% per espatriati in Danimarca (§ 48 E–F) con l'imposta progressiva su 1–7 anni. |
| `ru` | Налог экспатов Дании 32,84% (Дания) | Сравните фиксированный налог 32,84% в Дании (§ 48 E–F) с обычным прогрессивным налогом за 1–7 лет. |
| `tr` | Danimarka Uzman Vergisi %32,84 (Danimarka) | Danimarka'daki %32,84 sabit uzman vergisini (§ 48 E–F) 1–7 yıllık olağan artan oranlı gelir vergisiyle karşılaştırın. |
| `ar` | ضريبة المغتربين الدنمارك 32.84% (الدنمارك) | قارن الضريبة الثابتة 32.84% للمغتربين في الدنمارك (§ 48 E–F) مع الضريبة التصاعدية العادية لمدة 1–7 سنوات. |
| `hi` | डेनमार्क प्रवासी कर 32.84% (डेनमार्क) | डेनमार्क के 32.84% फ्लैट प्रवासी कर (§ 48 E–F) की तुलना 1–7 वर्षों के सामान्य प्रगतिशील कर से करें। |
| `bn` | ডেনমার্ক প্রবাসী কর ৩২.৮৪% (ডেনমার্ক) | ডেনমার্কের ৩২.৮৪% ফ্ল্যাট প্রবাসী কর (§ 48 E–F)-এর সাথে ১–৭ বছরের সাধারণ প্রগতিশীল করের তুলনা করুন। |
| `id` | Pajak Ekspat DK 32,84% (Denmark) | Bandingkan pajak tetap ekspatriat 32,84% di Denmark (§ 48 E–F) dengan pajak progresif biasa selama 1–7 tahun. |
| `vi` | Thuế Chuyên gia Đan Mạch 32,84% (Đan Mạch) | So sánh thuế suất cố định 32,84% tại Đan Mạch (§ 48 E–F) với thuế thu nhập lũy tiến thông thường trong 1–7 năm. |
| `th` | ภาษีผู้เชี่ยวชาญเดนมาร์ก 32.84% (เดนมาร์ก) | เปรียบเทียบภาษีอัตราคงที่ 32.84% ของเดนมาร์ก (§ 48 E–F) กับภาษีเงินได้อัตราก้าวหน้าปกติในระยะ 1–7 ปี |

## 後續轉正待辦（摘除 `Beta` 前）
1. 依 `languages.md` 補齊 `locales.js` 全 18 語系 UI 翻譯（含阿拉伯文 RTL 實測）。
2. 依 `PERSONA-QA.md` 完成假人驗貨並檢查 2027-01-01 後最新 Skattestyrelsen 門檻公告（更新 2027 `ruleSet` 與 `reviewDue`）。

## GitHub 發布紀錄
- **v001**：2026-12-27T20:05:52.210Z，https://github.com/peterkuo/dk-forskerordning（Pages：`https://peterkuo.github.io/dk-forskerordning/`）。
- **v002（A 軌 `calculator-kit` 同位取代 + `DK-FORSKERORDNING-P2-001`）**：已完成本機全套驗收、提交、推送與 `directory-queue` 投遞。
