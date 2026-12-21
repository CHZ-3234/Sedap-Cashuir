import { useState } from 'react'
import { FiImage, FiPlus } from 'react-icons/fi'
import { getProductPricing } from '@/utils/discounts'
import { formatSum } from '@/utils/formatters'

export default function ProductCard({ product, quantity = 0, onAdd }) {
  const [imgError, setImgError] = useState(false)
  const hasImage = Boolean(product.image) && !imgError
  const { originalPrice, finalPrice, discount, hasDiscount } =
    getProductPricing(product)

  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      className="group surface relative flex flex-col overflow-hidden text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      {hasDiscount && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold text-accent-content shadow-sm">
          -{discount}%
        </span>
      )}

      {quantity > 0 && (
        <span className="absolute right-3 top-3 z-10 grid min-w-6 place-items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-extrabold text-primary-content shadow-sm">
          {quantity}
        </span>
      )}

      <div className="aspect-[4/3] w-full overflow-hidden bg-base-200">
        {hasImage ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-base-content/25">
            <FiImage className="size-10" />
          </div>
        )}
      </div>

      <div className="w-full p-3">
        <p className="line-clamp-1 text-sm font-bold">{product.name}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {hasDiscount ? (
            <div className="flex min-w-0 flex-wrap items-baseline gap-1.5">
              <span className="text-xs font-extrabold text-accent tabular-nums">
                {formatSum(finalPrice)}
              </span>
              <span className="text-[11px] font-semibold text-base-content/40 line-through tabular-nums">
                {formatSum(originalPrice)}
              </span>
            </div>
          ) : (
            <p className="text-xs font-semibold text-base-content/50 tabular-nums">
              {formatSum(originalPrice)}
            </p>
          )}
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-content">
            <FiPlus className="size-4" />
          </span>
        </div>
      </div>
    </button>
  )
}
