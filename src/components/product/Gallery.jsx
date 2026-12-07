import { useState, useCallback, useRef } from 'react'
import { getProductGallery } from '../../utils/productImages'

const LENS_SIZE = 150
const ZOOM_SCALE = 2.2

export default function Gallery({ product }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const [mobileZoomActive, setMobileZoomActive] = useState(false)
  const [lensState, setLensState] = useState({ x: 160, y: 160, width: 340, height: 340 })
  const holdTimerRef = useRef(null)
  const touchStartPosRef = useRef({ x: 0, y: 0 })

  const images = getProductGallery(product)

  const updateLensPosition = useCallback((clientX, clientY, target) => {
    const rect = target.getBoundingClientRect()
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left))
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top))
    setLensState({ x, y, width: rect.width, height: rect.height })
  }, [])

  const handleMouseMove = useCallback((e) => {
    updateLensPosition(e.clientX, e.clientY, e.currentTarget)
  }, [updateLensPosition])

  const handleTouchStart = useCallback((e) => {
    const touch = e.touches?.[0]
    if (!touch) return
    const target = e.currentTarget
    const clientX = touch.clientX
    const clientY = touch.clientY
    touchStartPosRef.current = { x: clientX, y: clientY }
    clearTimeout(holdTimerRef.current)
    holdTimerRef.current = setTimeout(() => {
      updateLensPosition(clientX, clientY, target)
      setMobileZoomActive(true)
    }, 180)
  }, [updateLensPosition])

  const handleTouchMove = useCallback((e) => {
    const touch = e.touches?.[0]
    if (!touch) return
    if (!mobileZoomActive) {
      const dx = Math.abs(touch.clientX - touchStartPosRef.current.x)
      const dy = Math.abs(touch.clientY - touchStartPosRef.current.y)
      if (dx > 8 || dy > 8) {
        clearTimeout(holdTimerRef.current)
      }
      return
    }
    updateLensPosition(touch.clientX, touch.clientY, e.currentTarget)
  }, [mobileZoomActive, updateLensPosition])

  const handleTouchEnd = useCallback(() => {
    clearTimeout(holdTimerRef.current)
    setMobileZoomActive(false)
  }, [])

  const handleThumbnailClick = useCallback((index) => {
    setActiveIndex(index)
  }, [])

  const handleKeyDown = useCallback(
    (e, index) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setActiveIndex(index)
      }
    },
    []
  )

  const thumbnails = images.slice(0, 4)

  const showLens = isZoomed || mobileZoomActive
  const lensTopOffset = mobileZoomActive ? 80 : 0

  return (
    <div className="w-full lg:sticky lg:top-6 lg:self-start">
      <div
        className={`relative aspect-square max-h-[460px] bg-[#F7F7F7] sm:cursor-none ${mobileZoomActive ? 'touch-none' : ''}`}
        style={{ background: '#F7F7F7' }}
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {images[activeIndex] ? (
          <>
            <img
              src={images[activeIndex]}
              alt=""
              className="w-full h-full object-contain p-6 mix-blend-multiply select-none"
            />
            {showLens && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full overflow-hidden border-2 border-black/80 bg-[#F7F7F7] shadow-[0_10px_30px_rgba(0,0,0,0.22)] z-20"
                style={{
                  width: `${LENS_SIZE}px`,
                  height: `${LENS_SIZE}px`,
                  left: `${lensState.x - LENS_SIZE / 2}px`,
                  top: `${lensState.y - LENS_SIZE / 2 - lensTopOffset}px`,
                }}
              >
                <img
                  src={images[activeIndex]}
                  alt=""
                  className="max-w-none object-contain mix-blend-multiply select-none"
                  style={{
                    position: 'absolute',
                    width: `${lensState.width * ZOOM_SCALE}px`,
                    height: `${lensState.height * ZOOM_SCALE}px`,
                    padding: `${24 * ZOOM_SCALE}px`,
                    left: `${-(lensState.x * ZOOM_SCALE - LENS_SIZE / 2)}px`,
                    top: `${-(lensState.y * ZOOM_SCALE - LENS_SIZE / 2)}px`,
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#F2F2F2] to-[#FAFAFA]" />
        )}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {thumbnails.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleThumbnailClick(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative aspect-square bg-[#F7F7F7] overflow-hidden transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${
              idx === activeIndex ? 'border border-black' : 'border border-transparent'
            }`}
            aria-label={`Thumbnail ${idx + 1}`}
            aria-current={idx === activeIndex ? 'true' : 'false'}
          >
            {img ? (
              <img
                src={img}
                alt=""
                className="w-full h-full object-contain p-2 mix-blend-multiply"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-[#F2F2F2] to-[#FAFAFA]" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}