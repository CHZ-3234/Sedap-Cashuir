import {
  FiClipboard,
  FiClock,
  FiShoppingCart,
  FiUser,
} from 'react-icons/fi'

export const navigation = [
  { to: '/', label: 'Savdo', icon: FiShoppingCart, end: true },
  { to: '/orders', label: 'Buyurtmalar', icon: FiClipboard },
  { to: '/history', label: 'Sotuvlar tarixi', icon: FiClock },
  { to: '/profile', label: 'Profil', icon: FiUser },
]
