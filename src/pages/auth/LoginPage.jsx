import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiXCircle,
} from 'react-icons/fi'
import FaceLogin from '@/components/auth/FaceLogin'
import Logo from '@/components/common/Logo'
import {
  clearError,
  loginCashier,
  selectAuth,
} from '@/features/auth/authSlice'

const DEMO_CREDENTIALS = {
  email: 'cashier1@sedap.uz',
  password: 'cashier123',
}

const features = [
  'Tezkor buyurtma qabul qilish',
  "Smena va to'lovlar nazorati",
  "Filial bo'yicha yagona tizim",
]

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { status, error } = useSelector(selectAuth)

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [mode, setMode] = useState('face') // face | password

  const loading = status === 'loading'
  const from = location.state?.from || '/'

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (error) dispatch(clearError())
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const fillDemo = () => {
    setForm(DEMO_CREDENTIALS)
    dispatch(clearError())
  }

  const handleFaceSuccess = useCallback(
    (payload) => {
      toast.success(`Xush kelibsiz, ${payload.user.fullName.split(' ')[0]}!`)
      if (!payload.attendanceSaved) {
        toast.warning("Davomat yozilmadi. Owner'ga xabar bering.")
      }
      navigate(from, { replace: true })
    },
    [navigate, from],
  )

  const handleFaceError = useCallback((message) => toast.error(message), [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const result = await dispatch(loginCashier(form)).unwrap()
      toast.success(
        `Xush kelibsiz, ${result.user.fullName.split(' ')[0]}!`,
      )
      navigate(from, { replace: true })
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <main className="min-h-screen bg-base-100 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-neutral p-10 text-neutral-content lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,color-mix(in_oklch,var(--color-primary)_60%,transparent),transparent_42%),radial-gradient(circle_at_82%_78%,color-mix(in_oklch,var(--color-accent)_35%,transparent),transparent_40%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 -left-16 size-64 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative">
          <Logo inverse />
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
            <span className="size-1.5 rounded-full bg-accent" />
            Sedap · Cashier
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Issiq xizmat.
            <br />
            <span className="text-accent">Tez kassa.</span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Sedap kassir paneli orqali buyurtmalarni tez qabul qiling,
            to'lovlarni nazorat qiling va smena jarayonini tartibda yuriting.
          </p>

          <ul className="mt-8 space-y-3">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 text-sm font-semibold text-white/75"
              >
                <FiCheckCircle className="size-4 shrink-0 text-accent" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] font-semibold text-white/35">
          <FiShield className="size-3.5" />
          Ma'lumotlar himoyalangan · Sedap Cashier 2026
        </div>
      </section>

      <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8 lg:min-h-0 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md animate-soft-rise">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent">
            Kassir kirishi
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
            Xush kelibsiz
          </h2>
          <p className="mt-2 text-sm text-base-content/55">
            Davom etish uchun kassir hisobingiz bilan tizimga kiring.
          </p>

          <div className="mt-6 inline-flex gap-1 rounded-full border border-base-300/70 bg-base-100 p-1">
            {[
              { id: 'face', label: 'Yuz orqali' },
              { id: 'password', label: 'Parol bilan' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  dispatch(clearError())
                  setMode(item.id)
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  mode === item.id
                    ? 'bg-accent text-accent-content shadow-sm'
                    : 'text-base-content/55 hover:bg-base-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {mode === 'face' && (
            <FaceLogin onSuccess={handleFaceSuccess} onError={handleFaceError} />
          )}

          {mode === 'password' && (
            <p className="mt-3 text-xs leading-relaxed text-base-content/50">
              Yuzi ro'yxatga olingan hisoblar faqat yuz orqali kiradi. Parol bilan faqat yuzi hali kiritilmaganlar kira oladi
              (bunda davomat yozilmaydi).
            </p>
          )}

          <form onSubmit={handleSubmit} className={`mt-6 space-y-4 ${mode === 'face' ? 'hidden' : ''}`}>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Email
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiMail className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="cashier1@sedap.uz"
                  autoComplete="email"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Parol
              </label>
              <label className="input flex w-full items-center gap-2.5 pr-1.5">
                <FiLock className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="grow text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="btn btn-circle btn-ghost btn-xs text-base-content/40"
                  aria-label={
                    showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"
                  }
                >
                  {showPassword ? (
                    <FiEyeOff className="size-4" />
                  ) : (
                    <FiEye className="size-4" />
                  )}
                </button>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error"
              >
                <FiXCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-accent btn-lg w-full gap-2"
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Kirish...
                </>
              ) : (
                <>
                  Kirish
                  <FiArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className={`mt-6 rounded-field border border-dashed border-base-300 bg-base-200/60 p-4 ${mode === 'face' ? 'hidden' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-base-content/40">
                  Demo hisob
                </p>
                <p className="mt-1.5 font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.email}
                </p>
                <p className="font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="btn btn-sm border border-base-300 bg-base-100"
              >
                To'ldirish
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-base-content/45">
            Hisobingiz yo'qmi? Ro'yxatdan o'tish faqat{' '}
            <span className="font-bold text-base-content/70">
              Owner panelida
            </span>{' '}
            amalga oshiriladi.
          </p>
        </div>
      </section>
    </main>
  )
}
