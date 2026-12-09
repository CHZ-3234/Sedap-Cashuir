import { FiPlus } from 'react-icons/fi'
import { formatSum } from '@/utils/formatters'

export default function ProductCard({ product, quantity = 0, onAdd }) {
  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      className="group surface relative flex flex-col items-start gap-3 p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      {quantity > 0 && (
        <span className="absolute right-3 top-3 grid min-w-6 place-items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-extrabold text-primary-content">
          {quantity}
        </span>
      )}

      <div className="grid size-14 place-items-center rounded-2xl bg-base-200 text-3xl transition group-hover:bg-primary/10">
        {product.emoji}
      </div>

      <div className="w-full">
        <p className="line-clamp-1 text-sm font-bold">{product.name}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-base-content/50">
            {formatSum(product.price)}
          </p>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-content">
            <FiPlus className="size-4" />
          </span>
        </div>
      </div>
    </button>
  )
}
