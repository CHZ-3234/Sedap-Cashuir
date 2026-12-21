export default function Logo({ subtitle = 'Kassir paneli', inverse = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-content shadow-sm">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3c2.5 2 4 4.5 4 7.5A4 4 0 0 1 8 10.5C8 7.5 9.5 5 12 3Z" fill="currentColor" stroke="none" />
          <path d="M5 14c1.2-2 3.2-3 5-3h4c1.8 0 3.8 1 5 3" />
          <path d="M4 17h16" />
        </svg>
      </div>
      <div className="leading-none">
        <p
          className={`brand-wordmark text-[17px] ${
            inverse ? 'text-white' : 'text-base-content'
          }`}
        >
          Sedap
          <span className="text-accent">Cashier</span>
        </p>
        {subtitle && (
          <p
            className={`mt-1 text-[10px] font-bold uppercase tracking-[0.24em] ${
              inverse ? 'text-white/55' : 'text-base-content/45'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
