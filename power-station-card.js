/*
 * power-station-card — Taşınabilir güç istasyonu (EcoFlow Delta tipi) kartı: cihazın ön yüzü.   v1
 * Kurulum: /config/www/community/power-station-card/power-station-card.js
 *          Kaynak: /local/community/power-station-card/power-station-card.js (JavaScript module)
 * Entity adları kodda tutulmaz: kart editöründen, cihazdan (device) ya da YAML'dan seçilir.
 * AC / USB düğmelerine ve soketlere dokunmak anahtarı açar-kapatır; değerlere dokunmak more-info açar.
 */

const KEYS = {
  battery: ['sensor', /battery_level$|(^|_)soc$|state_of_charge$/], input_power: ['sensor', /(^|_)input_power$|total_in(put)?_power$/],
  output_power: ['sensor', /(^|_)output_power$|total_out(put)?_power$/], charge_time: ['sensor', /charge_time_remaining$|charging_time$/],
  discharge_time: ['sensor', /discharge_time_remaining$|discharging_time$/], temperature: ['sensor', /cell_temperature$|battery_temperature$|(^|_)temperature$/],
  power_off: ['button', /power_off$|shutdown$|turn_off$/],
  ac: ['switch', /ac_ports$|ac_port$|(^|_)ac(_output|_enabled)?$/], usb: ['switch', /usb_ports$|usb_port$|(^|_)usb(_output|_enabled)?$/], dc: ['switch', /dc_12v_port$|dc_12v$|(^|_)dc(_output|_enabled)?$/],
};
function resolve(hass, cfg) {
  const out = {}, ents = cfg.entities || {}, ids = [];
  if (cfg.device && hass && hass.entities) for (const id in hass.entities) if (hass.entities[id].device_id === cfg.device) ids.push(id);
  for (const k in KEYS) {
    if (ents[k]) { out[k] = ents[k]; continue; }
    const [dom, re] = KEYS[k]; const f = ids.find((id) => id.startsWith(dom + '.') && re.test(id.slice(dom.length + 1)));
    if (f) out[k] = f;
  }
  return out;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const bad = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
const num = (s) => (bad(s) ? NaN : parseFloat(s.state));
function fmtTime(s) {        // süre entity'si: varsayılan saat; birim min/s ise ona göre
  const v = num(s); if (isNaN(v) || v <= 0) return '';
  const u = (s.attributes && s.attributes.unit_of_measurement) || 'h', sec = u === 's' ? v : u === 'min' ? v * 60 : v * 3600;
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  return d > 0 ? `${d}g ${h}s` : (h > 0 ? `${h}s ${m}dk` : `${m}dk`);
}
function fmtW(s) {
  const v = num(s); if (isNaN(v)) return '--';
  const u = (s.attributes && s.attributes.unit_of_measurement) || 'W', w = u === 'kW' ? v * 1000 : v;
  return Math.round(w) + ' W';
}

// ---------------------------------------------------------------- SVG
const R = 34, CIRC = 2 * Math.PI * R, ARC = CIRC * 0.75;
function svg() {
  const sockets = [[36, 232], [194, 232], [36, 296], [194, 296]].map(([x, y]) => {
    const cx = x + 65, cy = y + 28;
    return `<g class="sock"><rect class="sbox" x="${x}" y="${y}" width="130" height="56" rx="10"/>
      <circle cx="${cx}" cy="${cy}" r="22" fill="#34373c"/><circle cx="${cx - 9}" cy="${cy}" r="3.6" fill="#15171a"/><circle cx="${cx + 9}" cy="${cy}" r="3.6" fill="#15171a"/>
      <rect x="${cx - 2.5}" y="${cy - 25}" width="5" height="8" rx="1.5" fill="#6b7078"/><rect x="${cx - 2.5}" y="${cy + 17}" width="5" height="8" rx="1.5" fill="#6b7078"/></g>`;
  }).join('');
  const ports = `<g class="ports"><rect class="pt" x="40" y="192" width="32" height="16" rx="8"/><rect class="pt" x="78" y="192" width="32" height="16" rx="8"/>
    <rect class="pt" x="246" y="192" width="34" height="15" rx="2"/><rect class="pt" x="286" y="192" width="34" height="15" rx="2"/></g>`;
  return `<svg viewBox="0 0 360 366" class="svg" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="gDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="#34383d"/></pattern></defs>
    <g id="dev">
      <rect x="6" y="6" width="348" height="356" rx="24" fill="#2a2c30" stroke="#41454b" stroke-width="2"/>
      <rect x="40" y="16" width="280" height="22" rx="6" fill="#1b1d20"/><rect x="40" y="16" width="280" height="22" rx="6" fill="url(#gDots)"/>
      <rect class="bt" id="bAC" x="48" y="50" width="64" height="9" rx="4.5"/><rect class="bt" id="bPW" x="148" y="50" width="64" height="9" rx="4.5"/><rect class="bt" id="bUSB" x="248" y="50" width="64" height="9" rx="4.5"/>
      <text class="cap" x="80" y="76" text-anchor="middle">AC</text><text class="cap" x="180" y="76" text-anchor="middle">GÜÇ</text><text class="cap" x="280" y="76" text-anchor="middle">USB</text>
      <rect x="24" y="86" width="312" height="92" rx="8" fill="#cfd4d1" stroke="#8a908d" stroke-width="1.5"/>
      <text class="lcdl" x="40" y="106">GİRİŞ</text><text class="lcdv" id="vIn" x="40" y="140">--</text>
      <text class="lcdl" x="320" y="106" text-anchor="end">ÇIKIŞ</text><text class="lcdv" id="vOut" x="320" y="140" text-anchor="end">--</text>
      <text class="lcdl" id="tLbl" x="180" y="100" text-anchor="middle"></text>
      <circle cx="180" cy="140" r="${R}" fill="none" stroke="#aeb4b0" stroke-width="7" stroke-linecap="round" stroke-dasharray="${ARC.toFixed(1)} ${CIRC.toFixed(1)}" transform="rotate(135 180 140)"/>
      <circle id="ring" cx="180" cy="140" r="${R}" fill="none" stroke="#1D9E75" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 ${CIRC.toFixed(1)}" transform="rotate(135 180 140)"/>
      <text class="lcdv big" id="vBat" x="180" y="148" text-anchor="middle">--</text><text class="lcdl" id="vTime" x="180" y="166" text-anchor="middle"></text>
      ${ports}${sockets}
    </g>
    <rect class="hit" data-act="ac" x="36" y="228" width="288" height="132" rx="10"/>
    <rect class="hit" data-act="usb" x="38" y="186" width="274" height="28" rx="6"/>
    <rect class="hit" data-act="ac" x="40" y="42" width="80" height="40" rx="6"/><rect class="hit" id="hPW" data-act="battery" x="140" y="42" width="80" height="40" rx="6"/><rect class="hit" data-act="usb" x="240" y="42" width="80" height="40" rx="6"/>
    <rect class="hit" data-act="input_power" x="30" y="90" width="92" height="84" rx="6"/><rect class="hit" data-act="output_power" x="238" y="90" width="92" height="84" rx="6"/>
    <rect class="hit" data-act="battery" x="132" y="90" width="96" height="84" rx="6"/>
  </svg>`;
}

const CSS = `
  :host { display:block } * { box-sizing:border-box; margin:0; padding:0 }
  .root { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0f172a }
  .card { max-width:420px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:18px; padding:10px; box-shadow:0 4px 14px rgba(15,23,42,.04) }
  .ttl { font-weight:800; font-size:14px; margin:0 0 6px 4px }
  .warn { max-width:420px; margin:0 auto 8px; padding:8px 12px; border-radius:10px; background:#fef3c7; border:1px solid #fbbf24; color:#92400e; font-size:12px; font-weight:600; line-height:1.4 }
  .warn[hidden] { display:none } .warn code { font-family:ui-monospace,Menlo,Consolas,monospace; word-break:break-all }
  .off { display:flex; align-items:center; gap:8px; margin:0 0 8px; padding:8px 12px; border-radius:10px; background:#fee2e2; color:#991b1b; font-size:12.5px; font-weight:600 } .off[hidden] { display:none } .off ha-icon { --mdc-icon-size:18px }
  .svg { display:block; width:100%; height:auto; user-select:none; -webkit-tap-highlight-color:transparent }
  .cap { font:600 11px -apple-system,Segoe UI,Roboto,sans-serif; fill:#9aa0a6 }
  .lcdl { font:600 11px -apple-system,Segoe UI,Roboto,sans-serif; fill:#4a4f4c; letter-spacing:.4px }
  .lcdv { font:500 26px -apple-system,Segoe UI,Roboto,sans-serif; fill:#1a1d1f; font-variant-numeric:tabular-nums } .lcdv.big { font-size:30px }
  .bt { fill:#55585e; transition:fill .25s } .bt.on { fill:#3b9cff; filter:drop-shadow(0 0 3px rgba(59,156,255,.9)) } .bt.pw { fill:#e5e7eb } .bt.arm { fill:#ef4444; filter:drop-shadow(0 0 3px rgba(239,68,68,.9)); animation:pend .5s ease-in-out infinite alternate }
  .pt { fill:#15171a; stroke:#15171a; stroke-width:1.5; transition:stroke .25s } .usb .pt { stroke:#3b9cff }
  .sbox { fill:#1b1d20; stroke:#3b3e43; stroke-width:2; transition:stroke .25s } .ac .sbox { stroke:#3b9cff }
  #dev.na { opacity:.55 } .pend { animation:pend .6s ease-in-out infinite alternate } @keyframes pend { to { opacity:.35 } }
  .hit { fill:transparent; cursor:pointer } .hit:active { fill:rgba(255,255,255,.08) } .hit.dis { cursor:default }
  .cf { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:8px 0 0; padding:10px 12px; border-radius:12px; background:#fef2f2; border:1px solid #fca5a5; color:#991b1b; font-size:12.5px; font-weight:600 } .cf[hidden] { display:none }
  .cf span { flex:1 1 100%; line-height:1.4 } .cf ha-icon { --mdc-icon-size:18px; vertical-align:-4px }
  .cf button { flex:1; min-height:38px; border-radius:19px; border:0; font:700 13px inherit; cursor:pointer } .cf .yes { background:#ef4444; color:#fff } .cf .no { background:#fff; color:#475569; border:1px solid #e2e8f0 }
  .row { display:flex; gap:8px; margin-top:8px }
  .chip { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; min-height:40px; border-radius:20px; background:#f1f5f9; border:1px solid #e2e8f0; color:#334155; font:600 13px inherit; cursor:pointer; -webkit-tap-highlight-color:transparent }
  .chip ha-icon { --mdc-icon-size:18px } .chip.on { background:#e8f0fe; border-color:#93b4f8; color:#1d4ed8 } .chip.dis { opacity:.45; cursor:default } .chip[hidden] { display:none }
`;

class PowerStationCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; this._pend = {}; }
  setConfig(config) {
    const c = JSON.parse(JSON.stringify(config || {})), sig = JSON.stringify(c);
    if (sig === this._sig && this._built) return;
    this._sig = sig; this._config = c; this._built = false;
    if (this._hass) { this._build(); this._update(); }
  }
  getCardSize() { return 6; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('power-station-card-editor'); }
  set hass(h) { this._hass = h; if (!this._config) return; if (!this._built) this._build(); this._update(); }

  _build() {
    const c = this._config; this._ids = resolve(this._hass, c);
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="root"><div class="warn" hidden></div><div class="card">
      ${c.title ? '<div class="ttl"></div>' : ''}
      <div class="off" hidden><ha-icon icon="mdi:power-standby"></ha-icon><span>Cihaz kapalı veya ulaşılamıyor</span></div>
      ${svg()}
      <div class="cf" hidden><span><ha-icon icon="mdi:alert"></ha-icon> Cihaz tamamen kapanacak. Uzaktan açılamaz; açmak için cihaza gidip düğmesine basman gerekir.</span>
        <button class="yes" data-act="cf-yes">Kapat</button><button class="no" data-act="cf-no">Vazgeç</button></div>
      <div class="row"><button class="chip" data-act="temperature"><ha-icon icon="mdi:thermometer"></ha-icon><span id="tmp">--</span></button>
        <button class="chip" data-act="dc"><ha-icon icon="mdi:car-battery"></ha-icon><span>DC 12V</span></button></div>
    </div></div>`;
    if (c.title) this.shadowRoot.querySelector('.ttl').textContent = c.title;
    this.shadowRoot.querySelector('.root').addEventListener('click', (ev) => this._click(ev));
    this._built = true;
  }
  _arm(on) {
    clearTimeout(this._armT); this._armed = on; if (on) this._armT = setTimeout(() => this._arm(false), 10000);
    this._update();
  }
  _more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  _click(ev) {
    const t = ev.target.closest('[data-act]'); if (!t || t.classList.contains('dis')) return;
    const act = t.dataset.act, ids = this._ids, hass = this._hass, id = ids[act];
    if (act === 'cf-no') { this._arm(false); return; }
    if (act === 'cf-yes') { if (ids.power_off) { hass.callService('button', 'press', { entity_id: ids.power_off }); } this._arm(false); return; }
    if (act === 'power_off') { if (this._config.confirm_power_off === false) hass.callService('button', 'press', { entity_id: id }); else this._arm(true); return; }
    if (!id) return;
    if (act === 'ac' || act === 'usb' || act === 'dc') {
      if (bad(hass.states[id])) return;
      this._pend[act] = 1; this._update(); setTimeout(() => { delete this._pend[act]; this._update(); }, 3000);
      hass.callService(id.split('.')[0], 'toggle', { entity_id: id });
    } else this._more(id);
  }
  _update() {
    const hass = this._hass, sr = this.shadowRoot, ids = this._ids; if (!hass || !this._built) return;
    const q = (s) => sr.querySelector(s), S = (k) => (ids[k] ? hass.states[ids[k]] : undefined), on = (k) => { const s = S(k); return !!s && s.state === 'on'; };
    const bat = S('battery'), p = num(bat), gone = ids.battery && bad(bat);
    q('.off').hidden = !gone; q('#dev').classList.toggle('na', !!gone);
    // LCD
    q('#vIn').textContent = fmtW(S('input_power')); q('#vOut').textContent = fmtW(S('output_power'));
    q('#vBat').innerHTML = isNaN(p) ? '--' : `${Math.round(p)}<tspan font-size="14">%</tspan>`;
    const ring = q('#ring'); ring.setAttribute('stroke-dasharray', `${(isNaN(p) ? 0 : Math.max(0, Math.min(100, p)) / 100 * ARC).toFixed(1)} ${CIRC.toFixed(1)}`);
    ring.setAttribute('stroke', isNaN(p) ? '#aeb4b0' : (p < 20 ? '#dc2626' : (p < 50 ? '#d97706' : '#1D9E75')));
    const inW = (() => { const s = S('input_power'), v = num(s); return isNaN(v) ? 0 : (s.attributes.unit_of_measurement === 'kW' ? v * 1000 : v); })();
    const outW = (() => { const s = S('output_power'), v = num(s); return isNaN(v) ? 0 : (s.attributes.unit_of_measurement === 'kW' ? v * 1000 : v); })();
    const ct = fmtTime(S('charge_time')), dt = fmtTime(S('discharge_time'));
    let lbl = '', tm = '';
    if (ct && inW > outW) { lbl = 'DOLMASINA'; tm = ct; } else if (dt) { lbl = 'KALAN'; tm = dt; } else if (ct) { lbl = 'DOLMASINA'; tm = ct; }
    q('#tLbl').textContent = lbl; q('#vTime').textContent = tm;
    // düğmeler, soketler
    const set = (id, cls, v) => q(id).classList.toggle(cls, v), pend = (k) => !!this._pend[k];
    set('#bAC', 'on', on('ac')); set('#bUSB', 'on', on('usb')); set('#bPW', 'pw', !gone && !!ids.battery);
    set('#bPW', 'arm', !!this._armed); q('.cf').hidden = !this._armed;
    q('#hPW').dataset.act = ids.power_off ? 'power_off' : 'battery';
    set('#bAC', 'pend', pend('ac')); set('#bUSB', 'pend', pend('usb'));
    sr.querySelectorAll('.sock').forEach((g) => { g.classList.toggle('ac', on('ac')); g.classList.toggle('pend', pend('ac')); });
    q('.ports').classList.toggle('usb', on('usb')); q('.ports').classList.toggle('pend', pend('usb'));
    sr.querySelectorAll('.hit').forEach((h) => { const k = h.dataset.act, sw = k === 'ac' || k === 'usb'; h.classList.toggle('dis', !ids[k] || (sw && bad(S(k)))); });
    // alt satır
    const tv = num(S('temperature')), tu = (S('temperature') && S('temperature').attributes.unit_of_measurement) || '°C';
    const tc = q('[data-act=temperature]'); tc.hidden = !ids.temperature; q('#tmp').textContent = isNaN(tv) ? 'Hücre --' : `Hücre ${tv.toFixed(0)}${tu}`;
    const dc = q('[data-act=dc]'); dc.hidden = !ids.dc; dc.classList.toggle('on', on('dc')); dc.classList.toggle('dis', !!ids.dc && bad(S('dc')));
    // uyarı
    const w = q('.warn'), miss = Object.keys(this._config.entities || {}).map((k) => this._config.entities[k]).filter((id) => id && !hass.states[id]);
    if (!Object.keys(ids).length) { w.textContent = 'Henüz entity seçilmemiş: kartı düzenleyip cihazı ya da entity\'leri seçin.'; w.hidden = false; }
    else if (miss.length) { w.innerHTML = 'Bulunamadı: ' + miss.map((m) => '<code>' + esc(m) + '</code>').join(', '); w.hidden = false; }
    else w.hidden = true;
  }
}

// ---------------------------------------------------------------- editör
const EL = { device: 'Cihaz (entity\'ler otomatik bulunur — isteğe bağlı)', title: 'Başlık (boş bırakılabilir)', battery: 'Pil seviyesi (%)', power_off: 'Kapatma düğmesi (button)', input_power: 'Giriş gücü', output_power: 'Çıkış gücü',
  charge_time: 'Dolmasına kalan süre', discharge_time: 'Boşalmasına kalan süre', temperature: 'Hücre sıcaklığı', ac: 'AC anahtarı', usb: 'USB anahtarı', dc: 'DC 12V anahtarı' };
const ENT_SCHEMA = [['battery', 'sensor'], ['input_power', 'sensor'], ['output_power', 'sensor'], ['charge_time', 'sensor'], ['discharge_time', 'sensor'], ['temperature', 'sensor'],
  ['power_off', 'button'], ['ac', ['switch', 'input_boolean']], ['usb', ['switch', 'input_boolean']], ['dc', ['switch', 'input_boolean']]];
class PowerStationCardEditor extends HTMLElement {
  setConfig(c) { this._config = c || {}; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EL[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    this._form.schema = [{ name: 'device', selector: { device: {} } }, ...ENT_SCHEMA.map(([n, d]) => ({ name: n, selector: { entity: { domain: d } } })), { name: 'title', selector: { text: {} } }];
    const c = this._config, d = { device: c.device, title: c.title }; ENT_SCHEMA.forEach(([n]) => { d[n] = (c.entities || {})[n]; });
    this._form.hass = this._hass; this._form.data = d;
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {}, cfg = Object.assign({}, this._config);
    ['device', 'title', 'entities'].forEach((k) => delete cfg[k]);
    ['device', 'title'].forEach((k) => { if (v[k]) cfg[k] = v[k]; });
    const e = {}; ENT_SCHEMA.forEach(([n]) => { if (v[n]) e[n] = v[n]; }); if (Object.keys(e).length) cfg.entities = e;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('power-station-card-editor')) customElements.define('power-station-card-editor', PowerStationCardEditor);
if (!customElements.get('power-station-card')) customElements.define('power-station-card', PowerStationCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'power-station-card', name: 'Güç İstasyonu', description: 'Taşınabilir güç istasyonunun ön yüzü: pil, giriş/çıkış gücü, süre, AC/USB/DC anahtarları' });
