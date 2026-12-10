/*
 * dishwasher-card — Bulaşık makinesi kontrol kartı (Home Connect / Bosch tipi).   v2
 * Kurulum: /config/www/community/dishwasher-card/dishwasher-card.js
 *          Kaynak: /local/community/dishwasher-card/dishwasher-card.js (JavaScript module)
 * Tek tasarım: koyu panel (durum, kapak/Wi-Fi/uzaktan bilgileri, kalan süre) + program düğmeleri + ek işlevler + güç/başlat.
 * Entity adları kodda tutulmaz: kart editöründen, cihazdan (device) ya da YAML'dan belirlenir.
 */

const PFX = /^dishcare_dishwasher_program_/;
const PROG_GUESS = [/eco_?50|^eco/, /auto/, /intensiv(e)?_?70|_70$/, /quick_?65|_65$|1h/, /quick_?45|_45$/, /favou?rite/];
const FUNCS = {
  none: { label: '— (boş)' },
  hygiene: { label: 'Hijyen', icon: 'mdi:shimmer', ent: 'hygiene', toggle: true },
  half_load: { label: '½ Yük', icon: 'mdi:weight', ent: 'half_load', toggle: true },
  child_lock: { label: 'Çocuk kilidi', icon: 'mdi:shield-lock', ent: 'child_lock', toggle: true },
  machine_care: { label: 'Makine bakımı', icon: 'mdi:auto-fix', prog: /machine_?care/ },
};
const DEFAULT_EXTRAS = ['hygiene', 'half_load', 'child_lock'];
const STATE_TR = { inactive: 'Kapalı', ready: 'Hazır', delayedstart: 'Zamanlı başlatma', run: 'Çalışıyor', pause: 'Duraklatıldı', actionrequired: 'İşlem gerekli', finished: 'Bitti', error: 'Hata', aborting: 'İptal ediliyor' };
const STATE_COL = { run: '#60a5fa', pause: '#fbbf24', finished: '#4ade80', error: '#f87171', aborting: '#f87171', delayedstart: '#2dd4bf', actionrequired: '#fbbf24', ready: '#e5e7eb' };

// ---------------------------------------------------------------- entity çözümleme (açık ayar > cihaz > yok)
const KEYS = {
  power: ['switch', /(^|_)power$/], select: ['select', /selected_programme|selected_program|programme|program$/],
  operation: ['sensor', /operation_state$/], door: ['sensor|binary_sensor', /(^|_)door$/],
  remaining: ['sensor', /remaining_program_time|remaining/], progress: ['sensor', /program_progress|progress/],
  child_lock: ['switch', /child_lock$/], hygiene: ['switch', /hygiene$/], half_load: ['switch', /half_load$/],
  stop: ['button', /stop_programme$|stop_program$/], start: ['button|script', /start_programme$|start_program$|start_with_selected$/],
  connectivity: ['binary_sensor', /connectivity$/], remote_control: ['binary_sensor', /remote_control$/], remote_start: ['binary_sensor', /remote_start$/],
};
function resolve(hass, cfg) {
  const out = {}, ents = cfg.entities || {}, ids = {};
  if (cfg.device && hass && hass.entities) for (const id in hass.entities) if (hass.entities[id].device_id === cfg.device) ids[id] = 1;
  for (const k in KEYS) {
    if (ents[k]) { out[k] = ents[k]; continue; }
    const [doms, re] = KEYS[k], dl = doms.split('|');
    let f = null;
    for (const id of Object.keys(ids)) { const d = id.split('.')[0]; if (dl.includes(d) && re.test(id.slice(d.length + 1))) { f = id; break; } }
    if (!f && k === 'select') for (const id of Object.keys(ids)) if (id.startsWith('select.') && hass.states[id] && (hass.states[id].attributes.options || []).some((o) => PFX.test(o))) { f = id; break; }
    if (f) out[k] = f;
  }
  return out;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const bad = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
function progLabel(opt) {
  const k = String(opt || '').replace(PFX, '');
  const M = { eco_50: 'Eco 50°', intensiv_70: '70°', quick_65: '65°', quick_45: '45°', machine_care: 'Bakım' };
  if (M[k]) return M[k];
  if (/^auto/.test(k)) return 'Auto 45–65°'; if (/favou?rite/.test(k)) return 'Favori';
  return k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
function progList(hass, cfg, ids) {       // [{option,label}]
  const st = ids.select && hass.states[ids.select], opts = (st && st.attributes.options) || [];
  const cp = cfg.programs;
  if (cp === 'all') return opts.map((o) => ({ option: o, label: progLabel(o) }));
  if (Array.isArray(cp) && cp.some(Boolean)) return cp.filter(Boolean).map((p) => (typeof p === 'string' ? { option: p, label: progLabel(p) } : { option: p.option, label: p.label || progLabel(p.option) })).filter((p) => p.option);
  const used = {}, out = [];
  PROG_GUESS.forEach((re) => { const g = opts.find((o) => re.test(o.replace(PFX, '')) && !used[o]); if (g) { used[g] = 1; out.push({ option: g, label: progLabel(g) }); } });
  return out;
}
function parseRemaining(st) {      // dakika (sayı) ya da null
  if (bad(st)) return null;
  const s = String(st.state), u = st.attributes && st.attributes.unit_of_measurement;
  if (/^\d{4}-\d\d-\d\dT/.test(s)) { const d = Date.parse(s) - Date.now(); return isNaN(d) ? null : Math.max(0, Math.round(d / 60000)); }
  if (/^\d+(\.\d+)?$/.test(s)) { const v = parseFloat(s); return u === 's' ? Math.round(v / 60) : u === 'h' ? Math.round(v * 60) : Math.round(v); }
  let m = /(\d+):(\d\d)/.exec(s); if (m) return +m[1] * 60 + +m[2];
  m = /(\d+)\s*(sa|h)\D*?(\d+)?\s*(dk|min|m)?/i.exec(s); if (m) return +m[1] * 60 + (+m[3] || 0);
  m = /(\d+)\s*(dk|min)/i.exec(s); if (m) return +m[1];
  return null;
}

// ---------------------------------------------------------------- stil
const CSS = `
  :host { display:block } * { box-sizing:border-box; margin:0; padding:0 }
  .root { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0f172a }
  .card { max-width:460px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:18px; padding:10px; box-shadow:0 4px 14px rgba(15,23,42,.04) }
  .ttl { font-weight:800; font-size:14px; margin:0 0 8px 4px }
  .warn { max-width:460px; margin:0 auto 8px; padding:8px 12px; border-radius:10px; background:#fef3c7; border:1px solid #fbbf24; color:#92400e; font-size:12px; font-weight:600; line-height:1.4 }
  .warn[hidden] { display:none } .warn code { font-family:ui-monospace,Menlo,Consolas,monospace; word-break:break-all }
  button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent }
  button:disabled, button.dis { cursor:default }
  ha-icon { --mdc-icon-size:18px; display:inline-flex }

  .panel { background:linear-gradient(#262626,#191919); border-radius:14px; padding:12px 14px 12px; color:#f5f5f5; box-shadow:inset 0 0 0 1px #3a3a3a, inset 0 1px 0 #4a4a4a }
  .top { display:flex; align-items:flex-start; justify-content:space-between; gap:8px }
  .stat { display:flex; align-items:center; gap:7px; font-size:14px; font-weight:600; min-height:32px; padding-top:2px }
  .stat i { width:8px; height:8px; border-radius:50%; background:#6b7280; flex:none }
  .info { display:flex; gap:2px }
  .inf { display:flex; flex-direction:column; align-items:center; gap:1px; min-width:44px; padding:3px 2px 2px; border-radius:8px; color:#6b7280 }
  .inf span { font-size:10.5px; line-height:1.1; letter-spacing:.2px }
  .inf.ok { color:#4ade80 } .inf.warn2 { color:#f87171 } .inf.off { color:#6b7280 } .inf.none { opacity:.35 }
  button.inf:hover { background:rgba(255,255,255,.07) }
  .tm { text-align:center; font-size:44px; line-height:1.15; font-weight:500; letter-spacing:3px; font-variant-numeric:tabular-nums; margin:4px 0 2px; text-shadow:0 0 14px rgba(255,255,255,.18); cursor:pointer; user-select:none }
  .tm.dim { color:#555; text-shadow:none }
  .tm small { font-size:15px; letter-spacing:0; margin-left:4px; color:#9ca3af; font-weight:500 }
  .pn { text-align:center; font-size:12px; color:#9ca3af; min-height:15px }
  .bar { height:3px; background:#3b3b3b; border-radius:2px; margin-top:8px; overflow:hidden } .bar > div { height:100%; background:#f5f5f5; border-radius:2px; transition:width .6s; width:0 }

  .sec { font-size:11px; font-weight:700; letter-spacing:.4px; color:#64748b; margin:12px 4px 6px }
  .chips { display:flex; flex-wrap:wrap; gap:6px }
  .pill { display:inline-flex; align-items:center; gap:6px; min-height:32px; padding:0 11px 0 9px; border-radius:16px; background:#f1f5f9; border:1px solid #e2e8f0; font-size:12.5px; font-weight:600; color:#334155; transition:background .2s, color .2s, border-color .2s, transform .1s }
  .pill:active { transform:scale(.96) }
  .pill .led { width:7px; height:7px; border-radius:50%; background:#cbd5e1; flex:none; transition:background .2s, box-shadow .2s }
  .pill.sel { background:#1f2937; border-color:#1f2937; color:#fff; box-shadow:0 2px 8px rgba(15,23,42,.25) }
  .pill.sel .led { background:#ff6b6b; box-shadow:0 0 0 2px rgba(255,107,107,.28), 0 0 8px 1px rgba(255,107,107,.9) }
  .pill.pend .led { animation:pend .6s ease-in-out infinite alternate } @keyframes pend { to { opacity:.25 } }
  .pill.tg.on { background:#e8f0fe; border-color:#93b4f8; color:#1d4ed8 }
  .pill.tg ha-icon { --mdc-icon-size:16px }
  .pill.dis { opacity:.45 }

  .act { display:flex; gap:8px; margin-top:12px }
  .pw { flex:none; width:48px; height:48px; border-radius:50%; background:#fff; border:2px solid #cbd5e1; color:#475569; display:flex; align-items:center; justify-content:center; transition:border-color .2s, color .2s, box-shadow .2s }
  .pw ha-icon { --mdc-icon-size:22px }
  .pw.on { border-color:#22c55e; color:#16a34a; box-shadow:0 0 0 3px rgba(34,197,94,.15) }
  .go { flex:1; height:48px; border-radius:24px; display:flex; align-items:center; justify-content:center; gap:8px; font-size:15px; font-weight:700; color:#fff; background:#cbd5e1; transition:background .2s }
  .go ha-icon { --mdc-icon-size:20px }
  .go.start { background:#22c55e } .go.stop { background:#ef4444 } .go.dis { color:#f8fafc }
`;

// ---------------------------------------------------------------- kart
class DishwasherCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; this._pend = {}; }
  connectedCallback() { this._timer = setInterval(() => this._update(), 30000); }
  disconnectedCallback() { clearInterval(this._timer); }
  setConfig(config) {
    const c = JSON.parse(JSON.stringify(config || {})), sig = JSON.stringify(c);
    if (sig === this._sig && this._built) return;
    this._sig = sig; this._config = c; this._built = false;
    if (this._hass) { this._build(); this._update(); }
  }
  getCardSize() { return 5; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('dishwasher-card-editor'); }
  set hass(h) { this._hass = h; if (!this._config) return; if (!this._built) this._build(); else if (this._needRebuild(h)) this._build(); this._update(); }

  _needRebuild(h) {      // program listesi select seçenekleri sonradan gelirse
    const ids = this._ids, st = ids && ids.select && h.states[ids.select]; const n = st ? (st.attributes.options || []).length : 0;
    return n !== this._optN;
  }
  _build() {
    const c = this._config, hass = this._hass; this._ids = resolve(hass, c);
    const st = this._ids.select && hass.states[this._ids.select]; this._optN = st ? (st.attributes.options || []).length : 0;
    this._progs = progList(hass, c, this._ids);
    const ex = (c.extras && c.extras.length ? c.extras : DEFAULT_EXTRAS).filter((f, i, a) => FUNCS[f] && f !== 'none' && FUNCS[f].icon && a.indexOf(f) === i);
    this._extras = ex;
    const info = [['door', 'Kapak'], ['connectivity', 'Wi-Fi'], ['remote_control', 'Uzaktan kontrol'], ['remote_start', 'Uzaktan başlatma']];
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="root"><div class="warn" hidden></div><div class="card">
      ${c.title ? '<div class="ttl"></div>' : ''}
      <div class="panel">
        <div class="top"><div class="stat"><i></i><span id="st">--</span></div>
          <div class="info">${info.map(([k, l]) => `<button class="inf off" data-act="info" data-k="${k}" title="${l}"><ha-icon icon="mdi:circle"></ha-icon><span>${l === 'Uzaktan kontrol' ? 'Uzak. K.' : l === 'Uzaktan başlatma' ? 'Uzak. B.' : l}</span></button>`).join('')}</div></div>
        <div class="tm" id="tm" data-act="display">-:--</div>
        <div class="pn" id="pn"></div>
        <div class="bar" hidden><div id="pg"></div></div>
      </div>
      <div class="sec" id="secP">PROGRAM</div>
      <div class="chips" id="progs">${this._progs.map((p, i) => `<button class="pill" data-act="prog" data-i="${i}"><i class="led"></i>${esc(p.label)}</button>`).join('')}</div>
      ${ex.length ? `<div class="sec">İŞLEVLER</div><div class="chips">${ex.map((f, i) => `<button class="pill tg" data-act="extra" data-i="${i}"><ha-icon icon="${FUNCS[f].icon}"></ha-icon>${FUNCS[f].label}</button>`).join('')}</div>` : ''}
      <div class="act"><button class="pw" data-act="power" aria-label="Güç"><ha-icon icon="mdi:power"></ha-icon></button>
        <button class="go" id="go" data-act="startstop"><ha-icon icon="mdi:play"></ha-icon><span>Başlat</span></button></div>
    </div></div>`;
    if (c.title) this.shadowRoot.querySelector('.ttl').textContent = c.title;
    this.shadowRoot.querySelector('.root').addEventListener('click', (ev) => this._click(ev));
    this._built = true;
  }
  _S(k) { const id = this._ids && this._ids[k]; return id ? this._hass.states[id] : undefined; }
  _op() { const s = this._S('operation'); return bad(s) ? '' : String(s.state).toLowerCase().replace(/[^a-z]/g, ''); }
  _door() { const s = this._S('door'); return bad(s) ? '' : String(s.state).toLowerCase(); }
  _powerOn() { const s = this._S('power'); if (!this._ids.power) return true; return !bad(s) && s.state === 'on'; }
  _startable() { const op = this._op(); return this._powerOn() && this._door() !== 'open' && op !== 'run' && op !== 'pause' && !!this._ids.start && op !== 'error'; }
  _more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  _pending(key) { this._pend[key] = 1; this._update(); setTimeout(() => { delete this._pend[key]; this._update(); }, 3000); }

  _click(ev) {
    const t = ev.target.closest('[data-act]'); if (!t || t.classList.contains('dis')) return;
    const act = t.dataset.act, i = +t.dataset.i, hass = this._hass, ids = this._ids, dom = (id) => id.split('.')[0];
    if (act === 'prog') { const p = this._progs[i]; if (p && ids.select) { hass.callService('select', 'select_option', { entity_id: ids.select, option: p.option }); this._pending('p' + i); } }
    else if (act === 'extra') {
      const f = FUNCS[this._extras[i]]; if (!f) return;
      if (f.prog) { const o = ((this._S('select') || {}).attributes || {}).options; const opt = (o || []).find((x) => f.prog.test(x)); if (opt && ids.select) hass.callService('select', 'select_option', { entity_id: ids.select, option: opt }); }
      else { const id = ids[f.ent]; if (!id) return; if (dom(id) === 'switch') { hass.callService('switch', 'toggle', { entity_id: id }); this._pending('e' + i); } else this._more(id); }
    }
    else if (act === 'info') this._more(ids[t.dataset.k]);
    else if (act === 'display') this._more(ids.operation);
    else if (act === 'power') { if (ids.power) hass.callService('switch', 'toggle', { entity_id: ids.power }); }
    else if (act === 'startstop') {
      const op = this._op();
      if ((op === 'run' || op === 'pause') && ids.stop) hass.callService('button', 'press', { entity_id: ids.stop });
      else if (this._startable()) { const d = dom(ids.start); if (d === 'script') hass.callService('script', 'turn_on', { entity_id: ids.start }); else hass.callService(d, 'press', { entity_id: ids.start }); }
    }
  }

  _update() {
    const hass = this._hass, sr = this.shadowRoot, ids = this._ids; if (!hass || !this._built) return;
    const q = (s) => sr.querySelector(s), on = (id) => { const s = id && hass.states[id]; return !!s && s.state === 'on'; };
    const pOn = this._powerOn(), sel = this._S('select'), curOpt = bad(sel) ? '' : sel.state, op = this._op();
    // program düğmeleri
    sr.querySelectorAll('[data-act=prog]').forEach((b, i) => {
      const p = this._progs[i], isSel = pOn && curOpt === p.option;
      b.classList.toggle('sel', isSel); b.classList.toggle('pend', !!this._pend['p' + i] && !isSel); b.classList.toggle('dis', !pOn || !ids.select);
    });
    sr.querySelectorAll('[data-act=extra]').forEach((b, i) => {
      const f = FUNCS[this._extras[i]]; let l = false, dis = true;
      if (f.prog) { const opt = ((sel && sel.attributes.options) || []).find((x) => f.prog.test(x)); l = pOn && !!opt && curOpt === opt; dis = !opt || !pOn; }
      else { const id = ids[f.ent]; l = pOn && on(id); dis = !id || !pOn; }
      b.classList.toggle('on', l); b.classList.toggle('dis', dis);
    });
    // panel
    const dr = this._door(), name = STATE_TR[op] || (op || '');
    q('#st').textContent = pOn || !ids.power ? (name || '--') : 'Kapalı';
    q('.stat i').style.background = pOn && STATE_COL[op] ? STATE_COL[op] : (pOn ? '#9ca3af' : '#4b5563');
    q('.stat').style.color = pOn && STATE_COL[op] ? STATE_COL[op] : '';
    const rem = parseRemaining(this._S('remaining')); let txt = '', dim = false;
    if (pOn && ids.operation) {
      if (op === 'run' || op === 'pause' || op === 'delayedstart') txt = rem == null ? '-:--' : `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`;
      else if (op === 'finished') txt = '0:00'; else txt = '-:--';
      dim = !(op === 'run' || op === 'pause' || op === 'delayedstart' || op === 'finished');
    } else { txt = '-:--'; dim = true; }
    const tm = q('#tm'); tm.innerHTML = esc(txt) + (txt[0] !== '-' ? '<small>sa:dk</small>' : ''); tm.classList.toggle('dim', dim);
    const cur = (this._progs.find((p) => p.option === curOpt) || {}).label || '';
    q('#pn').textContent = pOn && cur ? cur : '';
    const pr = this._S('progress'), pv = parseFloat(pr && pr.state), show = pOn && (op === 'run' || op === 'pause') && !isNaN(pv);
    q('.bar').hidden = !show; if (show) q('#pg').style.width = Math.max(0, Math.min(100, pv)) + '%';
    // bilgi simgeleri
    sr.querySelectorAll('.inf').forEach((el) => {
      const k = el.dataset.k, id = ids[k], s = id && hass.states[id]; el.classList.remove('ok', 'warn2', 'off', 'none');
      const ic = el.querySelector('ha-icon'); let cls = 'off', icon = 'mdi:circle-outline';
      if (!id) { cls = 'none'; }
      if (k === 'door') { const d = bad(s) ? '' : String(s.state).toLowerCase(); icon = d === 'open' || d === 'on' ? 'mdi:door-open' : 'mdi:door-closed'; cls = !id ? 'none' : (d === 'open' || d === 'on' ? 'warn2' : (d ? 'ok' : 'off')); }
      else if (k === 'connectivity') { const o = !!s && s.state === 'on'; icon = o ? 'mdi:wifi' : 'mdi:wifi-off'; cls = !id ? 'none' : (o ? 'ok' : 'warn2'); }
      else if (k === 'remote_control') { icon = 'mdi:remote'; cls = !id ? 'none' : (s && s.state === 'on' ? 'ok' : 'off'); }
      else { icon = 'mdi:clock-start'; cls = !id ? 'none' : (s && s.state === 'on' ? 'ok' : 'off'); }
      el.classList.add(cls); if (ic.getAttribute('icon') !== icon) ic.setAttribute('icon', icon); el.disabled = !id;
    });
    // güç / başlat
    q('.pw').classList.toggle('on', !!ids.power && pOn); q('.pw').classList.toggle('dis', !ids.power);
    const run = op === 'run' || op === 'pause', can = run ? !!ids.stop : this._startable(), go = q('#go');
    go.className = 'go' + (run && ids.stop ? ' stop' : (can ? ' start' : ' dis'));
    go.querySelector('span').textContent = run ? 'Durdur' : 'Başlat';
    const gi = go.querySelector('ha-icon'), want = run ? 'mdi:stop' : 'mdi:play'; if (gi.getAttribute('icon') !== want) gi.setAttribute('icon', want);
    // uyarı
    const w = q('.warn'), miss = [];
    Object.keys(this._config.entities || {}).forEach((k) => { const id = this._config.entities[k]; if (id && !hass.states[id]) miss.push(id); });
    if (!Object.keys(ids).length) { w.textContent = 'Henüz entity seçilmemiş: kartı düzenleyip cihazı ya da entity\'leri seçin.'; w.hidden = false; }
    else if (miss.length) { w.innerHTML = 'Bulunamadı: ' + miss.map((m) => '<code>' + esc(m) + '</code>').join(', '); w.hidden = false; }
    else if (ids.select && !this._progs.length) { w.textContent = 'Program düğmeleri bulunamadı: kart ayarlarında programları seçin (ya da programs: all yazın).'; w.hidden = false; }
    else w.hidden = true;
  }
}

// ---------------------------------------------------------------- editör
const EL = { device: 'Cihaz (entity\'ler otomatik bulunur — isteğe bağlı)', title: 'Başlık (boş bırakılabilir)', all: 'Tüm programları göster',
  power: 'Güç anahtarı', select: 'Program seçimi (select)', operation: 'Çalışma durumu', door: 'Kapak', remaining: 'Kalan süre', progress: 'İlerleme (%)',
  start: 'Başlat (script ya da button)', stop: 'Durdur (button)', child_lock: 'Çocuk kilidi', hygiene: 'Hijyen', half_load: 'Yarım yük',
  connectivity: 'Bağlantı (Wi-Fi)', remote_control: 'Uzaktan kontrol', remote_start: 'Uzaktan başlatma' };
const ENT_SCHEMA = [['power', 'switch'], ['select', 'select'], ['operation', 'sensor'], ['door', ['sensor', 'binary_sensor']], ['remaining', 'sensor'], ['progress', 'sensor'],
  ['start', ['script', 'button']], ['stop', 'button'], ['child_lock', 'switch'], ['hygiene', 'switch'], ['half_load', 'switch'],
  ['connectivity', 'binary_sensor'], ['remote_control', 'binary_sensor'], ['remote_start', 'binary_sensor']];
class DishwasherCardEditor extends HTMLElement {
  setConfig(c) { this._config = c || {}; this._render(); }
  set hass(h) { const first = !this._hass; this._hass = h; if (this._form) { this._form.hass = h; if (first) this._render(); } }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EL[s.name] || s.label || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    const c = this._config, hass = this._hass, ids = hass ? resolve(hass, c) : {};
    const st = ids.select && hass && hass.states[ids.select], opts = ((st && st.attributes.options) || []);
    const pOpts = [{ value: '', label: '(otomatik / boş)' }, ...opts.map((o) => ({ value: o, label: o.replace(PFX, '') }))];
    const eOpts = Object.keys(FUNCS).map((k) => ({ value: k, label: FUNCS[k].label }));
    this._form.schema = [
      { name: 'device', selector: { device: {} } },
      ...ENT_SCHEMA.map(([n, d]) => ({ name: n, selector: { entity: { domain: d } } })),
      { type: 'expandable', title: 'Program düğmeleri (sırayla)', schema: [{ name: 'all', selector: { boolean: {} } }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: 'p' + (i + 1), label: 'Program ' + (i + 1), selector: { select: { mode: 'dropdown', options: pOpts } } }))] },
      { type: 'expandable', title: 'Ek işlev düğmeleri', schema: [0, 1, 2, 3].map((i) => ({ name: 'x' + (i + 1), label: 'İşlev ' + (i + 1), selector: { select: { mode: 'dropdown', options: eOpts } } })) },
      { name: 'title', selector: { text: {} } },
    ];
    const d = { device: c.device, title: c.title, all: c.programs === 'all' };
    ENT_SCHEMA.forEach(([n]) => { d[n] = (c.entities || {})[n]; });
    for (let i = 0; i < 6; i++) { const p = Array.isArray(c.programs) ? c.programs[i] : ''; d['p' + (i + 1)] = p ? (typeof p === 'string' ? p : p.option) || '' : ''; }
    const ex = c.extras && c.extras.length ? c.extras : DEFAULT_EXTRAS; for (let i = 0; i < 4; i++) d['x' + (i + 1)] = ex[i] || 'none';
    this._form.hass = hass; this._form.data = d;
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {}, cfg = Object.assign({}, this._config);
    ['device', 'title', 'entities', 'programs', 'extras', 'image'].forEach((k) => delete cfg[k]);
    ['device', 'title'].forEach((k) => { if (v[k]) cfg[k] = v[k]; });
    const e = {}; ENT_SCHEMA.forEach(([n]) => { if (v[n]) e[n] = v[n]; }); if (Object.keys(e).length) cfg.entities = e;
    const p = [1, 2, 3, 4, 5, 6].map((n) => v['p' + n] || '').filter(Boolean);
    if (v.all) cfg.programs = 'all'; else if (p.length) cfg.programs = p.map((o) => ({ option: o }));
    const x = [1, 2, 3, 4].map((n) => v['x' + n] || 'none').filter((f) => f !== 'none');
    if (x.join() !== DEFAULT_EXTRAS.join()) cfg.extras = x.length ? x : ['none'];
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('dishwasher-card-editor')) customElements.define('dishwasher-card-editor', DishwasherCardEditor);
if (!customElements.get('dishwasher-card')) customElements.define('dishwasher-card', DishwasherCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'dishwasher-card', name: 'Bulaşık Makinesi', description: 'Koyu panel (durum, kalan süre, kapak/Wi-Fi/uzaktan bilgileri), program düğmeleri, ek işlevler, güç ve başlat/durdur' });