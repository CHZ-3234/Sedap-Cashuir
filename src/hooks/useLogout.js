import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { logout } from '@/features/auth/authSlice'
import { clearCart } from '@/features/cart/cartSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  return useCallback(() => {
    dispatch(logout())
    dispatch(clearCart())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate])
}
