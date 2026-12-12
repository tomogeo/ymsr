# 電動車錄音來源（ev-audio-src）

這個資料夾放遊戲引擎聲要用的真實電動車錄音原料，遊戲程式還沒有用到它們。

## ev_accel_model_s_plaid.wav

| 項目 | 內容 |
|---|---|
| 內容 | Tesla Model S Plaid 全油門起步加速 |
| 用途 | 高性能／未來感加速，給 RD28 用 |
| 原始錄音 | Freesound #761685，作者 justVova |
| 原始頁面 | https://freesound.org/people/justVova/sounds/761685/ |
| 授權 | CC0 1.0（公眾領域，不必標示作者，這裡仍記下出處） |
| 長度 | 5.15 秒（原始錄音 5.158 秒） |
| 格式 | WAV，單聲道，44.1 kHz，16 bit |
| 加速段落 | 0:00～0:05 整段都是起步加速；約 0:01.2 起聲音明顯變大 |

### 取得方式

這份不是從 Freesound 直接下載的原始檔。工作環境連不到 Freesound，所以改從另一個 GitHub 專案取得已轉檔的版本：

- 專案：https://github.com/thestrangestfleamarket-collab/thestrangest
- 檔案：`data/drive/audio/ev_accel.ogg`（commit 889c1939739b6b0254a544131765510ba94dad60）
- 該專案的 `docs/drive-credits.md` 註明此檔來自 justVova 的 Freesound #761685，授權 CC0
- 該檔已被轉成單聲道並重新壓縮成 Ogg Vorbis；這裡只把它解碼成 WAV，沒有再剪輯或調整音量

如果之後拿到 Freesound 的原始檔，可以用原始檔取代這一份。
