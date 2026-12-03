import { useTranslation } from 'react-i18next'

export default function AnnouncementBar() {
  const { t } = useTranslation()
  const text = t('announcement.freeShipping', { amount: '۵ میلیون تومان' })

  return (
    <div
      dir="ltr"
      className="marquee-container fixed top-0 inset-x-0 z-50 h-[28px] sm:h-[24px] bg-black flex items-center overflow-hidden"
    >
      <div className="marquee-track flex items-center whitespace-nowrap h-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="text-[#F5B731] font-bold uppercase text-[12px] sm:text-[11px] ms-[40px] whitespace-nowrap"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}