# Sedap Cashier — vazifalar (Abbos)

Server: `../sedap-server` (`npm start` → `http://localhost:3001`). Panel: `npm run dev`.

**Qoida:** vazifa to'liq bajarilgach, uni shu fayldan olib tashlab `done.md` ga ko'chirasan
(sana va qisqa izoh bilan: nima qilding, qaysi fayllar o'zgardi). `tasks.md` da faqat qilinmagan ishlar qoladi.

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
