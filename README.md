# Joe Hsu｜Applied AI & Computer Vision

雙語個人作品集與一頁式履歷網站。

**定位：** 以電腦視覺與影像處理為主要深化方向，結合數學建模／最佳化及軟體工程實作。Agentic Coding 是提升開發效率的方法，不是個人職稱或唯一專業。

## 公開內容

| 區塊 | 展示重點 |
|---|---|
| Hero | Applied AI、Computer Vision、Optimization 的交集與工程背景 |
| Research | 資料中心冷卻系統代理模型與多目標最佳化研究 |
| Algorithm & Engineering Projects | Anime4K 影像處理演算法實作、PackingAutoRecorder 軟體工程案例 |
| Engineering Methodology | 規格先行、Agentic Coding、測試與交付驗證 |
| Experience & Education | 工作經歷與學術背景 |

## 精選案例

- **Data-center Cooling Optimization** — DE-MRBFNN 代理模型、NSGA-III 多目標最佳化；分別呈現 CFD 模擬與場域驗證結果。
- **Anime4K-inspired Image Enhancement** — C# / .NET 9 實作；包含亮度與 Sobel 梯度遮罩、方向性混合、線性空間混色、邊緣保護、Unsharp Mask 與 LockBits 像素處理。原始碼：[Anime4K_C_Sharp](https://github.com/joe0827joe/Anime4K_C_Sharp)。
- **PackingAutoRecorder** — 持續開發中的 Windows 桌面錄影系統，展示攝影機生命週期、安裝更新、CI/CD、實機驗收及 Telemetry 等工程工作。專案細節不公開，首頁僅呈現經確認可公開的高層次資訊。

未完成的假設性題目不列為已完成作品；私人內部系統不公開程式碼、商業流程或未核准細節。電腦視覺演算法研究目前列為持續深化方向，不將尚未完成的研究包裝成成果。

## 技術與建置

- 靜態 HTML5 / CSS3 / JavaScript，無前端框架。
- Playwright：桌機／手機、中英文切換、導覽、版面溢位及頁面行為測試。
- `data/resume.json` 為一頁式履歷的單一資料來源。
- GitHub Actions：PR 驗證履歷 HTML／PDF 產生與瀏覽器 E2E；合併至 main 後部署 GitHub Pages。

### 本機指令

```bash
npm ci
npx playwright install chromium
npm run verify
```

履歷建置會產生 `resume.html`、中文 PDF 與英文 PDF，並檢查 PDF 必須正好一頁。

## 維護原則

1. 修改履歷時以 `data/resume.json` 為來源，再由 `scripts/build-resume.mjs` 產生履歷 HTML 與 PDF。
2. 首頁與履歷需維持中英文一致；工作職稱、期間及成果不得超出可驗證事實。
3. 研究數據要清楚區分模擬與場域驗證，不把不同條件的數字混為一談。
4. 未完成研究、假設性專案及私人系統不得描述為已完成或公開可用。
5. Agent 產生的程式碼不等於通過驗證；PR 必須通過建置與 E2E。
6. 保留響應式設計、鍵盤可操作性、無 JavaScript 基本可讀性及 `prefers-reduced-motion` 支援。

## 網址

- Portfolio: https://joe0827joe.github.io/
- Resume: https://joe0827joe.github.io/resume.html
- GitHub: https://github.com/joe0827joe
- Contact: joe0827joe@yahoo.com.tw
