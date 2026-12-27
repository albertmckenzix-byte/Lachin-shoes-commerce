import { RefreshCw } from 'lucide-react'

export default function CaptchaField({
  image,
  code,
  onCodeChange,
  onRefresh,
  loading = false,
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-neutral-800 mb-1.5 text-start">
        کد امنیتی
      </label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          maxLength={6}
          required
          placeholder="کد تصویر"
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          className="flex-1 min-w-0 h-11 bg-transparent border border-neutral-300 rounded-xl px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all font-mono text-center tracking-widest"
        />
        <div className="relative flex items-center shrink-0 h-11 rounded-xl border border-neutral-300 bg-[#F4F4F2] overflow-hidden">
          {image ? (
            <img
              src={image}
              alt="کد امنیتی"
              className="h-full w-[132px] object-contain select-none"
              draggable={false}
            />
          ) : (
            <div className="w-[132px] h-full flex items-center justify-center text-[11px] text-neutral-400">
              ...
            </div>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="دریافت کد امنیتی جدید"
            aria-label="دریافت کد امنیتی جدید"
            className="h-full px-2.5 border-r border-neutral-200 text-neutral-600 hover:text-black hover:bg-neutral-200/60 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  )
}
