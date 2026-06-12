import { motion } from 'framer-motion'
import type { Book } from '../books'
import { dimsFor } from '../sizing'
import { sfx } from '../sfx'

interface Props {
  book: Book
  onSelect: (book: Book) => void
  active: boolean
}

export function Spine({ book, onSelect, active }: Props) {
  const { height, thickness, coverWidth } = dimsFor(book)
  const H = height
  const T = thickness // spine width (the face we see on the shelf)
  const DP = coverWidth // how deep the book sits into the shelf

  // shared face helper — faces are centred on the box, then transformed into place
  const face = (extra: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    left: '50%',
    top: '50%',
    backfaceVisibility: 'hidden',
    ...extra,
  })

  const titleSize = Math.max(11, Math.min(T * 0.62, 17))
  const authorSize = Math.max(8, Math.min(T * 0.42, 11))

  // ~12% of the spine's tail is tucked below the shelf's front edge (the row clips it).
  const sink = Math.round(H * 0.12)

  return (
    <div
      className="shrink-0 self-end"
      style={{
        transformStyle: 'preserve-3d',
        // push the box back so spines are flush at the front; drop it so the tail sits behind the shelf edge
        transform: `translateZ(${-DP / 2}px) translateY(${sink}px)`,
        zIndex: active ? 50 : undefined,
      }}
    >
    <motion.button
      type="button"
      onClick={() => {
        sfx.pull()
        onSelect(book)
      }}
      className="relative block cursor-pointer select-none"
      style={{
        width: T,
        height: H,
        transformStyle: 'preserve-3d',
        transformOrigin: '50% 50%',
      }}
      initial={false}
      // pulled straight toward the viewer (no turn): perspective flares both cover sides into view
      animate={active ? { z: DP * 0.55, y: -18 } : { z: 0, y: 0 }}
      transition={{ duration: active ? 0.5 : 0.42, ease: [0.32, 0.72, 0.3, 1] }}
      whileHover={active ? undefined : { y: -16, transition: { type: 'spring', stiffness: 320, damping: 24 } }}
      aria-label={`${book.title} — ${book.author}（${book.format}・${book.pages}ページ）`}
    >
      {/* ── spine (the front face, seen on the shelf) ── */}
      <div
        className="tategaki"
        style={face({
          width: T,
          height: H,
          marginLeft: -T / 2,
          marginTop: -H / 2,
          transform: `translateZ(${DP / 2}px)`,
          color: book.ink,
          background: `linear-gradient(95deg, ${book.spine} 0%, color-mix(in srgb, ${book.spine} 78%, #000) 100%)`,
          borderRadius: '2px 2px 1px 1px',
          // when pulled forward, cast a shadow onto the neighbours behind → reads as "in front", not "lying on"
          boxShadow: active ? '0 16px 36px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.5)' : undefined,
          transition: 'box-shadow .4s',
        })}
      >
        <span className="book-back pointer-events-none absolute inset-0 rounded-[2px]" />
        <span className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-black/35" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-black/45" />
        <span className="pointer-events-none absolute left-0 right-0 top-[14%] h-px" style={{ background: book.accent, opacity: 0.85 }} />
        <span className="pointer-events-none absolute left-0 right-0 bottom-[16%] h-px" style={{ background: book.accent, opacity: 0.85 }} />
        <span
          className="absolute left-1/2 top-[20%] -translate-x-1/2 font-semibold leading-tight tracking-wide"
          style={{ fontSize: titleSize }}
        >
          {book.title}
        </span>
        <span className="absolute left-1/2 bottom-[19%] -translate-x-1/2 opacity-80" style={{ fontSize: authorSize }}>
          {book.author}
        </span>
      </div>

      {/* ── right cover face — flares into view as the book comes toward the viewer ── */}
      <div
        style={face({
          width: DP,
          height: H,
          marginLeft: -DP / 2,
          marginTop: -H / 2,
          transform: `rotateY(90deg) translateZ(${T / 2}px)`,
          background: `linear-gradient(150deg, ${book.cover[0]}, ${book.cover[1]})`,
          boxShadow: 'inset 10px 0 22px rgba(0,0,0,0.4)',
          borderRadius: '1px',
        })}
      >
        <span
          className="absolute right-4 top-1/2 h-12 w-px -translate-y-1/2"
          style={{ background: book.accent, opacity: 0.5 }}
        />
      </div>

      {/* ── left cover face (back cover) — the other side that flares as it advances ── */}
      <div
        style={face({
          width: DP,
          height: H,
          marginLeft: -DP / 2,
          marginTop: -H / 2,
          transform: `rotateY(-90deg) translateZ(${T / 2}px)`,
          background: `linear-gradient(150deg, color-mix(in srgb, ${book.cover[1]} 80%, #000), ${book.cover[1]})`,
          boxShadow: 'inset -10px 0 22px rgba(0,0,0,0.45)',
          borderRadius: '1px',
        })}
      />

      {/* ── top page edge ── */}
      <div
        className="page-edge"
        style={face({
          width: T,
          height: DP,
          marginLeft: -T / 2,
          marginTop: -DP / 2,
          transform: `rotateX(90deg) translateZ(${H / 2}px)`,
        })}
      />

      {/* contact shadow at the shelf-edge line as the book leans out */}
      <span
        className="pointer-events-none absolute -inset-x-1 h-3 rounded-[50%] bg-black/50 blur-[3px]"
        style={{ bottom: sink, opacity: active ? 0.85 : 0, transition: 'opacity .4s' }}
      />
    </motion.button>
    </div>
  )
}
