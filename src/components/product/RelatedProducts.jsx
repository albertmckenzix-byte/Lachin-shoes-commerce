import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getProductImage } from '../../utils/productImages'

function RelatedProductCard({ item, t }) {
  const imageUrl = getProductImage(item)
  const displayName = item.name || t(item.nameKey)

  return (
    <Link to={`/product/${item.slug}`} className="block group no-underline">
      <div className="relative aspect-[0.9/1] bg-[#F7F7F7] overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={displayName}
            className="w-full h-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#F2F2F2] to-[#FAFAFA]" />
        )}
      </div>
      <div className="mt-[14px] flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5 text-center">
        <h3 className="text-[15px] font-normal text-black">
          {item.nameFa || displayName}
        </h3>
        {item.nameFa && item.name && (
          <>
            <span className="text-[#999] text-[14px]" aria-hidden="true">|</span>
            <span dir="ltr" className="text-[15px] font-bold text-black">
              {item.name}
            </span>
          </>
        )}
      </div>
    </Link>
  )
}

export default function RelatedProducts({ product, products }) {
  const { t } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartRef = useRef(null)

  const sameCategory = products.filter(
    (p) => p.id !== product.id && p.category === product.category
  )
  const otherProducts = products.filter(
    (p) => p.id !== product.id && p.category !== product.category
  )
  const relatedProducts = [...sameCategory, ...otherProducts].slice(0, 4)
  const count = relatedProducts.length
  const currentIndex = count > 0 ? activeIndex % count : 0

  useEffect(() => {
    setActiveIndex(0)
  }, [product?.id])

  useEffect(() => {
    if (count <= 1) return undefined
    const timer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % count)
    }, 7000)
    return () => clearTimeout(timer)
  }, [count, currentIndex])

  if (count === 0) return null

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || count <= 1 || e.changedTouches.length === 0) return
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y
    touchStartRef.current = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        setActiveIndex((prev) => (prev + 1) % count)
      } else {
        setActiveIndex((prev) => (prev - 1 + count) % count)
      }
    }
  }

  return (
    <section className="mt-[90px] w-full" aria-label={t('relatedProducts.label')}>
      <h2 className="text-[28px] font-semibold text-black leading-[1.4]" style={{ fontSize: 'clamp(24px, 2.5vw, 28px)' }}>
        {t('relatedProducts.title')}
      </h2>

      {/* Mobile: single card with smooth fade & touch swipe, auto-switching every 7 seconds */}
      <div
        className="mt-[28px] sm:hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative">
          {relatedProducts.map((p, idx) => {
            const isActive = idx === currentIndex
            return (
              <div
                key={p.id}
                aria-hidden={!isActive}
                className={`transition-opacity duration-700 ease-in-out ${
                  isActive
                    ? 'relative opacity-100 z-10 pointer-events-auto'
                    : 'absolute inset-0 opacity-0 z-0 pointer-events-none'
                }`}
              >
                <RelatedProductCard item={p} t={t} />
              </div>
            )
          })}
        </div>
        {count > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {relatedProducts.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`محصول پیشنهادی ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? 'w-5 bg-black' : 'w-2 bg-black/25'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tablet & Desktop: multi-column grid */}
      <div className="mt-[28px] hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
        {relatedProducts.map((p) => (
          <RelatedProductCard key={p.id} item={p} t={t} />
        ))}
      </div>
    </section>
  )
}