import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiCheckCircle,
  FiImage,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiSliders,
  FiTrash2,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import {
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeItem,
  selectCartCount,
  selectCartItems,
  selectCartSubtotal,
  toggleIngredient,
  updateItemNote,
} from '@/features/cart/cartSlice'
import { createOrder, selectCreatingOrder } from '@/features/orders/ordersSlice'
import useProductsSync from '@/hooks/useProductsSync'
import { toOrderItem } from '@/utils/discounts'
import { formatSum } from '@/utils/formatters'

const initialForm = {
  customerName: '',
  type: 'takeaway',
  table: '',
  note: '',
}

function CartImage({ src, alt }) {
  const [error, setError] = useState(false)
  if (src && !error) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setError(true)}
        className="size-20 shrink-0 rounded-2xl object-cover bg-base-200"
      />
    )
  }
  return (
    <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-base-200 text-base-content/30">
      <FiImage className="size-7" />
    </div>
  )
}

export default function CartPage() {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const count = useSelector(selectCartCount)
  const subtotal = useSelector(selectCartSubtotal)
  const creating = useSelector(selectCreatingOrder)

  const [form, setForm] = useState(initialForm)
  const [openIngredients, setOpenIngredients] = useState({})

  useProductsSync()

  const toggleIngredients = (id) => {
    setOpenIngredients((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!items.length || creating) return

    const table = Number(form.table)
    if (form.type === 'dine-in' && (!Number.isInteger(table) || table <= 0)) {
      toast.error('Stol raqamini kiriting')
      return
    }

    const payload = {
      customerName: form.customerName.trim() || 'Mijoz',
      type: form.type,
      table: form.type === 'dine-in' ? table : null,
      note: form.note.trim(),
      items: items.map((item) => toOrderItem(item, { includeCustomization: true })),
    }

    try {
      const order = await dispatch(createOrder(payload)).unwrap()
      dispatch(clearCart())
      setForm(initialForm)
      setOpenIngredients({})
      toast.success(
        `Buyurtma ${order.orderNumber || '#' + order.id} oshxonaga yuborildi`,
      )
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Savat"
        title="Savat"
        subtitle="Buyurtmadagi mahsulotlarni tekshiring, ingredientlarni sozlang va yuboring."
        actions={
          <Link to="/" className="btn btn-ghost btn-sm gap-2">
            <FiArrowLeft className="size-4" />
            Menyuga qaytish
          </Link>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={FiShoppingBag}
          title="Savat bo'sh"
          description="Buyurtma berish uchun menyudan mahsulot tanlang."
          action={
            <Link to="/" className="btn btn-accent btn-sm gap-2">
              <FiArrowLeft className="size-4" />
              Savdoga o'tish
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-bold text-base-content/50">
                {count} ta mahsulot
              </p>
              <button
                type="button"
                onClick={() => {
                  dispatch(clearCart())
                  setOpenIngredients({})
                }}
                className="btn btn-ghost btn-xs gap-1.5 text-base-content/45 hover:text-error"
              >
                <FiTrash2 className="size-3.5" />
                Tozalash
              </button>
            </div>

            {items.map((item) => {
              const ingredients = item.ingredients || []
              const removed = item.removedIngredients || []
              const isOpen = Boolean(openIngredients[item.id])

              return (
                <article key={item.id} className="surface p-4">
                  <div className="flex gap-4">
                    <CartImage src={item.image} alt={item.name} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold">
                            {item.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-base-content/55 tabular-nums">
                              {formatSum(item.price)}
                            </span>
                            {item.discount > 0 && item.originalPrice > item.price && (
                              <>
                                <span className="text-[11px] text-base-content/35 line-through tabular-nums">
                                  {formatSum(item.originalPrice)}
                                </span>
                                <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-extrabold text-accent">
                                  -{item.discount}%
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => dispatch(removeItem(item.id))}
                          className="grid size-8 shrink-0 place-items-center rounded-full text-base-content/35 transition hover:bg-error/10 hover:text-error"
                          aria-label="O'chirish"
                        >
                          <FiTrash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => dispatch(decreaseQuantity(item.id))}
                            className="grid size-8 place-items-center rounded-full bg-base-200 text-base-content/70 transition hover:bg-error/10 hover:text-error"
                            aria-label={item.quantity > 1 ? 'Kamaytirish' : "O'chirish"}
                          >
                            <FiMinus className="size-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-extrabold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => dispatch(increaseQuantity(item.id))}
                            className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-content"
                            aria-label="Ko'paytirish"
                          >
                            <FiPlus className="size-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-extrabold tabular-nums text-base-content/80">
                          {formatSum(item.price * item.quantity)}
                        </span>

                        {ingredients.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleIngredients(item.id)}
                            className={`btn btn-xs gap-1.5 ${
                              isOpen ? 'btn-primary' : 'btn-ghost bg-base-200/70'
                            }`}
                          >
                            <FiSliders className="size-3.5" />
                            Ingredientlar
                            {removed.length > 0 && (
                              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${isOpen ? 'bg-white/20' : 'bg-base-100 text-base-content/50'}`}>
                                -{removed.length}
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isOpen && ingredients.length > 0 && (
                    <div className="mt-4 border-t border-base-300/70 pt-4">
                      <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-base-content/40">
                        Ingredientlar (keraksizini olib tashlang)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ingredients.map((ing) => {
                          const isRemoved = removed.includes(ing)
                          return (
                            <button
                              key={ing}
                              type="button"
                              onClick={() =>
                                dispatch(toggleIngredient({ id: item.id, ingredient: ing }))
                              }
                              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                isRemoved
                                  ? 'border-error/30 bg-error/10 text-error line-through'
                                  : 'border-base-300 bg-base-100 text-base-content/70 hover:border-primary/40 hover:text-primary'
                              }`}
                            >
                              {isRemoved ? '− ' : '+ '}
                              {ing}
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-2 text-[11px] text-base-content/40">
                        {removed.length > 0
                          ? `Olib tashlangan: ${removed.join(', ')}`
                          : "Barcha ingredientlar qo'shilgan."}
                      </p>
                    </div>
                  )}

                  <div className="mt-4">
                    <label className="mb-1.5 block text-[11px] font-bold text-base-content/45">
                      Izoh (masalan: achchiq bo'lmasin)
                    </label>
                    <input
                      type="text"
                      value={item.note || ''}
                      onChange={(e) =>
                        dispatch(updateItemNote({ id: item.id, note: e.target.value }))
                      }
                      placeholder="Mahsulot uchun izoh..."
                      className="input input-sm w-full"
                    />
                  </div>
                </article>
              )
            })}
          </section>

          <aside className="surface h-fit space-y-4 p-4 xl:sticky xl:top-20">
            <div>
              <h2 className="text-sm font-extrabold">Buyurtma ma'lumotlari</h2>
              <p className="mt-1 text-xs text-base-content/45">
                Ma'lumotlarni kiriting va oshxonaga yuboring.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="Mijoz ismi (ixtiyoriy)"
                className="input input-sm w-full"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="select select-sm w-full"
                  aria-label="Buyurtma turi"
                >
                  <option value="takeaway">Olib ketish</option>
                  <option value="dine-in">Stolda</option>
                  <option value="delivery">Yetkazib berish</option>
                </select>

                {form.type === 'dine-in' ? (
                  <input
                    type="number"
                    name="table"
                    min="1"
                    value={form.table}
                    onChange={handleChange}
                    placeholder="Stol raqami"
                    className="input input-sm w-full"
                    aria-label="Stol raqami"
                  />
                ) : (
                  <span className="flex items-center justify-center rounded-field bg-base-200/60 text-[10px] font-semibold text-base-content/45">
                    Kassa
                  </span>
                )}
              </div>

              <input
                type="text"
                name="note"
                value={form.note}
                onChange={handleChange}
                placeholder="Umumiy izoh (ixtiyoriy)"
                className="input input-sm w-full"
              />

              <div className="space-y-1.5 border-t border-dashed border-base-300 pt-3 text-xs font-semibold">
                <div className="flex items-center justify-between text-base-content/55">
                  <span>Mahsulotlar</span>
                  <span className="tabular-nums">{formatSum(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-extrabold text-base-content">
                  <span>Jami</span>
                  <span className="tabular-nums">{formatSum(subtotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="btn btn-accent w-full gap-2"
              >
                <FiCheckCircle className="size-4" />
                {creating ? 'Yuborilmoqda...' : 'Buyurtmani yuborish'}
              </button>
            </form>

            <p className="text-[11px] leading-relaxed text-base-content/40">
              Ingredient o'zgarishlari va izohlar har bir mahsulot bo'yicha buyurtmaga qo'shiladi.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
