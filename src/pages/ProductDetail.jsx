import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import { useWishlist } from '../contexts/WishlistContext'
import Gallery from '../components/product/Gallery'
import ProductInfo from '../components/product/ProductInfo'
import PurchasePanel from '../components/product/PurchasePanel'
import ProductAccordion from '../components/product/ProductAccordion'
import ProductReviews from '../components/product/ProductReviews'
import RelatedProducts from '../components/product/RelatedProducts'
import { formatPrice } from '../utils/format'
import SeoHead from '../components/SeoHead'
import { getProductImage } from '../utils/productImages'

export default function ProductDetail() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams()
  const { products, loading, getBySlug } = useProducts()
  const product = getBySlug(slug)
  const isRTL = i18n.language === 'fa'

  if (loading && !product) {
    return (
      <div className="min-h-screen bg-white py-20 px-6" dir="rtl">
        <div className="max-w-[1600px] mx-auto grid gap-14 lg:grid-cols-[1fr_1fr]">
          <div className="aspect-square max-h-[460px] animate-pulse rounded-[6px] bg-[#ECECEC]" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#ECECEC]" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#ECECEC]" />
            <div className="h-24 w-full animate-pulse rounded bg-[#ECECEC]" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white py-20 px-6" dir="rtl">
        <div className="max-w-[800px] mx-auto text-center">
          <h1 className="text-[24px] font-normal text-black mb-6">محصول پیدا نشد</h1>
          <p className="text-black mb-8">The product you're looking for doesn't exist.</p>
          <Link
            to="/all-products"
            className="inline-flex items-center justify-center w-[104px] h-[38px] rounded-full border-[1.5px] border-black text-[11px] font-bold uppercase hover:bg-black hover:text-white transition-colors"
          >
            {t('allProducts.browseProducts')}
          </Link>
        </div>
      </div>
    )
  }

  const productTitle = product.nameFa
    ? `${product.nameFa} | ${product.name || t(product.nameKey)} | کفش لاچین`
    : `${product.name || t(product.nameKey)} | کفش لاچین`
  const productImage = getProductImage(product)
  const productDescription =
    product.description ||
    `خرید آنلاین ${product.nameFa || product.name || t(product.nameKey)} با ضمانت کیفیت و ارسال به سراسر کشور از فروشگاه کفش لاچین.`
  const hasStock = Array.isArray(product.sizes)
    ? product.sizes.some((s) => (typeof s === 'object' ? (s.stock ?? 0) > 0 : true))
    : true

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      <SeoHead
        title={productTitle}
        description={productDescription}
        canonicalPath={`/product/${product.slug}`}
        ogType="product"
        ogImage={productImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: product.nameFa ? `${product.nameFa} (${product.name})` : product.name,
              image: productImage ? [productImage] : undefined,
              description: productDescription,
              sku: product.slug,
              brand: {
                '@type': 'Brand',
                name: product.brand || 'Lachin Shoes',
              },
              offers: {
                '@type': 'Offer',
                url: `https://lachinshoes.ir/product/${product.slug}`,
                priceCurrency: 'IRR',
                price: Number(product.price || 0) * 10,
                availability: hasStock
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'خانه',
                  item: 'https://lachinshoes.ir/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'همه محصولات',
                  item: 'https://lachinshoes.ir/all-products',
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: product.nameFa || product.name || t(product.nameKey),
                  item: `https://lachinshoes.ir/product/${product.slug}`,
                },
              ],
            },
          ],
        }}
      />
      <main className="max-w-[1600px] mx-auto px-[24px] pt-[32px] pb-[80px]">
        <div className="grid gap-14 lg:grid-cols-[1fr_1fr]">
          <div className="lg:self-start lg:max-w-[460px] w-full lg:mx-auto">
            <Gallery product={product} />
          </div>
          <div className="flex flex-col gap-[30px] lg:self-start">
            <ProductInfo product={product} />
            <PurchasePanel product={product} />
            <ProductAccordion product={product} />
          </div>
        </div>

        <ProductReviews product={product} />

        <RelatedProducts product={product} products={products} />
      </main>

      <MobileStickyBar product={product} />
    </div>
  )
}

function MobileStickyBar({ product }) {
  const { t } = useTranslation()
  const { isFavorite, toggleFavorite } = useWishlist()
  const isFav = isFavorite(product?.slug || product?.id)

  return (
    <div className="lg:hidden fixed bottom-0 start-0 end-0 z-50 bg-white border-t border-[#E5E5E5] px-[16px] py-[12px] pb-safe">
      <div className="max-w-[1600px] mx-auto flex flex-col gap-[12px]">
        <div className="flex items-center justify-between text-[14px]">
          <span className="font-semibold text-black">{t('purchasePanel.total')}</span>
          <span className="text-[24px] font-semibold text-black">{formatPrice(product.price)}</span>
        </div>
        {product.totalStock === 0 ? (
          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              disabled
              className="flex-1 h-[48px] rounded-[4px] bg-gray-300 text-white text-[13px] font-medium"
            >
              ناموجود
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(product)}
              aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[4px] border border-[#D9D9D6] bg-white transition-colors hover:border-black active:scale-95"
            >
              <Heart
                size={20}
                strokeWidth={1.75}
                className={isFav ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[#333]'}
              />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              className="flex-1 h-[48px] rounded-[4px] border border-black bg-white text-black text-[13px] font-medium transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              {t('products.addToCart')}
            </button>
            <button
              type="button"
              className="flex-1 h-[48px] rounded-[4px] bg-black text-white text-[13px] font-medium transition-colors hover:bg-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              {t('purchasePanel.buyNow')}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(product)}
              aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[4px] border border-[#D9D9D6] bg-white transition-colors hover:border-black active:scale-95"
            >
              <Heart
                size={20}
                strokeWidth={1.75}
                className={isFav ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[#333]'}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}