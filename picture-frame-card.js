/*
 * picture-frame-card — ESP32 fotoğraf çerçevesi yönetimi (Fotoğraflar / Kontroller / Özel Günler / Sistem / Melodiler / Tavla / Amiral / Domino).   v10
 * picture_frame.html dosyasının dashboard kartı hâli (v2: + Özel Günler sekmesi). Kurulum:
 *   /config/www/community/picture-frame-card/picture-frame-card.js
 *   Kaynak: /local/community/picture-frame-card/picture-frame-card.js (JavaScript module)
 * Kullanım: type: custom:picture-frame-card   (seçenekler için picture-frame-kart.yaml)
 * Evde doğrudan çerçeveye, dışarıda Home Assistant (shell_command) üzerinden bağlanır; "mode: auto" ikisini kendisi seçer.
 */
const CSS = "\n    * { box-sizing: border-box; }\n    body { font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; background: #f5f7fa; color: #1e293b; margin: 0; padding: 16px; }\n    .wrap { max-width: 760px; margin: 0 auto; }\n    .tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }\n    .tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 10px 2px 8px; border: none; border-radius: 12px; background: #e2e8f0; color: #334155; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; font-family: inherit; }\n    .tab svg { width: 22px; height: 22px; display: block; }\n    @media (min-width: 640px) { .tabs { grid-template-columns: repeat(7, 1fr); } .tab { font-size: 13px; } }\n    .gm-list { display: flex; flex-direction: column; gap: 10px; }\n    .gm { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; cursor: pointer; text-align: left; font-family: inherit; }\n    .gm:active { background: #f1f5f9; }\n    .gm-ic { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }\n    .gm-ic svg { width: 28px; height: 28px; }\n    .gm-tx { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n    .gm-tx b { font-size: 15px; color: #0f172a; }\n    .gm-tx i { font-style: normal; font-size: 12px; color: #64748b; }\n    .gm-ch { color: #94a3b8; display: flex; }\n    .gm-ch svg { width: 22px; height: 22px; }\n    .gbar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }\n    .gbar b { font-size: 16px; }\n    .gbar button { display: flex; align-items: center; gap: 2px; }\n    .gbar button svg { width: 18px; height: 18px; }\n    .tab.active { background: #2563eb; color: #fff; }\n    .card { background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(0,0,0,.06); margin-bottom: 14px; }\n    h2 { font-size: 16px; margin: 0 0 12px; }\n    .upload-box { border: 2px dashed #cbd5e1; border-radius: 12px; padding: 22px 16px; text-align: center; cursor: pointer; display: block; margin-bottom: 14px; }\n    .upload-box:hover { border-color: #2563eb; }\n    #edCanvas { width: 100%; aspect-ratio: 800/480; border-radius: 10px; background: #000; touch-action: none; cursor: grab; display: block; }\n    #edCanvas.drag { cursor: grabbing; }\n    .edbtns { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 4px; }\n    .ctl.sm { padding: 6px 0; }\n    .ctl.sm .nm { flex: 0 0 92px; font-size: 13px; }\n    .thumb.over { outline: 3px solid #2563eb; }\n    .thumb .badge { position: absolute; top: 6px; left: 6px; min-width: 26px; padding: 3px 7px; border-radius: 13px; background: rgba(15,23,42,.88); color: #fff; font-size: 12px; font-weight: 700; text-align: center; }\n    .thumb .mv { position: absolute; bottom: 22px; width: 30px; height: 30px; border-radius: 50%; border: none; background: rgba(37,99,235,.92); color: #fff; font-size: 13px; cursor: pointer; }\n    .thumb .mv.l { left: 6px; } .thumb .mv.r { right: 6px; }\n    .grid.sorting .thumb { cursor: grab; }\n    button.btn { padding: 11px 14px; border: none; border-radius: 10px; background: #2563eb; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }\n    button.btn.full { width: 100%; }\n    button.btn.ghost { background: #e2e8f0; color: #334155; }\n    button.btn.danger { background: #dc2626; }\n    button.btn.small { padding: 7px 10px; font-size: 13px; border-radius: 8px; }\n    button:disabled { background: #94a3b8 !important; color: #fff !important; cursor: not-allowed; }\n    .status { margin-top: 10px; font-size: 13px; text-align: center; color: #475569; min-height: 18px; }\n    .status.err { color: #b91c1c; }\n    .status.ok { color: #15803d; }\n    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }\n    .thumb { position: relative; border-radius: 10px; overflow: hidden; background: #0f172a; aspect-ratio: 800/480; }\n    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }\n    .thumb .name { position: absolute; left: 0; right: 0; bottom: 0; padding: 4px 6px; font-size: 11px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.75)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .thumb .del { position: absolute; top: 6px; right: 6px; width: 30px; height: 30px; border-radius: 50%; border: none; background: rgba(220,38,38,.92); color: #fff; font-size: 16px; cursor: pointer; }\n    .row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }\n    .row:last-child { border-bottom: none; }\n    .row .info { flex: 1; min-width: 0; }\n    .row .t { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .row .s { font-size: 12px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .row .acts { display: flex; gap: 6px; flex-shrink: 0; }\n    .form { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n    .form label { font-size: 12px; color: #475569; display: block; margin-bottom: 3px; }\n    .form .full { grid-column: 1 / -1; }\n    input[type=text], input[type=number], select { width: 100%; padding: 9px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #fff; }\n    .hint { font-size: 12px; color: #64748b; margin-top: 4px; }\n    .muted { color: #64748b; font-size: 13px; }\n    .bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; }\n    .hidden { display: none !important; }\n    .stat { padding: 10px 0; border-bottom: 1px solid #e2e8f0; cursor: pointer; }\n    .stat:last-child { border-bottom: none; }\n    .stat .top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }\n    .stat .nm { font-weight: 600; font-size: 14px; }\n    .stat .val { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }\n    .stat .sub { font-size: 12px; color: #64748b; margin-top: 4px; }\n    .meter { height: 8px; border-radius: 4px; background: #e2e8f0; overflow: hidden; }\n    .meter > i { display: block; height: 100%; width: 0; background: #22c55e; transition: width .4s, background .4s; }\n    .ctl { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }\n    .ctl:last-child { border-bottom: none; }\n    .ctl .nm { flex: 0 0 150px; font-weight: 600; font-size: 14px; }\n    .ctl input[type=range] { flex: 1; }\n    .ctl select { flex: 1; }\n    .ctl .v { width: 52px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }\n\n    .chips { display: flex; flex-wrap: wrap; gap: 6px; min-height: 52px; max-height: 176px; overflow-y: auto; padding: 8px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc; margin: 6px 0 10px; align-content: flex-start; }\n    .chip { display: flex; flex-direction: column; align-items: center; min-width: 46px; padding: 5px 6px; border: 2px solid transparent; border-radius: 8px; background: #e0e7ff; color: #1e293b; cursor: pointer; font-family: inherit; line-height: 1.2; }\n    .chip b { font-size: 13px; } .chip i { font-size: 10px; font-style: normal; color: #475569; }\n    .chip.rest { background: #e2e8f0; } .chip.sel { border-color: #2563eb; background: #dbeafe; }\n    .seg { display: flex; gap: 4px; flex-wrap: wrap; }\n    .seg button { flex: 1; min-width: 42px; padding: 9px 4px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: #334155; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; }\n    .seg button.on { background: #2563eb; border-color: #2563eb; color: #fff; }\n    .piano { position: relative; height: 150px; margin: 10px 0 12px; user-select: none; -webkit-user-select: none; touch-action: manipulation; }\n    .piano button { padding: 0; font-family: inherit; }\n    .piano .wk { position: absolute; top: 0; height: 100%; border: 1px solid #94a3b8; border-radius: 0 0 8px 8px; background: #fff; color: #64748b; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; }\n    .piano .wk:active { background: #dbeafe; }\n    .piano .wk:disabled { background: #e2e8f0; cursor: not-allowed; }\n    .piano .bk { position: absolute; top: 0; height: 62%; border: 0; border-radius: 0 0 6px 6px; background: #0f172a; cursor: pointer; z-index: 2; }\n    .piano .bk:active { background: #475569; }\n    textarea.mono { width: 100%; padding: 9px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px; font-family: ui-monospace, Menlo, Consolas, monospace; }\n\n    #tvBoard svg { width: 100%; height: auto; display: block; user-select: none; -webkit-user-select: none; touch-action: manipulation; }\n    .tvdie { width: 46px; height: 46px; border-radius: 10px; background: #fff; border: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 700; color: #0f172a; }\n    .tvdie.off { opacity: .3; }\n    .tvrow { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }\n\n    #amOpp svg, #amOwn svg { width: 100%; height: auto; display: block; user-select: none; -webkit-user-select: none; touch-action: manipulation; }\n    #amOwn { max-width: 300px; }\n    .amgrid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }\n    @media (min-width: 640px) { .amgrid { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); align-items: start; } }\n    .amship { display: inline-block; padding: 3px 9px; border-radius: 12px; background: #e2e8f0; color: #334155; font-size: 12px; margin: 2px 4px 2px 0; }\n    .amship.dead { background: #fecaca; color: #7f1d1d; text-decoration: line-through; }\n\n    #dmChain svg, #dmHand svg, #dmOpp svg { width: 100%; height: auto; display: block; user-select: none; -webkit-user-select: none; touch-action: manipulation; }\n    #dmOpp svg { max-width: 560px; }\n    .dmbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; }\n    .dmscore { font-weight: 600; }\n      ";
const HTML = "<div class=\"wrap\">\n  <div class=\"tabs\">\n    <button class=\"tab active\" id=\"tabPhotos\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M22,16V4A2,2 0 0,0 20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16M11,12L13.03,14.71L16,11L20,16H8M2,6V20A2,2 0 0,0 4,22H18V20H4V6\"/></svg><span>Fotoğraflar</span></button>\n    <button class=\"tab\" id=\"tabCtrl\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M8 13C6.14 13 4.59 14.28 4.14 16H2V18H4.14C4.59 19.72 6.14 21 8 21S11.41 19.72 11.86 18H22V16H11.86C11.41 14.28 9.86 13 8 13M8 19C6.9 19 6 18.1 6 17C6 15.9 6.9 15 8 15S10 15.9 10 17C10 18.1 9.1 19 8 19M19.86 6C19.41 4.28 17.86 3 16 3S12.59 4.28 12.14 6H2V8H12.14C12.59 9.72 14.14 11 16 11S19.41 9.72 19.86 8H22V6H19.86M16 9C14.9 9 14 8.1 14 7C14 5.9 14.9 5 16 5S18 5.9 18 7C18 8.1 17.1 9 16 9Z\"/></svg><span>Kontroller</span></button>\n    <button class=\"tab\" id=\"tabDays\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12,6C13.11,6 14,5.1 14,4C14,3.62 13.9,3.27 13.71,2.97L12,0L10.29,2.97C10.1,3.27 10,3.62 10,4A2,2 0 0,0 12,6M16.6,16L15.53,14.92L14.45,16C13.15,17.29 10.87,17.3 9.56,16L8.5,14.92L7.4,16C6.75,16.64 5.88,17 4.96,17C4.23,17 3.56,16.77 3,16.39V21A1,1 0 0,0 4,22H20A1,1 0 0,0 21,21V16.39C20.44,16.77 19.77,17 19.04,17C18.12,17 17.25,16.64 16.6,16M18,9H13V7H11V9H6A3,3 0 0,0 3,12V13.54C3,14.62 3.88,15.5 4.96,15.5C5.5,15.5 6,15.3 6.34,14.93L8.5,12.8L10.61,14.93C11.35,15.67 12.64,15.67 13.38,14.93L15.5,12.8L17.65,14.93C18,15.3 18.5,15.5 19.03,15.5C20.11,15.5 21,14.62 21,13.54V12A3,3 0 0,0 18,9Z\"/></svg><span>Özel Günler</span></button>\n    <button class=\"tab\" id=\"tabMel\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V7H18V3H12Z\"/></svg><span>Melodiler</span></button>\n    <button class=\"tab\" id=\"tabMk\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M22 6C22 4.9 21.1 4 20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6M20 6L12 11L4 6H20M20 18H4V8L12 13L20 8V18Z\"/></svg><span>Mektup</span></button>\n    <button class=\"tab\" id=\"tabGames\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M7,6H17A6,6 0 0,1 23,12A6,6 0 0,1 17,18C15.22,18 13.63,17.23 12.53,16H11.47C10.37,17.23 8.78,18 7,18A6,6 0 0,1 1,12A6,6 0 0,1 7,6M6,9V11H4V13H6V15H8V13H10V11H8V9H6M15.5,12A1.5,1.5 0 0,0 14,13.5A1.5,1.5 0 0,0 15.5,15A1.5,1.5 0 0,0 17,13.5A1.5,1.5 0 0,0 15.5,12M18.5,9A1.5,1.5 0 0,0 17,10.5A1.5,1.5 0 0,0 18.5,12A1.5,1.5 0 0,0 20,10.5A1.5,1.5 0 0,0 18.5,9Z\"/></svg><span>Oyunlar</span></button>\n    <button class=\"tab\" id=\"tabSys\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z\"/></svg><span>Sistem</span></button>\n  </div>\n\n  <!-- ============================ FOTOĞRAFLAR ============================ -->\n  <div id=\"paneP\">\n    <div class=\"card\">\n      <h2>Yeni fotoğraf</h2>\n      <label class=\"upload-box\" for=\"fileInput\">\n        <strong>Fotoğraf Seç veya Çek</strong><br />\n        <span style=\"font-size:12px;color:#64748b;\">Seçtikten sonra kırpıp yakınlaştırabilirsiniz; 800x480 boyutuna otomatik getirilir</span>\n        <input type=\"file\" id=\"fileInput\" accept=\"image/*\" hidden />\n      </label>\n\n      <div id=\"imgEditor\" class=\"hidden\">\n        <canvas id=\"edCanvas\" width=\"800\" height=\"480\"></canvas>\n        <div class=\"hint\" style=\"text-align:center\">Sürükleyerek konumlandırın · fare tekerleği / iki parmakla yakınlaştırın. Gördüğünüz kadraj çerçevede de aynen görünür.</div>\n        <div class=\"edbtns\">\n          <button class=\"btn small ghost\" id=\"edRotL\">⟲ Sola</button>\n          <button class=\"btn small ghost\" id=\"edRotR\">⟳ Sağa</button>\n          <button class=\"btn small ghost\" id=\"edFlip\">⇋ Çevir</button>\n          <button class=\"btn small ghost\" id=\"edFill\">Doldur</button>\n          <button class=\"btn small ghost\" id=\"edFit\">Sığdır</button>\n          <button class=\"btn small ghost\" id=\"edReset\">Sıfırla</button>\n          <button class=\"btn small ghost\" id=\"edCancelImg\">Vazgeç</button>\n        </div>\n        <div class=\"ctl sm\"><div class=\"nm\">Yakınlaştır</div><input type=\"range\" id=\"edZoom\" min=\"50\" max=\"400\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edZoomV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Parlaklık</div><input type=\"range\" id=\"edBr\" min=\"50\" max=\"150\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edBrV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Kontrast</div><input type=\"range\" id=\"edCt\" min=\"50\" max=\"150\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edCtV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Doygunluk</div><input type=\"range\" id=\"edSat\" min=\"0\" max=\"200\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edSatV\">%100</div></div>\n      </div>\n      <button class=\"btn full\" id=\"sendBtn\" disabled style=\"margin-top:10px\">Çerçeveye Gönder</button>\n      <div class=\"status\" id=\"upStatus\"></div>\n    </div>\n\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Çerçevedeki fotoğraflar <span class=\"muted\" id=\"photoCount\"></span></h2>\n        <div style=\"display:flex;gap:6px\">\n          <button class=\"btn small danger\" id=\"delCurBtn\" title=\"Çerçevede şu an görünen fotoğrafı siler\">Aktifi sil</button>\n          <button class=\"btn small ghost\" id=\"sortBtn\">Sırala</button>\n          <button class=\"btn small ghost\" id=\"refreshBtn\">Yenile</button>\n        </div>\n      </div>\n      <div id=\"sortBar\" class=\"hidden\" style=\"margin-bottom:10px\">\n        <div class=\"edbtns\" style=\"margin-top:0\">\n          <button class=\"btn small ghost\" id=\"sortShuffle\">Karıştır</button>\n          <button class=\"btn small ghost\" id=\"sortReverse\">Ters çevir</button>\n          <button class=\"btn small ghost\" id=\"sortAz\">A → Z</button>\n          <button class=\"btn small ghost\" id=\"sortDefault\">Varsayılan</button>\n          <button class=\"btn small\" id=\"sortSave\" disabled>Sırayı kaydet</button>\n        </div>\n        <div class=\"hint\">Fotoğrafları sürükleyin veya ◀ ▶ ile taşıyın; çerçevede bu sırayla gösterilir. Yeni yüklenenler sona eklenir. \"Varsayılan\" yükleme sırasına döndürür.</div>\n      </div>\n      <div class=\"grid\" id=\"photoGrid\"></div>\n      <div class=\"status\" id=\"listStatus\"></div>\n    </div>\n  </div>\n\n  <!-- ============================ KONTROLLER ============================ -->\n  <div id=\"paneC\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Kartlar <span class=\"muted\" id=\"cardCount\"></span></h2>\n        <button class=\"btn small\" id=\"addBtn\">+ Kart ekle</button>\n      </div>\n      <div id=\"cardList\"></div>\n      <div class=\"status\" id=\"cfgStatus\"></div>\n      <button class=\"btn full\" id=\"saveCfgBtn\" disabled style=\"margin-top:10px\">Kaydet ve çerçeveyi yeniden başlat</button>\n      <div class=\"hint\" style=\"text-align:center\">Kaydedince çerçeve ~10 sn içinde yeniden başlar ve yeni kartları yükler.</div>\n    </div>\n\n    <div class=\"card hidden\" id=\"editor\">\n      <h2 id=\"editorTitle\">Kart</h2>\n      <div class=\"form\">\n        <div class=\"full\">\n          <label>Home Assistant varlığı (yazarak arayın)</label>\n          <input type=\"text\" id=\"fEntity\" list=\"entityList\" placeholder=\"light.salon\" autocomplete=\"off\" />\n          <datalist id=\"entityList\"></datalist>\n          <div class=\"hint\" id=\"entityState\"></div>\n        </div>\n        <div><label>Kart adı</label><input type=\"text\" id=\"fName\" maxlength=\"40\" /></div>\n        <div><label>Simge</label><select id=\"fIcon\"></select></div>\n        <div>\n          <label>Tür</label>\n          <select id=\"fKind\">\n            <option value=\"toggle\">Aç / Kapat (durum gösterir)</option>\n            <option value=\"call\">Tek dokunuşluk (sahne, betik, düğme)</option>\n            <option value=\"show\">Sadece göster (sensör vb.)</option>\n          </select>\n        </div>\n        <div><label>HA hizmeti</label><input type=\"text\" id=\"fSvc\" placeholder=\"light.toggle\" /></div>\n        <div><label>Öznitelik (isteğe bağlı)</label><input type=\"text\" id=\"fAttr\" placeholder=\"current_temperature\" /></div>\n        <div><label>Birim (isteğe bağlı)</label><input type=\"text\" id=\"fUnit\" maxlength=\"8\" placeholder=\"°C\" /></div>\n        <div class=\"full\">\n          <label style=\"display:flex;gap:8px;align-items:center;font-size:13px;color:#1e293b\">\n            <input type=\"checkbox\" id=\"fLong\" /> Yanlışlıkla basılmasın: yalnızca basılı tutunca çalışsın (kapı, garaj vb.)\n          </label>\n        </div>\n      </div>\n      <div class=\"status\" id=\"edStatus\"></div>\n      <div style=\"display:flex;gap:8px;margin-top:10px\">\n        <button class=\"btn\" id=\"edOk\" style=\"flex:1\">Tamam</button>\n        <button class=\"btn ghost\" id=\"edCancel\" style=\"flex:1\">Vazgeç</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- ============================ ÖZEL GÜNLER ============================ -->\n  <div id=\"paneD\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Özel günler <span class=\"muted\" id=\"dayCount\"></span></h2>\n        <button class=\"btn small\" id=\"dayAddBtn\">+ Gün ekle</button>\n      </div>\n      <div class=\"hint\" style=\"margin:0 0 10px\">Çerçeve her gün sabah 08:00'de o günün kutlamasını tam ekran gösterir (ekran kapalıysa açar). \"Teşekkürler\" düğmesine basılana kadar ekranda kalır; kapatılan kutlama aynı gün tekrar çıkmaz.</div>\n      <div id=\"dayList\"></div>\n      <button class=\"btn full\" id=\"daySaveBtn\" disabled style=\"margin-top:12px\">Çerçeveye kaydet</button>\n      <div class=\"status\" id=\"dayStatus\"></div>\n    </div>\n\n    <div class=\"card hidden\" id=\"dayEditor\">\n      <h2 id=\"dayEdTitle\">Yeni gün</h2>\n      <div class=\"form\">\n        <div class=\"full\"><label>Tür</label><select id=\"dType\"></select></div>\n        <div id=\"dNameBox\"><label id=\"dNameLbl\">İsim (isteğe bağlı)</label><input type=\"text\" id=\"dName\" maxlength=\"24\" /></div>\n        <div id=\"dHeadBox\"><label>Başlık (isteğe bağlı)</label><input type=\"text\" id=\"dHead\" maxlength=\"40\" /></div>\n        <div class=\"full\" id=\"dDateBox\">\n          <label>Tarih</label>\n          <div style=\"display:flex;gap:8px\">\n            <select id=\"dDay\" style=\"flex:1\"></select>\n            <select id=\"dMon\" style=\"flex:2\"></select>\n            <input type=\"number\" id=\"dYear\" placeholder=\"Yıl (isteğe bağlı)\" min=\"1900\" max=\"2100\" style=\"flex:2\" />\n          </div>\n          <div class=\"hint\" id=\"dDateHint\">Yıl yazarsanız ekranda yaş / kaçıncı yıl dönümü olduğu da görünür.</div>\n        </div>\n        <div class=\"full\">\n          <label>Kutlama melodisi</label>\n          <div style=\"display:flex;gap:8px\"><select id=\"dSnd\" style=\"flex:1\"></select><button class=\"btn small ghost\" id=\"dSndPlay\">Çal</button></div>\n          <div class=\"hint\">Melodileri \"Melodiler\" sekmesinde oluşturabilirsiniz. Çerçevede \"Ses\" açıksa ve sessiz saatler (23:00-07:00) dışındaysa çalar.</div>\n        </div>\n        <div class=\"full\">\n          <label>Mesaj (boşsa hazır mesaj kullanılır) <span class=\"muted\" id=\"dMsgCnt\"></span></label>\n          <textarea id=\"dMsg\" rows=\"3\" maxlength=\"150\" style=\"width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;font-family:inherit\"></textarea>\n        </div>\n      </div>\n      <div class=\"hint\" style=\"margin-top:10px\">Önizleme (çerçevedeki görünümün yaklaşık hali; çerçevede simgeler hareketli süzülür):</div>\n      <div id=\"dPrev\" style=\"position:relative;overflow:hidden;border-radius:10px;aspect-ratio:800/480;margin-top:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px\">\n        <span id=\"dPrevFl\" style=\"position:absolute;inset:0;pointer-events:none\"></span>\n        <div id=\"dPrevHero\" style=\"display:flex;gap:18px;align-items:center;z-index:1;line-height:0\"></div>\n        <div id=\"dPrevHead\" style=\"font-weight:700;color:#fff;text-align:center;z-index:1\"></div>\n        <div id=\"dPrevSub\" style=\"text-align:center;z-index:1;font-size:13px\"></div>\n        <div id=\"dPrevMsg\" style=\"text-align:center;max-width:82%;z-index:1;font-size:13px\"></div>\n        <div id=\"dPrevBtn\" style=\"margin-top:4px;padding:8px 26px;border-radius:12px;font-weight:600;font-size:14px;z-index:1\">Teşekkürler</div>\n      </div>\n      <div class=\"edbtns\" style=\"margin-top:12px\">\n        <button class=\"btn\" id=\"dOk\">Tamam</button>\n        <button class=\"btn ghost\" id=\"dTest\">Çerçevede önizle</button>\n        <button class=\"btn ghost\" id=\"dCancel\">İptal</button>\n      </div>\n      <div class=\"status\" id=\"dEdStatus\"></div>\n    </div>\n  </div>\n\n  <!-- ============================ MEKTUP ============================ -->\n  <div id=\"paneK\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Mektup gönder</h2>\n      <div class=\"hint\" style=\"margin:0 0 10px\">Yazdığınız mektup çerçevede zarf bildirimi olarak çıkar; zarfa dokunulunca dikey bir kâğıt olarak açılır ve yukarı aşağı kaydırılır. Çerçevenin ekranı kapalıysa uyandırılır.</div>\n      <div class=\"form\">\n        <div class=\"full\"><label>Kimden</label><input type=\"text\" id=\"mkFrom\" maxlength=\"24\" placeholder=\"Adınız\" autocomplete=\"off\" /></div>\n        <div class=\"full\">\n          <label>Mektup <span class=\"muted\" id=\"mkCnt\"></span></label>\n          <textarea id=\"mkText\" rows=\"10\" placeholder=\"Sevgili ...\" style=\"width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;line-height:1.5;font-family:inherit\"></textarea>\n        </div>\n      </div>\n      <button class=\"btn full\" id=\"mkSend\" disabled style=\"margin-top:10px\">Mektubu gönder</button>\n      <div class=\"status\" id=\"mkStatus\"></div>\n      <div class=\"hint\">Emoji ve çerçeve yazı tipinde bulunmayan simgeler gönderirken çıkarılır. Çerçevede en çok 12 mektup saklanır; yenisi gelince en eskisi silinir.</div>\n    </div>\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Çerçevedeki mektuplar <span class=\"muted\" id=\"mkListCnt\"></span></h2>\n        <div style=\"display:flex;gap:6px\">\n          <button class=\"btn small danger\" id=\"mkClear\" disabled>Hepsini sil</button>\n          <button class=\"btn small ghost\" id=\"mkRefresh\">Yenile</button>\n        </div>\n      </div>\n      <div id=\"mkList\"></div>\n      <div class=\"status\" id=\"mkListStatus\"></div>\n    </div>\n  </div>\n\n  <!-- ============================ SİSTEM ============================ -->\n  <div id=\"paneS\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Sistem durumu <span class=\"muted\" style=\"font-weight:400\">· geçmiş grafiği için bir satıra dokunun</span></h2>\n      <div id=\"sysStats\"></div>\n      <div class=\"status\" id=\"sysNote\"></div>\n    </div>\n    <div class=\"card\">\n      <h2>Ayarlar</h2>\n      <div class=\"ctl\">\n        <div class=\"nm\">Slayt süresi</div>\n        <select id=\"sysPeriod\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Ekran parlaklığı</div>\n        <input type=\"range\" id=\"sysBright\" min=\"10\" max=\"100\" step=\"5\" value=\"100\" />\n        <div class=\"v\" id=\"sysBrightV\">%100</div>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Aktif ekran <span class=\"muted\" style=\"font-weight:400\">· şu an gösterilen</span></div>\n        <select id=\"sysScreen\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Açılış ekranı <span class=\"muted\" style=\"font-weight:400\">· açılışta ve boşta dönülen</span></div>\n        <select id=\"sysDefScreen\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Çerçeve</div>\n        <button class=\"btn danger\" id=\"sysRestart\">Yeniden başlat</button>\n      </div>\n      <div class=\"status\" id=\"sysCtlStatus\"></div>\n    </div>\n    <div class=\"card\">\n      <h2>Uçak radarı haritası</h2>\n      <div class=\"muted\" style=\"margin-bottom:8px\">Çerçevedeki radar ekranının \"Harita\" görünümü için arka plan oluşturur ve çerçeveye yükler (bir kez yeterli). Merkez evinizin konumudur.</div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Merkez (enlem, boylam)</div>\n        <input type=\"number\" id=\"mapLat\" step=\"0.0001\" placeholder=\"enlem\" />\n        <input type=\"number\" id=\"mapLon\" step=\"0.0001\" placeholder=\"boylam\" />\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Yarıçap (km)</div>\n        <input type=\"number\" id=\"mapR\" min=\"5\" max=\"400\" step=\"1\" value=\"50\" />\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Harita stili</div>\n        <select id=\"mapStyle\">\n          <option value=\"dark\">Koyu gri (şehir adlı) - önerilen</option>\n          <option value=\"darknl\">Koyu gri (etiketsiz)</option>\n          <option value=\"street\">Renkli sokak haritası (Esri) - canlı</option>\n          <option value=\"topo\">Renkli arazi / topoğrafya (Esri) - canlı</option>\n          <option value=\"satlbl\">Uydu + yer adları (Esri) - canlı</option>\n          <option value=\"sat\">Uydu (Esri)</option>\n          <option value=\"osm\">Standart (OpenStreetMap)</option>\n        </select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Karartma</div>\n        <input type=\"range\" id=\"mapDim\" min=\"0\" max=\"70\" step=\"5\" value=\"0\" />\n        <div class=\"v\" id=\"mapDimV\">%0</div>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Canlılık (renk doygunluğu)</div>\n        <input type=\"range\" id=\"mapVib\" min=\"0\" max=\"100\" step=\"5\" value=\"0\" />\n        <div class=\"v\" id=\"mapVibV\">%0</div>\n      </div>\n      <div style=\"text-align:center;margin:10px 0\"><canvas id=\"mapCv\" width=\"376\" height=\"376\" style=\"width:260px;height:260px;border-radius:50%;background:#0b1220\"></canvas></div>\n      <div style=\"display:flex;gap:8px\">\n        <button class=\"btn ghost\" id=\"mapPreview\" style=\"flex:1\">Önizle</button>\n        <button class=\"btn\" id=\"mapSend\" style=\"flex:1\">Çerçeveye yükle</button>\n      </div>\n      <div class=\"status\" id=\"mapStatus\"></div>\n      <div class=\"muted\" style=\"margin-top:6px;font-size:12px\">Yarıçap, Home Assistant otomasyonundaki değerle (50) aynı olmalı; farklı yarıçap için yeniden oluşturup yükleyin. Harita verileri: Esri, HERE, Garmin, © OpenStreetMap katkıcıları.</div>\n    </div>\n  </div>\n\n  <!-- ============================ MELODİLER ============================ -->\n  <div id=\"paneM\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Melodilerim <span class=\"muted\" id=\"melCount\"></span></h2>\n        <button class=\"btn small\" id=\"melAddBtn\">+ Yeni melodi</button>\n      </div>\n      <div class=\"hint\" style=\"margin:0 0 10px\">Burada oluşturduğunuz melodiler çerçevenin SD kartına kaydedilir. Özel Günler'de bir kutlamaya atayabilir ya da buradan çerçevede çaldırabilirsiniz. Çerçevedeki buzzer küçük ve tek sesli: orta/tiz notalar (oktav 5-7) en iyi duyulur. Tarayıcıdaki dinleme yalnızca fikir verir, gerçek ses farklı olabilir.</div>\n      <div id=\"melList\"></div>\n      <button class=\"btn full\" id=\"melSaveBtn\" disabled style=\"margin-top:12px\">Çerçeveye kaydet</button>\n      <div class=\"status\" id=\"melStatus\"></div>\n    </div>\n\n    <div class=\"card hidden\" id=\"melEditor\">\n      <h2 id=\"melEdTitle\">Yeni melodi</h2>\n      <div class=\"form\">\n        <div class=\"full\"><label>Melodi adı</label><input type=\"text\" id=\"mName\" maxlength=\"20\" placeholder=\"Örn. Bizim şarkı\" /></div>\n        <div class=\"full\"><label>Tempo: <b id=\"mBpmV\">120</b> (dakikada vuruş)</label><input type=\"range\" id=\"mBpm\" min=\"30\" max=\"300\" step=\"5\" value=\"120\" style=\"width:100%\" /></div>\n      </div>\n      <div class=\"hint\" style=\"margin-top:12px\">Notalar. Dokunarak seçin; yeni nota seçili notanın arkasına eklenir (seçim yoksa sona). Nota seçiliyken süre ve oktav değişirse o notaya da uygulanır.</div>\n      <div class=\"chips\" id=\"mChips\"></div>\n      <div class=\"hint\" id=\"mInfo\" style=\"margin:0 0 8px\"></div>\n\n      <div class=\"muted\" style=\"margin:6px 0 4px\">Süre</div>\n      <div class=\"seg\" id=\"mDurs\"></div>\n      <div class=\"muted\" style=\"margin:10px 0 4px\">Oktav (4 çok kısık, 5-7 önerilir)</div>\n      <div class=\"seg\" id=\"mOcts\"></div>\n      <div class=\"edbtns\">\n        <button class=\"btn small ghost\" id=\"mDot\">Noktalı (1,5 kat)</button>\n        <button class=\"btn small ghost\" id=\"mRest\">+ Es (sessizlik)</button>\n        <button class=\"btn small ghost\" id=\"mDel\">⌫ Sil</button>\n        <button class=\"btn small ghost\" id=\"mClear\">Temizle</button>\n      </div>\n\n      <div class=\"piano\" id=\"mPiano\"></div>\n\n      <div class=\"edbtns\">\n        <button class=\"btn\" id=\"mOk\">Tamam</button>\n        <button class=\"btn ghost\" id=\"mListen\">▶ Tarayıcıda dinle</button>\n        <button class=\"btn ghost\" id=\"mPlayFrame\">🔊 Çerçevede çal</button>\n        <button class=\"btn ghost\" id=\"mCancel\">İptal</button>\n      </div>\n      <div class=\"status\" id=\"mStatus\"></div>\n\n      <details style=\"margin-top:10px\">\n        <summary class=\"muted\" style=\"cursor:pointer\">RTTTL metni (isteğe bağlı: kopyalama / içe aktarma)</summary>\n        <textarea class=\"mono\" id=\"mText\" rows=\"4\" style=\"margin-top:6px\"></textarea>\n        <button class=\"btn small ghost\" id=\"mImport\" style=\"margin-top:6px\">Metinden yükle</button>\n      </details>\n    </div>\n  </div>\n\n  <!-- ============================ TAVLA ============================ -->\n  <!-- ============================ OYUNLAR ============================ -->\n  <div id=\"paneG\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Oyunlar</h2>\n      <div class=\"hint\" style=\"margin:0 0 12px\">Çerçeveyle karşılıklı oynayacağın bir oyun seç.</div>\n      <div class=\"gm-list\">\n      <button class=\"gm\" id=\"gmTv\"><span class=\"gm-ic\" style=\"background:#0b1220;color:#fbbf24\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M19.78,3H11.22C10.55,3 10,3.55 10,4.22V8H16V14H19.78C20.45,14 21,13.45 21,12.78V4.22C21,3.55 20.45,3 19.78,3M12.44,6.67C11.76,6.67 11.21,6.12 11.21,5.44C11.21,4.76 11.76,4.21 12.44,4.21A1.23,1.23 0 0,1 13.67,5.44C13.67,6.12 13.12,6.67 12.44,6.67M18.56,12.78C17.88,12.79 17.33,12.24 17.32,11.56C17.31,10.88 17.86,10.33 18.54,10.32C19.22,10.31 19.77,10.86 19.78,11.56C19.77,12.23 19.23,12.77 18.56,12.78M18.56,6.67C17.88,6.68 17.33,6.13 17.32,5.45C17.31,4.77 17.86,4.22 18.54,4.21C19.22,4.2 19.77,4.75 19.78,5.44C19.78,6.12 19.24,6.66 18.56,6.67M4.22,10H12.78A1.22,1.22 0 0,1 14,11.22V19.78C14,20.45 13.45,21 12.78,21H4.22C3.55,21 3,20.45 3,19.78V11.22C3,10.55 3.55,10 4.22,10M8.5,14.28C7.83,14.28 7.28,14.83 7.28,15.5C7.28,16.17 7.83,16.72 8.5,16.72C9.17,16.72 9.72,16.17 9.72,15.5A1.22,1.22 0 0,0 8.5,14.28M5.44,11.22C4.77,11.22 4.22,11.77 4.22,12.44A1.22,1.22 0 0,0 5.44,13.66C6.11,13.66 6.66,13.11 6.66,12.44V12.44C6.66,11.77 6.11,11.22 5.44,11.22M11.55,17.33C10.88,17.33 10.33,17.88 10.33,18.55C10.33,19.22 10.88,19.77 11.55,19.77A1.22,1.22 0 0,0 12.77,18.55H12.77C12.77,17.88 12.23,17.34 11.56,17.33H11.55Z\"/></svg></span><span class=\"gm-tx\"><b>Tavla</b><i>İki kişilik, çerçeveyle karşılıklı</i></span><span class=\"gm-ch\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z\"/></svg></span></button>\n      <button class=\"gm\" id=\"gmAm\"><span class=\"gm-ic\" style=\"background:#0a1f36;color:#7dd3fc\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M2,11L4.05,11.1C4.3,8.83 5.5,6.85 7.25,5.56L6.13,3.84C5.86,3.36 6,2.75 6.5,2.47C7,2.2 7.59,2.36 7.87,2.84L8.8,4.66C9.78,4.24 10.86,4 12,4C13.14,4 14.22,4.24 15.2,4.66L16.13,2.84C16.41,2.36 17,2.2 17.5,2.47C18,2.75 18.14,3.36 17.87,3.84L16.75,5.56C18.5,6.85 19.7,8.83 19.95,11.1L22,11A1,1 0 0,1 23,12A1,1 0 0,1 22,13L19.95,12.9C19.7,15.17 18.5,17.15 16.75,18.44L17.87,20.16C18.14,20.64 18,21.25 17.5,21.53C17,21.8 16.41,21.64 16.13,21.16L15.2,19.34C14.22,19.76 13.14,20 12,20C10.86,20 9.78,19.76 8.8,19.34L7.87,21.16C7.59,21.64 7,21.8 6.5,21.53C6,21.25 5.86,20.64 6.13,20.16L7.25,18.44C5.5,17.15 4.3,15.17 4.05,12.9L2,13A1,1 0 0,1 1,12A1,1 0 0,1 2,11M9.07,11.35C9.2,10.74 9.53,10.2 10,9.79L8.34,7.25C7.11,8.19 6.27,9.6 6.05,11.2L9.07,11.35M12,9C12.32,9 12.62,9.05 12.9,9.14L14.28,6.45C13.58,6.16 12.81,6 12,6C11.19,6 10.42,6.16 9.72,6.45L11.1,9.14C11.38,9.05 11.68,9 12,9M14.93,11.35L17.95,11.2C17.73,9.6 16.89,8.19 15.66,7.25L14,9.79C14.47,10.2 14.8,10.74 14.93,11.35M14.93,12.65C14.8,13.26 14.47,13.8 14,14.21L15.66,16.75C16.89,15.81 17.73,14.4 17.95,12.8L14.93,12.65M12,15C11.68,15 11.38,14.95 11.09,14.86L9.72,17.55C10.42,17.84 11.19,18 12,18C12.81,18 13.58,17.84 14.28,17.55L12.91,14.86C12.62,14.95 12.32,15 12,15M9.07,12.65L6.05,12.8C6.27,14.4 7.11,15.81 8.34,16.75L10,14.21C9.53,13.8 9.2,13.26 9.07,12.65Z\"/></svg></span><span class=\"gm-tx\"><b>Amiral Battı</b><i>İki kişilik, çerçeveyle karşılıklı</i></span><span class=\"gm-ch\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z\"/></svg></span></button>\n      <button class=\"gm\" id=\"gmDm\"><span class=\"gm-ic\" style=\"background:#14281e;color:#86efac\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"5.5\" y=\"2.5\" width=\"13\" height=\"19\" rx=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M5.5 12h13\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"9.5\" cy=\"7\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"14.5\" cy=\"7\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"9.5\" cy=\"17\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"17\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"14.5\" cy=\"17\" r=\"1.4\" fill=\"currentColor\"/></svg></span><span class=\"gm-tx\"><b>Domino</b><i>İki kişilik ya da 2-4 kişilik masa</i></span><span class=\"gm-ch\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z\"/></svg></span></button>\n      </div>\n    </div>\n  </div>\n\n  <div id=\"paneT\" class=\"hidden\">\n    <div class=\"gbar\"><button class=\"btn small ghost\" id=\"gbT\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z\"/></svg> Oyunlar</button><b>Tavla</b></div>\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Tavla <span class=\"muted\" id=\"tvTurn\"></span></h2>\n        <button class=\"btn small ghost\" id=\"tvNew\">Yeni oyun</button>\n      </div>\n      <div class=\"hint\" id=\"tvMsg\" style=\"margin:0 0 8px\"></div>\n      <div id=\"tvBoard\"></div>\n      <div class=\"tvrow\">\n        <div id=\"tvDice\" style=\"display:flex;gap:8px\"></div>\n        <button class=\"btn\" id=\"tvRoll\" disabled>Zar At</button>\n      </div>\n      <div class=\"hint\" id=\"tvHint\" style=\"margin-top:10px\"></div>\n      <div class=\"status\" id=\"tvStatus\"></div>\n      <div class=\"hint\" style=\"margin-top:6px\">Sen siyahsın ve tahta senin gözünden görünür (evin sağ altta). Çerçevedeki oyuncu beyazdır. Normal tavla kuralları: kırılan taş önce girer, tüm taşlar eve gelince toplanır, mümkünse iki zar da oynanır. Hamle geri alınmaz.</div>\n    </div>\n  </div>\n\n  <!-- ============================ AMİRAL BATTI ============================ -->\n  <div id=\"paneA\" class=\"hidden\">\n    <div class=\"gbar\"><button class=\"btn small ghost\" id=\"gbA\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z\"/></svg> Oyunlar</button><b>Amiral Battı</b></div>\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Amiral Battı <span class=\"muted\" id=\"amTurn\"></span></h2>\n        <button class=\"btn small ghost\" id=\"amNew\">Yeni oyun</button>\n      </div>\n      <div class=\"hint\" id=\"amMsg\" style=\"margin:0 0 8px\"></div>\n      <div class=\"amgrid\">\n        <div>\n          <div class=\"muted\" style=\"margin-bottom:4px\">Rakip denizi <span id=\"amOppN\"></span></div>\n          <div id=\"amOpp\"></div>\n          <div class=\"tvrow\">\n            <button class=\"btn\" id=\"amFire\" disabled>Ateş</button>\n            <button class=\"btn ghost\" id=\"amShuf\" disabled>Filomu karıştır</button>\n          </div>\n        </div>\n        <div>\n          <div class=\"muted\" style=\"margin-bottom:4px\">Filom</div>\n          <div id=\"amOwn\"></div>\n          <div class=\"muted\" style=\"margin:10px 0 2px\">Rakip filosu</div>\n          <div id=\"amFleet\"></div>\n          <div class=\"muted\" style=\"margin:8px 0 2px\">Benim filom</div>\n          <div id=\"amFleetMe\"></div>\n        </div>\n      </div>\n      <div class=\"hint\" id=\"amHint\" style=\"margin-top:10px\"></div>\n      <div class=\"status\" id=\"amStatus\"></div>\n      <div class=\"hint\" style=\"margin-top:6px\">Sen kart tarafındaki oyuncusun, çerçevedeki oyuncu karşı taraf. Her sırada tek atış (isabet de sırayı geçirir). Rakibin gemilerini yalnızca vurdukça görürsün. İlk atıştan önce filonu istediğin kadar karıştırabilirsin. Oyun durumu çerçevenin belleğindedir; çerçeve yeniden başlarsa oyun silinir.</div>\n    </div>\n  </div>\n\n  <!-- ============================ DOMİNO ============================ -->\n  <div id=\"paneO\" class=\"hidden\">\n    <div class=\"gbar\"><button class=\"btn small ghost\" id=\"gbO\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z\"/></svg> Oyunlar</button><b>Domino</b></div>\n    <div class=\"card\" style=\"padding:8px\"><div class=\"edbtns\" style=\"margin:0\"><button class=\"btn small\" id=\"dmModeC\">İki kişilik (klasik)</button><button class=\"btn small ghost\" id=\"dmModeT\">Masa (2-4 kişi)</button></div></div>\n    <div id=\"dmClassic\">\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Domino <span class=\"muted\" id=\"dmTurn\"></span></h2>\n        <div>\n          <button class=\"btn small ghost\" id=\"dmNew\">Yeni el</button>\n          <button class=\"btn small ghost\" id=\"dmReset\">Puanı sıfırla</button>\n        </div>\n      </div>\n      <div class=\"hint\" id=\"dmMsg\" style=\"margin:0 0 4px\"></div>\n      <div class=\"dmbar\"><span class=\"dmscore\" id=\"dmScore\"></span><span class=\"muted\" id=\"dmInfo\"></span></div>\n      <div class=\"muted\" style=\"margin-bottom:4px\">Zincir <span id=\"dmEnds\"></span></div>\n      <div id=\"dmChain\"></div>\n      <div class=\"muted\" style=\"margin:12px 0 4px\">Elim</div>\n      <div id=\"dmHand\"></div>\n      <div class=\"tvrow\">\n        <button class=\"btn\" id=\"dmLeft\" disabled>Sola oyna</button>\n        <button class=\"btn\" id=\"dmRight\" disabled>Sağa oyna</button>\n        <button class=\"btn ghost\" id=\"dmDraw\" disabled>Pazardan çek</button>\n      </div>\n      <div id=\"dmOppBox\" class=\"hidden\"><div class=\"muted\" style=\"margin:12px 0 4px\">Rakibin elinde kalanlar</div><div id=\"dmOpp\"></div></div>\n      <div class=\"hint\" id=\"dmHint\" style=\"margin-top:10px\"></div>\n      <div class=\"status\" id=\"dmStatus\"></div>\n      <div class=\"hint\" style=\"margin-top:6px\">Klasik iki kişilik domino: 28 taş, herkese 7, kalanı pazar. En büyük çifti olan başlar. Zincirin sol ya da sağ ucuna uyan taşı oyna; oynayacak taşın yoksa pazardan çek, pazar bittiyse pas otomatik geçer. İlk eli bitiren rakibin elindeki noktaları puan alır; iki taraf da oynayamazsa oyun tıkanır ve az noktalı kazanır (puan = fark). Puanlar \"Puanı sıfırla\"ya kadar toplanır. Oyun durumu çerçevenin belleğindedir; çerçeve yeniden başlarsa silinir.</div>\n    </div>\n    </div>\n    <div id=\"dmtBox\" class=\"hidden\"></div>\n    <div id=\"dmtInv\" class=\"card hidden\" style=\"padding:12px\"><div class=\"muted\" style=\"margin-bottom:6px\">Davet bağlantısı (HA olmayan oyuncular için)</div><div class=\"hint\" id=\"dmtInvLocal\" style=\"margin:0 0 8px\"></div><input type=\"text\" id=\"dmtInvUrl\" placeholder=\"Ev dışı adres (tünel): https://domino.alanadiniz.com/domino\" style=\"width:100%\" /><div class=\"edbtns\"><button class=\"btn small ghost\" id=\"dmtInvCopyL\">Ev içi bağlantıyı kopyala</button><button class=\"btn small\" id=\"dmtInvCopyR\">Ev dışı bağlantıyı kopyala</button></div><div class=\"status\" id=\"dmtInvSt\"></div><div class=\"muted\" style=\"margin:14px 0 6px\">Ev ağı olmadan: çerçevenin kendi hotspot ağı</div><div class=\"hint\" style=\"margin:0 0 8px\">Çerçeve ev ağından ayrılır ve kendi ağını açar (Wi-Fi şifresini değiştirmek gerekmez). Bu sırada çerçeve Home Assistant ile de konuşamaz. Çıkmak için çerçevede Domino > Masa lobisindeki sağ alt düğmeye (Hotspot çıkışı) basın ya da fişi çekip takın.</div><div class=\"edbtns\"><button class=\"btn small\" id=\"dmtHot\">Çerçeveyi hotspot moduna al</button></div><div class=\"status\" id=\"dmtHotSt\"></div></div>\n  </div>\n\n  <div class=\"card\" style=\"padding:12px\">\n    <div class=\"muted\" style=\"margin-bottom:6px\">Çerçeve bağlantısı</div>\n    <div style=\"display:flex;gap:8px\">\n      <input type=\"text\" id=\"frameUrl\" />\n      <select id=\"modeSel\" style=\"max-width:190px\">\n        <option value=\"auto\">Otomatik</option>\n        <option value=\"direct\">Doğrudan (ev ağı)</option>\n        <option value=\"ha\">HA üzerinden (uzaktan)</option>\n      </select>\n      <button class=\"btn small ghost\" id=\"saveUrl\">Kaydet</button>\n    </div>\n    <div class=\"hint\" id=\"connHint\"></div>\n  </div>\n</div>";
const SYS = [{"k": "cpu", "d": "sensor", "s": "CPU Kullanımı"}, {"k": "ram", "d": "sensor", "s": "RAM Kullanımı"}, {"k": "psram", "d": "sensor", "s": "PSRAM Kullanımı"}, {"k": "sdfree", "d": "sensor", "s": "SD Boş"}, {"k": "sdtot", "d": "sensor", "s": "SD Toplam"}, {"k": "period", "d": "number", "s": "Slayt Süresi"}, {"k": "bright", "d": "number", "s": "Ekran Parlaklığı"}, {"k": "restart", "d": "button", "s": "Yeniden Başlat"}, {"k": "screen", "d": "select", "s": "Aktif Ekran"}, {"k": "defscr", "d": "select", "s": "Açılış Ekranı"}, {"k": "delcur", "d": "button", "s": "Aktif Fotoğrafı Sil"}, {"k": "batt", "d": "sensor", "s": "Pil"}, {"k": "battv", "d": "sensor", "s": "Pil Gerilimi"}, {"k": "temp", "d": "sensor", "s": "ESP32 Sıcaklığı"}, {"k": "wifi", "d": "sensor", "s": "Wi-Fi Sinyali"}];

function pfInit(host, root, api) {
  "use strict";

  "use strict";
  var CFG = api.cfg();
  var DEFAULT_FRAME = String(CFG.frame_url || "").replace(/\/+$/, "");
  var PFX = CFG.shell_prefix || "picture_frame_";
  var MEDIA = CFG.media_folder || "picture_frame";
  var STOPPED = false;
  var ICONS = ["lightbulb", "lightbulb-outline", "ceiling-light", "lamp", "floor-lamp", "light-switch", "power-plug", "power", "toggle-switch", "fan", "air-conditioner", "radiator", "thermometer", "water-thermometer", "fire", "snowflake", "weather-night", "weather-sunny", "blinds", "blinds-open", "window-shutter", "garage", "garage-open", "door-open", "door-closed", "lock", "lock-open", "shield-home", "cctv", "doorbell", "bell", "bell-ring", "television", "speaker", "music", "play", "pause", "stop", "volume-high", "robot-vacuum", "washing-machine", "coffee-maker", "kettle", "water-boiler", "water-pump", "sprinkler", "flash", "solar-power", "battery", "home", "sofa", "bed-double", "shower", "toilet", "flower", "tree", "car-electric", "ev-station", "gate", "fridge", "stove", "wifi", "router", "access-point", "motion-sensor", "smoke-detector", "alarm-light", "run-fast", "account", "account-multiple", "weather-cloudy", "cog", "script-text", "play-circle", "gesture-tap", "information-outline", "help-circle-outline"];
  var MAX_CARDS = 18;

  function $(id) { return root.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  // ---------- çerçeve adresi ----------
  function loadFrame() {
    var v = "";
    try { v = localStorage.getItem("frame_url") || ""; } catch (e) {}
    return (v || DEFAULT_FRAME).replace(/\/+$/, "");
  }
  var FRAME = loadFrame();
  $("frameUrl").value = FRAME;
  var MODE = CFG.mode || "auto";
  try { MODE = localStorage.getItem("frame_mode") || MODE; } catch (e) {}
  $("modeSel").value = MODE;
  var useHA = (location.protocol === "https:");   // çözümlenene kadar varsayılan
  $("saveUrl").addEventListener("click", function () {
    var v = $("frameUrl").value.trim().replace(/\/+$/, "");
    if (!/^https?:\/\//.test(v)) { v = "http://" + v; }
    FRAME = v; $("frameUrl").value = v;
    MODE = $("modeSel").value;
    try { localStorage.setItem("frame_url", v); localStorage.setItem("frame_mode", MODE); } catch (e) {}
    resolveMode().then(function () { loadPhotos(); loadConfig(); });
  });
  function showMode() {
    $("connHint").textContent = useHA
      ? "Bağlantı: Home Assistant üzerinden (ev dışında da çalışır). Gerekli shell_command tanımları HA'da olmalı." + (FRAME ? "" : " Çerçeve adresi girilmemiş: doğrudan bağlantı (ev ağı) için adresi yazın.")
      : "Bağlantı: doğrudan çerçeveye (yalnızca ev ağında).";
  }
  function resolveMode() {
    if (MODE === "ha") { useHA = true; showMode(); return Promise.resolve(); }
    if (MODE === "direct") { useHA = false; showMode(); return Promise.resolve(); }
    if (location.protocol === "https:" || !FRAME) { useHA = true; showMode(); return Promise.resolve(); }
    return directFetch("/api/photos", {}, 2500).then(function (r) { useHA = !r.ok; }, function () { useHA = true; })
      .then(showMode);
  }

  // ---------- HA ----------
  function getHass() {
    return api.hass() || null;
  }

  function setStatus(el, msg, kind) { el.textContent = msg || ""; el.className = "status" + (kind ? " " + kind : ""); }

  function directFetch(path, opts, timeoutMs) {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, timeoutMs || 15000);
    opts = opts || {}; opts.signal = ctl.signal;
    return fetch(FRAME + path, opts).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }

  // ---- HA üzerinden: HA'daki shell_command'lar çerçeveye iç ağdan ulaşır ----
  function haShell(service, data, timeoutMs) {
    var hass = getHass();
    if (!hass) return Promise.reject(new Error("Home Assistant bağlantısı yok."));
    var call = hass.callWS({ type: "call_service", domain: "shell_command", service: service,
      service_data: data || {}, return_response: true });
    var timer;
    var tmo = new Promise(function (_, rej) { timer = setTimeout(function () { rej(new Error("zaman aşımı")); }, timeoutMs || 20000); });
    return Promise.race([call, tmo]).then(function (res) {
      clearTimeout(timer);
      var r = res && res.response;
      if (!r) throw new Error("HA yanıt döndürmedi (shell_command tanımı ve HA sürümü?)");
      if (r.returncode !== 0) throw new Error("komut hatası " + r.returncode + (r.stderr ? ": " + String(r.stderr).slice(0, 120) : " (çerçeve kapalı olabilir)"));
      return String(r.stdout || "");
    }, function (e) {
      clearTimeout(timer);
      var m = (e && e.message) ? e.message : String(e);
      if (/not found|Service/i.test(m)) m = "HA'da " + service + " tanımı yok (" + m + ")";
      throw new Error(m);
    });
  }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))); }
  function mkResp(text) {
    var t = String(text || "").trim();
    if (!t) throw new Error("çerçeve boş yanıt verdi");
    return { ok: true, status: 200,
      json: function () { try { return Promise.resolve(JSON.parse(t)); } catch (e) { return Promise.reject(e); } },
      text: function () { return Promise.resolve(t); } };
  }
  function haFetch(path, opts, ms) {
    var m = String(opts.method || "GET").toUpperCase(), u = path.split("?")[0];
    if (u === "/api/photos") return haShell((PFX + "api_photos"), {}, ms).then(mkResp);
    if (u === "/api/config" && m === "GET") return haShell((PFX + "api_config_get"), {}, ms).then(mkResp);
    if (u === "/api/config") return haShell((PFX + "api_config_set"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/special" && m === "GET") return haShell((PFX + "api_special_get"), {}, ms).then(mkResp);
    if (u === "/api/special") return haShell((PFX + "api_special_set"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/special_test") return haShell((PFX + "api_special_test"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/melodies" && m === "GET") return haShell((PFX + "api_melody_get"), {}, ms).then(mkResp);
    if (u === "/api/melodies") return haShell((PFX + "api_melody_set"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/melody_play") return haShell((PFX + "api_melody_play"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/tavla") return haShell((PFX + "api_tavla_get"), {}, ms).then(mkResp);
    if (u === "/api/tavla_act") return haShell((PFX + "api_tavla_act"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/amiral") return haShell((PFX + "api_amiral_get"), {}, ms).then(mkResp);
    if (u === "/api/amiral_act") return haShell((PFX + "api_amiral_act"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/dmt") return haShell((PFX + "api_dmt"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/hotspot") return haShell((PFX + "api_hotspot"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/letter") return haShell((PFX + "api_letter"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/domino") return haShell((PFX + "api_domino_get"), {}, ms).then(mkResp);
    if (u === "/api/domino_act") return haShell((PFX + "api_domino_act"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/delete") return haShell((PFX + "api_delete"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    if (u === "/api/order") return haShell((PFX + "api_order_set"), { b64: b64(String(opts.body || "")) }, ms).then(mkResp);
    return Promise.reject(new Error("HA modunda desteklenmiyor: " + u));
  }
  function frameFetch(path, opts, timeoutMs) {
    return useHA ? haFetch(path, opts || {}, timeoutMs) : directFetch(path, opts, timeoutMs);
  }

  // Küçük resimler: HA modunda base64 olarak çekilip blob'a çevrilir (en çok 2 eşzamanlı)
  var photoCache = {}, photoQ = [], photoBusy = 0, photoObs = null;
  function safeEnc(n) {
    return encodeURIComponent(n).replace(/[!'()*~]/g, function (c) { return "%" + c.charCodeAt(0).toString(16).toUpperCase(); });
  }
  function photoPump() {
    while (photoBusy < 2 && photoQ.length) { photoRun(photoQ.shift()); }
  }
  function photoRun(job) {
    photoBusy++;
    haShell((PFX + "api_photo"), { name: safeEnc(job.name) }, 40000).then(function (out) {
      var bin = atob(out.replace(/\s+/g, ""));
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([arr], { type: "image/jpeg" }));
      photoCache[job.name] = url;
      job.img.src = url;
    }).catch(function () { job.img.alt = "yüklenemedi"; }).then(function () { photoBusy--; photoPump(); });
  }
  function photoQueue(img, name) {
    if (photoCache[name]) { img.src = photoCache[name]; return; }
    photoQ.push({ img: img, name: name }); photoPump();
  }
  function setPhotoSrc(img, name) {
    if (!useHA) { img.src = FRAME + "/api/photo?name=" + encodeURIComponent(name); return; }
    if (photoCache[name]) { img.src = photoCache[name]; return; }
    if (!("IntersectionObserver" in window)) { photoQueue(img, name); return; }
    if (!photoObs) {
      photoObs = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { photoObs.unobserve(e.target); photoQueue(e.target, e.target.getAttribute("data-name")); }
        });
      }, { rootMargin: "200px" });
    }
    img.setAttribute("data-name", name); photoObs.observe(img);
  }

  // ---------- sekmeler ----------
  function showTab(which) {
    $("paneP").classList.toggle("hidden", which !== "p");
    $("paneC").classList.toggle("hidden", which !== "c");
    $("paneD").classList.toggle("hidden", which !== "d");
    $("paneS").classList.toggle("hidden", which !== "s");
    $("paneM").classList.toggle("hidden", which !== "m");
    $("paneT").classList.toggle("hidden", which !== "t");
    $("paneA").classList.toggle("hidden", which !== "a");
    $("paneO").classList.toggle("hidden", which !== "o");
    $("paneG").classList.toggle("hidden", which !== "g");
    $("paneK").classList.toggle("hidden", which !== "k");
    $("tabPhotos").classList.toggle("active", which === "p");
    $("tabCtrl").classList.toggle("active", which === "c");
    $("tabDays").classList.toggle("active", which === "d");
    $("tabSys").classList.toggle("active", which === "s");
    $("tabMel").classList.toggle("active", which === "m");
    $("tabGames").classList.toggle("active", which === "g" || which === "t" || which === "a" || which === "o");
    $("tabMk").classList.toggle("active", which === "k");
    if (which === "t") tvStart(); else tvStop();
    if (which === "a") amStart(); else amStop();
    if (which === "o") dmStart(); else dmStop();
    if (which === "k") mkShow();
    if (which === "c") loadConfig();
    if (which === "d") { renderDays(); if (!dLoaded) loadDays(); }
    if (which === "s") sysShow();
    if (which === "m") { renderMels(); if (!mLoaded) loadMels(); }
  }
  $("tabPhotos").addEventListener("click", function () { showTab("p"); });
  $("tabCtrl").addEventListener("click", function () { showTab("c"); });
  $("tabDays").addEventListener("click", function () { showTab("d"); });
  $("tabSys").addEventListener("click", function () { showTab("s"); });
  $("tabMel").addEventListener("click", function () { showTab("m"); });
  $("tabGames").addEventListener("click", function () { showTab("g"); });
  $("gmTv").addEventListener("click", function () { showTab("t"); });
  $("gmAm").addEventListener("click", function () { showTab("a"); });
  $("gmDm").addEventListener("click", function () { showTab("o"); });
  $("gbT").addEventListener("click", function () { showTab("g"); });
  $("gbA").addEventListener("click", function () { showTab("g"); });
  $("gbO").addEventListener("click", function () { showTab("g"); });
  $("tabMk").addEventListener("click", function () { showTab("k"); });
  // =====================================================================
  //  MEKTUP: karttan çerçeveye uzun yazı (çerçevede zarf bildirimi)
  // =====================================================================
  var MK_MAX = 4000, mkBusy = false, mkConf = 0, mkConfTm = null;
  function mkBytes(s) { try { return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length; } }
  function mkApi(obj, ms) {
    return frameFetch("/api/letter", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(obj) }, ms || 15000).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j || {} }; });
    }).then(function (x) {
      if (!x.ok || x.j.error) throw new Error(x.j.error || "çerçeve reddetti");
      return x.j;
    });
  }
  function mkCount() {
    var t = $("mkText").value, n = mkBytes(t), over = n > MK_MAX;
    $("mkCnt").textContent = "· " + t.length + " karakter" + (over ? " · çok uzun, kısaltın" : "");
    $("mkSend").disabled = mkBusy || !t.trim() || over;
  }
  function mkDate(d, h) {
    if (!d || d < 19000101) return "";
    var s = String(d), t = s.slice(6, 8) + "." + s.slice(4, 6) + "." + s.slice(0, 4);
    if (h >= 0) { var hh = ("0" + Math.floor(h / 100)).slice(-2), mm = ("0" + (h % 100)).slice(-2); t += " " + hh + ":" + mm; }
    return t;
  }
  function mkRender(list) {
    var box = $("mkList"); box.innerHTML = "";
    $("mkListCnt").textContent = list.length ? "(" + list.length + ")" : "";
    $("mkClear").disabled = !list.length;
    if (!list.length) { var e = document.createElement("div"); e.className = "muted"; e.style.padding = "8px 0"; e.textContent = "Çerçevede mektup yok."; box.appendChild(e); return; }
    list.forEach(function (x) {
      var row = document.createElement("div"); row.className = "row";
      var info = document.createElement("div"); info.className = "info";
      var t = document.createElement("div"); t.className = "t"; t.textContent = (x.r ? "" : "● ") + (x.f || "Mektup");
      if (!x.r) t.style.color = "#be123c";
      var s = document.createElement("div"); s.className = "s"; s.textContent = [mkDate(x.d, x.h), x.p].filter(Boolean).join(" · ");
      info.appendChild(t); info.appendChild(s);
      var acts = document.createElement("div"); acts.className = "acts";
      var del = document.createElement("button"); del.className = "btn small danger"; del.textContent = "Sil";
      del.addEventListener("click", function () {
        del.disabled = true;
        mkApi({ a: "del", i: x.i }).then(function () { setTimeout(mkLoad, 700); }, function (er) { setStatus($("mkListStatus"), "Silinemedi: " + er.message, "err"); del.disabled = false; });
      });
      acts.appendChild(del); row.appendChild(info); row.appendChild(acts); box.appendChild(row);
    });
  }
  function mkLoad() {
    setStatus($("mkListStatus"), "Yükleniyor...");
    mkApi({ a: "list" }, 12000).then(function (j) { mkRender(j.l || []); setStatus($("mkListStatus"), ""); },
      function (e) { setStatus($("mkListStatus"), "Liste alınamadı: " + e.message, "err"); });
  }
  function mkSend() {
    var from = $("mkFrom").value.trim(), text = $("mkText").value.replace(/\r/g, "").trim();
    if (!text || mkBusy) return;
    try { localStorage.setItem("pf_mk_from", from); } catch (e) { }
    mkBusy = true; mkCount(); setStatus($("mkStatus"), "Gönderiliyor...");
    mkApi({ a: "send", f: from, m: text }, 20000).then(function () {
      $("mkText").value = ""; setStatus($("mkStatus"), "Mektup çerçeveye gönderildi", "ok"); setTimeout(mkLoad, 1200);
    }, function (e) { setStatus($("mkStatus"), "Gönderilemedi: " + e.message, "err"); }).then(function () { mkBusy = false; mkCount(); });
  }
  function mkShow() {
    var f = $("mkFrom");
    if (!f.value) {
      var v = "";
      try { v = localStorage.getItem("pf_mk_from") || ""; } catch (e) { }
      if (!v) { var h = getHass(); if (h && h.user && h.user.name) v = String(h.user.name).split(" ")[0]; }
      f.value = v.slice(0, 24);
    }
    mkCount(); mkLoad();
  }
  $("mkText").addEventListener("input", mkCount);
  $("mkSend").addEventListener("click", mkSend);
  $("mkRefresh").addEventListener("click", mkLoad);
  $("mkClear").addEventListener("click", function () {
    var b = $("mkClear");
    if (!mkConf) {
      mkConf = 1; b.textContent = "Emin misin?";
      mkConfTm = setTimeout(function () { mkConf = 0; b.textContent = "Hepsini sil"; }, 3000);
      return;
    }
    clearTimeout(mkConfTm); mkConf = 0; b.textContent = "Hepsini sil";
    mkApi({ a: "clear" }).then(function () { setTimeout(mkLoad, 700); }, function (e) { setStatus($("mkListStatus"), "Silinemedi: " + e.message, "err"); });
  });

  // =====================================================================
  //  FOTOĞRAFLAR
  // =====================================================================
  var preparedBlob = null;

  // ---------- görsel düzenleyici (kırp / yakınlaştır / döndür / ayar) ----------
  var EW = 800, EH = 480;
  var ed = { src: null, iw: 0, ih: 0, rot: 0, flip: false, zoom: 1, ox: 0, oy: 0, br: 100, ct: 100, sat: 100 };
  var edCv = $("edCanvas"), edCx = edCv.getContext("2d");
  var filterOK = ("filter" in edCx);
  var edPending = false;
  if (!filterOK) { Array.prototype.forEach.call(root.querySelectorAll(".edf"), function (e) { e.classList.add("hidden"); }); }

  function edDims() { return (ed.rot % 2) ? { w: ed.ih, h: ed.iw } : { w: ed.iw, h: ed.ih }; }
  function edBase(cover) { var d = edDims(); return cover ? Math.max(EW / d.w, EH / d.h) : Math.min(EW / d.w, EH / d.h); }
  function edClamp() {
    var d = edDims(), sc = edBase(true) * ed.zoom;
    var mx = d.w * sc / 2 + EW / 2 - 80, my = d.h * sc / 2 + EH / 2 - 80;
    ed.ox = Math.max(-mx, Math.min(mx, ed.ox));
    ed.oy = Math.max(-my, Math.min(my, ed.oy));
  }
  function edRender(ctx) {
    ctx.save();
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, EW, EH);
    if (ed.src) {
      var sc = edBase(true) * ed.zoom;
      if (filterOK) ctx.filter = "brightness(" + ed.br + "%) contrast(" + ed.ct + "%) saturate(" + ed.sat + "%)";
      ctx.translate(EW / 2 + ed.ox, EH / 2 + ed.oy);
      ctx.scale(ed.flip ? -1 : 1, 1);
      ctx.rotate(ed.rot * Math.PI / 2);
      ctx.scale(sc, sc);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(ed.src, -ed.iw / 2, -ed.ih / 2, ed.iw, ed.ih);
    }
    ctx.restore();
  }
  function edDraw() {
    if (edPending) return;
    edPending = true;
    requestAnimationFrame(function () { edPending = false; edRender(edCx); });
  }
  function edSync() {
    $("edZoom").value = Math.round(ed.zoom * 100); $("edZoomV").textContent = "%" + Math.round(ed.zoom * 100);
    $("edBr").value = ed.br; $("edBrV").textContent = "%" + ed.br;
    $("edCt").value = ed.ct; $("edCtV").textContent = "%" + ed.ct;
    $("edSat").value = ed.sat; $("edSatV").textContent = "%" + ed.sat;
  }
  function edReset() { ed.rot = 0; ed.flip = false; ed.zoom = 1; ed.ox = 0; ed.oy = 0; ed.br = 100; ed.ct = 100; ed.sat = 100; edSync(); edDraw(); }
  function edZoomAt(newZoom, px, py) {      // px,py: kadraj merkezine göre nokta (nokta sabit kalır)
    newZoom = Math.max(0.5, Math.min(4, newZoom));
    var r = newZoom / ed.zoom;
    ed.ox = px - (px - ed.ox) * r; ed.oy = py - (py - ed.oy) * r;
    ed.zoom = newZoom; edClamp(); edSync(); edDraw();
  }
  function edClose() {
    ed.src = null; $("imgEditor").classList.add("hidden"); $("sendBtn").disabled = true;
    $("fileInput").value = ""; preparedBlob = null;
  }

  $("fileInput").addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    setStatus($("upStatus"), "Görsel yükleniyor...");
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, src = img, k = Math.min(1, 3200 / Math.max(w, h));
      if (k < 1) {                         // çok büyük fotoğrafı akıcı olması için küçült
        var c = document.createElement("canvas");
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        src = c; w = c.width; h = c.height;
      }
      URL.revokeObjectURL(img.src);
      ed.src = src; ed.iw = w; ed.ih = h;
      edReset();
      $("imgEditor").classList.remove("hidden");
      $("sendBtn").disabled = false;
      setStatus($("upStatus"), "Kadrajı ayarlayın, sonra “Çerçeveye Gönder”e basın.");
    };
    img.onerror = function () { setStatus($("upStatus"), "Hata: Görsel okunamadı", "err"); };
    img.src = URL.createObjectURL(file);
  });

  // sürükle / yakınlaştır
  var edPtrs = {}, edPinch = null;
  function edCount() { return Object.keys(edPtrs).length; }
  function edDist() { var k = Object.keys(edPtrs), a = edPtrs[k[0]], b = edPtrs[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }
  edCv.addEventListener("pointerdown", function (e) {
    if (!ed.src) return;
    edCv.setPointerCapture(e.pointerId);
    edPtrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    edCv.classList.add("drag");
    if (edCount() === 2) edPinch = { d: edDist(), z: ed.zoom };
  });
  edCv.addEventListener("pointermove", function (e) {
    var p = edPtrs[e.pointerId];
    if (!p) return;
    var rect = edCv.getBoundingClientRect(), k = EW / rect.width;
    if (edCount() === 1) {
      ed.ox += (e.clientX - p.x) * k; ed.oy += (e.clientY - p.y) * k;
      edClamp(); edDraw();
    }
    p.x = e.clientX; p.y = e.clientY;
    if (edCount() === 2 && edPinch) {
      var ks = Object.keys(edPtrs), a = edPtrs[ks[0]], b = edPtrs[ks[1]];
      var cx = ((a.x + b.x) / 2 - rect.left - rect.width / 2) * k, cy = ((a.y + b.y) / 2 - rect.top - rect.height / 2) * k;
      edZoomAt(edPinch.z * edDist() / edPinch.d, cx, cy);
    }
  });
  function edUp(e) { delete edPtrs[e.pointerId]; edPinch = null; if (!edCount()) edCv.classList.remove("drag"); }
  edCv.addEventListener("pointerup", edUp);
  edCv.addEventListener("pointercancel", edUp);
  edCv.addEventListener("wheel", function (e) {
    if (!ed.src) return;
    e.preventDefault();
    var rect = edCv.getBoundingClientRect(), k = EW / rect.width;
    edZoomAt(ed.zoom * Math.exp(-e.deltaY * 0.0015), (e.clientX - rect.left - rect.width / 2) * k, (e.clientY - rect.top - rect.height / 2) * k);
  }, { passive: false });

  $("edZoom").addEventListener("input", function () { edZoomAt(Number($("edZoom").value) / 100, 0, 0); });
  $("edBr").addEventListener("input", function () { ed.br = Number($("edBr").value); edSync(); edDraw(); });
  $("edCt").addEventListener("input", function () { ed.ct = Number($("edCt").value); edSync(); edDraw(); });
  $("edSat").addEventListener("input", function () { ed.sat = Number($("edSat").value); edSync(); edDraw(); });
  $("edRotL").addEventListener("click", function () { ed.rot = (ed.rot + 3) % 4; ed.ox = ed.oy = 0; edClamp(); edDraw(); });
  $("edRotR").addEventListener("click", function () { ed.rot = (ed.rot + 1) % 4; ed.ox = ed.oy = 0; edClamp(); edDraw(); });
  $("edFlip").addEventListener("click", function () { ed.flip = !ed.flip; edDraw(); });
  $("edFill").addEventListener("click", function () { ed.zoom = 1; ed.ox = ed.oy = 0; edSync(); edDraw(); });
  $("edFit").addEventListener("click", function () { ed.zoom = edBase(false) / edBase(true); ed.ox = ed.oy = 0; edSync(); edDraw(); });
  $("edReset").addEventListener("click", edReset);
  $("edCancelImg").addEventListener("click", function () { edClose(); setStatus($("upStatus"), ""); });

  // Seçili kadrajı 800x480 JPEG'e dönüştür (boyutlandırma burada otomatik yapılır)
  function edToBlob() {
    return new Promise(function (resolve, reject) {
      var c = document.createElement("canvas");
      c.width = EW; c.height = EH;
      edRender(c.getContext("2d"));
      c.toBlob(function (b) { b ? resolve(b) : reject(new Error("Görsel işlenemedi")); }, "image/jpeg", 0.88);
    });
  }

  // Eski yol: önce HA'ya yükle, sonra shell_command ile çerçeveye aktar
  function uploadViaHA(fileName) {
    var hass = getHass();
    if (!hass) return Promise.reject(new Error("Home Assistant bağlantısı yok."));
    var fd = new FormData();
    fd.append("media_content_id", "media-source://media_source/local/" + MEDIA);
    fd.append("file", preparedBlob, fileName);
    setStatus($("upStatus"), "1/2 Home Assistant'a yükleniyor...");
    return hass.fetchWithAuth("/api/media_source/local_source/upload", { method: "POST", body: fd }).then(function (res) {
      if (!res.ok) throw new Error("HA yükleme hatası: " + res.status);
      setStatus($("upStatus"), "2/2 Çerçeve SD kartına aktarılıyor...");
      return hass.callService("shell_command", (PFX + "esp_yukle"), { dosya_adi: fileName });
    });
  }

  $("sendBtn").addEventListener("click", function () {
    if (!ed.src) return;
    $("sendBtn").disabled = true;
    var fileName = "foto_" + Date.now() + ".jpg";
    setStatus($("upStatus"), "Görsel 800x480 olarak hazırlanıyor...");
    edToBlob().then(function (blob) {
      preparedBlob = blob;
      var fd = new FormData();
      fd.append("file", preparedBlob, fileName);
      setStatus($("upStatus"), "Çerçeveye gönderiliyor (" + Math.round(blob.size / 1024) + " KB)...");
      return (useHA ? Promise.reject(new Error("ha")) : directFetch("/upload", { method: "POST", body: fd }, 60000).then(function (r) {
        if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
        return "direct";
      }));
    }).catch(function (e) {
      // Doğrudan bağlanılamadı (https/ağ/CORS): eski yola düş
      return uploadViaHA(fileName).then(function () { return "ha"; });
    }).then(function (how) {
      setStatus($("upStatus"), how === "direct" ? "Tamamlandı! Fotoğraf çerçeveye kaydedildi." : "Tamamlandı (Home Assistant üzerinden). Listede birkaç saniye içinde görünür.", "ok");
      edClose();
      setTimeout(loadPhotos, 1500);
    }).catch(function (err) {
      setStatus($("upStatus"), "Aktarım başarısız: " + err.message, "err");
      $("sendBtn").disabled = !ed.src;
    });
  });


  // ---------- Uçak radarı haritası (çerçeve: radar_map_<km>.jpg, 376x376, yuvarlak) ----------
  var MAP_S = 376, MAP_RPX = 180;
  // CARTO artık API anahtarı istiyor (anahtarsız karolara "API KEY REQUIRED" damgası basıyor): anahtarsız kaynaklar kullanılır.
  function esriDark(layer) { return function (z, x, y) { return "https://" + (((x + y) & 1) ? "server" : "services") + ".arcgisonline.com/ArcGIS/rest/services/Canvas/" + layer + "/MapServer/tile/" + z + "/" + y + "/" + x; }; }
  function esriStd(layer) { return function (z, x, y) { return "https://" + (((x + y) & 1) ? "server" : "services") + ".arcgisonline.com/ArcGIS/rest/services/" + layer + "/MapServer/tile/" + z + "/" + y + "/" + x; }; }
  var MAP_STYLES = {
    dark:   { dim: 0,  attr: "Esri, HERE, Garmin, © OpenStreetMap", layers: [esriDark("World_Dark_Gray_Base"), esriDark("World_Dark_Gray_Reference")] },
    darknl: { dim: 0,  attr: "Esri, HERE, Garmin, © OpenStreetMap", layers: [esriDark("World_Dark_Gray_Base")] },
    street: { dim: 25, vib: 30, attr: "© Esri, HERE, Garmin, © OpenStreetMap", layers: [esriStd("World_Street_Map")] },
    topo:   { dim: 25, vib: 30, attr: "© Esri, HERE, Garmin, USGS",           layers: [esriStd("World_Topo_Map")] },
    satlbl: { dim: 15, vib: 25, attr: "© Esri",                               layers: [esriStd("World_Imagery"), esriStd("Reference/World_Boundaries_and_Places")] },
    osm:    { dim: 35, vib: 20, attr: "© OpenStreetMap",                     layers: [function (z, x, y) { return "https://tile.openstreetmap.org/" + z + "/" + x + "/" + y + ".png"; }] },
    sat:    { dim: 20, vib: 25, attr: "© Esri",                              layers: [function (z, x, y) { return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + y + "/" + x; }] }
  };
  function mapLoadTile(url) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = url;
    });
  }
  function mapRender() {
    var lat = parseFloat($("mapLat").value), lon = parseFloat($("mapLon").value), rng = parseFloat($("mapR").value);
    if (!(isFinite(lat) && isFinite(lon) && lat > -85 && lat < 85 && lon >= -180 && lon <= 180)) return Promise.reject(new Error("Enlem/boylam geçersiz"));
    if (!(rng >= 5 && rng <= 400)) return Promise.reject(new Error("Yarıçap 5-400 km olmalı"));
    rng = Math.round(rng);
    var st = MAP_STYLES[$("mapStyle").value] || MAP_STYLES.dark;
    var dim = Number($("mapDim").value) || 0;
    var vib = Number($("mapVib").value) || 0;
    var ppk = MAP_RPX / rng;                                   // ekranda piksel / km
    var cosl = Math.cos(lat * Math.PI / 180), bestZ = 8, bestErr = 1e9;
    for (var z = 3; z <= 16; z++) {
      var nat = 1000 / (156543.03392 * cosl / Math.pow(2, z));  // 256px karoda piksel / km
      var err = Math.abs(Math.log(ppk / nat));
      if (err < bestErr) { bestErr = err; bestZ = z; }
    }
    var Z = bestZ, n = Math.pow(2, Z);
    var nativePpk = 1000 / (156543.03392 * cosl / n);
    var k = ppk / nativePpk;                                    // karo pikseli -> ekran pikseli
    var sn = Math.sin(lat * Math.PI / 180);
    var cx = (lon + 180) / 360 * n * 256;
    var cy = (0.5 - Math.log((1 + sn) / (1 - sn)) / (4 * Math.PI)) * n * 256;
    var half = (MAP_S / 2) / k;
    var x0 = Math.floor((cx - half) / 256), x1 = Math.floor((cx + half) / 256);
    var y0 = Math.max(0, Math.floor((cy - half) / 256)), y1 = Math.min(n - 1, Math.floor((cy + half) / 256));
    // her katman (taban, etiket) için karoları indir; katmanlar sırayla üst üste çizilir
    var layerJobs = st.layers.map(function (urlFn) {
      var jobs = [];
      for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) (function (tx, ty) {
        var wx = ((tx % n) + n) % n;
        jobs.push(mapLoadTile(urlFn(Z, wx, ty)).then(function (im) { return { im: im, tx: tx, ty: ty }; }));
      })(tx, ty);
      return Promise.all(jobs);
    });
    return Promise.all(layerJobs).then(function (layers) {
      var total = 0, okc = 0;
      var cv = $("mapCv"), g = cv.getContext("2d");
      g.fillStyle = "#0b1220"; g.fillRect(0, 0, MAP_S, MAP_S);
      layers.forEach(function (tiles, li) {
        tiles.forEach(function (t) {
          total++;
          if (!t.im) return;
          okc++;
          g.drawImage(t.im, (t.tx * 256 - cx) * k + MAP_S / 2, (t.ty * 256 - cy) * k + MAP_S / 2, 256 * k + 0.6, 256 * k + 0.6);
        });
      });
      if (!okc) throw new Error("Harita karoları indirilemedi (internet/engelleme?)");
      if (vib > 0) {                                           // canlılık: doygunluk + hafif kontrast artışı
        var im = g.getImageData(0, 0, MAP_S, MAP_S), px = im.data, sat = 1 + vib / 40, con = 1 + vib / 250;
        for (var i = 0; i < px.length; i += 4) {
          var r = px[i], gg = px[i + 1], b = px[i + 2], l = 0.299 * r + 0.587 * gg + 0.114 * b;
          r = (l + (r - l) * sat - 128) * con + 128; gg = (l + (gg - l) * sat - 128) * con + 128; b = (l + (b - l) * sat - 128) * con + 128;
          px[i] = r < 0 ? 0 : r > 255 ? 255 : r; px[i + 1] = gg < 0 ? 0 : gg > 255 ? 255 : gg; px[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
        }
        g.putImageData(im, 0, 0);
      }
      if (dim > 0) { g.fillStyle = "rgba(0,0,0," + (dim / 100) + ")"; g.fillRect(0, 0, MAP_S, MAP_S); }
      // yuvarlak maske (köşeler sayfa rengi)
      g.save(); g.fillStyle = "#0b1220"; g.beginPath(); g.rect(0, 0, MAP_S, MAP_S); g.arc(MAP_S / 2, MAP_S / 2, MAP_S / 2, 0, Math.PI * 2, true); g.fill("evenodd"); g.restore();
      g.fillStyle = "rgba(255,255,255,.6)"; g.font = "9px sans-serif"; g.textAlign = "center"; g.fillText(st.attr, MAP_S / 2, MAP_S - 12);
      return { range: rng, missing: total - okc };
    });
  }
  function mapToBlob() {
    return new Promise(function (resolve, reject) {
      try { $("mapCv").toBlob(function (b) { b ? resolve(b) : reject(new Error("Görsel işlenemedi (tarayıcı haritayı okumayı engelledi)")); }, "image/jpeg", 0.86); }
      catch (e) { reject(new Error("Tarayıcı haritayı okumayı engelledi (CORS)")); }
    });
  }
  function mapUploadViaHA(blob, target) {
    var hass = getHass();
    if (!hass) return Promise.reject(new Error("Home Assistant bağlantısı yok."));
    var tmp = target.replace(".jpg", "_" + Date.now() + ".jpg");
    var fd = new FormData();
    fd.append("media_content_id", "media-source://media_source/local/" + MEDIA);
    fd.append("file", blob, tmp);
    return hass.fetchWithAuth("/api/media_source/local_source/upload", { method: "POST", body: fd }).then(function (res) {
      if (!res.ok) throw new Error("HA yükleme hatası: " + res.status);
      return hass.callService("shell_command", (PFX + "esp_yukle_ad"), { dosya_adi: tmp, hedef_ad: target });
    });
  }
  function mapInit() {
    try {
      var sv = JSON.parse(localStorage.getItem("pfMap") || "null");
      if (sv) { $("mapLat").value = sv.lat; $("mapLon").value = sv.lon; $("mapR").value = sv.r || 50; $("mapStyle").value = sv.st || "dark"; $("mapDim").value = sv.dim || 0; $("mapVib").value = sv.vib || 0; }
    } catch (e) {}
    if (!$("mapLat").value) {
      var h = getHass();
      var z = h && h.states && h.states["zone.home"];
      if (z && z.attributes) { $("mapLat").value = z.attributes.latitude; $("mapLon").value = z.attributes.longitude; }
    }
    $("mapDimV").textContent = "%" + $("mapDim").value;
    $("mapVibV").textContent = "%" + $("mapVib").value;
  }
  function mapSave() {
    try { localStorage.setItem("pfMap", JSON.stringify({ lat: $("mapLat").value, lon: $("mapLon").value, r: $("mapR").value, st: $("mapStyle").value, dim: $("mapDim").value, vib: $("mapVib").value })); } catch (e) {}
  }
  $("mapStyle").addEventListener("change", function () {
    var s = MAP_STYLES[$("mapStyle").value];
    $("mapDim").value = s.dim; $("mapDimV").textContent = "%" + s.dim;
    $("mapVib").value = s.vib || 0; $("mapVibV").textContent = "%" + (s.vib || 0);
  });
  $("mapVib").addEventListener("input", function () { $("mapVibV").textContent = "%" + $("mapVib").value; });
  $("mapDim").addEventListener("input", function () { $("mapDimV").textContent = "%" + $("mapDim").value; });
  $("mapPreview").addEventListener("click", function () {
    setStatus($("mapStatus"), "Harita indiriliyor...");
    mapSave();
    mapRender().then(function (r) { setStatus($("mapStatus"), "Önizleme hazır (" + r.range + " km)" + (r.missing ? " - " + r.missing + " karo eksik" : ""), "ok"); })
      .catch(function (e) { setStatus($("mapStatus"), e.message, "err"); });
  });
  $("mapSend").addEventListener("click", function () {
    $("mapSend").disabled = true;
    setStatus($("mapStatus"), "Harita hazırlanıyor...");
    mapSave();
    var target = "";
    mapRender().then(function (r) {
      target = "radar_map_" + r.range + ".jpg";
      return mapToBlob();
    }).then(function (blob) {
      setStatus($("mapStatus"), "Çerçeveye gönderiliyor (" + Math.round(blob.size / 1024) + " KB)...");
      var fd = new FormData();
      fd.append("file", blob, target);
      var viaDirect = useHA ? Promise.reject(new Error("ha")) : directFetch("/upload?name=" + target, { method: "POST", body: fd }, 60000).then(function (r) {
        if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
        return "direct";
      });
      return viaDirect.catch(function () { return mapUploadViaHA(blob, target).then(function () { return "ha"; }); });
    }).then(function (how) {
      setStatus($("mapStatus"), "Tamamlandı: " + target + (how === "ha" ? " (Home Assistant üzerinden)" : "") + ". Çerçevede Radar > Harita'yı seçin.", "ok");
    }).catch(function (e) {
      setStatus($("mapStatus"), "Başarısız: " + e.message, "err");
    }).then(function () { $("mapSend").disabled = false; });
  });
  mapInit();
  setTimeout(mapInit, 2000);   // HA paneli geç hazırlanırsa evin konumunu sonradan doldur

  var photoNames = [], sortMode = false, orderDirty = false, dragFrom = -1;

  function markDirty(v) { orderDirty = v; $("sortSave").disabled = !v; }

  function renderPhotos() {
    var grid = $("photoGrid");
    grid.innerHTML = "";
    grid.classList.toggle("sorting", sortMode);
    photoQ.length = 0;
    $("photoCount").textContent = "(" + photoNames.length + ")";
    photoNames.forEach(function (name, i) {
      var d = document.createElement("div");
      d.className = "thumb";
      d.innerHTML = '<img loading="lazy" alt="" draggable="false">' +
        '<div class="name">' + esc(name) + '</div>' +
        (sortMode ? '<span class="badge">' + (i + 1) + '</span><button class="mv l" title="Bir öne">◀</button><button class="mv r" title="Bir sona">▶</button>'
                  : '<button class="del" title="Sil">✕</button>');
      setPhotoSrc(d.querySelector("img"), name);
      if (sortMode) {
        d.draggable = true;
        d.addEventListener("dragstart", function (e) { dragFrom = i; try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", name); } catch (x) {} });
        d.addEventListener("dragover", function (e) { e.preventDefault(); d.classList.add("over"); });
        d.addEventListener("dragleave", function () { d.classList.remove("over"); });
        d.addEventListener("drop", function (e) { e.preventDefault(); d.classList.remove("over"); moveItem(dragFrom, i); });
        d.querySelector(".mv.l").addEventListener("click", function () { moveItem(i, i - 1); });
        d.querySelector(".mv.r").addEventListener("click", function () { moveItem(i, i + 1); });
      } else {
        d.querySelector(".del").addEventListener("click", function () { deletePhoto(name, d); });
      }
      grid.appendChild(d);
    });
  }

  function moveItem(from, to) {
    if (from < 0 || to < 0 || from >= photoNames.length || to >= photoNames.length || from === to) return;
    var it = photoNames.splice(from, 1)[0];
    photoNames.splice(to, 0, it);
    markDirty(true); renderPhotos();
  }

  function loadPhotos() {
    setStatus($("listStatus"), "Yükleniyor...");
    frameFetch("/api/photos", {}, 12000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      photoNames = (j.photos || []).slice();
      markDirty(false);
      renderPhotos();
      setStatus($("listStatus"), photoNames.length ? "" : "Çerçevede fotoğraf yok.");
    }).catch(function (e) {
      photoNames = []; renderPhotos();
      setStatus($("listStatus"), "Çerçeveye bağlanılamadı (" + e.message + ").", "err");
    });
  }
  $("refreshBtn").addEventListener("click", function () {
    if (orderDirty && !confirm("Kaydedilmemiş sıra değişikliği var. Yine de yenilensin mi?")) return;
    loadPhotos();
  });

  $("sortBtn").addEventListener("click", function () {
    if (sortMode && orderDirty && !confirm("Kaydedilmemiş sıra değişikliği atılsın mı?")) return;
    sortMode = !sortMode;
    $("sortBar").classList.toggle("hidden", !sortMode);
    $("sortBtn").textContent = sortMode ? "Bitti" : "Sırala";
    if (!sortMode) loadPhotos(); else { markDirty(false); renderPhotos(); }
  });
  $("sortShuffle").addEventListener("click", function () {
    for (var i = photoNames.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = photoNames[i]; photoNames[i] = photoNames[j]; photoNames[j] = t; }
    markDirty(true); renderPhotos();
  });
  $("sortReverse").addEventListener("click", function () { photoNames.reverse(); markDirty(true); renderPhotos(); });
  $("sortAz").addEventListener("click", function () { photoNames.sort(function (a, b) { return a.localeCompare(b, "tr"); }); markDirty(true); renderPhotos(); });
  function postOrder(body, okMsg) {
    $("sortSave").disabled = true;
    setStatus($("listStatus"), "Kaydediliyor...");
    return frameFetch("/api/order", { method: "POST", headers: { "Content-Type": "text/plain" }, body: body }, 20000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        setStatus($("listStatus"), okMsg, "ok");
      });
    });
  }
  $("sortSave").addEventListener("click", function () {
    postOrder(photoNames.join("\n"), "Sıra kaydedildi; çerçeve bu sırayla gösterecek.").then(function () { markDirty(false); })
      .catch(function (e) { $("sortSave").disabled = false; setStatus($("listStatus"), "Kaydedilemedi: " + e.message, "err"); });
  });
  $("sortDefault").addEventListener("click", function () {
    if (!confirm("Sıra yükleme sırasına (ada göre) döndürülsün mü?")) return;
    postOrder("", "Varsayılan sıraya dönüldü.").then(function () { loadPhotos(); })
      .catch(function (e) { setStatus($("listStatus"), "Başarısız: " + e.message, "err"); });
  });

  function deletePhoto(name, el) {
    if (!confirm(name + " silinsin mi?")) return;
    setStatus($("listStatus"), "Siliniyor...");
    frameFetch("/api/delete", { method: "POST", headers: { "Content-Type": "text/plain" }, body: name }, 15000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        if (photoCache[name]) { URL.revokeObjectURL(photoCache[name]); delete photoCache[name]; }
        photoNames = photoNames.filter(function (n) { return n !== name; });
        renderPhotos();
        setStatus($("listStatus"), "Silindi.", "ok");
      });
    }).catch(function (e) { setStatus($("listStatus"), "Silinemedi: " + e.message, "err"); });
  }


  // =====================================================================
  //  SİSTEM  (veriler doğrudan Home Assistant'tan; çerçeveye istek gitmez)
  // =====================================================================
  var SYS_DEFS = {
    cpu:    { d: "sensor", s: "CPU Kullanımı" },
    ram:    { d: "sensor", s: "RAM Kullanımı" },
    psram:  { d: "sensor", s: "PSRAM Kullanımı" },
    sdfree: { d: "sensor", s: "SD Boş" },
    sdtot:  { d: "sensor", s: "SD Toplam" },
    period: { d: "number", s: "Slayt Süresi" },
    bright: { d: "number", s: "Ekran Parlaklığı" },
    restart:{ d: "button", s: "Yeniden Başlat" },
    screen: { d: "select", s: "Aktif Ekran" },
    defscr: { d: "select", s: "Açılış Ekranı" },
    delcur: { d: "button", s: "Aktif Fotoğrafı Sil" },
    batt:   { d: "sensor", s: "Pil" },
    battv:  { d: "sensor", s: "Pil Gerilimi" },
    temp:   { d: "sensor", s: "ESP32 Sıcaklığı" },
    wifi:   { d: "sensor", s: "Wi-Fi Sinyali" }
  };
  var SYS_PERIODS = [[5, "5 sn"], [10, "10 sn"], [15, "15 sn"], [30, "30 sn"], [60, "1 dk"], [300, "5 dk"], [600, "10 dk"]];
  var sysIds = {}, sysTimer = null, sysDrag = false;

  function trl(x) { return String(x || "").toLocaleLowerCase("tr"); }
  // Varlığı görünen adının sonuna göre bul ("<cihaz adı> CPU Kullanımı")
  function sysFind(key) {
    var hass = getHass();
    if (!hass || !hass.states) return null;
    var ov = CFG.entities && CFG.entities[key];
    if (ov) return hass.states[ov] ? ov : null;
    var cached = sysIds[key];
    if (cached && hass.states[cached]) return cached;
    var def = SYS_DEFS[key], want = trl(def.s), found = null, pool;
    if (CFG.device && hass.entities) {
      pool = Object.keys(hass.entities).filter(function (id) { return hass.entities[id].device_id === CFG.device && hass.states[id]; });
    } else { pool = Object.keys(hass.states); }
    pool.sort().some(function (id) {
      if (id.indexOf(def.d + ".") !== 0) return false;
      var fn = trl(hass.states[id].attributes && hass.states[id].attributes.friendly_name);
      if (fn === want || (fn.length > want.length && fn.slice(-want.length - 1) === " " + want)) { found = id; return true; }
      return false;
    });
    if (found) sysIds[key] = found;
    return found;
  }
  function sysNum(key) {
    var id = sysFind(key), hass = getHass();
    if (!id) return null;
    var v = parseFloat(hass.states[id].state);
    return isNaN(v) ? null : v;
  }
  function moreInfo(entityId) {
    host.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: entityId } }));
  }
  function meterColor(p) { return p >= 90 ? "#dc2626" : (p >= 70 ? "#f59e0b" : "#22c55e"); }
  function battColor(p) { return p < 15 ? "#dc2626" : (p < 30 ? "#f59e0b" : "#22c55e"); }   // pilde düşük = kötü
  function tempColor(t) { return t >= 80 ? "#dc2626" : (t >= 70 ? "#f59e0b" : "#22c55e"); }   // çip sıcaklığı: yüksek = kötü

  var SYS_ROWS = [
    { key: "cpu", name: "CPU", more: "cpu" },
    { key: "ram", name: "RAM (dahili)", more: "ram" },
    { key: "psram", name: "PSRAM", more: "psram" },
    { key: "sd", name: "SD kart", more: "sdfree" },
    { key: "batt", name: "Pil", more: "batt" },
    { key: "temp", name: "ESP32 sıcaklığı", more: "temp" },
    { key: "wifi", name: "Wi-Fi sinyali", more: "wifi" }
  ];
  function sysBuild() {
    var box = $("sysStats");
    if (box.children.length) return;
    SYS_ROWS.forEach(function (r) {
      var d = document.createElement("div");
      d.className = "stat"; d.id = "st_" + r.key; d.title = "Geçmiş grafiğini aç";
      d.innerHTML = '<div class="top"><span class="nm">' + esc(r.name) + '</span><span class="val">—</span></div>' +
        '<div class="meter"><i></i></div><div class="sub"></div>';
      d.addEventListener("click", function () { var id = sysFind(r.more); if (id) moreInfo(id); });
      box.appendChild(d);
    });
    var sel = $("sysPeriod");
    SYS_PERIODS.forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; sel.appendChild(o); });
  }
  function sysSetRow(key, valTxt, pct, sub, col) {
    var el = $("st_" + key);
    el.querySelector(".val").textContent = valTxt;
    var bar = el.querySelector(".meter > i");
    if (pct === null) { bar.style.width = "0"; } else { bar.style.width = Math.max(0, Math.min(100, pct)) + "%"; bar.style.background = col || meterColor(pct); }
    el.querySelector(".sub").textContent = sub || "";
  }
  function fmtGB(v) { return v.toLocaleString("tr", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " GB"; }

  // HA "select" varlığının seçeneklerini ve geçerli değerini bir <select>'e yansıt
  function sysSyncSelect(key, el, missing) {
    var hass = getHass(), id = sysFind(key);
    if (!id) { missing.push(SYS_DEFS[key].s); el.disabled = true; return; }
    el.disabled = false;
    var st = hass.states[id], opts = (st.attributes && st.attributes.options) || [];
    if (el.options.length !== opts.length || opts.some(function (o, i) { return el.options[i].value !== o; })) {
      el.innerHTML = "";
      opts.forEach(function (o) { var op = document.createElement("option"); op.value = o; op.textContent = o; el.appendChild(op); });
    }
    if (root.activeElement !== el && opts.indexOf(st.state) >= 0) el.value = st.state;
  }
  function sysRefresh() {
    var hass = getHass();
    if (!hass || !hass.states) { setStatus($("sysNote"), "Home Assistant bağlantısı yok.", "err"); return; }
    var missing = [];
    ["cpu", "ram", "psram"].forEach(function (k) {
      var v = sysNum(k);
      if (!sysFind(k)) missing.push(SYS_DEFS[k].s);
      sysSetRow(k, v === null ? "—" : "%" + Math.round(v), v);
    });
    var free = sysNum("sdfree"), tot = sysNum("sdtot");
    if (!sysFind("sdfree")) missing.push("SD Boş");
    if (free !== null && tot !== null && tot > 0) {
      var used = tot - free, pct = used / tot * 100;
      sysSetRow("sd", "%" + Math.round(pct) + " dolu", pct, "Boş " + fmtGB(free) + " / Toplam " + fmtGB(tot));
    } else { sysSetRow("sd", "—", null, "Ölçüm henüz yok (açılıştan ~20 sn sonra gelir)"); }

    // Pil: yüzde + gerilim (HA'da "Pil" ve "Pil Gerilimi" sensörleri)
    if (!sysFind("batt")) missing.push(SYS_DEFS.batt.s);
    var bp = sysNum("batt"), bgv = sysNum("battv");
    if (bp !== null) {
      sysSetRow("batt", "%" + Math.round(bp),  bp,
        bgv !== null ? bgv.toLocaleString("tr", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " V" : "", battColor(bp));
    } else { sysSetRow("batt", "—", null, "Ölçüm yok (pil ölçümü kapalı ya da bağlantı eksik)"); }

    // ESP32 çip sıcaklığı (°C); çubuk 40–90 °C arasını gösterir
    if (!sysFind("temp")) missing.push(SYS_DEFS.temp.s);
    var tc = sysNum("temp");
    if (tc !== null) {
      sysSetRow("temp", Math.round(tc) + " °C", (tc - 40) / 50 * 100,
        tc >= 80 ? "Çok sıcak: havalandırmayı kontrol edin" : (tc >= 70 ? "Sıcak" : "Normal"), tempColor(tc));
    } else { sysSetRow("temp", "—", null, "Ölçüm yok (yeni yazılım yüklenmemiş olabilir)"); }

    // Wi-Fi sinyal gücü (dBm): -60 ve üstü çok iyi, -70 ve üstü iyi, -80 ve üstü orta; çubuk -100..-40 dBm arasını gösterir
    if (!sysFind("wifi")) missing.push(SYS_DEFS.wifi.s);
    var wr = sysNum("wifi");
    if (wr !== null) {
      sysSetRow("wifi", Math.round(wr) + " dBm", (wr + 100) / 60 * 100,
        wr >= -60 ? "Çok iyi" : (wr >= -70 ? "İyi" : (wr >= -80 ? "Orta" : "Zayıf: çerçeveyi modeme yaklaştırın")),
        wr >= -70 ? "#22c55e" : (wr >= -80 ? "#f59e0b" : "#dc2626"));
    } else { sysSetRow("wifi", "—", null, "Ölçüm yok (yeni yazılım yüklenmemiş olabilir)"); }

    var pid = sysFind("period");
    if (!pid) missing.push(SYS_DEFS.period.s);
    else if (root.activeElement !== $("sysPeriod")) {
      var pv = parseFloat(hass.states[pid].state);
      if (!isNaN(pv)) {
        var best = 0, bd = 1e9;
        SYS_PERIODS.forEach(function (p, i) { var d = Math.abs(p[0] - pv); if (d < bd) { bd = d; best = i; } });
        $("sysPeriod").selectedIndex = best;
      }
    }
    var bid = sysFind("bright");
    if (!bid) missing.push(SYS_DEFS.bright.s);
    else if (!sysDrag) {
      var bv = parseFloat(hass.states[bid].state);
      if (!isNaN(bv)) { $("sysBright").value = bv; $("sysBrightV").textContent = "%" + Math.round(bv); }
    }
    sysSyncSelect("screen", $("sysScreen"), missing);
    sysSyncSelect("defscr", $("sysDefScreen"), missing);
    if (!sysFind("delcur")) missing.push(SYS_DEFS.delcur.s);
    $("delCurBtn").disabled = !sysFind("delcur");
    if (!sysFind("restart")) missing.push(SYS_DEFS.restart.s);
    $("sysPeriod").disabled = !pid; $("sysBright").disabled = !bid; $("sysRestart").disabled = !sysFind("restart");
    setStatus($("sysNote"), missing.length ? "HA'da bulunamayan varlıklar: " + missing.join(", ") + ". Çerçeve yazılımını güncelleyip HA'da cihazı yenileyin." : "", missing.length ? "err" : "");
  }
  function sysShow() {
    sysBuild(); sysRefresh();
    if (!sysTimer) sysTimer = setInterval(function () {
      if (STOPPED || !host.isConnected || $("paneS").classList.contains("hidden")) { clearInterval(sysTimer); sysTimer = null; return; }
      sysRefresh();
    }, 2000);
  }
  function sysCall(domain, service, data) {
    var hass = getHass();
    if (!hass) return Promise.reject(new Error("HA bağlantısı yok"));
    return hass.callService(domain, service, data);
  }
  $("sysPeriod").addEventListener("change", function () {
    var id = sysFind("period"); if (!id) return;
    sysCall("number", "set_value", { entity_id: id, value: Number($("sysPeriod").value) }).then(function () {
      setStatus($("sysCtlStatus"), "Slayt süresi güncellendi.", "ok");
    }, function (e) { setStatus($("sysCtlStatus"), "Hata: " + e.message, "err"); });
  });
  $("sysBright").addEventListener("input", function () { sysDrag = true; $("sysBrightV").textContent = "%" + $("sysBright").value; });
  $("sysBright").addEventListener("change", function () {
    var id = sysFind("bright"); sysDrag = false; if (!id) return;
    sysCall("number", "set_value", { entity_id: id, value: Number($("sysBright").value) }).then(function () {
      setStatus($("sysCtlStatus"), "Parlaklık güncellendi.", "ok");
    }, function (e) { setStatus($("sysCtlStatus"), "Hata: " + e.message, "err"); });
  });
  function sysBindSelect(key, el, okMsg) {
    el.addEventListener("change", function () {
      var id = sysFind(key); if (!id) return;
      sysCall("select", "select_option", { entity_id: id, option: el.value }).then(function () {
        setStatus($("sysCtlStatus"), okMsg + ": " + el.value, "ok");
      }, function (e) { setStatus($("sysCtlStatus"), "Hata: " + e.message, "err"); });
    });
  }
  sysBindSelect("screen", $("sysScreen"), "Çerçeve ekranı değişti");
  sysBindSelect("defscr", $("sysDefScreen"), "Açılış ekranı ayarlandı");
  $("delCurBtn").addEventListener("click", function () {
    var id = sysFind("delcur"); if (!id) { setStatus($("listStatus"), "HA'da \"Aktif Fotoğrafı Sil\" düğmesi bulunamadı.", "err"); return; }
    if (!confirm("Çerçevede şu an görünen fotoğraf silinsin mi?")) return;
    setStatus($("listStatus"), "Siliniyor...");
    sysCall("button", "press", { entity_id: id }).then(function () {
      setTimeout(loadPhotos, 1800);
      setStatus($("listStatus"), "Aktif fotoğraf silme komutu gönderildi.", "ok");
    }, function (e) { setStatus($("listStatus"), "Silinemedi: " + e.message, "err"); });
  });
  $("sysRestart").addEventListener("click", function () {
    var id = sysFind("restart"); if (!id) return;
    if (!confirm("Çerçeve yeniden başlatılsın mı?")) return;
    sysCall("button", "press", { entity_id: id }).then(function () {
      setStatus($("sysCtlStatus"), "Yeniden başlatma komutu gönderildi.", "ok");
    }, function (e) { setStatus($("sysCtlStatus"), "Hata: " + e.message, "err"); });
  });

  // =====================================================================
  //  KONTROLLER
  // =====================================================================
  var cards = [];
  var editIndex = -1;       // -1 = yeni
  var dirty = false;

  var TOGGLE = { light: "light.toggle", switch: "switch.toggle", input_boolean: "input_boolean.toggle", fan: "fan.toggle",
    cover: "cover.toggle", automation: "automation.toggle", climate: "climate.toggle", humidifier: "humidifier.toggle",
    media_player: "media_player.toggle", siren: "siren.toggle", valve: "valve.toggle", group: "homeassistant.toggle", lock: "lock.toggle" };
  var CALL = { scene: "scene.turn_on", script: "script.turn_on", button: "button.press", input_button: "input_button.press", vacuum: "vacuum.start" };
  var DEF_ICON = { light: "lightbulb", switch: "toggle-switch", input_boolean: "toggle-switch", fan: "fan", climate: "radiator", cover: "blinds",
    lock: "lock", scene: "play-circle", script: "script-text", button: "gesture-tap", input_button: "gesture-tap", media_player: "speaker",
    person: "account", device_tracker: "account", binary_sensor: "motion-sensor", automation: "cog", vacuum: "robot-vacuum", sensor: "thermometer" };

  function domainOf(e) { return String(e).split(".")[0]; }
  function guess(entity) {
    var d = domainOf(entity);
    var o = { kind: "show", svc: "", icon: DEF_ICON[d] || "information-outline" };
    if (TOGGLE[d]) { o.kind = "toggle"; o.svc = TOGGLE[d]; }
    else if (CALL[d]) { o.kind = "call"; o.svc = CALL[d]; }
    return o;
  }

  // simge listesi
  (function () {
    var sel = $("fIcon");
    ICONS.forEach(function (n) { var o = document.createElement("option"); o.value = n; o.textContent = n; sel.appendChild(o); });
  })();

  function fillEntityList() {
    var hass = getHass();
    var dl = $("entityList");
    dl.innerHTML = "";
    if (!hass || !hass.states) return;
    Object.keys(hass.states).sort().forEach(function (id) {
      var o = document.createElement("option");
      o.value = id;
      var fn = hass.states[id].attributes && hass.states[id].attributes.friendly_name;
      if (fn) o.label = fn;
      dl.appendChild(o);
    });
  }

  function showEntityState() {
    var hass = getHass(), e = $("fEntity").value.trim();
    var el = $("entityState");
    if (hass && hass.states && hass.states[e]) {
      var st = hass.states[e];
      el.textContent = "Şu anki durum: " + st.state + (st.attributes.unit_of_measurement ? " " + st.attributes.unit_of_measurement : "") +
        (st.attributes.friendly_name ? "  •  " + st.attributes.friendly_name : "");
    } else {
      el.textContent = e ? "Bu varlık Home Assistant'ta bulunamadı (yine de ekleyebilirsiniz)." : "";
    }
  }

  $("fEntity").addEventListener("change", function () {
    var e = $("fEntity").value.trim();
    var hass = getHass();
    var g = guess(e);
    $("fKind").value = g.kind;
    $("fSvc").value = g.svc;
    $("fIcon").value = g.icon;
    var st = hass && hass.states && hass.states[e];
    if (st && st.attributes) {
      if (!$("fName").value) $("fName").value = (st.attributes.friendly_name || e).slice(0, 40);
      $("fUnit").value = st.attributes.unit_of_measurement || "";
    }
    $("fLong").checked = domainOf(e) === "lock" || domainOf(e) === "cover" && /garage|gate|door/i.test(e);
    showEntityState();
  });
  $("fKind").addEventListener("change", function () {
    var k = $("fKind").value, d = domainOf($("fEntity").value.trim());
    if (k === "show") $("fSvc").value = "";
    else if (!$("fSvc").value) $("fSvc").value = (k === "toggle" ? TOGGLE[d] : CALL[d]) || "";
  });

  function openEditor(idx) {
    editIndex = idx;
    var c = idx >= 0 ? cards[idx] : { name: "", entity: "", icon: "lightbulb", kind: "toggle", svc: "", attr: "", unit: "", long: false };
    $("editorTitle").textContent = idx >= 0 ? "Kartı düzenle" : "Yeni kart";
    $("fEntity").value = c.entity; $("fName").value = c.name; $("fIcon").value = c.icon || "lightbulb";
    $("fKind").value = c.kind; $("fSvc").value = c.svc; $("fAttr").value = c.attr || ""; $("fUnit").value = c.unit || "";
    $("fLong").checked = !!c.long;
    setStatus($("edStatus"), "");
    fillEntityList(); showEntityState();
    $("editor").classList.remove("hidden");
    $("editor").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function closeEditor() { $("editor").classList.add("hidden"); editIndex = -1; }

  $("addBtn").addEventListener("click", function () {
    if (cards.length >= MAX_CARDS) { setStatus($("cfgStatus"), "En fazla " + MAX_CARDS + " kart eklenebilir.", "err"); return; }
    openEditor(-1);
  });
  $("edCancel").addEventListener("click", closeEditor);
  $("edOk").addEventListener("click", function () {
    var c = {
      name: $("fName").value.trim(), entity: $("fEntity").value.trim(), icon: $("fIcon").value, kind: $("fKind").value,
      svc: $("fSvc").value.trim(), attr: $("fAttr").value.trim(), unit: $("fUnit").value.trim(), long: $("fLong").checked
    };
    if (c.entity.indexOf(".") < 1) { setStatus($("edStatus"), "Geçerli bir varlık girin (ör. light.salon).", "err"); return; }
    if (c.kind !== "show" && c.svc.indexOf(".") < 1) { setStatus($("edStatus"), "Hizmet gerekli (ör. light.toggle).", "err"); return; }
    if (!c.name) c.name = c.entity;
    if (editIndex >= 0) cards[editIndex] = c; else cards.push(c);
    dirty = true; closeEditor(); renderCards();
  });

  function renderCards() {
    var box = $("cardList");
    box.innerHTML = "";
    $("cardCount").textContent = "(" + cards.length + "/" + MAX_CARDS + ")";
    if (!cards.length) box.innerHTML = '<div class="muted">Henüz kart yok. "Kart ekle" ile başlayın.</div>';
    cards.forEach(function (c, i) {
      var r = document.createElement("div");
      r.className = "row";
      var kindTr = { toggle: "aç/kapat", call: "tek dokunuş", show: "gösterge" }[c.kind] || c.kind;
      r.innerHTML = '<div class="info"><div class="t">' + esc(c.name) + '</div><div class="s">' + esc(c.entity) + " • " + kindTr +
        (c.long ? " • basılı tut" : "") + '</div></div>' +
        '<div class="acts"><button class="btn small ghost" data-a="up" title="Yukarı">↑</button><button class="btn small ghost" data-a="down" title="Aşağı">↓</button>' +
        '<button class="btn small ghost" data-a="edit">Düzenle</button><button class="btn small danger" data-a="del">Sil</button></div>';
      r.querySelector('[data-a="up"]').disabled = i === 0;
      r.querySelector('[data-a="down"]').disabled = i === cards.length - 1;
      r.querySelector('[data-a="up"]').addEventListener("click", function () { cards.splice(i - 1, 0, cards.splice(i, 1)[0]); dirty = true; renderCards(); });
      r.querySelector('[data-a="down"]').addEventListener("click", function () { cards.splice(i + 1, 0, cards.splice(i, 1)[0]); dirty = true; renderCards(); });
      r.querySelector('[data-a="edit"]').addEventListener("click", function () { openEditor(i); });
      r.querySelector('[data-a="del"]').addEventListener("click", function () {
        if (confirm('"' + c.name + '" kartı silinsin mi?')) { cards.splice(i, 1); dirty = true; renderCards(); }
      });
      box.appendChild(r);
    });
    $("saveCfgBtn").disabled = !dirty;
    if (dirty) setStatus($("cfgStatus"), "Kaydedilmemiş değişiklikler var.");
  }

  function loadConfig() {
    if (dirty) return;
    setStatus($("cfgStatus"), "Çerçeveden okunuyor...");
    frameFetch("/api/config", {}, 12000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      cards = (j.cards || []).map(function (c) {
        return { name: c.name || "", entity: c.entity || "", icon: c.icon || "", kind: c.kind || "show", svc: c.svc || "", attr: c.attr || "", unit: c.unit || "", long: !!c.long };
      });
      dirty = false; renderCards(); setStatus($("cfgStatus"), "");
    }).catch(function (e) {
      setStatus($("cfgStatus"), "Çerçeveye bağlanılamadı (" + e.message + ").", "err");
    });
  }

  $("saveCfgBtn").addEventListener("click", function () {
    $("saveCfgBtn").disabled = true;
    setStatus($("cfgStatus"), "Kaydediliyor...");
    var body = JSON.stringify({ v: 1, cards: cards });
    frameFetch("/api/config", { method: "POST", headers: { "Content-Type": "text/plain" }, body: body }, 20000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        dirty = false; renderCards();
        setStatus($("cfgStatus"), "Kaydedildi (" + j.cards + " kart). Çerçeve yeniden başlıyor...", "ok");
      });
    }).catch(function (e) {
      $("saveCfgBtn").disabled = false;
      setStatus($("cfgStatus"), "Kaydedilemedi: " + e.message, "err");
    });
  });


  // =====================================================================
  //  ÖZEL GÜNLER (doğum günü, evlilik yıl dönümü...). Çerçevede SD'de saklanır; her gün 08:00'de kutlanır.
  // =====================================================================
  // Simgeler çerçevedeki ile aynı MDI simgeleri ve renkler (cerceve_kutlama.h > DES tablosu); [simge, renk]
  var DTYPES = [
    { n: "Doğum günü", bg: "#2A0F3D", ac: "#FBCFE8", mg: "#E9D5FF", bt: "#BE185D", bf: "#FCE7F3",
      hero: [["flower-tulip", "#F472B6"], ["cake-variant", "#FDE68A"], ["flower", "#C084FC"]],
      fl: [["balloon", "#F472B6"], ["star", "#FBBF24"], ["flower", "#C084FC"]] },
    { n: "Evlilik yıl dönümü", bg: "#3B0A1A", ac: "#FDA4AF", mg: "#FECDD3", bt: "#BE123C", bf: "#FFE4E6",
      hero: [["heart", "#DC2626"], ["ring", "#FCD34D"], ["heart", "#DC2626"]],
      fl: [["heart", "#DC2626"], ["heart-outline", "#EF4444"], ["star-four-points", "#FCD34D"]] },
    { n: "Özel gün (başlığı sen yaz)", bg: "#062B33", ac: "#67E8F9", mg: "#A5F3FC", bt: "#0E7490", bf: "#CFFAFE",
      hero: [["gift", "#F472B6"], ["party-popper", "#FBBF24"], ["star", "#67E8F9"]],
      fl: [["star", "#FBBF24"], ["shimmer", "#67E8F9"], ["party-popper", "#F472B6"]] },
    { n: "Sevgililer Günü", bg: "#500724", ac: "#FBCFE8", mg: "#FBCFE8", bt: "#DB2777", bf: "#FCE7F3", dm: 2, dd: 14,
      hero: [["heart", "#DC2626"], ["heart-multiple", "#EF4444"], ["hand-heart", "#DC2626"]],
      fl: [["heart", "#DC2626"], ["heart-outline", "#EF4444"], ["heart", "#EF4444"]] },
    { n: "Yılbaşı", bg: "#0B1B3A", ac: "#FDE68A", mg: "#BFDBFE", bt: "#1D4ED8", bf: "#DBEAFE", dm: 1, dd: 1,
      hero: [["firework", "#FBBF24"], ["pine-tree", "#34D399"], ["firework", "#F472B6"]],
      fl: [["snowflake", "#BFDBFE"], ["star", "#FDE68A"], ["shimmer", "#93C5FD"]] },
    { n: "Kadınlar Günü", bg: "#052E16", ac: "#FDE047", mg: "#BBF7D0", bt: "#15803D", bf: "#DCFCE7", dm: 3, dd: 8,
      hero: [["flower-tulip", "#FDE047"], ["flower", "#FACC15"], ["flower-poppy", "#F9A8D4"]],
      fl: [["flower", "#FDE047"], ["flower-tulip", "#F9A8D4"], ["flower-poppy", "#FACC15"]] },
    { n: "Anneler Günü (Mayıs'ın 2. pazarı)", bg: "#3A1325", ac: "#FDA4AF", mg: "#FBCFE8", bt: "#BE185D", bf: "#FCE7F3", dm: 5, dd: 0,
      hero: [["flower", "#FDA4AF"], ["mother-heart", "#DC2626"], ["flower-tulip", "#FBCFE8"]],
      fl: [["heart", "#DC2626"], ["flower", "#FDA4AF"], ["heart-outline", "#EF4444"]] }
  ];
  var EMO = { "flower-tulip": "🌷", "cake-variant": "🎂", flower: "🌸", heart: "❤️", ring: "💍", gift: "🎁", "party-popper": "🎉", star: "⭐",
    "heart-multiple": "💞", "hand-heart": "🤝", firework: "🎆", "pine-tree": "🎄", "flower-poppy": "🌺", "mother-heart": "🤱", balloon: "🎈",
    "heart-outline": "🤍", "star-four-points": "✨", shimmer: "✨", snowflake: "❄️" };
  // HA'nın MDI simgesi (çerçevedeki ile aynı çizim); ha-icon yoksa emoji
  function dIco(it, size, extra) {
    var st = "color:" + it[1] + ";" + (extra || "");
    if (customElements.get("ha-icon")) return '<ha-icon icon="mdi:' + it[0] + '" style="--mdc-icon-size:' + size + "px;display:inline-block;line-height:0;" + st + '"></ha-icon>';
    return '<span style="font-size:' + Math.round(size * 0.8) + 'px;' + st + '">' + (EMO[it[0]] || "") + "</span>";
  }
  var MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var DEF_MSG = [
    "Sağlıkla, mutlulukla, sevgiyle dolu nice yıllara.", "İyi ki seninleyim. Nice yıllara birlikte.", "",
    "Her gün seninle sevgililer günü.", "Yeni yılın bize sağlık, huzur ve neşe getirmesini dilerim.",
    "Hayatıma kattığın her şey için teşekkür ederim.", "Verdiğin emek ve sevgi için sana minnettarım."
  ];
  var MAX_DAYS = 40;
  var days = [], dDirty = false, dEdit = -1, dLoaded = false;

  function dHead(x, yr) {
    var n = (x.y > 0 && yr > x.y) ? yr - x.y : 0, h = "", s = "";
    if (x.t === 0) { h = x.n ? "İyi ki doğdun " + x.n : "İyi ki doğdun"; if (n) s = n + ". yaşın kutlu olsun"; }
    else if (x.t === 1) { h = n ? n + ". evlilik yıl dönümümüz kutlu olsun" : "Evlilik yıl dönümümüz kutlu olsun"; }
    else if (x.t === 2) { h = "Özel günümüz kutlu olsun"; if (n) s = n + ". yıl dönümü"; }
    else if (x.t === 3) h = "Sevgililer Günümüz kutlu olsun";
    else if (x.t === 4) h = "Mutlu yıllar";
    else if (x.t === 5) h = "Kadınlar Günün kutlu olsun";
    else h = "Anneler Günün kutlu olsun";
    if (x.h) h = x.h;
    return { head: h, sub: s, msg: x.msg || DEF_MSG[x.t] };
  }
  function motherDay(y) {
    var first = new Date(y, 4, 1).getDay();            // 0 = pazar
    return 1 + (7 - first) % 7 + 7;
  }
  function dateText(x) {
    if (x.t === 6) return "Mayıs ayının 2. pazarı";
    return x.d + " " + MONTHS[x.m - 1] + (x.y ? " " + x.y : "");
  }
  function daysUntil(x) {
    var now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (var k = 0; k < 2; k++) {
      var yr = now.getFullYear() + k, m = x.m, d = x.d;
      if (x.t === 6) { m = 5; d = motherDay(yr); }
      if (m === 2 && d === 29 && new Date(yr, 1, 29).getMonth() !== 1) d = 28;
      var dt = new Date(yr, m - 1, d);
      if (dt >= t0) return Math.round((dt - t0) / 86400000);
    }
    return 0;
  }
  function untilText(n) { return n === 0 ? "Bugün" : n === 1 ? "Yarın" : n + " gün sonra"; }

  function renderDays() {
    var box = $("dayList"); box.innerHTML = "";
    $("dayCount").textContent = days.length ? "(" + days.length + ")" : "";
    $("dayAddBtn").disabled = days.length >= MAX_DAYS;
    if (!days.length) { box.innerHTML = '<div class="muted">Henüz kayıt yok. "+ Gün ekle" ile doğum günü veya yıl dönümü ekleyin.</div>'; }
    var order = days.map(function (x, i) { return i; }).sort(function (a, b) { return daysUntil(days[a]) - daysUntil(days[b]); });
    order.forEach(function (i) {
      var x = days[i], T = DTYPES[x.t], u = daysUntil(x);
      var title = x.h || (x.t === 0 && x.n ? x.n + " · " + T.n : T.n);
      var row = document.createElement("div"); row.className = "row";
      row.innerHTML = '<div style="width:44px;height:44px;border-radius:12px;background:' + T.bg + ';display:flex;align-items:center;justify-content:center">' + dIco(T.hero[1], 26, "") + '</div>' +
        '<div class="info"><div class="t">' + esc(title) + '</div><div class="s">' + esc(dateText(x)) + ' · ' + untilText(u) + (x.s ? ' · ♪ ' + (mLoaded ? esc(melName(x.s)) : '') : '') + '</div></div>' +
        '<div class="acts"><button class="btn small ghost" data-a="t">Önizle</button><button class="btn small ghost" data-a="e">Düzenle</button><button class="btn small danger" data-a="d">Sil</button></div>';
      row.querySelector('[data-a="t"]').addEventListener("click", function () { testOnFrame(x, $("dayStatus")); });
      row.querySelector('[data-a="e"]').addEventListener("click", function () { openDayEditor(i); });
      row.querySelector('[data-a="d"]').addEventListener("click", function () {
        if (!confirm("Bu kayıt silinsin mi?")) return;
        days.splice(i, 1); markDayDirty(); renderDays();
      });
      box.appendChild(row);
    });
    $("daySaveBtn").disabled = !dDirty;
  }
  function markDayDirty() {
    dDirty = true; $("daySaveBtn").disabled = false;
    setStatus($("dayStatus"), "Kaydedilmemiş değişiklikler var.");
  }

  function fillDaySelects() {
    var s = "", i;
    for (i = 1; i <= 31; i++) s += '<option value="' + i + '">' + i + "</option>";
    $("dDay").innerHTML = s;
    s = ""; for (i = 0; i < 12; i++) s += '<option value="' + (i + 1) + '">' + MONTHS[i] + "</option>";
    $("dMon").innerHTML = s;
    s = ""; for (i = 0; i < DTYPES.length; i++) s += '<option value="' + i + '">' + DTYPES[i].n + "</option>";
    $("dType").innerHTML = s;
  }
  function readForm() {
    var t = parseInt($("dType").value, 10) || 0;
    var y = parseInt($("dYear").value, 10);
    return { t: t, m: t === 6 ? 5 : (parseInt($("dMon").value, 10) || 1), d: t === 6 ? 1 : (parseInt($("dDay").value, 10) || 1),
      y: (y >= 1900 && y <= 2100) ? y : 0, n: $("dName").value.trim(), h: $("dHead").value.trim(), msg: $("dMsg").value.trim(),
      s: parseInt($("dSnd").value, 10) || 0 };
  }
  function syncForm(typeChanged) {
    var t = parseInt($("dType").value, 10) || 0, T = DTYPES[t];
    if (typeChanged && T.dm !== undefined && T.dd) { $("dMon").value = T.dm; $("dDay").value = T.dd; }
    $("dNameBox").classList.toggle("hidden", t !== 0);
    $("dHeadBox").classList.toggle("full", t !== 0);
    $("dDateBox").classList.toggle("hidden", t === 6);
    $("dNameLbl").textContent = "İsim (isteğe bağlı)";
    $("dHead").placeholder = t === 2 ? "Örn. İlk tanıştığımız gün" : "Boşsa hazır başlık yazılır";
    $("dMsg").placeholder = DEF_MSG[t] || "Mesajınızı yazın";
    $("dMsgCnt").textContent = $("dMsg").value.length + "/150";
    var x = readForm(), c = dHead(x, new Date().getFullYear());
    var P = $("dPrev"); P.style.background = T.bg;
    $("dPrevHero").innerHTML = T.hero.map(function (h) { return dIco(h, 56, ""); }).join("");
    $("dPrevHead").textContent = c.head; $("dPrevHead").style.fontSize = c.head.length > 22 ? "17px" : "22px";
    $("dPrevSub").textContent = c.sub; $("dPrevSub").style.color = T.ac;
    $("dPrevMsg").textContent = c.msg; $("dPrevMsg").style.color = T.mg;
    var b = $("dPrevBtn"); b.style.background = T.bt; b.style.color = T.bf;
    var fl = "", pos = [[6, 8], [88, 12], [14, 62], [84, 60], [30, 6], [70, 70]];
    pos.forEach(function (p, k) { fl += '<span style="position:absolute;left:' + p[0] + '%;top:' + p[1] + '%;opacity:.7;line-height:0">' + dIco(T.fl[k % 3], k % 2 ? 30 : 20, "") + "</span>"; });
    $("dPrevFl").innerHTML = fl;
  }
  ["dType"].forEach(function (id) { $(id).addEventListener("change", function () { syncForm(true); }); });
  ["dName", "dHead", "dDay", "dMon", "dYear", "dMsg"].forEach(function (id) { $(id).addEventListener("input", function () { syncForm(false); }); });

  function openDayEditor(i) {
    dEdit = i;
    var x = i >= 0 ? days[i] : { t: 0, m: new Date().getMonth() + 1, d: new Date().getDate(), y: 0, n: "", h: "", msg: "", s: 0 };
    $("dayEdTitle").textContent = i >= 0 ? "Kaydı düzenle" : "Yeni gün";
    $("dType").value = x.t; $("dName").value = x.n || ""; $("dHead").value = x.h || "";
    $("dDay").value = x.d; $("dMon").value = x.m; $("dYear").value = x.y || ""; $("dMsg").value = x.msg || "";
    fillSnd(x.s | 0); if (!mLoaded) loadMels(true);
    setStatus($("dEdStatus"), "");
    $("dayEditor").classList.remove("hidden");
    syncForm(false);
    $("dayEditor").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function validDay(x) {
    if (x.t === 2 && !x.h) return "Özel gün için bir başlık yazın.";
    var dim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][x.m - 1];
    if (x.t !== 6 && x.d > dim) return "Seçtiğiniz ayda " + dim + " gün var.";
    return "";
  }
  $("dayAddBtn").addEventListener("click", function () { openDayEditor(-1); });
  $("dCancel").addEventListener("click", function () { $("dayEditor").classList.add("hidden"); });
  $("dOk").addEventListener("click", function () {
    var x = readForm(), e = validDay(x);
    if (e) { setStatus($("dEdStatus"), e, "err"); return; }
    if (dEdit >= 0) days[dEdit] = x; else days.push(x);
    markDayDirty(); renderDays(); $("dayEditor").classList.add("hidden");
  });
  $("dTest").addEventListener("click", function () {
    var x = readForm(), e = validDay(x);
    if (e) { setStatus($("dEdStatus"), e, "err"); return; }
    testOnFrame(x, $("dEdStatus"));
  });

  function testOnFrame(x, el) {
    setStatus(el, "Çerçeveye gönderiliyor...");
    frameFetch("/api/special_test", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(x) }, 15000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        setStatus(el, "Çerçevede gösteriliyor. Kapatmak için ekrandaki Teşekkürler düğmesine basın.", "ok");
      });
    }).catch(function (e) {
      setStatus(el, "Önizleme gösterilemedi: " + e.message + " (çerçeve yazılımı güncel mi?)", "err");
    });
  }

  function loadDays() {
    if (dDirty) return;
    setStatus($("dayStatus"), "Çerçeveden okunuyor...");
    frameFetch("/api/special", {}, 12000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      days = (j.days || []).map(function (c) {
        return { t: Math.min(6, Math.max(0, c.t | 0)), m: Math.min(12, Math.max(1, c.m | 0)), d: Math.min(31, Math.max(1, c.d | 0)), y: c.y | 0, n: c.n || "", h: c.h || "", msg: c.msg || "", s: c.s | 0 };
      });
      dLoaded = true; dDirty = false; renderDays(); setStatus($("dayStatus"), ""); if (!mLoaded) loadMels(true);
    }).catch(function (e) {
      setStatus($("dayStatus"), "Çerçeveye bağlanılamadı (" + e.message + ").", "err");
    });
  }
  $("daySaveBtn").addEventListener("click", function () {
    $("daySaveBtn").disabled = true;
    setStatus($("dayStatus"), "Kaydediliyor...");
    frameFetch("/api/special", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ v: 1, days: days }) }, 20000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        dDirty = false; renderDays();
        setStatus($("dayStatus"), "Kaydedildi (" + j.days + " kayıt). Çerçevede hemen geçerli.", "ok");
      });
    }).catch(function (e) {
      $("daySaveBtn").disabled = false;
      setStatus($("dayStatus"), "Kaydedilemedi: " + e.message, "err");
    });
  });
  fillDaySelects();

  // =====================================================================
  //  MELODİLER: klavye ile nota nota melodi oluştur, çerçevenin SD kartına kaydet, kutlamada kullan.
  //  Çerçeveye RTTTL metni olarak gider (tek sesli buzzer). Nota frekansları ESPHome'un RTTTL tablosuyla aynı.
  // =====================================================================
  var MAX_MEL = 12, MAX_NOTES = 160, MAX_RTTTL = 900;
  var NF = [0, 262, 277, 294, 311, 330, 349, 370, 392, 415, 440, 466, 494, 523, 554, 587, 622, 659, 698, 740, 784, 831, 880, 932, 988,
    1047, 1109, 1175, 1245, 1319, 1397, 1480, 1568, 1661, 1760, 1865, 1976, 2093, 2217, 2349, 2489, 2637, 2794, 2960, 3136, 3322, 3520, 3729, 3951];
  var PN = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
  var TRN = { c: "Do", d: "Re", e: "Mi", f: "Fa", g: "Sol", a: "La", b: "Si" };
  var DURS = [[1, "1"], [2, "1/2"], [4, "1/4"], [8, "1/8"], [16, "1/16"], [32, "1/32"]];
  var mels = [], mDirty = false, mLoaded = false, mEdit = -2, mEditId = 0;
  var med = { notes: [], sel: -1 };
  var mOct = 6, mDur = 8, mDot = false, mBuilt = false;

  function melName(id) {
    for (var i = 0; i < mels.length; i++) if (mels[i].i === id) return mels[i].n;
    return "(bulunamadı)";
  }
  function noteLabel(n) {
    if (n.p === "p") return "Es";
    return TRN[n.p.charAt(0)] + (n.p.length > 1 ? "#" : "") + n.o;
  }
  function durLabel(n) {
    for (var i = 0; i < DURS.length; i++) if (DURS[i][0] === n.d) return DURS[i][1] + (n.dot ? "." : "");
    return String(n.d);
  }
  function noteHz(n) {
    if (n.p === "p") return 0;
    return NF[(n.o - 4) * 12 + PN.indexOf(n.p) + 1] || 0;
  }
  function noteSec(n, bpm) { return (240 / bpm) / n.d * (n.dot ? 1.5 : 1); }
  function totalSec(notes, bpm) {
    var t = 0; notes.forEach(function (n) { t += noteSec(n, bpm); }); return t;
  }
  function asciiName(s) {
    var map = { "ç": "c", "Ç": "C", "ğ": "g", "Ğ": "G", "ı": "i", "İ": "I", "ö": "o", "Ö": "O", "ş": "s", "Ş": "S", "ü": "u", "Ü": "U" };
    s = String(s || "").replace(/[çÇğĞıİöÖşŞüÜ]/g, function (c) { return map[c]; }).replace(/[^A-Za-z0-9_ -]/g, "").trim();
    return s.slice(0, 20) || "melodi";
  }
  function toRtttl(name, bpm, notes) {
    var body = notes.map(function (n) { return n.d + n.p + (n.p === "p" ? "" : n.o) + (n.dot ? "." : ""); }).join(",");
    return asciiName(name) + ":d=4,o=6,b=" + bpm + ":" + body;
  }
  function parseRtttl(t) {
    t = String(t || "").replace(/\s+/g, " ").trim();
    var p = t.split(":");
    if (p.length !== 3) throw new Error("RTTTL üç bölümden oluşmalı (ad:ayarlar:notalar).");
    var d = 4, o = 6, b = 63;
    p[1].split(",").forEach(function (h) {
      var kv = h.trim().split("="); if (kv.length !== 2) return;
      var v = parseInt(kv[1], 10), k = kv[0].trim().toLowerCase();
      if (k === "d") d = v; else if (k === "o") o = v; else if (k === "b") b = v;
    });
    if ([1, 2, 4, 8, 16, 32].indexOf(d) < 0) throw new Error("Varsayılan süre (d=) 1, 2, 4, 8, 16 ya da 32 olmalı.");
    if (!(o >= 4 && o <= 7)) throw new Error("Varsayılan oktav (o=) 4-7 olmalı.");
    if (!(b >= 20 && b <= 400)) throw new Error("Tempo (b=) 20-400 olmalı.");
    var notes = [];
    p[2].split(",").forEach(function (tok) {
      tok = tok.trim().toLowerCase(); if (!tok) return;
      var m = /^(\d+)?([a-gph])(#)?(\d)?(\.)?$/.exec(tok);
      if (!m) throw new Error("Anlaşılmayan nota: " + tok);
      var dur = m[1] ? parseInt(m[1], 10) : d;
      if ([1, 2, 4, 8, 16, 32].indexOf(dur) < 0) throw new Error("Geçersiz süre: " + tok);
      var L = m[2] === "h" ? "b" : m[2];
      if (m[3] && "ebp".indexOf(L) >= 0) throw new Error("Bu notanın diyezi yok: " + tok);
      var oc = m[4] ? parseInt(m[4], 10) : o;
      if (L !== "p" && !(oc >= 4 && oc <= 7)) throw new Error("Oktav 4-7 olmalı: " + tok);
      notes.push({ p: L === "p" ? "p" : L + (m[3] ? "#" : ""), o: L === "p" ? 6 : oc, d: dur, dot: !!m[5] });
    });
    if (!notes.length) throw new Error("Melodide nota yok.");
    if (notes.length > MAX_NOTES) throw new Error("En fazla " + MAX_NOTES + " nota olabilir.");
    return { name: p[0].trim(), bpm: Math.min(300, Math.max(30, b)), notes: notes };
  }

  // ---------- tarayıcıda dinleme (kare dalga; çerçevedeki buzzer'a benzer ama aynı değil) ----------
  var actx = null, liveOsc = [], listenTimer = null;
  function audioCtx() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === "suspended") actx.resume();
    return actx;
  }
  function tone(freq, t0, dur, vol) {
    var ac = audioCtx(); if (!ac || !freq) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.05, t0 + 0.008);
    g.gain.setValueAtTime(vol || 0.05, Math.max(t0 + 0.008, t0 + dur - 0.012));
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
    liveOsc.push(o);
    o.onended = function () { var k = liveOsc.indexOf(o); if (k >= 0) liveOsc.splice(k, 1); };
  }
  function previewNote(n) {
    var ac = audioCtx(); if (!ac || n.p === "p") return;
    tone(noteHz(n), ac.currentTime + 0.01, 0.22, 0.05);
  }
  function stopListen() {
    liveOsc.slice().forEach(function (o) { try { o.stop(); } catch (e) {} });
    liveOsc = [];
    if (listenTimer) { clearTimeout(listenTimer); listenTimer = null; }
    $("mListen").textContent = "▶ Tarayıcıda dinle";
  }
  function listen(notes, bpm, btn) {
    if (listenTimer) { stopListen(); return; }
    var ac = audioCtx();
    if (!ac) { setStatus($("mStatus"), "Bu tarayıcı ses çalmayı desteklemiyor.", "err"); return; }
    var t = ac.currentTime + 0.05, total = 0;
    notes.forEach(function (n) {
      var d = noteSec(n, bpm);
      if (n.p !== "p") tone(noteHz(n), t, Math.max(0.03, d * 0.96), 0.05);
      t += d; total += d;
    });
    btn.textContent = "■ Durdur";
    listenTimer = setTimeout(function () { listenTimer = null; liveOsc = []; btn.textContent = "▶ Tarayıcıda dinle"; }, total * 1000 + 150);
  }

  // ---------- çerçevede çalma ----------
  function playOnFrame(r, el) {
    setStatus(el, "Çerçeveye gönderiliyor...");
    frameFetch("/api/melody_play", { method: "POST", headers: { "Content-Type": "text/plain" }, body: r }, 15000).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) {
        if (!res.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + res.status));
        setStatus(el, "Çerçeveye gönderildi, çalıyor olmalı.", "ok");
      });
    }).catch(function (e) {
      setStatus(el, "Çalınamadı: " + e.message + " (çerçeve yazılımı güncel mi?)", "err");
    });
  }

  // ---------- liste ----------
  function markMelDirty() {
    mDirty = true; $("melSaveBtn").disabled = false;
    setStatus($("melStatus"), "Kaydedilmemiş değişiklikler var.");
  }
  function melInfo(m) {
    try {
      var P = parseRtttl(m.r);
      return P.notes.length + " nota · " + totalSec(P.notes, P.bpm).toFixed(1) + " sn · tempo " + P.bpm;
    } catch (e) { return "okunamadı: " + e.message; }
  }
  function renderMels() {
    var box = $("melList"); box.innerHTML = "";
    $("melCount").textContent = mels.length ? "(" + mels.length + "/" + MAX_MEL + ")" : "";
    $("melAddBtn").disabled = mels.length >= MAX_MEL;
    if (!mels.length) box.innerHTML = '<div class="muted">Henüz melodi yok. "+ Yeni melodi" ile ilkini oluşturun.</div>';
    mels.forEach(function (m, i) {
      var row = document.createElement("div"); row.className = "row";
      var used = days.filter(function (x) { return x.s === m.i; }).length;
      row.innerHTML = '<div style="width:44px;height:44px;border-radius:12px;background:#e0e7ff;display:flex;align-items:center;justify-content:center;font-size:22px">♪</div>' +
        '<div class="info"><div class="t">' + esc(m.n) + '</div><div class="s">' + esc(melInfo(m)) + (used ? " · " + used + " özel günde" : "") + '</div></div>' +
        '<div class="acts"><button class="btn small ghost" data-a="p">🔊</button><button class="btn small ghost" data-a="e">Düzenle</button><button class="btn small danger" data-a="d">Sil</button></div>';
      row.querySelector('[data-a="p"]').title = "Çerçevede çal";
      row.querySelector('[data-a="p"]').addEventListener("click", function () { playOnFrame(m.r, $("melStatus")); });
      row.querySelector('[data-a="e"]').addEventListener("click", function () { openMelEditor(i); });
      row.querySelector('[data-a="d"]').addEventListener("click", function () {
        var msg = "\"" + m.n + "\" silinsin mi?" + (used ? "\n\nBu melodi " + used + " özel günde seçili; silinirse o günlerde hazır kutlama melodisi çalar." : "");
        if (!confirm(msg)) return;
        mels.splice(i, 1); markMelDirty(); renderMels(); fillSnd(parseInt($("dSnd").value, 10) || 0);
      });
      box.appendChild(row);
    });
    $("melSaveBtn").disabled = !mDirty;
  }
  function loadMels(quiet) {
    if (mDirty) return;
    if (!quiet) setStatus($("melStatus"), "Çerçeveden okunuyor...");
    frameFetch("/api/melodies", {}, 12000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      mels = (j.m || []).map(function (c) { return { i: c.i | 0, n: String(c.n || "Melodi"), r: String(c.r || "") }; });
      mLoaded = true; mDirty = false; renderMels(); fillSnd(parseInt($("dSnd").value, 10) || 0);
      if (dLoaded) renderDays();
      if (!quiet) setStatus($("melStatus"), "");
    }).catch(function (e) {
      if (!quiet) setStatus($("melStatus"), "Çerçeveye bağlanılamadı (" + e.message + "). Çerçeve yazılımı güncel mi?", "err");
    });
  }
  $("melSaveBtn").addEventListener("click", function () {
    $("melSaveBtn").disabled = true;
    setStatus($("melStatus"), "Kaydediliyor...");
    var body = JSON.stringify({ v: 1, m: mels.map(function (m) { return { i: m.i, n: m.n, r: m.r }; }) });
    frameFetch("/api/melodies", { method: "POST", headers: { "Content-Type": "text/plain" }, body: body }, 20000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ("Çerçeve yanıtı: " + r.status));
        mDirty = false; renderMels();
        setStatus($("melStatus"), "Kaydedildi (" + j.m + " melodi).", "ok");
      });
    }).catch(function (e) {
      $("melSaveBtn").disabled = false;
      setStatus($("melStatus"), "Kaydedilemedi: " + e.message, "err");
    });
  });

  // ---------- özel günler: melodi seçimi ----------
  function fillSnd(sel) {
    var s = '<option value="0">Hazır kutlama melodisi</option>', found = !sel;
    mels.forEach(function (m) { s += '<option value="' + m.i + '">♪ ' + esc(m.n) + "</option>"; if (m.i === sel) found = true; });
    if (!found) s += '<option value="' + sel + '">(Bulunamadı) hazır melodi çalar</option>';
    $("dSnd").innerHTML = s; $("dSnd").value = String(sel || 0);
  }
  $("dSndPlay").addEventListener("click", function () {
    var id = parseInt($("dSnd").value, 10) || 0, el = $("dEdStatus");
    if (!id) { setStatus(el, "Hazır melodiyi duymak için \"Çerçevede önizle\"yi kullanın."); return; }
    for (var i = 0; i < mels.length; i++) if (mels[i].i === id) { playOnFrame(mels[i].r, el); return; }
    setStatus(el, "Bu melodi bulunamadı.", "err");
  });

  // ---------- düzenleyici ----------
  function buildMelUi() {
    if (mBuilt) return; mBuilt = true;
    var d = $("mDurs"); d.innerHTML = "";
    DURS.forEach(function (x) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; b.setAttribute("data-d", x[0]);
      b.addEventListener("click", function () { mDur = x[0]; if (med.sel >= 0) med.notes[med.sel].d = x[0]; renderEd(); });
      d.appendChild(b);
    });
    var o = $("mOcts"); o.innerHTML = "";
    [4, 5, 6, 7].forEach(function (x) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = x; b.setAttribute("data-o", x);
      b.addEventListener("click", function () {
        mOct = x;
        if (med.sel >= 0 && med.notes[med.sel].p !== "p") med.notes[med.sel].o = x;
        renderEd();
      });
      o.appendChild(b);
    });
    var box = $("mPiano"); box.innerHTML = "";
    ["c", "d", "e", "f", "g", "a", "b", "c"].forEach(function (k, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "wk";
      b.style.left = (i * 12.5) + "%"; b.style.width = "12.5%";
      b.innerHTML = "<span>" + TRN[k] + "</span>";
      b.addEventListener("click", function () { pressKey(k, i === 7); });
      box.appendChild(b);
    });
    [[0, "c#"], [1, "d#"], [3, "f#"], [4, "g#"], [5, "a#"]].forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.className = "bk";
      b.style.left = ((a[0] + 1) * 12.5 - 3.5) + "%"; b.style.width = "7%";
      b.title = TRN[a[1].charAt(0)] + "#";
      b.addEventListener("click", function () { pressKey(a[1], false); });
      box.appendChild(b);
    });
  }
  function pressKey(p, up) {
    var oc = mOct + (up ? 1 : 0);
    if (oc > 7) return;
    addNote({ p: p, o: oc, d: mDur, dot: mDot });
  }
  function addNote(n) {
    if (med.notes.length >= MAX_NOTES) { setStatus($("mStatus"), "En fazla " + MAX_NOTES + " nota eklenebilir.", "err"); return; }
    setStatus($("mStatus"), "");
    var at = med.sel >= 0 ? med.sel + 1 : med.notes.length;
    med.notes.splice(at, 0, n);
    if (med.sel >= 0) med.sel = at;
    renderEd(); previewNote(n);
    var ch = $("mChips"); if (med.sel < 0) ch.scrollTop = ch.scrollHeight;
  }
  function edRtttl() { return toRtttl($("mName").value, parseInt($("mBpm").value, 10) || 120, med.notes); }
  function renderEd() {
    var chips = $("mChips"), keep = chips.scrollTop; chips.innerHTML = "";
    if (!med.notes.length) chips.innerHTML = '<span class="muted">Henüz nota yok. Aşağıdaki klavyeden nota ekleyin.</span>';
    med.notes.forEach(function (n, i) {
      var c = document.createElement("button"); c.type = "button";
      c.className = "chip" + (i === med.sel ? " sel" : "") + (n.p === "p" ? " rest" : "");
      c.innerHTML = "<b>" + noteLabel(n) + "</b><i>" + durLabel(n) + "</i>";
      c.addEventListener("click", function () {
        med.sel = (med.sel === i) ? -1 : i;
        if (med.sel === i) {                      // seçilen notanın süre/oktav ayarı düğmelere yansısın
          mDur = n.d; mDot = !!n.dot; if (n.p !== "p") mOct = n.o;
          previewNote(n);
        }
        renderEd();
      });
      chips.appendChild(c);
    });
    chips.scrollTop = keep;
    var bpm = parseInt($("mBpm").value, 10) || 120, r = edRtttl();
    $("mBpmV").textContent = bpm;
    $("mInfo").textContent = med.notes.length + " nota · " + totalSec(med.notes, bpm).toFixed(1) + " sn · " + r.length + "/" + MAX_RTTTL + " karakter";
    $("mInfo").style.color = r.length > MAX_RTTTL ? "#b91c1c" : "";
    $("mText").value = med.notes.length ? r : "";
    Array.prototype.forEach.call($("mDurs").children, function (b) { b.classList.toggle("on", parseInt(b.getAttribute("data-d"), 10) === mDur); });
    Array.prototype.forEach.call($("mOcts").children, function (b) { b.classList.toggle("on", parseInt(b.getAttribute("data-o"), 10) === mOct); });
    $("mDot").className = "btn small " + (mDot ? "" : "ghost");
    var wk = $("mPiano").querySelectorAll(".wk"); if (wk.length === 8) wk[7].disabled = mOct >= 7;
  }
  function openMelEditor(i) {
    buildMelUi(); stopListen();
    mEdit = i;
    var m = i >= 0 ? mels[i] : null;
    med = { notes: [], sel: -1 };
    $("mName").value = m ? m.n : ""; $("mBpm").value = 120;
    setStatus($("mStatus"), "");
    if (m) {
      try {
        var P = parseRtttl(m.r);
        med.notes = P.notes; $("mBpm").value = P.bpm;
      } catch (e) { setStatus($("mStatus"), "Bu melodi okunamadı (" + e.message + "). Yeniden oluşturabilirsiniz.", "err"); }
    }
    mOct = 6; mDur = 8; mDot = false;
    $("melEdTitle").textContent = m ? "Melodiyi düzenle" : "Yeni melodi";
    $("melEditor").classList.remove("hidden");
    renderEd();
    $("melEditor").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function closeMelEditor() { stopListen(); $("melEditor").classList.add("hidden"); mEdit = -2; }

  $("melAddBtn").addEventListener("click", function () { openMelEditor(-1); });
  $("mCancel").addEventListener("click", closeMelEditor);
  $("mBpm").addEventListener("input", renderEd);
  $("mName").addEventListener("input", function () { $("mText").value = med.notes.length ? edRtttl() : ""; });
  $("mDot").addEventListener("click", function () {
    mDot = !mDot; if (med.sel >= 0) med.notes[med.sel].dot = mDot; renderEd();
  });
  $("mRest").addEventListener("click", function () { addNote({ p: "p", o: 6, d: mDur, dot: mDot }); });
  $("mDel").addEventListener("click", function () {
    if (!med.notes.length) return;
    if (med.sel >= 0) { med.notes.splice(med.sel, 1); med.sel = med.sel - 1; }   // 0. nota silinince seçim kalkar (sona ekleme)
    else med.notes.pop();
    renderEd();
  });
  $("mClear").addEventListener("click", function () {
    if (med.notes.length && !confirm("Tüm notalar silinsin mi?")) return;
    med.notes = []; med.sel = -1; renderEd();
  });
  $("mListen").addEventListener("click", function () {
    if (!med.notes.length) { setStatus($("mStatus"), "Önce nota ekleyin.", "err"); return; }
    listen(med.notes, parseInt($("mBpm").value, 10) || 120, $("mListen"));
  });
  $("mPlayFrame").addEventListener("click", function () {
    if (!med.notes.length) { setStatus($("mStatus"), "Önce nota ekleyin.", "err"); return; }
    var r = edRtttl();
    if (r.length > MAX_RTTTL) { setStatus($("mStatus"), "Melodi çok uzun, birkaç nota silin.", "err"); return; }
    playOnFrame(r, $("mStatus"));
  });
  $("mImport").addEventListener("click", function () {
    try {
      var P = parseRtttl($("mText").value);
      med.notes = P.notes; med.sel = -1; $("mBpm").value = P.bpm;
      if (!$("mName").value.trim()) $("mName").value = P.name;
      renderEd(); setStatus($("mStatus"), P.notes.length + " nota yüklendi.", "ok");
    } catch (e) { setStatus($("mStatus"), e.message, "err"); }
  });
  $("mOk").addEventListener("click", function () {
    var name = $("mName").value.trim();
    if (!name) { setStatus($("mStatus"), "Melodiye bir ad verin.", "err"); return; }
    if (!med.notes.length) { setStatus($("mStatus"), "En az bir nota ekleyin.", "err"); return; }
    var r = edRtttl();
    if (r.length > MAX_RTTTL) { setStatus($("mStatus"), "Melodi çok uzun (" + r.length + "/" + MAX_RTTTL + " karakter). Birkaç nota silin.", "err"); return; }
    if (mEdit >= 0) { mels[mEdit].n = name; mels[mEdit].r = r; }
    else {
      if (mels.length >= MAX_MEL) { setStatus($("mStatus"), "En fazla " + MAX_MEL + " melodi kaydedilebilir.", "err"); return; }
      var id, tries = 0;
      do {                                          // numara rastgele ve benzersiz; silinen melodinin numarası yeniden kullanılmasın
        id = 1 + Math.floor(Math.random() * 99998); tries++;
      } while (tries < 50 && (mels.some(function (m) { return m.i === id; }) || days.some(function (x) { return x.s === id; })));
      mels.push({ i: id, n: name, r: r });
    }
    markMelDirty(); renderMels(); closeMelEditor();
    fillSnd(parseInt($("dSnd").value, 10) || 0);
  });

  // =====================================================================
  //  TAVLA: karttaki oyuncu SİYAH, çerçevedeki oyuncu BEYAZ. Kurallar ve zar çerçevededir; kart yalnızca
  //  durumu gösterir ve eylem gönderir (zar at, hamle, yeni oyun). Tahta siyahın gözünden (180° döndürülmüş) çizilir.
  // =====================================================================
  var TV_PW = 50, TV_TOP = 14, TV_BOT = 446, TV_H = 190, TV_R = 20, TV_STEP = 38, TV_BARX = 310;
  var tvS = null, tvSel = null, tvTimer = null, tvBusy = false, tvLastV = -1, tvActive = false, tvNewAsk = 0;
  var SVGNS = "http://www.w3.org/2000/svg";

  function tvSlotX(s) { return 10 + TV_PW * s + (s >= 6 ? TV_PW : 0); }
  function tvPos(i) { return 23 - i; }                    // siyah altta: tahta 180° döner
  function tvHas(f, t) {
    if (!tvS || !tvS.mv) return false;
    for (var k = 0; k < tvS.mv.length; k++) if (tvS.mv[k][0] === f && tvS.mv[k][1] === t) return true;
    return false;
  }
  function tvIsSrc(f) {
    if (!tvS || !tvS.mv) return false;
    for (var k = 0; k < tvS.mv.length; k++) if (tvS.mv[k][0] === f) return true;
    return false;
  }
  function tvMyMove() { return !!tvS && tvS.turn === 1 && tvS.ph === 2; }
  function tvEl(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function tvRender() {
    var s = tvS; if (!s) return;
    var box = $("tvBoard");
    var svg = tvEl("svg", { viewBox: "0 0 780 460" });
    tvEl("rect", { x: 2, y: 2, width: 676, height: 456, rx: 14, fill: "#3B2417" }, svg);
    var my = tvMyMove();
    // haneler
    for (var i = 0; i < 24; i++) {
      var j = tvPos(i), top = j >= 12, slot = top ? j - 12 : 11 - j, x0 = tvSlotX(slot);
      var pts = top
        ? (x0 + 3) + "," + TV_TOP + " " + (x0 + TV_PW - 3) + "," + TV_TOP + " " + (x0 + TV_PW / 2) + "," + (TV_TOP + TV_H)
        : (x0 + 3) + "," + TV_BOT + " " + (x0 + TV_PW - 3) + "," + TV_BOT + " " + (x0 + TV_PW / 2) + "," + (TV_BOT - TV_H);
      var stroke = "none", sw = 0;
      if (my) {
        if (tvSel !== null && tvHas(tvSel, i)) { stroke = "#4ADE80"; sw = 4; }
        else if (tvSel === i) { stroke = "#38BDF8"; sw = 4; }
        else if (tvSel === null && tvIsSrc(i)) { stroke = "#FACC15"; sw = 3; }
      }
      var g = tvEl("g", { "data-i": i, style: "cursor:pointer" }, svg);
      tvEl("polygon", { points: pts, fill: slot % 2 === 0 ? "#8A5A33" : "#D9BC92", stroke: stroke, "stroke-width": sw, "stroke-linejoin": "round" }, g);
      // dokunma alanı (üçgenin bütün sütunu)
      tvEl("rect", { x: x0, y: top ? TV_TOP : TV_BOT - TV_H, width: TV_PW, height: TV_H, fill: "transparent" }, g);
      var c = s.p[i], n = Math.abs(c);
      for (var k = 0; k < n && k < 5; k++) {
        var cy = top ? TV_TOP + TV_R + 2 + TV_STEP * k : TV_BOT - TV_R - 2 - TV_STEP * k;
        tvChecker(g, x0 + TV_PW / 2, cy, c > 0 ? 0 : 1, (k === 4 && n > 5) ? n : 0);
      }
    }
    // bar (siyah altta, beyaz üstte)
    var bg = tvEl("g", { "data-i": 24, style: "cursor:pointer" }, svg);
    var bstroke = "none", bsw = 0;
    if (my && tvSel === 24) { bstroke = "#38BDF8"; bsw = 4; }
    else if (my && tvSel === null && tvIsSrc(24)) { bstroke = "#FACC15"; bsw = 3; }
    tvEl("rect", { x: TV_BARX, y: TV_TOP, width: TV_PW, height: TV_BOT - TV_TOP, rx: 8, fill: "#2A1A10", stroke: bstroke, "stroke-width": bsw }, bg);
    var cxb = TV_BARX + TV_PW / 2;
    for (var a = 0; a < s.bar[0] && a < 5; a++) tvChecker(bg, cxb, 36 + TV_STEP * a, 0, (a === 4 && s.bar[0] > 5) ? s.bar[0] : 0);
    for (var b = 0; b < s.bar[1] && b < 5; b++) tvChecker(bg, cxb, 424 - TV_STEP * b, 1, (b === 4 && s.bar[1] > 5) ? s.bar[1] : 0);
    // toplama bölmeleri: üstte beyaz (karşı), altta siyah (sen)
    var opp = tvEl("g", {}, svg);
    tvEl("rect", { x: 692, y: TV_TOP, width: 80, height: 200, rx: 12, fill: "#172033", stroke: "#24304A", "stroke-width": 1 }, opp);
    tvText(opp, 732, TV_TOP + 22, "Beyaz", "#94A3B8", 14);
    for (var q = 0; q < s.off[0]; q++) tvEl("rect", { x: 702, y: TV_TOP + 34 + 10 * q, width: 60, height: 8, rx: 2, fill: "#F8FAFC" }, opp);
    var me = tvEl("g", { "data-i": 25, style: "cursor:pointer" }, svg);
    var ostroke = (my && tvSel !== null && tvHas(tvSel, 25)) ? "#4ADE80" : "#24304A", osw = ostroke === "#4ADE80" ? 4 : 1;
    tvEl("rect", { x: 692, y: TV_BOT - 200, width: 80, height: 200, rx: 12, fill: "#172033", stroke: ostroke, "stroke-width": osw }, me);
    tvText(me, 732, TV_BOT - 178, "Siyah (sen)", "#94A3B8", 14);
    for (var r = 0; r < s.off[1]; r++) tvEl("rect", { x: 702, y: TV_BOT - 12 - 10 * r, width: 60, height: 8, rx: 2, fill: "#111827", stroke: "#E2E8F0", "stroke-width": 1 }, me);
    box.innerHTML = ""; box.appendChild(svg);

    // zarlar
    var rem = {}, dbl = s.roll[0] && s.roll[0] === s.roll[1], dh = "";
    (s.dice || []).forEach(function (v) { rem[v] = (rem[v] || 0) + 1; });
    for (var d = 0; d < 2; d++) {
      var v = s.roll[d], live = false;
      if (v) { if (dbl) live = (s.dice || []).length > 0; else if (rem[v] > 0) { live = true; rem[v]--; } }
      dh += '<div class="tvdie' + (live ? "" : " off") + '">' + (v || "-") + "</div>";
    }
    if (dbl && s.dice.length) dh += '<div class="muted" style="align-self:center">çift: ' + s.dice.length + " hamle</div>";
    $("tvDice").innerHTML = dh;

    var turnTxt = s.ph === 0 ? "Oyun yok" : s.ph === 3 ? "Oyun bitti" : s.turn === 1 ? "Sıra sende (siyah)" : "Sıra çerçevede (beyaz)";
    $("tvTurn").textContent = turnTxt;
    $("tvTurn").style.color = (s.ph === 1 || s.ph === 2) && s.turn === 1 ? "#15803d" : "#475569";
    $("tvMsg").textContent = s.msg || "";
    $("tvRoll").disabled = !(s.turn === 1 && s.ph === 1);
    $("tvNew").textContent = tvNewAsk ? "Emin misin?" : (s.ph === 1 || s.ph === 2 ? "Yeniden başlat" : "Yeni oyun");
    var hint = "";
    if (!s.open && s.turn === 0 && (s.ph === 1 || s.ph === 2)) hint = "Çerçevede Tavla sayfası kapalı; karşı oyuncu sayfayı açınca oynar.";
    else if (s.ph === 0) hint = "Başlamak için Yeni oyun düğmesine basın.";
    else if (my && tvSel === null) hint = "Sarı çerçeveli hanelerden birine dokunup taşı seçin.";
    else if (my) hint = "Yeşil çerçeveli hedefe dokunun.";
    else if (s.turn === 1 && s.ph === 1) hint = "Zar At düğmesine basın.";
    $("tvHint").textContent = hint;
  }
  function tvChecker(parent, cx, cy, color, count) {
    tvEl("circle", { cx: cx, cy: cy, r: TV_R, fill: color === 0 ? "#F8FAFC" : "#111827", stroke: color === 0 ? "#475569" : "#E2E8F0", "stroke-width": 2 }, parent);
    if (count) tvText(parent, cx, cy + 5, String(count), color === 0 ? "#0F172A" : "#F8FAFC", 15);
  }
  function tvText(parent, x, y, t, fill, size) {
    var e = tvEl("text", { x: x, y: y, fill: fill, "font-size": size, "text-anchor": "middle", "font-family": "sans-serif", "font-weight": 600, "pointer-events": "none" }, parent);
    e.textContent = t;
  }

  function tvApply(j) {
    if (!j || !j.p) return;
    tvS = j; tvLastV = j.v;
    if (tvSel !== null && !tvIsSrc(tvSel)) tvSel = null;
    tvRender();
  }
  function tvPoll() {
    if (!tvActive || tvBusy || STOPPED) return;
    tvBusy = true;
    frameFetch("/api/tavla", {}, 8000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      tvBusy = false;
      setStatus($("tvStatus"), "");
      if (j.v !== tvLastV || !tvS || (tvS.open !== j.open)) { tvApply(j); }
    }).catch(function (e) {
      tvBusy = false;
      setStatus($("tvStatus"), "Çerçeveye bağlanılamadı (" + e.message + "). Çerçeve yazılımı güncel mi?", "err");
    });
  }
  function tvStart() {
    tvActive = true; tvPoll();
    if (tvTimer) clearInterval(tvTimer);
    tvTimer = setInterval(tvPoll, useHA ? 2200 : 800);
  }
  function tvStop() {
    tvActive = false;
    if (tvTimer) { clearInterval(tvTimer); tvTimer = null; }
  }
  function tvAct(obj) {
    if (tvBusy) { setTimeout(function () { tvAct(obj); }, 250); return; }
    tvBusy = true;
    frameFetch("/api/tavla_act", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(obj) }, 12000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        tvBusy = false;
        if (!r.ok || j.error) { setStatus($("tvStatus"), j.error || ("Çerçeve yanıtı: " + r.status), "err"); tvSel = null; tvPoll(); return; }
        setStatus($("tvStatus"), "");
        tvSel = null; tvApply(j);
      });
    }).catch(function (e) {
      tvBusy = false;
      setStatus($("tvStatus"), "Gönderilemedi: " + e.message, "err");
    });
  }

  $("tvBoard").addEventListener("click", function (ev) {
    var t = ev.target, node = null;
    while (t && t !== $("tvBoard")) { if (t.getAttribute && t.getAttribute("data-i") !== null) { node = t; break; } t = t.parentNode; }
    if (!node || !tvMyMove()) return;
    var i = parseInt(node.getAttribute("data-i"), 10);
    if (tvSel !== null && tvHas(tvSel, i)) { var f = tvSel; tvSel = null; tvRender(); tvAct({ a: "move", f: f, t: i }); return; }
    if (i !== 25 && tvIsSrc(i)) tvSel = (tvSel === i) ? null : i; else tvSel = null;
    tvRender();
  });
  $("tvRoll").addEventListener("click", function () { tvAct({ a: "roll" }); });
  $("tvNew").addEventListener("click", function () {
    if (tvS && (tvS.ph === 1 || tvS.ph === 2) && !tvNewAsk) {
      tvNewAsk = 1; tvRender();
      setTimeout(function () { tvNewAsk = 0; if (tvS) tvRender(); }, 3000);
      return;
    }
    tvNewAsk = 0; tvAct({ a: "new" });
  });


  // =====================================================================
  //  AMİRAL BATTI: karttaki oyuncu 1, çerçevedeki oyuncu 0. Durum ve kurallar çerçevededir; kart yalnızca kendi
  //  görünümünü (rakip gemileri yalnızca vurulunca görünür) gösterir ve eylem gönderir (ateş, karıştır, yeni oyun).
  // =====================================================================
  var AM_NAMES = ["Uçak gemisi", "Kruvazör", "Muhrip", "Denizaltı", "Bot"], AM_LEN = [5, 4, 3, 3, 2];
  var AM_SEA = "#12466E", AM_MISS = "#5B9BC4", AM_HIT = "#EF4444", AM_SUNK = "#7F1D1D", AM_SHIP = "#94A3B8";
  var amS = null, amSel = null, amTimer = null, amBusy = false, amLastV = -1, amActive = false, amNewAsk = 0;

  function amName(c) { return String.fromCharCode(65 + (c % 10)) + (Math.floor(c / 10) + 1); }
  function amMyTurn() { return !!amS && amS.ph === 1 && amS.turn === 1; }

  function amCell(g, x, y, size, ch, stroke, sw) {
    var col = AM_SEA;
    if (ch === "o") col = AM_MISS; else if (ch === "x") col = AM_HIT; else if (ch === "X") col = AM_SUNK;
    else if (ch >= "1" && ch <= "5") col = AM_SHIP;
    tvEl("rect", { x: x, y: y, width: size, height: size, rx: Math.max(2, size / 8), fill: col, stroke: stroke || "none", "stroke-width": sw || 0 }, g);
    var c = x + size / 2, d = size * 0.22;
    if (ch === "o") tvEl("circle", { cx: c, cy: y + size / 2, r: Math.max(2, size * 0.1), fill: "#E0F2FE", "pointer-events": "none" }, g);
    if (ch === "x" || ch === "X") {
      var a = { stroke: "#fff", "stroke-width": Math.max(1.5, size / 12), "stroke-linecap": "round", "pointer-events": "none" };
      tvEl("line", Object.assign({ x1: c - d, y1: y + size / 2 - d, x2: c + d, y2: y + size / 2 + d }, a), g);
      tvEl("line", Object.assign({ x1: c - d, y1: y + size / 2 + d, x2: c + d, y2: y + size / 2 - d }, a), g);
    }
  }

  function amRender() {
    var s = amS; if (!s) return;
    var my = amMyTurn();
    // rakip denizi: 24 piksellik kenar + 10 x 36
    var P = 36, M = 24, W = M + 10 * P + 4;
    var box = $("amOpp"); box.innerHTML = "";
    var svg = tvEl("svg", { viewBox: "0 0 " + W + " " + W });
    tvEl("rect", { x: 0, y: 0, width: W, height: W, rx: 12, fill: "#0A1F36" }, svg);
    for (var c = 0; c < 10; c++) tvText(svg, M + c * P + P / 2 - 1, 17, String.fromCharCode(65 + c), "#94A3B8", 13);
    for (var r = 0; r < 10; r++) tvText(svg, 12, M + r * P + P / 2 + 4, String(r + 1), "#94A3B8", 13);
    for (var i = 0; i < 100; i++) {
      var g = tvEl("g", { "data-c": i, style: my && s.opp.charAt(i) === "." ? "cursor:pointer" : "" }, svg);
      var stroke = null, sw = 0;
      if (i === amSel) { stroke = "#FACC15"; sw = 3; }
      else if (s.last && s.last[0] === i && s.last[1] === 1) { stroke = "#fff"; sw = 2; }
      amCell(g, M + (i % 10) * P + 1, M + Math.floor(i / 10) * P + 1, P - 2, s.opp.charAt(i), stroke, sw);
    }
    box.appendChild(svg);

    // kendi denizim
    var Q = 28, own = $("amOwn"); own.innerHTML = "";
    var sv2 = tvEl("svg", { viewBox: "0 0 " + (10 * Q + 4) + " " + (10 * Q + 4) });
    tvEl("rect", { x: 0, y: 0, width: 10 * Q + 4, height: 10 * Q + 4, rx: 10, fill: "#0A1F36" }, sv2);
    for (var k = 0; k < 100; k++) {
      var g2 = tvEl("g", {}, sv2);
      var st2 = null, sw2 = 0;
      if (s.last && s.last[0] === k && s.last[1] === 0) { st2 = "#fff"; sw2 = 2; }
      amCell(g2, 2 + (k % 10) * Q + 1, 2 + Math.floor(k / 10) * Q + 1, Q - 2, s.own.charAt(k), st2, sw2);
    }
    own.appendChild(sv2);

    // filo durumları
    var fl = "", fm = "";
    for (var n = 0; n < 5; n++) {
      fl += '<span class="amship' + (s.oa.charAt(n) === "0" ? " dead" : "") + '">' + AM_NAMES[n] + " (" + AM_LEN[n] + ")</span>";
      fm += '<span class="amship' + (s.ma.charAt(n) === "0" ? " dead" : "") + '">' + AM_NAMES[n] + " (" + AM_LEN[n] + ")</span>";
    }
    $("amFleet").innerHTML = fl; $("amFleetMe").innerHTML = fm;

    var turnTxt = s.ph === 0 ? "Oyun yok" : s.ph === 2 ? (s.win === 1 ? "Kazandın" : "Kaybettin") : s.turn === 1 ? "Sıra sende" : "Sıra çerçevede";
    $("amTurn").textContent = turnTxt;
    $("amTurn").style.color = s.ph === 2 ? (s.win === 1 ? "#15803d" : "#b91c1c") : (my ? "#15803d" : "#475569");
    $("amMsg").textContent = s.msg || "";
    $("amOppN").textContent = amSel !== null ? "· seçili: " + amName(amSel) : "";
    $("amFire").disabled = !(my && amSel !== null);
    $("amFire").textContent = amSel !== null && my ? "Ateş: " + amName(amSel) : "Ateş";
    $("amShuf").disabled = !(s.ph === 1 && s.sh === 1);
    $("amNew").textContent = amNewAsk ? "Emin misin?" : (s.ph === 1 ? "Yeniden başlat" : "Yeni oyun");
    var hint = "";
    if (s.ph === 0) hint = "Başlamak için Yeni oyun düğmesine basın.";
    else if (!s.open && s.turn === 0 && s.ph === 1) hint = "Çerçevede Amiral Battı sayfası kapalı; karşı oyuncu sayfayı açınca oynar.";
    else if (my && amSel === null) hint = "Rakip denizinde bir kareye dokunun, sonra Ateş düğmesine basın." + (s.sh === 1 ? " İlk atıştan önce filonu karıştırabilirsin." : "");
    else if (my) hint = "Ateş düğmesine basınca " + amName(amSel) + " karesine atış yapılır.";
    else if (s.ph === 1) hint = "Rakibin atışı bekleniyor." + (s.sh === 1 ? " Henüz atış yok: filonu karıştırabilirsin." : "");
    $("amHint").textContent = hint;
  }

  function amApply(j) {
    if (!j || typeof j.own !== "string") return;
    amS = j; amLastV = j.v;
    if (amSel !== null && !(amMyTurn() && j.opp.charAt(amSel) === ".")) amSel = null;
    amRender();
  }
  function amPoll() {
    if (!amActive || amBusy || STOPPED) return;
    amBusy = true;
    frameFetch("/api/amiral", {}, 8000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      amBusy = false;
      setStatus($("amStatus"), "");
      if (j.v !== amLastV || !amS || amS.open !== j.open) amApply(j);
    }).catch(function (e) {
      amBusy = false;
      setStatus($("amStatus"), "Çerçeveye bağlanılamadı (" + e.message + "). Çerçeve yazılımı güncel mi?", "err");
    });
  }
  function amStart() {
    amActive = true; amPoll();
    if (amTimer) clearInterval(amTimer);
    amTimer = setInterval(amPoll, useHA ? 2200 : 800);
  }
  function amStop() {
    amActive = false;
    if (amTimer) { clearInterval(amTimer); amTimer = null; }
  }
  function amAct(obj) {
    if (amBusy) { setTimeout(function () { amAct(obj); }, 250); return; }
    amBusy = true;
    frameFetch("/api/amiral_act", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(obj) }, 12000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        amBusy = false;
        if (!r.ok || j.error) { setStatus($("amStatus"), j.error || ("Çerçeve yanıtı: " + r.status), "err"); amSel = null; amPoll(); return; }
        setStatus($("amStatus"), "");
        amSel = null; amApply(j);
      });
    }).catch(function (e) {
      amBusy = false;
      setStatus($("amStatus"), "Gönderilemedi: " + e.message, "err");
    });
  }

  $("amOpp").addEventListener("click", function (ev) {
    var t = ev.target, node = null;
    while (t && t !== $("amOpp")) { if (t.getAttribute && t.getAttribute("data-c") !== null) { node = t; break; } t = t.parentNode; }
    if (!node || !amMyTurn()) return;
    var c = parseInt(node.getAttribute("data-c"), 10);
    if (amS.opp.charAt(c) !== ".") return;       // zaten atılmış kare seçilmez
    amSel = (amSel === c) ? null : c;
    amRender();
  });
  $("amFire").addEventListener("click", function () { if (amSel !== null && amMyTurn()) amAct({ a: "shoot", c: amSel }); });
  $("amShuf").addEventListener("click", function () { amAct({ a: "shuffle" }); });
  $("amNew").addEventListener("click", function () {
    if (amS && amS.ph === 1 && !amNewAsk) {
      amNewAsk = 1; amRender();
      setTimeout(function () { amNewAsk = 0; if (amS) amRender(); }, 3000);
      return;
    }
    amNewAsk = 0; amAct({ a: "new" });
  });


  // =====================================================================
  //  DOMİNO: karttaki oyuncu 1, çerçevedeki oyuncu 0. Durum ve kurallar çerçevededir; kart yalnızca kendi
  //  görünümünü (rakibin eli yalnızca el bitince açılır) gösterir ve eylem gönderir (oyna, çek, yeni el, sıfırla).
  //  Taş kodu a*10+b (a <= b); zincirdeki taşlar yönlüdür (sol değer, sağ değer).
  // =====================================================================
  var DM_PIP = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]],
    [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
  // ---- Domino masa istemcisi (cerceve /domino sayfasıyla aynı kod) ----
var DMT = (function () {
var CSS = ".dmt{background:#0b1220;color:#e5e7eb;border-radius:14px;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.35}" +
".dmt h3{margin:0 0 8px;font-size:17px;color:#fff}.dmt .mut{color:#94a3b8;font-size:13px}.dmt .msg{min-height:20px;margin:6px 0;color:#cbd5e1}" +
".dmt .err{color:#fca5a5}.dmt button{font:inherit;border:0;border-radius:10px;padding:10px 14px;margin:4px 6px 4px 0;background:#1d4ed8;color:#fff;cursor:pointer}" +
".dmt button.g{background:#334155}.dmt button.o{background:#b45309}.dmt button:disabled{opacity:.4;cursor:default}" +
".dmt input{font:inherit;padding:9px;border-radius:8px;border:1px solid #475569;background:#111827;color:#fff;width:60%;max-width:260px}" +
".dmt .seats{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.dmt .seat{flex:1 1 40%;min-width:120px;padding:8px 10px;border-radius:10px;background:#16233b;border:2px solid transparent}" +
".dmt .seat.me{border-color:#60a5fa}.dmt .seat.turn{border-color:#facc15;background:#2a2a14}.dmt .seat.win{border-color:#4ade80}.dmt .seat b{display:block;color:#fff}" +
".dmt .hand{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;min-height:96px}.dmt .hand svg{touch-action:manipulation}.dmt .opp{margin:4px 0;font-size:13px}.dmt .opp svg{vertical-align:middle;margin:0 2px}";
var PIP = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
function half(x, y, w, h, v) {
var s = "", r = Math.min(w, h) * 0.09, p = PIP[v] || [];
for (var i = 0; i < p.length; i++) s += "<circle cx='" + (x + w * (0.2 + 0.3 * p[i][0])).toFixed(1) + "' cy='" + (y + h * (0.2 + 0.3 * p[i][1])).toFixed(1) + "' r='" + r.toFixed(1) + "' fill='#111827'/>";
return s;
}
function tile(x, y, w, h, a, b, horiz, fill, stroke, sw, code) {
var s = "<g" + (code !== undefined ? " data-t='" + code + "'" : "") + "><rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' rx='" + (Math.min(w, h) / 6).toFixed(1) + "' fill='" + fill + "' stroke='" + stroke + "' stroke-width='" + sw + "'/>";
if (horiz) {
s += "<line x1='" + (x + w / 2) + "' y1='" + (y + h * 0.12) + "' x2='" + (x + w / 2) + "' y2='" + (y + h * 0.88) + "' stroke='#94a3b8' stroke-width='1.5'/>" + half(x, y, w / 2, h, a) + half(x + w / 2, y, w / 2, h, b);
} else {
s += "<line x1='" + (x + w * 0.12) + "' y1='" + (y + h / 2) + "' x2='" + (x + w * 0.88) + "' y2='" + (y + h / 2) + "' stroke='#94a3b8' stroke-width='1.5'/>" + half(x, y, w, h / 2, a) + half(x, y + h / 2, w, h / 2, b);
}
return s + "</g>";
}
function A(c) { return Math.floor(c / 10); }
function B(c) { return c % 10; }
function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function chainSvg(ch, last, narrow) {
var CW = 76, CH = 38, GP = 4, HC = narrow ? 6 : 8, n = ch.length, PY = CH + 22, CWD = CH, BUL = (CW - CH) / 2;
var W = 46 + HC * (CW + GP) + CH + 4, LL = 4, LR = W - 4;
var items = [], dbs = [], x = LL, blk = 0, rw = true, i;
for (i = 0; i < n; i++) {
var c = ch[i], ca = A(c), cb = B(c), dbl = ca === cb, k, w, h;
if (dbl && blk > 0) {   // komşu satırdaki dik çiftle çakışacaksa yatay çiz
var t0 = rw ? x : x - CWD;
for (k = 0; k < dbs.length; k++) if (dbs[k][0] === blk - 1 && t0 < dbs[k][1] + CWD + GP && dbs[k][1] < t0 + CWD + GP) dbl = false;
}
w = dbl ? CWD : CW; h = dbl ? CW : CH;
var fits = rw ? (x + w + GP + CWD <= LR) : (x - w - GP - CWD >= LL);
var isLast = last && last[2] === 1 && last[0] === Math.min(ca, cb) * 10 + Math.max(ca, cb);
var it = { st: isLast ? "#facc15" : "#94a3b8", sw: isLast ? 3 : 1 };
if (fits) {
var tx = rw ? x : x - w;
if (dbl) dbs.push([blk, tx]);
it.x = tx; it.y = blk * PY - (dbl ? BUL : 0); it.w = w; it.h = h; it.horiz = !dbl;
it.a = dbl ? ca : (rw ? ca : cb); it.b = dbl ? cb : (rw ? cb : ca);
x = rw ? tx + w + GP : tx - GP;
} else {
var cx = rw ? x : x - CWD;
it.x = cx; it.y = blk * PY; it.w = CWD; it.h = PY + CH; it.horiz = false; it.a = ca; it.b = cb;
rw = !rw; blk++;
x = rw ? cx + CWD + GP : cx - GP;
}
items.push(it);
}
var top = 0, bot = CH;
for (i = 0; i < items.length; i++) { top = Math.min(top, items[i].y); bot = Math.max(bot, items[i].y + items[i].h); }
var H = bot - top + 8;
var s = "<svg viewBox='0 0 " + W + " " + H + "' style='width:100%;display:block;margin:6px 0'><rect width='" + W + "' height='" + H + "' rx='12' fill='#0f2a1f'/>";
for (i = 0; i < items.length; i++) {
var t = items[i];
s += tile(t.x, t.y - top + 4, t.w, t.h, t.a, t.b, t.horiz, "#f5f0e1", t.st, t.sw);
}
return s + "</svg>";
}
function create(root, opt) {
var tok = "", name = "", S = null, sel = null, timer = null, busy = false, running = false, errTxt = "", lastKey = "";
var store = {
get: function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
};
tok = store.get(opt.key); name = store.get(opt.key + "_n");
var st = document.createElement("style"); st.textContent = CSS; root.appendChild(st);
var box = document.createElement("div"); box.className = "dmt"; root.appendChild(box);
function post(o) {
o.tok = tok;
return opt.call(o).then(function (j) { return j; });
}
function apply(j) {
if (j && j.error) { errTxt = j.error; if (j.error === "koltuk yok") { tok = ""; store.set(opt.key, ""); } return; }
errTxt = "";
if (j && j.tok) { tok = j.tok; store.set(opt.key, tok); }
S = j;
}
function poll() {
if (!running || busy) return;
if (typeof document !== "undefined" && document.hidden) return;
busy = true;
post({ a: "state" }).then(apply, function () { errTxt = "Çerçeveye ulaşılamıyor"; }).then(function () { busy = false; draw(); });
}
function act(o) {
if (busy) { setTimeout(function () { act(o); }, 200); return; }
busy = true;
post(o).then(apply, function () { errTxt = "Çerçeveye ulaşılamıyor"; }).then(function () { busy = false; sel = null; draw(); });
}
function seatsHtml(S) {
var h = "<div class='seats'>";
for (var i = 0; i < S.nm.length; i++) {
var cls = "seat" + (i === S.me ? " me" : "") + (S.ph === 1 && S.turn === i ? " turn" : "") + (S.ph === 2 && (S.win === i) ? " win" : "");
h += "<div class='" + cls + "'><b>" + esc(S.nm[i]) + (i === S.me ? " (sen)" : "") + "</b>";
if (S.st === 1) h += "<span class='mut'>" + S.nh[i] + " taş · puan " + S.sc[i] + "</span>";
else h += "<span class='mut'>hazır</span>";
h += "</div>";
}
return h + "</div>";
}
function render(h) {
var i = box.querySelector("#dmtName"), v = null, f = false, a = 0, z = 0;
if (i) { v = i.value; f = (box.getRootNode().activeElement === i); try { a = i.selectionStart; z = i.selectionEnd; } catch (x) { } }
box.innerHTML = h; bind();
var n = box.querySelector("#dmtName");
if (n && v !== null) { n.value = v; name = v; if (f) { n.focus(); try { n.setSelectionRange(a, z); } catch (x) { } } }
}
var cf = "";   // iki dokunuşlu onay: hangi düğme "Emin misin?" bekliyor
function ask(id, fn) {
if (cf === id) { cf = ""; lastKey = ""; fn(); return; }
cf = id; lastKey = ""; draw();
setTimeout(function () { if (cf === id) { cf = ""; lastKey = ""; draw(); } }, 3000);
}
function lbl(id, t) { return cf === id ? "Emin misin?" : t; }
function draw() {
var h = "";
if (!S || !S.nm || S.me < 0) {   // koltukta değiliz
var info = S && S.nm ? S : { nm: [], st: 0 };
var k0 = JSON.stringify(["u", info.st, info.nm, errTxt, cf]);
if (k0 === lastKey) return;   // değişmediyse DOM'u yenileme: yazı yazarken klavye kapanmasın
lastKey = k0;
h += "<h3>Domino masası</h3>";
if (info.st === 1) {
h += "<div class='msg'>Oyun sürüyor; yeni oyuncu alınmıyor. Masadakiler: " + (info.nm.map(esc).join(", ")) + ". Katılmak için masayı boşaltıp yeni oyun başlatabilirsin.</div>";
h += "<button class='o' id='dmtFree'>" + lbl("free", "Yeni oyun başlat (masayı boşalt)") + "</button>";
} else {
h += seatsHtml(info) + (info.nm.length ? "" : "<div class='mut'>Henüz kimse yok</div>");
if (info.nm.length >= 4) h += "<div class='msg'>Masa dolu (4 kişi)</div>";
else h += "<div><input id='dmtName' maxlength='12' placeholder='Adın' value='" + esc(name) + "'> <button id='dmtJoin'>Masaya otur</button></div>";
}
if (errTxt) h += "<div class='msg err'>" + esc(errTxt) + "</div>";
render(h); return;
}
if (S.st === 0) {   // lobi
var k1 = JSON.stringify(["l", S.nm, S.me, errTxt, cf]);
if (k1 === lastKey) return;
lastKey = k1;
h += "<h3>Domino masası: oyuncular bekleniyor</h3>" + seatsHtml(S);
h += "<div class='mut'>2 ile 4 kişi oynayabilir. Herkes oturunca Başlat'a bas.</div>";
h += "<button id='dmtStart'" + (S.nm.length < 2 ? " disabled" : "") + ">Başlat (" + S.nm.length + " kişi)</button><button class='g' id='dmtLeave'>Ayrıl</button>";
if (errTxt) h += "<div class='msg err'>" + esc(errTxt) + "</div>";
render(h); return;
}
var mine = S.me === S.turn && S.ph === 1;
var pl = {}; for (var i = 0; i < S.pl.length; i++) pl[S.pl[i][0]] = S.pl[i][1];
if (sel !== null && !pl[sel]) sel = null;
var title = S.ph === 2 ? (S.win === 8 ? "Berabere" : (S.win === S.me ? "Sen kazandın" : esc(S.nm[S.win]) + " kazandı")) : (mine ? "Sıra sende" : "Sıra: " + esc(S.nm[S.turn]));
h += "<h3>" + title + " <span class='mut'>· pazar " + S.bz + (S.le >= 0 ? " · uçlar " + S.le + " / " + S.re : "") + "</span></h3>" + seatsHtml(S);
h += chainSvg(S.ch, S.last, (box.clientWidth || 360) < 480);
h += "<div class='msg'>" + esc(S.msg) + (errTxt ? " <span class='err'>· " + esc(errTxt) + "</span>" : "") + "</div>";
h += "<div class='mut'>Elin</div><div class='hand'>";
if (!S.hand.length) h += "<span class='mut'>Elin boş</span>";
for (var k = 0; k < S.hand.length; k++) {
var c = S.hand[k], ok = mine && pl[c], isSel = sel === c;
h += "<svg width='48' height='94' viewBox='0 0 48 94'>" + tile(2, 2, 44, 90, A(c), B(c), false, mine && !ok ? "#b8bec8" : "#f5f0e1", isSel ? "#facc15" : (ok ? "#22c55e" : "#94a3b8"), isSel ? 4 : (ok ? 3 : 1), c) + "</svg>";
}
h += "</div>";
if (S.ph === 1) {
var m = sel !== null ? pl[sel] : 0;
h += "<button id='dmtL'" + (m & 1 ? "" : " disabled") + ">Sola oyna</button><button id='dmtR'" + (m & 2 ? "" : " disabled") + ">Sağa oyna</button><button class='o' id='dmtD'" + (S.dr ? "" : " disabled") + ">Pazardan çek</button>";
h += "<div style='margin-top:6px'><button class='g' id='dmtNew'>" + lbl("new", "Yeni el") + "</button><button class='g' id='dmtLobby'>" + lbl("lobby", "Yeni oyun (lobiye dön)") + "</button></div>";
} else {
h += "<button id='dmtNew'>Yeni el</button><button class='g' id='dmtLobby'>" + lbl("lobby", "Yeni oyun (lobiye dön)") + "</button>";
if (S.opp && S.opp.length) {
h += "<div class='mut' style='margin-top:8px'>Elde kalanlar</div>";
for (var p = 0; p < S.opp.length; p++) {
h += "<div class='opp'>" + esc(S.nm[p]) + ": ";
if (!S.opp[p].length) h += "elini bitirdi";
for (var q = 0; q < S.opp[p].length; q++) h += "<svg width='44' height='24' viewBox='0 0 44 24'>" + tile(1, 1, 42, 22, A(S.opp[p][q]), B(S.opp[p][q]), true, "#f5f0e1", "#94a3b8", 1) + "</svg>";
h += "</div>";
}
}
}
var key = JSON.stringify([S.v, sel, errTxt, S.ph, S.me, S.st, S.nm, cf]);
if (key === lastKey) return;   // değişmediyse DOM'u yenileme (dokunuşlar kaybolmasın)
lastKey = key;
render(h);
}
function bind() {
function $(id) { return box.querySelector("#" + id); }
var e;
if ((e = $("dmtJoin"))) e.onclick = function () {
name = ($("dmtName").value || "").replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü _.-]/g, "").trim().slice(0, 12);
store.set(opt.key + "_n", name); lastKey = "";
act({ a: "join", name: name });
};
if ((e = $("dmtStart"))) e.onclick = function () { lastKey = ""; act({ a: "start" }); };
if ((e = $("dmtLeave"))) e.onclick = function () { lastKey = ""; act({ a: "leave" }); };
if ((e = $("dmtNew"))) e.onclick = function () {
if (S && S.ph === 1) ask("new", function () { act({ a: "new" }); });   // el sürerken onay ister
else act({ a: "new" });
};
if ((e = $("dmtLobby"))) e.onclick = function () { ask("lobby", function () { act({ a: "lobby" }); }); };
if ((e = $("dmtFree"))) e.onclick = function () { ask("free", function () { act({ a: "lobby" }); }); };
if ((e = $("dmtL"))) e.onclick = function () { if (sel !== null) act({ a: "play", t: sel, s: 0 }); };
if ((e = $("dmtR"))) e.onclick = function () { if (sel !== null) act({ a: "play", t: sel, s: 1 }); };
if ((e = $("dmtD"))) e.onclick = function () { act({ a: "draw" }); };
var hs = box.querySelectorAll(".hand svg");
for (var i = 0; i < hs.length; i++) hs[i].onclick = function (ev) {
var g = this.querySelector("g"); if (!g) return;
var c = parseInt(g.getAttribute("data-t"), 10);
var pl = {}; if (S) for (var j = 0; j < S.pl.length; j++) pl[S.pl[j][0]] = 1;
if (!pl[c]) return;
sel = (sel === c) ? null : c; lastKey = ""; draw();
};
}
return {
start: function () { if (running) return; running = true; lastKey = ""; poll(); timer = setInterval(poll, opt.poll || 900); },
stop: function () { running = false; if (timer) { clearInterval(timer); timer = null; } }
};
}
return { create: create, tile: tile, chainSvg: chainSvg };
})();
  var dmS = null, dmSel = null, dmTimer = null, dmBusy = false, dmLastV = -1, dmActive = false, dmNewAsk = 0, dmResetAsk = 0;

  function dmA(c) { return Math.floor(c / 10); }
  function dmB(c) { return c % 10; }
  function dmMask(code) {
    if (!dmS || !dmS.pl) return 0;
    for (var i = 0; i < dmS.pl.length; i++) if (dmS.pl[i][0] === code) return dmS.pl[i][1];
    return 0;
  }
  function dmMyTurn() { return !!dmS && dmS.ph === 1 && dmS.turn === 1; }

  // Tek taşı çiz: yatay (sol a, sağ b) ya da dikey (üst a, alt b)
  function dmTile(svg, x, y, w, h, a, b, horiz, fill, stroke, sw, code) {
    var g = tvEl("g", code === undefined ? {} : { "data-t": code }, svg);
    tvEl("rect", { x: x, y: y, width: w, height: h, rx: Math.min(w, h) / 6, fill: fill, stroke: stroke || "#94a3b8", "stroke-width": sw || 1 }, g);
    var hw = horiz ? w / 2 : w, hh = horiz ? h : h / 2, r = Math.min(hw, hh) * 0.09;
    if (horiz) tvEl("line", { x1: x + w / 2, y1: y + h * 0.12, x2: x + w / 2, y2: y + h * 0.88, stroke: "#94a3b8", "stroke-width": 1.5, "pointer-events": "none" }, g);
    else tvEl("line", { x1: x + w * 0.12, y1: y + h / 2, x2: x + w * 0.88, y2: y + h / 2, stroke: "#94a3b8", "stroke-width": 1.5, "pointer-events": "none" }, g);
    [a, b].forEach(function (v, half) {
      var ox = horiz ? x + half * hw : x, oy = horiz ? y : y + half * hh;
      DM_PIP[v].forEach(function (p) {
        tvEl("circle", { cx: ox + hw * (0.2 + 0.3 * p[0]), cy: oy + hh * (0.2 + 0.3 * p[1]), r: r, fill: "#111827", "pointer-events": "none" }, g);
      });
    });
    return g;
  }

  function dmRender() {
    var s = dmS; if (!s) return;
    var my = dmMyTurn();
    // zincir: yılan düzeni (masa istemcisiyle ortak çizim; çift taşlar dik)
    var narrow = ($("dmChain").clientWidth || 600) < 480;
    $("dmChain").innerHTML = DMT.chainSvg(s.ch, s.last, narrow);

    // kendi elim: satırda 8 taş, dikey
    var HWd = 54, HHt = 106, HPX = 62, HPY = 114, HPR = narrow ? 6 : 8, hn = s.hand.length;
    var hrows = Math.max(1, Math.ceil(hn / HPR));
    var hbox = $("dmHand"); hbox.innerHTML = "";
    var hs = tvEl("svg", { viewBox: "0 0 " + (HPR * HPX) + " " + (hrows * HPY + 4) });
    tvEl("rect", { x: 0, y: 0, width: HPR * HPX, height: hrows * HPY + 4, rx: 12, fill: "#0f172a" }, hs);
    for (var k = 0; k < hn; k++) {
      var code = s.hand[k], m = dmMask(code);
      var fill = my && !m ? "#cbd5e1" : "#f5f0e1", stroke = "#94a3b8", sw = 1;
      if (my && m) { stroke = "#22c55e"; sw = 2.5; }
      if (dmSel === code) { stroke = "#facc15"; sw = 4; }
      var g = dmTile(hs, 4 + (k % HPR) * HPX, 4 + Math.floor(k / HPR) * HPY, HWd, HHt, dmA(code), dmB(code), false, fill, stroke, sw, code);
      if (my && m) g.style.cursor = "pointer";
    }
    hbox.appendChild(hs);
    if (!hn) hbox.innerHTML = '<div class="hint">Elin boş</div>';

    // oyun bitince rakibin kalan taşları
    var ob = $("dmOppBox"), over = s.ph === 2 && s.opp && s.opp.length > 0;
    ob.classList.toggle("hidden", !over);
    if (over) {
      var od = $("dmOpp"); od.innerHTML = "";
      var on = s.opp.length, OP = 8, orows = Math.ceil(on / OP);
      var os = tvEl("svg", { viewBox: "0 0 " + (OP * 64) + " " + (orows * 36 + 4) });
      s.opp.forEach(function (c, i) { dmTile(os, 4 + (i % OP) * 64, 4 + Math.floor(i / OP) * 36, 58, 29, dmA(c), dmB(c), true, "#f1dede", "#94a3b8", 1); });
      od.appendChild(os);
    }

    var turnTxt = s.ph === 0 ? "Oyun yok" : s.ph === 2 ? (s.win === 2 ? "Berabere" : (s.win === 1 ? "Kazandın" : "Kaybettin")) : s.turn === 1 ? "Sıra sende" : "Sıra çerçevede";
    $("dmTurn").textContent = turnTxt;
    $("dmTurn").style.color = s.ph === 2 ? (s.win === 1 ? "#15803d" : s.win === 2 ? "#a16207" : "#b91c1c") : (my ? "#15803d" : "#475569");
    $("dmMsg").textContent = s.msg || "";
    $("dmScore").textContent = "Puan: Sen " + s.sc[0] + " – Rakip " + s.sc[1];
    $("dmInfo").textContent = "· Rakipte " + s.nh + " taş · Pazar " + s.bz + (s.rd ? " · " + s.rd + ". el biti" : "");
    $("dmEnds").textContent = s.le >= 0 ? "(sol uç " + s.le + ", sağ uç " + s.re + ")" : "";
    var mk = dmSel !== null ? dmMask(dmSel) : 0;
    $("dmLeft").disabled = !(my && (mk & 1));
    $("dmRight").disabled = !(my && (mk & 2));
    $("dmDraw").disabled = !(s.dr === 1);
    $("dmNew").textContent = dmNewAsk ? "Emin misin?" : "Yeni el";
    $("dmReset").textContent = dmResetAsk ? "Emin misin?" : "Puanı sıfırla";
    var hint = "";
    if (s.ph === 0) hint = "Başlamak için Yeni el düğmesine basın.";
    else if (s.ph === 2) hint = s.win === 2 ? "Oyun berabere bitti." : "El bitti. Yeni el ile devam edin.";
    else if (!s.open && s.turn === 0) hint = "Çerçevede Domino sayfası kapalı; karşı oyuncu sayfayı açınca oynar.";
    else if (my && s.dr === 1) hint = "Oynayacak taşın yok: Pazardan çek düğmesine basın.";
    else if (my && dmSel === null) hint = "Yeşil çerçeveli bir taşa dokunun, sonra Sola ya da Sağa oyna düğmesine basın.";
    else if (my) hint = (mk === 3 ? "Taş iki uca da uyuyor: istediğin tarafı seç." : mk === 1 ? "Taş yalnızca sola uyuyor." : "Taş yalnızca sağa uyuyor.");
    else hint = "Rakibin hamlesi bekleniyor.";
    $("dmHint").textContent = hint;
  }

  function dmApply(j) {
    if (!j || !j.hand) return;
    dmS = j; dmLastV = j.v;
    if (dmSel !== null && !(dmMyTurn() && dmMask(dmSel))) dmSel = null;
    dmRender();
  }
  function dmPoll() {
    if (!dmActive || dmBusy || STOPPED) return;
    dmBusy = true;
    frameFetch("/api/domino", {}, 8000).then(function (r) {
      if (!r.ok) throw new Error("Çerçeve yanıtı: " + r.status);
      return r.json();
    }).then(function (j) {
      dmBusy = false;
      setStatus($("dmStatus"), "");
      if (j.v !== dmLastV || !dmS || dmS.open !== j.open) dmApply(j);
    }).catch(function (e) {
      dmBusy = false;
      setStatus($("dmStatus"), "Çerçeveye bağlanılamadı (" + e.message + "). Çerçeve yazılımı güncel mi?", "err");
    });
  }
  function dmStartC() {
    dmActive = true; dmPoll();
    if (dmTimer) clearInterval(dmTimer);
    dmTimer = setInterval(dmPoll, useHA ? 2200 : 800);
  }
  function dmStopC() {
    dmActive = false;
    if (dmTimer) { clearInterval(dmTimer); dmTimer = null; }
  }

  var dmSub = "c", dmtClient = null;
  try { dmSub = localStorage.getItem("pfc_dm_sub") === "t" ? "t" : "c"; } catch (e) { }
  function dmtCall(o) {
    return frameFetch("/api/dmt", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(o) }, 12000).then(function (r) {
      return r.json().catch(function () { return { error: "Geçersiz yanıt (" + r.status + ")" }; });
    });
  }
  function dmShowSub() {
    $("dmClassic").classList.toggle("hidden", dmSub === "t");
    $("dmtBox").classList.toggle("hidden", dmSub !== "t");
    $("dmtInv").classList.toggle("hidden", dmSub !== "t");
    $("dmtInvLocal").textContent = FRAME ? "Aynı Wi-Fi'dekiler: " + FRAME.replace(/\/+$/, "") + "/domino" : "Çerçeve adresi tanımlı değil";
    $("dmModeC").classList.toggle("ghost", dmSub === "t");
    $("dmModeT").classList.toggle("ghost", dmSub !== "t");
  }
  function dmStart() {
    dmShowSub();
    if (dmSub === "t") {
      dmStopC();
      if (!dmtClient) dmtClient = DMT.create($("dmtBox"), { call: dmtCall, key: "pfc_dmt_tok", poll: useHA ? 2200 : 900 });
      dmtClient.start();
    } else {
      if (dmtClient) dmtClient.stop();
      dmStartC();
    }
  }
  function dmStop() {
    dmStopC();
    if (dmtClient) dmtClient.stop();
  }
  $("dmModeC").addEventListener("click", function () { dmSub = "c"; try { localStorage.setItem("pfc_dm_sub", "c"); } catch (e) { } dmStart(); });
  $("dmModeT").addEventListener("click", function () { dmSub = "t"; try { localStorage.setItem("pfc_dm_sub", "t"); } catch (e) { } dmStart(); });

  function dmCopy(txt, ok) {
    var done = function () { $("dmtInvSt").textContent = ok; };
    try { navigator.clipboard.writeText(txt).then(done, function () { $("dmtInvSt").textContent = "Kopyalanamadı: " + txt; }); }
    catch (e) { $("dmtInvSt").textContent = "Kopyalanamadı: " + txt; }
  }
  try { $("dmtInvUrl").value = localStorage.getItem("pfc_dmt_pub") || ""; } catch (e) { }
  $("dmtInvUrl").addEventListener("change", function () { try { localStorage.setItem("pfc_dmt_pub", $("dmtInvUrl").value.trim()); } catch (e) { } });
  $("dmtInvCopyL").addEventListener("click", function () {
    var u = FRAME ? FRAME.replace(/\/+$/, "") + "/domino" : "";
    if (u) dmCopy(u, "Ev içi bağlantı kopyalandı");
  });
  $("dmtInvCopyR").addEventListener("click", function () {
    var u = $("dmtInvUrl").value.trim();
    if (!/^https?:\/\//.test(u)) { $("dmtInvSt").textContent = "Önce tünel adresini yazın (https://...)"; return; }
    try { localStorage.setItem("pfc_dmt_pub", u); } catch (e) { }
    dmCopy(u, "Ev dışı bağlantı kopyalandı");
  });

  // ---- çerçeveyi hotspot moduna al (ev Wi-Fi'sinden ayrılır, kendi ağını açar) ----
  var hotArm = null;
  $("dmtHot").addEventListener("click", function () {
    var b = $("dmtHot"), st = $("dmtHotSt");
    if (!hotArm) {
      b.textContent = "Emin misin? Çerçeve ev ağından ayrılacak";
      hotArm = setTimeout(function () { hotArm = null; b.textContent = "Çerçeveyi hotspot moduna al"; }, 4000);
      return;
    }
    clearTimeout(hotArm); hotArm = null; b.textContent = "Çerçeveyi hotspot moduna al";
    st.textContent = "Komut gönderiliyor...";
    var wait = "Çerçeve ~20 sn içinde kendi Wi-Fi ağını açar (varsayılan ad: digital-frame Fallback Hotspot). Telefonu o ağa bağlayıp çerçevenin ekranındaki QR kodları okutun.";
    frameFetch("/api/hotspot", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ a: "on" }) }, 12000).then(function (r) {
      return r.json().catch(function () { return {}; });
    }).then(function (j) {
      st.textContent = (j && j.ok) ? "Komut alındı. " + wait : ((j && j.error) || "Yanıt alınamadı") + ". Çerçeve ağdan ayrılmış olabilir: " + wait;
    }, function () {
      st.textContent = "Yanıt gelmedi; çerçeve ağdan ayrılmış olabilir. " + wait;
    });
  });
  function dmAct(obj) {
    if (dmBusy) { setTimeout(function () { dmAct(obj); }, 250); return; }
    dmBusy = true;
    frameFetch("/api/domino_act", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(obj) }, 12000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        dmBusy = false;
        if (!r.ok || j.error) { setStatus($("dmStatus"), j.error || ("Çerçeve yanıtı: " + r.status), "err"); dmSel = null; dmPoll(); return; }
        setStatus($("dmStatus"), "");
        dmSel = null; dmApply(j);
      });
    }).catch(function (e) {
      dmBusy = false;
      setStatus($("dmStatus"), "Gönderilemedi: " + e.message, "err");
    });
  }

  $("dmHand").addEventListener("click", function (ev) {
    var t = ev.target, node = null;
    while (t && t !== $("dmHand")) { if (t.getAttribute && t.getAttribute("data-t") !== null) { node = t; break; } t = t.parentNode; }
    if (!node || !dmMyTurn()) return;
    var c = parseInt(node.getAttribute("data-t"), 10);
    if (!dmMask(c)) return;                      // oynanamayan taş seçilmez
    dmSel = (dmSel === c) ? null : c;
    dmRender();
  });
  $("dmLeft").addEventListener("click", function () { if (dmSel !== null && (dmMask(dmSel) & 1)) dmAct({ a: "play", t: dmSel, s: 0 }); });
  $("dmRight").addEventListener("click", function () { if (dmSel !== null && (dmMask(dmSel) & 2)) dmAct({ a: "play", t: dmSel, s: 1 }); });
  $("dmDraw").addEventListener("click", function () { dmAct({ a: "draw" }); });
  $("dmNew").addEventListener("click", function () {
    if (dmS && dmS.ph === 1 && !dmNewAsk) {
      dmNewAsk = 1; dmRender();
      setTimeout(function () { dmNewAsk = 0; if (dmS) dmRender(); }, 3000);
      return;
    }
    dmNewAsk = 0; dmAct({ a: "new" });
  });
  $("dmReset").addEventListener("click", function () {
    if (!dmResetAsk) {
      dmResetAsk = 1; if (dmS) dmRender();
      setTimeout(function () { dmResetAsk = 0; if (dmS) dmRender(); }, 3000);
      return;
    }
    dmResetAsk = 0; dmAct({ a: "reset" });
  });

  var onUnload = function (e) { if (dirty || dDirty || mDirty) { e.preventDefault(); e.returnValue = ""; } };
  window.addEventListener("beforeunload", onUnload);

  renderCards();
  return {
    start: function () { resolveMode().then(loadPhotos); },
    stop: function () {
      STOPPED = true; window.removeEventListener("beforeunload", onUnload);
      if (sysTimer) { clearInterval(sysTimer); sysTimer = null; }
      tvStop(); amStop(); dmStop();
    },
    resume: function () { if (!STOPPED) return; STOPPED = false; window.addEventListener("beforeunload", onUnload); if (!$("paneS").classList.contains("hidden")) sysShow(); if (!$("paneT").classList.contains("hidden")) tvStart(); if (!$("paneA").classList.contains("hidden")) amStart(); if (!$("paneO").classList.contains("hidden")) dmStart(); }
  };

}

class PictureFrameCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; }

  setConfig(config) {
    const cfg = Object.assign({}, config || {});
    const sig = JSON.stringify(cfg);
    if (sig === this._sig && this._ctl) return;
    this._sig = sig; this._config = cfg;
    this._teardown();
    this.shadowRoot.innerHTML = '<style>:host{display:block}.root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#1e293b}' +
      '.root *{box-sizing:border-box}.wrap{max-width:760px;margin:0 auto}' + CSS.replace(/\*\s*\{\s*box-sizing:\s*border-box;\s*\}/, '').replace(/body\s*\{[^}]*\}/, '').replace(/\.wrap\s*\{[^}]*\}/, '') +
      '</style><div class="root">' + HTML + '</div>';
    this._started = false;
    this._ctl = pfInit(this, this.shadowRoot, { cfg: () => this._config, hass: () => this._hass });
    if (this._hass) { this._started = true; this._ctl.start(); }
  }

  _teardown() { if (this._ctl) { try { this._ctl.stop(); } catch (e) {} this._ctl = null; } }
  connectedCallback() { if (this._ctl && this._ctl.resume) this._ctl.resume(); }
  disconnectedCallback() { if (this._ctl) this._ctl.stop(); }

  set hass(hass) {
    this._hass = hass;
    if (this._ctl && !this._started) { this._started = true; this._ctl.start(); }
  }

  getCardSize() { return 12; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('picture-frame-card-editor'); }
}

const EDITOR_LABELS = Object.assign({
  frame_url: 'Çerçeve adresi (ev ağı, örn. http://192.168.1.41:8080)',
  mode: 'Bağlantı yöntemi', shell_prefix: 'shell_command ön eki', media_folder: 'HA medya klasörü adı',
  device: 'Çerçeve cihazı (sistem varlıkları buradan bulunur)',
}, Object.fromEntries(SYS.map((d) => [d.k, d.s])));
const EDITOR_SCHEMA = [
  { name: 'frame_url', selector: { text: {} } },
  { name: 'mode', selector: { select: { mode: 'dropdown', options: [
    { value: 'auto', label: 'Otomatik' }, { value: 'direct', label: 'Doğrudan (ev ağı)' }, { value: 'ha', label: 'HA üzerinden (uzaktan)' } ] } } },
  { name: 'device', selector: { device: {} } },
  { type: 'expandable', title: 'Gelişmiş: adlar',
    schema: [{ name: 'shell_prefix', selector: { text: {} } }, { name: 'media_folder', selector: { text: {} } }] },
  { type: 'expandable', title: 'Sistem varlıklarını elle eşleştir (boşsa görünen addan otomatik bulunur)',
    schema: SYS.map((d) => ({ name: d.k, selector: { entity: { domain: d.d } } })) },
];
const TOP_KEYS = ['frame_url', 'mode', 'device', 'shell_prefix', 'media_folder'];

class PictureFrameCardEditor extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }
  set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EDITOR_LABELS[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    const c = this._config, data = {};
    TOP_KEYS.forEach((k) => { data[k] = c[k]; });
    Object.assign(data, c.entities || {});
    this._form.hass = this._hass; this._form.schema = EDITOR_SCHEMA; this._form.data = data;
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {}, cfg = Object.assign({}, this._config);
    TOP_KEYS.concat(['entities']).forEach((k) => delete cfg[k]);
    TOP_KEYS.forEach((k) => { if (v[k]) cfg[k] = v[k]; });
    const ents = {}; SYS.forEach((d) => { if (v[d.k]) ents[d.k] = v[d.k]; });
    if (Object.keys(ents).length) cfg.entities = ents;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('picture-frame-card-editor')) customElements.define('picture-frame-card-editor', PictureFrameCardEditor);
if (!customElements.get('picture-frame-card')) customElements.define('picture-frame-card', PictureFrameCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'picture-frame-card', name: 'Fotoğraf Çerçevesi Kartı', description: 'Fotoğraf yükleme/sıralama, kontrol kartları ve sistem durumu (ESP32 çerçeve)' });
