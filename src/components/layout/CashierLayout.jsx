import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'

const currentYear = new Date().getFullYear()

export default function CashierLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="cashier-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={sidebarOpen}
        onChange={(event) => setSidebarOpen(event.target.checked)}
      />

      <div className="drawer-content flex min-h-screen flex-col">
        <Navbar onMenu={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1500px]">
            <Outlet />
          </div>
        </main>

        <footer className="px-4 pb-5 pt-2 text-center text-[10px] font-semibold text-base-content/35 sm:px-6 lg:px-8">
          © {currentYear} Sedap · Kassir paneli
        </footer>
      </div>

      <div className="drawer-side z-40">
        <label
          htmlFor="cashier-drawer"
          aria-label="Menyuni yopish"
          className="drawer-overlay"
        />
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>
    </div>
  )
}
