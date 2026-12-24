# 第二階段：Google Forms → Google Sheets 客戶名單 CRM

新版網站直接將客戶提交資料送到 Apps Script Web App，再寫入 Google Sheets CRM、計算意向分數、標示 A/B/C 優先級並寄送通知；Google Forms 僅保留作為既有回覆匯入及舊流程相容用途。網站新版問卷採用「投資置產／自住購房」二選一，第一步另收預算；第二步收集購買時程、目的、區域、購屋進度與希望協助方式。

## 啟用前提

- Google Form ID 已設定在程式 `CONFIG.GOOGLE_FORM_ID`。
- CRM 主表已設定為使用者指定的試算表 ID：`1VTA84euv1LcA3FDDH_LcNNOyEgRcs7TxP7luAq291DI`。
- Apps Script 應建立在這份 CRM 主表的 Apps Script 專案內；程式會從 Google Form 讀取提交，再寫入 CRM 主表，不要求 Form 回覆表必須與 CRM 主表是同一份試算表。
- 在 Google Form 的「回覆」頁，點綠色 Google Sheets 圖示，建立或選擇回覆試算表。
- Apps Script 程式位於 `scripts/google-forms-crm.gs`。它必須貼入綁定回覆試算表的 Apps Script 專案，不會在 GitHub Pages 前端執行。

## 一次性設定

先將此檔的 Apps Script 程式部署為 Web App，部署網址必須填入網站的 CRM_ENDPOINT；未設定網址前，網站不應合併或發布。

1. 開啟指定的 CRM 主表 Google 試算表。
2. 點「擴充功能」→「Apps Script」。
3. 將編輯器內預設程式替換為 `scripts/google-forms-crm.gs` 的完整內容，儲存。
4. 回到試算表並重新整理，選單會出現「曼谷小靖 CRM」。
5. 選「曼谷小靖 CRM」→「初始化 CRM／安裝通知」。程式會連接已設定的 Google Form，並在這份主表建立 CRM 名單與總覽。
6. Google 首次要求授權時，使用同時具有該 Google Form 編輯權限及 CRM 主表編輯權限的帳號完成授權。
7. **不要再執行「匯入既有表單回覆」（backfillExistingResponses）。** 既有名單已全部匯入 CRM；先前回填曾逾時，重新執行沒有必要。
8. 部署 Apps Script Web App 並將 /exec URL 填入網站 CRM_ENDPOINT 後，以測試資料直接從網站送出；確認 CRM 主表新增資料、欄位正確、通知信抵達。客戶不需要開啟 Google Forms。

## CRM 欄位

- 客戶聯絡資料、服務需求、預算、預計購買時間、購屋目的、偏好區域、購屋進度、希望協助方式。
- UTM Source / Medium / Campaign / Content / Term、進站頁面、前一頁來源（網站有傳入時）。
- 意向分數、優先級、跟進狀態、負責人、下次跟進日、最後聯繫日、內部備註。
- 跟進狀態：新名單（待聯繫）、已聯繫待回覆、已預約諮詢、持續跟進、已成交、暫緩／培養、無效名單。

## 意向分級（初始規則，可依實際成交經驗調整）

- A 級：60 分以上，優先聯繫（2026-12-24 起，原本 65 分）。
- B 級：40–59 分，一般跟進。
- C 級：低於 40 分，長期培養。
- 分數參考預算、購屋目的、是否確定購買、購買時間、希望的協助方式及投資經驗。這是初始排序工具，不代表客戶真實成交機率。

## 通知與資料安全

- 新名單寄送 Email 至 `sean31sean31@gmail.com`（沿用網站公開聯絡信箱）。
- Apps Script 由 Google 帳號授權執行；不需要把 Google 密碼、API Token 或憑證放進 GitHub。
- 原始 Google Forms 回覆分頁保留不動；CRM 名單是額外工作表。
- 本版本尚未連接 LINE Messaging API。LINE 自動通知需要官方帳號 Messaging API channel 與安全保存的 channel access token，應另行設定，不能把 token 寫入公開 repo。
- 若要更改通知信箱，修改程式最上方 `CONFIG.NOTIFY_EMAIL`。

## 注意

這個程式需貼到指定 CRM 主表的 Apps Script 專案，並由同時具有 Google Form 與 CRM 主表編輯權限的帳號執行一次初始化授權。若既有「CRM 名單」欄位與新版不一致，程式會先將舊分頁改名封存，再建立新版欄位，不會直接覆蓋舊名單。正式啟用前，請先用測試資料完成端到端驗證。


## 新版問卷欄位（網站與 Google Form 必須完全一致）

### 第一步（必填）
- 你想尋找哪一種服務？：投資置產／自住購房
- 你的購屋預算是多少？：300萬泰銖以內／300–500萬泰銖／500–800萬泰銖／800–1,200萬泰銖／1,200–2,000萬泰銖／2,000萬泰銖以上／尚未確定

### 第二步（選填）
- 你預計什麼時候購買？：1 個月內／1–3 個月／3–6 個月／6–12 個月／長期規劃／尚未確定
- 你的購屋目的？：投資收租／自己居住／長期居留／退休／資產配置／其他
- 你偏好的曼谷區域？（可複選）：Asoke／Phrom Phong、Rama 9／Ratchada、Sukhumvit 其他區域、Bang Na／Udom Suk、沒有特定偏好／其他
- 目前你的購屋進度？：第一次了解泰國房地產／已看過一些建案／已有幾個心儀選項／正在比較物件／已準備好購買
- 希望我們如何協助你？：線上視訊諮詢／曼谷現場碰面／安排泰國看房行程／推薦適合的物件／出租／代租代管諮詢

### Google Form 後台同步提醒
網站使用既有表單欄位代碼作為暫時映射。由於新版將部分舊題目（量表、聯繫時段）改成不同題型與內容，Google Forms 後台必須同步重建／修改相應題目；若 Google Forms 產生新的 entry ID，請以新 ID 更新網站 `index.html` 的 `qs` 欄位設定後再正式上線。不要在未核對 entry ID 前合併部署。


## 網站直接提交（新版）
- Apps Script 新增 `doPost(e)`，接收網站送來的 URL-encoded JSON payload，呼叫既有 `saveLead_()` 寫入 CRM 並寄送 Email。
- 在 Apps Script 編輯器選「部署」→「新增部署」→「網頁應用程式」；執行身分選「我」，存取權選「任何人」，完成 Google 授權並部署。
- 複製部署後的 `/exec` 網址，替換網站 `index.html` 最上方的 `CRM_ENDPOINT='__GAS_WEB_APP_URL__'`。
- 網站使用隱藏 iframe POST 並透過 postMessage 接收成功／失敗回覆；客戶只需在網站按一次送出，不會跳到 Google Forms。
- 每次修改 Apps Script 後，需在「部署」→「管理部署」編輯既有部署並建立新版本。
- 上線前必須使用真實測試資料完成網站→Apps Script→CRM 試算表→Email 的端到端驗收。未填入實際 /exec URL 前不得合併或發布。


## 已驗證狀態（2026-12-17）
- Apps Script Web App 部署 4 版（執行身分：擁有者；存取權：所有人），/exec 網址與 index.html 的 CRM_ENDPOINT 一致。
- 修正：postMessage 同時送到 window.top（Apps Script 輸出在多層 iframe 內）；手機與 LINE 以文字寫入，保留開頭的 0；網站重複送出以 10 分鐘快取去重；預算／目的分級比對修正。
- 網站端：送出中不會再送第二次。
- 端到端測試（預覽網址）：網站送出、Apps Script 接收、iframe 回覆、CRM 寫入、欄位對應、A/B/C 分級、Email 通知、重複提交、空白選填、手機版皆已實測。測試資料跟進狀態標為「無效名單」。


## 第三階段（Phase 3）網站表單調整（2026-12-17）

- 服務需求改為三選一：投資收租／自住購屋／出租代管（Google Form 仍是「投資置產／自住購房」，評分兩種都認得）。
- 出租代管不問預算，網站送「不適用（出租代管）」；Apps Script 只對購屋需求檢查預算。姓名、手機、LINE、服務需求仍為必填。
- 出租代管的建案、格局、租客、希望開始出租時間寫在「其他需求／備註」：`[出租代管] 建案：…｜格局：…｜租客：…｜希望開始出租：…`；房屋區域寫在「偏好區域」。
- 從建案頁或建案卡片進來的名單，備註開頭為 `[感興趣建案] 建案名稱`，網站來源另記「網站入口」「感興趣建案」，「進站頁面」「前一頁來源」會是建案頁網址。
- **CRM 欄位沒有增加**（仍是 30 欄）。`ensureCrmSheet_()` 會在欄位標題不一致時把「CRM 名單」分頁改名封存，所以之後若要加欄位，必須先改這個函式。
- 新增 `scoreRentalLead_()`：出租代管名單依希望開始出租時間、是否空屋、是否填建案、是否填區域計分（初始規則，可依實際成交調整）。
- 上線順序：先把新版 `google-forms-crm.gs` 貼到 Apps Script →「部署」→「管理部署」→ 編輯既有部署 → 新版本（/exec 網址不變），再合併網站。舊版網站送出的資料新版 Apps Script 也能正常接收。
- 不要重新執行 `backfillExistingResponses()`；Google Form 觸發器不需要變動。

## 2026-12 更新：讓客戶更容易聯繫上

- 網站表單改成先選「LINE 或 WeChat」再填 ID，CRM 的「LINE / WeChat」欄位會寫成 `LINE：id` 或 `WeChat：id`。
- 手機號碼改為選填，但手機與 Email 至少要填一項；新增選填的「方便聯絡時段」，寫在「其他需求／備註」最前面（`[方便聯絡時段] 晚上、週末`），通知信也會列出。CRM 欄位順序不變。
- 客戶有填 Email 時，自動寄一封確認信（中文頁寄中文、英文頁寄英文），附 LINE @bkkhouse 加好友連結；結果記在「通知狀態」欄。要停用，把 `CONFIG.SEND_CUSTOMER_CONFIRMATION` 改成 `false`。
- 更新方式：把 `scripts/google-forms-crm.gs` 整份貼回 Apps Script，存檔後「部署 → 管理部署作業 → 編輯 → 新版本 → 部署」，網址不變。**請先更新 Apps Script，再上線網站**，否則只填 Email 不填手機的客戶會送出失敗。

## 2026-12-24 更新：購買時間改必填、A 級門檻降到 60 分

- 網站諮詢表單把「你預計什麼時候購買？」從第二步（選填）移到第一步（買房客人必填，還沒決定可以選「長期規劃／尚未確定」）。選「出租代管」的客人不會看到這一題。
- 原因：以前客人略過第二步時沒有購買時間，最高只有 48 分，永遠不會是 A 級。
- `saveLead_()` 的 A 級門檻從 65 分改為 60 分，出租代管名單也適用。已經在 CRM 的名單不會重新計分。
- CRM 欄位、送出的資料格式都沒有變，所以網站和 Apps Script 誰先更新都可以。
- 更新方式：把 `scripts/google-forms-crm.gs` 整份貼回 Apps Script，存檔後「部署 → 管理部署作業 → 編輯 → 新版本 → 部署」，網址不變。只存檔不會影響網站送來的名單，要部署新版本才算數。
- 電子書的領取表單沒有改，仍然不問購買時間。
