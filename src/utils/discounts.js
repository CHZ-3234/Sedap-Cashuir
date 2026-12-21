export function hasActiveDiscount(product, now = new Date()) {
  const discount = Number(product?.discount)
  if (!(discount > 0)) return false
  if (!product?.discountUntil) return true

  // discountUntil is YYYY-MM-DD and stays valid through the end of that day.
  const end = new Date(`${product.discountUntil}T23:59:59.999`).getTime()
  return !Number.isNaN(end) && end >= now.getTime()
}

export function getProductPricing(product, now = new Date()) {
  const originalPrice = Number(product?.price) || 0
  const active = hasActiveDiscount(product, now)
  const discount = active ? Number(product.discount) : 0
  const finalPrice = active
    ? Math.round((originalPrice * (100 - discount)) / 100)
    : originalPrice

  return {
    originalPrice,
    finalPrice,
    discount,
    hasDiscount: active,
  }
}

export function toOrderItem(item, { includeCustomization = false } = {}) {
  const base = {
    productId: item.id,
    name: item.name,
    qty: item.quantity,
    price: item.price,
    discount: Number(item.discount) || 0,
    image: item.image || '',
  }

  if (!includeCustomization) return base

  return {
    ...base,
    removedIngredients: item.removedIngredients || [],
    note: (item.note || '').trim(),
  }
}
