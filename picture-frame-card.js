/*
 * picture-frame-card — ESP32 fotoğraf çerçevesi yönetimi (Fotoğraflar / Kontroller / Sistem).   v1
 * picture_frame.html dosyasının dashboard kartı hâli. Kurulum:
 *   /config/www/community/picture-frame-card/picture-frame-card.js
 *   Kaynak: /local/community/picture-frame-card/picture-frame-card.js (JavaScript module)
 * Kullanım: type: custom:picture-frame-card   (seçenekler için picture-frame-kart.yaml)
 * Evde doğrudan çerçeveye, dışarıda Home Assistant (shell_command) üzerinden bağlanır; "mode: auto" ikisini kendisi seçer.
 */
const CSS = "\n    * { box-sizing: border-box; }\n    body { font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; background: #f5f7fa; color: #1e293b; margin: 0; padding: 16px; }\n    .wrap { max-width: 760px; margin: 0 auto; }\n    .tabs { display: flex; gap: 8px; margin-bottom: 14px; }\n    .tab { flex: 1; padding: 11px; border: none; border-radius: 10px; background: #e2e8f0; color: #334155; font-size: 15px; font-weight: 600; cursor: pointer; }\n    .tab.active { background: #2563eb; color: #fff; }\n    .card { background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(0,0,0,.06); margin-bottom: 14px; }\n    h2 { font-size: 16px; margin: 0 0 12px; }\n    .upload-box { border: 2px dashed #cbd5e1; border-radius: 12px; padding: 22px 16px; text-align: center; cursor: pointer; display: block; margin-bottom: 14px; }\n    .upload-box:hover { border-color: #2563eb; }\n    #edCanvas { width: 100%; aspect-ratio: 800/480; border-radius: 10px; background: #000; touch-action: none; cursor: grab; display: block; }\n    #edCanvas.drag { cursor: grabbing; }\n    .edbtns { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 4px; }\n    .ctl.sm { padding: 6px 0; }\n    .ctl.sm .nm { flex: 0 0 92px; font-size: 13px; }\n    .thumb.over { outline: 3px solid #2563eb; }\n    .thumb .badge { position: absolute; top: 6px; left: 6px; min-width: 26px; padding: 3px 7px; border-radius: 13px; background: rgba(15,23,42,.88); color: #fff; font-size: 12px; font-weight: 700; text-align: center; }\n    .thumb .mv { position: absolute; bottom: 22px; width: 30px; height: 30px; border-radius: 50%; border: none; background: rgba(37,99,235,.92); color: #fff; font-size: 13px; cursor: pointer; }\n    .thumb .mv.l { left: 6px; } .thumb .mv.r { right: 6px; }\n    .grid.sorting .thumb { cursor: grab; }\n    button.btn { padding: 11px 14px; border: none; border-radius: 10px; background: #2563eb; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }\n    button.btn.full { width: 100%; }\n    button.btn.ghost { background: #e2e8f0; color: #334155; }\n    button.btn.danger { background: #dc2626; }\n    button.btn.small { padding: 7px 10px; font-size: 13px; border-radius: 8px; }\n    button:disabled { background: #94a3b8 !important; color: #fff !important; cursor: not-allowed; }\n    .status { margin-top: 10px; font-size: 13px; text-align: center; color: #475569; min-height: 18px; }\n    .status.err { color: #b91c1c; }\n    .status.ok { color: #15803d; }\n    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }\n    .thumb { position: relative; border-radius: 10px; overflow: hidden; background: #0f172a; aspect-ratio: 800/480; }\n    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }\n    .thumb .name { position: absolute; left: 0; right: 0; bottom: 0; padding: 4px 6px; font-size: 11px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.75)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .thumb .del { position: absolute; top: 6px; right: 6px; width: 30px; height: 30px; border-radius: 50%; border: none; background: rgba(220,38,38,.92); color: #fff; font-size: 16px; cursor: pointer; }\n    .row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }\n    .row:last-child { border-bottom: none; }\n    .row .info { flex: 1; min-width: 0; }\n    .row .t { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .row .s { font-size: 12px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .row .acts { display: flex; gap: 6px; flex-shrink: 0; }\n    .form { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n    .form label { font-size: 12px; color: #475569; display: block; margin-bottom: 3px; }\n    .form .full { grid-column: 1 / -1; }\n    input[type=text], input[type=number], select { width: 100%; padding: 9px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #fff; }\n    .hint { font-size: 12px; color: #64748b; margin-top: 4px; }\n    .muted { color: #64748b; font-size: 13px; }\n    .bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; }\n    .hidden { display: none !important; }\n    .stat { padding: 10px 0; border-bottom: 1px solid #e2e8f0; cursor: pointer; }\n    .stat:last-child { border-bottom: none; }\n    .stat .top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }\n    .stat .nm { font-weight: 600; font-size: 14px; }\n    .stat .val { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }\n    .stat .sub { font-size: 12px; color: #64748b; margin-top: 4px; }\n    .meter { height: 8px; border-radius: 4px; background: #e2e8f0; overflow: hidden; }\n    .meter > i { display: block; height: 100%; width: 0; background: #22c55e; transition: width .4s, background .4s; }\n    .ctl { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }\n    .ctl:last-child { border-bottom: none; }\n    .ctl .nm { flex: 0 0 150px; font-weight: 600; font-size: 14px; }\n    .ctl input[type=range] { flex: 1; }\n    .ctl select { flex: 1; }\n    .ctl .v { width: 52px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }\n  ";
const HTML = "<div class=\"wrap\">\n  <div class=\"tabs\">\n    <button class=\"tab active\" id=\"tabPhotos\">Fotoğraflar</button>\n    <button class=\"tab\" id=\"tabCtrl\">Kontroller</button>\n    <button class=\"tab\" id=\"tabSys\">Sistem</button>\n  </div>\n\n  <!-- ============================ FOTOĞRAFLAR ============================ -->\n  <div id=\"paneP\">\n    <div class=\"card\">\n      <h2>Yeni fotoğraf</h2>\n      <label class=\"upload-box\" for=\"fileInput\">\n        <strong>Fotoğraf Seç veya Çek</strong><br />\n        <span style=\"font-size:12px;color:#64748b;\">Seçtikten sonra kırpıp yakınlaştırabilirsiniz; 800x480 boyutuna otomatik getirilir</span>\n        <input type=\"file\" id=\"fileInput\" accept=\"image/*\" hidden />\n      </label>\n\n      <div id=\"imgEditor\" class=\"hidden\">\n        <canvas id=\"edCanvas\" width=\"800\" height=\"480\"></canvas>\n        <div class=\"hint\" style=\"text-align:center\">Sürükleyerek konumlandırın · fare tekerleği / iki parmakla yakınlaştırın. Gördüğünüz kadraj çerçevede de aynen görünür.</div>\n        <div class=\"edbtns\">\n          <button class=\"btn small ghost\" id=\"edRotL\">⟲ Sola</button>\n          <button class=\"btn small ghost\" id=\"edRotR\">⟳ Sağa</button>\n          <button class=\"btn small ghost\" id=\"edFlip\">⇋ Çevir</button>\n          <button class=\"btn small ghost\" id=\"edFill\">Doldur</button>\n          <button class=\"btn small ghost\" id=\"edFit\">Sığdır</button>\n          <button class=\"btn small ghost\" id=\"edReset\">Sıfırla</button>\n          <button class=\"btn small ghost\" id=\"edCancelImg\">Vazgeç</button>\n        </div>\n        <div class=\"ctl sm\"><div class=\"nm\">Yakınlaştır</div><input type=\"range\" id=\"edZoom\" min=\"50\" max=\"400\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edZoomV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Parlaklık</div><input type=\"range\" id=\"edBr\" min=\"50\" max=\"150\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edBrV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Kontrast</div><input type=\"range\" id=\"edCt\" min=\"50\" max=\"150\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edCtV\">%100</div></div>\n        <div class=\"ctl sm edf\"><div class=\"nm\">Doygunluk</div><input type=\"range\" id=\"edSat\" min=\"0\" max=\"200\" step=\"1\" value=\"100\" /><div class=\"v\" id=\"edSatV\">%100</div></div>\n      </div>\n      <button class=\"btn full\" id=\"sendBtn\" disabled style=\"margin-top:10px\">Çerçeveye Gönder</button>\n      <div class=\"status\" id=\"upStatus\"></div>\n    </div>\n\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Çerçevedeki fotoğraflar <span class=\"muted\" id=\"photoCount\"></span></h2>\n        <div style=\"display:flex;gap:6px\">\n          <button class=\"btn small danger\" id=\"delCurBtn\" title=\"Çerçevede şu an görünen fotoğrafı siler\">Aktifi sil</button>\n          <button class=\"btn small ghost\" id=\"sortBtn\">Sırala</button>\n          <button class=\"btn small ghost\" id=\"refreshBtn\">Yenile</button>\n        </div>\n      </div>\n      <div id=\"sortBar\" class=\"hidden\" style=\"margin-bottom:10px\">\n        <div class=\"edbtns\" style=\"margin-top:0\">\n          <button class=\"btn small ghost\" id=\"sortShuffle\">Karıştır</button>\n          <button class=\"btn small ghost\" id=\"sortReverse\">Ters çevir</button>\n          <button class=\"btn small ghost\" id=\"sortAz\">A → Z</button>\n          <button class=\"btn small ghost\" id=\"sortDefault\">Varsayılan</button>\n          <button class=\"btn small\" id=\"sortSave\" disabled>Sırayı kaydet</button>\n        </div>\n        <div class=\"hint\">Fotoğrafları sürükleyin veya ◀ ▶ ile taşıyın; çerçevede bu sırayla gösterilir. Yeni yüklenenler sona eklenir. \"Varsayılan\" yükleme sırasına döndürür.</div>\n      </div>\n      <div class=\"grid\" id=\"photoGrid\"></div>\n      <div class=\"status\" id=\"listStatus\"></div>\n    </div>\n  </div>\n\n  <!-- ============================ KONTROLLER ============================ -->\n  <div id=\"paneC\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"bar\">\n        <h2 style=\"margin:0\">Kartlar <span class=\"muted\" id=\"cardCount\"></span></h2>\n        <button class=\"btn small\" id=\"addBtn\">+ Kart ekle</button>\n      </div>\n      <div id=\"cardList\"></div>\n      <div class=\"status\" id=\"cfgStatus\"></div>\n      <button class=\"btn full\" id=\"saveCfgBtn\" disabled style=\"margin-top:10px\">Kaydet ve çerçeveyi yeniden başlat</button>\n      <div class=\"hint\" style=\"text-align:center\">Kaydedince çerçeve ~10 sn içinde yeniden başlar ve yeni kartları yükler.</div>\n    </div>\n\n    <div class=\"card hidden\" id=\"editor\">\n      <h2 id=\"editorTitle\">Kart</h2>\n      <div class=\"form\">\n        <div class=\"full\">\n          <label>Home Assistant varlığı (yazarak arayın)</label>\n          <input type=\"text\" id=\"fEntity\" list=\"entityList\" placeholder=\"light.salon\" autocomplete=\"off\" />\n          <datalist id=\"entityList\"></datalist>\n          <div class=\"hint\" id=\"entityState\"></div>\n        </div>\n        <div><label>Kart adı</label><input type=\"text\" id=\"fName\" maxlength=\"40\" /></div>\n        <div><label>Simge</label><select id=\"fIcon\"></select></div>\n        <div>\n          <label>Tür</label>\n          <select id=\"fKind\">\n            <option value=\"toggle\">Aç / Kapat (durum gösterir)</option>\n            <option value=\"call\">Tek dokunuşluk (sahne, betik, düğme)</option>\n            <option value=\"show\">Sadece göster (sensör vb.)</option>\n          </select>\n        </div>\n        <div><label>HA hizmeti</label><input type=\"text\" id=\"fSvc\" placeholder=\"light.toggle\" /></div>\n        <div><label>Öznitelik (isteğe bağlı)</label><input type=\"text\" id=\"fAttr\" placeholder=\"current_temperature\" /></div>\n        <div><label>Birim (isteğe bağlı)</label><input type=\"text\" id=\"fUnit\" maxlength=\"8\" placeholder=\"°C\" /></div>\n        <div class=\"full\">\n          <label style=\"display:flex;gap:8px;align-items:center;font-size:13px;color:#1e293b\">\n            <input type=\"checkbox\" id=\"fLong\" /> Yanlışlıkla basılmasın: yalnızca basılı tutunca çalışsın (kapı, garaj vb.)\n          </label>\n        </div>\n      </div>\n      <div class=\"status\" id=\"edStatus\"></div>\n      <div style=\"display:flex;gap:8px;margin-top:10px\">\n        <button class=\"btn\" id=\"edOk\" style=\"flex:1\">Tamam</button>\n        <button class=\"btn ghost\" id=\"edCancel\" style=\"flex:1\">Vazgeç</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- ============================ SİSTEM ============================ -->\n  <div id=\"paneS\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Sistem durumu <span class=\"muted\" style=\"font-weight:400\">· geçmiş grafiği için bir satıra dokunun</span></h2>\n      <div id=\"sysStats\"></div>\n      <div class=\"status\" id=\"sysNote\"></div>\n    </div>\n    <div class=\"card\">\n      <h2>Ayarlar</h2>\n      <div class=\"ctl\">\n        <div class=\"nm\">Slayt süresi</div>\n        <select id=\"sysPeriod\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Ekran parlaklığı</div>\n        <input type=\"range\" id=\"sysBright\" min=\"10\" max=\"100\" step=\"5\" value=\"100\" />\n        <div class=\"v\" id=\"sysBrightV\">%100</div>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Aktif ekran <span class=\"muted\" style=\"font-weight:400\">· şu an gösterilen</span></div>\n        <select id=\"sysScreen\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Açılış ekranı <span class=\"muted\" style=\"font-weight:400\">· açılışta ve boşta dönülen</span></div>\n        <select id=\"sysDefScreen\"></select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Çerçeve</div>\n        <button class=\"btn danger\" id=\"sysRestart\">Yeniden başlat</button>\n      </div>\n      <div class=\"status\" id=\"sysCtlStatus\"></div>\n    </div>\n    <div class=\"card\">\n      <h2>Uçak radarı haritası</h2>\n      <div class=\"muted\" style=\"margin-bottom:8px\">Çerçevedeki radar ekranının \"Harita\" görünümü için arka plan oluşturur ve çerçeveye yükler (bir kez yeterli). Merkez evinizin konumudur.</div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Merkez (enlem, boylam)</div>\n        <input type=\"number\" id=\"mapLat\" step=\"0.0001\" placeholder=\"enlem\" />\n        <input type=\"number\" id=\"mapLon\" step=\"0.0001\" placeholder=\"boylam\" />\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Yarıçap (km)</div>\n        <input type=\"number\" id=\"mapR\" min=\"5\" max=\"400\" step=\"1\" value=\"50\" />\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Harita stili</div>\n        <select id=\"mapStyle\">\n          <option value=\"dark\">Koyu gri (şehir adlı) - önerilen</option>\n          <option value=\"darknl\">Koyu gri (etiketsiz)</option>\n          <option value=\"street\">Renkli sokak haritası (Esri) - canlı</option>\n          <option value=\"topo\">Renkli arazi / topoğrafya (Esri) - canlı</option>\n          <option value=\"satlbl\">Uydu + yer adları (Esri) - canlı</option>\n          <option value=\"sat\">Uydu (Esri)</option>\n          <option value=\"osm\">Standart (OpenStreetMap)</option>\n        </select>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Karartma</div>\n        <input type=\"range\" id=\"mapDim\" min=\"0\" max=\"70\" step=\"5\" value=\"0\" />\n        <div class=\"v\" id=\"mapDimV\">%0</div>\n      </div>\n      <div class=\"ctl\">\n        <div class=\"nm\">Canlılık (renk doygunluğu)</div>\n        <input type=\"range\" id=\"mapVib\" min=\"0\" max=\"100\" step=\"5\" value=\"0\" />\n        <div class=\"v\" id=\"mapVibV\">%0</div>\n      </div>\n      <div style=\"text-align:center;margin:10px 0\"><canvas id=\"mapCv\" width=\"376\" height=\"376\" style=\"width:260px;height:260px;border-radius:50%;background:#0b1220\"></canvas></div>\n      <div style=\"display:flex;gap:8px\">\n        <button class=\"btn ghost\" id=\"mapPreview\" style=\"flex:1\">Önizle</button>\n        <button class=\"btn\" id=\"mapSend\" style=\"flex:1\">Çerçeveye yükle</button>\n      </div>\n      <div class=\"status\" id=\"mapStatus\"></div>\n      <div class=\"muted\" style=\"margin-top:6px;font-size:12px\">Yarıçap, Home Assistant otomasyonundaki değerle (50) aynı olmalı; farklı yarıçap için yeniden oluşturup yükleyin. Harita verileri: Esri, HERE, Garmin, © OpenStreetMap katkıcıları.</div>\n    </div>\n  </div>\n\n  <div class=\"card\" style=\"padding:12px\">\n    <div class=\"muted\" style=\"margin-bottom:6px\">Çerçeve bağlantısı</div>\n    <div style=\"display:flex;gap:8px\">\n      <input type=\"text\" id=\"frameUrl\" />\n      <select id=\"modeSel\" style=\"max-width:190px\">\n        <option value=\"auto\">Otomatik</option>\n        <option value=\"direct\">Doğrudan (ev ağı)</option>\n        <option value=\"ha\">HA üzerinden (uzaktan)</option>\n      </select>\n      <button class=\"btn small ghost\" id=\"saveUrl\">Kaydet</button>\n    </div>\n    <div class=\"hint\" id=\"connHint\"></div>\n  </div>\n</div>";
const SYS = [{"k": "cpu", "d": "sensor", "s": "CPU Kullanımı"}, {"k": "ram", "d": "sensor", "s": "RAM Kullanımı"}, {"k": "psram", "d": "sensor", "s": "PSRAM Kullanımı"}, {"k": "sdfree", "d": "sensor", "s": "SD Boş"}, {"k": "sdtot", "d": "sensor", "s": "SD Toplam"}, {"k": "period", "d": "number", "s": "Slayt Süresi"}, {"k": "bright", "d": "number", "s": "Ekran Parlaklığı"}, {"k": "restart", "d": "button", "s": "Yeniden Başlat"}, {"k": "screen", "d": "select", "s": "Aktif Ekran"}, {"k": "defscr", "d": "select", "s": "Açılış Ekranı"}, {"k": "delcur", "d": "button", "s": "Aktif Fotoğrafı Sil"}, {"k": "batt", "d": "sensor", "s": "Pil"}, {"k": "battv", "d": "sensor", "s": "Pil Gerilimi"}, {"k": "temp", "d": "sensor", "s": "ESP32 Sıcaklığı"}];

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
    $("paneS").classList.toggle("hidden", which !== "s");
    $("tabPhotos").classList.toggle("active", which === "p");
    $("tabCtrl").classList.toggle("active", which === "c");
    $("tabSys").classList.toggle("active", which === "s");
    if (which === "c") loadConfig();
    if (which === "s") sysShow();
  }
  $("tabPhotos").addEventListener("click", function () { showTab("p"); });
  $("tabCtrl").addEventListener("click", function () { showTab("c"); });
  $("tabSys").addEventListener("click", function () { showTab("s"); });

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
    temp:   { d: "sensor", s: "ESP32 Sıcaklığı" }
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
    { key: "temp", name: "ESP32 sıcaklığı", more: "temp" }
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

  var onUnload = function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
  window.addEventListener("beforeunload", onUnload);

  renderCards();
  return {
    start: function () { resolveMode().then(loadPhotos); },
    stop: function () {
      STOPPED = true; window.removeEventListener("beforeunload", onUnload);
      if (sysTimer) { clearInterval(sysTimer); sysTimer = null; }
    },
    resume: function () { if (!STOPPED) return; STOPPED = false; window.addEventListener("beforeunload", onUnload); if (!$("paneS").classList.contains("hidden")) sysShow(); }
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
