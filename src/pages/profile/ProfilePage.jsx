import { useSelector } from 'react-redux'
import {
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiServer,
  FiShield,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import { selectUser } from '@/features/auth/authSlice'
import useLogout from '@/hooks/useLogout'
import { formatDate, getInitials } from '@/utils/formatters'

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 bg-base-100 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-base-200 text-base-content/45">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/35">
          {label}
        </p>
        <p className="mt-1 truncate text-sm font-bold">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const user = useSelector(selectUser)
  const handleLogout = useLogout()

  const branch = user?.branch

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Hisob"
        title="Profil"
        subtitle="Shaxsiy ma'lumotlar, filial va sessiya holati."
      />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="surface overflow-hidden">
          <div className="bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-primary text-primary-content">
                  <span className="text-lg font-extrabold">
                    {getInitials(user?.fullName)}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {user?.fullName}
                  </h2>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                    Kassir
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-success">
                    <span className="size-1.5 rounded-full bg-success" />
                    Faol
                  </span>
                </div>
                <p className="mt-1 text-sm text-base-content/50">
                  {branch?.name || 'Filial biriktirilmagan'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-px bg-base-300/60 sm:grid-cols-2">
            <InfoRow icon={FiMail} label="Email" value={user?.email} />
            <InfoRow icon={FiPhone} label="Telefon" value={user?.phone} />
            <InfoRow
              icon={FiMapPin}
              label="Filial"
              value={branch?.name}
            />
            <InfoRow
              icon={FiBriefcase}
              label="Lavozim"
              value="Kassir"
            />
            <InfoRow
              icon={FiCalendar}
              label="Ishga qabul qilingan"
              value={formatDate(user?.createdAt)}
            />
            <InfoRow
              icon={FiShield}
              label="Hisob holati"
              value={
                user?.status === 'active' ? 'Faol' : 'Faolsizlantirilgan'
              }
            />
          </div>
        </section>

        <div className="space-y-5">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Joriy smena</h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" />
                Ochiq
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiClock className="size-3.5" />
                  Boshlangan vaqt
                </span>
                <span className="text-base-content">09:00</span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiBriefcase className="size-3.5" />
                  Filial
                </span>
                <span className="max-w-[160px] truncate text-base-content">
                  {branch?.code || '—'}
                </span>
              </div>
            </div>

            <p className="mt-4 rounded-field bg-base-200/60 p-3 text-[11px] leading-relaxed text-base-content/45">
              Smena va kassa hisob-kitobi keyingi bosqichda alohida modul
              sifatida ulanadi.
            </p>
          </section>

          <section className="surface p-5">
            <h3 className="text-sm font-extrabold">Tizim</h3>

            <div className="mt-4 space-y-2.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiServer className="size-3.5" />
                  API manzili
                </span>
                <span className="max-w-[180px] truncate font-mono text-[10px] text-base-content/70">
                  {import.meta.env.VITE_API_URL || 'http://localhost:3001'}
                </span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span>Panel versiyasi</span>
                <span className="font-mono text-base-content/70">v0.1.0</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-error btn-sm mt-5 w-full gap-2"
            >
              <FiLogOut className="size-4" />
              Tizimdan chiqish
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
