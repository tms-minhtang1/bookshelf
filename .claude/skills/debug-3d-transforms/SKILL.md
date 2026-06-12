---
name: debug-3d-transforms
description: >-
  Diagnose and fix visual glitches in CSS 3D / transform animations (vanilla CSS, framer-motion,
  React Spring, GSAP). Use this whenever a 3D or transform-based effect looks wrong during motion:
  an element that should be 3D renders flat or "pops" from 2D into 3D, a flipped face shows
  MIRRORED/backwards text, two layers appear stacked or misaligned, the element flickers / jitters /
  z-fights mid-animation, a backface bleeds through, or an overlay (shadow, gutter, highlight) jumps
  in front of/behind a rotating element. Triggers on phrases like "page flip", "card flip", "book
  flip", "3D flip jitter", "flip is glitchy", "mirrored text on flip", "modal opens flat then 3D",
  "rotateY backface wrong", "preserve-3d not working", "transform-style flat", "z-index ignored in
  3D", "flicker during animation", "double layer", "element covers/overlaps its neighbors when it
  moves toward the viewer / scales up / is pulled forward", "z-index not working but it's actually
  perspective", "framer-motion animation snaps or jumps on the first frame", "keyframe array ignores
  initial". Reach for this BEFORE randomly tweaking values —
  these bugs have a small set of known root causes and a fast diagnostic order.
---

# Debugging CSS 3D / transform animation glitches

3D transform bugs feel random but almost always trace to a **handful of CSS rules that silently
flatten the 3D context, break stacking, or fight for the same depth**. Guessing wastes time. This
skill gives you the symptom→cause map and a fixed diagnostic order so you find the real cause fast.

## The one idea behind 90% of these bugs

A 3D scene needs an unbroken chain:

```
[ancestor with `perspective`]  →  [element(s) with `transform-style: preserve-3d`]  →  [3D-transformed children]
```

The chain breaks when **any element in it is forced to `transform-style: flat`**. Once flat, child
`rotateY/rotateX/translateZ` get *projected onto the parent's 2D plane* instead of rendering in
depth. That single failure produces most of the visible symptoms below: a `rotateY(180deg)` back
face becomes a plain horizontal **mirror** (backwards text), stacked faces collapse into overlapping
2D layers, and depth disappears.

**These properties silently force `transform-style: flat` on the element they're set on** (so its
3D children flatten), even if you also set `preserve-3d`:

- `overflow` other than `visible` (`hidden`, `auto`, `scroll`, `clip`)
- `filter` (any non-`none`, e.g. `drop-shadow(...)`)
- `clip-path`, `mask`, `mix-blend-mode`, `opacity` < 1 in some engines, `contain: paint`
- `will-change` / compositing in some cases

So: **the rounded-corner clip, the drop-shadow, or the blur you added to the 3D element is what
broke it.** Move those onto a *separate wrapper that is not part of the 3D chain*.

A second, separate idea covers most of the rest: **inside a `preserve-3d` context, `z-index` is
ignored.** Children paint in *3D-depth order*, not stacking order. A flat overlay sitting at `z=0`
will pop in front of / behind a sibling whose `translateZ` sweeps through 0 during animation — that's
the flicker/jitter at the crease, not a timing bug.

Watch the **direction** of the z-index confusion, because it cuts both ways: *inside* one `preserve-3d`
context, `z-index` is ignored (depth wins). But when separate elements live in a **flat** parent (e.g.
each shelf item is its own wrapper), `z-index` works normally — so if such an element seems to wrongly
cover a neighbour, it's not a stacking bug at all but perspective geometry (see the "overlaps its
neighbours" row below). Naming which case you're in saves you from tweaking the wrong property.

## Diagnostic order (do this, in order)

1. **Reproduce and name the symptom precisely.** "Mirrored text" vs "flat then pops" vs "flickers at
   the seam" point to *different* causes. Don't fix until you can name it.
2. **Find the 3 roles in the DOM:** which element has `perspective`, which has `preserve-3d`, which
   carries the actual 3D `transform`. Write them down. Most bugs are a missing or broken link here.
3. **Walk the chain looking for flatten-forcers.** On every element from the perspective ancestor
   down to the 3D children, check for `overflow≠visible`, `filter`, `clip-path`, `mask`, `opacity`,
   `mix-blend-mode`. The first one you find on the chain is the prime suspect.
4. **Check for an animating ancestor `transform`.** If a parent is mid-animation on `scale`,
   `translate`, etc. (e.g. a modal spring), the browser may composite the whole subtree as a *flat
   texture* for the duration, so nested 3D looks 2D until the parent settles, then snaps. See
   "2D→3D pop" below.
5. **If it's flicker/jitter, suspect stacking, not timing:** is the jumpy element a flat overlay
   living *inside* a `preserve-3d` parent? `z-index` won't save it there.
6. **Only after the above**, look at animation timing/easing/keyframes.

## Symptom → cause → fix

**Mirrored / backwards text on a flipped face, or two overlapping 2D layers**
Cause: the 3D context is flattened — a flatten-forcer (`overflow:hidden`, `filter`, etc.) sits on the
flip element or an ancestor in the chain, so the `rotateY(180deg)` back face renders as a 2D mirror
and `backface-visibility` can't hide it.
Fix: remove the flatten-forcer from the 3D chain. Keep `overflow:hidden`/`rounded` clipping on a
**separate outer wrapper** that holds *no* 3D transforms; put `perspective` + `preserve-3d` on an
inner element. Replace `filter: drop-shadow(...)` on the moving 3D element with `box-shadow` on its
faces (`box-shadow` does **not** flatten).

**An element renders flat, or "pops" from 2D into 3D when an overlay/modal opens (2D→3D pop)**
Cause A — flattened during ancestor motion: an ancestor's `transform` is animating (modal scale-spring,
slide-in). The subtree is composited flat during that animation.
Fix A: decouple them. Either don't animate a transform on the ancestor, **or phase the inner content**:
render it in a *flat-looking pose* (e.g. cover facing straight on, `rotateY:0`) and fade it in while
the ancestor animates, then ease into the real 3D pose *after* the ancestor settles (a short timer or
`onAnimationComplete`). The user never sees the flat frame because the flat pose is intentional.
Cause B — keyframe array ignores `initial` (framer-motion / WAAPI): a value written as a keyframe array,
e.g. `animate={{ rotateY: [-16, -6, -16], scale: [1, 1.02, 1] }}`, **starts playing at the first array
element**, not from the element's `initial`. So if `initial={{ scale: 0.92, rotateY: 0 }}` differs from
the array's `[0]`, the element *snaps* to the array's first value on the very first frame — looking like
a flat-to-3D jump or a positional pop, with no transition.
Fix B: make `initial` match the first keyframe of every animated property (so frame 0 is already the
resting 3D pose), and fade in **opacity only**. The geometry never moves on entrance; just the alpha.
A single scalar `animate` value (not an array) *does* honor `initial` and tweens from it — the gotcha is
specific to array keyframes.

**Flicker / jitter / z-fighting at a seam (e.g. a page-flip gutter, a card edge) during rotation**
Cause A: a flat overlay (crease shadow, highlight) lives inside the `preserve-3d` context, where
`z-index` is ignored; it fights the rotating element as that element's depth crosses the overlay's.
Fix A: move the overlay **out of the 3D context** onto a flat ancestor (the outer wrapper), where
normal `z-index` stacking applies and it stays reliably on top.
Cause B: the rotating face and a static face are **coplanar** (both at `z≈0`) at the start/end of the
turn → z-fighting flashes.
Fix B: separate them in depth — push the static layer back with `translateZ(-Npx)` (e.g. `-4px`) so
the moving face is never coplanar with it.

**Backface bleeds through (you see the reverse side when you shouldn't)**
Cause: missing `backface-visibility: hidden` on the faces, or the context is flattened (so
`backface-visibility` is inoperative — see the mirrored-text row).
Fix: set `backface-visibility: hidden` on each face; ensure the 3D chain is intact first.

**A 3D element overlaps / covers its neighbours when it moves toward the viewer (you suspect z-index)**
This is the *inverse* misdiagnosis of the z-index rule above. Here the moving element sits in a normal
**flat** parent (sibling wrappers, each its own flattened 3D scene), so `z-index` works fine — the
element really is in front, which is geometrically correct. The covering is **perspective projection**,
not stacking:
- A box translated toward the camera (`translateZ(+n)`, or a forward "pull-out") is *magnified* by
  perspective (`scale ≈ persp / (persp − z)`), so it grows wider and laps over its neighbours.
- An **off-centre** element fans toward the vanishing point as it advances — a left-of-centre book
  flares to the right, over its right neighbour.
- A `rotateY` to "show the cover" sweeps a wide side face sideways, directly across the neighbour.
Fix (when neighbours must stay clear): don't fight it with `z-index` — change the *geometry*. Move the
element on a free axis the neighbours don't occupy (lift on **Y**, up out of the row) instead of pushing
**+z**; weaken `perspective` (larger value = flatter projection = less flare); drop the `rotateY` if a
side face is what laps the neighbour; or take the element out of the row's flow entirely. Accept that a
forward-moving element *will* cover what's behind it — that's correct depth, and a drop-shadow on it
reads as "in front" rather than "lying on top".

**Effect is correct but feels jerky / too fast / desynced**
Cause: multiple animated parts (rotation, shadow opacity, an overlay's scale) use different durations
or easings, so they drift apart.
Fix: drive them from a **single shared duration constant** and matching easing. Tune speed there once.
Slow, gentle eases (e.g. `cubic-bezier(0.4, 0, 0.2, 1)` over ~1s) read as "natural" for page-like
turns.

## Worked pattern: a realistic two-sided 3D flip (e.g. page/card turn)

This structure avoids every trap above:

```
<div class="clip">                       <!-- FLAT wrapper: overflow-hidden, rounded, box-shadow live HERE -->
  <div class="scene">                     <!-- perspective + preserve-3d, NO overflow/filter -->
    <div class="base" style="translateZ(-4px)"> ...static content under the leaf... </div>
    <div class="leaf">                     <!-- preserve-3d; animates rotateY 0 → ±180 -->
      <div class="face front" />           <!-- backface-visibility:hidden -->
      <div class="face back"  />           <!-- backface-visibility:hidden; transform: rotateY(180deg) -->
      <div class="curl-shade" />           <!-- shading that rides WITH the leaf is fine inside -->
    </div>
  </div>
  <div class="gutter" />                   <!-- flat overlay (crease/seam): OUTSIDE the scene, on the flat wrapper -->
</div>
```

Key choices and *why*:
- Clip/shadow on `.clip`, not `.scene` — keeps the 3D context unflattened.
- `.gutter` (a flat seam/crease/overlay) lives on `.clip`, not in `.scene` — so `z-index` works and it
  never z-fights the rotating `.leaf`.
- `.base` is pushed back with `translateZ` so it's never coplanar with `.leaf` at 0°/180°.
- Faces use `box-shadow` (not `filter`) for lift shadow.
- One shared duration drives the rotation, the curl shading, and any seam animation.

## When this is the wrong skill

If the bug is logic (wrong page index, off-by-one, state not updating, event not firing) rather than a
*rendering* glitch, this isn't it — debug the state/handlers normally. This skill is specifically for
when the **geometry/rendering** of a transform or 3D effect looks wrong during motion.
