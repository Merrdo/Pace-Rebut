# Gökada

Klasör yapısı (index.html'in yanında aynen dursun):

- `gokada/cekirdek.js`: ilerleme, ödül eşikleri (`ESIK`), olay listesi (`OLAY`), gün/gece. Doğrudan düzenlenebilir.
- `gokada/sahne.js`: three.js ile birlikte paketlenmiş sahne (elle düzenleme).
- `kaynak/sahne.js`, `kaynak/esyalar.js`: sahnenin okunur kaynağı.

Sahneyi değiştirdikten sonra yeniden paketlemek için (`kaynak` klasöründe):

    npm i three esbuild
    npx esbuild sahne.js --bundle --minify --format=iife --target=es2019 --legal-comments=inline --outfile=../gokada/sahne.js

`sw.js` dosyaları tek tek önbelleğe alıyorsa listeye `gokada/cekirdek.js` ve `gokada/sahne.js` eklenmeli.

İlerleme `localStorage` içinde `dd-gokada` anahtarında tutulur. Sıfırlamak için konsolda `Gokada.sifirla()`.

İleride yapılacak "açılanlar" sayfası için: `Gokada.OLAY` (ad, metin) ve `Gokada.durum().acik` (hangi olay, ne zaman, gece mi).
