import api from '@/api/client'
import { dateKey } from '@/utils/schedule'

async function findToday(workerId) {
  const { data } = await api.get('/attendance', {
    params: { workerId, date: dateKey(new Date()) },
  })
  return Array.isArray(data) && data.length > 0 ? data[0] : null
}

// First face login of the day creates the record; later logins keep it.
export async function recordArrival(worker) {
  const existing = await findToday(worker.id)
  if (existing) return existing

  const { data } = await api.post('/attendance', {
    workerId: worker.id,
    branchId: worker.branchId,
    date: dateKey(new Date()),
    arrivedAt: new Date().toISOString(),
    leftAt: null,
    method: 'face',
  })
  return data
}

// Logging out stamps the departure time on today's record (if there is one).
export async function recordLeave(workerId) {
  const record = await findToday(workerId)
  if (!record) return null

  const { data } = await api.patch(`/attendance/${record.id}`, {
    leftAt: new Date().toISOString(),
  })
  return data
}
