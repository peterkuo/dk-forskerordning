# HANDOFF — `dk-forskerordning` (`DK Expat Tax 32.84%`)

## 基本檔案狀態
- **Slug / 資料夾**：`dk-forskerordning`（`C:\projects\webApp\dk-forskerordning`）
- **顯示名稱**：`DK Expat Tax 32.84%`（中文：`丹麥外籍專家 32.84% 平稅`）
- **版本**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **地區分類**：`(A)` 類硬法規地區限定 App，`data-region="DK"`（Denmark / 丹麥）
- **語系**：Beta 期採雙語 `['da', 'en']`（非 `da`/`en` 首選回退 `en`），`#language` 收折於「？」彈窗頂端（`R127`）；`tools/directory-names.json` 已補齊 18 語系並註明適用地區。
- **發布狀態**：已完成本機獨立 Git 初始化與乾淨 `git commit`，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 `R162` + `R181` 單線解耦）。

## 驗收與評審團 2.1 紀錄
- **評審團 2.1（第 1 輪）**：87 / 100（發現 2025 Personfradrag 應為 51,600 kr.、2026 Mellemskat 應套用 44.57% skråt skatteloft、`#disclaimerShort` 需常駐右欄可見、`.field-split` 對齊與 KPI 不截字，已全數修正）。
- **評審團 2.1（第 2 輪複驗）**：**95 / 100**，**零 P0、零 P1**，底線燈號 `R105 / R110 / R099+R127 / R053 / R130` 全數 **Pass**（並於最終收尾順手補齊兩項 P2 微調：`@media print` 強制隱藏 `.law-banner[hidden]` 與 `#ordinaryRateOut` 統一為 2 位小數）。
- **雙端實測**：
  - 桌機 `1280×800`：`shRatio = 1.141`、雙欄一屏、零水平溢位（`scrollWidth = 1265`）。
  - 手機 `390×844`：`<header>` 高度 `46px`（≤ 56px）、3 語意分頁（Overview `shRatio = 1.000` / Breakdown `1.397` / 7-Year Plan `1.000`）、零水平溢位（`scrollWidth = 390`）。
- **自動化防線**：`verify.mjs`（20/20 Pass）、`stability-lint.mjs --strict`（0 error / 0 warn）、`stability-smoke.mjs`（8/8 gates Pass）。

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
2. 依 `PERSONA-QA.md` 完成假人驗貨並檢查 2027-01-01 後最新 Skattestyrelsen 門檻公告。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T20:05:52.210Z
- **GitHub 儲存庫**：https://github.com/peterkuo/dk-forskerordning（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/dk-forskerordning/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs dk-forskerordning --sync --queue` 投遞至 `webApps` 待合批收錄。
