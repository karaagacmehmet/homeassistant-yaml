/*
 * temp-humidity-card — Bir odanın sıcaklık ve nem kartı.   v1
 * Kurulum: /config/www/community/temp-humidity-card/temp-humidity-card.js
 *          Kaynak: /local/community/temp-humidity-card/temp-humidity-card.js (JavaScript module)
 * Kullanım: type: custom:temp-humidity-card  (ayrıntılar README / temp-humidity-kart.yaml)
 * Entity adları kodda tutulmaz: kart editöründen, cihazdan (device) ya da YAML'dan seçilir.
 * Sıcaklığa ya da neme dokunmak HA'nın kendi more-info penceresini açar.
 */

const num = (s) => { if (!s) return NaN; const v = parseFloat(s.state); return isNaN(v) ? NaN : v; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (v) => (isNaN(v) ? '--' : (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)));

// device içinden sıcaklık/nem sensörünü bul (device_class'a göre)
function resolve(hass, cfg) {
  const out = { temperature: cfg.temperature || '', humidity: cfg.humidity || '' };
  if (cfg.device && hass && hass.entities) {
    for (const id in hass.entities) {
      if (hass.entities[id].device_id !== cfg.device || !id.startsWith('sensor.')) continue;
      const dc = hass.states[id] && hass.states[id].attributes.device_class;
      if (!out.temperature && dc === 'temperature') out.temperature = id;
      if (!out.humidity && dc === 'humidity') out.humidity = id;
    }
  }
  return out;
}

const CSS = `
  :host { display:block } * { box-sizing:border-box; margin:0; padding:0 }
  .root { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#0f172a }
  .card { max-width:420px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:18px; padding:14px 16px 14px; box-shadow:0 4px 14px rgba(15,23,42,.04) }
  .warn { max-width:420px; margin:0 auto 8px; padding:8px 12px; border-radius:10px; background:#fef3c7; border:1px solid #fbbf24; color:#92400e; font-size:12px; font-weight:600; line-height:1.4 }
  .warn[hidden] { display:none } .warn code { font-family:ui-monospace,Menlo,Consolas,monospace; word-break:break-all }
  button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; text-align:left; -webkit-tap-highlight-color:transparent }
  button:disabled { cursor:default }
  ha-icon { --mdc-icon-size:20px; display:inline-flex }
  .hd { display:flex; align-items:center; gap:8px }
  .hd ha-icon { color:#64748b } .nm { font-size:14px; font-weight:700; color:#475569; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .bdg { font-size:11.5px; font-weight:700; padding:3px 10px; border-radius:11px; background:#dcfce7; color:#166534; white-space:nowrap }
  .bdg.w { background:#fef3c7; color:#92400e } .bdg.b { background:#fee2e2; color:#991b1b } .bdg.c { background:#dbeafe; color:#1e40af } .bdg.n { background:#f1f5f9; color:#64748b }
  .tv { display:block; width:100%; padding:4px 0 2px; font-size:54px; line-height:1.1; font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:-1px }
  .tv small { font-size:20px; font-weight:600; color:#64748b; letter-spacing:0; margin-left:3px }
  .tv.cold { color:#2563eb } .tv.hot { color:#dc2626 }
  .hv { display:block; width:100%; margin-top:8px; padding:8px 0 0; border-top:1px solid #f1f5f9 }
  .hr { display:flex; justify-content:space-between; align-items:baseline; font-size:13px; color:#64748b }
  .hr b { font-size:20px; font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums } .hr b small { font-size:13px; color:#64748b; font-weight:600; margin-left:2px }
  .bar { position:relative; height:10px; border-radius:5px; background:#f1f5f9; margin-top:8px; overflow:hidden }
  .zone { position:absolute; top:0; height:10px; background:#dcfce7 }
  .fill { position:absolute; left:0; top:0; height:10px; border-radius:5px; background:#3b82f6; transition:width .5s, background .3s }
  .fill.dry { background:#f59e0b } .fill.wet { background:#ef4444 }
  .scale { display:flex; justify-content:space-between; font-size:10.5px; color:#94a3b8; margin-top:3px }
  button.tv:hover, button.hv:hover { opacity:.85 }
  /* compact */
  .row { display:flex; align-items:center; gap:10px; max-width:420px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:14px; padding:8px 12px }
  .row ha-icon { color:#64748b; --mdc-icon-size:22px } .row .nm { font-size:13.5px; font-weight:600; color:#334155 }
  .row .v { font-size:16px; font-weight:700; font-variant-numeric:tabular-nums; padding:4px 2px; border-radius:6px } .row .v.t.cold { color:#2563eb } .row .v.t.hot { color:#dc2626 } .row .v.h { color:#2563eb } .row .v.h.dry { color:#d97706 } .row .v.h.wet { color:#dc2626 }
  .row .sep { color:#cbd5e1 }
`;

class TempHumidityCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._sig = ''; }
  setConfig(config) {
    const c = JSON.parse(JSON.stringify(config || {})), sig = JSON.stringify(c);
    if (sig === this._sig && this._built) return;
    this._sig = sig; this._config = c; this._built = false;
    if (this._hass) { this._build(); this._update(); }
  }
  getCardSize() { return this._config && this._config.layout === 'compact' ? 1 : 3; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('temp-humidity-card-editor'); }
  set hass(h) { this._hass = h; if (!this._config) return; if (!this._built) this._build(); this._update(); }

  _limits() {
    const c = this._config.comfort || {}, h = c.humidity || [40, 60], t = c.temperature || [20, 26];
    return { hl: +h[0], hh: +h[1], tl: +t[0], th: +t[1] };
  }
  _build() {
    const c = this._config; this._ids = resolve(this._hass, c);
    const icon = c.icon || 'mdi:thermometer', name = c.name || '';
    const body = c.layout === 'compact'
      ? `<div class="row"><ha-icon icon="${esc(icon)}"></ha-icon><span class="nm">${esc(name)}</span>
          <button class="v t" data-k="temperature" id="t">--</button><span class="sep">·</span><button class="v h" data-k="humidity" id="h">--</button></div>`
      : `<div class="card"><div class="hd"><ha-icon icon="${esc(icon)}"></ha-icon><span class="nm">${esc(name)}</span><span class="bdg n" id="bd"></span></div>
          <button class="tv" data-k="temperature" id="t">--</button>
          <button class="hv" data-k="humidity" id="hv"><div class="hr"><span>Nem</span><b id="h">--</b></div>
            <div class="bar"><div class="zone" id="z"></div><div class="fill" id="f" style="width:0"></div></div>
            <div class="scale"><span>0</span><span id="zl"></span><span>100</span></div></button></div>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="root"><div class="warn" hidden></div>${body}</div>`;
    this.shadowRoot.querySelector('.root').addEventListener('click', (ev) => {
      const t = ev.target.closest('[data-k]'); if (!t || t.disabled) return;
      const id = this._ids[t.dataset.k]; if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true }));
    });
    this._built = true;
  }
  _update() {
    const hass = this._hass, sr = this.shadowRoot, ids = this._ids, c = this._config; if (!hass || !this._built) return;
    const q = (s) => sr.querySelector(s), ts = hass.states[ids.temperature], hs = hass.states[ids.humidity], L = this._limits();
    const tv = num(ts), hv = num(hs), tu = (ts && ts.attributes.unit_of_measurement) || '°C', hu = (hs && hs.attributes.unit_of_measurement) || '%';
    const tcls = isNaN(tv) ? '' : (tv < L.tl ? 'cold' : (tv > L.th ? 'hot' : '')), hcls = isNaN(hv) ? '' : (hv < L.hl ? 'dry' : (hv > L.hh ? 'wet' : ''));
    q('#t').disabled = !ids.temperature; q('[data-k=humidity]').disabled = !ids.humidity;
    if (c.layout === 'compact') {
      q('#t').textContent = fmt(tv) + (isNaN(tv) ? '' : tu); q('#t').className = 'v t ' + tcls;
      q('#h').textContent = ids.humidity ? fmt(hv).replace(/\.0$/, '') + (isNaN(hv) ? '' : hu) : ''; q('#h').className = 'v h ' + hcls;
      sr.querySelector('.sep').style.display = ids.humidity ? '' : 'none';
    } else {
      q('#t').innerHTML = esc(fmt(tv)) + (isNaN(tv) ? '' : `<small>${esc(tu)}</small>`); q('#t').className = 'tv ' + tcls;
      q('#h').innerHTML = esc(fmt(hv).replace(/\.0$/, '')) + (isNaN(hv) ? '' : `<small>${esc(hu)}</small>`);
      q('#f').style.width = (isNaN(hv) ? 0 : Math.max(0, Math.min(100, hv))) + '%'; q('#f').className = 'fill ' + hcls;
      q('#z').style.left = L.hl + '%'; q('#z').style.width = Math.max(0, L.hh - L.hl) + '%'; q('#zl').textContent = `konfor ${L.hl}–${L.hh}`;
      q('.hv').style.display = ids.humidity ? '' : 'none';
      // konfor etiketi
      const parts = []; if (tcls === 'cold') parts.push('Soğuk'); if (tcls === 'hot') parts.push('Sıcak'); if (hcls === 'dry') parts.push('Kuru'); if (hcls === 'wet') parts.push('Nemli');
      const bd = q('#bd'); bd.textContent = isNaN(tv) && isNaN(hv) ? '' : (parts.length ? parts.join(' · ') : 'Konforlu');
      bd.className = 'bdg ' + (isNaN(tv) && isNaN(hv) ? 'n' : (!parts.length ? '' : (hcls === 'wet' || tcls === 'hot' ? 'b' : (tcls === 'cold' ? 'c' : 'w'))));
    }
    const w = q('.warn'), miss = [ids.temperature, ids.humidity].filter((id) => id && !hass.states[id]);
    if (!ids.temperature && !ids.humidity) { w.textContent = 'Henüz entity seçilmemiş: kartı düzenleyip sıcaklık ve nem sensörlerini seçin.'; w.hidden = false; }
    else if (miss.length) { w.innerHTML = 'Bulunamadı: ' + miss.map((m) => '<code>' + esc(m) + '</code>').join(', '); w.hidden = false; }
    else w.hidden = true;
  }
}

const EL = { device: 'Cihaz (sensörler otomatik bulunur — isteğe bağlı)', temperature: 'Sıcaklık sensörü', humidity: 'Nem sensörü', name: 'Ad (örn. Salon)', icon: 'Simge', layout: 'Görünüm',
  hum_low: 'Nem alt sınırı (%) — altı "Kuru"', hum_high: 'Nem üst sınırı (%) — üstü "Nemli"', temp_low: 'Sıcaklık alt sınırı — altı "Soğuk"', temp_high: 'Sıcaklık üst sınırı — üstü "Sıcak"' };
class TempHumidityCardEditor extends HTMLElement {
  setConfig(c) { this._config = c || {}; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EL[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    const N = (name, min, max) => ({ name, selector: { number: { min, max, mode: 'box' } } });
    this._form.schema = [
      { name: 'device', selector: { device: {} } },
      { name: 'temperature', selector: { entity: { domain: 'sensor', device_class: 'temperature' } } },
      { name: 'humidity', selector: { entity: { domain: 'sensor', device_class: 'humidity' } } },
      { name: 'name', selector: { text: {} } }, { name: 'icon', selector: { icon: {} } },
      { name: 'layout', selector: { select: { mode: 'dropdown', options: [{ value: 'card', label: 'Kart (büyük değer + nem çubuğu)' }, { value: 'compact', label: 'Kompakt satır' }] } } },
      { type: 'expandable', title: 'Konfor sınırları', schema: [N('hum_low', 0, 100), N('hum_high', 0, 100), N('temp_low', -30, 60), N('temp_high', -30, 60)] },
    ];
    const c = this._config, cf = c.comfort || {}, h = cf.humidity || [40, 60], t = cf.temperature || [20, 26];
    this._form.hass = this._hass;
    this._form.data = { device: c.device, temperature: c.temperature, humidity: c.humidity, name: c.name, icon: c.icon, layout: c.layout || 'card', hum_low: h[0], hum_high: h[1], temp_low: t[0], temp_high: t[1] };
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {}, cfg = Object.assign({}, this._config);
    ['device', 'temperature', 'humidity', 'name', 'icon', 'layout', 'comfort'].forEach((k) => delete cfg[k]);
    ['device', 'temperature', 'humidity', 'name', 'icon'].forEach((k) => { if (v[k]) cfg[k] = v[k]; });
    if (v.layout && v.layout !== 'card') cfg.layout = v.layout;
    const hl = v.hum_low, hh = v.hum_high, tl = v.temp_low, th = v.temp_high, cm = {};
    if (hl != null && hh != null && (hl !== 40 || hh !== 60)) cm.humidity = [hl, hh];
    if (tl != null && th != null && (tl !== 20 || th !== 26)) cm.temperature = [tl, th];
    if (Object.keys(cm).length) cfg.comfort = cm;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('temp-humidity-card-editor')) customElements.define('temp-humidity-card-editor', TempHumidityCardEditor);
if (!customElements.get('temp-humidity-card')) customElements.define('temp-humidity-card', TempHumidityCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'temp-humidity-card', name: 'Sıcaklık ve Nem', description: 'Bir odanın sıcaklığı ve nemi: büyük değer, nem çubuğu, konfor etiketi; dokununca more-info' });
