# Masa Kontrol Entegrasyonu ve Kart Seçenekleri

Home Assistant üzerinde çalışma masası yüksekliğini kontrol etmek için izlenebilecek **3 farklı yöntem** bulunmaktadır:

## Geliştirme Süreci ve Seçenekler

1. **HTML (iframe) Yöntemi:** 
   İlk aşamada arayüz HTML olarak tasarlandı. Ancak bu yöntemde `entity` (varlık) isimlerinin doğrudan HTML dosyası içerisine sabit (hardcoded) olarak yazılması gerekiyor. Bu durum, ileride entity isimleri değiştiğinde arayüzün sessizce bozulmasına (hatanın fark edilmemesine) yol açabileceği için tercih edilmedi.
2. **Custom Button Card Yöntemi:** 
   İkinci alternatif olarak Claude yardımıyla tamamen `custom:button-card` tabanlı bir yapı oluşturuldu.
3. **Özel JS Kartı (`custom:masa-kontrol-card` - Önerilen):** 
   Son aşamada özel bir JavaScript kartı geliştirildi. Şu anda aktif olarak bu yöntem kullanılmaktadır. Hem HTML tasarımına çok yakın bir görsellik sunmakta hem de cihaz/varlık yönetimini çok daha sağlıklı hale getirmektedir.

---

## Kullanım Örnekleri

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
        device: a134ad63c5ed529fdbc0110e3f280c1b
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
