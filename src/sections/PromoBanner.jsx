import { useTranslation } from 'react-i18next'
import promoBg from '../assets/promo.jpg'
import { useCart } from '../contexts/CartContext'
import FeaturedProductCard from '../components/FeaturedProductCard'
import Marquee from '../components/Marquee'
import { useProducts } from '../context/ProductsContext'

export default function PromoBanner() {
  const { t } = useTranslation()
  const { increment } = useCart()
  const { products } = useProducts()
  const classicComfort =
    products.find((p) => p.slug === 'jordan-4-retro-oxidized-green') || null

  const headline = t('promo.headline')
  const parts = headline.split('تخفیف ')
  const line1 = parts[0] + 'تخفیف'
  const line2 = parts[1] || ''

  return (
    <>
      <section
        className="relative z-10 w-full overflow-hidden max-md:min-h-[640px] h-[560px] md:h-[clamp(620px,85vh,900px)] bg-gradient-to-b from-[#D5D5D0] via-[#DCDBD6] to-[#CFCEC9]"
        style={{ clipPath: 'inset(0)' }}
      >
        <img
          src={promoBg}
          alt=""
          className="md:hidden absolute inset-x-0 top-[175px] w-full h-[270px] object-cover object-center z-0"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)',
          }}
        />
        <img
          src={promoBg}
          alt=""
          className="hidden md:block md:fixed md:inset-0 md:h-screen md:w-full md:object-cover md:object-center z-0"
        />

        <div className="relative md:absolute md:start-5 top-6 md:top-10 px-5 md:px-0 z-10 flex flex-col items-start text-start pointer-events-none">
          <h1
            className="font-extrabold leading-[1.35] tracking-[0] text-black"
            style={{ fontSize: 'clamp(30px, 4.4vw, 72px)' }}
          >
            <span>{line1}</span>
            <br />
            <span>{line2}</span>
          </h1>
          <p className="mt-3 md:mt-[40px] text-[14px] md:text-[16px] font-normal text-black">
            {t('promo.subhead')}
          </p>
          <button className="pill-solid pointer-events-auto w-fit whitespace-nowrap px-[16px] py-[6px] mt-3 md:mt-[14px]">{t('hero.shopNow')}</button>
        </div>

        {/* Floating Featured Product Card */}
        <div className="md:absolute md:end-[110px] md:bottom-[56px] z-40">
          <FeaturedProductCard product={classicComfort} variant="light" />
        </div>
      </section>

      <Marquee text={t('sustainability.headline')} />
    </>
  )
}