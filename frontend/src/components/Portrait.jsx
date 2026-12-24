import { useId } from 'react'

const INK = '#10194a'

const DOG_EARS = {
  pricked: 'M52 84 L46 30 Q48 22 56 26 L96 54 Z',
  folded: 'M54 74 C46 58 48 44 56 40 C70 36 84 42 92 52 C80 56 72 64 66 80 C62 86 57 82 54 74 Z',
  floppy: 'M70 54 C44 48 28 74 30 108 C31 126 48 130 54 114 C58 100 62 88 76 70 Z',
  long: 'M68 58 C42 54 28 84 27 124 C27 150 50 154 56 134 C60 116 60 94 76 74 Z',
}

const CAT_EARS = {
  pricked: 'M50 92 L46 36 Q48 28 56 32 L98 58 Z',
  folded: 'M52 84 C46 66 50 52 60 50 C74 48 86 54 92 62 C78 64 68 72 62 84 Z',
}

const HEADS = {
  DOG: 'M100 44 C134 44 151 68 151 99 C151 136 128 160 100 160 C72 160 49 136 49 99 C49 68 66 44 100 44 Z',
  CAT: 'M100 52 C139 52 157 78 157 106 C157 139 131 157 100 157 C69 157 43 139 43 106 C43 78 61 52 100 52 Z',
}

/**
 * Draws a pet from its breed (shape and coat) and temperament (expression):
 * energy opens the eyes and mouth, playfulness tilts the head, sociability widens the
 * pupils and assertiveness lowers the brows.
 */
export default function Portrait({ breed, temperament, collar = '#2746e8', title }) {
  const clip = useId()
  const cat = breed.species === 'CAT'
  const { energy, playfulness, sociability, assertiveness } = temperament
  const { coat, accent, marking } = breed

  const head = HEADS[breed.species]
  const ear = (cat ? CAT_EARS : DOG_EARS)[breed.ears]
  const earsInFront = !cat && breed.ears !== 'pricked'
  const earColor = marking === 'points' || (marking === 'mask' && breed.ears === 'folded') ? accent : coat
  const eyeY = cat ? 104 : 98
  const eyeX = cat ? 25 : 22
  const lid = Math.max(0, 3 - energy) * 5.5
  const tongue = Math.max(0, energy - 3) / 2
  const pupil = 0.8 + sociability * 0.08

  const ears = (
    <g>
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? 'translate(200 0) scale(-1 1)' : undefined}>
          <path d={ear} fill={earColor} />
          {earsInFront && <path d={ear} fill={INK} opacity="0.14" />}
          {breed.ears === 'pricked' && (
            <path d={ear} fill={marking === 'points' ? coat : accent} opacity="0.55"
              transform="translate(27 27) scale(0.6)" />
          )}
        </g>
      ))}
    </g>
  )

  return (
    <svg className="portrait" viewBox="0 0 200 200" role={title ? 'img' : undefined} aria-label={title}
      aria-hidden={title ? undefined : true}>
      <path d="M26 202 C28 166 62 148 100 148 C138 148 172 166 174 202 Z" fill={coat} />
      <path d="M72 202 C74 176 84 164 100 164 C116 164 126 176 128 202 Z" fill={accent} opacity="0.85" />
      <path d="M52 160 Q100 190 148 160 L152 170 Q100 203 48 170 Z" fill={collar} />

      <g className="portrait-head" style={{ transform: `rotate(${(playfulness - 1) * 2.5}deg)` }}>
        {!earsInFront && ears}
        <clipPath id={clip}><path d={head} /></clipPath>
        <path d={head} fill={coat} />
        <g clipPath={`url(#${clip})`}><Marking marking={marking} accent={accent} cat={cat} /></g>
        {earsInFront && ears}

        {cat ? (
          <>
            <ellipse cx="90" cy="129" rx="14" ry="11" fill={accent} />
            <ellipse cx="110" cy="129" rx="14" ry="11" fill={accent} />
          </>
        ) : (
          <path d="M100 104 C120 104 131 118 131 132 C131 148 117 156 100 156 C83 156 69 148 69 132 C69 118 80 104 100 104 Z"
            fill={accent} />
        )}

        {[-1, 1].map((side) => (
          <Eye key={side} x={100 + side * eyeX} y={eyeY} side={side} cat={cat} lid={lid} pupil={pupil}
            lidColor={marking === 'points' || marking === 'mask' ? accent : coat}
            brow={(assertiveness - 3) * 9} dark={isDark(coat)} />
        ))}

        <g className="portrait-tongue" style={{ transform: `scaleY(${tongue})` }}>
          <path d={cat ? 'M95 131 H105 V138 A5 5 0 0 1 95 138 Z' : 'M91 135 H109 V150 A9 9 0 0 1 91 150 Z'} fill="#f08aa0" />
        </g>
        <Snout cat={cat} dark={isDark(accent)} />
      </g>
    </svg>
  )
}

function Eye({ x, y, side, cat, lid, pupil, lidColor, brow, dark }) {
  const clip = useId()
  const r = cat ? 11 : 8.5
  return (
    <g>
      <clipPath id={clip}><circle cx={x} cy={y} r={r + 0.6} /></clipPath>
      {(cat || dark) && <circle cx={x} cy={y} r={r} fill={cat ? '#ffe98a' : '#fff'} />}
      <g className="portrait-pupil" style={{ transform: `scale(${pupil})` }}>
        <ellipse cx={x} cy={y} rx={cat ? 6.5 : dark ? 6.6 : 8} ry={cat ? 9.5 : dark ? 6.6 : 8} fill={INK} />
        <circle cx={x + 2.6} cy={y - 3} r="2.3" fill="#fff" />
      </g>
      <g clipPath={`url(#${clip})`}>
        <rect className="portrait-lid" x={x - 14} y={y - r - 23} width="28" height="22" fill={lidColor}
          style={{ transform: `translateY(${lid}px)` }} />
      </g>
      <line className="portrait-brow" x1={x - 7} x2={x + 7} y1={y - r - 7} y2={y - r - 7}
        stroke={dark ? '#fff' : INK} strokeOpacity={dark ? 0.55 : 0.5} strokeWidth="3.4" strokeLinecap="round"
        style={{ transform: `rotate(${-side * brow}deg)` }} />
    </g>
  )
}

function Snout({ cat, dark }) {
  const line = dark ? '#ffffff' : INK
  if (cat) {
    return (
      <g fill="none" stroke={line} strokeWidth="2.2" strokeLinecap="round">
        <path d="M94 119 Q100 116 106 119 Q105 125 100 127 Q95 125 94 119 Z" fill="#e88a9a" stroke="none" />
        <path d="M100 127 V130 M100 130 Q95 136 89 132 M100 130 Q105 136 111 132" />
        <path d="M74 126 L50 121 M74 131 L51 133 M126 126 L150 121 M126 131 L149 133" strokeOpacity="0.45" strokeWidth="1.8" />
      </g>
    )
  }
  return (
    <g>
      <path d="M86 114 Q100 106 114 114 Q114 125 100 128 Q86 125 86 114 Z" fill={dark ? '#0b1034' : INK} />
      <ellipse cx="95" cy="114.5" rx="4" ry="1.8" fill="#fff" opacity="0.45" />
      <path d="M100 128 V135 M100 135 Q93 143 84 138 M100 135 Q107 143 116 138" fill="none" stroke={line}
        strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

function Marking({ marking, accent, cat }) {
  switch (marking) {
    case 'blaze':
      return <path d="M94 40 C95 70 88 92 66 122 L60 165 H140 L134 122 C112 92 105 70 106 40 Z" fill={accent} />
    case 'mask':
      return <path d="M100 86 C118 86 140 84 142 104 C144 130 128 165 100 165 C72 165 56 130 58 104 C60 84 82 86 100 86 Z" fill={accent} opacity="0.92" />
    case 'points':
      return <ellipse cx="100" cy="118" rx="40" ry="34" fill={accent} opacity="0.9" />
    case 'patch':
      return <path d="M112 40 C104 64 100 88 106 108 C116 124 142 122 160 104 L160 40 Z" fill={accent} />
    case 'tan':
      return (
        <g fill={accent}>
          <ellipse cx="78" cy="82" rx="6.5" ry="4.6" /><ellipse cx="122" cy="82" rx="6.5" ry="4.6" />
          <path d="M46 118 Q66 118 74 160 H46 Z M154 118 Q134 118 126 160 H154 Z" />
        </g>
      )
    case 'spots':
      return (
        <g fill={accent}>
          <circle cx="84" cy="62" r="6" /><circle cx="112" cy="56" r="4.5" /><circle cx="126" cy="76" r="6" />
          <circle cx="62" cy="86" r="4.5" /><circle cx="60" cy="120" r="6" /><circle cx="143" cy="116" r="5" />
          <circle cx="100" cy="80" r="3.6" />
        </g>
      )
    case 'tabby':
      return (
        <g stroke={INK} strokeOpacity="0.32" strokeWidth="5.5" strokeLinecap="round" fill="none">
          <path d="M100 50 V74 M86 53 L89 71 M114 53 L111 71" />
          {cat && <path d="M42 100 L58 104 M43 114 L58 115 M158 100 L142 104 M157 114 L142 115" />}
        </g>
      )
    default:
      return null
  }
}

function isDark(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 < 80
}
