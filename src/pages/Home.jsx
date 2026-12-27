import Hero from '../sections/Hero'
import BestSellers from '../sections/BestSellers'
import PromoBanner from '../sections/PromoBanner'
import ShopByCollection from '../sections/ShopByCollection'
import SustainabilityBanner from '../sections/SustainabilityBanner'
import SeoHead from '../components/SeoHead'

export default function Home() {
  return (
    <>
      <SeoHead
        title="کفش لاچین | خرید آنلاین کتونی و کفش اسپرت اورجینال"
        description="فروشگاه تخصصی کفش لاچین (Lachin Shoes) در تبریز؛ خرید آنلاین جدیدترین مدل‌های کتونی، کفش پیاده‌روی، رانینگ و اسپرت با ارسال به سراسر کشور و پرداخت اقساطی اسنپ‌پی."
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'کفش لاچین | Lachin Shoes',
          url: 'https://lachinshoes.ir/',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://lachinshoes.ir/all-products?search={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <Hero />
      <BestSellers />
      <PromoBanner />
      <ShopByCollection />
      <SustainabilityBanner />
    </>
  )
}