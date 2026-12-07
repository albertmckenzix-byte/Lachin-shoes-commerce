import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import { getProductImage } from '../utils/productImages'

const CartContext = createContext(null)

const STORAGE_KEY = 'lachin_cart'

function loadCart() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {}
}

export function CartProvider({ children }) {
  const { products } = useProducts()
  const [items, setItems] = useState([])
  const [demoLoaded, setDemoLoaded] = useState(false)
  const [toastItem, setToastItem] = useState(null)
  const [toastFading, setToastFading] = useState(false)
  const fadeTimerRef = useRef(null)
  const hideTimerRef = useRef(null)

  useEffect(() => {
    setItems(loadCart())
  }, [])

  useEffect(() => {
    saveCart(items)
  }, [items])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('demo') === '1' && !demoLoaded && items.length === 0) {
      const demoItems = [
        { productId: 7, size: '42', color: '', quantity: 1 },
        { productId: 6, size: '41', color: '', quantity: 1 },
        { productId: 8, size: '43', color: '', quantity: 1 },
      ]
      setItems(demoItems)
      setDemoLoaded(true)
    }
  }, [items.length, demoLoaded])

  const addItem = (product, { size = 'M', color = '', quantity = 1 } = {}) => {
    if (product && Array.isArray(product.sizes) && product.sizes.length && size && size !== 'M') {
      const entry = product.sizes.find((s) => Number(s.us) === Number(size))
      if (entry) {
        const existing = items.find(
          (i) => i.productId === product.id && i.size === size && i.color === color
        )
        const resulting = (existing ? existing.quantity : 0) + quantity
        if (resulting > entry.stock) {
          return false
        }
      }
    }
    setItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.productId === product.id && i.size === size && i.color === color
      )
      if (existingIdx >= 0) {
        const next = [...prev]
        next[existingIdx].quantity += quantity
        return next
      }
      return [...prev, { productId: product.id, size, color, quantity }]
    })

    if (product) {
      clearTimeout(fadeTimerRef.current)
      clearTimeout(hideTimerRef.current)
      setToastFading(false)
      setToastItem({
        name: product.nameFa || product.name || 'محصول',
        image: getProductImage(product),
        size: size && size !== 'M' ? size : null,
      })
      fadeTimerRef.current = setTimeout(() => setToastFading(true), 4600)
      hideTimerRef.current = setTimeout(() => {
        setToastItem(null)
        setToastFading(false)
      }, 5000)
    }

    return true
  }

  const removeItem = (productId, size, color) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size && i.color === color)))
  }

  const updateQuantity = (productId, size, color, quantity) => {
    if (quantity <= 0) {
      removeItem(productId, size, color)
      return
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size && i.color === color ? { ...i, quantity } : i
      )
    )
  }

  const clearCart = () => setItems([])

  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  const subtotal = items.reduce((sum, i) => {
    const product = products.find((p) => p.id === i.productId)
    return sum + (product ? product.price * i.quantity : 0)
  }, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, count, subtotal }}>
      {children}
      {toastItem && (
        <div
          dir="rtl"
          role="status"
          aria-live="polite"
          className={`fixed top-[98px] sm:top-[88px] start-4 sm:start-6 z-[140] w-[calc(100%-32px)] max-w-[330px] rounded-xl border border-[#E5E5E2] bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.14)] transition-all duration-400 ${
            toastFading ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0 animate-fadeIn'
          }`}
        >
          <div className="flex items-center gap-3">
            {toastItem.image ? (
              <img
                src={toastItem.image}
                alt=""
                className="h-12 w-12 shrink-0 rounded-lg bg-[#F7F7F7] object-contain p-1 mix-blend-multiply"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1f6b34] text-white">
                <Check size={18} />
              </div>
            )}
            <div className="min-w-0 flex-1 text-start">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1f6b34]">
                <Check size={13} strokeWidth={2.5} />
                <span>به سبد خرید اضافه شد</span>
              </div>
              <p className="mt-0.5 truncate text-[13px] font-semibold text-[#111]">
                {toastItem.name}
              </p>
              <Link
                to="/checkout"
                onClick={() => setToastItem(null)}
                className="mt-0.5 inline-block text-[11px] font-medium text-[#555] underline hover:text-black"
              >
                مشاهده سبد خرید
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setToastItem(null)}
              aria-label="بستن"
              className="shrink-0 self-start rounded-full p-1 text-[#888] hover:bg-[#F3F3F1] hover:text-[#111] cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}