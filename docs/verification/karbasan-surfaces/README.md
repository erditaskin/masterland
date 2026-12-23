# Masterland sayfa zeminleri

23 Aralık 2026 · Yerel Release · iPhone 16 Pro simülatörü · iOS 18.6

[Ödül kartları](Odul-kartlari.jpg) · [Panayır](Panayir.jpg) · [Önce ve sonra](Karsilastirma.jpg) · [Oyun ve profil sayfaları](Sayfalar.jpg) · [Diğer ekranlar](Diger.jpg) · [On şehir](Sehirler.jpg)

## Görsel kapsam

Ödül kartlarında enerji altın, elmas gül rengi çerçeveyle ayrılıyor. Her iki kartta da simge, miktar ve isim var. Sandığın kaidesiyle kartların arasına boşluk bırakıldı. Ödüllerin sayaçlara uçuşu, havai fişekler ve sayaç tepkileri korundu.

Sayfa içlerinde lacivert zemin, normal kartlarda mavi, seçim ve hazır durumlarında yeşim rengi kullanılıyor. Silme uyarısı ve hata metinleri mercan rengiyle ayrılıyor. Üretim rehberi, siparişler, koleksiyon, şehir istatistikleri, başarılar, market, enerji, ayarlar, bilet geçmişi, sıralama ve profil aynı yazı renklerini kullanıyor. Oyuncu profilinde alt düğmeye daha fazla yer ayrıldı. Yükleme ekranının eski parşömen dokusu paket bağımlılığından çıkarıldı. Metro'nun paketlediği görsel sayısı 654'ten 653'e düştü.

Tahtadaki açık renkli sipariş biletleri, ürün hücreleri ve üretici enerji etiketleri önceki tasarımın onaylı parçaları olduğundan korundu. Oturum açma sağlayıcılarının kendi renkleri korundu. Ücret, ödül, oyun kaydı ve sunucu kodu değişmedi.

## Görsel denetim

Karşılaştırma görselinin üst satırı önceki [sayfa kayıtlarından](../karbasan-pages/README.md), alt satırı güncel uygulamadan alındı. Tüm paneller sabit ekran görüntülerinden oluşuyor. Sıralama ve profil örneklerinde yerel test verisi kullanıldı.

Gözle kontrole ek olarak eski açık zeminlere yakın renklerde yatay bantlar tarandı. Aynı ekranlar 402 × 874 boyutuna indirilip ortadaki 342 × 543 alan incelendi. En az 85 ardışık sıcak açık piksel içeren satırlar sayıldı. Açık tonlara sahip çerçeve ve simgeler de bu sayıya girebilir. Tarama görsel incelemeye yardımcı olur.

| Ekran | Önceki satır sayısı | Yeni satır sayısı |
| --- | ---: | ---: |
| Profil düzenleme | 155 | 0 |
| Sıralama | 479 | 0 |
| Koleksiyon | 296 | 0 |
| Başarılar | 277 | 0 |
| Hesap | 260 | 0 |
| Ayarlar | 414 | 0 |
| Biletlerim | 501 | 1 |

## Doğrulama

TypeScript ve 312 otomatik test geçti. Değişen dosyalarda ESLint yalnızca App.tsx içindeki tahta rehberinin önceki iki bulgusunu bildirdi. Değişiklikten önceki kaynakta da render sırasında Date.now() çağrısı ve gereksiz language bağımlılığı doğrulandı.

Release simülatöründe ana ödül ve sürpriz kutu, bilet ekranı, yükleme, profil düzenleme, avatar seçimi, sıralama sayfaları, market, üretici, eşya, bulut kaydı seçimi ve hesap silme uyarısı kontrol edildi. Geçici test verileriyle çalışıldı. Gerçek hesap silme, canlı satın alma veya sunucuya bağlı eşitleme yapılmadı. Satın alma geçmişi, ödeme bekleme katmanı ve kayıt hatası gibi durumlar kaynak düzeyinde kontrol edildi. Fiziksel telefonda doğrulama yapılmadı.

Tahta ve şehir bilgisi her oynanabilir şehirde açıldı. Panoramalarda Karbasan, Yeşildere, Saklıkoy, Şekerpınar, Maviköy, Demirocak, İpekyolu, Yelepınar, Yıldızkapı ve Yeraltı sırasıyla gösteriliyor.

İngilizce menüden siparişler, koleksiyon, şehir, başarılar, şehirler, Panayır ve market açılıp kapatıldı. Ana ve sürpriz ödülü atlama testinden sonra Çam, Kurdele, Buz ve Çan kutuları normal hızda açıldı. Bilet, enerji ve elmas her adımda doğrulandı. Son bakiye 205 bilet, 263 enerji ve 46 elmastı. [Ek kutular ve İngilizce menü](Kontroller.jpg) görüntülerde yer alıyor.

Ortak kartların açık gradyan ucunda metin kontrastı ayrıca hesaplandı. Ana metin normal kartta 8,66, seçili kartta 6,31 ve uyarı kartında 9,47 kontrast oranına sahip. Bu kontrol, cihazda erişilebilirlik denetiminin tümünü kapsamaz.
