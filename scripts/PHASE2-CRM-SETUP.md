# 第二階段：Google Forms → Google Sheets 客戶名單 CRM

這個版本保留既有 Google Form。客戶完成 Google Forms 提交後，Google Sheets 會自動建立 CRM 名單、計算意向分數、標示 A/B/C 優先級，並寄送新名單通知。

## 啟用前提

- 使用目前網站正在使用的 Google Form。
- 在 Google Form 的「回覆」頁，點綠色 Google Sheets 圖示，建立或選擇回覆試算表。
- Apps Script 程式位於 `scripts/google-forms-crm.gs`。它必須貼入綁定回覆試算表的 Apps Script 專案，不會在 GitHub Pages 前端執行。

## 一次性設定

1. 開啟 Google Form →「回覆」→ 點綠色試算表圖示 → 建立回覆試算表。
2. 在試算表切換到原始表單回覆分頁。
3. 點「擴充功能」→「Apps Script」。
4. 將編輯器內預設程式替換為 `scripts/google-forms-crm.gs` 的完整內容，儲存。
5. 回到試算表並重新整理，選單會出現「曼谷小靖 CRM」。
6. 保持原始回覆分頁為目前分頁，選「曼谷小靖 CRM」→「初始化 CRM／安裝通知」。
7. Google 首次要求授權時，使用表單／試算表擁有者帳號完成授權。
8. 再選「匯入既有表單回覆」，把既有回覆匯入 CRM。此功能可重複執行，會略過已匯入資料，不會為舊名單寄通知。
9. 用測試資料提交網站表單，並在 Google Forms 完成最後的「提交」；確認原始回覆分頁新增資料、CRM 名單新增資料、通知信抵達。

## CRM 欄位

- 客戶聯絡資料、預算、購屋目的、了解程度、置產興趣、預計購買時間、協助方式、方便聯繫時段。
- UTM Source / Medium / Campaign / Content / Term、進站頁面、前一頁來源（網站有傳入時）。
- 意向分數、優先級、跟進狀態、負責人、下次跟進日、最後聯繫日、內部備註。
- 跟進狀態：新名單（待聯繫）、已聯繫待回覆、已預約諮詢、持續跟進、已成交、暫緩／培養、無效名單。

## 意向分級（初始規則，可依實際成交經驗調整）

- A 級：65 分以上，優先聯繫。
- B 級：40–64 分，一般跟進。
- C 級：低於 40 分，長期培養。
- 分數參考預算、購屋目的、是否確定購買、購買時間、希望的協助方式及投資經驗。這是初始排序工具，不代表客戶真實成交機率。

## 通知與資料安全

- 新名單寄送 Email 至 `sean31sean31@gmail.com`（沿用網站公開聯絡信箱）。
- Apps Script 由 Google 帳號授權執行；不需要把 Google 密碼、API Token 或憑證放進 GitHub。
- 原始 Google Forms 回覆分頁保留不動；CRM 名單是額外工作表。
- 本版本尚未連接 LINE Messaging API。LINE 自動通知需要官方帳號 Messaging API channel 與安全保存的 channel access token，應另行設定，不能把 token 寫入公開 repo。
- 若要更改通知信箱，修改程式最上方 `CONFIG.NOTIFY_EMAIL`。

## 注意

這個程式需貼到與 Google Forms 回覆試算表綁定的 Apps Script 專案，並由擁有者執行一次初始化授權。正式啟用前，請先用測試資料完成端到端驗證。
