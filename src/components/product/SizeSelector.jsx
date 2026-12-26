import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Ruler } from 'lucide-react'
import { sizeTable } from '../../data/sizes'
import { formatNumber } from '../../utils/format'
import SizeGuideModal from './SizeGuideModal'

export default function SizeSelector({ product, selectedUsSize, onSizeChange, showError, errorRef }) {
  const { t } = useTranslation()
  const [activeSystem, setActiveSystem] = useState('eu')
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  const apiSizes = Array.isArray(product.sizes) ? product.sizes : []
  const apiByUs = new Map(apiSizes.map((s) => [Number(s.us), s]))
  const baseUsSet = new Set(sizeTable.map((s) => s.us))

  const entries = [
    ...sizeTable.map((s) => {
      const apiMatch = apiByUs.get(s.us)
      if (apiMatch) {
        return {
          us: Number(apiMatch.us),
          eu: Number(apiMatch.eu),
          cm: Number(apiMatch.cm),
          stock: apiMatch.stock || 0,
          available: apiMatch.available !== false && (apiMatch.stock || 0) > 0,
        }
      }
      return {
        us: s.us,
        eu: s.eu,
        cm: s.cm,
        stock: 0,
        available: apiSizes.length ? false : (product.availableSizes || []).includes(s.us),
      }
    }),
    ...apiSizes
      .filter((s) => !baseUsSet.has(Number(s.us)))
      .map((s) => ({
        us: Number(s.us),
        eu: Number(s.eu),
        cm: Number(s.cm),
        stock: s.stock || 0,
        available: s.available !== false && (s.stock || 0) > 0,
      })),
  ]
    .filter((entry) => Number.isInteger(entry.eu))
    .sort((a, b) => a.us - b.us)

  const systems = [
    { key: 'us', label: t('purchasePanel.sizeSystems.us') },
    { key: 'eu', label: t('purchasePanel.sizeSystems.eu') },
    { key: 'cm', label: t('purchasePanel.sizeSystems.cm') },
  ]

  const getDisplayValue = (entry) => formatNumber(entry[activeSystem])

  const handleSizeClick = (entry) => {
    if (!entry.available) return
    onSizeChange(entry.us)
  }

  const selectedEntry = entries.find(
    (e) => Number(selectedUsSize) === e.us
  )
  const lowStock =
    selectedEntry && selectedEntry.stock !== null && selectedEntry.stock > 0 && selectedEntry.stock <= 3
      ? selectedEntry.stock
      : null

  return (
    <div className="mt-[30px]">
      <h3 className="text-[18px] font-semibold text-black mb-[14px]">
        {t('purchasePanel.sizeChart')}
      </h3>

      <div className="flex flex-wrap items-center gap-3 mb-[18px]">
        <div className="inline-flex items-center gap-[3px] p-[3px] bg-[#F3F3F3] rounded-full" role="radiogroup" aria-label={t('purchasePanel.sizeSystemLabel')}>
          {systems.map((system) => (
            <button
              key={system.key}
              type="button"
              role="radio"
              aria-checked={activeSystem === system.key}
              onClick={() => setActiveSystem(system.key)}
              className={`px-[14px] py-[4px] text-[12px] font-medium rounded-full transition-all duration-200 ${
                activeSystem === system.key
                  ? 'bg-white text-black shadow-sm'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              {system.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowSizeGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D9D9D6] bg-[#FAFAF8] px-3 py-1.5 text-[12px] font-medium text-[#111] hover:border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          <Ruler size={14} />
          <span>راهنمای انتخاب سایز</span>
        </button>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-[10px] max-w-[650px]">
        {entries.map((entry) => {
          const displayValue = getDisplayValue(entry)
          const isSelected = Number(selectedUsSize) === entry.us

          return (
            <button
              key={entry.us}
              type="button"
              onClick={() => handleSizeClick(entry)}
              disabled={!entry.available}
              className={`w-full h-[36px] rounded-full border text-[13px] font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${
                isSelected
                  ? 'bg-black text-white border-black'
                  : entry.available
                  ? 'bg-white text-black border-[#EDEDED] hover:border-black hover:bg-gray-50'
                  : 'bg-white text-gray-400 border-[#EDEDED] line-through cursor-not-allowed'
              }`}
              aria-pressed={isSelected}
              aria-disabled={!entry.available}
              aria-label={`${t('purchasePanel.sizeLabel')} ${displayValue}`}
            >
              {displayValue}
            </button>
          )
        })}
      </div>

      {lowStock !== null && (
        <p className="mt-[8px] text-[12px] text-[#B36B00]">
          فقط {formatNumber(lowStock)} جفت باقی مانده
        </p>
      )}

      {showError && (
        <p ref={errorRef} className="mt-[8px] text-[12px] text-red-600" role="alert">
          {t('purchasePanel.selectSizeError')}
        </p>
      )}

      <SizeGuideModal
        isOpen={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        entries={entries}
        onSelectSize={(us) => onSizeChange(us)}
      />
    </div>
  )
}
