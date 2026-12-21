import api from '@/api/client'
import { dateKey, isScheduledOn } from '@/utils/schedule'

const MINUTE = 60 * 1000
const DEFAULTS = { baseDeadlineMin: 15, extraPerOrderMin: 2 }

// Picks the cook for a new order: among the branch's active cooks who are on shift
// today, the one with the fewest unfinished orders. `dueAt` grows with that queue:
//   orderedAt + baseDeadlineMin + extraPerOrderMin * (orders the cook still has ahead).
// If the lookup fails the order is still created, without a cook and with the base deadline.
export async function assignCook({ branchId, orderedAt }) {
  let rules = DEFAULTS

  try {
    const [settings, cooks, pending, preparing] = await Promise.all([
      api.get('/settings').then((response) => response.data),
      api.get('/workers', { params: { role: 'cooker', branchId, status: 'active' } }),
      api.get('/orders', { params: { branchId, status: 'pending' } }),
      api.get('/orders', { params: { branchId, status: 'preparing' } }),
    ])
    rules = { ...DEFAULTS, ...settings }

    const today = dateKey(orderedAt)
    const onShift = cooks.data.filter((cook) => isScheduledOn(cook, today))
    if (onShift.length === 0) return { cookerId: null, dueAt: dueAt(orderedAt, 0, rules) }

    const open = [...pending.data, ...preparing.data]
    const queueOf = (cook) => open.filter((order) => order.cookerId === cook.id).length
    const shortest = Math.min(...onShift.map(queueOf))
    const candidates = onShift.filter((cook) => queueOf(cook) === shortest)
    const cook = candidates[Math.floor(Math.random() * candidates.length)]

    return { cookerId: cook.id, dueAt: dueAt(orderedAt, shortest, rules) }
  } catch {
    return { cookerId: null, dueAt: dueAt(orderedAt, 0, rules) }
  }
}

function dueAt(orderedAt, queueAhead, rules) {
  const minutes = rules.baseDeadlineMin + rules.extraPerOrderMin * queueAhead
  return new Date(new Date(orderedAt).getTime() + minutes * MINUTE).toISOString()
}
