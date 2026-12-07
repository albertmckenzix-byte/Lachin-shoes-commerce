import { useTranslation } from 'react-i18next'
import { useCart } from '../../contexts/CartContext'
import { useProducts } from '../../context/ProductsContext'
import { formatNumber } from '../../utils/format'
import { Link } from 'react-router-dom'
import OrderSummary from './OrderSummary'
import { getProductImage } from '../../utils/productImages'
import { getEuSize } from '../../data/sizes'

export default function ShoppingBag({ promoCode, setPromoCode, discount, setDiscount, selectedDelivery, total, isPayDisabled, hideTitle = false, idPrefix }) {
  const { t } = useTranslation()
  const { items, count, subtotal, removeItem, updateQuantity } = useCart()
  const { products } = useProducts()

  if (items.length === 0) {
    return (
      <div className="lg:sticky lg:top-24">
        <div className="bg-gray-50 p-6 rounded-[4px] text-center py-12">
          <p className="text-[24px] font-normal text-black leading-[1.3] mb-6">{t('checkout.bagEmpty')}</p>
          <Link to="/all-products" className="inline-flex items-center justify-center w-full sm:w-auto h-[44px] px-6 rounded-full border border-black text-[11px] font-semibold hover:bg-black hover:text-white transition-colors">
            {t('checkout.browseProducts')}
          </Link>
        </div>
      </div>
    )
  }

  const getProduct = (id) => products.find((p) => p.id === id)

  return (
    <div className="lg:sticky lg:top-24">
      <div className="bg-white">
        {!hideTitle && (
          <h2 className="text-[24px] font-normal text-black leading-[1.3] mb-1">
          {t('checkout.shoppingBag')} ({formatNumber(count)})
        </h2>
        )}

        <div className="space-y-0">
          {items.map((item, index) => {
            const product = getProduct(item.productId)
            if (!product) return null

            const sizeEntry = Array.isArray(product.sizes)
              ? product.sizes.find((s) => Number(s.us) === Number(item.size))
              : null
            const exceedsStock = sizeEntry
              ? item.quantity > sizeEntry.stock
              : false

            return (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="border-b border-[#BDBDBD] pt-[8px] pb-[24px]">
                <div className="flex gap-4">
                  <div className="w-[52px] h-[62px] bg-[#E9E9E9] flex-shrink-0 overflow-hidden relative" aria-hidden="true">
                    {getProductImage(product) ? (
                      <img
                        src={getProductImage(product)}
                        alt=""
                        className="w-full h-full object-contain p-2 mix-blend-multiply"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#E9E9E9]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[13px] font-semibold text-black leading-[1.3] truncate">
                        {product.nameFa || product.name || t(product.nameKey)}
                      </p>
                      {product.nameFa && product.name && (
                        <span dir="ltr" className="text-[11px] text-[#666] shrink-0">
                          {product.name}
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-1.5 text-[11px] leading-[1.4]">
                      <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                        <span className="text-[#8a8a8a]">{t('checkout.size')}: </span>
                        <span className="text-black font-medium">
                          {formatNumber(sizeEntry?.eu ?? getEuSize(Number(item.size)) ?? item.size ?? 'M')}
                        </span>
                        <span className="text-[#8a8a8a] ms-1 sm:ms-2">{t('checkout.color')}: </span>
                        <span className="text-black">{item.color || 'Black'}</span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                        <span className="text-[#8a8a8a] text-[11px] sm:text-[12px]">{t('checkout.quantity')}: </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] border border-[#BDBDBD] text-black text-[14px] sm:text-[15px] flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-none cursor-pointer"
                          aria-label={t('checkout.quantity') + ' ' + t('checkout.remove')}
                        >
                          −
                        </button>
                        <span className="w-[20px] sm:w-[28px] text-center text-[12px] sm:text-[13px] font-medium text-black">{formatNumber(item.quantity)}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)}
                          className="w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] border border-[#BDBDBD] text-black text-[14px] sm:text-[15px] flex items-center justify-center hover:bg-gray-100 rounded-none cursor-pointer"
                          aria-label={t('checkout.quantity') + ' ' + t('checkout.add')}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    {exceedsStock && (
                      <p className="mt-1 text-[11px] text-[#B3261E]">
                        موجودی این سایز کافی نیست
                      </p>
                    )}
                    <button
                      onClick={() => removeItem(item.productId, item.size, item.color)}
                      className="mt-2 text-[11px] text-gray-500 underline hover:text-black"
                    >
                      {t('checkout.remove')}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <OrderSummary
          subtotal={subtotal}
          selectedDelivery={selectedDelivery}
          discount={discount}
          promoCode={promoCode}
          setPromoCode={setPromoCode}
          setDiscount={setDiscount}
          idPrefix={idPrefix || (hideTitle ? 'mobile' : 'desktop')}
        />
      </div>
    </div>
  )
}