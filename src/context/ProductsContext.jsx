import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchProducts, fetchBrands } from '../api/products'
import { brands as defaultBrands } from '../data/brands'

const ProductsContext = createContext(null)

function normalizeProduct(p) {
  const images = Array.isArray(p.images) ? p.images : []
  return {
    ...p,
    category:
      Array.isArray(p.categories) && p.categories.length
        ? p.categories[0]
        : '',
    image: images.length ? images[0].url : null,
    gallery: images
      .map((i) => (typeof i === 'string' ? i : i.url))
      .filter(Boolean),
    reviews: [],
    brand: 'Lachin',
  }
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [brands, setBrands] = useState(defaultBrands)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadBrands = useCallback(async () => {
    try {
      const data = await fetchBrands()
      if (Array.isArray(data) && data.length > 0) {
        setBrands(data)
      }
    } catch {
      // Keep default brands if unreachable
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [data] = await Promise.all([fetchProducts(), loadBrands()])
      setProducts((Array.isArray(data) ? data : []).map(normalizeProduct))
    } catch (err) {
      console.error('Products API error:', err)
      setProducts([])
      setError(err.message || 'خطا در دریافت محصولات')
    } finally {
      setLoading(false)
    }
  }, [loadBrands])

  useEffect(() => {
    load()
  }, [load])

  const getBySlug = useCallback(
    (slug) => products.find((p) => p.slug === slug) || null,
    [products]
  )

  return (
    <ProductsContext.Provider
      value={{ products, brands, loading, error, getBySlug, reload: load, reloadBrands: loadBrands }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider')
  return ctx
}
