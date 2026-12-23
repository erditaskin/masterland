# Masterland · 1.0.12 (37) güncelleme kontrolü

23 Aralık 2026 · iPhone 16 Pro simülatörü, iOS 18.6

## Kayıt sürekliliği

Önceki sürümün kaynakları `c2176cc` commit'inden alındı. Aynı iOS Release simülatör kabuğunda önce eski, ardından yeni Hermes paketi kuruldu. Uygulama kimliği test boyunca aynı kaldı. Simülatördeki diğer oyun kayıtları kullanılmadı. Eski motorun ürettiği sentetik kayıt, eski uygulamanın gerçek AsyncStorage yazma yolundan geçirildi. Test kopyası, ticari imzalı bir App Store arşivi değildir.

[Önceki ekran](previous.png) ve [güncel ekran](updated.png) aynı Mavikoy tahtasını gösteriyor. [Ölçümde](upgrade.json) ilk yükleme ve uygulama kapatılıp tekrar açıldıktan sonra kaydın tamamı önceki sürümle bayt düzeyinde eşleşti. Her şehirde boş hücreler dahil 63 kayıt alanının sırası korundu. 48 oynanabilir hücre içinde her ürünün kimliği ve konumu aynı kaldı. 10 şehirde 395 farklı ürün sınandı. Test penceresinde enerji sayacı yeni bir dolum eşiği geçmedi. Gerçek bir oturumda geçen süreye göre dolum, tamamlanan beklemeler ve süresi dolan görevler normal biçimde işlenir.

Yerel ErdAPI kayıt şeması ve mobil bulut kayıt okuyucusuyla 10 şehirde üçer geçiş sınandı. Normal, bekleyen sandık ödüllü ve simülatörde yazılmış kayıtlar dahil 30 denemede ürünler, aktif siparişler, bakiyeler ve Panayır durumu aynı kaldı. Canlı servise bağlanılmadı. Bulut denemelerinde ağ ve kimlik sağlayıcıları yerel test verisiyle temsil edildi.

## Hata düzeltmeleri ve testler

- Cihazda anahtar kaybolduğunda aynı hesaba bağlı son gönderilmemiş kayıt kuyruktan okunuyor. Kuyrukta kayıt kalmadıysa ilk yazımdan önce sunucu kaydıyla yeniden karşılaştırma yapılıyor. Eski bir hesap bağlantısı tek başına yeni oyun yazma izni vermiyor.
- Boş veya bozuk metin üzerinden yeni kayıt oluşturulmuyor. Yükleme sonrası veri tekrar doğrulanıyor. Mevcut hesap seçimi, cihaz yedeği ve sunucunun açık ilerleme sıfırlama kuralları korunuyor.
- [Yedi kalıcı geçiş testi](../../../mobile/tests/release-upgrade.test.ts) aynı şehirde devam, soğuk açılış, teslimin yinelenmemesi, çevrimdışı hamle, buluttan dönüş, yarıda kesilen geri yükleme, kayıp ve okunamayan kayıtları kapsıyor. [336 Node testi](checks.txt), TypeScript, ESLint ve Git boşluk denetimi geçti.

## Avatarlar ve görüntü kalitesi

ImageGen ile dokuz karakter yeniden çizildi. [Profil düzenleyici](profiles.png), [Hesap](account.png), [Sıralama](ranking.png) ve [Karbasan](game.png) ekranları incelendi. 0–8 aralığındaki [dokuz eski seçim](avatar-ids.json) yerel profil ve örnek sıralama yanıtlarında aynı karaktere bağlandı. Avatarların kimlik sırası ve hesap API’si korunuyor.

Oyun içi avatarlar 192 × 192 WebP'den 512 × 512 PNG'ye geçti. En büyük test görünümü 252 fiziksel piksel. Yeni avatarlar pakette 4,11 MB ek yer kullanıyor. [Paket karşılaştırmasında](images.json) diğer 493 dosyanın tamamı temizlik öncesindeki simülatör kopyasıyla bayt düzeyinde aynı çıktı. Bu karşılaştırmanın başlangıcı, önceki incelemedeki yalın Metro çıktısından ek dosyalar içeren kurulu QA kopyasıdır. Karşılaştırma görsel kaliteyi korumak üzere dosyaların yeniden kodlanmadığını gösterir. [Karbasan](karbasan-native.png) ve [Mavikoy](mavikoy-native.png) kesitleri yeniden ölçeklenmeden alındı.
