/* masa-kontrol-card.js — Masa yükseklik kontrol kartı (bağımsız, button-card gerektirmez)
 * Kurulum: bu dosyayı /config/www/ içine koy, Ayarlar > Kontrol Panelleri > ⋮ > Kaynaklar'dan
 *   /local/masa-kontrol-card.js  (JavaScript Module) olarak ekle. Sonra HER dashboard'da ve popup'ta:
 *   type: custom:masa-kontrol-card
 *
 * Entity eşleştirme (öncelik sırasıyla):
 *   1) entities: {height: sensor.xxx, ...}   -> kart editöründen tek tek seçilen entity'ler
 *   2) device: <cihaz id>                    -> cihazın entity'leri son ek (suffix) ile otomatik bulunur
 *      (device verilmezse yükseklik sensörünün cihazı otomatik bulunur; cihaz/ön ek adı değişse de çalışır)
 *   3) entity_prefix + varsayılan son ek     -> eski davranış
 * Bulunamayan entity olursa kartın üstünde uyarı çıkar.
 * min_height (varsayılan 30) / min_distance (varsayılan 1): bunun altındaki okumalar geçici hata sayılıp yok sayılır.
 */
const DEFAULT_PREFIX = 'mehmet_oda_desk_height_adjuster_';
const ROLES = [{"k": "height", "label": "Masa yüksekliği (sensör)", "domain": "sensor", "suffix": "masa_yuksekligi"}, {"k": "chair", "label": "Koltuk mesafesi (sensör)", "domain": "sensor", "suffix": "koltuk_mesafesi"}, {"k": "temp", "label": "ESP32 sıcaklığı (sensör)", "domain": "sensor", "suffix": "esp32_cip_sicakligi"}, {"k": "ip", "label": "IP adresi (sensör)", "domain": "sensor", "suffix": "ip_adresi"}, {"k": "target", "label": "Hedef yükseklik (number)", "domain": "number", "suffix": "hedef_yukseklik"}, {"k": "restart", "label": "ESP32 yeniden başlat (buton)", "domain": "button", "suffix": "esp32_yi_yeniden_baslat"}, {"k": "conn", "label": "Bağlantı durumu (binary sensör)", "domain": "binary_sensor", "suffix": "baglanti_durumu"}, {"k": "up", "label": "Masa yukarı (buton)", "domain": "button", "suffix": "masa_yukari_3_sn"}, {"k": "down", "label": "Masa aşağı (buton)", "domain": "button", "suffix": "masa_asagi_3_sn"}, {"k": "stop", "label": "Masa dur (buton)", "domain": "button", "suffix": "masa_dur"}, {"k": "m1", "label": "Hafıza 1 (buton)", "domain": "button", "suffix": "hafiza_1"}, {"k": "m2", "label": "Hafıza 2 (buton)", "domain": "button", "suffix": "hafiza_2"}, {"k": "m3", "label": "Hafıza 3 (buton)", "domain": "button", "suffix": "hafiza_3"}, {"k": "m4", "label": "Hafıza 4 (buton)", "domain": "button", "suffix": "hafiza_4"}, {"k": "diag_1", "label": "Çalışma Süresi (teşhis)", "domain": "sensor", "suffix": "calisma_suresi"}, {"k": "diag_2", "label": "ESP32 Boş Heap (teşhis)", "domain": "sensor", "suffix": "esp32_bos_heap"}, {"k": "diag_3", "label": "ESP32 CPU Frekansı (teşhis)", "domain": "sensor", "suffix": "esp32_cpu_frekansi"}, {"k": "diag_4", "label": "ESP32 Döngü Süresi (teşhis)", "domain": "sensor", "suffix": "esp32_dongu_suresi"}, {"k": "diag_5", "label": "ESP32 En Büyük Boş Blok (teşhis)", "domain": "sensor", "suffix": "esp32_en_buyuk_bos_blok"}, {"k": "diag_6", "label": "ESP32 RAM Kullanımı (teşhis)", "domain": "sensor", "suffix": "esp32_ram_kullanimi"}, {"k": "diag_7", "label": "Son Yeniden Başlatma Nedeni (teşhis)", "domain": "sensor", "suffix": "son_yeniden_baslatma_nedeni"}, {"k": "diag_8", "label": "Wi-Fi Sinyali (teşhis)", "domain": "sensor", "suffix": "wi_fi_sinyali"}];
const DIAG_KEYS = ["conn", "diag_1", "diag_2", "diag_3", "diag_4", "diag_5", "diag_6", "diag_7", "diag_8"];
const ROLE = Object.fromEntries(ROLES.map((r) => [r.k, r]));

const scene = ({ moveY, occ, cx, cy, sy, tx, ty }) => `
<svg viewBox="0 0 232 132" preserveAspectRatio="xMidYMid meet" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;overflow:visible">
              <defs>
                <linearGradient id="deskTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="60%" stop-color="#f8fafc" />
                  <stop offset="100%" stop-color="#e2e8f0" />
                </linearGradient>
                <linearGradient id="deskSideLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#cbd5e1" />
                  <stop offset="100%" stop-color="#94a3b8" />
                </linearGradient>
                <linearGradient id="deskFrontWideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#94a3b8" />
                  <stop offset="100%" stop-color="#64748b" />
                </linearGradient>

                <linearGradient id="monitorScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="72%" stop-color="#f1f5f9" />
                  <stop offset="100%" stop-color="#e2e8f0" />
                </linearGradient>
                <linearGradient id="dellScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="55%" stop-color="#0284c7" />
                  <stop offset="100%" stop-color="#0369a1" />
                </linearGradient>
                <linearGradient id="laptopBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#e2e8f0" />
                  <stop offset="100%" stop-color="#94a3b8" />
                </linearGradient>
                <linearGradient id="verticalMouseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#334155" />
                  <stop offset="60%" stop-color="#1e293b" />
                  <stop offset="100%" stop-color="#0f172a" />
                </linearGradient>

                <linearGradient id="chairSeatNeutral" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#64748b" />
                  <stop offset="100%" stop-color="#334155" />
                </linearGradient>
                <linearGradient id="chairBackNeutral" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#475569" />
                  <stop offset="100%" stop-color="#1e293b" />
                </linearGradient>

                <linearGradient id="chairSeatActive" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="100%" stop-color="#0284c7" />
                </linearGradient>
                <linearGradient id="chairBackActive" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#3b82f6" />
                  <stop offset="100%" stop-color="#1d4ed8" />
                </linearGradient>

                <pattern id="isoGrid" width="24" height="12" patternUnits="userSpaceOnUse">
                  <path d="M 12 0 L 24 6 L 12 12 L 0 6 Z" fill="none" stroke="rgba(148, 163, 184, 0.22)" stroke-width="0.8" />
                </pattern>
                <radialGradient id="floorFade" cx="50%" cy="62%" r="54%">
                  <stop offset="45%" stop-color="#ffffff" stop-opacity="1" />
                  <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
                </radialGradient>
                <mask id="floorMask">
                  <rect x="0" y="38" width="232" height="94" fill="url(#floorFade)" />
                </mask>
              </defs>

              <!-- 3D İzometrik Zemin Izgarası -->
              <rect x="0" y="44" width="232" height="88" fill="url(#isoGrid)" mask="url(#floorMask)" />

              <!-- KATMAN 1: Hareketli İç Teleskopik Sütunlar -->
              <g transform="translate(0, -${moveY.toFixed(1)})">
                <polygon points="36.5,64 39,65.2 39,101 36.5,99.8" fill="#94a3b8" />
                <polygon points="39,65.2 41.5,64 41.5,99.8 39,101" fill="#64748b" />
                <polygon points="80.5,42 83,43.2 83,79 80.5,77.8" fill="#94a3b8" />
                <polygon points="83,43.2 85.5,42 85.5,77.8 83,79" fill="#64748b" />
              </g>

              <!-- KATMAN 2: Sabit Dış Ayak Kılıfları ve Paralel 3D T-Tabanlar -->
              <g>
                <ellipse cx="39" cy="104" rx="18" ry="6.8" fill="rgba(15, 23, 42, 0.11)" />
                <ellipse cx="83" cy="82" rx="18" ry="6.8" fill="rgba(15, 23, 42, 0.11)" />

                <polygon points="23,97.5 27,95.5 55,109.5 51,111.5" fill="#94a3b8" />
                <polygon points="23,97.5 51,111.5 51,114.5 23,100.5" fill="#475569" />
                <polygon points="51,111.5 55,109.5 55,112.5 51,114.5" fill="#64748b" />
                <polygon points="35.2,81 39,82.9 39,103 35.2,101.1" fill="#cbd5e1" />
                <polygon points="39,82.9 42.8,81 42.8,101.1 39,103" fill="#94a3b8" />

                <polygon points="67,75.5 71,73.5 99,87.5 95,89.5" fill="#94a3b8" />
                <polygon points="67,75.5 95,89.5 95,92.5 67,78.5" fill="#475569" />
                <polygon points="95,89.5 99,87.5 99,90.5 95,92.5" fill="#64748b" />
                <polygon points="79.2,59 83,60.9 83,81 79.2,79.1" fill="#cbd5e1" />
                <polygon points="83,60.9 86.8,59 86.8,79.1 83,81" fill="#94a3b8" />
              </g>

              <!-- KATMAN 3: Hareketli Beyaz Masa + Fotoğraftaki 5 Ekipman -->
              <g transform="translate(0, -${moveY.toFixed(1)})">
                <!-- 3D Beyaz Masa Tablası -->
                <polygon points="5,62 43,81 43,86.5 5,67.5" fill="url(#deskSideLeftGrad)" />
                <polygon points="43,81 119,43 119,48.5 43,86.5" fill="url(#deskFrontWideGrad)" />
                <polygon points="5,62 81,24 119,43 43,81" fill="url(#deskTopGrad)" stroke="#cbd5e1" stroke-width="0.6" />
                <polyline points="5,62 43,81 119,43" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

                <!-- 1) ORTADA ANA EKRAN -->
                <polygon points="36.2,52.8 52.5,44.6 58.2,47.5 41.9,55.7" fill="rgba(15, 23, 42, 0.14)" />
                <polygon points="36.9,52.1 52.1,44.5 57.4,47.2 42.2,54.8" fill="#1e293b" />
                <polygon points="42.2,54.8 57.4,47.2 57.4,48.4 42.2,56" fill="#0f172a" />
                <polygon points="45.2,48.8 47.6,47.6 47.6,40.5 45.2,41.7" fill="#1e293b" />
                <polygon points="30.5,53.5 63.9,36.8 63.9,16.8 30.5,33.5" fill="#0f172a" />
                <polygon points="31.7,51.7 62.7,36.2 62.7,18.2 31.7,33.7" fill="url(#monitorScreenGrad)" />
                <polygon points="43.5,41.5 50.8,37.8 50.8,27.5 43.5,31.2" fill="#e2e8f0" />
                <polygon points="44.8,37.8 49.5,35.4 49.5,33.6 44.8,36" fill="#ef4444" />
                <polygon points="44.8,33.2 47,32.1 47,30.2 44.8,31.3" fill="#0ea5e9" />
                <polygon points="32.5,34.2 41,30 34.5,49.5 32.5,50.5" fill="#ffffff" opacity="0.35" />

                <!-- 2) SAĞDA HAFİF İÇE DÖNÜK STANT ÜZERİNDE LAPTOP -->
                <polygon points="67.5,39.2 91.5,33.1 94.3,41.2 70.3,47.3" fill="rgba(15, 23, 42, 0.16)" />
                <polygon points="70.7,45.5 93.9,39.6 93.9,41.8 70.7,47.7" fill="#0f172a" />
                <polygon points="68.1,38.1 70.7,45.5 70.7,47.7 68.1,40.3" fill="#1e293b" />
                <polygon points="68.1,36.1 91.3,30.2 93.9,37.6 70.7,43.5" fill="url(#laptopBodyGrad)" stroke="#94a3b8" stroke-width="0.4" />
                <polygon points="70.7,43.5 93.9,37.6 93.9,38.7 70.7,44.6" fill="#64748b" />
                <polygon points="70.2,36.2 89.8,31.2 91.8,36.8 72.2,41.8" fill="#1e293b" />
                <line x1="71.2" y1="37.6" x2="89.4" y2="33" stroke="#475569" stroke-width="0.55" stroke-dasharray="1.4 0.8" />
                <line x1="71.8" y1="39.1" x2="90" y2="34.5" stroke="#475569" stroke-width="0.55" stroke-dasharray="1.4 0.8" />
                <polygon points="79.5,39.6 84.8,38.2 85.6,40.4 80.3,41.8" fill="#94a3b8" />
                <polygon points="68.1,36.1 91.3,30.2 88.8,16.4 65.6,22.3" fill="#0f172a" />
                <polygon points="68.8,35.1 90.4,29.6 88.1,17.5 66.5,23" fill="url(#dellScreenGrad)" />
                <polygon points="68.8,35.1 90.4,29.6 89.6,25.2 68,30.7" fill="#0284c7" opacity="0.65" />
                <polygon points="78.2,27.6 79.5,27.3 78.7,25.2" fill="#ffffff" opacity="0.95" />

                <!-- 3) SOLDA DİKEY MOUSEPAD VE ERGONOMİK DİKEY MOUSE -->
                <polygon points="32.5,70.7 44.5,64.7 57.3,71.1 45.3,77.1" fill="rgba(15, 23, 42, 0.13)" />
                <polygon points="33.1,70 44.5,64.3 56.7,70.4 45.3,76.1" fill="#466d70" stroke="#365558" stroke-width="0.5" stroke-linejoin="round" />
                <polygon points="41.5,70.2 45.2,68.3 48.2,69.8 44.5,71.7" fill="#cbd5e1" opacity="0.32" />
                <ellipse cx="45.2" cy="70.8" rx="4" ry="2.2" transform="rotate(-26 45.2 70.8)" fill="rgba(15, 23, 42, 0.28)" />
                <path d="M 41.6 70.5 C 41.3 67.6, 44.4 66.1, 47.5 67.5 C 48.7 68.1, 48.3 70.4, 45.8 71.6 C 43.5 72.7, 41.9 71.8, 41.6 70.5 Z" fill="url(#verticalMouseGrad)" />
                <path d="M 42.8 68.7 C 44.2 67.6, 46.2 67.5, 47.3 68.3" fill="none" stroke="#64748b" stroke-width="0.65" stroke-linecap="round" />

                <!-- 4) ÖNDE ORTADA KOMPAKT KLAVYE -->
                <polygon points="51.6,65.3 79.5,51.3 87.6,55.4 59.7,69.4" fill="rgba(15, 23, 42, 0.16)" />
                <polygon points="52.1,64.3 79.5,50.6 87.1,54.4 59.7,68.1" fill="#0f172a" />
                <polygon points="59.7,68.1 87.1,54.4 87.1,55.5 59.7,69.2" fill="#020617" />
                <polygon points="53,63.9 79.1,50.8 86.2,54.3 60.1,67.4" fill="#1e293b" />
                <line x1="55" y1="63.7" x2="75.8" y2="53.3" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.4 0.8" />
                <line x1="56.8" y1="64.6" x2="77.6" y2="54.2" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.4 0.8" />
                <line x1="58.6" y1="65.5" x2="79.4" y2="55.1" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.4 0.8" />
                <polygon points="76.5,52.1 79.1,50.8 86.2,54.3 83.6,55.6" fill="#a3e635" />

                <!-- Masa Altı VL53L0X Sensör Modülü -->
                <polygon points="76,71 84,67 84,71.5 76,75.5" fill="#1e293b" />
                <circle cx="81" cy="71.5" r="2" fill="${occ ? '#0091ff' : '#ef4444'}" />
              </g>

              <!-- Kızılötesi ToF Mesafe Işını -->
              <g>
                <line x1="81" y1="${sy.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${occ ? '#0091ff' : '#94a3b8'}" stroke-width="1.6" stroke-dasharray="3 2.5" stroke-linecap="round" opacity="0.75" />
                <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="2.4" fill="${occ ? '#0091ff' : '#94a3b8'}" opacity="0.85" />
              </g>

              <!-- 3D ERGONOMİK OFİS KOLTUĞU -->
              <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
                <ellipse cx="0" cy="3" rx="18" ry="8" fill="rgba(15, 23, 42, 0.14)" />
                <line x1="0" y1="0" x2="-14" y2="-4" stroke="#475569" stroke-width="2.6" stroke-linecap="round" />
                <line x1="0" y1="0" x2="-10" y2="6.5" stroke="#334155" stroke-width="2.8" stroke-linecap="round" />
                <line x1="0" y1="0" x2="12" y2="5.5" stroke="#334155" stroke-width="2.8" stroke-linecap="round" />
                <line x1="0" y1="0" x2="14" y2="-3.5" stroke="#475569" stroke-width="2.6" stroke-linecap="round" />
                <circle cx="-14" cy="-2.5" r="2" fill="#1e293b" />
                <circle cx="-10" cy="8" r="2.2" fill="#0f172a" />
                <circle cx="12" cy="7" r="2.2" fill="#0f172a" />
                <circle cx="14" cy="-2" r="2" fill="#1e293b" />

                <rect x="-2.2" y="-17" width="4.4" height="17" rx="1.5" fill="#64748b" />
                <rect x="-1.2" y="-17" width="1.4" height="17" fill="#cbd5e1" opacity="0.7" />
                <path d="M 5 -15 Q 13 -15 14 -24 L 15 -31" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" />

                <polygon points="-15,-19 -4,-13 -4,-9 -15,-15" fill="#334155" />
                <polygon points="-4,-13 14,-18 14,-14 -4,-9" fill="#1e293b" />
                <path d="M -15 -19 C -15 -23, -3 -27, 6 -23 L 14 -18 C 15 -15, 4 -11, -4 -13 Z" fill="url(#${occ ? 'chairSeatActive' : 'chairSeatNeutral'})" />

                <path d="M 13 -45 L 16.5 -44 L 23.5 -39 L 20.5 -40 Z" fill="#94a3b8" />
                <path d="M 20.5 -40 L 23.5 -39 C 20.5 -29, 18 -20, 19 -18 L 16 -19.5 Z" fill="#64748b" />
                <path d="M 6.5 -23.5 C 5.5 -33.5, 8.5 -43.5, 13 -45 L 20.5 -40 C 17.5 -38.5, 15 -29.5, 16 -19.5 Z" fill="url(#${occ ? 'chairBackActive' : 'chairBackNeutral'})" />
              </g>
            </svg>
`;

const ICON = {
  up: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  stop: '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>',
  temp: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/><circle cx="11.5" cy="17.5" r="1.8" fill="currentColor" stroke="none"/><line x1="11.5" y1="9.5" x2="11.5" y2="16" stroke="currentColor" stroke-width="2"/></svg>',
  globe: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#64748b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="3.6" y1="9" x2="20.4" y2="9"/><line x1="3.6" y1="15" x2="20.4" y2="15"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/></svg>',
  restart: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
};

const CSS = `
:host { display: block; }
* { box-sizing: border-box; }
.root { padding: 12px; border-radius: 28px; background: linear-gradient(180deg, #eef3f9 0%, #e4ecf5 100%);
  display: grid; gap: 14px; font-family: var(--paper-font-body1_-_font-family, Roboto, "Segoe UI", Arial, sans-serif); color: #0f172a; }
.card { padding: 14px; border-radius: 26px; background: linear-gradient(180deg, #ffffff 0%, #fafcff 100%); border: 1px solid #dbe4ef;
  box-shadow: 0 12px 26px -8px rgba(15,23,42,0.07), 0 3px 8px -2px rgba(15,23,42,0.03); }
.main { display: grid; gap: 12px; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px; }
.title { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; }
.dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.target { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; background: linear-gradient(180deg, #eff6ff, #e0edff);
  color: #1e40af; border: 1px solid #bfdbfe; border-radius: 12px; padding: 6px 10px; font-size: 12px; font-weight: 600;
  box-shadow: 0 2px 5px rgba(29,78,216,0.08); font-family: inherit; }
.target b { color: #1d4ed8; font-variant-numeric: tabular-nums; }
.panel { padding: 12px 10px; border-radius: 22px; background: linear-gradient(180deg, #edf2f8 0%, #e2eaf3 100%); border: 1px solid #d4dfec;
  box-shadow: inset 0 2px 5px rgba(15,23,42,0.04); display: grid; grid-template-columns: 1fr auto 1fr; row-gap: 4px; align-items: center; }
.scene { grid-column: 1 / -1; pointer-events: none; }
.scene svg { width: 100%; max-width: 300px; height: auto; display: block; margin: 0 auto; overflow: visible; }
.divider { width: 1px; height: 34px; background: linear-gradient(180deg, transparent, #cbd7e6, transparent); }
.metric { cursor: pointer; display: flex; flex-direction: column; align-items: center; padding: 4px 0; }
.num { font-size: 32px; font-weight: 800; line-height: 1.05; letter-spacing: -1px; font-variant-numeric: tabular-nums; text-shadow: 0 1px 0 #fff; position: relative; display: inline-flex; align-items: center; justify-content: center; }
.badge { position: absolute; left: -24px; font-size: 16px; line-height: 1; text-shadow: none; }
.lab { font-size: 10.5px; font-weight: 700; margin-top: 3px; letter-spacing: 0.35px; }
.btns { display: grid; grid-template-columns: repeat(6, 1fr) 1.28fr; gap: 5px; padding: 0 0 5px 0; }
.btn { height: 46px; padding: 0; border-radius: 13px; display: flex; align-items: center; justify-content: center; gap: 3px;
  font-family: inherit; font-size: 13.6px; font-weight: 700; cursor: pointer; user-select: none; -webkit-user-select: none;
  touch-action: manipulation; transition: transform .12s ease, box-shadow .12s ease, filter .2s ease; min-width: 0; line-height: 1; }
.btn:hover { filter: brightness(1.05); }
.btn:active { transform: translateY(1.5px); }
.btn.move { background: linear-gradient(180deg, #189eff 0%, #0088f0 100%); color: #fff; border: none;
  box-shadow: 0 3px 0 #006ec2, 0 5px 10px rgba(0,145,255,0.18), inset 0 1px 0 rgba(255,255,255,0.28); }
.btn.move:active { box-shadow: 0 1px 0 #006ec2, 0 2px 5px rgba(0,145,255,0.16); }
.btn.stop { background: linear-gradient(180deg, #ff5e5e 0%, #f04242 100%); color: #fff; border: none; font-size: 12px; font-weight: 800; letter-spacing: .3px;
  box-shadow: 0 3px 0 #c92a2a, 0 5px 10px rgba(235,59,59,0.18), inset 0 1px 0 rgba(255,255,255,0.25); }
.btn.stop:active { box-shadow: 0 1px 0 #c92a2a, 0 2px 5px rgba(235,59,59,0.16); }
.btn.preset { background: linear-gradient(180deg, #ffffff 0%, #f6f9fc 100%); color: #0f172a; border: 1px solid #cbd5e1;
  box-shadow: 0 2px 0 #cbd5e1, 0 3px 6px rgba(15,23,42,0.04), inset 0 1px 0 #fff; }
.btn.preset:active { box-shadow: 0 0.5px 0 #cbd5e1, 0 1px 3px rgba(15,23,42,0.04); }
.btn .ic { font-size: 12px; }
.warn { padding: 10px 12px; border-radius: 14px; background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412; font-size: 12px; line-height: 1.45; }
.warn[hidden] { display: none; }
.warn code { word-break: break-all; font-size: 11px; }
.root > * { min-width: 0; }
.warn b { font-weight: 700; }
.status { text-align: center; font-size: 11.5px; font-weight: 600; }
.dg { display: grid; gap: 10px; }
.dg h3 { margin: 0; font-size: 13.6px; font-weight: 700; color: #475569; padding-bottom: 6px; border-bottom: 1px solid #edf2f7; }
.pills { display: grid; grid-template-columns: 1fr 1.35fr 1fr; gap: 7px; }
.pill { height: 30px; padding: 0 6px; border-radius: 11px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.8); display: flex; align-items: center; justify-content: center;
  gap: 4px; font-family: inherit; font-size: 11.5px; font-weight: 700; white-space: nowrap; overflow: hidden; cursor: pointer; font-variant-numeric: tabular-nums; min-width: 0; }
.pill.ip { background: linear-gradient(180deg, #f8fafc, #f1f5f9); border: 1px solid #dce4ee; color: #475569; }
.pill.restart { background: linear-gradient(180deg, #ffffff, #f1f5f9); border: 1px solid #cbd5e1; color: #334155; }
.pill svg { flex-shrink: 0; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.item { padding: 9px 11px; border-radius: 13px; background: linear-gradient(180deg, #ffffff 0%, #f6f9fc 100%); border: 1px solid #dde6f0;
  box-shadow: 0 2px 4px rgba(15,23,42,0.02), inset 0 1px 0 #fff; cursor: pointer; min-width: 0; }
.item .n { font-size: 11px; font-weight: 600; color: #64748b; }
.item .v { font-size: 13px; font-weight: 700; word-break: break-all; }
`;

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

function fmtDiag(s) {
  if (!s || s.state === 'unknown' || s.state === 'unavailable') return '—';
  const u = (s.attributes && s.attributes.unit_of_measurement) || '';
  if (s.entity_id.indexOf('binary_sensor.') === 0) return s.state === 'on' ? 'Bağlı' : 'Kopuk';
  const n = parseFloat(s.state);
  if (!isNaN(n)) {
    if (u === 's') {
      const t = Math.round(n), d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60);
      if (d > 0) return d + 'g ' + h + 'sa ' + m + 'dk';
      if (h > 0) return h + 'sa ' + m + 'dk';
      return t + ' sn';
    }
    if (u === 'Hz') return n >= 1000000 ? Math.round(n / 1000000) + ' MHz' : Math.round(n) + ' Hz';
    if (u === '%') return n.toFixed(1) + ' %';
    if (u === 'B' || u === 'dBm' || u === 'ms') return Math.round(n) + ' ' + u;
  }
  return u ? s.state + ' ' + u : String(s.state);
}

class MasaKontrolCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._key = '';
  }

  setConfig(config) {
    this._config = Object.assign({ title: 'Çalışma Masası' }, config || {});
    this._e = null; this._sig = ''; this._key = '';
    if (this._hass) this._ensure();
  }

  getCardSize() { return 10; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('masa-kontrol-card-editor'); }

  _resolve(hass) {
    const cfg = this._config, over = cfg.entities || {}, ents = hass.entities || {}, states = hass.states || {};
    const prefix = cfg.entity_prefix || DEFAULT_PREFIX;
    let device = cfg.device;
    if (!device && !cfg.entity_prefix) {
      const h = ROLE.height;
      const hid = Object.keys(states).find((id) => id.startsWith(h.domain + '.') && id.endsWith(h.suffix));
      if (hid && ents[hid]) device = ents[hid].device_id;
    }
    const devIds = device ? Object.keys(ents).filter((id) => ents[id].device_id === device) : [];
    const out = {};
    for (const r of ROLES) {
      let id = over[r.k];
      if (!id && devIds.length) id = devIds.find((x) => x.startsWith(r.domain + '.') && x.endsWith(r.suffix));
      out[r.k] = id || (r.domain + '.' + prefix + r.suffix);
    }
    return out;
  }

  _ensure() {
    const e = this._resolve(this._hass), sig = JSON.stringify(e);
    if (sig === this._sig) return;
    this._sig = sig; this._e = e;
    this._d = DIAG_KEYS.map((k) => ({ k, label: ROLE[k] ? ROLE[k].label.replace(/ \((teşhis|binary sensör)\)$/, '') : k, id: e[k] }));
    this._build();
  }

  _build() {
    const E = this._e;
    const mem = (key, num, ic) => `<button class="btn preset" data-press="${E[key]}">${ic ? `<span class="ic">${ic}</span>` : ''}<span>${num}</span></button>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
    <div class="root">
      <div class="warn" hidden></div>
      <div class="card main">
        <div class="head">
          <div class="title"><span class="dot"></span><span class="ttl"></span></div>
          <button class="target" data-more="${E.target}"><span>🎯</span><span>Hedef: <b class="tv">--.- cm</b></span>${ICON.chev}</button>
        </div>
        <div class="panel">
          <div class="scene"></div>
          <div class="metric" data-more="${E.height}"><div class="num"><span class="badge"></span><span class="hv">--.-</span></div><div class="lab" style="color:#64748b">MASA (CM)</div></div>
          <div class="divider"></div>
          <div class="metric" data-more="${E.chair}"><div class="num"><span class="cv">--.-</span></div><div class="lab cl">KOLTUK (CM)</div></div>
        </div>
        <div class="btns">
          <button class="btn move" data-press="${E.up}">${ICON.up}</button>
          <button class="btn move" data-press="${E.down}">${ICON.down}</button>
          ${mem('m1', '1', '🪑')}${mem('m2', '2', '')}${mem('m3', '3', '🧍')}${mem('m4', '4', '')}
          <button class="btn stop" data-press="${E.stop}">${ICON.stop}<span>DUR</span></button>
        </div>
        <div class="status"></div>
      </div>
      <div class="card dg">
        <h3>⚙️ Sistem ve Teşhis Bilgileri</h3>
        <div class="pills">
          <button class="pill tp" data-more="${E.temp}"></button>
          <button class="pill ip" data-more="${E.ip}">${ICON.globe}<span class="ipv">---.---.-.-</span></button>
          <button class="pill restart" data-restart="${E.restart}">${ICON.restart}<span>Restart</span></button>
        </div>
        <div class="grid">${this._d.map((d, i) => `<div class="item" data-more="${d.id}"><div class="n">${d.label}</div><div class="v" data-i="${i}">—</div></div>`).join('')}</div>
      </div>
    </div>`;
    this.shadowRoot.querySelector('.ttl').textContent = this._config.title;
    this.shadowRoot.querySelector('.root').addEventListener('click', (ev) => this._click(ev));
    this._key = '';
  }

  _click(ev) {
    const t = ev.target.closest('[data-more],[data-press],[data-restart]');
    if (!t) return;
    if (t.dataset.press) {
      if (this._hass) this._hass.callService('button', 'press', { entity_id: t.dataset.press });
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
    } else if (t.dataset.restart) {
      if (window.confirm('ESP32 yeniden başlatılsın mı?') && this._hass) this._hass.callService('button', 'press', { entity_id: t.dataset.restart });
    } else if (t.dataset.more) {
      this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: t.dataset.more }, bubbles: true, composed: true }));
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    this._ensure();
    this._update();
  }

  _update() {
    const hass = this._hass, E = this._e, S = (id) => hass.states[id];
    const ids = Object.values(E);
    const key = ids.map((id) => { const s = S(id); return s ? s.state : '∅'; }).join('|');
    if (key === this._key) return;
    this._key = key;
    const q = (sel) => this.shadowRoot.querySelector(sel);

    const missing = ROLES.filter((r) => !S(E[r.k]));
    const wn = q('.warn');
    if (missing.length) {
      wn.hidden = false;
      wn.innerHTML = `⚠️ <b>${missing.length} entity bulunamadı</b> (ör. ${missing.slice(0, 2).map((r) => r.label).join(', ')}).<br><code>${E[missing[0].k]}</code><br>Kartı düzenleyip cihazı veya entity'leri seçin.`;
    } else wn.hidden = true;

    // Hareket sırasında sensör geçici 0 gönderebilir: geçersiz değeri yok say, son geçerli değeri tut
    const minH = this._config.min_height != null ? +this._config.min_height : 30;
    const minD = this._config.min_distance != null ? +this._config.min_distance : 1;
    let h = S(E.height) ? parseFloat(S(E.height).state) : NaN;
    let d = S(E.chair) ? parseFloat(S(E.chair).state) : NaN;
    if (!isNaN(h) && h < minH) h = this._lastH != null ? this._lastH : NaN; else if (!isNaN(h)) this._lastH = h;
    if (!isNaN(d) && d < minD) d = this._lastD != null ? this._lastD : NaN; else if (!isNaN(d)) this._lastD = d;
    const hv = isNaN(h) ? '--.-' : h.toFixed(1), dv = isNaN(d) ? '--.-' : d.toFixed(1);
    const hs = isNaN(h) ? 70 : h, ds = isNaN(d) ? 100 : d;
    const moveY = (clamp(hs, 70, 120) - 70) / 50 * 18;
    const occ = ds < 50;
    const r = (clamp(ds, 10, 100) - 10) / 90;
    const cx = 114 + r * 62, cy = 85 + r * 31;
    q('.scene').innerHTML = scene({ moveY, occ, cx, cy, sy: 71.5 - moveY, tx: cx - 10, ty: cy - 17 });

    q('.hv').textContent = hv;
    q('.badge').textContent = (!isNaN(h) && Math.abs(h - 70) <= 3) ? '🪑' : ((!isNaN(h) && h >= 95) ? '🧍' : '');
    const cv = q('.cv'), cl = q('.cl'), occC = !isNaN(d) && d < 50;
    cv.textContent = dv; cv.style.color = occC ? '#0091ff' : '#475569'; cl.style.color = occC ? '#0091ff' : '#64748b';
    q('.hv').style.color = '#0f172a';

    const tg = S(E.target) ? parseFloat(S(E.target).state) : NaN;
    q('.tv').textContent = isNaN(tg) ? '--.- cm' : tg.toFixed(1) + ' cm';

    const ok = S(E.conn) && S(E.conn).state === 'on';
    const col = ok ? '#10b981' : '#f59e0b';
    const dot = q('.dot'); dot.style.background = col; dot.style.boxShadow = '0 0 8px ' + col;
    const st = q('.status'); st.textContent = ok ? 'Canlı Yayın Aktif' : 'Yeniden bağlanılıyor...'; st.style.color = ok ? '#64748b' : '#f59e0b';

    const tv = S(E.temp) ? parseFloat(S(E.temp).state) : NaN;
    const tp = q('.tp');
    const lv = tv >= 75 ? 0 : (tv >= 65 ? 1 : 2);
    const pal = [['#fee2e2', '#fecaca', '#ef4444', '#b91c1c'], ['#ffedd5', '#fed7aa', '#f97316', '#c2410c'], ['#e0f2fe', '#bae6fd', '#0284c7', '#0369a1']][lv];
    tp.style.background = pal[0]; tp.style.border = '1px solid ' + pal[1]; tp.style.color = pal[3];
    tp.innerHTML = `<span style="color:${pal[2]};display:inline-flex">${ICON.temp}</span><span>${isNaN(tv) ? '--.-' : tv.toFixed(1)}°C</span>`;

    const ip = S(E.ip);
    q('.ipv').textContent = (!ip || ip.state === 'unknown' || ip.state === 'unavailable') ? '---.---.-.-' : ip.state;

    this.shadowRoot.querySelectorAll('.v[data-i]').forEach((el) => {
      el.textContent = fmtDiag(S(this._d[+el.dataset.i].id));
    });
  }
}

const EDITOR_LABELS = Object.assign({ device: 'Cihaz (ESPHome masa kontrolcüsü)', title: 'Başlık' }, Object.fromEntries(ROLES.map((r) => [r.k, r.label])));
const EDITOR_SCHEMA = [
  { name: 'device', selector: { device: {} } },
  { name: 'title', selector: { text: {} } },
  { type: 'expandable', title: 'Entity eşleştirme (boş bırakılırsa cihazdan otomatik bulunur)',
    schema: ROLES.map((r) => ({ name: r.k, selector: { entity: { domain: r.domain } } })) },
];

class MasaKontrolCardEditor extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }
  set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EDITOR_LABELS[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = EDITOR_SCHEMA;
    this._form.data = Object.assign({ device: this._config.device, title: this._config.title }, this._config.entities || {});
  }
  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail.value || {};
    const cfg = Object.assign({}, this._config);
    delete cfg.device; delete cfg.title; delete cfg.entities;
    if (v.device) cfg.device = v.device;
    if (v.title) cfg.title = v.title;
    const ents = {};
    for (const r of ROLES) if (v[r.k]) ents[r.k] = v[r.k];
    if (Object.keys(ents).length) cfg.entities = ents;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
}
if (!customElements.get('masa-kontrol-card-editor')) customElements.define('masa-kontrol-card-editor', MasaKontrolCardEditor);

if (!customElements.get('masa-kontrol-card')) customElements.define('masa-kontrol-card', MasaKontrolCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'masa-kontrol-card', name: 'Masa Kontrol Kartı', description: 'Masa yüksekliği, koltuk mesafesi, hafıza butonları ve ESP32 teşhis bilgileri' });
