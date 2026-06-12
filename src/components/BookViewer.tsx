import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import type { Book } from '../books'
import { dimsFor } from '../sizing'
import { sfx } from '../sfx'

interface Props {
  book: Book | null
  onClose: () => void
}

// The pulled-out book is rendered larger than its shelf spine for presence.
const MODAL_SCALE = 1.7

// Page-turn duration (s) — shared by the leaf rotation, its curl shading, and the gutter pinch.
const FLIP = 1.15

export function BookViewer({ book, onClose }: Props) {
  return (
    <AnimatePresence>
      {book && <Viewer key={book.id} book={book} onClose={onClose} />}
    </AnimatePresence>
  )
}

function Viewer({ book, onClose }: { book: Book; onClose: () => void }) {
  const [page, setPage] = useState(0) // left face index of the open spread (even)
  const [turning, setTurning] = useState<1 | -1 | null>(null) // a leaf is mid-turn
  const [faved, setFaved] = useState(false)
  // entrance phasing: flat cover while the modal's scale-spring runs (an animating
  // ancestor transform flattens this 3D subtree — harmless while the book faces front),
  // then settle into the tilt, then start the breathing loop. No 2D→3D pop.
  const [settled, setSettled] = useState(false)
  const [breathing, setBreathing] = useState(false)
  // <md → render as a slide-up bottom sheet; ≥md → keep the centered 2-column card.
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  )
  const dragControls = useDragControls()

  const d = dimsFor(book)
  // Smaller book on phones so it doesn't eat the first screenful above the reading spread.
  const W = Math.min(d.coverWidth * MODAL_SCALE, isMobile ? 132 : 230)
  const H = Math.min(d.height * MODAL_SCALE, isMobile ? 208 : 360)
  const D = d.thickness * MODAL_SCALE

  const pages = book.excerpt
  const last = pages.length - 1

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const mq = window.matchMedia('(max-width: 767px)')
    const onMq = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', onMq)
    // wait for the modal's entrance spring (stiffness 260 / damping 26 ≈ 0.4s) to settle
    const t = setTimeout(() => setSettled(true), 420)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      mq.removeEventListener('change', onMq)
      clearTimeout(t)
    }
  }, [])

  const at = (i: number) => pages[i] ?? ''

  // A spread shows two faces: left = at(page), right = at(page+1).
  // Turning one leaf advances the spread by 2 faces.
  const flip = (d: 1 | -1) => {
    if (turning) return // ignore clicks while a leaf is in flight
    const target = page + d * 2
    if (target < 0 || target > last) return
    sfx.page()
    setTurning(d)
  }

  const onFlipDone = () => {
    if (!turning) return
    setPage(page + turning * 2)
    setTurning(null)
  }

  const canPrev = page > 0
  const canNext = page + 2 <= last

  // Each face index maps to one printed page number (i → i+1), shown on that face.
  // The lifting leaf reveals the NEXT face underneath on its own side while it travels;
  // the opposite static page stays put until the leaf lands.
  const leftIdx = turning === -1 ? page - 2 : page
  const rightIdx = turning === 1 ? page + 3 : page + 1
  // Leaf faces: front = the face being lifted, back = the face that lands face-up.
  const leafFrontIdx = turning === 1 ? page + 1 : page
  const leafBackIdx = turning === 1 ? page + 2 : page - 1
  const pageNo = (i: number) => (i >= 0 && i < pages.length ? i + 1 : undefined)

  const face = (extra: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    left: '50%',
    top: '50%',
    backfaceVisibility: 'hidden',
    ...extra,
  })

  // Phone → slide up from the bottom edge; desktop → the original spring-scale pop.
  const sheetAnim = isMobile
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: { type: 'spring', stiffness: 300, damping: 32 } }
    : {
        initial: { scale: 0.94, y: 24, opacity: 0 },
        animate: { scale: 1, y: 0, opacity: 1 },
        exit: { scale: 0.94, y: 24, opacity: 0 },
        transition: { type: 'spring', stiffness: 260, damping: 26 },
      }
  // Swipe-down-to-close, started only from the grab handle (dragListener off) so the inner
  // scroll area keeps working.
  const dragProps = isMobile
    ? {
        drag: 'y' as const,
        dragListener: false,
        dragControls,
        dragConstraints: { top: 0, bottom: 0 },
        dragElastic: { top: 0, bottom: 0.5 },
        onDragEnd: (_e: PointerEvent, info: { offset: { y: number }; velocity: { y: number } }) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose()
        },
      }
    : {}

  const actions = (
    <Actions
      book={book}
      faved={faved}
      onToggleFav={() => {
        sfx.click()
        setFaved((v) => !v)
      }}
    />
  )

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      {/* scrim — forest dusk */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(28,40,28,0.8),rgba(8,12,9,0.95))] backdrop-blur-sm" />

      <motion.div
        className="relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-[#3a2f24] bg-[linear-gradient(160deg,#241c15,#191310)] shadow-[0_30px_80px_rgba(0,0,0,0.7)] md:max-h-[88vh] md:rounded-2xl"
        {...sheetAnim}
        {...dragProps}
        onClick={(e) => e.stopPropagation()}
      >
        {/* mobile grab handle — initiates the swipe-to-close drag */}
        <div
          className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-3 md:hidden"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <span className="h-1.5 w-12 rounded-full bg-[#4a3b2c]" />
        </div>

        {/* close */}
        <button
          onClick={onClose}
          aria-label="閉じる"
          className="absolute right-4 top-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-[#4a3b2c] bg-[#241c15]/70 text-[#cdbf9f] backdrop-blur-sm transition-colors hover:bg-[#3a2f24]"
        >
          ✕
        </button>

        {/* scroll region — scrolls internally when content exceeds the sheet/card height */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="flex flex-col gap-6 p-5 md:grid md:grid-cols-[minmax(0,42%)_1fr] md:gap-6 md:p-9">

        {/* ── left: the book, tilted forward out of the shelf ─ */}
        <div
          className="relative flex min-h-[210px] flex-col items-center justify-center md:min-h-[280px]"
          style={{ perspective: 1500 }}
        >
          {/* floor shadow — breathes with the book */}
          <motion.div
            className="pointer-events-none absolute bottom-9 left-1/2 h-4 -translate-x-1/2 rounded-[50%] bg-black/55 blur-md"
            style={{ width: W * 0.9 }}
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: [1, 0.94, 1] }}
            transition={{
              opacity: { duration: 0.5, delay: 0.2 },
              scaleX: { repeat: Infinity, repeatType: 'mirror', duration: 4, ease: 'easeInOut', delay: 0.6 },
            }}
          />
          <motion.div
            className="relative"
            style={{ width: W, height: H, transformStyle: 'preserve-3d', transformOrigin: '50% 50%' }}
            // phase 1: flat cover facing front (fades in). phase 2 (settled): one-shot ease into
            // the tilt. phase 3 (breathing): loop — keyframes start at -16, matching the settle
            // end, so the transition is seamless.
            initial={{ rotateY: 0, rotateX: 0, scale: 1, y: 0, opacity: 0 }}
            animate={
              !settled
                ? { rotateY: 0, rotateX: 0, scale: 1, y: 0, opacity: 1 }
                : breathing
                  ? {
                      rotateY: [-16, -6, -16], // gentle cover turn
                      rotateX: 6,
                      y: [0, -5, 0], // "breathing" bob
                      scale: [1, 1.02, 1], // breathing
                      opacity: 1,
                    }
                  : { rotateY: -16, rotateX: 6, scale: 1, y: 0, opacity: 1 } // settle into tilt
            }
            onAnimationComplete={() => {
              if (settled && !breathing) setBreathing(true)
            }}
            transition={
              breathing
                ? {
                    rotateY: { repeat: Infinity, repeatType: 'mirror', duration: 5, ease: 'easeInOut' },
                    y: { repeat: Infinity, repeatType: 'mirror', duration: 4, ease: 'easeInOut' },
                    scale: { repeat: Infinity, repeatType: 'mirror', duration: 4, ease: 'easeInOut' },
                  }
                : { duration: settled ? 0.7 : 0.4, ease: 'easeInOut' }
            }
          >
            {/* front cover */}
            <div
              style={face({
                width: W,
                height: H,
                marginLeft: -W / 2,
                marginTop: -H / 2,
                transform: `translateZ(${D / 2}px)`,
                background: `linear-gradient(150deg, ${book.cover[0]}, ${book.cover[1]})`,
                borderRadius: '2px 5px 5px 2px',
                boxShadow: 'inset -10px 0 22px rgba(0,0,0,0.45), inset 2px 0 0 rgba(255,255,255,0.06)',
              })}
            >
              <div className="tategaki flex h-full flex-col items-center px-5 py-7" style={{ color: book.ink }}>
                <span
                  className="mt-2 h-12 w-px"
                  style={{ background: book.accent, opacity: 0.8 }}
                />
                <span className="mt-4 font-[var(--font-display)] text-2xl font-extrabold leading-tight tracking-wide">
                  {book.title}
                </span>
                <span className="mt-auto text-xs opacity-80">{book.author}</span>
                <span
                  className="mb-2 mt-3 h-8 w-px"
                  style={{ background: book.accent, opacity: 0.6 }}
                />
              </div>
              {/* foil corner */}
              <span
                className="absolute right-2 top-2 h-6 w-6 rounded-bl-lg"
                style={{ borderTop: `2px solid ${book.accent}`, borderRight: `2px solid ${book.accent}`, opacity: 0.7 }}
              />
            </div>

            {/* spine (left face) */}
            <div
              style={face({
                width: D,
                height: H,
                marginLeft: -D / 2,
                marginTop: -H / 2,
                transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
                background: `linear-gradient(180deg, ${book.spine}, color-mix(in srgb, ${book.spine} 70%, #000))`,
                boxShadow: 'inset 0 0 12px rgba(0,0,0,0.5)',
              })}
            />

            {/* fore-edge pages (right face) */}
            <div
              className="page-edge"
              style={face({
                width: D,
                height: H,
                marginLeft: -D / 2,
                marginTop: -H / 2,
                transform: `rotateY(90deg) translateZ(${W / 2}px)`,
              })}
            />

            {/* top page edge */}
            <div
              className="page-edge"
              style={face({
                width: W,
                height: D,
                marginLeft: -W / 2,
                marginTop: -D / 2,
                transform: `rotateX(90deg) translateZ(${H / 2}px)`,
              })}
            />

          </motion.div>

          <motion.div
            className="mt-9 flex flex-wrap items-center justify-center gap-2 text-xs text-[#cdbf9f]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Chip>{book.format}判</Chip>
            <Chip>{book.pages}ページ</Chip>
            <Chip>{book.genre}</Chip>
          </motion.div>
        </div>

        {/* ── right: title, 試し読み spread, actions ──────── */}
        <motion.div
          className="flex min-w-0 flex-col"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.32, duration: 0.5 }}
        >
          <p className="font-[var(--font-latin)] text-xs uppercase tracking-[0.4em] text-[#b8924a]">
            試し読み — first pages
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#f3ead7]">
            {book.title}
          </h2>
          <p className="mt-1 text-sm text-[#cdbf9f]/80">{book.author}　著</p>
          <p className="mt-3 text-sm leading-relaxed text-[#d8cba8]/90">{book.blurb}</p>

          {/* open-book trial-reading spread */}
          <div className="relative mt-5 flex justify-center">
            {/* outer: clips to rounded book shape (overflow-hidden forces flat, so it can't
                hold the 3D context — keep the 3D on the inner div instead) */}
            <div className="relative w-full max-w-md overflow-hidden rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
            <div
              className="relative grid grid-cols-2"
              style={{ perspective: 1600, transformStyle: 'preserve-3d' }}
            >
              {/* static left page — pushed slightly back so the leaf never z-fights it */}
              <div className="relative" style={{ transform: 'translateZ(-4px)' }}>
                <PageFace text={at(leftIdx)} side="L" num={pageNo(leftIdx)} />
              </div>

              {/* static right page */}
              <div className="relative" style={{ transform: 'translateZ(-4px)' }}>
                <PageFace text={at(rightIdx)} side="R" num={pageNo(rightIdx)} />
              </div>

              {/* the single turning leaf — hinged at the spine, two printed faces */}
              <AnimatePresence>
                {turning && (
                  <motion.div
                    key={`leaf-${page}-${turning}`}
                    className="absolute inset-y-0 z-20"
                    style={{
                      left: turning === 1 ? '50%' : '0%',
                      width: '50%',
                      transformStyle: 'preserve-3d',
                      transformOrigin: turning === 1 ? 'left center' : 'right center',
                    }}
                    initial={{ rotateY: 0 }}
                    animate={{ rotateY: turning === 1 ? -180 : 180 }}
                    transition={{ duration: FLIP, ease: [0.4, 0.0, 0.2, 1] }}
                    onAnimationComplete={onFlipDone}
                  >
                    {/* front face — the page being lifted */}
                    <div
                      className="absolute inset-0"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <PageFace text={at(leafFrontIdx)} side={turning === 1 ? 'R' : 'L'} num={pageNo(leafFrontIdx)} />
                    </div>
                    {/* back face — lands face-up on the other side */}
                    <div
                      className="absolute inset-0"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <PageFace text={at(leafBackIdx)} side={turning === 1 ? 'L' : 'R'} num={pageNo(leafBackIdx)} />
                    </div>
                    {/* curl/lift shading — darkest near the spine, peaks at mid-turn */}
                    <motion.div
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        background:
                          turning === 1
                            ? 'linear-gradient(90deg,rgba(0,0,0,0.45),rgba(0,0,0,0.05) 55%,rgba(255,255,255,0.12))'
                            : 'linear-gradient(90deg,rgba(255,255,255,0.12),rgba(0,0,0,0.05) 45%,rgba(0,0,0,0.45))',
                      }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.55, 0] }}
                      transition={{ duration: FLIP, ease: 'easeInOut' }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
            {/* center gutter shadow — lives on the FLAT wrapper (not the preserve-3d grid,
                where z-index is ignored and it would z-fight the rotating leaf). Pinches
                narrow mid-turn, eases back to full at rest. */}
            <motion.span
              className="pointer-events-none absolute inset-y-0 z-30 w-8 bg-[linear-gradient(90deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.32)_50%,rgba(0,0,0,0)_100%)]"
              style={{ left: 'calc(50% - 1rem)', originX: 0.5 }}
              animate={{ scaleX: turning ? [1, 0.4, 1] : 1 }}
              transition={{ duration: FLIP, ease: 'easeInOut' }}
            />
            </div>
          </div>

          {/* page controls */}
          <div className="mt-3 flex items-center justify-center gap-6 text-sm text-[#cdbf9f]">
            <button
              onClick={() => flip(-1)}
              disabled={!canPrev || turning !== null}
              className="transition-opacity disabled:opacity-30 hover:text-[#f3ead7]"
            >
              ‹ 前のページ
            </button>
            <span className="text-[#b8924a]">｜</span>
            <button
              onClick={() => flip(1)}
              disabled={!canNext || turning !== null}
              className="transition-opacity disabled:opacity-30 hover:text-[#f3ead7]"
            >
              次のページ ›
            </button>
          </div>

          {/* price + actions — inline on desktop; a sticky footer on phones */}
          {!isMobile && <div className="mt-6 border-t border-[#3a2f24] pt-5">{actions}</div>}
        </motion.div>

        </div>
        </div>

        {/* sticky purchase footer (mobile only) — always visible above the scroll */}
        {isMobile && (
          <div className="shrink-0 border-t border-[#3a2f24] bg-[#1d1611] px-5 pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_24px_rgba(0,0,0,0.45)]">
            {actions}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

// One printed page face — used for both static pages and the two sides of the turning leaf.
// `num` is this face's 1-based page number (omitted past the end of the excerpt).
function PageFace({ text, side, num }: { text: string; side: 'L' | 'R'; num?: number }) {
  return (
    <div
      className={`relative h-full w-full px-3 py-4 md:px-4 md:py-6 ${
        side === 'L'
          ? 'bg-[linear-gradient(90deg,#efe2c4,#e7d9b6)]'
          : 'bg-[linear-gradient(90deg,#e7d9b6,#efe2c4)]'
      }`}
    >
      <div className="relative h-[180px] overflow-hidden md:h-[230px]">
        <p className="tategaki absolute inset-0 mx-auto font-[var(--font-mincho)] text-[11px] leading-[1.85] tracking-wide text-[#3c3120] md:text-[13px] md:leading-[1.9]">
          {text}
        </p>
      </div>
      {num !== undefined && (
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-[#7a6647]">
          {num}
        </span>
      )}
    </div>
  )
}

// Price + favourite + purchase buttons. Reused inline on desktop and in the mobile footer.
function Actions({ book, faved, onToggleFav }: { book: Book; faved: boolean; onToggleFav: () => void }) {
  return (
    <>
      <div className="flex items-end justify-between">
        <span className="font-[var(--font-display)] text-2xl font-bold text-[#f3ead7]">
          ¥{book.price.toLocaleString()}
          <span className="ml-1 text-xs font-normal text-[#cdbf9f]/70">税込</span>
        </span>
        <button
          onClick={onToggleFav}
          aria-pressed={faved}
          className="flex items-center gap-1.5 text-sm text-[#cdbf9f] transition-colors hover:text-[#b5452e]"
        >
          <span style={{ color: faved ? '#b5452e' : undefined }}>{faved ? '♥' : '♡'}</span>
          本棚に入れる
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          onClick={() => sfx.click()}
          className="rounded-full bg-[#b5452e] px-5 py-3 text-sm font-semibold text-[#f3ead7] shadow-[0_8px_22px_rgba(143,51,32,0.45)] transition-all hover:bg-[#c9512f]"
        >
          カートに入れる
        </button>
        <button className="rounded-full border border-[#6f5a3e] px-5 py-3 text-sm font-semibold text-[#ecdfb8] transition-colors hover:bg-[#2c2218]">
          今すぐ購入する
        </button>
      </div>
    </>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#4a3b2c] bg-[#241c15] px-3 py-1 text-[#cdbf9f]">
      {children}
    </span>
  )
}
