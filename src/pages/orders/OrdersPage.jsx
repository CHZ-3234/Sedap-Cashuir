import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiActivity,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiImage,
  FiPlus,
  FiRefreshCw,
  FiXCircle,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import {
  fetchOrders,
  selectCookingOrders,
  selectNewOrders,
  selectOrdersStatus,
  selectReadyOrders,
  updateOrderStatus,
} from '@/features/orders/ordersSlice'
import { formatSum } from '@/utils/formatters'

const tabs = [
  { id: 'new', label: 'Yangi', icon: FiClipboard },
  { id: 'cooking', label: 'Tayyorlanmoqda', icon: FiActivity },
  { id: 'ready', label: 'Tayyor', icon: FiCheckCircle },
]

const typeLabels = {
  'dine-in': 'Stolda',
  takeaway: 'Olib ketish',
  delivery: 'Yetkazib berish',
}

function typeText(order) {
  if (order.type === 'dine-in') {
    return order.table ? `Stol ${order.table}` : 'Stolda'
  }
  return typeLabels[order.type] || 'Kassa'
}

function timeText(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function OrderItemThumb({ src, alt }) {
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

const statusMeta = {
  pending: { label: 'Yangi', className: 'bg-primary/10 text-primary' },
  preparing: {
    label: 'Tayyorlanmoqda',
    className: 'bg-accent/15 text-accent',
  },
  ready: { label: 'Tayyor', className: 'bg-success/10 text-success' },
}

export default function OrdersPage() {
  const dispatch = useDispatch()
  const newOrders = useSelector(selectNewOrders)
  const cookingOrders = useSelector(selectCookingOrders)
  const readyOrders = useSelector(selectReadyOrders)
  const status = useSelector(selectOrdersStatus)

  const [tab, setTab] = useState('new')

  useEffect(() => {
    dispatch(fetchOrders())
    const timer = setInterval(() => dispatch(fetchOrders()), 5000)
    return () => clearInterval(timer)
  }, [dispatch])

  const counts = useMemo(
    () => ({
      new: newOrders.length,
      cooking: cookingOrders.length,
      ready: readyOrders.length,
    }),
    [newOrders.length, cookingOrders.length, readyOrders.length],
  )

  const visibleOrders = useMemo(() => {
    if (tab === 'new') return newOrders
    if (tab === 'cooking') return cookingOrders
    return readyOrders
  }, [tab, newOrders, cookingOrders, readyOrders])

  const handleComplete = async (order) => {
    try {
      await dispatch(
        updateOrderStatus({ id: order.id, status: 'completed' }),
      ).unwrap()
      toast.success(
        `${order.orderNumber || '#' + order.id} yakunlandi. To'lov qabul qilindi.`,
      )
      dispatch(fetchOrders())
    } catch (message) {
      toast.error(message)
    }
  }

  const handleCancel = async (order) => {
    try {
      await dispatch(
        updateOrderStatus({ id: order.id, status: 'cancelled' }),
      ).unwrap()
      toast.info(`${order.orderNumber || '#' + order.id} bekor qilindi`)
      dispatch(fetchOrders())
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Buyurtmalar"
        title="Buyurtmalar oqimi"
        subtitle="Kassada yaratilgan buyurtmalar oshxona va TV bilan real vaqtda sinxronlashadi."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(fetchOrders())}
              className="btn btn-ghost btn-sm gap-2"
            >
              <FiRefreshCw
                className={`size-4 ${status === 'loading' ? 'animate-spin' : ''}`}
              />
              Yangilash
            </button>
            <Link to="/" className="btn btn-accent btn-sm gap-2">
              <FiPlus className="size-4" />
              Yangi buyurtma
            </Link>
          </div>
        }
      />

      <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = tab === id

            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-primary text-primary-content shadow-sm'
                    : 'bg-base-200/70 text-base-content/55 hover:text-base-content'
                }`}
              >
                <Icon className="size-3.5" />
                {label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active
                      ? 'bg-white/20 text-primary-content'
                      : 'bg-base-100 text-base-content/45'
                  }`}
                >
                  {counts[id]}
                </span>
              </button>
            )
          })}
        </div>

        <p className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-base-content/40">
          <FiClock className="size-3.5" />
          Har 5 soniyada avtomatik yangilanadi
        </p>
      </div>

      {visibleOrders.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visibleOrders.map((order) => {
            const meta = statusMeta[order.status] || statusMeta.pending

            return (
              <article
                key={order.id}
                className="surface flex flex-col overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {order.orderNumber || `#${order.id}`}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-base-content/45">
                      {typeText(order)} · {order.customerName || 'Mijoz'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                    <p className="mt-1.5 text-[10px] font-semibold text-base-content/40">
                      {timeText(order.orderedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-2 p-4">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={`${order.id}-${item.productId || item.name}-${index}`}
                      className="flex items-center gap-2.5 rounded-field bg-base-200/60 px-3 py-2"
                    >
                      <OrderItemThumb src={item.image} alt={item.name} />
                      <span className="flex-1 text-sm font-semibold">
                        {item.name}
                      </span>
                      <span className="rounded-full bg-base-100 px-2 py-0.5 text-[10px] font-extrabold text-base-content/60">
                        ×{item.qty}
                      </span>
                    </div>
                  ))}
                </div>

                {order.note && (
                  <p className="mx-4 mb-4 rounded-field bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
                    {order.note}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-base-300/70 px-4 py-3">
                  <span className="text-sm font-extrabold tabular-nums">
                    {formatSum(order.totalAmount)}
                  </span>

                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order)}
                      className="btn btn-ghost btn-xs gap-1.5 text-error hover:bg-error/10"
                    >
                      <FiXCircle className="size-3.5" />
                      Bekor qilish
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-accent">
                      <FiActivity className="size-3.5" />
                      Oshxonada
                    </span>
                  )}

                  {order.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => handleComplete(order)}
                      className="btn btn-success btn-xs gap-1.5"
                    >
                      <FiCheckCircle className="size-3.5" />
                      To'lovni yakunlash
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={tab === 'ready' ? FiCheckCircle : FiClipboard}
          title={
            tab === 'new'
              ? "Yangi buyurtmalar yo'q"
              : tab === 'cooking'
                ? "Tayyorlanayotgan buyurtmalar yo'q"
                : "Tayyor buyurtmalar yo'q"
          }
          description={
            tab === 'new'
              ? "Savdo bo'limida buyurtma yaratilganda shu yerda paydo bo'ladi."
              : "Buyurtma holati o'zgarganda bu bo'lim avtomatik yangilanadi."
          }
          action={
            tab === 'new' ? (
              <Link to="/" className="btn btn-accent btn-sm gap-2">
                <FiPlus className="size-4" />
                Savdoga o'tish
              </Link>
            ) : null
          }
        />
      )}
    </div>
  )
}
