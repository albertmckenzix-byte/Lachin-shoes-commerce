import { Trans, useTranslation } from 'react-i18next'

export default function AnnouncementBar() {
  const { i18n } = useTranslation()
  const isRTL = i18n.language === 'fa'

  return (
    <div
      dir="ltr"
      className="marquee-container fixed top-0 inset-x-0 z-50 h-[28px] sm:h-[24px] bg-black flex items-center overflow-hidden"
    >
      <div className="marquee-track flex items-center whitespace-nowrap h-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            dir={isRTL ? 'rtl' : 'ltr'}
            className="text-[#F5B731] font-bold uppercase text-[12px] sm:text-[11px] ms-[40px] whitespace-nowrap"
          >
            <Trans
              i18nKey="announcement.snappPayActive"
              components={{ 1: <span className="text-[#2F7BFF] mx-1" /> }}
            />
          </span>
        ))}
      </div>
    </div>
  )
}