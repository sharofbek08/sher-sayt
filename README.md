# Satrlarim

Vue 3 va Vite asosida yaratilgan shaxsiy yozuvlar kutubxonasi.

## Loyihaning tuzilishi

```text
docs/                  Qo‘llanmalar
public/                Build vaqtida o‘zgarmasdan ko‘chiriladigan fayllar
  assets/              Logotip va ikonka
  firebase-config.js   Brauzer uchun Firebase sozlamalari
src/                   Vue ilova manbalari
  components/          Qayta ishlatiladigan Vue komponentlar
  services/            Saqlash, qidirish va Firebase logikasi
  App.vue              Asosiy sahifa
  main.js              Vue ilovani ishga tushirish
  styles.css           Ilova stillari
database.rules.json    Firebase Realtime Database qoidalari
firebase.json          Firebase CLI sozlamalari
index.html             Vite kirish sahifasi
```

## Ishga tushirish

```bash
npm install
npm run dev
```

Production build yaratish va lokal ko‘rish:

```bash
npm run build
npm run preview
```

Firebase sozlash bo‘yicha yo‘riqnoma [`docs/FIREBASE_SETUP.md`](docs/FIREBASE_SETUP.md) faylida.
