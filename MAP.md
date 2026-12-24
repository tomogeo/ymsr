# 程式地圖（給接手的 Claude 看）

> 新對話：`git clone` 這個 repo → `bash tools/setup.sh` → 讀這份 → 只開要改的那個檔。
> **不要讀整個 index.html，也不要對 index.html／assets 做 grep**（貼圖、錄音各擠在一行，一次會倒出幾十萬字）。

## 改程式的流程
1. 只改 `src/`（不要直接改根目錄的 `index.html`，它是打包出來的成品）
2. `python3 build.py` → 產生 `index.html`，印出 bytes＋sha256
3. 測試（見下方工具），只跑受影響的賽道和 1 台車
4. 發布：先發到試作 artifact，老師手機確認後，再發正式版 artifact 並推 GitHub（兩邊都要）
   - 發 artifact 用 `publish_files`（files=[{as:"index.html", path:"/home/claude/ymsr/index.html"}]），內容不經過對話；**不要用 publish_version 貼整份 HTML**
   - 推 GitHub：先 add_repo（tomogeo/ymsr, access push），`git -c push.negotiate=true push`

## 檔案結構
| 檔案 | 內容 |
|---|---|
| `src/index.html` | 外殼：head、`<style>` 引入、全部 HTML 版面（選單、HUD、連線畫面）、script 順序。`<!--@include 路徑-->` 由 build.py 換成檔案內容 |
| `src/style.css` | 全部 CSS（日系山道夜色風、手機橫向矮畫面 media query） |
| `src/vendor/three-examples.js` | three r128 範例（EffectComposer、Bloom、FXAA、Sky、CSM），**不要改** |
| `assets/textures.js` | `V10TEX`＝路面／岩壁等 WebP 貼圖 base64（一行 40 萬字），**不要讀** |
| `assets/route-yd.js` | `YD`＝仰德大道路線資料（一行 1.1 萬字），由 01-track.js 引入 |
| `assets/route-bl.js` | `BL`＝巴拉卡公路路線資料（K 曲率、E10 高度、M 地標里程、HP 髮夾彎區間），由 `tools/route-bl/export.py` 產生（參數在 `par.py`，俯視圖 `plan.py`），01-track.js 引入 |
| `assets/route-yt.js` | `YT`＝陽投公路路線資料（格式同 route-bl.js），由 `tools/route-yt/export.py` 讀 `yt_route.npz` 產生（`yt.py` 產生 K／E／M／HP，`plan_yt.py` 畫俯視圖）。路線資料可整份替換（改 hybrid.py 參數重跑即可）（地標鍵 start leiyin fengwei shibafen sulfur finish 要保留，01-track 地名、zoneOf、05c 路牌用到；產生：`cd tools/route-yt && python3 hybrid.py && python3 export.py`），01-track.js 引入 |
| `assets/skid-pcm.js` | `SKID_B64`＝甩尾真實錄音 PCM（一行 17 萬字），在 08-music.js 的 SND 裡引入 |
| `src/game/00-core.js` | IIFE 開頭、存檔 `save`／`persist`、`CARS`、`STAGES`、對手抽車 `rivCar`、對手強度 `RIVK`、`rivalObj`、常數 `DS=2 HALF=5 WALL=4.05`（v15b：yt 的路寬依里程，見下方「依里程路寬」） |
| `01-track.js` | 賽道：`samp`、`mkYJ`（陽金）、`mkYD`（仰德）、`mkBL`（巴拉卡）、`mkYT`（陽投，另有 generator 版 `mkYTg`）；v17c 真實道路共用 generator `mkRealG(D,id,name,o)`（o.marks／hw／zone／basin），`mkYTg`／`mkQJg`／`mkZSg` 都走它（陽投輸出逐位不變）、`hwW10(D)`＝W10 內插成每點半寬、`TRKG` 生成器表（trackGen 用）、`getTrack`、`setTrackData`、`wpos`、`groundY`、`profile`（對手速度曲線）、`lapTime` |
| `02-render.js` | Three 場景、霧、畫質 `QS`／`buildFx`／自動解析度 `AR`、CSM 陰影、`resize`、`drawFrame`、天空、共用小工具 `grid`／`P`／`points`／`sign` |
| `03-scenery-common.js` | v10 寫實化共用：材質 `v10mats()`（`roadMatP` 路面）、植物幾何、風吹 shader、路面淨空移除 |
| `04-scenery-yj.js` | `sceneryYJ`（陽金全線景物、馬槽橋、金山房子）＋胎煙 `smoke`／`spark` |
| `05-scenery-yd.js` | `sceneryYD`（仰德全線、建築外牆、地標）＋**切換賽道 `useTrack`**（最後 10 行） |
| `05b-scenery-bl.js` | `sceneryBL`（v12b 第三章巴拉卡公路暫用景物：由 sceneryYD 精簡，保留路面／護欄／地形／樹林／路燈／導標，拿掉房屋與地標；完整景觀之後再做） |
| `05c-scenery-yt.js` | `sceneryYT`（v15a 第四章陽投公路暫用景物：由 sceneryBL 精簡，保留路面／路肩／護欄／地形／樹林／路燈／導標／路牌／終點拱門，拿掉海岸、塔、湖、牌坊、霧區、遠景；燈海、硫磺白煙、溫泉街之後再做） |
| `assets/route-qj.js`／`route-zs.js` | v17b `QJ`／`ZS`＝第五章（擎天崗→平等國小）／第六章（平等國小→故宮）路線資料，格式同 route-yt.js 再多 `W10`（半寬×100、每 10 m 一點）。由 `tools/route-qz/gen.py` 產生（說明在檔頭），01-track.js `//@include` 引入。地標鍵 qj：qtg lsk zz sat pjj sakura pd；zs：pd h71 xs hp71 zsr gg（01-track 地名、zoneOf、05e／05f 路牌、植物分區用到，要保留） |
| `05d-landmarks-yt.js` | `landmarksYT(G,X)`（v15c 第四章大景點，generator，05c 最後 `yield*` 呼叫、回傳 steam／ENDX／ENDZ／city／frame／sky／quality）：台北盆地遠景（燈海、101、關渡平原、淡水河、觀音山，CITY 群組以相機為中心縮放、垂直誇張 VEX=4）、硫磺谷／龍鳳谷裸地＋噴氣孔白煙＋飄過路面的淡煙、地熱谷綠池、北投溫泉街（旅館、紅燈籠、溫泉博物館、新北投站）、竹子湖海芋田＋農舍＋觀景台＋陽明書屋、七星／大屯／紗帽／中正山、農路段竹林與菜田。自己用 `hash()`，不動共用亂數；視覺用 `window.__lmYT` 看面數。終點南／西南的地形在 01-track.js `mkYTg` 降到 −45 m 讓燈海看得到 |
| `05e-scenery-qj.js` | v17c 共用暫用景物 `sceneryReal(G,CF)`（由 05c 複製改寫：路面依半寬、路肩、護欄／矮牆、擋土牆、地形、樹林、芒草、路燈、導標、路牌、終點拱門；不呼叫 landmarksYT）＋第五章設定 `sceneryQJ`。CF＝{id,D,fa,fb（農路外觀區間）,lamp30,vz/pT/pG/pS/pC（植物分區）,fk/fc（片狀樹林）,start,signs,lm} |
| `05f-scenery-zs.js` | v17c 第六章設定 `sceneryZS`（71巷 `fa=h71−60～fb=zsr−80` 用農路外觀 farmMats＋矮水泥牆；至善路之後路燈 30 m） |
| `05g-landmarks-qj.js`／`05h-landmarks-zs.js` | v17c 大景點**空殼** `landmarksQJ(G,X)`／`landmarksZS(G,X)`（05e 最後 `yield*` 呼叫；X 有 hf surfY gY own hb distRoad nearRoad rowsNear occ occSet M cx cz WO FM SIDE LM LK）。回傳 {steam,ENDX,ENDZ,city,frame,sky,quality} 都可省略（ENDX/ENDZ 省略＝起點→終點方向） |
| `06-cars.js` | 車子程序模型 `TYPES`、`buildCarGeo`、輪子、`makeCar`、車燈 `carGlow`、`carPose` |
| `06b-lux.js` | v14r3 高級車 6～9 號：`LUX[ti].S` 斷面表（欄位 `LXK`）→ `buildLux` 多斷面曲面（loft）車身＋窗＋輪拱；`lxRecess` 嵌入式燈組／凹槽（規格寫在 `LUX_EL[ti]`，同軸一次挖洞 `cut`）；`luxCommon` 後視鏡／門縫／前下巴 |
| `07-garage.js` | 3D 車庫選車 |
| `08-music.js` | `SND` 模組：Eurobeat 即時合成、動態 4 層、甩尾聲（旋律每小節剛好 16 格！） |
| `08b-engine.js` | v14 引擎聲：包成 `ENG`（EngineDSP＋AudioWorklet／ScriptProcessor(2048)／Oscillator 備援、EV 錄音顆粒、10 台車聲音 `SC`、Driver 換檔）。掛勾：`startRace`／`mpGo`→`ENG.start`、`render`→`ENG.frame`、`sndQuiet`→`ENG.stop`、`jetStep` 後→`ENG.jet`；設定 `save.engVol`；錄音在 `assets/ev-pcm.js` |
| `09-sound-input.js` | `audioInit`、`musFor`、音量、按鍵 `key`／`KM`、觸控判斷 |
| `10-race.js` | 遊戲狀態、`startRace`、全螢幕、**物理 `updPlayer`／`updRival`／`rivDrift`／`collide`**、`finish`、懸吊、`update`、`render`。v13.3：甩尾循彎（`DR_*` 常數：放開＝沿彎、往內收緊、反打放寬、超過極限刮速、靠近彎內護欄收緊漸消）；車身四角碰護欄 `slipFit`（`RAIL=5.38`，外側角穿過就把甩尾角 slip 推小，`p.rub` 輕微掉速 `RUB_DRAG`＋車尾火花；對手／連線對方車在 render 套同一函式） |
| `10b-hud.js` | v13 HUD（只讀不改物理）：`hudMode`（body.tch 觸控版／body.hsimple 簡易）、名次差距計時 `hudFrame`、分段計時 `splitStep`、轉速檔位 `gearStep`（只顯示）、雷達 `drawRadar`（內圈＝整條路線以車為中心、車頭朝上、依車速 200→400 m；**只用直線距離篩點，不可用里程前後一段**；外環＝自己的全程進度；點一下／M 鍵切全程圖 `save.rmode`）、圓錶 `drawGauge`（外圈＝甩尾量表） |
| `11-attract-title.js` | 主選單背景示範運鏡、`demoDrive`（也是測試機器人）、片頭 |
| `12-menu-loop.js` | 主選單、關卡海報、設定頁 `SROWS`、教學、`frame`／`loop` |
| `13-multiplayer.js` | v11b 連線對戰（PeerJS＋MQTT 雙軌）。hook 位置見交接檔 |
| `14-debug-boot.js` | 測試介面 `window.__game`、開機程式、IIFE 結尾 |

### 依里程路寬（v15b 第四章 yt；v17c 起 qj／zs 也有）
- `mkYTg` 產生 `t.hw`（Float32Array，每個取樣點的半寬）：0～2600 m 農路段 3.5（路寬 7 m）、2600～2700 m smoothstep 漸變回 5、之後 5；`t.farmS=2600`。其他三條賽道**沒有** `hw`。
- 01-track.js：`setTrackData` 設 `HWA=t.hw||null`；`halfAt(s)`／`wallAt(s)`／`railAt(s)`＝沒有 HWA 直接回傳常數 HALF／WALL／RAIL（舊賽道不多算任何浮點數，數字逐位相同），有 HWA 時＝常數＋(hw−5)。呼叫處一律寫成 `HWA?wallAt(s):WALL` 或直接 wallAt。
- 用到的地方：10-race.js `updPlayer`（甩尾循彎靠彎內護欄 gin、甩尾輔助 gw、撞牆推回）、`slipFit(d,a,slip,ti,s)`（多了 s）、`updRival`（車道中心 ×wall/WALL、橫向上限 wall−0.35）、`collide`；13-multiplayer.js 對方車 d 限制、碰撞推開；11-attract-title.js `demoDrive` 目標橫向、選單 B 鏡頭側拍位置；03-scenery-common.js `v10cSweep` 淨空（7.2＋hw−5）；05c-scenery-yt.js 全部路旁橫向數字＋`WO(i)`（hw−5）、`FM(i)` 農路段；`__game.hw／wallAt／railAt`；tools/drift.js、scan.js 也依半寬。雷達、HUD、教學沒有用到路寬。
- 農路段外觀（05c）：`farmMats()` 舊路面（較暗、補丁裂縫、兩側青苔落葉、無黃線、極淡斷續白邊線），路面 mesh `userData.road=1`（scan.js 認得兩種路面）；護欄改 0.6 m 矮水泥牆（內面＝hw+0.38＝railAt）；上坡側擋土牆（山壁）在農路段直接貼在 hw+0.38；路燈 84 m 一支。區塊 CHR=100 列，第 13 塊起（2600 m）恢復原樣。
- 淨空：農路段景物離中心線 ≥ hw+0.8（植物實際 ≥5.7 m），其他照 6.5 m。
- v17c qj／zs：`t.hw` 由 W10 內插（`hwW10`）。qj 0～7670 m 半寬 4.0（8 m）→ 7790 m 起 3.5（平菁街 7 m，一般路面縮窄）；zs 0～約 1910 m 3.5、71巷 約 2030～4650 m 3.25（6.5 m，農路外觀 FM）、4808 m 起 5.0（至善路 10 m）。05e 的 FM(i)＝[CF.fa, CF.fb)（不是 yt 的 farmS）；qj 沒有農路外觀。

找東西：`grep -n 關鍵字 src/game/*.js | cut -c1-160`（一定要 cut，很多行很長）。

## 測試工具（`tools/`，都只印結論）
- `bash tools/setup.sh`：一次裝好 three／peerjs／mqtt（npm）＋確認 Playwright
- `node tools/race.js [--stages 0,1,2,3,4,5,6,7,8] [--car 0] [--diff 0] [--mode auto|manual]`：機器人跑關，印贏輸與差秒（亂數固定，可重現）
- `node tools/chase.js [--stages 0,2] [--car 7] [--diff 0] [--miss 1]`：v16 追逐感量測（50 m 內時間比例、雙方最大領先、換位次數）；--car 7＝模擬開得快的玩家，--miss 1＝每 25 秒失誤一次
- `node tools/perf-cars.js`：列 0、5、6～9 號車面數／mesh 數／建模 ms（`Q=high,mid,low node tools/perf-cars.js` 可選畫質）
- `node tools/drift.js [--car 5] [--assist off|weak|strong] [--file x.html] [--track yj,yd,bl,yt,qj,zs]`（預設舊四條）：v13.3 甩尾過彎測試。每條賽道最急 4 個彎，外側車道 72／90 km/h 進彎、往內打／放開兩種，印往外偏多少、車身穿入護欄（含甩尾角造成的部分）、中心貼牆秒數、出彎速度。v13.3 基準：48 種全部 往外0m、穿入0m
- `node tools/scan.js [--track yj|yd|bl|yt|qj|zs|both|new]`（new＝qj,zs）：路面淨空掃描（約 4 分鐘，Bash timeout 開 600000）
- `node tools/shot.js --track yj --s 1349,1470 [--d -3] [--yaw 0.3] [--night] [--w 890 --h 268]`：截圖，印出 JPG 路徑
  - v13 選項：`--touch` 觸控版面、`--manual` 手動油門、`--simple` 簡易顯示、`--split` 拍分段計時框、`--full` 雷達切全程圖
- 所有工具都可加 `--file 其他.html` 測舊版本
- 沙盒沒有 Playwright 瀏覽器時（v13.2 遇到）：`cd /tmp && npm i @sparticuz/chromium`，跑一次 `import c from '@sparticuz/chromium'; await c.executablePath()` 解出 `/tmp/chromium`，之後所有工具前面加 `PW_CHROME=/tmp/chromium`
- `__game.start()`（測試用）會先同步蓋好賽道（走 `startRaceNow`，不跳讀取畫面）；遊戲裡按開始則是先跳讀取進度條（v13.2）。`__game.startAsync()`＝真正的 startRace（含讀取畫面）；`__game.setQuality(q,false)`＝非同步（含讀取畫面），預設同步
- v14.2 讀取畫面共用工具（12-menu-loop.js）：`ldBegin(標題,進度,文字)`／`ldSet`／`ldEnd(cb)`／`ldFail`；至少 0.4 秒、擋鍵盤（遮罩擋滑鼠）、音樂 `SND.pauseMusic(.3)`／`SND.resumeMusic(1)`（從段落第 0 小節淡入）、引擎聲 `ENG.stop()`。`ensureTrack(id,cb,true)`＝呼叫者已 ldBegin（startRace／mpBegin 接續用）。`node tools/ldtest.js --w 890 --h 268` 測各讀取點

### 關卡編號（v12b、v15a）
0–2＝第一章陽金（yj）、3–5＝第二章仰德（yd）、6–8＝第三章巴拉卡公路（bl，路線約 9.2 km、801→111 m、髮夾彎 4＋3 個、最小半徑約 16 m）、**9–11＝第四章陽投公路（yt，竹子湖→新北投，真實道路（hybrid.py）約 8.15 km、619→57 m、最小半徑 10 m（0～2600 m 猴崁農路）、2600 m 後 ≥16 m；暫用景物；v15b 農路段已改路寬 7 m）**。第 N 章解鎖＝打贏上一章最後一關（`chUnlocked(ch)` 用 `unlocked>=ch*3+1`；第四章＝打贏關卡 8）；音樂：6–8 用〈巴拉卡・霧中〉TRK[6..8]，9–11 用〈北投・夜行〉TRK[9..11]（zones [0,2700,6900]；`node tools/music-preview/check.js` 檢查）。
**12–14＝第五章 菁山路・平菁街（qj，擎天崗→平等國小 10.3 km、759→407 m、17 個髮夾彎、最小半徑 13 m）、15–17＝第六章 至善路71巷（zs，平等國小→故宮 7.3 km、405→23 m、8 個髮夾彎、最小半徑 10 m）（v17c，暫用景物）**；音樂兩章共用〈擎天・櫻風〉：12–14＝TRK[12..14] zones [0,3300,1e9]（A/A2 → B/B2 到終點）、15–17＝TRK[15..17] zones [0,4700,1e9]、zf [B/B2]→[C]、key/BPM [65,158][66,162][67,166]；新欄位 `l4c:1`＝到不了 z2 也能在 L4 插 F 進 C（L4 結束回本區段落）、`zr2`＝逐步加速的終點里程（舊曲沒有這兩個欄位，行為不變）。連線對戰 qj 用 TRK 14、zs 用 TRK 17。
**寫死的數字（別改）**：`save.unlocked` 上限 18（v17c；＝NST，00-core.js 讀檔那兩行，STAGES 還沒定義所以寫 18）；`unl()` 的 UNLOCK_ALL 回傳 NST；**高級車解鎖不隨關卡數變**——RD28＝困難「前 9 關（關卡 0–8）」全破（00-core.js `carUnlocked`，迴圈寫死 `k<9`，不要改成 NST）、P92／R36／V12S＝破關卡 2／5／8；連線對戰賽道清單用 `CHT`（00-core.js），不用寫死 yj／yd／bl。

### 基準（v14，2026-12-13 量；v14 改了各車手感 HND 表，舊 v12 基準作廢）
- race.js（auto、Z33S、一般）：關卡0 +8.86、1 +1.23、2 −0.95、3 +1.58、4 −0.06、5 −0.80、6 +0.89、7 −1.53、8 −3.72 s；困難（--diff 1）Z33S：+5.56 −0.49 −2.49 −0.62 −2.13 −5.18 −1.99 −5.23 −8.90
- （舊 v12 基準：+8.88 +1.24 −0.95 +1.71 −0.04 −0.66 +0.89 −1.51 −3.70）
- drift.js：10 台（--car 0～9）各 48 種全部 往外0m 穿入0m（6–8＝第三章巴拉卡）；v15a 起另外跑 yt（第 49–64 種；v15b 農路段 7 m 後 4 個最急彎都在農路段 476／2076／2274／2402 m，--car 0／5／9 全部 往外0m 穿入0m；drift.js 的護欄線用 railAt+0.07、貼牆線 wallAt−0.01）。race.js 預設跑 0–8 九關、--file 可測別的檔（2026-12-12 修好）；印出的對手車名跟著抽車變，秒數不受影響。這個機器人不會甩尾，第三關輸是正常的；**沒改手感／對手時，數字要跟這組一模一樣**
- **第四章陽投公路（v15b 農路段 7 m，Z33S、car 0，一般）**：關卡9 +3.20、10 +0.99、11 −1.00 s（時間 306.53／304.44／303.77；機器人農路段貼牆約 0.1～0.5 s，對手橫向不超出牆）。舊 v15a.1（路寬 10 m）：+3.63、+1.18、−0.27（300.83／299.57／300.08）。v15a.1 修「車速只能 80 km/h」：OSRM 折線抖動讓整條都在轉彎、智慧油門一直限速 → hybrid.py 航向平滑（農路段 HWF=6、其他 HWR=12）；農路段本來就慢
- 對手單跑時間（玩家不動時）：陽金3 103.88、仰德3 190.37
- scan.js：兩條都 0 段（v15a 起 `--track yt` 也可，yt 也是 0 段；v15b 起 yt 橫向射線依半寬縮放（±4.8×hw/5）；`--track both` 會跑 yj／yd／bl／yt 四條，要更久）（拿 v11b.1 測會抓到馬槽橋頭 1350、1470–1478 m，證明有效）

### v16 對手追逐＋後照鏡（2026-12-19）
- 10-race.js `updRival`：舊 RUBB 停用，改 00-core.js `CHASE`（被甩開 30 m 外在 70 m 內加到 +12%／困難 +16%，直線至少比玩家快、彎道跟玩家差不多但不超過自己過彎極限 25%；領先 0.6 秒起慢慢放慢、到 1.8 秒（困難 0.8→2.8）慢 8%；最後 500 m ×1.04／1.06）＋`RPERS` 每章三關個性（直線型／彎道型／王者）；後方 16 m 內先搶彎內側、被擋就跟在後面不硬撞、車道空了 ×1.03 超車
- 新檔 10c-mirror.js：後照鏡（車尾相機→低解析度 render target，輸出編碼跟主畫面一樣避免重編譯、不重算陰影→翻轉 UV 用 scissor 貼到 #mirF）；手機每兩格更新一次；設定「後照鏡」save.mirror（沒設過＝低畫質關、其他開）；`rivFlash` 夜晚對手 8～35 m 閃遠光燈；`rearWarn` 後方 20 m 提示（3 秒、冷卻 6 秒）；body.mir 時 #split、#turn 往下移
- 基準（chase.js 一般 Z33S）：關卡0 +1.01、1 +0.15、2 −1.45、3 +0.87、4 −0.45、5 −0.70、6 +0.08、7 −1.75、8 −2.35、9 +0.24、10 +0.10、11 −1.74（race.js 數字跟著變，v14 那組作廢）

### v17c 第五／六章（2026-12-20）
- race.js（auto、Z33S、一般）0–11 跟 v16 基準逐位相同（對手車名因抽車順序不同而變，秒數不變）。新關卡：12 +1.45（385.53）、13 −0.83（384.78）、14 −0.86（384.75）、15 −0.06（241.76）、16 −1.55（240.65）、17 −2.16（239.86）
- scan.js `--track new`（＝qj,zs）：qj 0 段、zs 0 段；drift.js `--track qj,zs --car 0／5／9`：穿入全部 0 m；qj 8850 m（半徑 13，平菁街 7 m 段）往外 0.1～0.2 m，其他 0 m
- 選單章節分頁：路名包在 `<em>`；矮畫面（max-height 520）只有選中的章顯示路名、直式（max-width 599）全部只顯示「第N章」

## 改程式規則（踩過的坑）
- `//` 行註解後面不能接程式碼（v11b.2 金山房子牆壁就是這樣消失）
- 改亂數用量會讓後面所有隨機擺放跟著變 → 改完一定跑 scan.js；連線模組不能在載入時用 Math.random
- 橋頭（onBr 的列）地形要另外壓低，不能直接 continue 跳過
- r128 InstancedMesh 要給包圍球並開裁切；加 CSM 的材質保留 shader 快取鍵；物件高度用實際繪製地表
- 景物不得在離中心線 6.5 m、路面 −0.5～+6 m 內；擺物件先定座標再查地面高度
- scan.js 回報的每一點都要用 shot.js 截圖親眼確認（也要車頭左右偏、靠左／靠右車道）
- 旋律每小節一定剛好 16 格，否則整個遊戲沒聲音
- 不要改賽道形狀、手感，除非老師要求
- 測試一定要包含手機橫向矮畫面 890×268
- headless：要用 setTimeout 等真的 RAF；`__game.frame()` 會把鏡頭弄到原點；`setCh(1)` 不會切仰德（用 `useTrack`）；`teleport` 的 d 給 0 會變 2.2
- v13.2 霧：夜晚高出地平線的物體，霧色跟天空一樣（越高越暗、朝城市方向帶橘光，FOGU.gc／gd／hi／ha 由 applySky 設）；低於地平線（海面）不變
- 沙盒連不到 cdnjs／jsdelivr／github.io／peerjs／emqx（GitHub git、npm 可以）；FPS 以老師實機為準

### v18 畫面升級＋手機省效能（2026-12-22，分支 v18）
- 新檔 `03z-opt.js`（V18）：`v18Opt(G)` 由 trackGen 蓋好賽道後呼叫（六條共用，不用改景物檔）。大地形切 1000 m 塊、植物 InstancedMesh 遠於 `V18.near`(36 m，離區塊球面) 改畫照片圖集 `v18Atlas`（8 方位，applySky 時重拍）、`v18Far` 把 v10bb 片狀樹換成真樹照片、小物件距離／像素裁切（用 layers）、後照鏡 `v18Mir`、路面 bl＝曲率（胎痕）、山坡 renderOrder=2 最後畫
- 新檔 `06c-paint.js`：整台車一個材質（頂點 aS＝槽 `CSLOT`，`uPal`／`uPar` 查色），車漆反光 `cRefl`、車尾細節表 `V18R`（行李廂框、保桿線、車牌、門縫、尾燈位置）；一台車 25 次繪圖 → 約 9 次。`carRefl` 每幀更新
- 02-render.js：夜晚燈光 `nlight()` 寫在 fog 區塊（所有吃霧的材質都會被照到），`nlFrame` 每幀更新車頭燈＋最近 4 盞路燈（賽道回傳 `lamps`，v18.1 起六章都有；舊光圈 `glowM` 經 `v18Pool()` 只在 60～115 m 外淡入）；SpotLight 只剩高畫質投影用；自訂 ShaderMaterial 要加 `#define NO_NL 1`；中／低畫質陰影改 4 取樣（PCF 分支被換掉）
- MeshBasic／Lambert 沒有上傳 cameraPosition → 要用 `uCw`（NLU.cw）
- 工具：`tools/carsheet.js`（車子近拍）、`tools/perf.js`（兩版相對快慢）
- race.js 0–17 跟 v17 逐位相同
- v18.1：`csmFrame` 中／低畫質最遠一層陰影隔格更新，手機上跟後照鏡錯開（`csmTk`／`csmMf`）；蒸氣 Sprite 不進後照鏡。驗收：race 0–17 秒數同 v17、scan 六條 0 段、drift 六條同 v17 基準、ldtest 0 錯誤

### v18.2 台灣街景房子（2026-12-22，分支 v182）
- 新檔 `04b-houses.js`：`hsHouse(S,i,B,o)` 蓋一棟（o：fl、shop、style 0 公寓／1 旅館大樓／2 圍牆宅邸、roof gable／hip、rtin 鐵皮瓦、fin 飾面 0 二丁掛 1 馬賽克 2 洗石子 3 油漆 4 石材 5 紅磚、cvs 便利商店、name 店名編號、far 不做小東西）；牆、窗、屋內、店面都在 `hsMat` 用公式畫，陽台／鐵窗／冷氣／招牌／機車／圍牆是立體的。著色器內變數不能叫 r0、r1、r4、m1、v1…（three 的 cube_uv 有同名 #define）
- 地標檔用 `hsLM(B,o,surfY)`（B 要有 x,z,rot,w,d,lo,hi,i 和 lat 或 side），蓋在 `HS.g`，trackGen 結束時 `hsEnd(G)` 產生網格；仰德（HK、HCV）和故宮段（HKZ、HKF）自己一組
- 店名 `HSNS`（每條路 28 個，全部虛構；yt 前 14 個是旅館，用 `hsHotel`）；招牌一條路一張圖集，換賽道時別條的貼圖會 dispose
- 近處小東西（冷氣、鐵窗、盆栽、機車、落水管）`HS.near`＝62 m 內才畫（低畫質 20 m），`hsFrame()` 每格檢查
- 門前鋪面上的草木用 `hsSweep` 事後拿掉，不影響亂數順序；幾何有壓縮（法線／顏色／種類 1 位元組、牆面座標公分 Int16、有 index），仰德房子約 10 MB
- 舊的 `v10cBldMat`（學校、博物館、美式洋房、日式旅館）：磁磚遠處淡掉不起波紋、玻璃反射天空、窗簾
- 測試：`__game.hs().pos[tk]`＝房子里程清單

## v18.3 甩尾煙變少、甩尾不頓（2026-12-22，老師手機試玩 v18.2 回饋）
- 煙：`04-scenery-yj.js` `SMK`（同時片數 n／間隔 iv／大小 sz）＋`puff` 壽命；`10-race.js` render 裡的大小、濃度、離鏡頭 2.7 m 內不畫。目標：`__game.od().cov` 甩尾平均 <0.5（v18.2 是 1.6～2.0，v17 約 0.45～）
- RD28 出彎白氣（`jetStep`／`jetUpd`，v≥15）減半；起步的白氣不變。後照鏡不畫煙（`v18Mir`）
- `warmUp()`：有後製時要先 setRenderTarget 到同輸出格式的小貼圖再 compile，不然編譯到的是另一個版本（等於沒做），第一次噴煙會頓；`warmTex()` 先上傳貼圖。檢查法：看 `renderer.info.programs` 在比賽中不能再增加

## v18.4～v18.6 Blender 重建的車（18.6b 於 2026-12-24 上線）
- `assets/bl-z33s.js`（資料，export.py 產生）＋`src/game/06d-blcar.js`（解壓、組車）；`makeCar` 用 `blOn(車型,畫質)` 決定走新模型或 `buildCarGeo`。低畫質一律走舊模型
- 車漆仍是 06c-paint.js 的 `carMat`：第 3 個參數 bl＝1 車身／輪子（多吃頂點遮蔽 aO）；玻璃是不透明深色（老師：車內沒有人看起來怪，不做車內）；著色器畫的車尾線條用 `V18B` 關掉
- 再加一台車：建模程式 → export.py → `BLZ` 加一筆 → `BLI` 加燈的位置和輪心 → `V18B` 加一筆 → src/index.html 引入資料檔
- 第三煞車燈 `blBrk`：位置在 `BLI.brk`，看尾燈材質顏色決定亮不亮，不用另外接煞車訊號
- 尺寸（TYPES 的 Ln／W／R／wf／wr）不可動，護欄碰撞和操控都用它
- 輪子（10 台都是）：轉速模糊盤已拿掉，改在 `carPose` 限制畫面轉速（每格最多約 .22 弧度），高速也看得到輪框細節
- 甩尾減量：`drfNow()`（02-render.js，甩角 >.12）→ 後照鏡和遠層陰影每四格更新一次、自動降解析度不在甩尾中途切換
- **甩尾順不順一定要用 `node tools/driftperf.js [--car 0] [--quality mid|high] [--night] [--track yj]` 測**：時速 95 真的甩起來，看印出的「最大甩角」要有 30 度以上才算數；比編譯次數、繪圖次數、面數。之前用低速測、沒真的甩起來就說沒問題，是漏測（2026-12-23 老師要求記住）
- v18.5：P92（車型 6）、V12S（8）也換成 Blender 模型（`assets/bl-p92.js`、`bl-v12s.js`，`BLZ[車型]=…`）。座標存 ±2.4 m（v18.4 是 ±2.2，車長超過 4.4 m 會被壓扁），匯出和 `blDec` 要一致
- v18.6：R36（7）、RD28（9）也換好（`assets/bl-r36.js`、`bl-rd28.js`），5 台高級／主力車都是新模型。門縫底改成 `seal()` 粗格黑帶（car.py），縫怎麼減面都不透光
- RD28：噴口位置在 `BLI[9].noz`、主動尾翼在 `BLI[9].aw`（`blWing`，升降沿用 `wingSet`）；金色玻璃＝TYPES 有 `gl` 的車，06c-paint.js 槽 2 用金屬色，反光也染金
- 車牌用槽 12（白），卡鉗槽 11；匯出時「看不看得到」不算輪子（會轉、會打方向），而且要密檢查，不然輪拱內襯和格柵底會被誤刪而透光
