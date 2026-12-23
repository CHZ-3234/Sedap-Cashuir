import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { recordLeave } from '@/features/attendance/attendanceApi'
import { logout, selectUser } from '@/features/auth/authSlice'
import { clearCart } from '@/features/cart/cartSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const userId = useSelector(selectUser)?.id

  return useCallback(async () => {
    // Logging out ends the shift: stamp the departure time on today's attendance; logging out must work even if this fails.
    if (userId) {
      try {
        await recordLeave(userId)
      } catch {
        // ignore: attendance is a side effect of logging out
      }
    }
    dispatch(logout())
    dispatch(clearCart())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate, userId])
}
