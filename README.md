# Solving 99 Problems｜AI 解題實錄

獨立的靜態網站專案。99 題 L2 已全部同步新版 Markdown，使用同一套共用版型、分類配色與動態目錄；原有八題保留工程深讀入口。L1 以 17 類問題版圖與右側閱讀預覽探索新版 99 題，直接連結 L2；手機可切換分類並展開版圖。題庫 JSON 由既有資料於建置時產生，沒有另一套研究資料來源。Hero 以領域色塊中的完整標題為主，識別碼縮小。

## 開發與建置

全部 99 題 L2 已使用 `website layer 2` 的現行文件，既有網址保留。L2 的探索狀態直接取自原文，不轉換成簡化的完成標籤；L1 暫不呈現未經確認的成熟度分類。分類配色集中於 `src/_data/l2Categories.json`，依正式 Register 的 ID、領域及 Category Code 建立明確對應；原 Markdown 的細分類仍保留顯示。單題更新可使用 `npm run sync:l2 -- --source "D:/solving-99/website layer 2" --id AIM01`，只替換該題並保留其他案例的來源校驗碼。選擇性本機自動同步可在忽略追蹤的 `l2-sync-ids.local` 填入 ID（逗號或換行分隔）；沒有指定 ID 時仍同步全部已登錄案例。原始研究參考文件尚未公開時保留原連結文字，不產生無效網站連結。Metadata 支援粗體與一般清單格式，標題後的原始引言副標另行保留；獨立 `$$` 公式沿用既有 KaTeX 做靜態排版，保留原始 TeX 與 MathML。

使用 Node.js 20.19+、npm、Eleventy 3、Nunjucks、Markdown、原生 JavaScript 與 CSS。`markdown-it` 為 Eleventy 已使用的解析器，登錄為直接依賴以處理內容與目錄；沒有新增前端框架。

```sh
npm ci
npm run dev
npm test
npm run build
```

開啟開發伺服器印出的網址，通常為 `http://localhost:8080`。正式靜態輸出為 `_site/`。案例網址使用原始 ID 小寫，例如 `/problems/cs07/`、`/problems/p02/`、`/problems/ver02/`。

## 檔案結構

```text
src/pages/index.njk                 問題版圖首頁
src/styles/atlas.css               首頁視覺樣式
public/assets/atlas.js              版圖動態、分類選取與閱讀預覽
src/atlas-data.njk                  由正式題庫產生首頁 JSON
src/pages/about.njk                 關於專案：兩個探索方向與驗證方式
src/pages/case.njk                  99 個案例共用的 L2 版型
src/_lib/l2.js                      Markdown 解析、章節與目錄產生
src/_data/l2Registry.json           明確 ID／檔名對應及啟用範圍
src/_data/l2Cases.js                原文件欄位與網站顯示欄位分開整合
src/_data/l2Provenance.json         L2 原檔匯入校驗碼
src/content/l2/                     原始 L2 Markdown 的逐位元組副本
src/_data/problems.json             99 題原始定義與分類快照
src/_data/researchMetadata.json     首頁已核實的技術／工具及既有導讀
src/_data/research.js               歷史題庫與既有 L3 相容資料
src/_data/problemCatalogue.js       首頁使用的新版 L1 題庫資料
src/_data/problemSummaries.json     對應 L2 問題情境的一句導讀
src/_lib/problem-catalogue.js       L2／分類／實績證據的資料對應
src/content/articles/              八篇 revised Articles 原始副本，保留首頁標題
src/_includes/                     共用版型與首頁元件
src/styles/                        全域及 L2 響應式樣式
public/assets/                     問題庫與 TOC 原生互動
scripts/sync-l2.mjs                 只讀研究來源，更新網站 L2 副本
scripts/import_research.py          既有題庫與 Article 選擇性匯入
tests/                            內容完整性、ID、目錄、來源、搜尋與分頁驗證
```

## L2 內容更新

L2 直接使用已確認的 Markdown，不維護第二套摘要或結果表。原始段落、標題、表格、Key Takeaways、核心收穫及限制依文件順序呈現。HTML 標題層級只作語意整理，文字不改寫。章節、色帶與目錄由 Markdown 自動產生，不限制文章高度、章節數或流程步驟數。

研究專案保持獨立，原檔不修改。更新研究來源後，一次同步即可，不需重新排版：

```sh
npm run sync:l2 -- --source "<L2 Markdown directory>"
npm run build
```

目前本機已用忽略版本控制的 `l2-source.local` 指定研究專案的 L2 資料夾；也可設定 `L2_SOURCE_DIR` 覆蓋此來源。Eleventy 會監看該資料夾，在建置前同步已登錄的 99 份 L2 原檔；僅寫入網站副本。沒有設定本機來源時，開發與 GitHub 建置皆只使用本專案副本，不依賴任何外部本機路徑。直接更新 `src/content/l2/` 也會觸發重新建置；若從研究來源更新，請使用同步命令以一併更新原檔校驗碼。

`l2Registry.json` 明確指定案例 ID 與 Markdown 檔案（例如 `VER02 → VER02_L2.md`），不由檔名猜 ID。99 個案例均為 enabled。L2 的標題、原文件分類、探索狀態與案例類型直接取自文件；人工驗收獨立顯示，不將頁面已發布或探索完成當作人工驗收通過。首頁短摘要集中於 `researchMetadata.json`，不截取 L2 前 N 字，也不在執行時生成內容。

Anchor 採穩定的章節編號或語意名稱，例如 `business-01`、`business-takeaways`、`technical-methods`、`technical-tools`、`technical-workflow`、`technical-takeaways`。H4 插入不改變主要 Anchor；同名標題會產生唯一 ID。TOC 僅列主要章節與 H3，H4 仍有可直接連結的 Anchor。

桌面為正文加單一 Sticky TOC，標示目前閱讀位置；手機為單欄及可收合目錄。關閉 JavaScript 時，全文、表格、章節連結與原生目錄仍可閱讀，位置高亮需要 JavaScript。表格會換行，必要時可在表格區域內水平捲動。首頁列表點擊直接前往 L2，不在 L1 展開方法、證據或研究限制。

## L3 本機預覽與內容更新

八個案例均已啟用工程深讀，例如 `/problems/cs07/engineering/`、`/problems/p02/engineering/`；各 L2 頁尾提供往返入口。`src/_data/l3Registry.json` 明確對應 ID 與檔案；`src/content/l3/` 保留原始 Markdown 副本及匯入校驗碼。章節、表格與目錄依原文產生，不重新摘要研究內容。公開介面使用中文章節／段落標籤與中文主標，移除內部 L3／L4 編號；這些顯示轉換集中於 `src/_lib/l3.js`，不修改 Markdown、研究數字或驗收結論。

```sh
npm run sync:l3 -- --source "<L3 Markdown directory>"
npm run dev
```

可用不進版本控制的 `l3-source.local` 或 `L3_SOURCE_DIR` 指定本機來源，開發時自動同步。沒有本機設定時，建置使用專案內副本。Mermaid 使用本機提供的 `@mermaid-js/tiny` 渲染 SVG，支援放大；載入失敗或停用 JavaScript 時仍保留原始碼。尚未公開的研究相對路徑不產生 L4 連結。啟用 JavaScript 時目錄只展開目前章節的小節；停用時全部目錄仍可使用。P02 的原始 TeX 公式由 KaTeX 在建置時轉成 HTML／MathML，字型與樣式由網站本身提供，不呼叫外部服務。八個案例共用同一版型，支援不同章節數、表格與程式碼。

## AI 管理 AI 框架頁

`/ai-managing-ai/` 使用 `src/content/framework/ai-managing-ai.md` 的完整內容。更新該 Markdown 即會重新產生章節、表格、階段／主題及目錄；不在元件內另外維護一套框架文案。四個面向以響應式 2×2 區塊呈現，五種角色另有非線性的關係示意；頁面不放案例。

全站頁首共用 `src/_includes/components/site-header.njk`；「AI 管理 AI」連到框架頁，首頁原有精選案例區塊保留。桌面使用單一 Sticky 目錄，手機目錄可收合，選單開啟期間保留原閱讀章節。

## L1 問題探索入口

`problemCatalogue` 已對應現行 99 題及 17 個分類，標題、完整概覽、原始探索狀態、案例類型與人工驗收來自共用 L2 解析器；分類名稱及配色取自正式 Register 快照 `l2Categories.json`，沒有重新保存一份標題或狀態。`detailUrl` 對應全部 99 個 L2，原有八題另有 `engineeringUrl`。不建立「有 L2 即完成」的布林欄位；狀態選項暫保留原始文字，尚未制定縮短顯示或狀態分組規則。

實績篩選僅使用 `researchMetadata.json` 已具證據引用的技術與工具。尚未核對的 91 題以 `actualUse.state: not-reviewed` 區別，不表示沒有使用工具，也不自動從 Markdown 擷取候選方案加入實績。缺少獨立短摘要時 `preview` 為空；完整案例概覽仍保留。

`npm run audit:l1` 會列出分類數量、舊新 ID 差異、分類變更、原始狀態及尚待核對的實績資料。舊清單有 21 個 ID 退出，新清單有 21 個 ID 加入；不能依順序或相同數字後綴配對。首頁已使用 `problemCatalogue`；`research.js`／`problems.json` 保留作歷史資料及既有 L3 相容用途，不再決定首頁的題目、分類或統計。原始 revised Articles 與 L2／L3 Markdown 均不修改。

首頁使用固定分類版圖與右側導讀，提供 Solving Problems、Governing AI、Implementing AI 三種模式。可收合的「找問題」索引直接由同一份題庫產生 99 個連結，搜尋 ID、標題、摘要與分類；沒有 JavaScript 或版圖資料載入失敗時仍可瀏覽原生連結。來源文案與正式狀態保持原樣，不在執行時生成摘要。

L1 不顯示技術／工具細節、未經定義的成熟度或舊的 8／91 完成統計。Updates、Capabilities 與 Evidence Explorer 尚未建立。既有 8 個 L3 入口保留；其餘案例的 `engineeringUrl` 為空，日後依 registry 啟用，不產生空按鈕或無效連結。

## GitHub Pages

原始碼儲存庫：[vcstseng/solving-99-problems](https://github.com/vcstseng/solving-99-problems)。已發布首頁網址：https://vcstseng.github.io/solving-99-problems/ 。推送至 `main` 後，`.github/workflows/pages.yml` 執行安裝、測試、建置與部署。既有 GitHub Actions 部署流程維持不變。

```sh
npm run build -- --pathprefix=/solving-99-problems/
```

HTML Base plugin 調整資源與內部頁面 URL；頁內目錄使用 hash。`node_modules/`、`_site/`、環境檔、常見金鑰與本機設定已排除版本控制。

## 分類治理導讀

首頁的 Solving Problems／Governing AI 切換保留分類選取，目前 17 個正式分類都有治理摘要，不建立治理詳細頁或空連結。摘要副本位於 `src/content/governance/`，由同一題庫 JSON 帶入右側 Panel。設定忽略追蹤的 `governance-source.local` 或 `GOVERNANCE_SOURCE_DIR` 後，建置會從指定來源同步已登錄的 Markdown；可攜式建置使用專案內副本，不依賴本機路徑。來源的「編輯依據」只供追溯，不作為網站文案。

[企業 AI 治理摘要框架 v0.1](docs/governance-summary-framework-v0.1.md) 定義共用四面向、使用格式、證據追溯與六案文件對照。目前為待審候選框架，不代表跨企業驗證通過，也不取代既有 AI 元治理框架或研究治理規則；本輪僅新增儲存庫文件，網站介面維持原樣。

## Implementing AI 分類導讀

第三個探索模式沿用版圖與右側 Panel，17 個正式分類皆有導讀，各自包含需求與價值、工作流程、方案架構、實作與交付、營運驗證，以及實作現況與既有 L2 入口。內容是依現有研究與治理要求整理的導入方向，不代表 17 個已部署方案。Markdown 保留各分類全部 L2 來源、代表性流程與限制的定位；編輯依據不進入公開 Panel，不改寫研究或驗收狀態。

內容副本位於 `src/content/implementation/`；可用忽略追蹤的 `implementation-source.local` 或 `IMPLEMENTATION_SOURCE_DIR` 指定本機編輯資料夾，建置前只同步明確登錄的檔案。README 與模板不匯入。沒有本機設定時建置使用專案副本，不依賴絕對路徑。`?topic=CS&view=implementation` 可直接開啟；延伸閱讀前往原 L2，不建立新的實作內頁。模式及分類會隨返回列表恢復，未提供的新分類保留空狀態。

## 導覽與閱讀檢查

全站共用頁首及 `site-header.css`。L2 的返回入口明確指定分類；由 L1 進入時，以受限的站內 `returnTo` 延續探索模式、索引查詢與位置，並傳遞至工程深讀。手機可展開原始案例資訊，人工驗收待完成仍明示；正文段落限制行長，表格保留獨立寬度與捲動提示。

分類麵包屑固定指向文章所屬分類；有不同來源脈絡時，頁尾明示「返回剛才的探索」。搜尋網址自動展開索引，索引提供固定搜尋工具及底部回程。900px 以下使用分類選單與可展開版圖，正文旁可直接切換閱讀方向；動態暫停偏好保存在本機，版圖離開畫面時停止動畫。

`node scripts/audit-navigation.mjs` 檢查靜態索引、99 題返回分類與頁首；`node scripts/audit-reading-ui.mjs` 檢查全文、章節與目錄完整性。

治理與實作導讀的 `延伸閱讀` 由各自 Markdown 明確指定，格式為 `[Problem ID｜目前 L2 標題](/problems/id/)`；第一個連結同時作為開頭的「閱讀完整案例」入口。建置會檢查案例存在、所屬分類、重複連結與目前標題，不以工程深讀是否存在決定選題。L2 改名時需同步更新相關導讀的連結文字；導讀遇到未知或重複的二級章節會停止建置，避免內容被靜默略過。`編輯依據` 仍保留於來源而不公開。

導讀可選填 `## 章節導引`，以 `[Problem ID｜原章節標題（不含編號）](/problems/id/#anchor)` 提供相關章節入口；完整案例連結仍進入案例開頭。章節必須屬於同篇導讀明確列出的延伸閱讀，建置會核對實際 L2 Anchor 與標題。先在客服、企業 AI 管理與財務導讀提供 CS07、AIM04、F08 的六個已核對入口，其他主題不自動推測。
