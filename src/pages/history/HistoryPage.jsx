import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiActivity,
  FiFileText,
  FiFilter,
  FiRefreshCw,
  FiTrendingUp,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import {
  fetchOrders,
  selectOrdersStatus,
  selectTodayHistory,
} from '@/features/orders/ordersSlice'
import { formatSum } from '@/utils/formatters'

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

const statusMeta = {
  completed: {
    label: 'Yakunlangan',
    className: 'bg-success/10 text-success',
  },
  cancelled: {
    label: 'Bekor qilingan',
    className: 'bg-error/10 text-error',
  },
}

export default function HistoryPage() {
  const dispatch = useDispatch()
  const history = useSelector(selectTodayHistory)
  const status = useSelector(selectOrdersStatus)

  useEffect(() => {
    dispatch(fetchOrders())
    const timer = setInterval(() => dispatch(fetchOrders()), 10000)
    return () => clearInterval(timer)
  }, [dispatch])

  const summary = useMemo(() => {
    const completed = history.filter((order) => order.status === 'completed')
    const revenue = completed.reduce(
      (sum, order) => sum + (Number(order.totalAmount) || 0),
      0,
    )

    return {
      revenue,
      receipts: completed.length,
      average: completed.length ? Math.round(revenue / completed.length) : 0,
    }
  }, [history])

  const stats = [
    {
      label: 'Bugungi tushum',
      value: formatSum(summary.revenue),
      hint: "Yakunlangan cheklar bo'yicha",
      icon: FiTrendingUp,
      tone: 'bg-primary/10 text-primary',
    },
    {
      label: 'Cheklar soni',
      value: `${summary.receipts} ta`,
      hint: 'Bugun yopilgan cheklar',
      icon: FiFileText,
      tone: 'bg-success/10 text-success',
    },
    {
      label: "O'rtacha chek",
      value: formatSum(summary.average),
      hint: 'Bir chek uchun o\'rtacha summa',
      icon: FiActivity,
      tone: 'bg-warning/15 text-warning',
    },
  ]

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Tarix"
        title="Sotuvlar tarixi"
        subtitle="Bugun yopilgan cheklar va kunlik tushumni kuzatib boring."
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
            <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/60">
              <FiFilter className="size-3.5 text-primary" />
              Bugun
            </span>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-base-content/45">{label}</p>
                <p className="mt-2 text-xl font-extrabold tracking-tight">
                  {value}
                </p>
                <p className="mt-1 text-[11px] font-medium text-base-content/40">
                  {hint}
                </p>
              </div>
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}
              >
                <Icon className="size-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <section className="surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-base-300/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-extrabold">Cheklar ro'yxati</h2>
            <p className="mt-1 text-xs text-base-content/45">
              Bugun yakunlangan va bekor qilingan buyurtmalar.
            </p>
          </div>

          <span className="badge badge-ghost badge-sm">
            {history.length} ta yozuv
          </span>
        </div>

        <div className="hidden grid-cols-[1fr_1fr_0.9fr_0.7fr_0.9fr] gap-4 border-b border-base-300/70 bg-base-200/50 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/40 md:grid">
          <span>Chek</span>
          <span>Mijoz</span>
          <span>Holat</span>
          <span>Vaqt</span>
          <span className="text-right">Summa</span>
        </div>

        {history.length > 0 ? (
          <div className="divide-y divide-base-300/60">
            {history.map((order) => {
              const meta = statusMeta[order.status] || statusMeta.completed

              return (
                <div
                  key={order.id}
                  className="grid gap-2 px-4 py-3 text-sm md:grid-cols-[1fr_1fr_0.9fr_0.7fr_0.9fr] md:items-center md:gap-4"
                >
                  <div className="flex items-center justify-between gap-2 md:block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/35 md:hidden">
                      Chek
                    </span>
                    <span className="font-extrabold">
                      {order.orderNumber || `#${order.id}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 md:block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/35 md:hidden">
                      Mijoz
                    </span>
                    <span className="truncate font-semibold text-base-content/70">
                      {order.customerName || 'Mijoz'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 md:block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/35 md:hidden">
                      Holat
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 md:block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/35 md:hidden">
                      Vaqt
                    </span>
                    <span className="text-xs font-semibold text-base-content/50">
                      {timeText(order.orderedAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 md:justify-end">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/35 md:hidden">
                      Summa
                    </span>
                    <span className="font-extrabold tabular-nums">
                      {formatSum(order.totalAmount)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <div className="grid size-14 place-items-center rounded-2xl bg-base-200 text-base-content/40">
              <FiFileText className="size-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold">Hozircha cheklar yo'q</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-base-content/50">
                Buyurtma yakunlangach, chek shu jadvalda paydo bo'ladi.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
