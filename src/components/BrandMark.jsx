export default function BrandMark({ className = '', size = 38 }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bm-g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff7ab8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="bm-g2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ff7ab8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#1a152b" />
      <rect x="1" y="1" width="62" height="62" rx="17" stroke="rgba(255,255,255,0.08)" />
      <circle cx="32" cy="32" r="18" stroke="url(#bm-g1)" strokeWidth="2.4" opacity="0.95" />
      <path d="M22 40 L27 24 L32 34 L37 24 L42 40" stroke="url(#bm-g1)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 35 L38.5 35" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
      <circle cx="46.5" cy="18.5" r="2.6" fill="#ff7ab8" />
      <path d="M14 46 C20 42 28 50 36 44 C42 40 48 42 52 38" stroke="url(#bm-g2)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
