# Sedap Cashier

Sedap restoran tarmog'ining kassir paneli. Buyurtmalarni qabul qilish, savat bilan ishlash va smenani kuzatish uchun asosiy struktura.

## Texnologiyalar

- React 19 + Vite
- Tailwind CSS 4 + daisyUI 5 (custom `sedap` theme)
- React Router DOM 7 (protected/public route'lar)
- Redux Toolkit + Redux Persist (auth sessiyasi)
- React Icons, React Toastify
- Axios + json-server (`Server/db.json`)

## Struktura

```txt
Cashier/
├── src/
│   ├── api/client.js              # axios instance (VITE_API_URL)
│   ├── app/store.js               # Redux store + persist
│   ├── components/
│   │   ├── common/                # Logo, PageHeader, EmptyState, RootLoader
│   │   ├── layout/                # CashierLayout, Navbar, Sidebar
│   │   └── pos/                   # ProductCard, CartPanel
│   ├── config/navigation.js       # sidebar menyusi
│   ├── data/products.js           # demo menyu (keyin serverga ulanadi)
│   ├── features/
│   │   ├── auth/authSlice.js      # login thunk, logout, selectors
│   │   └── cart/cartSlice.js      # savat logikasi
│   ├── hooks/useLogout.js
│   ├── pages/
│   │   ├── auth/LoginPage.jsx
│   │   ├── pos/PosPage.jsx
│   │   ├── orders/OrdersPage.jsx
│   │   ├── history/HistoryPage.jsx
│   │   ├── profile/ProfilePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── routes/                    # AppRoutes, ProtectedRoute, PublicRoute
│   ├── utils/formatters.js
│   ├── App.jsx
│   ├── index.css                  # tailwind + daisyUI theme
│   └── main.jsx                   # Provider, PersistGate, Router, Toast
├── .env                           # VITE_API_URL
└── vite.config.js                 # tailwind plugin + `@` alias
```

## Ishga tushirish

```bash
# 1. json-server (Server papkasida)
cd Server
npm install
npm start

# 2. Cashier paneli (boshqa terminalda)
cd Cashier
npm install
npm run dev
```

Panel: `http://localhost:5173`  
API: `http://localhost:3001`

> Agar `5173` band bo'lsa, Vite keyingi bo'sh portni (masalan `5174`) tanlaydi.

## Demo kirish

| Email              | Parol      |
| ------------------ | ---------- |
| cashier1@sedap.uz  | cashier123 |

Login `workers` jadvali orqali tekshiriladi: faqat `role: "cashier"` va `status: "active"` bo'lgan xodim kira oladi. Cashier panelida ro'yxatdan o'tish sahifasi yo'q — yangi xodimlar Owner panelidan qo'shiladi.

## Auth oqimi

1. `loginCashier` thunk `GET /workers?email=...&password=...` so'rovini yuboradi.
2. Rol va status tekshiriladi, filial ma'lumoti ham yuklanadi.
3. Parol olib tashlangan user + demo token Redux'ga yoziladi.
4. `redux-persist` faqat `auth` slice'ini localStorage'da saqlaydi.
5. `ProtectedRoute` sessiya bo'lmasa `/login`ga, `PublicRoute` session bo'lsa `/`ga yo'naltiradi.

> Diqqat: json-server demo ma'lumotlari uchun parollar `Server/db.json`da ochiq saqlanadi. Real loyihada auth backend orqali (hash + JWT) qilinishi kerak.

## Keyingi qadamlar

- Buyurtma yaratish va `orders` API'siga yuborish
- To'lov oynasi (naqd/karta) va chek chiqarish
- Smena ochish/yopish moduli
- Mahsulotlarni serverdan olish (`products` jadvali)
- Owner/Cooker/Monitor panellari bilan real-time integratsiya
