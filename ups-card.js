/*
 * ups-card — UPS görünümü + priz (güç/aç-kapat) + sıcaklık kartı.   v1
 * Kurulum: /config/www/community/ups-card/ups-card.js  ->  Kaynak: /local/community/ups-card/ups-card.js (JavaScript module)
 * Kullanım: type: custom:ups-card   (ayrıntılar README / ups-kart.yaml)
 * Entity adları kodun içinde TUTULMAZ: kart ayarlarından (veya cihazdan) çözülür.
 */
const CSS = `
    :host { display: block; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .root {
      --text-main: #0f172a; --text-sub: #64748b; --border-card: #e2e8f0;
      --green: #059669; --green-soft: #d1fae5; --amber: #d97706; --amber-soft: #fef3c7;
      --red: #dc2626; --red-soft: #fee2e2; --blue: #0284c7;
      --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: var(--text-main); font-family: var(--font-sans);
    }
    .card {
      width: 100%; max-width: 540px; margin: 0 auto; background: #ffffff;
      border: 1px solid var(--border-card); border-radius: 18px; padding: 14px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04); position: relative;
    }
    .warn { margin: 0 auto 8px; max-width: 540px; padding: 8px 12px; border-radius: 10px; background: var(--amber-soft);
      border: 1px solid #fbbf24; color: #92400e; font-size: 12px; font-weight: 600; line-height: 1.4; }
    .warn[hidden] { display: none; }
    .warn code { font-family: var(--font-mono); word-break: break-all; }
    .metric-clickable { cursor: pointer; }
    .stage.nodata .metric-clickable { cursor: default; }
/* Sahne Alanı */
    .stage {
      position: relative;
      width: 100%;
    }

    .ups-svg {
      width: 100%;
      height: auto;
      display: block;
      user-select: none;
    }

    /* Sonoff S60 Tıklanabilir/Hover Alanı */
    .s60-hotspot {
      cursor: pointer;
    }

    .s60-hotspot:hover .s60-body {
      filter: brightness(1.06);
    }

    /* Tıklanabilir Metrik Kutuları (HA History Açar) */
    .metric-clickable {
      cursor: pointer;
    }

    .metric-clickable:hover .metric-box-bg {
      stroke: #0284c7;
      fill: #f1f5f9;
    }

    /* Güç kablosu akış animasyonu */
    .power-flow {
      stroke-dasharray: 5 5;
      opacity: 0.25;
    }

    .root.rpi-on .power-flow {
      opacity: 1;
      animation: flowDash 0.85s linear infinite;
    }

    @keyframes flowDash {
      to { stroke-dashoffset: -10; }
    }

    /* Priz Üzerine Gelince Açılan Kontrol Balonu (2. Priz Hizası) */
    .plug-popover {
      position: absolute;
      top: 33%;
      right: 3%;
      width: 218px;
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(8px);
      border: 1.5px solid #cbd5e1;
      border-radius: 14px;
      padding: 12px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);
      z-index: 10;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-4px) scale(0.97);
      transition: all 0.16s ease;
    }

    .plug-popover.open {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
    }

    .pop-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .pop-title {
      font-size: 11.5px;
      font-weight: 800;
      color: var(--text-main);
    }

    .pop-status {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 6px;
      background: var(--green-soft);
      color: var(--green);
    }

    .pop-status.off {
      background: var(--red-soft);
      color: var(--red);
    }

    .pop-watt {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 22px;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 10px;
    }

    .pop-watt small {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-sub);
      margin-left: 2px;
    }

    .pop-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .btn-lock {
      height: 36px;
      width: 38px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: var(--text-sub);
      font-size: 14px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      flex-shrink: 0;
    }

    .btn-lock:hover {
      background: #eef2f6;
      color: var(--text-main);
    }

    .btn-lock.unlocked {
      background: var(--amber-soft);
      border-color: #fbbf24;
      color: var(--amber);
    }

    .btn-switch {
      flex: 1;
      height: 36px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: var(--text-main);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .btn-switch:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      background: #f1f5f9;
    }

    .btn-switch.on {
      background: var(--green);
      border-color: var(--green);
      color: #ffffff;
    }

    .btn-switch.on:hover:not(:disabled) {
      background: #047857;
    }

    .btn-switch.off-ready:not(:disabled) {
      background: var(--blue);
      border-color: var(--blue);
      color: #ffffff;
    }

    .btn-switch.pending {
      opacity: 0.6;
      pointer-events: none;
    }
  `;
const SVG = `<svg class="ups-svg" part="svg" viewBox="0 0 500 540" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Sonoff S60 Gerçekçi Önden Görünüm Gradyanları -->
          <linearGradient id="s60OuterRim" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stop-color="#878a8e"/>
            <stop offset="50%" stop-color="#6e7175"/>
            <stop offset="100%" stop-color="#535559"/>
          </linearGradient>
          <linearGradient id="s60InnerBevel" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stop-color="#55575b"/>
            <stop offset="100%" stop-color="#7c7f84"/>
          </linearGradient>
          <linearGradient id="s60CavityBg" x1="20%" y1="15%" x2="80%" y2="85%">
            <stop offset="0%" stop-color="#4e5054"/>
            <stop offset="55%" stop-color="#5c5f63"/>
            <stop offset="100%" stop-color="#686b70"/>
          </linearGradient>
          <linearGradient id="s60RibGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7a7d82"/>
            <stop offset="100%" stop-color="#585a5e"/>
          </linearGradient>
          <linearGradient id="s60MetalClip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="35%" stop-color="#f8fafc"/>
            <stop offset="65%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#64748b"/>
          </linearGradient>
          <radialGradient id="s60CopperHole" cx="62%" cy="62%" r="60%">
            <stop offset="0%" stop-color="#d47249"/>
            <stop offset="65%" stop-color="#b45630"/>
            <stop offset="100%" stop-color="#7c361a"/>
          </radialGradient>
        </defs>

        <!-- Alt Kenardan Çıkan Şebeke Kablosu -->
        <path d="M 248 518 L 248 530 C 248 534 250 537 254 539" stroke="#1e2229" stroke-width="7" stroke-linecap="round"/>

        <!-- Ana Dikey UPS Kasası -->
        <rect x="28" y="16" width="268" height="502" rx="18" fill="#2c313a" stroke="#181b20" stroke-width="2.2"/>

        <!-- Sağ Yan Kenar Havalandırma Çentikleri -->
        <g stroke="#181b20" stroke-width="2" stroke-linecap="round">
          <line x1="288" y1="42" x2="292" y2="42"/><line x1="288" y1="54" x2="292" y2="54"/>
          <line x1="288" y1="66" x2="292" y2="66"/><line x1="288" y1="78" x2="292" y2="78"/>
          <line x1="288" y1="90" x2="292" y2="90"/><line x1="288" y1="102" x2="292" y2="102"/>
          <line x1="288" y1="114" x2="292" y2="114"/><line x1="288" y1="126" x2="292" y2="126"/>
          <line x1="288" y1="138" x2="292" y2="138"/><line x1="288" y1="150" x2="292" y2="150"/>
          <line x1="288" y1="162" x2="292" y2="162"/><line x1="288" y1="174" x2="292" y2="174"/>
          <line x1="288" y1="186" x2="292" y2="186"/><line x1="288" y1="198" x2="292" y2="198"/>
          <line x1="288" y1="210" x2="292" y2="210"/><line x1="288" y1="222" x2="292" y2="222"/>
          <line x1="288" y1="234" x2="292" y2="234"/><line x1="288" y1="246" x2="292" y2="246"/>
          <line x1="288" y1="258" x2="292" y2="258"/><line x1="288" y1="270" x2="292" y2="270"/>
          <line x1="288" y1="282" x2="292" y2="282"/><line x1="288" y1="294" x2="292" y2="294"/>
          <line x1="288" y1="306" x2="292" y2="306"/><line x1="288" y1="318" x2="292" y2="318"/>
          <line x1="288" y1="330" x2="292" y2="330"/><line x1="288" y1="342" x2="292" y2="342"/>
          <line x1="288" y1="354" x2="292" y2="354"/><line x1="288" y1="366" x2="292" y2="366"/>
          <line x1="288" y1="378" x2="292" y2="378"/><line x1="288" y1="390" x2="292" y2="390"/>
          <line x1="288" y1="402" x2="292" y2="402"/><line x1="288" y1="414" x2="292" y2="414"/>
          <line x1="288" y1="426" x2="292" y2="426"/><line x1="288" y1="438" x2="292" y2="438"/>
          <line x1="288" y1="450" x2="292" y2="450"/><line x1="288" y1="462" x2="292" y2="462"/>
          <line x1="288" y1="474" x2="292" y2="474"/><line x1="288" y1="486" x2="292" y2="486"/>
        </g>

        <!-- Dikey Gövde Kırılım Çizgisi -->
        <line x1="158" y1="18" x2="158" y2="516" stroke="#1b1e25" stroke-width="2"/>
        <line x1="160" y1="18" x2="160" y2="516" stroke="#393f4b" stroke-width="1"/>

        <!-- SOL ÜST: MARKA / BAŞLIK -->
        <g transform="translate(46, 62)">
          <text id="brandTxt" x="0" y="0" fill="#f8fafc" font-size="30" font-weight="800" letter-spacing="3" font-family="sans-serif">UPS</text>
        </g>

        <!-- SOL ALT: GİRİNTİLİ PANEL & HAVALANDIRMA IZGARASI -->
        <rect x="44" y="152" width="96" height="334" rx="8" fill="#272b34" stroke="#1e222a" stroke-width="1.5"/>

        <!-- Sol Alt Havalandırma Delikleri -->
        <g transform="translate(56, 304)" fill="#15181e">
          <rect x="0" y="0" width="5" height="14" rx="2"/><rect x="11" y="0" width="5" height="14" rx="2"/><rect x="22" y="0" width="5" height="14" rx="2"/><rect x="33" y="0" width="5" height="14" rx="2"/><rect x="44" y="0" width="5" height="14" rx="2"/><rect x="55" y="0" width="5" height="14" rx="2"/><rect x="66" y="0" width="5" height="14" rx="2"/>
          <rect x="0" y="20" width="5" height="14" rx="2"/><rect x="11" y="20" width="5" height="14" rx="2"/><rect x="22" y="20" width="5" height="14" rx="2"/><rect x="33" y="20" width="5" height="14" rx="2"/><rect x="44" y="20" width="5" height="14" rx="2"/><rect x="55" y="20" width="5" height="14" rx="2"/><rect x="66" y="20" width="5" height="14" rx="2"/>
          <rect x="0" y="40" width="5" height="14" rx="2"/><rect x="11" y="40" width="5" height="14" rx="2"/><rect x="22" y="40" width="5" height="14" rx="2"/><rect x="33" y="40" width="5" height="14" rx="2"/><rect x="44" y="40" width="5" height="14" rx="2"/><rect x="55" y="40" width="5" height="14" rx="2"/><rect x="66" y="40" width="5" height="14" rx="2"/>
          <rect x="0" y="60" width="5" height="14" rx="2"/><rect x="11" y="60" width="5" height="14" rx="2"/><rect x="22" y="60" width="5" height="14" rx="2"/><rect x="33" y="60" width="5" height="14" rx="2"/><rect x="44" y="60" width="5" height="14" rx="2"/><rect x="55" y="60" width="5" height="14" rx="2"/><rect x="66" y="60" width="5" height="14" rx="2"/>
          <rect x="0" y="80" width="5" height="14" rx="2"/><rect x="11" y="80" width="5" height="14" rx="2"/><rect x="22" y="80" width="5" height="14" rx="2"/><rect x="33" y="80" width="5" height="14" rx="2"/><rect x="44" y="80" width="5" height="14" rx="2"/><rect x="55" y="80" width="5" height="14" rx="2"/><rect x="66" y="80" width="5" height="14" rx="2"/>
          <rect x="0" y="100" width="5" height="14" rx="2"/><rect x="11" y="100" width="5" height="14" rx="2"/><rect x="22" y="100" width="5" height="14" rx="2"/><rect x="33" y="100" width="5" height="14" rx="2"/><rect x="44" y="100" width="5" height="14" rx="2"/><rect x="55" y="100" width="5" height="14" rx="2"/><rect x="66" y="100" width="5" height="14" rx="2"/>
          <rect x="0" y="120" width="5" height="14" rx="2"/><rect x="11" y="120" width="5" height="14" rx="2"/><rect x="22" y="120" width="5" height="14" rx="2"/><rect x="33" y="120" width="5" height="14" rx="2"/><rect x="44" y="120" width="5" height="14" rx="2"/><rect x="55" y="120" width="5" height="14" rx="2"/><rect x="66" y="120" width="5" height="14" rx="2"/>
          <rect x="0" y="140" width="5" height="14" rx="2"/><rect x="11" y="140" width="5" height="14" rx="2"/><rect x="22" y="140" width="5" height="14" rx="2"/><rect x="33" y="140" width="5" height="14" rx="2"/><rect x="44" y="140" width="5" height="14" rx="2"/><rect x="55" y="140" width="5" height="14" rx="2"/><rect x="66" y="140" width="5" height="14" rx="2"/>
        </g>

        <!-- Izgara Üzerindeki Soğutma Fanı -->
        <g transform="translate(92, 382)">
          <circle r="30" fill="#1b1f26" stroke="#475569" stroke-width="1.8"/>
          <circle r="24" fill="#13161c" stroke="#334155" stroke-width="1"/>
          <path d="M0 0 C-4 -14, 4 -20, 8 -16 C11 -12, 6 -5, 0 0 Z" fill="#94a3b8"/>
          <path d="M0 0 C14 -4, 20 4, 16 8 C12 11, 5 6, 0 0 Z" fill="#94a3b8"/>
          <path d="M0 0 C4 14, -4 20, -8 16 C-11 12, -6 5, 0 0 Z" fill="#94a3b8"/>
          <path d="M0 0 C-14 4, -20 -4, -16 -8 C-12 -11, -5 -6, 0 0 Z" fill="#94a3b8"/>
          <circle r="5" fill="#e2e8f0"/>
          <rect x="-20" y="-42" width="40" height="15" rx="4" fill="#0f172a" stroke="#475569" stroke-width="1"/>
          <text x="0" y="-32" text-anchor="middle" fill="#e2e8f0" font-size="8.5" font-weight="800" font-family="sans-serif">FAN</text>
        </g>

        <!-- SAĞ SÜTUN: 4'LÜ DİKEY PRİZ HAVUZU -->
        <rect x="184" y="42" width="90" height="444" rx="10" fill="#21252c" stroke="#181b20" stroke-width="1.8"/>

        <!-- PRİZ 1 (EN ÜST — Boş) -->
        <g transform="translate(229, 92)">
          <circle r="28" fill="#1b1e24" stroke="#14161b" stroke-width="1.6"/>
          <circle cx="0" cy="-12" r="3.5" fill="#0f1115"/>
          <circle cx="0" cy="12" r="3.5" fill="#0f1115"/>
          <rect x="-20" y="-17" width="8" height="4" rx="1" transform="rotate(-35 -20 -17)" fill="#94a3b8"/>
          <rect x="13" y="14" width="8" height="4" rx="1" transform="rotate(-35 13 14)" fill="#94a3b8"/>
        </g>

        <!-- PRİZ 2 (ÜSTTEN 2. PRİZ): SONOFF S60 GERÇEK ÖNDEN GÖRÜNÜM -->
        <g id="s60Group" class="s60-hotspot" transform="translate(193, 172)">
          <title>Sonoff S60 • Prizi açmak/kapatmak için üzerine gelin veya dokunun</title>
          <!-- Dış Koyu Gri Gövde -->
          <circle class="s60-body" cx="36" cy="36" r="35.5" fill="url(#s60OuterRim)" stroke="#3f4145" stroke-width="1"/>
          <!-- Durum LED Çerçevesi -->
          <circle id="s60LedRing" cx="36" cy="36" r="35" fill="none" stroke="#10b981" stroke-width="1.6" opacity="0.85"/>
          <!-- İç Pahlı Çerçeve ve Oyuk Priz Yuvası -->
          <circle cx="36" cy="36" r="29.4" fill="url(#s60InnerBevel)"/>
          <circle cx="36" cy="36" r="27.2" fill="url(#s60CavityBg)" stroke="#434549" stroke-width="0.8"/>

          <!-- Sol ve Sağ Yan Kılavuz Çıkıntıları -->
          <path d="M 9.1 31.2 L 14.3 32.1 L 14.3 39.9 L 9.1 40.8 Z" fill="url(#s60RibGrad)" stroke="#484a4e" stroke-width="0.4"/>
          <line x1="9.5" y1="31.5" x2="14.1" y2="32.3" stroke="#909398" stroke-width="0.6"/>
          <path d="M 62.9 31.2 L 57.7 32.1 L 57.7 39.9 L 62.9 40.8 Z" fill="url(#s60RibGrad)" stroke="#484a4e" stroke-width="0.4"/>
          <line x1="62.5" y1="31.5" x2="57.9" y2="32.3" stroke="#909398" stroke-width="0.6"/>

          <!-- Üst ve Alt Metal Topraklama Tırnakları -->
          <rect x="33.2" y="8.6" width="5.6" height="6.6" rx="1" fill="#18191b"/>
          <rect x="34.1" y="9.8" width="3.8" height="5.1" rx="0.8" fill="url(#s60MetalClip)"/>
          <rect x="34.6" y="11.1" width="2.8" height="2.2" rx="0.4" fill="#ffffff" opacity="0.85"/>

          <rect x="33.2" y="56.8" width="5.6" height="6.6" rx="1" fill="#18191b"/>
          <rect x="34.1" y="57.1" width="3.8" height="5.1" rx="0.8" fill="url(#s60MetalClip)"/>
          <rect x="34.6" y="58.7" width="2.8" height="2.2" rx="0.4" fill="#ffffff" opacity="0.85"/>

          <!-- Bakır Kontak Delikleri -->
          <circle cx="24.2" cy="36" r="4.3" fill="#2c211c"/>
          <circle cx="24.2" cy="36" r="3.8" fill="url(#s60CopperHole)"/>
          <path d="M 21.2 37.8 A 3.6 3.6 0 0 1 26.8 33.4 A 3.4 3.4 0 0 0 21.2 37.8 Z" fill="#4e2311" opacity="0.65"/>

          <circle cx="47.8" cy="36" r="4.3" fill="#2c211c"/>
          <circle cx="47.8" cy="36" r="3.8" fill="url(#s60CopperHole)"/>
          <path d="M 44.8 37.8 A 3.6 3.6 0 0 1 50.4 33.4 A 3.4 3.4 0 0 0 44.8 37.8 Z" fill="#4e2311" opacity="0.65"/>

          <!-- Kabartma "16 / 250 ~" ve Topraklama Sembolleri -->
          <g fill="#45474b" stroke="#45474b" stroke-width="0.35">
            <text x="23" y="45.8" text-anchor="middle" stroke="none" font-size="3.4" font-weight="700" font-family="sans-serif">16</text>
            <line x1="19.5" y1="46.7" x2="26.5" y2="46.7"/>
            <text x="23" y="50.1" text-anchor="middle" stroke="none" font-size="3.4" font-weight="700" font-family="sans-serif">250</text>
            <path d="M 27.3 47.2 Q 28.1 46.3 28.9 47.2 T 30.5 47.2" fill="none" stroke-width="0.45"/>

            <!-- Üst Sağ Topraklama İkonu -->
            <circle cx="44.2" cy="15.8" r="3.1" fill="none"/>
            <line x1="44.2" y1="13.7" x2="44.2" y2="15.6"/>
            <line x1="42.4" y1="15.6" x2="46.0" y2="15.6"/>
            <line x1="42.9" y1="16.5" x2="45.5" y2="16.5"/>
            <line x1="43.5" y1="17.4" x2="44.9" y2="17.4"/>

            <!-- Alt Sağ Topraklama İkonu -->
            <circle cx="44.2" cy="56.2" r="3.1" fill="none"/>
            <line x1="44.2" y1="54.1" x2="44.2" y2="56.0"/>
            <line x1="42.4" y1="56.0" x2="46.0" y2="56.0"/>
            <line x1="42.9" y1="56.9" x2="45.5" y2="56.9"/>
            <line x1="43.5" y1="57.8" x2="44.9" y2="57.8"/>
          </g>

          <!-- Alt Kenar Mini Durum LED'i -->
          <circle id="s60LedDot" cx="36" cy="68.5" r="2.1" fill="#10b981"/>
        </g>

        <!-- S60'tan Sağdaki Raspberry Pi Kartına Giden Kablo -->
        <path d="M 265 208 L 320 208" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        <path class="power-flow" d="M 265 208 L 320 208" stroke="#059669" stroke-width="3" stroke-linecap="round"/>

        <!-- Sağ Orta-Üst: Raspberry Pi & Canlı Güç (Tıklanınca HA History açar) -->
        <g class="metric-clickable" transform="translate(320, 160)" data-role="power">
          <title>Güç geçmişini açmak için tıklayın</title>
          <rect class="metric-box-bg" x="0" y="0" width="162" height="96" rx="13" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
          <text id="plugName" x="14" y="23" fill="#64748b" font-size="10.5" font-weight="800" font-family="sans-serif">RASPBERRY PI</text>
          <text id="svgWattVal" x="14" y="56" fill="#0f172a" font-size="25" font-weight="800" font-family="monospace">--.- W</text>
          <!-- Tek Durum Noktası (Duruma göre sadece yeşil veya sadece kırmızı) -->
          <circle id="svgRpiStatusDot" cx="19" cy="77" r="4.5" fill="#059669"/>
          <text id="svgRpiStatus" x="31" y="81" fill="#059669" font-size="11" font-weight="700" font-family="sans-serif">Priz Açık</text>
        </g>

        <!-- PRİZ 3 (Boş) -->
        <g transform="translate(229, 324)">
          <circle r="28" fill="#1b1e24" stroke="#14161b" stroke-width="1.6"/>
          <circle cx="0" cy="-12" r="3.5" fill="#0f1115"/>
          <circle cx="0" cy="12" r="3.5" fill="#0f1115"/>
          <rect x="-20" y="-17" width="8" height="4" rx="1" transform="rotate(-35 -20 -17)" fill="#94a3b8"/>
          <rect x="13" y="14" width="8" height="4" rx="1" transform="rotate(-35 13 14)" fill="#94a3b8"/>
        </g>

        <!-- PRİZ 4 (EN SON PRİZ): TERMOSTAT CİHAZI -->
        <g transform="translate(193, 404)">
          <rect x="0" y="0" width="72" height="72" rx="14" fill="#f8fafc" stroke="#0284c7" stroke-width="2"/>
          <circle cx="36" cy="24" r="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
          <circle cx="36" cy="24" r="3.5" fill="#0284c7"/>
          <text x="36" y="49" text-anchor="middle" fill="#0f172a" font-size="8.5" font-weight="800" font-family="sans-serif">TERMOSTAT</text>
          <text x="36" y="61" text-anchor="middle" fill="#64748b" font-size="7.5" font-weight="700" font-family="sans-serif">FAN KONTROL</text>
        </g>

        <!-- Termostattan Sol Alt Fana Giden Kontrol/Prob Hattı -->
        <path d="M 193 434 L 146 434 L 146 392 L 122 392" stroke="#0284c7" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>

        <!-- Sağ Alt: Termostat Sıcaklık Göstergesi (Tıklanınca HA History açar) -->
        <path d="M 265 440 L 320 440" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
        <g class="metric-clickable" transform="translate(320, 396)" data-role="temp">
          <title>Sıcaklık geçmişini açmak için tıklayın</title>
          <rect class="metric-box-bg" x="0" y="0" width="162" height="88" rx="13" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
          <text x="14" y="24" fill="#64748b" font-size="10.5" font-weight="800" font-family="sans-serif">SICAKLIK</text>
          <text id="svgTempVal" x="14" y="62" fill="#0f172a" font-size="28" font-weight="800" font-family="monospace">--.-°C</text>
        </g>
      </svg>`;
const POP = `<div class="plug-popover" id="plugPopover">
        <div class="pop-head">
          <span class="pop-title" id="popTitle" data-role="switch" style="cursor:pointer">Priz</span>
          <span class="pop-status" id="popStatus">Açık</span>
        </div>
        <div class="pop-watt" data-role="power" style="cursor:pointer"><span id="popWattVal">--.-</span><small id="popUnit">W</small></div>
        <div class="pop-actions">
          <button class="btn-lock" id="lockBtn" title="Güvenlik kilidini aç/kapat">🔒</button>
          <button class="btn-switch on" id="switchBtn" disabled>Kapat</button>
        </div>
      </div>`;

const ROLES = {
  switch: { domain: 'switch', label: 'Priz (anahtar)' },
  power:  { domain: 'sensor', label: 'Güç sensörü (W)' },
  temp:   { domain: 'sensor', label: 'Sıcaklık sensörü' },
};

const num = (s) => { if (!s) return NaN; const v = parseFloat(s.state); return isNaN(v) ? NaN : v; };
const bad = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';

class UpsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._pinned = false; this._unlocked = false; this._lockTimer = null; this._hideTimer = null;
    this._sig = ''; this._lastTemp = null;
    this._outside = (ev) => {
      if (ev.composedPath().includes(this)) return;
      this._pinned = false;
      if (!this._unlocked) this._pop && this._pop.classList.remove('open');
    };
  }

  connectedCallback() { document.addEventListener('click', this._outside); }
  disconnectedCallback() { document.removeEventListener('click', this._outside); clearTimeout(this._lockTimer); clearTimeout(this._hideTimer); }

  setConfig(config) {
    this._config = Object.assign({ title: '', brand: 'UPS', plug_name: 'RASPBERRY PI' }, config || {});
    this._e = null; this._sig = '';
    if (this._hass) this._ensure();
  }

  getCardSize() { return 6; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('ups-card-editor'); }

  // switch / power / temp: 1) config.entities  2) config.device (priz cihazı) içinden  3) config.temp_device içinden
  _resolve(hass) {
    const cfg = this._config, over = cfg.entities || {}, ents = hass.entities || {}, states = hass.states || {};
    const inDev = (dev) => (dev ? Object.keys(ents).filter((id) => ents[id].device_id === dev) : []);
    const dc = (id) => (states[id] && states[id].attributes && states[id].attributes.device_class) || '';
    const unit = (id) => (states[id] && states[id].attributes && states[id].attributes.unit_of_measurement) || '';
    const out = { switch: over.switch || '', power: over.power || '', temp: over.temp || '' };
    const plug = inDev(cfg.device);
    if (!out.switch) out.switch = plug.find((x) => x.startsWith('switch.')) || '';
    if (!out.power) out.power = plug.find((x) => x.startsWith('sensor.') && dc(x) === 'power')
      || plug.find((x) => x.startsWith('sensor.') && /^(W|kW)$/.test(unit(x))) || '';
    if (!out.temp) {
      const td = inDev(cfg.temp_device);
      out.temp = td.find((x) => x.startsWith('sensor.') && dc(x) === 'temperature') || '';
    }
    return out;
  }

  _ensure() {
    const e = this._resolve(this._hass), sig = JSON.stringify(e);
    if (sig === this._sig && this._built) return;
    this._sig = sig; this._e = e;
    this._build();
  }

  _build() {
    const sr = this.shadowRoot;
    sr.innerHTML = `<style>${CSS}</style>
    <div class="root">
      <div class="warn" hidden></div>
      <div class="card">
        ${this._config.title ? '<div class="ttl" style="font-weight:800;font-size:14px;margin:0 0 6px 2px"></div>' : ''}
        <div class="stage" id="stageArea">${SVG}${POP}</div>
      </div>
    </div>`;
    const q = (s) => sr.querySelector(s);
    if (this._config.title) q('.ttl').textContent = this._config.title;
    q('#brandTxt').textContent = this._config.brand;
    q('#plugName').textContent = String(this._config.plug_name).toUpperCase();
    this._pop = q('#plugPopover');
    const s60 = q('#s60Group'), pop = this._pop;

    s60.addEventListener('mouseenter', () => this._showPop());
    s60.addEventListener('mouseleave', () => this._schedHide());
    pop.addEventListener('mouseenter', () => this._showPop());
    pop.addEventListener('mouseleave', () => this._schedHide());
    s60.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this._pinned = !this._pinned;
      if (this._pinned) this._showPop(); else if (!this._unlocked) pop.classList.remove('open');
    });
    q('#lockBtn').addEventListener('click', (ev) => { ev.stopPropagation(); this._toggleLock(); });
    q('#switchBtn').addEventListener('click', (ev) => { ev.stopPropagation(); this._toggleSwitch(); });
    sr.querySelector('.root').addEventListener('click', (ev) => {
      const t = ev.target.closest('[data-role]');
      if (t && !t.closest('#s60Group')) {
        const id = this._e[t.dataset.role];
        if (id) { ev.stopPropagation(); this._moreInfo(id); return; }
      }
      if (!ev.target.closest('#plugPopover') && !ev.target.closest('#s60Group')) {
        this._pinned = false; if (!this._unlocked) pop.classList.remove('open');
      }
    });
    this._built = true;
  }

  _showPop() { clearTimeout(this._hideTimer); this._pop.classList.add('open'); }
  _schedHide() {
    if (this._pinned || this._unlocked) return;
    clearTimeout(this._hideTimer);
    this._hideTimer = setTimeout(() => { if (!this._pinned && !this._unlocked) this._pop.classList.remove('open'); }, 250);
  }

  _toggleLock() {
    this._unlocked = !this._unlocked;
    clearTimeout(this._lockTimer);
    if (this._unlocked) this._lockTimer = setTimeout(() => { this._unlocked = false; this._update(); }, 6000);
    this._update();
  }

  _toggleSwitch() {
    const id = this._e && this._e.switch, st = id && this._hass && this._hass.states[id];
    if (!this._unlocked || !st || bad(st)) return;
    const on = st.state === 'on';
    this._unlocked = false; clearTimeout(this._lockTimer);
    const btn = this.shadowRoot.querySelector('#switchBtn');
    btn.classList.add('pending'); setTimeout(() => btn.classList.remove('pending'), 600);
    this._hass.callService(id.split('.')[0], on ? 'turn_off' : 'turn_on', { entity_id: id });
    this._update();
  }

  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    this._ensure();
    this._update();
  }

  _update() {
    const hass = this._hass, E = this._e, sr = this.shadowRoot, S = (id) => (id ? hass.states[id] : undefined);
    const q = (s) => sr.querySelector(s);

    // uyarı bandı
    const missing = Object.keys(ROLES).filter((k) => !E[k]);
    const absent = Object.keys(ROLES).filter((k) => E[k] && !S(E[k]));
    const w = q('.warn');
    if (missing.length || absent.length) {
      const parts = [];
      if (missing.length) parts.push('Seçilmemiş: ' + missing.map((k) => ROLES[k].label).join(', ') + ' — kartı düzenleyip seçin.');
      if (absent.length) parts.push('Bulunamadı: ' + absent.map((k) => '<code>' + E[k] + '</code>').join(', '));
      w.innerHTML = parts.join('<br>'); w.hidden = false;
    } else w.hidden = true;

    // sıcaklık (kısa süreli 'unavailable'da son değeri tut)
    const ts = S(E.temp); let t = num(ts);
    if (!isNaN(t)) this._lastTemp = t;
    const tu = (ts && ts.attributes && ts.attributes.unit_of_measurement) || '°C';
    q('#svgTempVal').textContent = !isNaN(t) ? t.toFixed(1) + tu : '--.-' + tu;

    // güç
    const ps = S(E.power); let p = num(ps), pu = (ps && ps.attributes && ps.attributes.unit_of_measurement) || 'W';
    if (pu === 'kW' && !isNaN(p)) { p = p * 1000; pu = 'W'; }
    const pStr = !isNaN(p) ? p.toFixed(1) : '--.-';
    q('#svgWattVal').textContent = pStr + ' ' + pu;
    q('#popWattVal').textContent = pStr; q('#popUnit').textContent = pu;

    // priz durumu
    const ss = S(E.switch), unavail = bad(ss), on = !!ss && ss.state === 'on';
    sr.querySelector('.root').classList.toggle('rpi-on', on);
    const ring = q('#s60LedRing'), dot = q('#s60LedDot'), sd = q('#svgRpiStatusDot'), st = q('#svgRpiStatus'), ps2 = q('#popStatus');
    let label, col, ledRing, ledDot;
    if (unavail) { label = ss ? 'Bağlantı yok' : 'Priz yok'; col = '#94a3b8'; ledRing = '#94a3b8'; ledDot = '#94a3b8'; }
    else if (on) { label = 'Priz Açık'; col = '#059669'; ledRing = '#10b981'; ledDot = '#10b981'; }
    else { label = 'Priz Kapalı'; col = '#dc2626'; ledRing = '#94a3b8'; ledDot = '#dc2626'; }
    ring.setAttribute('stroke', ledRing); dot.setAttribute('fill', ledDot);
    sd.setAttribute('fill', col); st.textContent = label; st.setAttribute('fill', col);
    ps2.textContent = unavail ? '—' : (on ? 'Açık' : 'Kapalı');
    ps2.className = 'pop-status' + (on ? '' : ' off');

    q('#popTitle').textContent = (ss && ss.attributes && ss.attributes.friendly_name) || 'Priz';

    const lock = q('#lockBtn'), sw = q('#switchBtn');
    lock.classList.toggle('unlocked', this._unlocked);
    lock.textContent = this._unlocked ? '🔓' : '🔒';
    sw.disabled = !this._unlocked || unavail;
    sw.textContent = on ? 'Kapat' : 'Aç';
    sw.className = 'btn-switch ' + (on ? 'on' : 'off-ready');
  }
}

const EDITOR_LABELS = {
  title: 'Başlık (kartın üstünde, boş bırakılabilir)', brand: 'UPS üzerindeki yazı', plug_name: 'Priz etiketi',
  switch: ROLES.switch.label, power: ROLES.power.label, temp: ROLES.temp.label,
  device: 'Priz cihazı (anahtar ve güç sensörü buradan otomatik bulunur)', temp_device: 'Sıcaklık cihazı',
};
const EDITOR_SCHEMA = [
  { name: 'switch', selector: { entity: { domain: 'switch' } } },
  { name: 'power', selector: { entity: { domain: 'sensor', device_class: 'power' } } },
  { name: 'temp', selector: { entity: { domain: 'sensor', device_class: 'temperature' } } },
  { name: 'brand', selector: { text: {} } },
  { name: 'plug_name', selector: { text: {} } },
  { name: 'title', selector: { text: {} } },
  { type: 'expandable', title: 'Cihazdan otomatik bulma (isteğe bağlı)',
    schema: [{ name: 'device', selector: { device: {} } }, { name: 'temp_device', selector: { device: {} } }] },
];
const ENT_KEYS = ['switch', 'power', 'temp'];

class UpsCardEditor extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }
  set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EDITOR_LABELS[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    const c = this._config, e = c.entities || {};
    this._form.hass = this._hass;
    this._form.schema = EDITOR_SCHEMA;
    this._form.data = { switch: e.switch, power: e.power, temp: e.temp, brand: c.brand, plug_name: c.plug_name,
      title: c.title, device: c.device, temp_device: c.temp_device };
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {};
    const cfg = Object.assign({}, this._config);
    for (const k of ['entities', 'brand', 'plug_name', 'title', 'device', 'temp_device']) delete cfg[k];
    for (const k of ['brand', 'plug_name', 'title', 'device', 'temp_device']) if (v[k]) cfg[k] = v[k];
    const ents = {};
    for (const k of ENT_KEYS) if (v[k]) ents[k] = v[k];
    if (Object.keys(ents).length) cfg.entities = ents;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('ups-card-editor')) customElements.define('ups-card-editor', UpsCardEditor);
if (!customElements.get('ups-card')) customElements.define('ups-card', UpsCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'ups-card', name: 'UPS Kartı', description: 'UPS görseli, priz kontrolü (kilitli), anlık güç ve sıcaklık' });
