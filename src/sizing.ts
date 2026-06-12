import { FORMAT_HEIGHT_MM, spineThicknessMM, type Book } from './books'

// One scale to rule them all: px per physical mm.
// Tuned so 文庫 (148mm) reads compact and 大型本 (300mm) reads imposing on a phone-width shelf.
export const SCALE = 0.92

export interface BookDims {
  /** spine height on screen (px) — from physical book height */
  height: number
  /** spine thickness on screen (px) — from page count */
  thickness: number
  /** cover width once the book is turned to face us (px) — derived from format aspect */
  coverWidth: number
}

// Real Japanese trim widths (mm) keyed to height, to get a believable cover aspect.
const WIDTH_MM: Record<Book['format'], number> = {
  文庫: 105,
  新書: 105,
  単行本: 130,
  A5: 148,
  B5: 182,
  大型本: 220,
}

export function dimsFor(book: Book): BookDims {
  return {
    height: Math.round(FORMAT_HEIGHT_MM[book.format] * SCALE),
    thickness: Math.round(spineThicknessMM(book.pages) * SCALE),
    coverWidth: Math.round(WIDTH_MM[book.format] * SCALE),
  }
}
