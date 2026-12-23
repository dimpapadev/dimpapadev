// ============================================================================
// RADIOHEAD — "JIGSAW FALLING INTO PLACE" (LYRIC-SYNCED 4-ACT ONE-WAY SEQUENCE)
//   Strictly locked to the verified 249s In Rainbows studio track (TR2HPSjcJ7I)
//   and lrclib.net synced lyrics — NO looping back after the final act!
//
//   ACT 1 (0:00 – 1:21.0) — "Meeting People Is Easy" (The Handshake):
//     Left (warm cream/ochre) & Right (vermilion/briefcase) Stanley Donwood
//     striped silhouettes glide in from opposite sides, meeting & clasping hands
//     with a luminous dark-prism shockwave right on [0:57.7] "Just as you take my hand"!
//
//   ACT 2 (1:21.0 – 2:48.3) — "In Rainbows" Dark Psychedelic Sequence:
//     Triggered right on [1:21.0] "The walls are bending shape" — deep obsidian
//     molten wax-paint sky & 14 glossy interlocking jigsaw pieces snapping on beat!
//
//   ACT 3 (2:48.3 – 3:11.5) — Full 16mm B&W Noir Moving Rehearsal Room + GIF:
//     Hits ONLY on [2:48.3] "Just as you take the mic" / [2:51.35] "Just as you
//     dance, dance, dance" — stark moving B&W rehearsal room + swinging tungsten
//     bulbs + the authentic 29-frame Thom Yorke "dance, dance, dance" GIF!
//
//   ACT 4 (3:11.5 – 4:09 END) — Permanent Finale: Demon Bears + The Eraser Sea:
//     Triggered right on [3:11.55] "Jigsaw falling into place / Wish away nightmare"
//     and HOLDS UNTIL THE SONG FINISHES! Features Stanley Donwood's "The Eraser"
//     woodblock sea + hatted commander (ONLY in this finale!), the shocked watcher
//     in the upper-right sky, and Modified Bears continuously levitating & soaring
//     from bottom to top like flying demons until the track ends!
// ============================================================================

import handshakeLeftSrc from './assets/jigsaw-handshake-left.webp'
import handshakeRightSrc from './assets/jigsaw-handshake-right.webp'
import thomGifSheetSrc from './assets/jigsaw-thom-sheet.webp'
import donwoodBear1Src from './assets/jigsaw-donwood-bear1.webp'
import donwoodBear2Src from './assets/jigsaw-donwood-bear2.webp'
import donwoodBear3Src from './assets/jigsaw-donwood-bear3.webp'
import donwoodWatcherSrc from './assets/jigsaw-donwood-watcher.webp'
import eraserManSrc from './assets/jigsaw-eraser-man.webp'

const BPM = 83
const BEAT_SEC = 60 / BPM

// Verified lrclib.net synced lyric transition timestamps for In Rainbows studio track (249s / TR2HPSjcJ7I):
const LYRIC_TAKE_MY_HAND = 57.70     // [00:57.70] "Just as you take my hand" -> Handshake clasp shockwave!
const LYRIC_WALLS_BENDING = 81.04    // [01:21.04] "The walls are bending shape" -> Act 2: In Rainbows dark melt!
const LYRIC_DANCE_START = 168.32     // [02:48.32] "Just as you take the mic" / [02:51.35] "Just as you dance, dance, dance" -> Act 3: Noir Room + GIF!
const LYRIC_JIGSAW_FINALE = 191.55   // [03:11.55] "Jigsaw falling into place" -> Act 4: Permanent Finale (Flying Demon Bears + Eraser Sea)!

// 29-frame bundled sprite sheet of the authentic Thom Yorke Jigsaw helmet-cam GIF
const GIF_FRAMES = 29
const GIF_COLS = 5
const GIF_FW = 280
const GIF_FH = 188
const GIF_FPS = 10.0

// Moody, painterly In Rainbows wax-pigment palette (dark, cohesive — ZERO cheesy disco!)
const RAINBOWS_PALETTE = [
  { r: 214, g: 52, b: 36 },  // burnt vermilion
  { r: 226, g: 152, b: 38 }, // dark saffron-ochre
  { r: 44, g: 132, b: 98 },  // deep acid-emerald
  { r: 46, g: 88, b: 158 },  // bruised midnight-cerulean
  { r: 174, g: 58, b: 96 },  // dark wax-crimson
  { r: 218, g: 184, b: 112 },// warm raw-parchment gold
]

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function loadImg(src, onReady) {
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => onReady(img)
  img.src = src
}

// Draw a sculpted classic interlocking jigsaw puzzle piece centered at (0,0) with half-size s
function traceJigsawPath(ctx, s, tabs) {
  const r = s * 0.27
  const neck = s * 0.16
  ctx.beginPath()
  ctx.moveTo(-s, -s)
  // Top edge
  if (tabs[0] !== 0) {
    const d = tabs[0]
    ctx.lineTo(-neck, -s)
    ctx.bezierCurveTo(-neck * 1.4, -s - d * r * 1.55, neck * 1.4, -s - d * r * 1.55, neck, -s)
  }
  ctx.lineTo(s, -s)
  // Right edge
  if (tabs[1] !== 0) {
    const d = tabs[1]
    ctx.lineTo(s, -neck)
    ctx.bezierCurveTo(s + d * r * 1.55, -neck * 1.4, s + d * r * 1.55, neck * 1.4, s, neck)
  }
  ctx.lineTo(s, s)
  // Bottom edge
  if (tabs[2] !== 0) {
    const d = tabs[2]
    ctx.lineTo(neck, s)
    ctx.bezierCurveTo(neck * 1.4, s + d * r * 1.55, -neck * 1.4, s + d * r * 1.55, -neck, s)
  }
  ctx.lineTo(-s, s)
  // Left edge
  if (tabs[3] !== 0) {
    const d = tabs[3]
    ctx.lineTo(-s, neck)
    ctx.bezierCurveTo(-s - d * r * 1.55, neck * 1.4, -s - d * r * 1.55, -neck * 1.4, -s, -neck)
  }
  ctx.closePath()
}

export class JigsawScene {
  constructor() {
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')
    this.w = 1024
    this.h = 560
    this.canvas.width = this.w
    this.canvas.height = this.h

    // Dedicated offscreen buffer so the Thom Yorke GIF gets a soft feathered noir vignette (zero harsh box!)
    this.gifBuf = document.createElement('canvas')
    this.gifBuf.width = 512
    this.gifBuf.height = 344
    this.gifCtx = this.gifBuf.getContext('2d')

    this.active = false
    this.fade = 0
    this.seqElapsed = 0
    this.lastMs = performance.now()

    // Live chapter weights exported to vistaMat (sky / sun / islands / sea evolve 1:1!)
    this.ch2Rainbows = 0
    this.ch3Noir = 0
    this.ch4Sketch = 0

    // Loaded high-res art assets
    this.imgHandLeft = null
    this.imgHandRight = null
    this.imgGifSheet = null
    this.imgBears = [null, null, null]
    this.imgWatcher = null
    this.imgEraserMan = null

    loadImg(handshakeLeftSrc, (im) => { this.imgHandLeft = im })
    loadImg(handshakeRightSrc, (im) => { this.imgHandRight = im })
    loadImg(thomGifSheetSrc, (im) => { this.imgGifSheet = im })
    loadImg(donwoodBear1Src, (im) => { this.imgBears[0] = im })
    loadImg(donwoodBear2Src, (im) => { this.imgBears[1] = im })
    loadImg(donwoodBear3Src, (im) => { this.imgBears[2] = im })
    loadImg(donwoodWatcherSrc, (im) => { this.imgWatcher = im })
    loadImg(eraserManSrc, (im) => { this.imgEraserMan = im })

    // Pre-seeded vertical Donwood painterly rain-stripes for Chapter 1
    this.ch1Stripes = Array.from({ length: 28 }, (_, i) => ({
      x: (i + 0.5) / 28 + (((i * 73) % 19) - 9) * 0.0025,
      w: 0.0022 + ((i * 29) % 7) * 0.0014,
      speed: 0.06 + ((i * 17) % 11) * 0.011,
      phase: ((i * 41) % 100) / 100,
      colIdx: i % RAINBOWS_PALETTE.length,
    }))

    // Pre-seeded 14 sculpted Jigsaw Puzzle Pieces for Chapter 2 (In Rainbows) & Chapter 3 (B&W Noir)
    this.pieces = Array.from({ length: 14 }, (_, i) => {
      const col = i % 5
      const row = Math.floor(i / 5)
      const angle = (i / 14) * Math.PI * 2 + 0.35
      return {
        // Loose orbiting start position around outer window edges
        startX: 0.5 + Math.cos(angle) * (0.42 + (i % 3) * 0.11),
        startY: 0.48 + Math.sin(angle) * (0.34 + ((i + 1) % 3) * 0.09),
        // Interlocking target mosaic position near center
        targetX: 0.28 + col * 0.11 + (row % 2) * 0.02,
        targetY: 0.25 + row * 0.185,
        size: 0.044 + (i % 3) * 0.012,
        rotStart: ((i % 2 === 0 ? 1 : -1) * (0.55 + (i % 4) * 0.35)),
        tabs: [
          (i % 2 === 0 ? 1 : -1),
          ((i + 1) % 3 === 0 ? -1 : 1),
          ((i + 2) % 2 === 0 ? 1 : -1),
          (i % 3 === 0 ? 1 : -1),
        ],
        colIdx: i % RAINBOWS_PALETTE.length,
        delay: (i * 0.045) % 0.42,
        phase: i * 1.13,
      }
    })

    // Pre-seeded 16 Stanley Donwood Flying Demon Bears for the permanent Act 4 Finale!
    // Continuously levitate & soar bottom-to-top (rising out of The Eraser sea up into the sky & looming toward the glass) until the song ends!
    this.flyingBears = Array.from({ length: 16 }, (_, i) => {
      const depth = i < 5 ? 0.55 + i * 0.07 : i < 11 ? 0.85 + (i - 5) * 0.08 : 1.25 + (i - 11) * 0.10
      return {
        spriteIdx: i % 3,
        // Spread across left & center sky so the shocked upper-right watcher stares cleanly at the ascending demon swarm!
        laneX: 0.12 + ((i * 0.167 + 0.05) % 0.60),
        driftX: -0.09 + ((i * 37) % 13) * 0.011,
        phase: (i / 16 + ((i * 0.041) % 0.04)) % 1.0,
        speed: 0.095 + depth * 0.048 + (i % 4) * 0.012,
        depth,
        tiltBase: -0.20 + ((i * 29) % 9) * 0.048,
        wobPhase: i * 1.71,
        levAmp: 0.022 + (i % 4) * 0.008, // Eerie levitation bob as they ascend like flying demons!
        flip: i % 5 === 0 ? -1 : 1,
      }
    })

    // Pre-seeded floating darkroom dust motes for Chapter 3 rehearsal room
    this.roomDust = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 73.1) % 100) / 100,
      y: ((i * 41.7) % 100) / 100,
      r: 0.9 + (i % 4) * 0.65,
      vx: -0.008 + ((i * 19) % 11) * 0.0018,
      vy: -0.014 - (i % 5) * 0.004,
      phase: i * 1.37,
    }))
  }

  reset() {
    this.seqElapsed = 0
    this.ch2Rainbows = 0
    this.ch3Noir = 0
    this.ch4Sketch = 0
  }

  resize(winW, winH) {
    if (!winW || !winH) return
    const targetW = Math.max(540, Math.min(1280, Math.round(winW * 1.1)))
    const targetH = Math.max(320, Math.min(760, Math.round(winH * 1.1)))
    if (Math.abs(targetW - this.w) > 24 || Math.abs(targetH - this.h) > 24) {
      this.w = targetW
      this.h = targetH
      this.canvas.width = targetW
      this.canvas.height = targetH
    }
  }

  render({ isActive = false, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 2.4)
      this.seqElapsed += dt
    } else {
      // Snappy fade-out so switching tracks leaves zero lingering ghosts!
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.ch2Rainbows = 0
        this.ch3Noir = 0
        this.ch4Sketch = 0
      }
    }

    this.active = this.fade > 0.004
    if (!this.active) return false

    const ctx = this.ctx
    const W = this.w
    const H = this.h
    ctx.clearRect(0, 0, W, H)

    // Lock story transitions strictly to real YouTube song playback time (no racing ahead while buffering!)
    // Use continuous seqElapsed strictly for smooth fluid motion & levitation loops.
    const tSong = Math.max(0, songSec || 0)
    const tAnim = this.seqElapsed

    // Driving 83 BPM (quarter) & 166 BPM (eighth-note acoustic guitar) pulse envelopes
    const beatPos = (tAnim / BEAT_SEC) % 1
    const eighthPos = ((tAnim * 2) / BEAT_SEC) % 1
    const kickPulse = Math.exp(-beatPos * 4.8) * 0.62 + Math.min(1, beatEnergy) * 0.55
    const drivePulse = Math.exp(-eighthPos * 5.8) * 0.45 + Math.min(1, beatEnergy) * 0.45

    // =========================================================================
    // LYRIC-SYNCED ONE-WAY 4-ACT PROGRESSION (NO LOOPING BACK!)
    //   Act 1 (0:00 – 1:21.0):   Donwood Handshake (clasp ripple on 0:57.7 "Just as you take my hand")
    //   Act 2 (1:21.0 – 2:48.3): Dark In Rainbows Painterly Wax & Jigsaw ("The walls are bending shape")
    //   Act 3 (2:48.3 – 3:11.5): Full 16mm B&W Noir Room + Thom GIF ONLY on "Just as you dance, dance, dance"!
    //   Act 4 (3:11.5 – END):    PERMANENT FINALE ("Jigsaw falling into place") — stays here with
    //                            The Eraser Sea + Watcher + demon-levitating bears until song ends!
    // =========================================================================
    const toCh2 = smoothstep(LYRIC_WALLS_BENDING - 1.2, LYRIC_WALLS_BENDING + 1.4, tSong)
    const toCh3 = smoothstep(LYRIC_DANCE_START - 0.6, LYRIC_DANCE_START + 0.9, tSong)
    const toCh4 = smoothstep(LYRIC_JIGSAW_FINALE - 0.8, LYRIC_JIGSAW_FINALE + 1.4, tSong)

    const wCh1 = clamp(1 - toCh2, 0, 1)
    const wCh2 = clamp(toCh2 * (1 - toCh3), 0, 1)
    const wCh3 = clamp(toCh3 * (1 - toCh4), 0, 1)
    const wCh4 = clamp(toCh4, 0, 1) // Stays locked at 1.0 from 3:11.5 until the end of the song!

    this.ch2Rainbows = wCh2
    this.ch3Noir = wCh3
    this.ch4Sketch = wCh4

    ctx.save()
    ctx.globalAlpha = this.fade

    // Render active act(s) cleanly with smooth filmic cross-dissolves
    if (wCh1 > 0.008) {
      this._drawChapter1Handshake(ctx, W, H, tSong, tAnim, wCh1, kickPulse, drivePulse)
    }
    if (wCh2 > 0.008) {
      const ch2Local = clamp((tSong - LYRIC_WALLS_BENDING) / (LYRIC_DANCE_START - LYRIC_WALLS_BENDING), 0, 1)
      this._drawChapter2InRainbows(ctx, W, H, ch2Local, tAnim, wCh2, kickPulse, drivePulse)
    }
    if (wCh3 > 0.008) {
      const ch3Local = clamp((tSong - LYRIC_DANCE_START) / (LYRIC_JIGSAW_FINALE - LYRIC_DANCE_START), 0, 1)
      this._drawChapter3NoirRoomAndGif(ctx, W, H, ch3Local, tAnim, wCh3, kickPulse, drivePulse)
    }
    if (wCh4 > 0.008) {
      const ch4Enter = clamp((tSong - (LYRIC_JIGSAW_FINALE - 0.6)) / 3.2, 0, 1)
      this._drawChapter4DonwoodBears(ctx, W, H, ch4Enter, tAnim, wCh4, kickPulse, drivePulse)
      // Stanley Donwood "The Eraser" woodblock sea + hatted commander ONLY for the final sequence!
      this._drawEraserLinocutSea(ctx, W, H, tAnim, wCh4, kickPulse, drivePulse)
    }

    ctx.restore()
    return true
  }

  // ===========================================================================
  // CHAPTER 1: STANLEY DONWOOD HANDSHAKE ("MEETING PEOPLE IS EASY")
  //   Left (cream/ochre) & Right (vermilion/briefcase) figures glide in from
  //   opposite sides of the window, clasp hands cleanly at center, & ripple!
  // ===========================================================================
  _drawChapter1Handshake(ctx, W, H, localT, t, weight, kick, drive) {
    ctx.save()
    ctx.globalAlpha *= weight

    // 1. Subtle vertical Donwood painterly drip-stripes drifting slowly through the dark backdrop
    for (let i = 0; i < this.ch1Stripes.length; i++) {
      const s = this.ch1Stripes[i]
      const c = RAINBOWS_PALETTE[s.colIdx]
      const sy = ((s.phase + t * s.speed) % 1.35) - 0.2
      const x = s.x * W
      const sw = Math.max(1.5, s.w * W)
      const sh = H * (0.28 + (i % 4) * 0.11)
      const grad = ctx.createLinearGradient(x, sy * H, x, sy * H + sh)
      grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b},0)`)
      grad.addColorStop(0.5, `rgba(${c.r},${c.g},${c.b},${(0.11 + kick * 0.08).toFixed(3)})`)
      grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`)
      ctx.fillStyle = grad
      ctx.fillRect(x - sw * 0.5, sy * H, sw, sh)
    }

    // 2. Approach easing: stride in across the opening acoustic guitar (0.5s -> 14s) so the composition
    //    forms cinematically early, then LOCK & PULSE WITH A SHOCKWAVE right on [0:57.7] "Just as you take my hand"!
    const walkTime = Math.max(localT, t)
    const rawApproach = clamp((walkTime - 0.5) / 11.5, 0, 1)
    const approach = 1 - Math.pow(1 - rawApproach, 2.2)
    const strideActive = clamp(1 - smoothstep(0.86, 1.0, rawApproach), 0, 1)
    const clasped = smoothstep(0.92, 1.0, rawApproach)

    // First handshake touch ripple at ~12s AND grand lyric-synced ripple right on [0:57.7] "Just as you take my hand"!
    const ripples = [walkTime - 11.8, localT - LYRIC_TAKE_MY_HAND]
    for (let ri = 0; ri < ripples.length; ri++) {
      const impactAge = ripples[ri]
      if (impactAge > 0 && impactAge < 3.8) {
        const ip = impactAge / 3.8
        const cx = W * 0.50
        const cy = H * 0.575
        const rad = (0.04 + ip * 0.52) * Math.min(W, H)
        const alpha = (1 - ip) * (1 - ip) * (ri === 1 ? 0.78 : 0.52)
        ctx.save()
        ctx.strokeStyle = `rgba(236, 184, 92, ${alpha.toFixed(3)})`
        ctx.lineWidth = Math.max(1.5, (1 - ip) * (ri === 1 ? 5.2 : 3.8))
        ctx.beginPath()
        ctx.arc(cx, cy, rad, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = `rgba(222, 62, 42, ${(alpha * 0.80).toFixed(3)})`
        ctx.lineWidth = Math.max(1, (1 - ip) * 2.6)
        ctx.beginPath()
        ctx.arc(cx, cy, rad * 0.76, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }
    }

    // Subtle warm-ochre & crimson glow behind the clasped center point
    if (clasped > 0.02) {
      const cx = W * 0.50
      const cy = H * 0.575
      const glowR = H * (0.20 + kick * 0.05)
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR)
      g.addColorStop(0, `rgba(246, 212, 132, ${(0.28 * clasped * (0.75 + kick * 0.35)).toFixed(3)})`)
      g.addColorStop(0.45, `rgba(218, 66, 44, ${(0.14 * clasped).toFixed(3)})`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2)
      ctx.fill()
    }

    // 3. Draw Left & Right Stanley Donwood Striped Figures walking in and clasping hands!
    //    Measured exact hand fingertips:
    //      Left  (292x680): x_tip = 0.979 * wL, y_tip = 0.628 * hFig
    //      Right (325x680): x_tip = 0.015 * wR, y_tip = 0.609 * hFig
    const figH = Math.min(H * 0.70, W * 0.44)
    const baseY = H * 0.49
    const handshakeX = W * 0.50

    // Handshake beat shake once clasped!
    const shakeY = clasped * Math.sin(t * Math.PI * 2 / BEAT_SEC) * H * 0.0085 * (0.45 + drive * 0.55)

    // Left figure (warm cream/ochre vertical stripes)
    if (this.imgHandLeft) {
      const aspectL = this.imgHandLeft.width / Math.max(1, this.imgHandLeft.height)
      const figWL = figH * aspectL
      // Locked X so its outstretched hand overlaps cleanly into center clasp
      const lockedLeftX = handshakeX - figWL * 0.945
      const startLeftX = -figWL * 0.82
      const curLeftX = startLeftX + (lockedLeftX - startLeftX) * approach
      const walkBobL = Math.abs(Math.sin(localT * 4.4)) * H * 0.016 * strideActive
      const leanL = Math.sin(localT * 4.4) * 0.032 * strideActive + clasped * 0.012 * Math.sin(t * 2.1)

      ctx.save()
      ctx.translate(curLeftX + figWL * 0.5, baseY - walkBobL + shakeY * 0.5)
      ctx.rotate(leanL)
      ctx.drawImage(this.imgHandLeft, -figWL * 0.5, -figH * 0.5, figWL, figH)
      ctx.restore()
    }

    // Right figure (vermilion red front / briefcase)
    if (this.imgHandRight) {
      const aspectR = this.imgHandRight.width / Math.max(1, this.imgHandRight.height)
      const figWR = figH * aspectR
      // Locked X & slight +0.018*figH vertical alignment so both palms clasp seamlessly!
      const lockedRightX = handshakeX - figWR * 0.055
      const startRightX = W + figWR * 0.06
      const curRightX = startRightX + (lockedRightX - startRightX) * approach
      const walkBobR = Math.abs(Math.sin(localT * 4.4 + Math.PI * 0.5)) * H * 0.016 * strideActive
      const leanR = -Math.sin(localT * 4.4 + Math.PI * 0.5) * 0.032 * strideActive - clasped * 0.012 * Math.sin(t * 2.1)

      ctx.save()
      ctx.translate(curRightX + figWR * 0.5, baseY + figH * 0.018 - walkBobR + shakeY * 0.5)
      ctx.rotate(leanR)
      ctx.drawImage(this.imgHandRight, -figWR * 0.5, -figH * 0.5, figWR, figH)
      ctx.restore()
    }

    // Subtle dark-glass interlocking jigsaw outlines drifting quietly behind/around the figures once clasped
    if (clasped > 0.15) {
      ctx.save()
      ctx.globalAlpha *= clasped * 0.28
      for (let i = 0; i < 6; i++) {
        const p = this.pieces[i * 2]
        const px = (0.14 + (i % 3) * 0.36 + Math.sin(t * 0.5 + p.phase) * 0.02) * W
        const py = (0.24 + Math.floor(i / 3) * 0.44 + Math.cos(t * 0.45 + p.phase) * 0.02) * H
        const ps = p.size * Math.min(W, H) * (0.85 + kick * 0.10)
        const c = RAINBOWS_PALETTE[p.colIdx]
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(Math.sin(t * 0.4 + p.phase) * 0.25)
        traceJigsawPath(ctx, ps, p.tabs)
        ctx.strokeStyle = `rgba(${c.r},${c.g},${c.b},0.65)`
        ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.restore()
      }
      ctx.restore()
    }

    ctx.restore()
  }

  // ===========================================================================
  // CHAPTER 2: "IN RAINBOWS" DARK PSYCHEDELIC SEQUENCE
  //   Same dark, painterly artistic discipline as Massive Attack — molten wax
  //   drips & 14 sculpted interlocking jigsaw puzzle pieces snapping into place!
  // ===========================================================================
  _drawChapter2InRainbows(ctx, W, H, p, t, weight, kick, drive) {
    ctx.save()
    ctx.globalAlpha *= weight

    // 1. Slow dark molten Stanley Donwood wax-paint ribbons swirling behind the jigsaw pieces
    const cx = W * 0.5
    const cy = H * 0.48
    for (let r = 0; r < 5; r++) {
      const c = RAINBOWS_PALETTE[r]
      const ang = t * (0.22 + r * 0.05) * (r % 2 === 0 ? 1 : -1) + r * 1.25
      const ox = cx + Math.cos(ang) * W * (0.14 + r * 0.03)
      const oy = cy + Math.sin(ang * 0.85) * H * (0.10 + r * 0.025)
      const rad = Math.min(W, H) * (0.24 + (r % 3) * 0.08 + kick * 0.04)
      const grad = ctx.createRadialGradient(ox, oy, rad * 0.08, ox, oy, rad)
      grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${(0.24 + kick * 0.14).toFixed(3)})`)
      grad.addColorStop(0.55, `rgba(${c.r},${c.g},${c.b},0.07)`)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(ox, oy, rad, 0, Math.PI * 2)
      ctx.fill()
    }

    // 2. Molten dark-wax paint drips descending softly from the top window frame
    ctx.save()
    for (let i = 0; i < 16; i++) {
      const c = RAINBOWS_PALETTE[i % RAINBOWS_PALETTE.length]
      const dx = ((i + 0.5) / 16 + Math.sin(i * 4.3) * 0.018) * W
      const dripLen = H * (0.10 + 0.24 * Math.pow(Math.sin(p * Math.PI * 0.9 + i * 0.45) * 0.5 + 0.5, 1.5))
      const dw = Math.max(3, W * (0.006 + (i % 3) * 0.003))
      const g = ctx.createLinearGradient(dx, 0, dx, dripLen)
      g.addColorStop(0, `rgba(${c.r},${c.g},${c.b},0.46)`)
      g.addColorStop(0.75, `rgba(${c.r},${c.g},${c.b},0.22)`)
      g.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(dx - dw * 0.5, -4, dw, dripLen, dw * 0.5)
      ctx.fill()
    }
    ctx.restore()

    // 3. 14 Sculpted Interlocking Jigsaw Puzzle Pieces orbiting in & snapping into place on the beat!
    //    p = 0.0 -> 0.55: converge & lock into interlocking mosaic
    //    p = 0.55 -> 0.78: breathe & shimmer as a locked mosaic
    //    p = 0.78 -> 1.00: scatter outward & drain into monochrome for Chapter 3!
    const scatter = smoothstep(0.76, 1.0, p)
    const minDim = Math.min(W, H)

    for (let i = 0; i < this.pieces.length; i++) {
      const pc = this.pieces[i]
      const lockP = smoothstep(pc.delay, pc.delay + 0.46, p)
      const c = RAINBOWS_PALETTE[pc.colIdx]

      // Beat-synced jitter & snap recoil
      const snapKick = lockP > 0.85 && scatter < 0.2 ? kick * 0.008 : 0
      const wobbleX = Math.sin(t * 1.4 + pc.phase) * 0.014 * (1 - lockP * 0.78)
      const wobbleY = Math.cos(t * 1.2 + pc.phase) * 0.014 * (1 - lockP * 0.78)

      let nx = pc.startX + (pc.targetX - pc.startX) * lockP + wobbleX
      let ny = pc.startY + (pc.targetY - pc.startY) * lockP + wobbleY

      // Scatter gently outward as color drains toward Chapter 3 B&W Noir
      if (scatter > 0.001) {
        nx += (pc.startX - 0.5) * scatter * 0.65
        ny += (pc.startY - 0.5) * scatter * 0.55
      }

      const rot = pc.rotStart * (1 - lockP) + scatter * pc.rotStart * 1.15 + Math.sin(t * 0.9 + pc.phase) * 0.04
      const s = pc.size * minDim * (1 + snapKick * 4.5 + drive * 0.04)

      ctx.save()
      ctx.translate(nx * W, ny * H)
      ctx.rotate(rot)

      // Soft dark wax shadow behind piece
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)'
      ctx.shadowBlur = 12
      ctx.shadowOffsetY = 4

      traceJigsawPath(ctx, s, pc.tabs)
      // Rich dark glossy wax fill (desaturates smoothly as Chapter 3 Noir approaches!)
      const desat = scatter * 0.88
      const luma = Math.round(c.r * 0.3 + c.g * 0.59 + c.b * 0.11)
      const rr = Math.round(c.r * (1 - desat) + luma * desat)
      const gg = Math.round(c.g * (1 - desat) + luma * desat)
      const bb = Math.round(c.b * (1 - desat) + luma * desat)

      const fillG = ctx.createLinearGradient(-s, -s, s, s)
      fillG.addColorStop(0, `rgba(${Math.round(rr * 0.42)}, ${Math.round(gg * 0.42)}, ${Math.round(bb * 0.42)}, 0.84)`)
      fillG.addColorStop(0.5, `rgba(${Math.round(rr * 0.22)}, ${Math.round(gg * 0.22)}, ${Math.round(bb * 0.22)}, 0.90)`)
      fillG.addColorStop(1, `rgba(${Math.round(rr * 0.68)}, ${Math.round(gg * 0.68)}, ${Math.round(bb * 0.68)}, 0.78)`)
      ctx.fillStyle = fillG
      ctx.fill()

      ctx.shadowBlur = 0
      // Crisp luminous dark-prism bevel rim
      ctx.strokeStyle = `rgba(${Math.min(255, rr + 48)}, ${Math.min(255, gg + 48)}, ${Math.min(255, bb + 48)}, ${(0.55 + kick * 0.35).toFixed(3)})`
      ctx.lineWidth = 1.6
      ctx.stroke()

      // Fine diagonal painterly brushwork streak inside each piece
      ctx.clip()
      ctx.strokeStyle = `rgba(255, 244, 224, ${(0.09 + drive * 0.08).toFixed(3)})`
      ctx.lineWidth = s * 0.22
      ctx.beginPath()
      ctx.moveTo(-s * 1.2, -s * 0.2 + Math.sin(t + pc.phase) * s * 0.2)
      ctx.lineTo(s * 1.2, s * 0.4)
      ctx.stroke()

      ctx.restore()
    }

    ctx.restore()
  }

  // ===========================================================================
  // CHAPTER 3: FULL 16MM B&W NOIR MOVING REHEARSAL ROOM + THOM YORKE GIF!
  //   Moving perspective B&W studio/rehearsal room panning, tilting & bobbing
  //   in handheld lockstep with the authentic 29-frame helmet-cam GIF!
  // ===========================================================================
  _drawChapter3NoirRoomAndGif(ctx, W, H, p, t, weight, kick, drive) {
    ctx.save()
    ctx.globalAlpha *= weight

    // Handheld helmet-cam sway & driving 166 BPM bob (SHARED by BOTH the B&W room AND the GIF!)
    const camX = (Math.sin(t * 1.95) * 0.048 + Math.sin(t * 4.35) * 0.014) * W
    const camY = (Math.cos(t * 2.55) * 0.028 + Math.sin(t * 5.6) * 0.010 - kick * 0.012) * H
    const camRoll = Math.sin(t * 1.65) * 0.038 + Math.cos(t * 3.8) * 0.012

    // 1. STARK MOVING 16MM BLACK-AND-WHITE PERSPECTIVE REHEARSAL ROOM BEHIND THE GIF!
    ctx.save()
    ctx.translate(W * 0.5, H * 0.5)
    ctx.rotate(camRoll)
    ctx.translate(-W * 0.5, -H * 0.5)

    // Deep darkroom charcoal base fill so full B&W noir reads cleanly edge-to-edge
    ctx.fillStyle = 'rgba(10, 10, 12, 0.86)'
    ctx.fillRect(-W * 0.15, -H * 0.15, W * 1.3, H * 1.3)

    // Vanishing point moves smoothly with handheld camera sway
    const vpX = W * 0.5 + camX * 1.25
    const vpY = H * 0.46 + camY * 1.15
    const roomBW = W * 0.46
    const roomBH = H * 0.48
    const bx0 = vpX - roomBW * 0.5
    const bx1 = vpX + roomBW * 0.5
    const by0 = vpY - roomBH * 0.5
    const by1 = vpY + roomBH * 0.5

    // Back rehearsal wall (dark matte acoustic concrete)
    const backGrad = ctx.createRadialGradient(vpX, vpY, 10, vpX, vpY, roomBW * 0.9)
    const flicker = 0.86 + 0.14 * Math.sin(t * 27.0) + kick * 0.18
    backGrad.addColorStop(0, `rgba(${Math.round(54 * flicker)}, ${Math.round(54 * flicker)}, ${Math.round(58 * flicker)}, 0.92)`)
    backGrad.addColorStop(1, 'rgba(14, 14, 16, 0.96)')
    ctx.fillStyle = backGrad
    ctx.fillRect(bx0, by0, roomBW, roomBH)

    // Left perspective wall with moving vertical acoustic panels & studio doorway light slit
    const leftGrad = ctx.createLinearGradient(-W * 0.1, 0, bx0, 0)
    leftGrad.addColorStop(0, 'rgba(26, 26, 29, 0.95)')
    leftGrad.addColorStop(1, 'rgba(46, 46, 50, 0.85)')
    ctx.fillStyle = leftGrad
    ctx.beginPath()
    ctx.moveTo(-W * 0.15, -H * 0.15)
    ctx.lineTo(bx0, by0)
    ctx.lineTo(bx0, by1)
    ctx.lineTo(-W * 0.15, H * 1.15)
    ctx.closePath()
    ctx.fill()

    // Right perspective wall
    const rightGrad = ctx.createLinearGradient(W * 1.1, 0, bx1, 0)
    rightGrad.addColorStop(0, 'rgba(22, 22, 25, 0.95)')
    rightGrad.addColorStop(1, 'rgba(42, 42, 46, 0.85)')
    ctx.fillStyle = rightGrad
    ctx.beginPath()
    ctx.moveTo(W * 1.15, -H * 0.15)
    ctx.lineTo(bx1, by0)
    ctx.lineTo(bx1, by1)
    ctx.lineTo(W * 1.15, H * 1.15)
    ctx.closePath()
    ctx.fill()

    // Ceiling & dark wooden rehearsal floorboards
    ctx.fillStyle = 'rgba(16, 16, 18, 0.94)'
    ctx.beginPath()
    ctx.moveTo(-W * 0.15, -H * 0.15)
    ctx.lineTo(W * 1.15, -H * 0.15)
    ctx.lineTo(bx1, by0)
    ctx.lineTo(bx0, by0)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = 'rgba(20, 20, 22, 0.94)'
    ctx.beginPath()
    ctx.moveTo(-W * 0.15, H * 1.15)
    ctx.lineTo(W * 1.15, H * 1.15)
    ctx.lineTo(bx1, by1)
    ctx.lineTo(bx0, by1)
    ctx.closePath()
    ctx.fill()

    // Crisp monochrome architectural perspective lines, ceiling rafters, wall panels & floorboards!
    ctx.strokeStyle = 'rgba(185, 185, 192, 0.24)'
    ctx.lineWidth = 1.4
    // Corner seams
    const corners = [
      [-W * 0.15, -H * 0.15, bx0, by0],
      [W * 1.15, -H * 0.15, bx1, by0],
      [-W * 0.15, H * 1.15, bx0, by1],
      [W * 1.15, H * 1.15, bx1, by1],
    ]
    ctx.beginPath()
    corners.forEach(([x0, y0, x1, y1]) => { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1) })
    ctx.strokeRect(bx0, by0, roomBW, roomBH)
    ctx.stroke()

    // Scrolling perspective wall ribs & ceiling beams (creates visceral forward/swaying handheld room motion!)
    const depthSteps = 6
    const travel = (t * 0.42) % 1
    ctx.strokeStyle = 'rgba(165, 165, 174, 0.17)'
    ctx.lineWidth = 1.2
    for (let d = 0; d < depthSteps; d++) {
      const f = ((d + travel) / depthSteps)
      const z = f * f // perspective foreshortening!
      const lx = bx0 + (-W * 0.15 - bx0) * z
      const rx = bx1 + (W * 1.15 - bx1) * z
      const ty = by0 + (-H * 0.15 - by0) * z
      const by = by1 + (H * 1.15 - by1) * z
      ctx.strokeRect(lx, ty, rx - lx, by - ty)
    }

    // Perspective wooden floor planks & overhead acoustic ceiling slats
    ctx.strokeStyle = 'rgba(155, 155, 162, 0.14)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let k = 1; k <= 7; k++) {
      const u = k / 8
      const bFx = bx0 + roomBW * u
      const nFx = -W * 0.15 + W * 1.3 * u
      ctx.moveTo(bFx, by1)
      ctx.lineTo(nFx, H * 1.15)
      ctx.moveTo(bFx, by0)
      ctx.lineTo(nFx, -H * 0.15)
    }
    ctx.stroke()

    // 2. TWO SWINGING OVERHEAD B&W NOIR TUNGSTEN BULBS CASTING VOLUMETRIC LIGHT CONES!
    const lamps = [
      { anchorX: W * 0.23 + camX * 0.4, len: H * 0.22, swing: Math.sin(t * 2.15 + 0.4) * 0.22 },
      { anchorX: W * 0.77 + camX * 0.4, len: H * 0.24, swing: Math.sin(t * 1.92 + 2.3) * 0.20 },
    ]
    lamps.forEach((lp, idx) => {
      const bx = lp.anchorX + Math.sin(lp.swing) * lp.len
      const by = -H * 0.04 + Math.cos(lp.swing) * lp.len
      const bulbPulse = 0.72 + 0.28 * Math.sin(t * 19.0 + idx * 3.1) + kick * 0.28

      // Volumetric noir light cone sweeping across the moving walls
      ctx.save()
      const coneW = W * 0.28
      const coneH = H * 0.92
      const coneG = ctx.createLinearGradient(bx, by, bx + Math.sin(lp.swing) * W * 0.25, by + coneH)
      coneG.addColorStop(0, `rgba(240, 240, 244, ${(0.22 * bulbPulse).toFixed(3)})`)
      coneG.addColorStop(0.55, `rgba(190, 190, 198, ${(0.07 * bulbPulse).toFixed(3)})`)
      coneG.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = coneG
      ctx.beginPath()
      ctx.moveTo(bx - 6, by)
      ctx.lineTo(bx + 6, by)
      ctx.lineTo(bx + coneW * 0.65 + Math.sin(lp.swing) * W * 0.25, by + coneH)
      ctx.lineTo(bx - coneW * 0.65 + Math.sin(lp.swing) * W * 0.25, by + coneH)
      ctx.closePath()
      ctx.fill()

      // Black hanging cord + metal shade + stark white filament bulb glow
      ctx.strokeStyle = 'rgba(210, 210, 215, 0.42)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(lp.anchorX, -H * 0.08)
      ctx.lineTo(bx, by)
      ctx.stroke()

      const halo = ctx.createRadialGradient(bx, by + 3, 1, bx, by + 3, 28 + kick * 12)
      halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, 0.95 * bulbPulse).toFixed(3)})`)
      halo.addColorStop(0.35, `rgba(220, 220, 226, ${(0.34 * bulbPulse).toFixed(3)})`)
      halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(bx, by + 3, 28 + kick * 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })

    ctx.restore() // end moving room transform

    // 3. FLOATING MONOCHROME JIGSAW SHARDS ORBITING IN THE B&W REHEARSAL ROOM!
    ctx.save()
    for (let i = 0; i < 8; i++) {
      const pc = this.pieces[i]
      const side = i % 2 === 0 ? -1 : 1
      const orbitA = t * (0.48 + (i % 3) * 0.14) * side + pc.phase
      const px = W * 0.5 + Math.cos(orbitA) * W * (0.31 + (i % 3) * 0.065) + camX * 0.35
      const py = H * 0.48 + Math.sin(orbitA * 1.15) * H * (0.26 + (i % 2) * 0.11) + camY * 0.35
      const ps = pc.size * Math.min(W, H) * 0.72
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(orbitA * 0.65)
      traceJigsawPath(ctx, ps, pc.tabs)
      ctx.fillStyle = 'rgba(20, 20, 22, 0.72)'
      ctx.fill()
      ctx.strokeStyle = `rgba(225, 225, 232, ${(0.36 + drive * 0.28).toFixed(3)})`
      ctx.lineWidth = 1.25
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()

    // 4. AUTHENTIC 29-FRAME THOM YORKE HELMET-CAM GIF COMPOSITED WITH FEATHERED NOIR VIGNETTE!
    if (this.imgGifSheet) {
      const frameIdx = Math.floor(t * GIF_FPS) % GIF_FRAMES
      const fr = Math.floor(frameIdx / GIF_COLS)
      const fc = frameIdx % GIF_COLS

      // Render active GIF frame into offscreen buffer & apply feathered elliptical darkroom vignette
      // so the footage melts seamlessly into the moving B&W rehearsal room (ZERO harsh rectangle!)
      const bw = this.gifBuf.width
      const bh = this.gifBuf.height
      const gctx = this.gifCtx
      gctx.clearRect(0, 0, bw, bh)
      gctx.globalCompositeOperation = 'source-over'
      gctx.drawImage(
        this.imgGifSheet,
        fc * GIF_FW, fr * GIF_FH, GIF_FW, GIF_FH,
        0, 0, bw, bh
      )

      // Soft feathered edge dissolve (preserves Thom's face + iconic "dance, dance, dance..." line cleanly!)
      gctx.globalCompositeOperation = 'destination-in'
      const mask = gctx.createRadialGradient(bw * 0.5, bh * 0.50, bh * 0.24, bw * 0.5, bh * 0.50, bw * 0.50)
      mask.addColorStop(0, 'rgba(0,0,0,1)')
      mask.addColorStop(0.68, 'rgba(0,0,0,0.94)')
      mask.addColorStop(0.88, 'rgba(0,0,0,0.42)')
      mask.addColorStop(1, 'rgba(0,0,0,0)')
      gctx.fillStyle = mask
      gctx.fillRect(0, 0, bw, bh)
      gctx.globalCompositeOperation = 'source-over'

      // Draw feathered Thom Yorke helmet-cam frame moving in handheld lockstep with the rehearsal room!
      // Positioned cleanly above the rolling Eraser linocut waves so "dance, dance, dance..." never clips!
      const gifAspect = GIF_FW / GIF_FH
      const drawH = Math.min(H * 0.66, (W * 0.62) / gifAspect)
      const drawW = drawH * gifAspect
      const scalePulse = 1.0 + kick * 0.024

      ctx.save()
      ctx.translate(W * 0.5 + camX * 0.28, H * 0.43 + camY * 0.24)
      ctx.rotate(camRoll * 0.45)
      ctx.scale(scalePulse, scalePulse)
      // Subtle stark cinema projector rim glow behind Thom
      const projGlow = ctx.createRadialGradient(0, 0, drawH * 0.14, 0, 0, drawW * 0.58)
      projGlow.addColorStop(0, `rgba(235, 235, 240, ${(0.18 + kick * 0.14).toFixed(3)})`)
      projGlow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = projGlow
      ctx.beginPath()
      ctx.arc(0, 0, drawW * 0.58, 0, Math.PI * 2)
      ctx.fill()

      ctx.drawImage(this.gifBuf, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
      ctx.restore()
    }

    // 5. Drifting 16mm monochrome room dust & subtle vertical archival film scratches
    ctx.save()
    for (let i = 0; i < this.roomDust.length; i++) {
      const m = this.roomDust[i]
      const mx = ((m.x + t * m.vx + 10) % 1) * W
      const my = ((m.y + t * m.vy + 10) % 1) * H
      const ma = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2.8 + m.phase))
      ctx.fillStyle = `rgba(230, 230, 236, ${ma.toFixed(3)})`
      ctx.beginPath()
      ctx.arc(mx, my, m.r, 0, Math.PI * 2)
      ctx.fill()
    }
    // Brief authentic 16mm celluloid vertical hairline scratches on beat ticks
    const scratchTick = Math.floor(t * 14)
    for (let s = 0; s < 3; s++) {
      const hVal = Math.abs(Math.sin(scratchTick * 127.1 + s * 311.7) * 43758.5453) % 1
      if (hVal > 0.45) {
        const sx = ((Math.sin(scratchTick * 19.3 + s * 71.9) * 0.5 + 0.5) * 0.86 + 0.07) * W
        ctx.strokeStyle = `rgba(240, 240, 246, ${(0.08 + drive * 0.10).toFixed(3)})`
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(sx, 0)
        ctx.lineTo(sx + (hVal - 0.7) * 8, H)
        ctx.stroke()
      }
    }
    ctx.restore()

    ctx.restore()
  }

  // ===========================================================================
  // CHAPTER 4: STANLEY DONWOOD INK ETCHING SWARM ("BEARS FLYING TO THE SKY")
  //   Hand-drawn 12fps cel-etched diagonal crosshatch sky + 14 authentic
  //   Stanley Donwood Modified Bears soaring upward toward the heavens while
  //   the wide-eyed etched Donwood watcher stares up in awe from the right!
  // ===========================================================================
  _drawChapter4DonwoodBears(ctx, W, H, p, t, weight, kick, drive) {
    ctx.save()
    ctx.globalAlpha *= weight

    // Vintage 12fps hand-drawn ink-animation cel step so the pen-hatching feels alive & raw!
    const cel = Math.floor(t * 12)
    const celJitX = Math.sin(cel * 17.3) * 1.6
    const celJitY = Math.cos(cel * 23.7) * 1.4

    // 1. Archival parchment-mist & dark ink etching paper backdrop (luminous enough that pitch-black bears pop crisply!)
    const paperG = ctx.createRadialGradient(W * 0.42, H * 0.44, H * 0.05, W * 0.48, H * 0.50, W * 0.68)
    paperG.addColorStop(0, 'rgba(218, 214, 204, 0.88)')
    paperG.addColorStop(0.55, 'rgba(164, 160, 152, 0.84)')
    paperG.addColorStop(0.88, 'rgba(54, 52, 50, 0.88)')
    paperG.addColorStop(1, 'rgba(16, 16, 18, 0.94)')
    ctx.fillStyle = paperG
    ctx.fillRect(0, 0, W, H)

    // 2. Animated Stanley Donwood diagonal fineliner crosshatching sweeping upward in the flight direction!
    ctx.save()
    ctx.strokeStyle = 'rgba(16, 16, 18, 0.24)'
    ctx.lineWidth = 1.15
    const hatchStep = Math.max(12, Math.round(W * 0.015))
    const driftOff = (cel * 7) % (hatchStep * 3)
    ctx.beginPath()
    for (let x = -H; x < W + H; x += hatchStep) {
      const jitter = Math.sin(x * 0.13 + cel * 1.9) * 3.5
      ctx.moveTo(x + jitter + driftOff * 0.2, H + 12)
      ctx.lineTo(x - H * 0.42 + jitter + driftOff * 0.2, -12)
    }
    ctx.stroke()

    // Secondary frantic upper-right vertical scratch hatching (straight from the poster's top-right shadow!)
    ctx.strokeStyle = 'rgba(12, 12, 14, 0.34)'
    ctx.lineWidth = 1.35
    ctx.beginPath()
    for (let i = 0; i < 48; i++) {
      const hx = W * (0.52 + (i / 48) * 0.48) + Math.sin(i * 9.1 + cel) * 2.5
      const len = H * (0.28 + 0.32 * Math.sin(i * 1.7 + cel * 0.4) * 0.5 + 0.16 + kick * 0.06)
      ctx.moveTo(hx, -6)
      ctx.lineTo(hx - 14 + Math.cos(i * 3.1 + cel) * 4, len)
    }
    ctx.stroke()
    ctx.restore()

    // 3. 16 STANLEY DONWOOD MODIFIED BEARS LEVITATING & SOARING BOTTOM-TO-TOP LIKE FLYING DEMONS!
    //    Rises continuously out of The Eraser sea up toward the top sky & looms toward the window glass until the song ends!
    const minDim = Math.min(W, H)
    const vpX = W * 0.44
    const vpY = H * 0.76

    // Sort back-to-front by live depth & elevation so closer demon bears soar cleanly OVER distant bears!
    const sorted = this.flyingBears
      .map((b, idx) => ({ b, idx, prog: (b.phase + t * b.speed) % 1.0 }))
      .sort((a, c) => (a.b.depth * 0.55 + a.prog * 0.45) - (c.b.depth * 0.55 + c.prog * 0.45))

    for (let k = 0; k < sorted.length; k++) {
      const { b, idx, prog } = sorted[k]
      const img = this.imgBears[b.spriteIdx]
      if (!img) continue

      // Smooth bottom-to-top demonic levitation climb (with eerie vertical hover-surge oscillation & 3D screen-looming growth!)
      const climb = prog
      const levOsc = Math.sin(t * 3.4 + b.wobPhase) * b.levAmp * H
      const zGrow = 0.58 + Math.pow(climb, 1.35) * 0.92 // looms larger as it levitates up toward the glass & sky!

      const bx = (b.laneX + b.driftX * climb + Math.sin(t * 1.95 + b.wobPhase) * 0.024) * W
      const by = (0.86 - climb * 1.04) * H + levOsc - kick * (6 + 10 * b.depth)

      const bearH = minDim * (0.11 + b.depth * 0.145) * zGrow * (1 + drive * 0.04)
      const bearW = bearH * (img.width / Math.max(1, img.height))

      const tilt = b.tiltBase + Math.sin(t * 2.8 + b.wobPhase) * 0.10 + Math.sin(cel * 5.1 + idx) * 0.02
      const fadeIn = smoothstep(0.0, 0.12, climb)
      const fadeOut = 1.0 - smoothstep(0.86, 1.0, climb)
      const alpha = fadeIn * fadeOut * clamp(0.62 + b.depth * 0.30, 0, 1)

      ctx.save()
      ctx.globalAlpha *= clamp(alpha, 0, 1)

      // Raw sketchy ink updraft / demonic levitation streaks trailing downward beneath each ascending bear!
      ctx.strokeStyle = `rgba(18, 18, 20, ${(0.28 + climb * 0.24 + kick * 0.18).toFixed(3)})`
      ctx.lineWidth = Math.max(0.9, 0.95 * b.depth)
      for (let s = -1; s <= 1; s++) {
        const sx = bx + s * bearW * 0.24
        const sy = by + bearH * 0.32
        const slen = bearH * (0.32 + climb * 0.28 + kick * 0.16)
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(sx - b.driftX * W * 0.18 + Math.sin(cel + idx + s) * 2.5, sy + slen)
        ctx.stroke()
      }

      ctx.translate(bx + celJitX * b.depth * 0.55, by + celJitY * b.depth * 0.55)
      ctx.rotate(tilt)
      ctx.scale(b.flip, 1)
      ctx.drawImage(img, -bearW * 0.5, -bearH * 0.5, bearW, bearH)
      ctx.restore()
    }

    // 4. AUTHENTIC STANLEY DONWOOD SHOCKED WIDE-EYED WATCHER FRAMED CLEANLY IN THE UPPER-RIGHT SKY (ZERO SEA OVERLAP!)
    if (this.imgWatcher) {
      const watchEnter = smoothstep(0.02, 0.22, p)
      const wH = Math.min(H * 0.42, W * 0.27)
      const wW = wH * (this.imgWatcher.width / Math.max(1, this.imgWatcher.height))
      const wx = W * 0.86 + (1 - watchEnter) * wW * 0.55 + Math.sin(cel * 7.3) * 1.3
      // Bottom of watcher reaches ~0.54*H — cleanly above the linocut sea waves (~0.74*H..1.00*H)!
      const wy = H * 0.33 + Math.sin(t * 2.6) * H * 0.009 - kick * 3.5
      const wRot = Math.sin(t * 1.8) * 0.032 + kick * 0.018

      ctx.save()
      ctx.globalAlpha *= watchEnter * 0.96
      ctx.translate(wx, wy)
      ctx.rotate(wRot)
      ctx.drawImage(this.imgWatcher, -wW * 0.5, -wH * 0.5, wW, wH)
      ctx.restore()
    }

    // 5. Moody dark vignette framing the etched sketch cleanly inside the studio window
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.30, W * 0.5, H * 0.48, Math.max(W, H) * 0.66)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(0.75, 'rgba(10,10,12,0.22)')
    vig.addColorStop(1, 'rgba(6,6,8,0.68)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, W, H)

    ctx.restore()
  }

  // ===========================================================================
  // STANLEY DONWOOD "THE ERASER" WOODBLOCK LINOCUT SEA + HATTED COMMANDER
  //   Shown ONLY during the final sequence (Act 4, 3:11.5 -> end of song)!
  //   Layered rolling parallel black-and-bone-ivory carved woodcut wave swells
  //   curling leftward from the right/center sea toward the hatted little man
  //   standing on the left shore holding his hand out to hold back the waves!
  // ===========================================================================
  _drawEraserLinocutSea(ctx, W, H, t, weight, kick, drive) {
    ctx.save()
    ctx.globalAlpha *= weight

    const swellScale = 0.88
    const hiR = 238, hiG = 236, hiB = 230
    const inkR = 12, inkG = 12, inkB = 14

    // 4 overlapping curling woodcut wave billows (back -> foreground), sweeping leftward like The Eraser cover!
    const waves = [
      { yBase: 0.835, amp: 0.062, crestX: 0.66, width: 0.68, speed: 0.42, stripes: 7, startX: 0.18, curl: 0.055 },
      { yBase: 0.875, amp: 0.072, crestX: 0.48, width: 0.64, speed: 0.54, stripes: 7, startX: 0.13, curl: 0.068 },
      { yBase: 0.920, amp: 0.066, crestX: 0.76, width: 0.66, speed: 0.62, stripes: 6, startX: 0.22, curl: 0.052 },
      { yBase: 0.962, amp: 0.058, crestX: 0.36, width: 0.72, speed: 0.72, stripes: 6, startX: 0.04, curl: 0.046 },
    ]

    const steps = 44

    for (let wi = 0; wi < waves.length; wi++) {
      const wv = waves[wi]
      const beatLift = (kick * 0.014 + drive * 0.008) * (0.65 + wi * 0.14)
      const ampPx = H * (wv.amp * swellScale + beatLift)
      const basePx = H * (wv.yBase - (0.022 - wi * 0.004))
      const shift = Math.sin(t * wv.speed + wi * 1.65) * 0.075
      const crestU = wv.crestX + shift
      const startU = wv.startX + Math.sin(t * wv.speed * 1.1 + wi) * 0.022

      const pts = []
      for (let s = 0; s <= steps; s++) {
        const u = startU + (1.06 - startU) * (s / steps)
        const rel = (u - crestU) / (wv.width * 0.5)
        const hump = Math.exp(-rel * rel * 2.15)
        const ripple = Math.sin(u * 14.0 - t * (1.8 + wi * 0.35) + wi * 2.0) * 0.12
        const tipTaper = smoothstep(startU, startU + 0.14, u)
        const y = basePx - ampPx * (hump * 0.92 + Math.max(0, ripple) * 0.25) * tipTaper
        const curlHook = (1 - tipTaper) * W * wv.curl * Math.sin(t * 1.4 + wi) * 0.28
        pts.push({ x: u * W - curlHook, y })
      }

      // 1. Solid pitch-black woodblock ink body below the ridge
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let s = 1; s < pts.length; s++) {
        ctx.lineTo(pts[s].x, pts[s].y)
      }
      ctx.lineTo(W * 1.08, H * 1.04)
      ctx.lineTo(pts[0].x - W * 0.03, H * 1.04)
      ctx.closePath()
      ctx.fillStyle = `rgb(${inkR},${inkG},${inkB})`
      ctx.fill()

      // 2. Parallel carved ivory linocut wave-stripes nested cleanly inside the black ink silhouette!
      const stripeGap = Math.max(4.2, H * 0.014)
      const strokeW = Math.max(1.8, stripeGap * 0.44)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (let st = 0; st < wv.stripes; st++) {
        const offY = st * stripeGap + strokeW * 0.55
        const fadeSt = 1.0 - (st / wv.stripes) * 0.22
        ctx.beginPath()
        for (let s = 0; s < pts.length; s++) {
          const frac = s / (pts.length - 1)
          const fanX = (1 - frac) * st * (W * 0.0055)
          const py = pts[s].y + offY * (0.72 + 0.35 * Math.sin(frac * Math.PI))
          if (s === 0) ctx.moveTo(pts[s].x - fanX, py)
          else ctx.lineTo(pts[s].x - fanX, py)
        }
        ctx.strokeStyle = `rgba(${hiR},${hiG},${hiB},${(0.92 * fadeSt).toFixed(3)})`
        ctx.lineWidth = strokeW * (st === 0 ? 1.15 : 0.92)
        ctx.stroke()
      }
    }

    // 3. The iconic hatted Stanley Donwood "The Eraser" figure standing on the lower-left shore!
    if (this.imgEraserMan) {
      const mH = Math.min(H * 0.26, W * 0.16)
      const mW = mH * (this.imgEraserMan.width / Math.max(1, this.imgEraserMan.height))
      const mx = W * 0.075
      const my = H * 0.875 + Math.sin(t * 2.0) * 1.5

      ctx.save()
      const aura = ctx.createRadialGradient(mx, my - mH * 0.08, mW * 0.1, mx, my - mH * 0.05, mH * 0.84)
      aura.addColorStop(0, `rgba(${hiR},${hiG},${hiB},0.88)`)
      aura.addColorStop(0.55, `rgba(${hiR},${hiG},${hiB},0.36)`)
      aura.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(mx, my - mH * 0.06, mH * 0.84, 0, Math.PI * 2)
      ctx.fill()

      ctx.translate(mx, my)
      ctx.rotate(kick * 0.032)
      ctx.drawImage(this.imgEraserMan, -mW * 0.45, -mH * 0.62, mW, mH)
      ctx.restore()
    }

    ctx.restore()
  }
}
