/*
 * power-station-card — Taşınabilir güç istasyonu (EcoFlow Delta tipi) kartı: kompakt, açık tema.   v2
 * Kurulum: /config/www/community/power-station-card/power-station-card.js
 *          Kaynak: /local/community/power-station-card/power-station-card.js (JavaScript module)
 * Entity adları kodda tutulmaz: kart editöründen, cihazdan (device) ya da YAML'dan seçilir.
 * AC / USB / DC düğmelerine dokunmak anahtarı açar-kapatır; değerlere dokunmak more-info açar.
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

// ---------------------------------------------------------------- görünüm
// Cihazı tanıtan küçük çizim: tutacak, gövde, ekranda pil çubuğu, priz + USB noktaları (şarjdayken şimşek)
function glyph(p, color, charging) {
  const w = isNaN(p) ? 0 : Math.max(0, Math.min(100, p)) * 0.26;
  return `<svg viewBox="0 0 48 40" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 8V5.5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3V8" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="3" y="8" width="42" height="29" rx="6.5" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
    <rect x="8" y="12.5" width="32" height="11" rx="2.5" fill="#fff"/>
    <rect x="11" y="15.5" width="26" height="5" rx="1.5" fill="#e2e8f0"/><rect x="11" y="15.5" width="${w.toFixed(1)}" height="5" rx="1.5" fill="${color}"/>
    <circle cx="14" cy="30.5" r="3" fill="#64748b"/><rect x="22" y="28.5" width="8" height="4" rx="1.2" fill="#64748b"/>
    ${charging ? `<path d="M39.5 25.5 34.5 31.5h3.2l-1.2 4.8 5-6.2h-3.2z" fill="${color}" stroke="#fff" stroke-width=".6"/>` : '<circle cx="38" cy="30.5" r="1.6" fill="#94a3b8"/>'}
  </svg>`;
}
const R = 50, CIRC = 2 * Math.PI * R;

const CSS = `
  :host { display:block } * { box-sizing:border-box; margin:0; padding:0 }
  .root { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0f172a }
  .card { max-width:360px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:18px; padding:8px; box-shadow:0 4px 14px rgba(15,23,42,.04) }
  .warn { max-width:360px; margin:0 auto 8px; padding:8px 12px; border-radius:10px; background:#fef3c7; border:1px solid #fbbf24; color:#92400e; font-size:12px; font-weight:600; line-height:1.4 }
  .warn[hidden] { display:none } .warn code { font-family:ui-monospace,Menlo,Consolas,monospace; word-break:break-all }
  .off { display:flex; align-items:center; gap:8px; margin:0 0 8px; padding:8px 12px; border-radius:10px; background:#fee2e2; color:#991b1b; font-size:12.5px; font-weight:600 } .off[hidden] { display:none } .off ha-icon { --mdc-icon-size:18px }
  button { font:inherit; color:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; border:0; background:none }
  .hd { display:flex; align-items:center; gap:8px; margin:0 0 6px 2px; min-height:30px } .hd[hidden] { display:none }
  .gl { width:34px; height:28px; flex:none } .ttl { flex:1; min-width:0; font-weight:800; font-size:13px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .hd .chip { flex:none; min-height:28px; padding:0 9px; font-size:12px }
  .pwb { flex:none; width:30px; height:30px; border-radius:50%; background:#f1f5f9; border:1px solid #e2e8f0; color:#475569; display:flex; align-items:center; justify-content:center } .pwb ha-icon { --mdc-icon-size:17px }
  .pwb.arm { background:#fee2e2; border-color:#fca5a5; color:#dc2626; animation:pend .5s ease-in-out infinite alternate } .pwb[hidden] { display:none }
  .body.na { opacity:.5 }
  .panel { display:flex; align-items:center; gap:8px; padding:6px 8px; border-radius:14px; background:#f8fafc; border:1px solid #e2e8f0 }
  .ringb { flex:none; width:92px; height:92px; border-radius:50% } .ringb svg { width:100%; height:100%; display:block }
  .rt { font:800 27px -apple-system,Segoe UI,Roboto,sans-serif; fill:#0f172a } .rs { font:600 11.5px -apple-system,Segoe UI,Roboto,sans-serif; fill:#64748b }
  .flows { flex:1; min-width:0; display:flex; flex-direction:column; gap:5px }
  .flow { display:flex; align-items:center; gap:7px; padding:4px 9px; border-radius:11px; background:#fff; border:1px solid #e2e8f0; text-align:left; width:100% }
  .flow ha-icon { --mdc-icon-size:22px; color:#94a3b8; flex:none } .flow.act.in ha-icon { color:#16a34a } .flow.act.out ha-icon { color:#2563eb }
  .flow .l { display:block; font-size:10.5px; font-weight:600; color:#64748b; line-height:1.2 } .flow b { display:block; font-size:18px; font-weight:700; line-height:1.15; font-variant-numeric:tabular-nums; white-space:nowrap } .flow b.sm { font-size:15px }
  .cf { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:0 0 8px; padding:10px 12px; border-radius:12px; background:#fef2f2; border:1px solid #fca5a5; color:#991b1b; font-size:12.5px; font-weight:600 } .cf[hidden] { display:none }
  .cf span { flex:1 1 100%; line-height:1.4 } .cf ha-icon { --mdc-icon-size:18px; vertical-align:-4px }
  .cf button { flex:1; min-height:38px; border-radius:19px; font-weight:700; font-size:13px } .cf .yes { background:#ef4444; color:#fff } .cf .no { background:#fff; color:#475569; border:1px solid #e2e8f0 }
  .card { position:relative }
  .ov { position:absolute; inset:0; z-index:5; display:flex; align-items:center; justify-content:center; padding:14px; border-radius:18px; background:rgba(15,23,42,.45); backdrop-filter:blur(1px) } .ov[hidden] { display:none }
  .dlg { width:100%; max-width:290px; background:#fff; border-radius:16px; padding:16px 14px 12px; text-align:center; box-shadow:0 10px 30px rgba(15,23,42,.35) }
  .dlg .ic { width:46px; height:46px; margin:0 auto 8px; border-radius:50%; background:#fee2e2; color:#dc2626; display:flex; align-items:center; justify-content:center } .dlg .ic ha-icon { --mdc-icon-size:26px }
  .dlg h3 { font-size:15px; font-weight:800; margin-bottom:4px } .dlg p { font-size:12px; line-height:1.45; color:#64748b; margin-bottom:12px }
  .dlg .bt { display:flex; gap:8px } .dlg button { flex:1; min-height:40px; border-radius:20px; font-weight:700; font-size:13px } .dlg .yes { background:#ef4444; color:#fff } .dlg .no { background:#f1f5f9; color:#475569; border:1px solid #e2e8f0 }
  .row { display:flex; gap:6px; margin-top:6px }
  .chip { display:flex; align-items:center; justify-content:center; gap:6px; border-radius:20px; background:#f1f5f9; border:1px solid #e2e8f0; color:#334155; font-weight:600; font-size:13px } .chip[hidden] { display:none }
  .chip ha-icon { --mdc-icon-size:18px }
  .tm { flex:1; gap:6px; padding:3px 8px; min-height:38px; justify-content:flex-start } .tm .tx { display:flex; flex-direction:column; align-items:flex-start; line-height:1.2 } .tm .l { font-size:10.5px; font-weight:600; color:#64748b } .tm b { font-size:14px; font-weight:700 }
  .tm ha-icon { --mdc-icon-size:22px; color:#94a3b8 } .tm.act { background:#e6f6ef; border-color:#86d3b4; color:#0f6e56 } .tm.act .l, .tm.act ha-icon { color:#0f6e56 }
  .tg { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; min-height:48px; border-radius:12px; background:#f1f5f9; border:1px solid #e2e8f0; color:#475569; font-weight:700; font-size:11.5px }
  .tg ha-icon { --mdc-icon-size:22px } .tg.on { background:#e8f0fe; border-color:#93b4f8; color:#1d4ed8 } .tg.pend { animation:pend .6s ease-in-out infinite alternate } .tg.dis { opacity:.45; cursor:default } .tg[hidden] { display:none }
  @keyframes pend { to { opacity:.4 } } .dis { cursor:default }
`;

class PowerStationCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; this._pend = {}; }
  setConfig(config) {
    const c = JSON.parse(JSON.stringify(config || {})), sig = JSON.stringify(c);
    if (sig === this._sig && this._built) return;
    this._sig = sig; this._config = c; this._built = false;
    if (this._hass) { this._build(); this._update(); }
  }
  getCardSize() { return 5; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('power-station-card-editor'); }
  set hass(h) { this._hass = h; if (!this._config) return; if (!this._built) this._build(); this._update(); }

  _build() {
    const c = this._config; this._ids = resolve(this._hass, c);
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="root"><div class="warn" hidden></div><div class="card">
      <div class="hd"><span class="gl"></span><div class="ttl"></div>
        <button class="chip" data-act="temperature"><ha-icon icon="mdi:thermometer"></ha-icon><span id="tmp">--</span></button>
        <button class="pwb" data-act="power_off" title="Cihazı kapat"><ha-icon icon="mdi:power"></ha-icon></button></div>
      <div class="off" hidden><ha-icon icon="mdi:power-plug-off"></ha-icon><span>Cihaz kapalı veya ulaşılamıyor</span></div>
      <div class="cf" hidden><span><ha-icon icon="mdi:alert"></ha-icon> Cihaz tamamen kapanacak. Uzaktan açılamaz; açmak için cihaza gidip düğmesine basman gerekir.</span>
        <button class="yes" data-act="cf-yes">Kapat</button><button class="no" data-act="cf-no">Vazgeç</button></div>
      <div class="body">
        <div class="panel">
          <button class="ringb" data-act="battery"><svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="${R}" fill="none" stroke="#e2e8f0" stroke-width="10"/>
            <circle id="ring" cx="60" cy="60" r="${R}" fill="none" stroke="#1D9E75" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 ${CIRC.toFixed(1)}" transform="rotate(-90 60 60)"/>
            <text class="rt" id="vBat" x="60" y="62" text-anchor="middle">--</text><text class="rs" id="vTime" x="60" y="82" text-anchor="middle"></text></svg></button>
          <div class="flows">
            <button class="flow in" data-act="input_power"><ha-icon icon="mdi:arrow-down-bold-circle"></ha-icon><div><span class="l">Giriş</span><b id="vIn">--</b></div></button>
            <button class="flow out" data-act="output_power"><ha-icon icon="mdi:arrow-up-bold-circle"></ha-icon><div><span class="l">Çıkış</span><b id="vOut">--</b></div></button>
          </div></div>
        <div class="row tms"><button class="chip tm" data-act="charge_time"><ha-icon icon="mdi:battery-plus"></ha-icon><div class="tx"><span class="l">Dolmasına</span><b id="tCh">--</b></div></button>
          <button class="chip tm" data-act="discharge_time"><ha-icon icon="mdi:battery-minus"></ha-icon><div class="tx"><span class="l">Boşalmasına</span><b id="tDis">--</b></div></button></div>
        <div class="row tgs"><button class="tg" data-act="ac"><ha-icon icon="mdi:power-socket-eu"></ha-icon><span>AC</span></button>
          <button class="tg" data-act="usb"><ha-icon icon="mdi:usb-port"></ha-icon><span>USB</span></button>
          <button class="tg" data-act="dc"><ha-icon icon="mdi:car-battery"></ha-icon><span>DC 12V</span></button></div>
      </div>
      <div class="ov" hidden><div class="dlg"><div class="ic"><ha-icon icon="mdi:power"></ha-icon></div><h3>Cihaz kapatılsın mı?</h3>
        <p>Cihaz tamamen kapanacak. Uzaktan açılamaz; açmak için cihaza gidip düğmesine basman gerekir.</p>
        <div class="bt"><button class="no" data-act="cf-no">Vazgeç</button><button class="yes" data-act="cf-yes">Kapat</button></div></div></div>
    </div></div>`;
    this.shadowRoot.querySelector('.ttl').textContent = c.title || '';
    this.shadowRoot.querySelector('.root').addEventListener('click', (ev) => this._click(ev));
    this._built = true;
  }
  _arm(on, mode) {
    clearTimeout(this._armT); this._armed = on; this._amode = on ? (mode || 'overlay') : ''; if (on) this._armT = setTimeout(() => this._arm(false), 15000);
    this._update();
  }
  _confirmNative(id) {   // Home Assistant'ın kendi onay penceresi
    this.dispatchEvent(new CustomEvent('show-dialog', { bubbles: true, composed: true, detail: {
      dialogTag: 'dialog-box', dialogImport: () => Promise.resolve(),
      dialogParams: { title: 'Cihaz kapatılsın mı?', text: 'Cihaz tamamen kapanacak. Uzaktan açılamaz; açmak için cihaza gidip düğmesine basman gerekir.',
        confirmText: 'Kapat', dismissText: 'Vazgeç', destructive: true, confirmation: true,
        confirm: () => this._hass.callService('button', 'press', { entity_id: id }) } } }));
  }
  _confirmPopup(id) {
    this.dispatchEvent(new CustomEvent('ll-custom', { bubbles: true, composed: true, detail: { browser_mod: { service: 'browser_mod.popup', data: {
      title: 'Cihaz kapatılsın mı?', dismissable: true, autoclose: false,
      content: 'Cihaz tamamen kapanacak. Uzaktan açılamaz; açmak için cihaza gidip düğmesine basman gerekir.',
      right_button: 'Kapat', right_button_variant: 'danger', right_button_appearance: 'filled',
      right_button_action: { service: 'button.press', data: { entity_id: id } },
      left_button: 'Vazgeç', left_button_variant: 'neutral', left_button_appearance: 'plain' } } } }));
  }
  _more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  _click(ev) {
    const t = ev.target.closest('[data-act]'); if (!t || t.classList.contains('dis')) return;
    const act = t.dataset.act, ids = this._ids, hass = this._hass, id = ids[act];
    if (act === 'cf-no') { this._arm(false); return; }
    if (act === 'cf-yes') { if (ids.power_off) { hass.callService('button', 'press', { entity_id: ids.power_off }); } this._arm(false); return; }
    if (act === 'power_off') {
      if (this._config.confirm_power_off === false) hass.callService('button', 'press', { entity_id: id });
      else {
        const st = this._config.confirm_style || 'overlay';     // overlay | native | popup | inline
        if (st === 'native' && customElements.get('dialog-box')) this._confirmNative(id);
        else if (st === 'popup' && window.browser_mod) this._confirmPopup(id);
        else this._arm(true, st === 'inline' ? 'inline' : 'overlay');
      }
      return;
    }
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
    const watts = (k) => { const s = S(k), v = num(s); return isNaN(v) ? 0 : (s.attributes.unit_of_measurement === 'kW' ? v * 1000 : v); };
    const bat = S('battery'), p = num(bat), gone = ids.battery && bad(bat), inW = watts('input_power'), outW = watts('output_power');
    const col = isNaN(p) ? '#94a3b8' : (p < 20 ? '#dc2626' : (p < 50 ? '#d97706' : '#1D9E75'));
    q('.off').hidden = !gone; q('.body').classList.toggle('na', !!gone);
    // başlık: cihaz çizimi, sıcaklık, kapatma düğmesi
    q('.gl').innerHTML = glyph(p, col, !gone && inW > outW);
    q('.hd').hidden = false;
    const tv = num(S('temperature')), tu = (S('temperature') && S('temperature').attributes.unit_of_measurement) || '°C', tc = q('[data-act=temperature]');
    tc.hidden = !ids.temperature; q('#tmp').textContent = isNaN(tv) ? '--' : `${tv.toFixed(0)}${tu}`;
    const pw = q('.pwb'); pw.hidden = !ids.power_off; pw.classList.toggle('arm', !!this._armed); q('.cf').hidden = !(this._armed && this._amode === 'inline'); q('.ov').hidden = !(this._armed && this._amode === 'overlay');
    // pil halkası
    q('#vBat').textContent = isNaN(p) ? '--' : `%${Math.round(p)}`;
    const ring = q('#ring'); ring.setAttribute('stroke-dasharray', `${(isNaN(p) ? 0 : Math.max(0, Math.min(100, p)) / 100 * CIRC).toFixed(1)} ${CIRC.toFixed(1)}`); ring.setAttribute('stroke', col);
    const ct = fmtTime(S('charge_time')), dt = fmtTime(S('discharge_time'));
    let lbl = '', tm = '';
    if (ct && inW > outW) { lbl = 'ch'; tm = ct; } else if (dt) { lbl = 'dis'; tm = dt; } else if (ct) { lbl = 'ch'; tm = ct; }
    q('#vTime').textContent = isNaN(p) ? '' : tm; ring.style.display = isNaN(p) ? 'none' : '';
    // giriş / çıkış
    [['#vIn', 'input_power', '.flow.in', inW], ['#vOut', 'output_power', '.flow.out', outW]].forEach(([id, k, f, w]) => { const e = q(id), t = fmtW(S(k)); e.textContent = t; e.classList.toggle('sm', t.length > 6); q(f).classList.toggle('act', w >= 1); q(f).hidden = !ids[k]; });
    // süre kutuları: ikisi de görünür; ekrandakiyle aynı olan vurgulanır
    const tch = q('[data-act=charge_time]'), tds = q('[data-act=discharge_time]');
    tch.hidden = !ids.charge_time; tds.hidden = !ids.discharge_time; q('.tms').style.display = (ids.charge_time || ids.discharge_time) ? '' : 'none';
    q('#tCh').textContent = ct || '—'; q('#tDis').textContent = dt || '—';
    tch.classList.toggle('act', lbl === 'ch'); tds.classList.toggle('act', lbl === 'dis');
    // AC / USB / DC düğmeleri
    ['ac', 'usb', 'dc'].forEach((k) => { const b = q(`.tg[data-act=${k}]`); b.hidden = !ids[k]; b.classList.toggle('on', on(k)); b.classList.toggle('pend', !!this._pend[k]); b.classList.toggle('dis', !!ids[k] && bad(S(k))); });
    q('.tgs').style.display = (ids.ac || ids.usb || ids.dc) ? '' : 'none';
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
window.customCards.push({ type: 'power-station-card', name: 'Güç İstasyonu', description: 'Taşınabilir güç istasyonu: pil halkası, giriş/çıkış gücü, süreler, AC/USB/DC anahtarları' });
