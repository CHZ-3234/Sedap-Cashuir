import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchProducts } from '@/features/products/productsSlice'

const POLL_INTERVAL_MS = 5000

export default function useProductsSync() {
  const dispatch = useDispatch()

  useEffect(() => {
    const syncProducts = () => dispatch(fetchProducts())
    syncProducts()
    const timer = setInterval(syncProducts, POLL_INTERVAL_MS)
    window.addEventListener('focus', syncProducts)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', syncProducts)
    }
  }, [dispatch])
}
