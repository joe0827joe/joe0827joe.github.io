# Joe Hsu｜Machine Vision & Applied Engineering

雙語個人作品集與一頁式履歷網站。

**職涯發展方向：** Toward Physical AI。以 **Machine Vision & Spatial Perception** 作為專業深化主軸，以 **Surrogate Modeling & Optimization** 作為已累積研究成果的差異化能力，並以 **AI-native SDLC** 呈現 Agent 協作、規格治理與工程驗證的方法。

這個定位區分「已具備的實作／研究證據」與「持續深化的方向」：Physical AI 是發展目標，不代表已具備完整的機器人、ROS 2、Edge AI 或 Physical AI 產品交付經歷。

## 公開內容

| 區塊 | 展示重點 |
|---|---|
| Hero | Physical AI 發展方向、機器視覺／空間感知、最佳化研究、AI-native SDLC |
| Research | 資料中心冷卻系統代理模型與多目標最佳化研究 |
| Algorithm & Engineering Projects | Anime4K 影像處理演算法實作、PackingAutoRecorder 軟體工程案例 |
| Engineering Methodology | AI-native SDLC：開發、品質保證、治理三框架 |
| Experience & Education | 工作經歷與學術背景 |

## 精選案例

- **Data-center Cooling Optimization** — DE-MRBFNN 代理模型、NSGA-III 多目標最佳化；清楚區分 CFD 模擬與場域驗證結果。
- **Anime4K-inspired Image Enhancement** — C# / .NET 9 實作；包含亮度與 Sobel 梯度遮罩、方向性混合、線性空間混色、邊緣保護、Unsharp Mask 與 LockBits 像素處理。原始碼：[Anime4K_C_Sharp](https://github.com/joe0827joe/Anime4K_C_Sharp)。
- **PackingAutoRecorder** — 以 **Python + C++ / DirectShow** 建構的 Windows 條碼觸發錄影系統：Python 負責應用與流程整合，C++ / DirectShow 負責攝影機影像擷取；持續開發攝影機生命週期、安裝更新、CI/CD、實機驗收及 Telemetry。專案細節不公開，首頁僅呈現經確認可公開的高層次資訊。

電腦視覺與空間感知是持續深化方向；不將尚未完成的研究或未驗證的能力包裝成成果。未完成的假設性題目不列為已完成作品；私人內部系統不公開程式碼、商業流程或未核准細節。

## AI-native Software Engineering

以 PackingAutoRecorder 為實踐平台的三框架，是個人專案整理方法，不是業界統一標準，也不代表已達企業級治理成熟度。

| Framework | 方法 | 目前狀態（依專案紀錄） |
|---|---|---|
| Development | SDD、Issue-driven Development、Agentic Coding、Git、Architecture Constraints、Design Patterns | 規格、任務、Agent 協作已建立；架構約束及維護性持續深化 |
| Quality Assurance | Automated / Regression Testing、CI、Build Pipeline、CD、HCU、Acceptance、Auto Update、Telemetry | 測試、CI、建置與私人版本交付已驗證；實機驗收、更新與營運回饋閉環尚待完整驗證 |
| Governance | Signing、Policy Gate、Human Approval、Least Privilege、Data Governance、Supply Chain Security、Audit Trail | 簽章與發布政策已有驗證；企業級權限、資料保護、資安掃描、稽核及責任歸屬仍待深化 |

發展順序：先建立安全的既有軟體轉換路徑，再於已建立的安全邊界內提升 Agent 開發效率。後續評估 DLP、SAST/DAST、Dependency Scanning、Rollback、Canary Release、工程成本效益與人員接手維護能力。這些是待深化項目，不列為已完成成果。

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
