import { motion } from 'framer-motion'

const STEPS = [
  { n: '壱', title: '本を選ぶ', desc: '気になる背表紙をそっとタップ。' },
  { n: '弐', title: '本を引き抜く', desc: '一冊が、棚から手前へすべり出す。' },
  { n: '参', title: '表紙が見える', desc: 'くるりと回って、装丁があらわれる。' },
  { n: '肆', title: '試し読み', desc: '最初の一、二ページをひらいて味わう。' },
  { n: '伍', title: '次のアクションへ', desc: 'カートへ、あるいはお気に入りへ。' },
]

export function Steps() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="mb-10 text-center">
        <p className="font-[var(--font-latin)] text-xs uppercase tracking-[0.5em] text-[#b8924a]">How it works</p>
        <h2 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-[#f3ead7]">
          棚から手のひらへ、五つの所作
        </h2>
      </div>

      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.n}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: i * 0.09, ease: 'easeOut' }}
            className="relative rounded-xl border border-[#3a2f24] bg-[linear-gradient(165deg,#2a221b,#1f1813)] p-5 shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#b5452e] font-[var(--font-display)] text-base text-[#f3ead7] shadow-inner">
                {s.n}
              </span>
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#ecdfb8]">{s.title}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#cdbf9f]/85">{s.desc}</p>
            {i < STEPS.length - 1 && (
              <span className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-[#b8924a] lg:block">›</span>
            )}
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
