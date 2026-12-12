# İstanbul Toplu Yemek — Talep & Teklif Önizlemesi

Mevcut `istanbultopluyemek.com` görünümünü koruyan, mobil uyumlu talep → onaylı firma → ücretli teklif → müşteri karşılaştırma akışı prototipi.

## Önizleme

Statik sunucu:

```bash
python3 -m http.server 12001 --bind 0.0.0.0
```

- Site: `/index.html`
- Platform: `/app.html#/`
- Kurulum (PWA): tarayıcı menüsünden "Ana ekrana ekle"; çevrimdışıyken son açılan sayfalar çalışır.

## Demo hesapları

| Rol | E-posta | Şifre |
| --- | --- | --- |
| Yönetici | `admin@istanbultopluyemek.com` | `demo1234` |
| Firma | `firma@demo.com` | `demo1234` |
| Diğer firmalar | `firma2@demo.com` … `firma10@demo.com` | `demo1234` |

Demo verisi tarayıcı `localStorage` alanında tutulur. Yönetim → **Demo sıfırla** ile başlangıç verisine dönülür.

## Akış

1. **Talep** (`#/talep`): ilçe, kişi sayısı, hizmet günleri, menü ve iletişim bilgileri. Ücretsiz.
2. **Takip** (`#/takip`): talep numarası + telefon ile erişim. Teklifler firma koduyla görünür.
3. **Firma başvurusu** (`#/firma/basvuru`): belge yükleme, ilçe/menü kapsamı.
4. **Yönetici onayı** (`#/admin/firmalar`): belge ve firma onayı olmadan teklif verilemez.
5. **Teklif** (`#/firma/talep/:id`): onaylı firma, kendi ilçesindeki açık talebe teklif hazırlar.
6. **Ödeme** (`#/odeme/:id`): 299 TL teklif ücreti (demo). Ödeme başarılı olmadan teklif müşteriye iletilmez.
7. **Karşılaştırma** (`#/takip/:token`): en fazla 3 teklif; firma kimliği seçim yapılana kadar gizli.
8. **Eşleşme**: müşteri onayıyla firma kimliği ve iletişim bilgileri açılır.
9. **Yönetim** (`#/admin`): talepler, firmalar, belgeler, ödemeler, iadeler, ilçe banner/sponsor, raporlar, ayarlar.

## Teknik yapı

- Statik HTML/CSS/JS; derleme adımı yok.
- `index.html` + `mirror.css`: mevcut sitenin masaüstü/mobil görünümü.
- `app.html` + `assets/js/*`: hash tabanlı SPA.
- `assets/css/app.css`: platform arayüzü ve responsive düzeltmeler.
- `manifest.webmanifest` + `sw.js`: PWA, ana ekrana ekleme, çevrimdışı önbellek.
- Ödeme ve e-posta demo simülasyonudur; gerçek tahsilat için iyzico/PayTR sunucu tarafı entegrasyonu gerekir.

## Üretim notları

Bu önizleme gerçek müşteri verisi, gerçek ödeme veya e-posta göndermez. Canlıya alırken:

- Sunucu tarafı API + veritabanı (PostgreSQL) ve dosya depolama (S3 uyumlu).
- Kimlik doğrulama, rol/yetki kontrolü, KVKK saklama ve silme prosedürleri.
- iyzico/PayTR ödeme ve iade webhook'ları; ödeme başarılı olmadan teklif yayınlamama.
- Yönetici işlem günlüğü, yedekleme, e-posta/WhatsApp bildirimleri.
- Alan adı, SSL, günlük yedek ve izleme.
