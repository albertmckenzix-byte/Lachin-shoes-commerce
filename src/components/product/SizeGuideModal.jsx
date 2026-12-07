import { useEffect, useState } from 'react'
import { X, Ruler, Minus, Plus } from 'lucide-react'
import { cmToSize } from '../../utils/cmToSize'
import { formatNumber } from '../../utils/format'

const MIN_CM = 21.5
const MAX_CM = 31.5

export default function SizeGuideModal({ isOpen, onClose, entries = [], onSelectSize }) {
  const [footLengthCm, setFootLengthCm] = useState(25.5)

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const rawRecommended = cmToSize(footLengthCm)
  const roundedEu = Math.ceil(rawRecommended.eu)
  const recommended = { ...rawRecommended, eu: roundedEu }
  const matchedEntry =
    entries.find((e) => Number(e.eu) === roundedEu && e.available) ||
    entries.find((e) => Math.ceil(Number(e.eu)) === roundedEu && e.available) ||
    entries.find((e) => Number(e.eu) === roundedEu) ||
    entries.find((e) => Math.ceil(Number(e.eu)) === roundedEu)
  const isAvailable = matchedEntry ? matchedEntry.available : false
  const pct = ((footLengthCm - MIN_CM) / (MAX_CM - MIN_CM)) * 100

  const handleStep = (delta) => {
    setFootLengthCm((prev) => {
      const next = Math.max(MIN_CM, Math.min(MAX_CM, Math.round((prev + delta) * 10) / 10))
      return next
    })
  }

  const handleApply = () => {
    if (!isAvailable || !onSelectSize) return
    onSelectSize(matchedEntry.us)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="راهنمای انتخاب سایز کفش"
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5E5E2] bg-white p-5 sm:p-6 shadow-2xl text-start"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute top-4 end-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E5E2] text-[#555] hover:bg-black hover:text-white hover:border-black transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC83D] px-2.5 py-1 text-[11px] font-bold text-[#111] mb-2.5">
          <Ruler size={13} />
          راهنمای هوشمند سایز
        </span>

        <h3 className="text-[19px] font-extrabold text-[#111] mb-1.5">
          پیدا کردن سایز مناسب کفش
        </h3>
        <p className="text-[12px] sm:text-[13px] text-[#666] leading-relaxed mb-5">
          طول پای خود را بر حسب سانتی‌متر با اسلایدر زیر انتخاب کنید تا بهترین سایز کفش (با لحاظ ۰.۵ سانتی‌متر فضای راحتی) به شما پیشنهاد شود.
        </p>

        {/* CM Value & Stepper */}
        <div className="flex items-center justify-between rounded-xl border border-[#ECECE8] bg-[#F7F7F5] px-4 py-3 mb-4">
          <div>
            <div className="text-[11px] text-[#666] mb-0.5">طول پا</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[26px] font-black text-[#111] leading-none">
                {formatNumber(Number(footLengthCm.toFixed(1)))}
              </span>
              <span className="text-[12px] font-medium text-[#666]">سانتی‌متر</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-0.5)}
              aria-label="کاهش طول پا"
              className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white text-[#111] hover:bg-[#111] hover:text-white transition-colors cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              onClick={() => handleStep(0.5)}
              aria-label="افزایش طول پا"
              className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white text-[#111] hover:bg-[#111] hover:text-white transition-colors cursor-pointer"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        {/* Range Slider */}
        <div dir="ltr" className="mb-1.5">
          <input
            dir="ltr"
            type="range"
            min={MIN_CM}
            max={MAX_CM}
            step="0.1"
            value={footLengthCm}
            onChange={(e) => setFootLengthCm(parseFloat(e.target.value))}
            aria-label="طول پا به سانتی‌متر"
            className="size-guide-slider w-full h-2 rounded-full appearance-none cursor-pointer outline-none"
            style={{
              direction: 'ltr',
              background: `linear-gradient(90deg, #111 ${pct}%, #E5E5E2 ${pct}%)`,
            }}
          />
        </div>
        <div dir="ltr" className="flex justify-between text-[11px] text-[#888] mb-5 px-0.5">
          <span>21.5</span>
          <span>24</span>
          <span>26.5</span>
          <span>29</span>
          <span>31.5 cm</span>
        </div>

        {/* Recommended Sizes */}
        <div className="grid grid-cols-3 gap-2.5 mb-3.5">
          <div className="rounded-xl bg-[#111] text-white py-3 px-2 text-center">
            <div className="text-[10px] opacity-75 mb-1">سایز اروپا (EU)</div>
            <div className="text-[20px] font-extrabold">{formatNumber(recommended.eu)}</div>
          </div>
          <div className="rounded-xl border border-[#E5E5E2] bg-[#F7F7F5] text-[#111] py-3 px-2 text-center">
            <div className="text-[10px] text-[#666] mb-1">سایز آمریکا (US)</div>
            <div className="text-[20px] font-extrabold">{formatNumber(recommended.us)}</div>
          </div>
          <div className="rounded-xl border border-[#E5E5E2] bg-[#F7F7F5] text-[#111] py-3 px-2 text-center">
            <div className="text-[10px] text-[#666] mb-1">سایز کفی (CM)</div>
            <div className="text-[20px] font-extrabold">{formatNumber(recommended.cm)}</div>
          </div>
        </div>

        {recommended.isBetweenSizes && (
          <div className="mb-3.5 rounded-xl border border-[#FFE28A] bg-[#FFF9E6] px-3 py-2.5 text-[12px] text-[#6B4F00]">
            اندازه پای شما دقیقاً بین دو سایز است؛ برای راحتی بیشتر، سایز بزرگ‌تر پیشنهاد شده است.
          </div>
        )}

        {entries.length > 0 && !isAvailable && (
          <div className="mb-3.5 rounded-xl border border-[#F5C2C0] bg-[#FDECEA] px-3 py-2.5 text-[12px] text-[#A52A22]">
            سایز پیشنهادی ({formatNumber(recommended.eu)} EU) در حال حاضر برای این محصول ناموجود است.
          </div>
        )}

        <button
          type="button"
          onClick={handleApply}
          disabled={!isAvailable}
          className="w-full h-[44px] rounded-full bg-[#111] text-white text-[13px] font-bold hover:bg-[#333] transition-colors disabled:opacity-40 disabled:cursor-not-allowed mb-5 cursor-pointer"
        >
          {isAvailable
            ? `انتخاب سایز پیشنهادی (EU ${formatNumber(recommended.eu)})`
            : `سایز EU ${formatNumber(recommended.eu)} ناموجود است`}
        </button>

        {/* 3-step measurement guide */}
        <div className="border-t border-[#ECECE8] pt-4">
          <h4 className="text-[12px] font-bold text-[#111] mb-2.5">
            چطور طول پا را دقیق اندازه بگیریم؟
          </h4>
          <div className="grid gap-2 text-[12px] text-[#555]">
            <div className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFEFED] text-[11px] font-bold text-[#111]">
                ۱
              </span>
              <span>پایتان را روی یک برگ کاغذ سفید و کنار دیوار قرار دهید (با جورابی که معمولاً می‌پوشید).</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFEFED] text-[11px] font-bold text-[#111]">
                ۲
              </span>
              <span>پشت پاشنه و نوک بلندترین انگشت را روی کاغذ علامت بزنید.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFEFED] text-[11px] font-bold text-[#111]">
                ۳
              </span>
              <span>فاصله بین دو علامت را با خط‌کش اندازه بگیرید و روی اسلایدر بالا تنظیم کنید.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
