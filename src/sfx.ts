// 本の森 — sound effects.
// Real recorded samples for the book-slide & page-turn; lightweight synth for UI taps.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

function audio(): AudioContext {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = 0.35
    master.connect(ctx.destination)
    // warm the sample cache as soon as the audio context exists (after first gesture)
    void load(SLIDE)
    void load(PAGE)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setMuted(m: boolean) {
  muted = m
}
export function isMuted() {
  return muted
}

// ── recorded samples ─────────────────────────────────────────
const SLIDE = '/sfx/slide.m4a'
const PAGE = '/sfx/page.m4a'

const cache: Record<string, AudioBuffer> = {}
const pending: Record<string, Promise<AudioBuffer>> = {}

function load(url: string): Promise<AudioBuffer> {
  if (cache[url]) return Promise.resolve(cache[url])
  if (!pending[url]) {
    pending[url] = fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => audio().decodeAudioData(b))
      .then((buf) => {
        cache[url] = buf
        return buf
      })
  }
  return pending[url]
}

function playFile(url: string, gain = 1, rate = 1) {
  if (muted) return
  load(url)
    .then((buf) => {
      const c = audio()
      const src = c.createBufferSource()
      src.buffer = buf
      src.playbackRate.value = rate
      const g = c.createGain()
      g.gain.value = gain
      src.connect(g).connect(master!)
      src.start()
    })
    .catch(() => {})
}

// ── synth helper (UI taps) ───────────────────────────────────
function tone(opts: { freq: number; to?: number; dur: number; peak: number; type?: OscillatorType }) {
  const c = audio()
  const t = c.currentTime
  const osc = c.createOscillator()
  osc.type = opts.type ?? 'triangle'
  osc.frequency.setValueAtTime(opts.freq, t)
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t + opts.dur)

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(opts.peak, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur)

  osc.connect(g).connect(master!)
  osc.start(t)
  osc.stop(t + opts.dur + 0.02)
}

export const sfx = {
  // book sliding out of its slot — recorded sample (soft, low)
  pull() {
    playFile(SLIDE, 0.6)
  },
  // book pushed back in — same slide, a touch slower & quieter
  close() {
    playFile(SLIDE, 0.42, 0.9)
  },
  // a leaf of paper turning — recorded sample
  page() {
    playFile(PAGE, 0.95)
  },
  // soft confirmation tap (add to cart / favourite)
  click() {
    if (muted) return
    tone({ freq: 660, to: 880, dur: 0.1, peak: 0.09, type: 'triangle' })
  },
}
