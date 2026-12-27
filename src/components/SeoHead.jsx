import { useEffect } from 'react'

const SITE_URL = 'https://lachinshoes.ir'
const DEFAULT_TITLE = 'کفش لاچین | خرید آنلاین کتونی و کفش اسپرت اورجینال'
const DEFAULT_DESC =
  'فروشگاه تخصصی کفش لاچین (Lachin Shoes) در تبریز؛ خرید آنلاین جدیدترین مدل‌های کتونی، کفش پیاده‌روی، رانینگ و اسپرت با ارسال به سراسر کشور و پرداخت اقساطی اسنپ‌پی.'
const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    Object.entries(attrs).forEach(([k, v]) => {
      if (k !== 'content') el.setAttribute(k, v)
    })
    document.head.appendChild(el)
  }
  if (attrs.content !== undefined) {
    el.setAttribute('content', attrs.content)
  }
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export default function SeoHead({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
  ogImage,
  noindex = false,
  jsonLd = null,
}) {
  const fullTitle = title || DEFAULT_TITLE
  const metaDesc = description || DEFAULT_DESC
  const canonicalUrl = canonicalPath.startsWith('http')
    ? canonicalPath
    : `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
  const resolvedImage = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${SITE_URL}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
    : DEFAULT_IMAGE

  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    document.title = fullTitle
    upsertMeta('meta[name="description"]', { name: 'description', content: metaDesc })
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: noindex ? 'noindex, nofollow' : 'index, follow',
    })
    upsertLink('canonical', canonicalUrl)

    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: ogType })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle })
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: metaDesc })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: resolvedImage })

    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle })
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: metaDesc })
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: resolvedImage })

    const existingScript = document.head.querySelector('script[data-seo-jsonld="true"]')
    if (jsonLdString) {
      const scriptEl = existingScript || document.createElement('script')
      scriptEl.type = 'application/ld+json'
      scriptEl.setAttribute('data-seo-jsonld', 'true')
      scriptEl.textContent = jsonLdString
      if (!existingScript) {
        document.head.appendChild(scriptEl)
      }
    } else if (existingScript) {
      existingScript.remove()
    }

    return () => {
      const el = document.head.querySelector('script[data-seo-jsonld="true"]')
      if (el) el.remove()
    }
  }, [fullTitle, metaDesc, canonicalUrl, ogType, resolvedImage, noindex, jsonLdString])

  return null
}
