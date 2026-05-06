# 極速 MP4 ➜ MP3 轉換器 (MP4 to MP3 Converter)

這是一個現代化、基於瀏覽器的影音轉換工具，採用 **Vite + React** 開發，並利用 **ffmpeg.wasm** 技術實現純客戶端轉換。

## ✨ 特色功能

- **🚀 極速轉換**: 直接在本地瀏覽器處理，省去上傳與下載的等待時間。
- **🔒 100% 隱私**: 檔案不會離開您的電腦，轉換過程完全在本地端完成。
- **🎨 現代化設計**: 玻璃擬態 (Glassmorphism) 介面、深色模式與流暢動畫。
- **🎧 高品質輸出**: 預設 192kbps MP3 採樣率，保留音訊最佳細節。
- **📦 零安裝**: 無需安裝 FFmpeg 或任何外掛程式，點開即用。

## 🛠️ 技術棧

- **前端框架**: [React](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/)
- **建置工具**: [Vite](https://vitejs.dev/)
- **轉換引擎**: [ffmpeg.wasm](https://ffmpegwasm.netlify.app/)
- **動畫庫**: [Framer Motion](https://www.framer.com/motion/)
- **圖標**: [Lucide React](https://lucide.dev/)

## 🚀 快速開始

### 本地開發

1. 安裝依賴:
   ```bash
   npm install
   ```

2. 啟動開發伺服器:
   ```bash
   npm run dev
   ```

### 部署注意

由於 `ffmpeg.wasm` 依賴 `SharedArrayBuffer`，部署時必須在 HTTP Header 中加入以下設定：
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Opener-Policy: same-origin`

## 📝 授權

MIT License
