import { useTranslation } from 'react-i18next'
import aboutBg from '../assets/images/about.webp'
import WhatWeStandFor from '../sections/WhatWeStandFor'
import FAQ from '../sections/FAQ'
import SeoHead from '../components/SeoHead'

export default function About() {
  const { t } = useTranslation()

  return (
    <>
      <SeoHead
        title="درباره کفش لاچین | فروشگاه تخصصی کتونی در تبریز"
        description="آشنایی با فروشگاه کفش لاچین در تبریز (مرکز خرید مهستان)، ضمانت اصالت و کیفیت کالا، شرایط ارسال با پست پیشتاز و تیپاکس و پاسخ به سوالات متداول."
        canonicalPath="/about"
      />
      {/* Hero image section */}
      <section
        className="relative w-full overflow-hidden min-h-[460px] md:h-[700px] flex flex-col justify-between p-5 pt-8 pb-6 md:block md:p-0"
        style={{
          background: 'linear-gradient(135deg, #2b2926 0%, #161513 100%)',
        }}
        dir="rtl"
      >
        <img
          src={aboutBg}
          alt={t('about.title')}
          className="absolute inset-0 h-full w-full object-cover object-center z-0"
        />
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/55 via-black/20 to-black/45 pointer-events-none" />
        <h1
          className="relative md:absolute md:end-[64px] md:top-[55px] z-10 font-bold leading-[1.2] text-white text-start md:text-end drop-shadow-sm"
          style={{
            fontSize: 'clamp(36px, 5vw, 72px)',
          }}
        >
          {t('about.title')}
        </h1>
        <div className="relative z-20 mt-20 md:mt-0 w-full md:absolute md:start-[66px] md:bottom-[66px] md:w-[420px] bg-[rgba(28,26,24,0.82)] backdrop-blur-md rounded-[6px] p-5 md:p-6 border border-white/10">
          <p className="text-[11px] font-bold uppercase text-[#FFC83D] text-start">{t('about.cardTitle')}</p>
          <p className="mt-3 md:mt-5 text-[13px] md:text-[14px] font-normal text-white/95 text-start leading-[1.85]">
            {t('about.cardText')}
          </p>
        </div>
      </section>

      <WhatWeStandFor />
      <FAQ />
    </>
  )
}