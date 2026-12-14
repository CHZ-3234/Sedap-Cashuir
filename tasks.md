# Sedap Cashier — vazifalar (Abbos)

Server: `../sedap-server` (`npm start` → `http://localhost:3001`). Panel: `npm run dev`.

**Qoida:** vazifa to'liq bajarilgach, uni shu fayldan olib tashlab `done.md` ga ko'chirasan
(sana va qisqa izoh bilan: nima qilding, qaysi fayllar o'zgardi). `tasks.md` da faqat qilinmagan ishlar qoladi.

---

## 1. Dizayn ranglari — 2 ta rang tanlash

Hozir `src/index.css` dagi `sedap` temasida juda ko'p rang ishlatilgan (primary, secondary, accent...).

- [ ] O'zingga yoqqan **2 ta asosiy rang** tanla: bitta asosiy (primary) va bitta ikkinchi (accent).
- [ ] Butun dizaynda **ko'pi bilan 3 ta rang** bo'lsin: tanlagan 2 ta rang + bitta neytral (fon/matn uchun oq–kulrang–qora oralig'i).
- [ ] `src/index.css` dagi temani yangila: `--color-primary`, `--color-accent`, `--color-base-*`.
  `--color-secondary` ham shu 2 rangdan biriga teng bo'lsin, yangi rang qo'shilmasin.
- [ ] Komponentlarda qo'lda yozilgan boshqa ranglarni (`text-warning`, `bg-info/10`, `#hex` va h.k.) top va tema ranglariga almashtir.
  Istisno: holat belgilari (muvaffaqiyat/xato) uchun `success` va `error` qolishi mumkin.
- [ ] Login, Savdo, Buyurtmalar, Tarix, Profil sahifalari bir xil ranglarda ko'rinsin.

**Tekshirish:** sahifalarni ochib skrinshot ol — 2 ta asosiy rang + neytraldan boshqa rang ko'rinmasin.

---

## 2. Mahsulot rasmlari — emoji emas, haqiqiy rasm

Hozir mahsulot kartasida rasm o'rnida emoji turibdi (🍛, 🍔...). Bu kerak emas.

- [ ] Har bir mahsulot uchun haqiqiy taom rasmi top (o'zing suratga ol yoki bepul rasm saytidan: Unsplash, Pexels).
- [ ] Rasmlarni `public/products/` papkasiga qo'y (`osh.jpg`, `lagmon.jpg` ...), hajmi kichik bo'lsin (≈ 600×600, 100 KB gacha).
- [ ] `../sedap-server/db.json` dagi `products` ga `image` maydoni qo'sh: `"image": "/products/osh.jpg"`. `emoji` maydonini olib tashla.
- [ ] Mahsulotlarni `src/data/products.js` dan emas, serverdan ol: `GET /products` va `GET /categories`
  (yangi `productsSlice` yoki `PosPage` ichida). Keyin `src/data/products.js` ni o'chir.
- [ ] Rasm ko'rinadigan hamma joyni yangila:
  - `ProductCard.jsx` — katta rasm (`object-cover`, burchaklari yumaloq);
  - `CartPanel.jsx` — savatda kichik rasm;
  - `OrdersPage.jsx`, `PosPage.jsx` — emoji o'rniga rasm.
- [ ] Buyurtma yuborilganda `items` ichida `emoji` emas, `productId` va `image` ketsin.
- [ ] Rasm yuklanmasa — bo'sh kulrang joy yoki bitta umumiy rasm chiqsin (sinib qolmasin).
- [ ] **Chegirma** (Owner panelida qo'yiladi): mahsulotda `discount` (foiz) va `discountUntil` (sana, shu kun ham kiradi) bor.
  - Chegirma amal qilsa (`discount > 0` va `discountUntil` bugundan oldin emas) kartada eski narx chizilgan,
    yangi narx (`price * (100 - discount) / 100`) va "-20%" belgisi chiqsin;
  - savat va buyurtma summasi yangi narx bilan hisoblansin, `items` ga `price` (chegirmali) va `discount` ketsin;
  - `available: false` bo'lgan mahsulot kassada umuman ko'rinmasin.
- [ ] Kategoriya tugmalarida ham emoji bo'lmasin: faqat matn yoki `react-icons` ikonkasi.

**Tekshirish:** sahifada birorta emoji qolmasin (`grep -rn "emoji" src` bo'sh chiqsin).
Owner'da Limon choyga 20% chegirma qo'y — kassada 5 600 so'm chiqsin; menyudan olingan mahsulot kassada ko'rinmasin.

---

## 3. Buyurtmalar — jadval ko'rinishi va sana bo'yicha filtr

Hozir Buyurtmalar sahifasida kartochkalar va faqat **bugungi** buyurtmalar ko'rinadi.

- [ ] Kartochkalar o'rniga **jadval** (`table`) qil. Ustunlar:
  `№` · `Mijoz` · `Turi` (olib ketish / stol №) · `Mahsulotlar` · `Summa` · `Holat` · `Vaqt` · `Amal`.
- [ ] `Amal` ustunida hozirgi tugmalar qolsin: yangi buyurtmada "Bekor qilish", tayyorda "To'lovni yakunlash".
- [ ] Holat bo'yicha tablar (Yangi / Tayyorlanmoqda / Tayyor) ishlashda davom etsin.
- [ ] Jadval tepasida **sana filtri**:
  - rejim tanlash: **Kun** / **Oy** / **Yil**;
  - Kun → `<input type="date">`, Oy → `<input type="month">`, Yil → yil tanlash (select);
  - standart holat — bugungi kun.
- [ ] Filtr tanlangan davrdagi buyurtmalarni ko'rsatsin. `ordersSlice.js` dagi `isToday` o'rniga
  tanlangan davr bo'yicha filtrlaydigan funksiya yoz (masalan `isInPeriod(date, mode, value)`).
- [ ] Tanlangan davr uchun jadval ostida jami: buyurtmalar soni va umumiy summa.
- [ ] Buyurtma bo'lmasa — "Bu davrda buyurtma yo'q" degan bo'sh holat (`EmptyState`).
- [ ] Mobil ekranda jadval gorizontal scroll bo'lsin (`overflow-x-auto`), sahifa sinmasin.

**Tekshirish:** `db.json` da kecha (`2026-12-08`) buyurtma bor — Kun filtrida kechani tanlasang u chiqishi,
Oy filtrida dekabr tanlasang hammasi chiqishi kerak.

---

## Ish tartibi

1. Har vazifani alohida bajar, tugagach `npm run lint` va `npm run build` xatosiz o'tsin.
2. Brauzerda tekshir (login → savdo → buyurtma → tarix).
3. Vazifani `done.md` ga ko'chir, keyin commit: `feat: ...` (inglizcha, qisqa).
