import api from '@/api/client'
import { dateKey } from '@/utils/schedule'

const MINUTE = 60 * 1000
const DEFAULTS = { baseDeadlineMin: 15, extraPerOrderMin: 2 }

// Picks the cook for a new order: among the branch's active cooks who are at work right now
// (started the shift today, not left, panel not locked), the one with the fewest unfinished orders. `dueAt` grows with that queue:
//   orderedAt + baseDeadlineMin + extraPerOrderMin * (orders the cook still has ahead).
// If nobody is at work, or the lookup fails, the order is still created without a cook
// (every cook of the branch sees it) and with the base deadline.
export async function assignCook({ branchId, orderedAt }) {
  let rules = DEFAULTS

  try {
    const today = dateKey(orderedAt)
    const [settings, cooks, attendance, pending, preparing] = await Promise.all([
      api.get('/settings').then((response) => response.data),
      api.get('/workers', { params: { role: 'cooker', branchId, status: 'active' } }),
      api.get('/attendance', { params: { branchId, date: today } }),
      api.get('/orders', { params: { branchId, status: 'pending' } }),
      api.get('/orders', { params: { branchId, status: 'preparing' } }),
    ])
    rules = { ...DEFAULTS, ...settings }

    // At work = today's record exists, no departure, and not locked by missed presence checks.
    const atWork = new Set(
      attendance.data.filter((record) => record.leftAt == null && !record.lockedAt).map((record) => record.workerId),
    )
    const onShift = cooks.data.filter((cook) => atWork.has(cook.id))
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
