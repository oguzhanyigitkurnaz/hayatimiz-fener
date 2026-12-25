# Hayatımız Fener

Fenerbahçe futbol, erkek basketbol, kadın basketbol ve kadın voleybol branşlarını tek platformda birleştirmeyi amaçlayan başlangıç projesi.

## Windows'ta çalıştırma

1. Node.js'in LTS sürümünü https://nodejs.org adresinden indirip kur.
2. Bu klasörü bilgisayarında bir yere çıkar.
3. Klasörün içinde boş bir yere Shift + sağ tık yapıp "Terminalde Aç" seçeneğini seç.
4. Terminale şu komutu yaz:

   npm install

5. Kurulum bitince şu komutu yaz:

   npm run dev

6. Tarayıcıda http://localhost:3000 adresini aç.

## Önemli

Bu ilk sürüm tasarım ve arayüz iskeletidir. Fikstürde görünen takımlar ve tarihler örnektir; gerçek Fenerbahçe maçları değildir. Henüz canlı veri API'si, veritabanı, kullanıcı girişi veya yönetici paneli bağlanmamıştır. Sonraki aşamalarda bunlar güvenli şekilde eklenecektir.

## Sonraki geliştirme adımları

- Gerçek spor veri sağlayıcılarının araştırılması ve entegrasyonu
- PostgreSQL veritabanı
- Yönetici girişi ve yetkilendirme
- Manuel düzeltmelerin otomatik veri güncellemelerine karşı korunması
- Aylık, sezonluk ve yıllık istatistikler
