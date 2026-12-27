import base64
import hashlib
import hmac
import secrets
from django.conf import settings
from django.core.cache import cache
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner

CAPTCHA_TTL_SECONDS = 300
CAPTCHA_SALT = "shop.auth.captcha.v2"
_SIGNER = TimestampSigner(salt=CAPTCHA_SALT)

_PERSIAN_ARABIC_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


def normalize_captcha_code(value: str) -> str:
    if not isinstance(value, str):
        return ""
    return value.translate(_PERSIAN_ARABIC_DIGITS).strip()


def _hash_answer(nonce: str, code: str) -> str:
    key = settings.SECRET_KEY.encode("utf-8")
    msg = f"{nonce}:{code}".encode("utf-8")
    return hmac.new(key, msg, hashlib.sha256).hexdigest()[:32]


def _build_svg(code: str) -> str:
    width = 156
    height = 48
    lines = []
    stroke_colors = ("#9CA3AF", "#6B7280", "#A3A3A3", "#78716C")
    for _ in range(4):
        x1 = secrets.randbelow(20)
        y1 = 6 + secrets.randbelow(height - 12)
        cx = 40 + secrets.randbelow(width - 80)
        cy = 4 + secrets.randbelow(height - 8)
        x2 = width - secrets.randbelow(20)
        y2 = 6 + secrets.randbelow(height - 12)
        color = stroke_colors[secrets.randbelow(len(stroke_colors))]
        lines.append(
            f'<path d="M {x1} {y1} Q {cx} {cy} {x2} {y2}" '
            f'stroke="{color}" stroke-width="1.3" fill="none" opacity="0.7"/>'
        )

    dots = []
    for _ in range(18):
        cx = 4 + secrets.randbelow(width - 8)
        cy = 4 + secrets.randbelow(height - 8)
        r = 1 + (secrets.randbelow(2) * 0.5)
        dots.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#9CA3AF" opacity="0.65"/>')

    text_colors = ("#111827", "#1F2937", "#0F172A", "#27272A")
    chars = []
    for idx, ch in enumerate(code):
        x = 18 + idx * 27 + secrets.randbelow(5)
        y = 32 + secrets.randbelow(6) - 2
        angle = secrets.randbelow(29) - 14
        size = 22 + secrets.randbelow(5)
        color = text_colors[secrets.randbelow(len(text_colors))]
        chars.append(
            f'<text x="{x}" y="{y}" font-family="monospace, sans-serif" '
            f'font-size="{size}" font-weight="700" fill="{color}" '
            f'transform="rotate({angle} {x} {y})">{ch}</text>'
        )

    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-label="کد امنیتی">'
        f'<rect width="100%" height="100%" rx="10" fill="#F4F4F2"/>'
        f'{"".join(lines)}'
        f'{"".join(dots)}'
        f'{"".join(chars)}'
        f"</svg>"
    )
    encoded = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{encoded}"


def create_captcha() -> dict:
    code = "".join(str(secrets.randbelow(10)) for _ in range(5))
    nonce = secrets.token_urlsafe(12)
    digest = _hash_answer(nonce, code)
    token = _SIGNER.sign(f"{nonce}|{digest}")
    return {
        "token": token,
        "image": _build_svg(code),
        "expiresIn": CAPTCHA_TTL_SECONDS,
    }


def verify_captcha(token: str, user_code: str) -> tuple[bool, str | None]:
    if not token or not isinstance(token, str):
        return False, "لطفاً کد امنیتی را وارد کنید."
    normalized = normalize_captcha_code(user_code)
    if not normalized:
        return False, "لطفاً کد امنیتی را وارد کنید."

    try:
        raw = _SIGNER.unsign(token, max_age=CAPTCHA_TTL_SECONDS)
        nonce, expected_digest = raw.split("|", 1)
    except SignatureExpired:
        return False, "کد امنیتی منقضی شده است. لطفاً کد جدید دریافت کنید."
    except (BadSignature, ValueError, TypeError):
        return False, "کد امنیتی نامعتبر است. لطفاً کد جدید دریافت کنید."

    if not nonce or not expected_digest:
        return False, "کد امنیتی نامعتبر است."

    # Single-use: consume nonce immediately on verification attempt to prevent brute-force/replay
    if not cache.add(f"auth_captcha_used:{nonce}", True, timeout=CAPTCHA_TTL_SECONDS):
        return False, "کد امنیتی قبلاً استفاده شده است. لطفاً کد جدید دریافت کنید."

    actual_digest = _hash_answer(nonce, normalized)
    if not hmac.compare_digest(expected_digest, actual_digest):
        return False, "کد امنیتی وارد شده اشتباه است."

    return True, None
