import Image from 'next/image'

type ProductArtProps = {
  name: string
  imageUrl?: string | null
  className?: string
  clearBackground?: boolean
}

function ProductGlyph({ name }: { name: string }) {
  const product = name.toLowerCase()

  if (product.includes('watch')) {
    return (
      <svg viewBox="0 0 180 180" aria-hidden="true" className="h-36 w-36 drop-shadow-xl">
        <path d="M66 10h48l8 35H58l8-35Zm-8 125h64l-8 35H66l-8-35Z" fill="#1e293b" />
        <rect x="45" y="38" width="90" height="105" rx="26" fill="#0f172a" />
        <rect x="53" y="46" width="74" height="89" rx="20" fill="#f1f5f9" />
        <circle cx="90" cy="90" r="25" fill="#145a50" />
        <path
          d="M90 73v19l13 8"
          fill="none"
          stroke="#d7ed8a"
          strokeLinecap="round"
          strokeWidth="5"
        />
      </svg>
    )
  }

  if (product.includes('speaker')) {
    return (
      <svg viewBox="0 0 180 180" aria-hidden="true" className="h-36 w-36 drop-shadow-xl">
        <rect x="48" y="20" width="84" height="140" rx="30" fill="#172033" />
        <rect x="55" y="27" width="70" height="126" rx="25" fill="#26394d" />
        <circle cx="90" cy="90" r="29" fill="#d7ed8a" />
        <circle cx="90" cy="90" r="18" fill="#145a50" />
        <circle cx="90" cy="90" r="6" fill="#f8fafc" />
        <circle cx="90" cy="45" r="3" fill="#cbd5e1" />
        <circle cx="90" cy="135" r="3" fill="#cbd5e1" />
      </svg>
    )
  }

  if (product.includes('keyboard') || product.includes('hub')) {
    return (
      <svg viewBox="0 0 200 160" aria-hidden="true" className="h-36 w-40 drop-shadow-xl">
        <path d="m31 49 138-15 17 67-138 16L31 49Z" fill="#172033" />
        <path d="m40 53 123-13 12 53-123 14-12-54Z" fill="#334155" />
        {Array.from({ length: 5 }, (_, row) =>
          Array.from({ length: 10 }, (_, col) => (
            <rect
              key={`${row}-${col}`}
              x={49 + col * 11 + row * 2}
              y={57 + row * 9}
              width="7"
              height="5"
              rx="1.5"
              fill={row === 3 && col === 4 ? '#d7ed8a' : '#f1f5f9'}
            />
          )),
        )}
        <path d="m67 113 105-11 5 10-105 12-5-11Z" fill="#145a50" />
      </svg>
    )
  }

  if (product.includes('power bank') || product.includes('charger')) {
    return (
      <svg viewBox="0 0 180 180" aria-hidden="true" className="h-36 w-36 drop-shadow-xl">
        <rect x="53" y="23" width="74" height="134" rx="18" fill="#172033" />
        <rect x="60" y="31" width="60" height="118" rx="13" fill="#f8fafc" />
        <path d="M96 48 76 94h17l-8 34 25-49H93l3-31Z" fill="#145a50" />
        <circle cx="90" cy="140" r="3" fill="#94a3b8" />
      </svg>
    )
  }

  if (product.includes('iphone') || product.includes('samsung') || product.includes('phone')) {
    return (
      <svg viewBox="0 0 180 180" aria-hidden="true" className="h-36 w-36 drop-shadow-xl">
        <rect x="55" y="12" width="70" height="156" rx="20" fill="#172033" />
        <rect x="61" y="20" width="58" height="140" rx="16" fill="#dce8df" />
        <rect x="78" y="26" width="24" height="5" rx="2.5" fill="#64748b" />
        <circle cx="90" cy="89" r="31" fill="#145a50" />
        <circle cx="90" cy="89" r="21" fill="#d7ed8a" />
        <path d="M75 100 88 78l9 13 8-11 13 20H75Z" fill="#fff" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 180 180" aria-hidden="true" className="h-36 w-36 drop-shadow-xl">
      <path
        d="M45 95V80a45 45 0 0 1 90 0v15"
        fill="none"
        stroke="#172033"
        strokeLinecap="round"
        strokeWidth="15"
      />
      <rect x="35" y="82" width="28" height="52" rx="13" fill="#145a50" />
      <rect x="117" y="82" width="28" height="52" rx="13" fill="#145a50" />
      <path
        d="M63 120c12 16 42 17 55 0"
        fill="none"
        stroke="#334155"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <circle cx="49" cy="108" r="5" fill="#d7ed8a" />
      <circle cx="131" cy="108" r="5" fill="#d7ed8a" />
    </svg>
  )
}

export default function ProductArt({
  name,
  imageUrl,
  className = '',
  clearBackground = false,
}: ProductArtProps) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${
        clearBackground
          ? 'bg-transparent'
          : 'bg-[radial-gradient(ellipse_at_50%_45%,#ffffff_0%,#e8efe7_55%,#dce7df_100%)]'
      } ${className}`}
      aria-label={imageUrl ? undefined : name}
      role={imageUrl ? undefined : 'img'}
    >
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/80" />
      <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full border border-white/80" />
      {imageUrl ? (
        <div className="absolute inset-7 z-10">
          <Image
            src={imageUrl}
            alt={name}
            fill
            unoptimized
            className={`object-contain ${clearBackground ? '' : 'mix-blend-multiply'}`}
          />
        </div>
      ) : (
        <div className="relative z-10">
          <ProductGlyph name={name} />
        </div>
      )}
      {!clearBackground && (
        <span className="absolute bottom-4 left-5 z-20 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-950/45">
          Nova essentials
        </span>
      )}
    </div>
  )
}
