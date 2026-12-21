import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  FiCheckCircle,
  FiCreditCard,
  FiImage,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiX,
} from 'react-icons/fi'
import {
  decreaseQuantity,
  increaseQuantity,
  removeItem,
  clearCart,
  selectCartCount,
  selectCartItems,
  selectCartSubtotal,
} from '@/features/cart/cartSlice'
import {
  createOrder,
  selectCreatingOrder,
} from '@/features/orders/ordersSlice'
import { toOrderItem } from '@/utils/discounts'
import { formatSum } from '@/utils/formatters'

const initialForm = {
  customerName: '',
  type: 'takeaway',
  table: '',
  note: '',
}

function CartThumb({ src, alt }) {
  const [error, setError] = useState(false)
  if (src && !error) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setError(true)}
        className="size-10 shrink-0 rounded-xl object-cover bg-base-100"
      />
    )
  }
  return (
    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-base-100 text-base-content/30">
      <FiImage className="size-4" />
    </div>
  )
}

export default function CartPanel() {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const count = useSelector(selectCartCount)
  const subtotal = useSelector(selectCartSubtotal)
  const creating = useSelector(selectCreatingOrder)

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [form, setForm] = useState(initialForm)

  const total = subtotal

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleCheckout = () => {
    if (!items.length) return
    setCheckoutOpen(true)
  }

  const closeCheckout = () => {
    setCheckoutOpen(false)
    setForm(initialForm)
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
      items: items.map((item) => toOrderItem(item)),
    }

    try {
      const order = await dispatch(createOrder(payload)).unwrap()
      dispatch(clearCart())
      closeCheckout()
      toast.success(
        `Buyurtma ${order.orderNumber || '#' + order.id} oshxonaga yuborildi`,
      )
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <aside className="surface flex max-h-[calc(100vh-7rem)] flex-col xl:sticky xl:top-20 xl:self-start">
      <div className="flex items-center justify-between gap-3 border-b border-base-300/70 p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
            <FiShoppingBag className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold leading-none">
              Joriy buyurtma
            </h2>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-base-content/40">
              Savat
            </p>
          </div>
        </div>
        <span className="rounded-full bg-base-200 px-2.5 py-1 text-xs font-extrabold text-base-content/60">
          {count} ta
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-base-200 text-base-content/35">
            <FiShoppingBag className="size-6" />
          </div>
          <div>
            <p className="text-sm font-extrabold">Savat bo'sh</p>
            <p className="mt-1 text-xs text-base-content/50">
              Buyurtma qo'shish uchun menyudan mahsulot tanlang.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 rounded-field bg-base-200/60 p-2.5"
              >
                <CartThumb src={item.image} alt={item.name} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold">{item.name}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-base-content/50 tabular-nums">
                      {formatSum(item.price)}
                    </span>
                    {item.discount > 0 && item.originalPrice > item.price && (
                      <>
                        <span className="text-[10px] text-base-content/35 line-through tabular-nums">
                          {formatSum(item.originalPrice)}
                        </span>
                        <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-extrabold text-accent">
                          -{item.discount}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => dispatch(decreaseQuantity(item.id))}
                    className="grid size-6 place-items-center rounded-full bg-base-100 text-base-content/60 transition hover:bg-error/10 hover:text-error"
                    aria-label={
                      item.quantity > 1
                        ? 'Kamaytirish'
                        : "Savatdan o'chirish"
                    }
                  >
                    <FiMinus className="size-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-extrabold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(increaseQuantity(item.id))}
                    className="grid size-6 place-items-center rounded-full bg-base-100 text-base-content/60 transition hover:bg-primary hover:text-primary-content"
                    aria-label="Ko'paytirish"
                  >
                    <FiPlus className="size-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => dispatch(removeItem(item.id))}
                  className="grid size-7 shrink-0 place-items-center rounded-full text-base-content/35 transition hover:bg-error/10 hover:text-error"
                  aria-label="O'chirish"
                >
                  <FiTrash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-base-300/70 p-4">
            <div className="space-y-1.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/55">
                <span>Mahsulotlar</span>
                <span className="tabular-nums">{formatSum(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-base-300 pt-2 text-sm font-extrabold text-base-content">
                <span>Jami</span>
                <span className="tabular-nums">{formatSum(total)}</span>
              </div>
            </div>

            {checkoutOpen ? (
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/45">
                    Buyurtma ma'lumotlari
                  </p>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="grid size-6 place-items-center rounded-full text-base-content/40 hover:bg-base-200 hover:text-base-content"
                    aria-label="Yopish"
                  >
                    <FiX className="size-3.5" />
                  </button>
                </div>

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
                  placeholder="Izoh (ixtiyoriy)"
                  className="input input-sm w-full"
                />

                <button
                  type="submit"
                  disabled={creating}
                  className="btn btn-accent w-full gap-2"
                >
                  <FiCheckCircle className="size-4" />
                  {creating ? 'Yuborilmoqda...' : 'Buyurtmani yuborish'}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={handleCheckout}
                className="btn btn-accent w-full gap-2"
              >
                <FiCreditCard className="size-4" />
                To'lovga o'tish
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                dispatch(clearCart())
                closeCheckout()
              }}
              className="btn btn-ghost btn-sm w-full text-base-content/45 hover:text-error"
            >
              Savatni tozalash
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
