# Sedap Cashier — bajarilgan ishlar

`tasks.md` dagi vazifa tugagach shu yerga ko'chiriladi. Yangi yozuv eng tepaga qo'shiladi.

Format:

```md
## YYYY-MM-DD — Vazifa nomi
- Nima qilindi
- O'zgargan fayllar: `...`
```

---

## 2026-12-09 — Cashier oddiy json-server'ga moslandi
- `../sedap-server/db.json` yaratildi: filiallar, xodimlar, kategoriyalar, mahsulotlar, buyurtmalar.
- Login `GET /workers?email=&password=` orqali; chiqish faqat frontend'da sessiyani tozalaydi.
- Buyurtmalar faqat o'z filialidan olinadi (`?branchId=`), yangi buyurtmaga `totalAmount`, `status`,
  `branchId`, `cashierId`, `orderedAt` ni Cashier o'zi qo'shadi; holat `PATCH /orders/:id` bilan o'zgaradi.
- Brauzerda tekshirildi: login, buyurtma yaratish, bekor qilish, yakunlash, tarix, profil, chiqish.
- O'zgargan fayllar: `src/features/auth/authSlice.js`, `src/features/orders/ordersSlice.js`, `src/hooks/useLogout.js`, `README.md`.
