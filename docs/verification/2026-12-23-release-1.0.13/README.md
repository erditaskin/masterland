# Masterland 1.0.13 (64)

Uygulama kimliği `com.erditaskin.masterland`. App Store Connect kaydı [Masterland](https://appstoreconnect.apple.com/apps/6835346739/distribution). Önceki mağaza sürümü 1.0.12 (37). Telefonda onaylanan 63 numaralı şehir turu ayrı bir uygulamadır.

## Arşiv ve kaynak doğrulaması

Üretim arşivi, `7eea435b0654df75eeef84ce04cd02b9b5b65ec1` commit'inin `e3d7493346ebfafe05d2e87b9750b45395ce9515` ağacından çıkarılan temiz kopyada derlendi. Uzak `main` aynı commit'i gösterdi. Depoda izlenen 1.609 dosyanın tamamı derleme kopyasıyla karşılaştırıldı. Fark bulunmadı.

1. `npm ci` ile kilit dosyasındaki bağımlılıklar kuruldu. [Üretim ayarları](../../../mobile/scripts/store-release-env.sh) hem Expo ön üretiminde hem Xcode arşivinde etkinleştirildi. Google ve AdMob'un uygulamaya ait herkese açık istemci kimlikleri yerel yapılandırmadan alındı. CocoaPods çözümlemesi mevcut kilit dosyasıyla aynı kaldı.
2. 337 test geçti. Bunların 65'i ayrıca üretim ortamında tekrarlandı. TypeScript ve ESLint kontrolleri geçti. [Kayıt yükseltme raporu](../upgrade-20261223/README.md) önceki sürümden geçişi kapsar.
3. İmzalı arşivdeki iOS ve Expo sürümleri 1.0.13 (64). Yerel test modu, şehir turu, test kredileri, enerji denemesi ve yerel sıralama kapalı. Gerçek dağıtımda kayıt anahtarı `@masterland/save/v3`. Apple Sandbox, ayrı kayıt alanı ve test API'si kullanır.
4. Canlı ve Sandbox ortamlarının `/v1/app-config` ve `/v1/bootstrap` istekleri 200 döndü. Mağaza ve ödüllü reklam ayarları sunucuda açık. Apple Sandbox oturumlarında canlı reklamlar uygulama tarafından kapatılır. Gerçek satın alma yapılmadı.
5. Arşivdeki Metro çıktısından aynı Hermes komutuyla üretilen kod paketle bayt düzeyinde eşleşti. Hermes SHA-256 değeri `1b44b692a695d61eed4af6a4f0eb88886c881c2cbd0b3c3d775d2721d57758b6`. Paketlenen 502 dosyanın toplamı 96.025.891 bayt. Her dosya derleme kaynağıyla aynı.

## App Store Connect

Xcode, 23 Aralık 2026 saat 22.03'te yüklemeyi tamamladı. Uygulamanın kendi dSYM dosyası arşivde bulunuyor. React, ReactNativeDependencies ve hermesvm için önceden derlenmiş bağımlılıklarda dSYM bulunmadığından Xcode sembol yükleme uyarısı verdi. Bu çerçevelerdeki çökmelerin bazı satırları simgeleştirilemeyebilir.

Türkçe ve İngilizce yenilik metinleri ile Apple inceleme notları güncellendi. Önceki mağaza açıklamaları ve medya setleri korundu. Otomatik yayın ve tüm kullanıcılara aynı anda dağıtım seçildi.

## İnceleme gönderimi

23 Aralık 2026'da tek öğe olarak iOS 1.0.13 (64) Apple incelemesine gönderildi. App Store Connect, `1 Item Submitted` onayını ve `1.0.13 Waiting for Review` durumunu gösterdi. Gönderimden sonra 64 numaralı derleme, otomatik yayın ve herkese doğrudan dağıtım seçimleri tekrar görüldü. Bu, Apple'ın inceleme için teslim aldığı anlamına gelir. Mağaza onayı ve yayın ayrı aşamalardır.
