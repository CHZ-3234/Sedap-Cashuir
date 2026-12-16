# Sedap Cashier — bajarilgan ishlar

`tasks.md` dagi vazifa tugagach shu yerga ko'chiriladi. Yangi yozuv eng tepaga qo'shiladi.

Format:

```md
## YYYY-MM-DD — Vazifa nomi
- Nima qilindi
- O'zgargan fayllar: `...`
```

---

## 2026-12-14 — Dizayn ranglari (2 ta rang + neytral)
- `sedap` daisyUI temasi 2 asosiy rangga qisqartirildi: primary (yashil-teal) va accent (iliq amber); `secondary=accent`, base ranglar neytral. `info/warning` ham shu palitraga moslandi, `success/error` holat ranglari saqlandi.
- Login sahifasidagi hardcoded emerald/teal/amber ranglar tema ranglariga almashtirildi (gradientlar `color-mix` bilan). Buyurtmalar/Tarixdagi `info/warning` klasslari `primary/accent` ga almashtirildi.
- O'zgargan fayllar: `src/index.css`, `src/pages/auth/LoginPage.jsx`, `src/pages/orders/OrdersPage.jsx`, `src/pages/history/HistoryPage.jsx`.

## 2026-12-14 — Mahsulot rasmlari (emoji o'rniga real rasm)
- Har bir mahsulot uchun Unsplash rasmlari yuklab `public/products/` ga qo'yildi (14 ta, ~600x600, <110KB).
- `../Sedap-server/db.json` da `products` ga `image` qo'shildi, `products/categories` dan `emoji` olib tashlandi; mavjud buyurtma `items` lari ham `productId`+`image` ko'rinishiga yangilandi.
- Mahsulotlar/kategoriyalar endi serverdan olinadi: yangi `productsSlice` (`GET /products?available=true`, `GET /categories`), store ga ulandi; `src/data/products.js` o'chirildi.
- POS UI yangilandi: `ProductCard.jsx` real rasm (`object-cover`, fallback), `CartPanel.jsx` kichik rasm va buyurtma payloadida `productId`+`image`, `PosPage.jsx` serverdan yuklash/loading/error holatlari va kategoriya tugmalarida emoji o'rniga `react-icons`.
- `OrdersPage.jsx` da buyurtma itemlarida emoji o'rniga rasm (fallback bilan). `cartSlice` `image` saqlaydi.
- Tekshiruv: `grep -rn "emoji" src` bo'sh; `npm run lint` va `npm run build` xatosiz o'tdi.
- O'zgargan fayllar: `public/products/*`, `src/features/products/productsSlice.js`, `src/app/store.js`, `src/features/cart/cartSlice.js`, `src/components/pos/ProductCard.jsx`, `src/components/pos/CartPanel.jsx`, `src/pages/pos/PosPage.jsx`, `src/pages/orders/OrdersPage.jsx`, `src/data/products.js` (o'chirildi), `../Sedap-server/db.json`.

## 2026-12-09 — Cashier oddiy json-server'ga moslandi
- `../sedap-server/db.json` yaratildi: filiallar, xodimlar, kategoriyalar, mahsulotlar, buyurtmalar.
- Login `GET /workers?email=&password=` orqali; chiqish faqat frontend'da sessiyani tozalaydi.
- Buyurtmalar faqat o'z filialidan olinadi (`?branchId=`), yangi buyurtmaga `totalAmount`, `status`,
  `branchId`, `cashierId`, `orderedAt` ni Cashier o'zi qo'shadi; holat `PATCH /orders/:id` bilan o'zgaradi.
- Brauzerda tekshirildi: login, buyurtma yaratish, bekor qilish, yakunlash, tarix, profil, chiqish.
- O'zgargan fayllar: `src/features/auth/authSlice.js`, `src/features/orders/ordersSlice.js`, `src/hooks/useLogout.js`, `README.md`.
