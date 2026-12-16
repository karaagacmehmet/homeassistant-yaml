# Home Assistant Özel Kartları: Masa Kontrol, UPS, Fotoğraf Çerçevesi, Akıllı Priz, Bulaşık Makinesi, Sıcaklık ve Nem, Güç İstasyonu

Bu depoda yedi bağımsız özel kart bulunur. Hepsi aynı mantıkla çalışır: JS dosyası bir kez Kaynaklar'a eklenir, sonra her dashboard'da ve popup'ta kullanılabilir. Entity adları kodun içinde tutulmaz, kart ayarlarından (ya da kart editöründen) belirlenir.

| Kart | Ne yapar | Bölüm |
|---|---|---|
| `custom:masa-kontrol-card` | ESP32 masa yüksekliği kontrolü ve teşhis | aşağıda (ana bölüm) |
| `custom:ups-card` | UPS görseli, kilitli priz kontrolü, güç ve sıcaklık | [UPS Kartı](#ups-kartı-customups-card) |
| `custom:picture-frame-card` | ESP32 fotoğraf çerçevesi yönetimi | [Fotoğraf Çerçevesi Kartı](#fotoğraf-çerçevesi-kartı-custompicture-frame-card) |
| `custom:power-strip-card` | 4 prizli + USB'li akıllı uzatma: priz başına anahtar, takılı cihaz çizimi, mavi LED | [Akıllı Priz Kartı](#akıllı-priz-kartı-custompower-strip-card) |
| `custom:dishwasher-card` | Bulaşık makinesi: koyu panel, program düğmeleri, kalan süre, başlat/durdur | [Bulaşık Makinesi Kartı](#bulaşık-makinesi-kartı-customdishwasher-card) |
| `custom:temp-humidity-card` | Bir odanın sıcaklığı ve nemi: büyük değer, nem çubuğu, konfor etiketi | [Sıcaklık ve Nem Kartı](#sıcaklık-ve-nem-kartı-customtemp-humidity-card) |
| `custom:power-station-card` | Taşınabilir güç istasyonu (kompakt, açık tema): pil halkası, giriş/çıkış gücü, süre, AC/USB/DC | [Güç İstasyonu Kartı](#güç-istasyonu-kartı-custompower-station-card) |

---

# Masa Kontrol Kartı


Home Assistant üzerinde çalışma masası yüksekliğini kontrol etmek için izlenebilecek **3 farklı yöntem** bulunmaktadır:

## Geliştirme Süreci ve Seçenekler

1. **HTML (iframe) Yöntemi:**
   İlk aşamada arayüz HTML olarak tasarlandı. Ancak bu yöntemde `entity` (varlık) isimlerinin doğrudan HTML dosyası içerisine sabit (hardcoded) olarak yazılması gerekiyor. Bu durum, ileride entity isimleri değiştiğinde arayüzün sessizce bozulmasına (hatanın fark edilmemesine) yol açabileceği için tercih edilmedi.
2. **Custom Button Card Yöntemi:**
   İkinci alternatif olarak Claude yardımıyla tamamen `custom:button-card` tabanlı bir yapı oluşturuldu. Şablonların her dashboard'a Raw configuration editor üzerinden ayrıca eklenmesi gerektiği için bu yöntem de tercih edilmedi.
3. **Özel JS Kartı (`custom:masa-kontrol-card` - Önerilen):**
   Son aşamada özel bir JavaScript kartı geliştirildi. Şu anda aktif olarak bu yöntem kullanılmaktadır. Hem HTML tasarımına çok yakın bir görsellik sunmakta hem de cihaz/varlık yönetimini çok daha sağlıklı hale getirmektedir. Kaynak bir kez eklenir, ardından her dashboard'da ve popup'ta kullanılabilir.

---

## Gereksinimler

- Home Assistant (frontend'de `hass.entities` kayıt defteri bilgisi gerekir; güncel sürümlerde mevcuttur).
- Masa kontrolcüsü: ESPHome ile HA'ya eklenmiş ESP32 cihazı (masa yüksekliği, koltuk mesafesi, hafıza ve hareket butonları, teşhis sensörleri).
- Popup olarak açmak için: [browser_mod](https://github.com/thomasloven/hass-browser_mod) (popup stilleri için 2.6+; HA 2026.3 için 2.8.0).
- Popup'ı tetikleyen dış kart için (resim üzerinde konumlanan küçük gösterge): [custom:button-card](https://github.com/custom-cards/button-card) (HACS).

---

## Kurulum

1. `masa-kontrol-card.js` dosyasını HA'daki `www` altına kopyala, ör.:
   `/config/www/community/masa-kontrol-card/masa-kontrol-card.js`
2. **Ayarlar → Kontrol Panelleri → ⋮ → Kaynaklar** (Resources) bölümüne ekle (Gelişmiş mod açık olmalı):
   - URL: `/local/community/masa-kontrol-card/masa-kontrol-card.js?v=1`
   - Tür: **JavaScript modülü**
3. Tarayıcıda sayfayı sert yenile (Ctrl+F5).
4. Dosyayı güncellediğinde adresteki `?v=` numarasını artır ve tekrar sert yenile (mobil uygulamada uygulama önbelleğini temizlemek gerekebilir).

Bu kurulum **bir kez** yapılır; kart her dashboard'da ve popup'ta ek şablon eklemeden kullanılabilir.

> Not: `/config/www/` altındaki dosyalar HA'ya erişebilen herkese kimlik doğrulaması olmadan sunulur (`/local/...`). Bu klasöre asla token, parola ya da `secrets.yaml` koyma.

---

## Kullanım Örnekleri

### 0. Normal Dashboard Kartı Olarak (En Basit)

```yaml
type: custom:masa-kontrol-card
```

Kart ilk açılışta masa yüksekliği sensörünün bağlı olduğu cihazı kendisi bulur ve diğer entity'leri o cihazdan eşleştirir. Ayar gerekmez. Cihazı elle seçmek için kartı düzenleme ekranında cihaz seçiciyi kullan ya da YAML'a `device:` ekle.

### 1. Özel JS Kartı ile Popup Olarak Açma (Güncel & Önerilen)

`browser_mod` kullanarak özel geliştirilen `custom:masa-kontrol-card` bileşenini popup penceresinde açmak için aşağıdaki YAML yapılandırmasını kullanabilirsiniz:

```yaml
type: custom:button-card
entity: sensor.mehmet_oda_desk_height_adjuster_masa_yuksekligi
icon: mdi:human-male-height
tap_action:
  action: fire-dom-event
  browser_mod:
    service: browser_mod.popup
    data:
      title: Masa Yükseklik Ayarları
      adaptive: true
      dismissable: true
      autoclose: false
      initial_style: normal
      style_sequence:
        - normal
      popup_styles:
        - style: all
          styles: |
            ha-dialog {
              --popup-min-width: min(42vw, 260px);
              --popup-max-width: 300px;
            }
            ha-dialog .container {
              padding: 0 10px 12px 10px;
            }
      content:
        type: custom:masa-kontrol-card
        # device: <cihaz_id>   # isteğe bağlı; verilmezse otomatik bulunur
style:
  left: 18.2%
  top: 95.3%
  transform: translate(-50%, -50%)
name: cm
show_name: true
show_state: true
styles:
  card:
    - background: transparent
    - border-radius: 0px
    - border: none
    - box-shadow: none
    - padding: 0px
    - padding-left: 0px
  grid:
    - grid-template-areas: '"i s" "i n"'
    - grid-template-columns: 18px 30px
    - row-gap: 2px
    - column-gap: 0px
    - align-items: center
  img_cell:
    - place-self: center
    - width: 20px
    - height: 20px
    - padding: 0px
  icon:
    - width: 17px
    - height: 20px
    - --mdc-icon-size: 20px
    - color: var(--primary-color)
  state:
    - font-size: 10px
    - font-weight: 500
    - line-height: 1
    - white-space: nowrap
    - overflow: hidden
    - text-overflow: ellipsis
  name:
    - font-size: 10px
    - font-weight: 400
    - line-height: 1
    - white-space: nowrap
    - overflow: hidden
    - text-overflow: ellipsis
state_display: |
  [[[
    const s = parseFloat(entity.state);
    return isNaN(s) ? entity.state : s.toFixed(1);
  ]]]
```

`content` içinde `[[[ ]]]` şablonu olmadığı için eski yöntemdeki gibi parantez çoğaltmaya gerek yoktur.

---

### 2. HTML (iframe) ile Popup Olarak Açma (Eski Yöntem)

Yerel bir HTML dosyasını (`masa.html`) `iframe` aracılığıyla popup içerisinde göstermek için kullanılan örnek yapılandırma:

```yaml
type: custom:button-card
entity: sensor.mehmet_oda_desk_height_adjuster_masa_yuksekligi
title: Masa Yüksekliği
icon: mdi:human-male-height
tap_action:
  action: fire-dom-event
  browser_mod:
    service: browser_mod.popup
    data:
      title: Masa Yükseklik Ayarları
      adaptive: true
      popup_styles:
        - style: normal
      content:
        type: vertical-stack
        cards:
          - type: iframe
            url: /local/masa.html?v=9
            aspect_ratio: 150%
style:
  left: 78.4%
  top: 35.4%
  transform: translate(-50%, -50%)
name: cm
show_name: true
show_state: true
styles:
  card:
    - background: transparent
    - border-radius: 0px
    - border: none
    - box-shadow: none
    - padding: 0px
    - padding-left: 0px
  grid:
    - grid-template-areas: '"i s" "i n"'
    - grid-template-columns: 18px 30px
    - row-gap: 2px
    - column-gap: 0px
    - align-items: center
  img_cell:
    - place-self: center
    - width: 20px
    - height: 20px
    - padding: 0px
  icon:
    - width: 17px
    - height: 20px
    - --mdc-icon-size: 20px
    - color: var(--primary-color)
  state:
    - font-size: 10px
    - font-weight: 500
    - line-height: 1
    - white-space: nowrap
    - overflow: hidden
    - text-overflow: ellipsis
  name:
    - font-size: 10px
    - font-weight: 400
    - line-height: 1
    - white-space: nowrap
    - overflow: hidden
    - text-overflow: ellipsis
state_display: |
  [[[
    const s = parseFloat(entity.state);
    return isNaN(s) ? entity.state : s.toFixed(1);
  ]]]
```

---

## Yapılandırma Seçenekleri (`custom:masa-kontrol-card`)

| Seçenek | Varsayılan | Açıklama |
|---|---|---|
| `device` | otomatik | Masa kontrolcüsünün HA cihaz kimliği. Verilmezse masa yüksekliği sensörünün cihazı bulunur. |
| `entities` | yok | Entity'leri tek tek elle eşleştirir (aşağıdaki tabloya bak). En yüksek önceliklidir. |
| `entity_prefix` | yok | Eski davranış: `<alan>.<ön ek><son ek>` biçiminde entity adı üretir. Verilirse otomatik cihaz bulma devre dışı kalır. |
| `title` | `Çalışma Masası` | Kart başlığı. |
| `history_view` | `dialog` | Değerlere dokununca geçmişin nasıl açılacağı. `dialog`: HA'nın kendi more-info penceresi. `inline`: kart içinde 24 saatlik grafik. `auto`: dar ekranda (≤600 px) ve HA uygulamasında `inline`, geniş ekranda `dialog`. |
| `min_height` | `30` | Bu değerin altındaki masa yüksekliği okumaları geçici hata sayılır ve yok sayılır (son geçerli değer korunur). |
| `min_distance` | `1` | Bu değerin altındaki koltuk mesafesi okumaları geçici hata sayılır ve yok sayılır. |

Örnek:

```yaml
type: custom:masa-kontrol-card
title: Çalışma Masası
min_height: 30
min_distance: 1
entities:
  chair: sensor.ozel_koltuk_mesafesi
  m2: button.masa_hafiza_2
```

### Entity Eşleştirme Önceliği

1. `entities:` ile (veya kart editöründen) elle seçilen entity'ler.
2. `device` (verilmediyse yükseklik sensörünün cihazı): cihazın entity'leri, entity adının **son ekine** göre otomatik bulunur. Cihaz adı değişip HA entity ön eklerini yeniden adlandırsa da kart çalışmaya devam eder.
3. `entity_prefix` ve varsayılan son ek (eski davranış).

### Entity Anahtarları

| Anahtar | Alan | Varsayılan son ek |
|---|---|---|
| `height` | sensor | `masa_yuksekligi` |
| `chair` | sensor | `koltuk_mesafesi` |
| `temp` | sensor | `esp32_cip_sicakligi` |
| `ip` | sensor | `ip_adresi` |
| `target` | number | `hedef_yukseklik` |
| `restart` | button | `esp32_yi_yeniden_baslat` |
| `conn` | binary_sensor | `baglanti_durumu` |
| `up` / `down` / `stop` | button | `masa_yukari_3_sn` / `masa_asagi_3_sn` / `masa_dur` |
| `m1` … `m4` | button | `hafiza_1` … `hafiza_4` |
| `diag_1` … `diag_8` | sensor | `calisma_suresi`, `esp32_bos_heap`, `esp32_cpu_frekansi`, `esp32_dongu_suresi`, `esp32_en_buyuk_bos_blok`, `esp32_ram_kullanimi`, `son_yeniden_baslatma_nedeni`, `wi_fi_sinyali` |

Bir entity'nin sonundaki adı tek başına değişirse (ör. `hafiza_1` → `memory_1`) otomatik bulma onu bulamaz; kart editöründen o entity'yi seçmek yeterlidir.

---

## Davranış Notları

- **Tıklamalar:** MASA ve KOLTUK değerleri kendi entity'lerinin geçmişini açar. Masa resmi tıklanmaz. Hafıza, yukarı/aşağı ve DUR butonları `button.press` çağırır. Restart onay sorar.
- **Geçmiş görünümü:** Değerlere dokununca HA'nın kendi more-info penceresi açılır (`history_view: dialog`). Android uygulamasında popup içinden açılan more-info penceresi geri tuşunu bozabiliyor (ilk geri more-info'yu kapatıyor, ikincisi popup yerine uygulamadan çıkarıyor). Bu davranış HA/browser_mod/uygulama tarafından geliyor olabilir; kartın içinde grafik göstermeyi tercih edenler için `history_view: inline` seçeneği vardır.
- **Eksik entity uyarısı:** Bulunamayan entity olursa kartın üstünde "N entity bulunamadı" uyarısı ve ilk eksik entity'nin adı gösterilir. Değerler sessizce `--.-` kalmaz.
- **Geçici 0 okumaları:** Masa hareket ederken sensör anlık `0` gönderebilir. Kart bunu yok sayar ve son geçerli değeri tutar (`min_height`, `min_distance`). İstersen ESPHome tarafında sensörün `filters` bölümüne `- filter_out: 0` da ekleyebilirsin.
- **Tema:** Tasarım açık temaya göre sabittir; koyu temada kendi renkleriyle görünür.

---

## Sorun Giderme

| Belirti | Çözüm |
|---|---|
| Kart seçicide "Masa Kontrol Kartı" yok / "Custom element doesn't exist" | Kaynak eklenmemiş ya da yolu yanlış. Kaynaklar'daki adresi kontrol et, sert yenile, tarayıcı konsolunda (F12) yükleme hatasına bak. |
| Güncelleme görünmüyor | `?v=` numarasını artır, sert yenile; mobil uygulamada önbelleği temizle. |
| Üstte "entity bulunamadı" uyarısı | Cihaz seç ya da entity'leri kart editöründen elle eşleştir. |
| Değerler `--.-` ya da donmuş | Cihaz çevrimdışı olabilir (kartta "Yeniden bağlanılıyor..." yazar). Teşhis bölümündeki "Son Yeniden Başlatma Nedeni", "ESP32 Boş Heap" ve ESPHome günlüklerine bak. |
| Popup'ta görünüm bozuk | browser_mod sürümünü kontrol et (popup stilleri 2.6+). |

---

## UPS Kartı (`custom:ups-card`)

UPS gövdesi üzerinde priz (açık/kapalı, kilitli kontrol), anlık güç ve sıcaklık gösteren kart. Gövdedeki yazı `brand` ile değiştirilebilir (varsayılan: `UPS`).

**Kurulum:** `ups-card.js` dosyasını `/config/www/community/ups-card/` altına koy, Kaynaklar'a `/local/community/ups-card/ups-card.js?v=1` adresini JavaScript modülü olarak ekle.

```yaml
type: custom:ups-card
entities:
  switch: switch.rpi_priz                      # priz (aç/kapat)
  power: sensor.rpi_priz_sonoff_power          # anlık güç (W veya kW)
  temp: sensor.socket_thermostat_temperature   # sıcaklık
# brand: UPS
# plug_name: RASPBERRY PI
# title: ""
# device: <priz cihazı>        # anahtar ve güç sensörü cihazdan otomatik bulunur
# temp_device: <sıcaklık cihazı>
```

| Seçenek | Açıklama |
|---|---|
| `entities.switch` / `power` / `temp` | Priz anahtarı, güç ve sıcaklık sensörleri |
| `device` | Priz cihazı; `switch` ve `power` boşsa buradan bulunur |
| `temp_device` | Sıcaklık cihazı; `temp` boşsa buradan bulunur |
| `brand` | UPS gövdesindeki yazı (varsayılan `UPS`) |
| `plug_name` | Priz kutusundaki etiket (varsayılan `RASPBERRY PI`) |
| `title` | Kartın üstünde başlık (boşsa gösterilmez) |

**Davranış:**
- Prize dokununca kontrol balonu açılır. Açıp kapatmak için önce kilit simgesine bas (6 saniye açık kalır); bu yanlışlıkla kapatmayı önler.
- Güç ve sıcaklık kutularına dokununca HA'nın kendi more-info penceresi açılır. Android uygulamasında popup içinden açılan more-info penceresi geri tuşunu bozabilir (yukarıdaki not).
- Seçilmemiş ya da bulunamayan entity için kartın üstünde uyarı çıkar. Priz kullanılamıyorsa "Bağlantı yok" yazar ve düğme pasif olur.
- Popup olarak açmak için `browser_mod.popup` içeriğine `type: custom:ups-card` yaz (örnek: `ups-kart.yaml`).

---

## Fotoğraf Çerçevesi Kartı (`custom:picture-frame-card`)

ESP32 fotoğraf çerçevesini yönetir: fotoğraf yükleme (kırpma, yakınlaştırma, renk ayarı), sıralama, silme, çerçevedeki kontrol kartlarını düzenleme, sistem durumu ve radar haritası arka planı. Eski `picture_frame.html` sayfasının kart hâlidir; özellikler aynıdır.

**Kurulum:** `picture-frame-card.js` dosyasını `/config/www/community/picture-frame-card/` altına koy, Kaynaklar'a `/local/community/picture-frame-card/picture-frame-card.js?v=1` adresini JavaScript modülü olarak ekle. Geniş bir alan gerektiği için tek başına bir görünümde kullanmak en rahatıdır.

```yaml
type: custom:picture-frame-card
frame_url: http://192.168.1.41:8080
mode: auto            # auto | direct | ha
# device: <çerçeve cihazı>
# entities:
#   cpu: sensor.cerceve_cpu_kullanimi
# shell_prefix: picture_frame_
# media_folder: picture_frame
```

| Seçenek | Açıklama |
|---|---|
| `frame_url` | Çerçevenin ev ağındaki adresi (doğrudan bağlantı için) |
| `mode` | `auto` (varsayılan), `direct` (yalnızca ev ağı), `ha` (HA `shell_command` üzerinden, uzaktan) |
| `device` | Çerçeve cihazı; Sistem sekmesindeki varlıklar yalnızca bu cihazdan aranır |
| `entities` | Sistem varlıklarını tek tek eşleştirme (`cpu`, `ram`, `psram`, `sdfree`, `sdtot`, `period`, `bright`, `restart`, `screen`, `defscr`, `delcur`, `batt`, `battv`, `temp`) |
| `shell_prefix` | `shell_command` adlarının ön eki (varsayılan `picture_frame_`) |
| `media_folder` | HA medya klasörü adı (varsayılan `picture_frame`) |

**Bağlantı modları:**
- `auto`: HA'ya https ile bağlanılıyorsa (genelde dışarıdan) ya da çerçeveye ulaşılamıyorsa HA üzerinden çalışır. Evde http ile açılıp çerçeve erişilebiliyorsa doğrudan bağlanır. Böylece evde ve dışarıda aynı kart kullanılır.
- `direct`: doğrudan çerçeveye; yalnızca ev ağında çalışır. HA https ise tarayıcı bu bağlantıyı engeller.
- `ha`: HA'daki `shell_command` tanımları üzerinden; ev dışında da çalışır.
- Kartın altındaki "Çerçeve bağlantısı" kutusundan adres ve mod o tarayıcıya özel değiştirilebilir.

**Gereksinimler:** HA tarafında `picture_frame_api_photos`, `picture_frame_api_photo`, `picture_frame_api_config_get`, `picture_frame_api_config_set`, `picture_frame_api_delete`, `picture_frame_api_order_set`, `picture_frame_esp_yukle`, `picture_frame_esp_yukle_ad` adlı `shell_command` tanımları (ön eki `shell_prefix` ile değiştirebilirsin) ve `/media/picture_frame` klasörü olmalı. Bunlar eski sayfayla aynıdır; kart yalnızca adlarını ayarlanabilir yapar.

**Sistem sekmesi uyarısı:** Varlıklar varsayılan olarak "<cihaz adı> CPU Kullanımı" gibi görünen adlarla bulunur. İki cihazda aynı adlı varlık varsa yanlış cihazdan değer gelebilir; bu durumda `device` seç ya da `entities` ile eşleştir.

---

## Akıllı Priz Kartı (`custom:power-strip-card`)

4 prizli ve USB'li (tek anahtarlı) Tuya/Wi-Fi akıllı uzatmanın çizimi. Her prizin anahtarı ve prize takılı cihazın çizimi ayrı seçilir; anahtar açıkken prizin altındaki düğmenin ışığı mavi yanar.

Kurulum: `power-strip-card.js` dosyasını `/config/www/community/power-strip-card/` içine koy, Kaynaklar'a `/local/community/power-strip-card/power-strip-card.js` (JavaScript Module) olarak ekle. Normal kart ya da browser_mod popup olarak kullanılabilir; örnek: `power-strip-kart.yaml`.

| Seçenek | Açıklama |
|---|---|
| `sockets` | Soldan sağa 4 priz. Her biri: `entity` (switch/light/input_boolean), `object` (takılı cihaz çizimi), `label` (etiket). |
| `usb` | USB grubu: `entity`, `object`, `label`. USB portları tek anahtarla çalışır. |
| `power` | Toplam güç sensörü (W ya da kW). Verilirse "Toplam Güç" kutusu görünür; dokununca HA'nın geçmiş penceresi açılır. |
| `energy` | İsteğe bağlı günlük kWh sensörü. Boşsa bugünkü değer güç geçmişinden hesaplanır (yaklaşık, 5 dakikada bir yenilenir). |
| `master_entity` | İsteğe bağlı ana düğme entity'si. Boşsa ana düğme seçili tüm anahtarları toplu açar/kapatır (herhangi biri açıksa kapatır). |
| `mirror` | `true` (varsayılan): ana düğme solda, USB sağda. `false`: USB solda, ana düğme sağda. Düğmeler her iki durumda altta kalır. |
| `title`, `brand` | Başlık ve şerit üzerindeki küçük yazı (ikisi de isteğe bağlı). |

Dokunma: prize/düğmeye dokunmak anahtarı doğrudan açar/kapatır; prizin üstündeki cihaz çizimine dokunmak HA'nın kendi more-info penceresini açar. Kullanılamayan (unavailable) priz soluk görünür ve dokunulamaz.

`object` değerleri: `none`, `monitor`, `desk`, `gan`, `gan_laptop`, `usb_adapter`, `usb_adapter_lamp`, `phone_charger`, `phone`, `usb_lamp`, `lamp`, `laptop`, `tv`, `router`, `printer`, `speaker`, `fan`, `heater`, `kettle`, `coffee`, `nas`, `raspberry`, `generic`. Adaptör tipleri prize takılı, diğerleri kabloyla çizilir; açıkken ekranlar ışır, lamba yanar, vantilatör döner.

> Tuya uygulamasındaki "toptan güç kes" düğmesi HA'da entity olarak çıkmıyorsa `master_entity` boş bırakılır; kart seçili anahtarları toplu kapatarak aynı işi görür.

---

## Bulaşık Makinesi Kartı (`custom:dishwasher-card`)

Home Connect (Bosch/Siemens) bulaşık makinesi için telefon dostu tek tasarım: koyu panelde durum, kalan süre ve kapak/Wi-Fi/uzaktan bilgileri; altında program düğmeleri, ek işlevler ve güç/başlat düğmeleri.

Kurulum: `dishwasher-card.js` dosyasını `/config/www/community/dishwasher-card/` içine koy, Kaynaklar'a `/local/community/dishwasher-card/dishwasher-card.js` (JavaScript Module) olarak ekle. Örnek: `dishwasher-kart.yaml`.

| Seçenek | Açıklama |
|---|---|
| `device` | Makinenin HA cihazı. Verilirse entity'ler adlarından otomatik bulunur. |
| `entities` | Entity'leri tek tek belirler (cihazdan önceliklidir): `power`, `select`, `operation`, `door`, `remaining`, `progress`, `start` (script ya da button), `stop`, `child_lock`, `hygiene`, `half_load`, `connectivity`, `remote_control`, `remote_start`. |
| `programs` | Program düğmeleri: `{option, label}` listesi ya da `all`. Boşsa `select`'in seçeneklerinden adına göre tahmin edilir. |
| `extras` | Ek işlev düğmeleri: `hygiene`, `half_load`, `child_lock`, `machine_care`. Varsayılan: ilk üçü. |
| `title` | İsteğe bağlı başlık. |

Davranış: seçili programın düğmesi koyulaşır ve kırmızı ışığı yanar. Makine kapalıyken program ve işlev düğmeleri pasiftir. Sol yuvarlak düğme gücü açıp kapatır; büyük düğme başlatır, çalışırken durdur olur (kapak açıkken başlatılamaz). Panelin üstündeki kapak, Wi-Fi, uzaktan kontrol ve uzaktan başlatma simgelerine dokununca ilgili entity'nin ayrıntısı açılır; kalan süreye dokununca durum entity'sinin ayrıntısı açılır. Kalan süre; dakika/saniye sayısı, "0:40" metni ya da zaman damgası olabilir.

---

## Sıcaklık ve Nem Kartı (`custom:temp-humidity-card`)

Bir odanın sıcaklığı ve nemi tek kartta. Sıcaklığa ya da neme dokunmak HA'nın kendi more-info penceresini açar. Normal kart ya da picture-elements üzerindeki bir simgeye bağlı popup olarak kullanılabilir (örnek: `temp-humidity-kart.yaml`).

Kurulum: `temp-humidity-card.js` dosyasını `/config/www/community/temp-humidity-card/` içine koy, Kaynaklar'a `/local/community/temp-humidity-card/temp-humidity-card.js` (JavaScript Module) olarak ekle.

| Seçenek | Açıklama |
|---|---|
| `temperature`, `humidity` | Sıcaklık ve nem sensörleri (biri olmasa da çalışır; nem yoksa nem bölümü gizlenir). |
| `device` | Sensörlerin cihazı. Verilirse sıcaklık/nem sensörleri `device_class`'a göre otomatik bulunur. |
| `name`, `icon` | Odanın adı ve simgesi. |
| `layout` | `card` (varsayılan: büyük değer + nem çubuğu) ya da `compact` (tek satır). |
| `comfort` | Konfor sınırları: `humidity: [40, 60]`, `temperature: [20, 26]`. Dışına çıkınca etiket "Kuru / Nemli / Soğuk / Sıcak" olur, değerler ve çubuk renklenir. |

---

## Güç İstasyonu Kartı (`custom:power-station-card`)

EcoFlow Delta tipi taşınabilir güç istasyonu için kompakt, açık temalı kart: başlıkta cihaz çizimi (ekranındaki çubuk pil seviyesini gösterir), hücre sıcaklığı ve kapatma düğmesi; ortada pil halkası ile giriş / çıkış gücü; altında dolmasına / boşalmasına süre kutuları; en altta AC (priz), USB ve DC 12V düğmeleri. Örnek: `power-station-kart.yaml`. Picture-elements için küçük etiket örnekleri: `power-station-picture-kart.yaml`.

Kurulum: `power-station-card.js` dosyasını `/config/www/community/power-station-card/` içine koy, Kaynaklar'a `/local/community/power-station-card/power-station-card.js` (JavaScript Module) olarak ekle.

| Seçenek | Açıklama |
|---|---|
| `device` | Cihaz. Verilirse entity'ler adlarından otomatik bulunur. |
| `entities` | `battery`, `input_power`, `output_power`, `charge_time`, `discharge_time`, `temperature` (sensör); `ac`, `usb`, `dc` (anahtar); `power_off` (kapatma düğmesi, `button`). Cihazdan önceliklidir. |
| `confirm_power_off` | `false` yapılırsa GÜÇ düğmesi onay sormadan kapatır (varsayılan: onay sorar). |
| `title` | İsteğe bağlı başlık. |

Davranış: `power_off` verilmişse başlıktaki güç düğmesine dokununca kartın üstünde "Cihaz kapatılsın mı?" onay penceresi açılır (Vazgeç / Kapat); onaylanırsa cihaz tamamen kapanır. `confirm_style` ile değiştirilebilir: `overlay` (varsayılan, kartın içinde ortada), `native` (Home Assistant'ın kendi onay penceresi), `popup` (browser_mod popup'ı), `inline` (kartın içinde satır). `native` ve `popup` mümkün değilse `overlay`'e düşer. Cihaz uzaktan açılamadığı için onay sorulur; `power_off` verilmezse düğme görünmez. AC, USB ve DC 12V düğmeleri anahtarı açıp kapatır; açıkken mavi olur. Giriş, çıkış, yüzde, sıcaklık ve süre kutularına dokununca more-info açılır. Halkanın altında şarj olurken "dolmasına", boşalırken "kalan" süre yazar; alttaki iki süre kutusu (dolmasına / boşalmasına) her zaman görünür, halkadakiyle aynı olan yeşil vurgulanır. Pil yüzdesi %50 altında turuncu, %20 altında kırmızı olur. Cihaz kapalı ya da ulaşılamıyorsa kart soluklaşır ve uyarı çıkar. Süre sensörleri saat cinsinden varsayılır (birim `min` ya da `s` ise ona göre okunur).

---

## Güvenlik ve Paylaşım Notları

- Kart ve HTML dosyaları tarayıcıda çalışan arayüz kodudur; içlerinde token, parola ya da API anahtarı yoktur ve HA'ya kendi başlarına erişim vermezler. Yalnızca açık HA oturumunun içinden çalışırlar.
- `/config/www/` altındaki dosyalar kimlik doğrulaması olmadan sunulur. Bu klasöre gizli bilgi koyma.
- Repoya ESPHome dosyalarını eklersen `secrets.yaml`'ı (Wi-Fi parolası, API anahtarı, OTA parolası) hiçbir zaman ekleme.
- Paylaşmadan önce: `grep -RniE "eyJ|token|password|secret|api[_-]?key|192\.168" .` ile tarama yap; geçmişte token commit edildiyse silmek yetmez, HA'dan iptal edip yenisini üret.
- Örneklerdeki entity adları (`mehmet_oda_desk_height_adjuster_...`, `switch.rpi_priz` vb.) ve çerçeve adresi (`192.168.1.41`) kendi cihazlarına aittir; paylaşırken genel adlarla değiştirebilirsin.
- `picture-frame-card` fotoğraf silme, çerçeve ayarını değiştirme ve yeniden başlatma gibi işlemler yapar; yalnızca yetkili HA kullanıcılarının göreceği bir görünümde kullan.

---

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `masa-kontrol-card.js` | Bağımsız özel kart (button-card gerektirmez) ve kart editörü |
| `masa.html` | Eski HTML (iframe) yöntemi |
| `ups-card.js` | UPS kartı ve editörü |
| `ups-kart.yaml` | UPS kartı örneği (normal kart ve popup) |
| `picture-frame-card.js` | Fotoğraf çerçevesi kartı ve editörü |
| `picture-frame-kart.yaml` | Fotoğraf çerçevesi kartı örneği |
| `power-strip-card.js` | Akıllı priz kartı ve editörü |
| `power-strip-kart.yaml` | Akıllı priz kartı örneği |
| `dishwasher-card.js` | Bulaşık makinesi paneli kartı ve editörü |
| `dishwasher-kart.yaml` | Bulaşık makinesi kartı örneği |
| `temp-humidity-card.js` | Sıcaklık ve nem kartı ve editörü |
| `temp-humidity-kart.yaml` | Sıcaklık ve nem kartı örneği (kart + plan popup) |
| `power-station-card.js` | Güç istasyonu kartı ve editörü |
| `power-station-kart.yaml` | Güç istasyonu kartı örneği |
| `power-station-picture-kart.yaml` | Güç istasyonu için picture-elements küçük etiketleri (A cihaz, B hap, C mini kart; kapalı durumu dahil) |
| `ups.html`, `picture_frame.html` | Eski HTML sayfaları (kartlarla değiştirildi) |
