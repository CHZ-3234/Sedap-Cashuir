export function formatSum(value) {
  return `${new Intl.NumberFormat('uz-UZ').format(Number(value) || 0)} so'm`
}

export function formatNumber(value) {
  return new Intl.NumberFormat('uz-UZ').format(Number(value) || 0)
}

export function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function formatDate(value, options = {}) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}
