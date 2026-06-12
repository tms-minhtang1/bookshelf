import { motion } from 'framer-motion'
import { Fireflies } from './Fireflies'

export function Hero() {
  return (
    <header className="relative isolate overflow-hidden rounded-3xl">
      {/* deep forest base */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_8%,#3a5a36_0%,#234023_34%,#16291a_64%,#0c160f_100%)]" />

      {/* warm glow — the cottage window, far down the path */}
      <div className="absolute left-1/2 top-[58%] h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#f6d98a_0%,rgba(246,217,138,0.35)_38%,rgba(246,217,138,0)_72%)] blur-md" />

      {/* canopy light rays */}
      <div className="absolute inset-0 opacity-50 mix-blend-screen [background:repeating-conic-gradient(from_90deg_at_50%_-10%,rgba(244,228,168,0.18)_0deg,rgba(244,228,168,0)_6deg,rgba(244,228,168,0)_12deg)]" />

      {/* layered tree silhouettes */}
      <svg className="absolute inset-x-0 bottom-0 h-2/3 w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <g fill="#10210f" opacity="0.9">
          <path d="M40 300 L40 120 Q30 70 55 40 Q80 70 70 120 L70 300 Z" />
          <path d="M330 300 L330 100 Q318 55 348 25 Q378 55 362 100 L362 300 Z" />
          <ellipse cx="55" cy="60" rx="48" ry="58" />
          <ellipse cx="345" cy="48" rx="54" ry="64" />
        </g>
        <g fill="#0a1709">
          <ellipse cx="20" cy="120" rx="60" ry="90" />
          <ellipse cx="385" cy="110" rx="66" ry="100" />
          <path d="M0 300 L0 220 Q60 200 120 222 Q200 250 280 224 Q340 204 400 222 L400 300 Z" />
        </g>
      </svg>

      <Fireflies />

      {/* content */}
      <div className="relative z-10 flex min-h-[clamp(440px,72vh,680px)] flex-col items-center px-6 pb-16 pt-14 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="font-[var(--font-latin)] text-[0.7rem] uppercase tracking-[0.62em] text-[#d8c9a0]/80"
        >
          Hon&nbsp;no&nbsp;Mori — the forest of books
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.92, filter: 'blur(8px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="tategaki mt-6 font-[var(--font-display)] text-[clamp(3.4rem,12vw,6.4rem)] font-extrabold leading-[0.95] text-[#f3ead7] [text-shadow:0_2px_24px_rgba(0,0,0,0.6)]"
        >
          本の森
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-7 h-px w-20 origin-center bg-[#b8924a]"
        />

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.85 }}
          className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-[#e7dcc2]/90"
        >
          森のしずかな書架の奥で、<br className="sm:hidden" />まだ出会っていない一冊が、
          <br />あなたに読まれるのを待っています。
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.05 }}
          className="mt-9 flex items-center gap-4"
        >
          <a
            href="#shelf"
            className="group inline-flex items-center gap-2 rounded-full bg-[#b5452e] px-7 py-3 text-sm font-semibold text-[#f3ead7] shadow-[0_8px_24px_rgba(143,51,32,0.5)] transition-all hover:bg-[#c9512f] hover:shadow-[0_10px_30px_rgba(143,51,32,0.65)]"
          >
            本棚をのぞく
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        </motion.div>
      </div>

      {/* bottom fade into the room */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,rgba(12,22,15,0)_0%,#1c1714_100%)]" />
    </header>
  )
}
