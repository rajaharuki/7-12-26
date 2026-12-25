import React from "react"

/** Tiny flat botanical compass diamond used as a quiet editorial rule mark. */
export function OrnamentMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9ZM12 21c-2-3-2-6 0-9 2 3 2 6 0 9ZM3 12c3-2 6-2 9 0-3 2-6 2-9 0ZM21 12c-3 2-6 2-9 0 3-2 6-2 9 0Z" />
    </svg>
  )
}

/** Tactile dusty-rose wax seal with debossed monogram. */
export function WaxSealSvg({ letter = "U" }: { letter?: string }) {
  return (
    <svg viewBox="0 0 88 88" width="68" height="68" aria-hidden="true">
      <defs>
        <radialGradient id="ap-seal-grad" cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#b9726d" />
          <stop offset="60%" stopColor="#944d49" />
          <stop offset="100%" stopColor="#693330" />
        </radialGradient>
      </defs>
      <path
        d="M44 4 C54 3 62 7 69 12 C76 17 82 26 83 36 C84 46 82 58 76 67 C70 76 59 83 47 84 C35 85 24 81 16 73 C8 65 4 54 4 42 C4 30 9 19 18 12 C26 6 35 4 44 4 Z"
        fill="url(#ap-seal-grad)"
      />
      <circle cx="44" cy="44" r="27" fill="none" stroke="rgba(255,238,230,0.28)" strokeWidth="1.2" />
      <circle cx="44" cy="44" r="25" fill="none" stroke="rgba(48,18,16,0.34)" strokeWidth="1.6" />
      <text
        x="44"
        y="53"
        textAnchor="middle"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="28"
        fontWeight="500"
        fill="rgba(252,244,238,0.9)"
      >
        {letter.slice(0, 1).toUpperCase()}
      </text>
    </svg>
  )
}

/** Judul yang muncul huruf per huruf. Kata tetap utuh saat pindah baris. */
export function Rise({ text }: { text: string }) {
  let n = 0
  return (
    <span aria-label={text} role="text">
      {text.split(" ").map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && " "}
          <span className="ap-word" aria-hidden="true">
            {Array.from(word).map((ch, i) => (
              <span key={i} className="ap-char" style={{ animationDelay: `${150 + n++ * 35}ms` }}>
                {ch}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </span>
  )
}

/** Hati kecil yang melayang naik. */
export function FloatingHearts() {
  return (
    <div className="ap-hearts" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ left: `${16 + i * 17}%`, animationDelay: `${i * 1.3}s` }}>
          ♥
        </span>
      ))}
    </div>
  )
}
