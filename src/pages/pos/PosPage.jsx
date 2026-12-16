import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiCalendar,
  FiCoffee,
  FiGrid,
  FiSearch,
  FiX,
} from 'react-icons/fi'
import { GiCakeSlice, GiChickenOven, GiFrenchFries } from 'react-icons/gi'
import PageHeader from '@/components/common/PageHeader'
import CartPanel from '@/components/pos/CartPanel'
import ProductCard from '@/components/pos/ProductCard'
import { addItem, selectCartItems } from '@/features/cart/cartSlice'
import {
  fetchProducts,
  selectCategories,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '@/features/products/productsSlice'

const categoryIcons = {
  all: FiGrid,
  national: GiChickenOven,
  fastfood: GiFrenchFries,
  drinks: FiCoffee,
  desserts: GiCakeSlice,
}

const today = new Date().toLocaleDateString('uz-UZ', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

export default function PosPage() {
  const dispatch = useDispatch()
  const cartItems = useSelector(selectCartItems)
  const products = useSelector(selectProducts)
  const categories = useSelector(selectCategories)
  const productsStatus = useSelector(selectProductsStatus)
  const productsError = useSelector(selectProductsError)

  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  const categoryList = useMemo(
    () => [{ id: 'all', name: 'Barchasi' }, ...categories],
    [categories],
  )

  const quantityById = useMemo(
    () =>
      Object.fromEntries(
        cartItems.map((item) => [item.id, item.quantity]),
      ),
    [cartItems],
  )

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory =
        category === 'all' || product.category === category
      const matchesSearch = product.name.toLowerCase().includes(search)
      return matchesCategory && matchesSearch
    })
  }, [category, query, products])

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Kassa"
        title="Savdo"
        subtitle="Menyudan mahsulot tanlang va buyurtmani shakllantiring."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/60">
            <FiCalendar className="size-3.5 text-primary" />
            {today}
          </span>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="space-y-4">
          <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <label className="input flex flex-1 items-center gap-2.5">
              <FiSearch className="size-4 shrink-0 text-base-content/35" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mahsulot qidirish..."
                className="grow text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="grid size-6 shrink-0 place-items-center rounded-full text-base-content/40 transition hover:bg-base-200 hover:text-base-content"
                  aria-label="Qidiruvni tozalash"
                >
                  <FiX className="size-3.5" />
                </button>
              )}
            </label>
            <span className="hidden shrink-0 text-xs font-semibold text-base-content/45 sm:block">
              {filteredProducts.length} ta mahsulot
            </span>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {categoryList.map((item) => {
              const active = category === item.id
              const Icon = categoryIcons[item.id] || FiGrid

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? 'border-primary bg-primary text-primary-content shadow-sm'
                      : 'border-base-300 bg-base-100 text-base-content/60 hover:border-primary/40 hover:text-primary'
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.name}
                </button>
              )
            })}
          </div>

          {productsStatus === 'loading' && products.length === 0 ? (
            <div className="surface flex items-center justify-center gap-3 px-6 py-16 text-sm font-semibold text-base-content/50">
              <span className="loading loading-spinner loading-sm text-primary" />
              Mahsulotlar yuklanmoqda...
            </div>
          ) : productsStatus === 'failed' && products.length === 0 ? (
            <div className="surface flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <p className="text-sm font-extrabold">Mahsulotlarni yuklab bo'lmadi</p>
              <p className="text-xs text-base-content/50">{productsError}</p>
              <button
                type="button"
                onClick={() => dispatch(fetchProducts())}
                className="btn btn-accent btn-sm"
              >
                Qayta urinish
              </button>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={quantityById[product.id] || 0}
                  onAdd={(item) => dispatch(addItem(item))}
                />
              ))}
            </div>
          ) : (
            <div className="surface flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="grid size-14 place-items-center rounded-2xl bg-base-200 text-base-content/35">
                <FiSearch className="size-6" />
              </div>
              <div>
                <p className="text-sm font-extrabold">Mahsulot topilmadi</p>
                <p className="mt-1 text-xs text-base-content/50">
                  Boshqa nom yoki kategoriyani sinab ko'ring.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                }}
                className="btn btn-sm mt-1"
              >
                Filtrni tozalash
              </button>
            </div>
          )}
        </section>

        <CartPanel />
      </div>
    </div>
  )
}
