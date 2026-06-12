import type { Book } from '../books'
import { Spine } from './Spine'

interface Props {
  books: Book[]
  onSelect: (book: Book) => void
  label: string
  activeId?: string
}

export function Shelf({ books, onSelect, label, activeId }: Props) {
  return (
    <section className="relative" aria-label={label}>
      {/* back wall of the shelf — warm shadowed recess */}
      <div className="relative overflow-hidden rounded-t-md bg-[linear-gradient(180deg,#1a120c,#241810)] shadow-[inset_0_18px_40px_rgba(0,0,0,0.7)]">
        <div
          className="hide-scroll flex items-end gap-[3px] overflow-x-auto overflow-y-hidden px-5 pb-0 pt-14"
          style={{ scrollbarWidth: 'none', perspective: 2000, perspectiveOrigin: '50% 80%' }}
        >
          {/* left bookend */}
          <div className="sticky left-0 z-10 mr-2 h-24 w-2 shrink-0 self-end rounded-sm bg-[linear-gradient(90deg,#3a2c20,#5e4530)] shadow-[2px_0_6px_rgba(0,0,0,0.5)]" />
          {books.map((b) => (
            <Spine key={b.id} book={b} onSelect={onSelect} active={b.id === activeId} />
          ))}
          {/* trailing breathing room */}
          <div className="w-6 shrink-0" />
        </div>
      </div>

      {/* the wooden plank the books stand on */}
      <div className="wood-shelf h-7 rounded-b-md" />
      <div className="mx-3 h-3 rounded-b-2xl bg-black/40 blur-[2px]" />
    </section>
  )
}
