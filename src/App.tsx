import { useState } from 'react'
import { books, type Book } from './books'
import { Hero } from './components/Hero'
import { Shelf } from './components/Shelf'
import { Steps } from './components/Steps'
import { BookViewer } from './components/BookViewer'
import { sfx, setMuted } from './sfx'

// Split the catalogue evenly across three wooden shelves (auto-distributes as the catalogue grows).
const per = Math.ceil(books.length / 3)
const shelves = [books.slice(0, per), books.slice(per, per * 2), books.slice(per * 2)]
const shelfNames = ['今月の一冊', '森の小径から', '夜更けの書架']

export function App() {
  // activeId drives the on-shelf lean; selected opens the modal once the lean finishes.
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Book | null>(null)
  const [sound, setSound] = useState(true)

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    setMuted(!next)
  }

  const handleSelect = (book: Book) => {
    if (activeId) return
    setActiveId(book.id) // book leans out of the shelf
    window.setTimeout(() => setSelected(book), 580) // modal fades in after the lean settles
  }

  const handleClose = () => {
    sfx.close()
    setSelected(null) // card fades out
    window.setTimeout(() => setActiveId(null), 280) // then the book tips back into the shelf
  }

  return (
    <div className="grain min-h-screen bg-[radial-gradient(140%_120%_at_50%_-10%,#241b14_0%,#1c1714_45%,#120e0b_100%)]">
      {/* top bar */}
      <nav className="sticky top-0 z-40 flex items-center justify-between border-b border-[#2c241c]/70 bg-[#1c1714]/80 px-5 py-3 backdrop-blur-md">
        <span className="font-[var(--font-display)] text-lg font-extrabold tracking-wide text-[#f3ead7]">
          本の森
        </span>
        <span className="font-[var(--font-latin)] text-[0.62rem] uppercase tracking-[0.42em] text-[#b8924a]">
          Hon no Mori
        </span>
        <button
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={sound ? '音を消す' : '音を出す'}
          className="flex items-center gap-1.5 rounded-full border border-[#4a3b2c] px-4 py-1.5 text-xs text-[#cdbf9f] transition-colors hover:bg-[#2c2218]"
        >
          <span className="text-sm leading-none">{sound ? '🔊' : '🔇'}</span>
          {sound ? '音  on' : '音 off'}
        </button>
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
        <Hero />

        {/* the bookshelves */}
        <section id="shelf" className="mt-16 scroll-mt-20">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-[var(--font-latin)] text-xs uppercase tracking-[0.45em] text-[#b8924a]">
                The shelves
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-extrabold text-[#f3ead7]">
                おすすめの本棚
              </h2>
            </div>
            <p className="hidden max-w-[16rem] text-right text-xs leading-relaxed text-[#cdbf9f]/70 sm:block">
              背表紙の大きさは、実際の判型とページ数に応じて変わります。横にスクロールしてお選びください。
            </p>
          </div>

          <div className="space-y-12">
            {shelves.map((row, i) => (
              <div key={i}>
                <p className="mb-3 ml-1 font-[var(--font-display)] text-sm text-[#cdbf9f]/80">
                  <span className="mr-2 text-[#b5452e]">―</span>
                  {shelfNames[i]}
                </p>
                <Shelf books={row} onSelect={handleSelect} label={shelfNames[i]} activeId={activeId ?? undefined} />
              </div>
            ))}
          </div>
        </section>

        <Steps />
      </main>

      <footer className="border-t border-[#2c241c] px-6 py-10 text-center">
        <p className="font-[var(--font-display)] text-xl font-bold text-[#f3ead7]">本の森</p>
        <p className="mt-2 text-xs leading-relaxed text-[#cdbf9f]/60">
          紙の手ざわりを、画面の向こうから。<br />
          © {new Date().getFullYear()} Hon no Mori — a quiet forest of books.
        </p>
      </footer>

      <BookViewer book={selected} onClose={handleClose} />
    </div>
  )
}
