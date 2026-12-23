import heartLinesSrc from './assets/exit-heart-lines.webp'
import heartMaskSrc from './assets/exit-heart-mask.webp'
import okcLostChildSrc from './assets/exit-okc-lostchild.webp'
import okcEscapeSrc from './assets/exit-okc-escape.webp'
import okcHighwaySrc from './assets/exit-okc-highway.webp'

// ============================================================================
// ExitMusicScene — Poetic Night-Sky Lyric Wall & Beating Anatomical Heart
//   Rendered onto an offscreen canvas and mounted natively in WebGL at z = -3.4
//   strictly BEHIND the architectural window mullions & matte-black curtains!
//
//   Aesthetic & Details:
//   • Slow, hypnotic, zero-jitter hand-drawn lyric rows ("Amatic SC") with
//     depth-of-field opacity hierarchy & drifting starlight shimmer, cleanly
//     parting around the anatomical heart's silhouette
//   • Luminous velvet-core beating anatomical heart (silky slow lub-dub breath)
//     smoothly cycling across rich twilight palette hues (arterial crimson ->
//     Aegean amber-gold -> OK Computer glacier-cyan -> twilight rose)
//   • Fine counter-rotating celestial astrolabe rings framing the heart
//   • Graceful delicate ECG heartbeat pulse wave gliding along the Aegean horizon
//   • Soft starlight ember motes rising slowly from the heart's crown into the sky
// ============================================================================

// Exact official synced timestamps for Radiohead — "Exit Music (For a Film)" (OK Computer / YouTube eVUHlIato6o)
//   0:00–0:23.5: Quiet acoustic intro (sun cracks & splits open -> heart arrives right on "WAKE FROM YOUR SLEEP"!)
//   1:26.5:      Mellotron choir enters ("BREATHE, KEEP BREATHING")
//   2:50.0:      Exact drum & fuzz-bass liftoff ("AND YOU CAN LAUGH")
//   3:52.0:      Drums drop out into quiet whispered outro
const EXIT_LYRICS_TIMELINE = [
  { start: 0.0,   end: 23.5,  text: 'EXIT MUSIC (FOR A FILM)' },
  { start: 23.5,  end: 31.4,  text: 'WAKE FROM YOUR SLEEP' },
  { start: 31.4,  end: 39.4,  text: 'THE DRYING OF YOUR TEARS' },
  { start: 39.4,  end: 55.2,  text: 'TODAY WE ESCAPE' },
  { start: 55.2,  end: 62.8,  text: 'PACK AND GET DRESSED' },
  { start: 62.8,  end: 69.7,  text: 'BEFORE YOUR FATHER HEARS US' },
  { start: 69.7,  end: 86.5,  text: 'BEFORE ALL HELL BREAKS LOOSE' },
  { start: 86.5,  end: 96.4,  text: 'BREATHE, KEEP BREATHING' },
  { start: 96.4,  end: 110.2, text: "DON'T LOSE YOUR NERVE" },
  { start: 110.2, end: 120.1, text: 'BREATHE, KEEP BREATHING' },
  { start: 120.1, end: 137.8, text: "I CAN'T DO THIS ALONE" },
  { start: 137.8, end: 145.6, text: 'SING US A SONG' },
  { start: 145.6, end: 154.0, text: 'A SONG TO KEEP US WARM' },
  { start: 154.0, end: 169.7, text: "THERE'S SUCH A CHILL" },
  { start: 169.7, end: 177.6, text: 'AND YOU CAN LAUGH' },
  { start: 177.6, end: 185.5, text: 'A SPINELESS LAUGH' },
  { start: 185.5, end: 201.3, text: 'WE HOPE YOUR RULES AND WISDOM CHOKE YOU' },
  { start: 201.3, end: 216.8, text: 'NOW WE ARE ONE IN EVERLASTING PEACE' },
  { start: 216.8, end: 270.0, text: 'WE HOPE THAT YOU CHOKE' },
]

// Rich, slow-cycling jewel-toned studio twilight palette (no harsh disco flashes!)
const HEART_PALETTE = [
  [240, 62, 74],   // Velvet arterial crimson
  [238, 152, 82],  // Warm Aegean dusk gold-amber
  [112, 198, 240], // OK Computer glacier ice-cyan
  [218, 98, 146],  // Melancholic twilight rose
]

function lerp(a, b, t) {
  return a + (b - a) * t
}

export class ExitMusicScene {
  constructor(canvas = null) {
    this.canvas = canvas || document.createElement('canvas')
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null
    this.active = false
    this.opacity = 0
    this.curText = EXIT_LYRICS_TIMELINE[0].text
    this.prevText = ''
    this.textBlend = 1
    this.elapsed = 0
    this.seqElapsed = 0
    this._lastSongSec = 0
    this._lastMs = performance.now()

    this.heartLinesImg = new Image()
    this.heartLinesImg.src = heartLinesSrc
    this.heartMaskImg = new Image()
    this.heartMaskImg.src = heartMaskSrc
    this.okcLostChildImg = new Image()
    this.okcLostChildImg.src = okcLostChildSrc
    this.okcEscapeImg = new Image()
    this.okcEscapeImg.src = okcEscapeSrc
    this.okcHighwayImg = new Image()
    this.okcHighwayImg.src = okcHighwaySrc

    // Reusable offscreen buffer for smooth dynamic color tinting of the anatomical heart linework
    this.tintCanvas = document.createElement('canvas')
    this.tintCtx = this.tintCanvas.getContext('2d')

    // Gentle floating starlight ember particles rising slowly from the beating heart & cracking sun
    this.sparks = Array.from({ length: 24 }, (_, i) => ({
      phase: i / 24,
      speed: 0.052 + (i % 5) * 0.013,
      spreadX: ((i * 37) % 100) / 100 - 0.5,
      size: 1.3 + (i % 4) * 0.72,
      swayAmp: 10 + (i % 4) * 7,
      swayFreq: 0.55 + (i % 3) * 0.25,
    }))

    // Delicate winter-chill moonlight motes / falling tears ("THE DRYING OF YOUR TEARS" / "THERE'S SUCH A CHILL")
    this.chillDrops = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 61.7 + 13) % 100) / 100,
      phase: (i * 0.137) % 1,
      speed: 0.065 + (i % 6) * 0.014,
      len: 10 + (i % 4) * 6,
      drift: -0.025 + (i % 3) * 0.012,
    }))

    // 8 organic branching arterial capillary tendrils radiating from the heart during Act III (2:50+ climax!)
    this.veins = Array.from({ length: 8 }, (_, i) => {
      const baseAngle = (i / 8) * Math.PI * 2 + ((i % 2 === 0 ? 1 : -1) * 0.18)
      return {
        angle: baseAngle,
        lenScale: 0.95 + (i % 3) * 0.28,
        curve: ((i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.09)),
        branchAt: 0.48 + (i % 3) * 0.12,
        branchDir: i % 2 === 0 ? 0.44 : -0.44,
        phase: i * 0.85,
      }
    })

    this.width = 0
    this.height = 0
    this.resize(1200, 720)
  }

  resize(cssWidth, cssHeight) {
    if (!this.canvas || !this.ctx) return
    const w = Math.max(320, Math.min(1440, Math.round(cssWidth)))
    const h = Math.max(200, Math.min(900, Math.round(cssHeight)))
    if (this.width !== w || this.height !== h || this.canvas.width !== w || this.canvas.height !== h) {
      this.width = w
      this.height = h
      this.canvas.width = w
      this.canvas.height = h
      this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    }
  }

  _getCurrentLyric(songSec) {
    for (let i = 0; i < EXIT_LYRICS_TIMELINE.length; i++) {
      const item = EXIT_LYRICS_TIMELINE[i]
      if (songSec >= item.start && songSec < item.end) return item.text
    }
    return EXIT_LYRICS_TIMELINE[EXIT_LYRICS_TIMELINE.length - 1].text
  }

  _getHeartRgb(t, climax) {
    if (climax > 0.35) {
      const p = 0.5 + 0.5 * Math.sin(t * 1.1)
      return [
        Math.round(lerp(244, 255, p)),
        Math.round(lerp(52, 102, p)),
        Math.round(lerp(66, 98, p)),
      ]
    }
    // Unhurried, deeply hypnotic ~28-second smooth color cycle across the palette
    const cycle = (t * 0.045) % HEART_PALETTE.length
    const i0 = Math.floor(cycle)
    const i1 = (i0 + 1) % HEART_PALETTE.length
    const f = cycle - i0
    const sf = f * f * (3 - 2 * f)
    const c0 = HEART_PALETTE[i0]
    const c1 = HEART_PALETTE[i1]
    return [
      Math.round(lerp(c0[0], c1[0], sf)),
      Math.round(lerp(c0[1], c1[1], sf)),
      Math.round(lerp(c0[2], c1[2], sf)),
    ]
  }

  _getTintedHeart(rgb) {
    if (!this.heartLinesImg.complete || !this.heartLinesImg.naturalWidth) return null
    const iw = this.heartLinesImg.naturalWidth
    const ih = this.heartLinesImg.naturalHeight
    if (this.tintCanvas.width !== iw || this.tintCanvas.height !== ih) {
      this.tintCanvas.width = iw
      this.tintCanvas.height = ih
    }
    const tc = this.tintCtx
    tc.clearRect(0, 0, iw, ih)
    tc.globalCompositeOperation = 'source-over'
    tc.drawImage(this.heartLinesImg, 0, 0, iw, ih)
    tc.globalCompositeOperation = 'source-in'
    tc.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    tc.fillRect(0, 0, iw, ih)
    tc.globalCompositeOperation = 'source-over'
    return this.tintCanvas
  }

  render({ isActive, songSec, beatEnergy }) {
    if (!this.ctx || !this.width || !this.height) return false
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastMs) / 1000))
    this._lastMs = now

    const targetOp = isActive ? 1 : 0
    // Snappy exit fade (7.5x) so switching tracks leaves zero lingering ghosts!
    this.opacity += (targetOp - this.opacity) * Math.min(1, dt * (isActive ? 1.8 : 7.5))
    if (this.opacity < 0.004 && !isActive) {
      if (this.active) {
        this.active = false
        this.seqElapsed = 0
        this._lastSongSec = 0
        this.curText = EXIT_LYRICS_TIMELINE[0].text
        this.prevText = ''
        this.textBlend = 1
        this.ctx.clearRect(0, 0, this.width, this.height)
      }
      return false
    }
    if (!this.active && isActive) {
      // Fresh start when OK Computer vinyl is clicked
      this.seqElapsed = 0
      this.curText = EXIT_LYRICS_TIMELINE[0].text
      this.prevText = ''
      this.textBlend = 0
    } else if (isActive && songSec < 0.45 && this._lastSongSec > 2.5) {
      // User re-clicked OK Computer vinyl to restart the song & sun-crack sequence!
      this.seqElapsed = 0
      this.curText = EXIT_LYRICS_TIMELINE[0].text
      this.prevText = ''
      this.textBlend = 0
    }
    this._lastSongSec = songSec
    this.active = true
    this.elapsed += dt
    if (isActive) this.seqElapsed += dt

    const ctx = this.ctx
    const w = this.width
    const h = this.height
    ctx.clearRect(0, 0, w, h)

    // Strictly locked to real YouTube songSec (never races ahead while YouTube buffers!)
    const tSong = Math.max(0, songSec)
    const nextLine = this._getCurrentLyric(tSong)
    if (nextLine !== this.curText) {
      this.prevText = this.curText
      this.curText = nextLine
      this.textBlend = 0
    }
    if (this.textBlend < 1) {
      this.textBlend = Math.min(1, this.textBlend + dt * 0.85)
    }

    // 4-Act dramatic progression locked to exact real track cues:
    //   0:00–1:26.5: Quiet acoustic intro & verses
    //   1:26.5–2:49.8: Mellotron choir build ("BREATHE, KEEP BREATHING" / "THERE'S SUCH A CHILL")
    //   2:50.0–3:51.5: Exact drum & fuzz-bass liftoff crescendo!
    //   3:51.5–4:24: Quiet whispered outro ("WE HOPE THAT YOU CHOKE" -> breathless fade)
    const outroCalm = 1 - Math.max(0, Math.min(1, (tSong - 231.5) / 11))
    const choir = Math.max(0, Math.min(1, (tSong - 86.0) / 68.0)) * (0.20 + 0.80 * outroCalm)
    const climax = Math.max(0, Math.min(1, (tSong - 169.8) / 2.2)) * outroCalm
    // Lyric-reactive emotional micro-envelopes:
    const tearsEnv = Math.max(0, Math.min(1, (tSong - 30.5) / 2.2)) * (1 - Math.max(0, Math.min(1, (tSong - 41.0) / 3.0)))
    const chillEnv = Math.max(0, Math.min(1, (tSong - 152.5) / 3.0)) * (1 - Math.max(0, Math.min(1, (tSong - 171.5) / 2.5)))
    const frostFactor = Math.max(tearsEnv * 0.72, chillEnv * 1.0, climax * 0.35)
    // Slow 4.5s cathedral inhale/exhale breath during "BREATHE, KEEP BREATHING" choir section
    const choirBreath = choir * (0.5 + 0.5 * Math.sin(this.elapsed * 1.38))
    // Crisp 35mm storm-sheet lightning flash on Act III drum/bass peaks
    const boltTick = Math.floor(this.elapsed * 1.35)
    const boltSeed = Math.abs(Math.sin(boltTick * 127.1 + 7.13) * 43758.5453) % 1
    const stormFlash = climax * (boltSeed > 0.64 ? Math.pow(Math.max(0, beatEnergy), 1.35) * 0.55 : 0)

    // Synchronized Sun-Crack (0:03.0..0:11.5) -> Sun-Split & Heart Emergence (0:11.5..0:23.5)
    // Heart finishes rising into center stage right as Thom sings "WAKE FROM YOUR SLEEP" at 0:23.5!
    const crackP = Math.max(0, Math.min(1, (tSong - 3.0) / 8.5))
    const emergeRaw = Math.max(0, Math.min(1, (tSong - 11.5) / 12.0))
    const emergeEase = emergeRaw * emergeRaw * (3 - 2 * emergeRaw)
    const heartAlpha = Math.max(0, Math.min(1, emergeRaw / 0.22))
    const detailAlpha = Math.max(0, Math.min(1, (emergeRaw - 0.36) / 0.58))
    const lyricReveal = Math.max(0, Math.min(1, (tSong - 0.6) / 2.4))

    // Silky, weighted human heartbeat (~56 BPM lub-dub -> intensifies cleanly on 2:50 liftoff!)
    const heartBpm = 56 + choir * 4 + climax * 12
    const beatFrac = ((tSong > 0.05 ? tSong : this.elapsed) * heartBpm / 60) % 1
    const lub = Math.exp(-Math.pow((beatFrac - 0.10) / 0.095, 2))
    const dub = Math.exp(-Math.pow((beatFrac - 0.30) / 0.085, 2)) * 0.58
    const cardiac = Math.min(1.15, lub + dub + beatEnergy * 0.16)

    const heartRgb = this._getHeartRgb(this.elapsed, climax)
    const rgbStr = `${heartRgb[0]}, ${heartRgb[1]}, ${heartRgb[2]}`

    const cx = w * 0.5
    // Heart originates inside the cracking sun (y = h * 0.72) and settles lower (h * 0.51)
    // so it blends gracefully into the twilight sky with room above for clouds, stars & flowing lyrics!
    const sunCy = h * 0.72
    const targetCy = h * 0.51 + Math.sin(this.elapsed * 0.48) * 4 * emergeEase
    const cy = lerp(sunCy, targetCy, emergeEase)

    ctx.save()
    ctx.globalAlpha = this.opacity

    // =========================================================================
    // 1. ALIVE, GRACEFULLY FLOWING HAND-DRAWN LYRIC WALL IN THE NIGHT SKY
    //    Smooth opposing horizontal drift (18-26 px/s — clearly alive, zero jitter!)
    //    + gentle vertical float + moonlight shimmer + crisp line transitions
    // =========================================================================
    const rows = 6
    const topY = h * 0.11
    const botY = h * 0.68
    const rowStep = (botY - topY) / (rows - 1)
    const baseFontSize = Math.max(24, Math.min(54, Math.round(Math.min(h * 0.072, w * 0.115))))

    const drawLyricWall = (phrase, alphaMult, yOffset = 0) => {
      if (!phrase || alphaMult <= 0.01 || lyricReveal <= 0.01) return
      ctx.save()
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'

      for (let r = 0; r < rows; r++) {
        const floatY = Math.sin(this.elapsed * 0.52 + r * 0.95) * 3.8
        const rowY = topY + r * rowStep + floatY + yOffset
        // Depth-of-field focus: middle rows flanking the heart are crisper & slightly larger
        const distFromFocus = Math.abs((r - 2.3) / 2.6)
        const focusFactor = Math.max(0.32, 1.0 - distFromFocus * 0.54)
        const rowFontSz = Math.round(baseFontSize * (0.90 + focusFactor * 0.15))
        ctx.font = `400 ${rowFontSz}px "Amatic SC", "Space Grotesk", sans-serif`

        const unit = `${phrase}        ·        `
        const unitW = Math.max(180, ctx.measureText(unit).width)

        // Smooth, unhurried cinema marquee drift (18–26 px/s: visibly gliding, effortlessly readable!)
        const dir = r % 2 === 0 ? 1 : -1
        const speed = (18.0 + (r % 3) * 4.2 + choir * 5.0 + climax * 10.0) * dir
        const offset = (((this.elapsed * speed + r * 145) % unitW) + unitW) % unitW

        // Gentle traveling moonlight shimmer wave across each row
        const shimmer = 0.80 + 0.20 * Math.sin(this.elapsed * 0.95 + r * 1.15)
        const rowAlpha = alphaMult * lyricReveal * focusFactor * shimmer * (0.48 + choir * 0.14 + climax * 0.22 + cardiac * 0.06)

        ctx.fillStyle = climax > 0.45
          ? `rgba(255, 242, 240, ${rowAlpha.toFixed(3)})`
          : `rgba(232, 242, 252, ${rowAlpha.toFixed(3)})`
        ctx.shadowColor = climax > 0.45
          ? `rgba(${rgbStr}, ${(rowAlpha * 0.72).toFixed(3)})`
          : `rgba(168, 210, 246, ${(rowAlpha * 0.58).toFixed(3)})`
        ctx.shadowBlur = 12 + (1 - focusFactor) * 10

        let x = -unitW + offset
        while (x < w + unitW) {
          ctx.fillText(unit, x, rowY)
          x += unitW
        }
      }
      ctx.restore()
    }

    const easeIn = this.textBlend * this.textBlend * (3 - 2 * this.textBlend)
    if (this.textBlend < 1 && this.prevText) {
      const easeOut = 1 - this.textBlend
      drawLyricWall(this.prevText, easeOut * easeOut, -easeIn * 7)
    }
    drawLyricWall(this.curText, easeIn, (1 - easeIn) * 8)

    // Soft atmospheric vignette mask on the lyric wall so letters melt seamlessly into the sky edges & horizon
    ctx.save()
    ctx.globalCompositeOperation = 'destination-in'
    const edgeGrad = ctx.createRadialGradient(w * 0.5, h * 0.38, Math.min(w, h) * 0.14, w * 0.5, h * 0.40, Math.max(w, h) * 0.56)
    edgeGrad.addColorStop(0, 'rgba(0,0,0,1)')
    edgeGrad.addColorStop(0.68, 'rgba(0,0,0,0.82)')
    edgeGrad.addColorStop(1, 'rgba(0,0,0,0.04)')
    ctx.fillStyle = edgeGrad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()

    // =========================================================================
    // 1B. GHOSTLY OK COMPUTER ARTWORK DOUBLE-EXPOSURES (Subtle, Lyric-Timed!)
    //     Composited AFTER the lyric vignette so left/right sky bays stay crisp!
    // =========================================================================
    // A. Dreamy OK Computer Highway Interchange veil (whispers in from 0:06+, swells on "TODAY WE ESCAPE" & Act III)
    if (this.okcHighwayImg.complete && this.okcHighwayImg.naturalWidth) {
      const hwIntro = Math.max(0, Math.min(1, (tSong - 6.0) / 7.0))
      const hwEscape = Math.max(0, Math.min(1, (tSong - 36.0) / 6.0)) * (1 - Math.max(0, Math.min(1, (tSong - 96.0) / 10.0)))
      const hwOp = (0.16 * hwIntro + 0.16 * hwEscape + 0.14 * climax) * (0.28 + 0.72 * outroCalm)
      if (hwOp > 0.01) {
        const hW = Math.min(w * 0.44, h * 0.68)
        const hH = hW * (this.okcHighwayImg.naturalHeight / Math.max(1, this.okcHighwayImg.naturalWidth))
        const hx = w * 0.21 + Math.sin(this.elapsed * 0.18) * 12
        const hy = h * 0.54 + Math.cos(this.elapsed * 0.15) * 5
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * hwOp * (0.85 + cardiac * 0.22)
        ctx.drawImage(this.okcHighwayImg, hx - hW * 0.5, hy - hH * 0.5, hW, hH)
        ctx.restore()
      }
    }

    // B. "Lost Child" twin ghostly silhouettes materializing in upper-right sky bay
    if (this.okcLostChildImg.complete && this.okcLostChildImg.naturalWidth) {
      const lcEarly = Math.max(0, Math.min(1, (tSong - 12.0) / 7.0)) * 0.18
      const lcChoir = Math.max(0, Math.min(1, (tSong - 68.0) / 7.0)) * (1 - Math.max(0, Math.min(1, (tSong - 154.0) / 9.0))) * 0.28
      const lcOutro = Math.max(0, Math.min(1, (tSong - 216.0) / 6.0)) * 0.20
      const lcOp = Math.max(lcEarly, lcChoir, lcOutro) * (0.80 + 0.20 * Math.sin(this.elapsed * 0.62))
      if (lcOp > 0.01) {
        const lcH = Math.min(h * 0.28, w * 0.22)
        const lcW = lcH * (this.okcLostChildImg.naturalWidth / Math.max(1, this.okcLostChildImg.naturalHeight))
        const lcx = w * 0.81 + Math.sin(this.elapsed * 0.24) * 7
        const lcy = h * 0.25 + Math.cos(this.elapsed * 0.28) * 5
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * lcOp * (0.85 + cardiac * 0.24)
        ctx.drawImage(this.okcLostChildImg, lcx - lcW * 0.5, lcy - lcH * 0.5, lcW, lcH)
        ctx.restore()
      }
    }

    // C. Safety-diagram Escaping Figures + Airplane + Bold X gliding in lower-right sky bay
    if (this.okcEscapeImg.complete && this.okcEscapeImg.naturalWidth) {
      const escCue1 = Math.max(0, Math.min(1, (tSong - 38.0) / 4.0)) * (1 - Math.max(0, Math.min(1, (tSong - 76.0) / 6.0)))
      const escCueEarly = Math.max(0, Math.min(1, (tSong - 18.0) / 5.0)) * 0.20
      const escOp = Math.max(escCueEarly, escCue1 * 0.36, climax * 0.46) * (0.30 + 0.70 * outroCalm)
      if (escOp > 0.01) {
        const eH = Math.min(h * 0.31, w * 0.23)
        const eW = eH * (this.okcEscapeImg.naturalWidth / Math.max(1, this.okcEscapeImg.naturalHeight))
        const ex = w * 0.83 + Math.sin(this.elapsed * 0.32 + 1.2) * 8
        const ey = h * 0.52 + Math.cos(this.elapsed * 0.26) * 6
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * escOp * (0.84 + cardiac * 0.26 + stormFlash * 0.35)
        ctx.shadowColor = `rgba(${rgbStr}, ${(0.45 + climax * 0.40).toFixed(2)})`
        ctx.shadowBlur = 10 + climax * 10
        ctx.drawImage(this.okcEscapeImg, ex - eW * 0.5, ey - eH * 0.5, eW, eH)
        ctx.restore()
      }
    }

    // =========================================================================
    // 2. FINE CELESTIAL ASTROLABE RINGS & DELICATE HORIZON ECG HEARTBEAT LINE
    //    Bloom open smoothly as the heart emerges from inside the split sun!
    // =========================================================================
    const emergeScale = lerp(0.28, 1.0, emergeEase)
    const heartBaseH = Math.min(h * 0.36, w * 0.46) * emergeScale
    const heartAspect = 250 / 420
    const scaleX = 1.0 + cardiac * (0.048 + climax * 0.036) + choir * 0.03
    const scaleY = 1.0 + cardiac * (0.060 + climax * 0.044) + choir * 0.03
    const drawH = heartBaseH * scaleY
    const drawW = heartBaseH * heartAspect * scaleX

    // Pre-split internal arterial heartbeat glow + rising incandescent fissure sparks inside the cracking sun!
    if (crackP > 0.01 && emergeEase < 0.88) {
      ctx.save()
      const fissureAlpha = crackP * (1 - emergeEase * 0.85) * (0.55 + cardiac * 0.45)
      const fR = Math.min(w, h) * (0.15 + cardiac * 0.055)
      const fGrad = ctx.createRadialGradient(cx, sunCy, 2, cx, sunCy, fR)
      fGrad.addColorStop(0, `rgba(255, 236, 226, ${(fissureAlpha * 0.72).toFixed(3)})`)
      fGrad.addColorStop(0.35, `rgba(${rgbStr}, ${(fissureAlpha * 0.52).toFixed(3)})`)
      fGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = fGrad
      ctx.beginPath()
      ctx.arc(cx, sunCy, fR, 0, Math.PI * 2)
      ctx.fill()

      // Rising fine incandescent fissure ember-sparks escaping upward from the cracking sun before the heart breaks free!
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 12; i++) {
        const sp = this.sparks[i]
        const p = (this.elapsed * (sp.speed * 1.45) + sp.phase) % 1
        const sx = cx + sp.spreadX * w * 0.055 * (0.4 + p * 1.3) + Math.sin(this.elapsed * 1.8 + i) * 5
        const sy = sunCy - p * h * (0.22 + crackP * 0.14)
        const life = Math.sin(p * Math.PI) * fissureAlpha
        const rSpark = Math.max(1.2, sp.size * 1.45)
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rSpark * 2.2)
        sg.addColorStop(0, `rgba(255, 248, 240, ${(life * 0.90).toFixed(3)})`)
        sg.addColorStop(0.32, `rgba(${rgbStr}, ${(life * 0.42).toFixed(3)})`)
        sg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.arc(sx, sy, rSpark * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    // Act II Cathedral Mellotron Choir Light-Veils & Breathing Halo ("BREATHE, KEEP BREATHING")
    if (choir > 0.02 && detailAlpha > 0.05) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha * choir * (0.22 + choirBreath * 0.24)
      ctx.globalCompositeOperation = 'lighter'
      const veilOffsets = [-0.26, 0.26]
      for (let vi = 0; vi < veilOffsets.length; vi++) {
        const vx = cx + w * veilOffsets[vi] + Math.sin(this.elapsed * 0.35 + vi * 2.1) * 14
        const vw = w * (0.10 + choirBreath * 0.04)
        const vg = ctx.createLinearGradient(vx, h * 0.80, vx, h * 0.04)
        vg.addColorStop(0, 'rgba(156, 204, 242, 0)')
        vg.addColorStop(0.35, `rgba(176, 218, 250, ${(0.28 + choirBreath * 0.18).toFixed(3)})`)
        vg.addColorStop(0.75, `rgba(${rgbStr}, ${(0.12 + climax * 0.14).toFixed(3)})`)
        vg.addColorStop(1, 'rgba(156, 204, 242, 0)')
        ctx.fillStyle = vg
        ctx.fillRect(vx - vw * 0.5, h * 0.04, vw, h * 0.76)
      }
      ctx.restore()
    }

    // Lyric-Synced Falling Silver Tears & Winter Chill Frost Motes ("THE DRYING OF YOUR TEARS" / "THERE'S SUCH A CHILL")
    if (frostFactor > 0.02) {
      ctx.save()
      ctx.globalAlpha = this.opacity * frostFactor * 0.72
      ctx.lineCap = 'round'
      for (let i = 0; i < this.chillDrops.length; i++) {
        const dr = this.chillDrops[i]
        const p = (this.elapsed * dr.speed + dr.phase) % 1
        const dx = ((dr.x + p * dr.drift + 1) % 1) * w
        const dy = h * (0.04 + p * 0.74)
        const life = Math.sin(p * Math.PI)
        const dg = ctx.createLinearGradient(dx, dy - dr.len, dx + dr.drift * 40, dy)
        dg.addColorStop(0, 'rgba(196, 226, 252, 0)')
        dg.addColorStop(1, `rgba(226, 242, 255, ${(life * 0.55).toFixed(3)})`)
        ctx.strokeStyle = dg
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.moveTo(dx, dy - dr.len)
        ctx.lineTo(dx + dr.drift * 40, dy)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Act III (2:50+ Climax): Organic Glowing Arterial Capillaries Blooming Outward from the Heart on Drum/Bass Peaks!
    if (climax > 0.02 && heartAlpha > 0.2) {
      ctx.save()
      ctx.globalAlpha = this.opacity * climax * (0.48 + cardiac * 0.42)
      ctx.globalCompositeOperation = 'lighter'
      ctx.translate(cx, cy)
      for (let i = 0; i < this.veins.length; i++) {
        const v = this.veins[i]
        const reach = heartBaseH * (0.58 + v.lenScale * (0.52 + cardiac * 0.24)) * climax
        const ang = v.angle + Math.sin(this.elapsed * 0.7 + v.phase) * 0.05
        const cpX = Math.cos(ang + v.curve) * reach * 0.54
        const cpY = Math.sin(ang + v.curve) * reach * 0.54
        const endX = Math.cos(ang) * reach
        const endY = Math.sin(ang) * reach

        const vg = ctx.createLinearGradient(0, 0, endX, endY)
        vg.addColorStop(0, `rgba(${rgbStr}, 0)`)
        vg.addColorStop(0.28, `rgba(${rgbStr}, ${(0.62 + cardiac * 0.30).toFixed(3)})`)
        vg.addColorStop(0.75, `rgba(255, 220, 224, ${(0.34 + stormFlash * 0.45).toFixed(3)})`)
        vg.addColorStop(1, 'rgba(255, 220, 224, 0)')

        ctx.strokeStyle = vg
        ctx.lineWidth = 1.45 + cardiac * 0.85
        ctx.beginPath()
        ctx.moveTo(Math.cos(ang) * heartBaseH * 0.24, Math.sin(ang) * heartBaseH * 0.24)
        ctx.quadraticCurveTo(cpX, cpY, endX, endY)
        ctx.stroke()

        // Secondary delicate tributary fork
        const bx = cpX * 0.65 + endX * 0.35
        const by = cpY * 0.65 + endY * 0.35
        const bAng = ang + v.branchDir
        const bLen = reach * 0.42
        ctx.lineWidth = 0.95 + cardiac * 0.45
        ctx.beginPath()
        ctx.moveTo(bx, by)
        ctx.lineTo(bx + Math.cos(bAng) * bLen, by + Math.sin(bAng) * bLen)
        ctx.stroke()
      }
      ctx.restore()
    }

    // A. Counter-rotating ultra-fine celestial orbital rings framing the heart once it claims center stage
    if (detailAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha
      ctx.translate(cx, cy)
      const ringExpand = 0.72 + 0.28 * detailAlpha
      const rOuter = heartBaseH * (0.64 + cardiac * 0.025) * ringExpand
      const rInner = heartBaseH * (0.55 - cardiac * 0.015) * ringExpand

      // Outer dashed astronomical arc
      ctx.save()
      ctx.rotate(this.elapsed * 0.045)
      ctx.strokeStyle = `rgba(${rgbStr}, ${(0.24 + cardiac * 0.16).toFixed(3)})`
      ctx.lineWidth = 1.1
      ctx.setLineDash([4, 10])
      ctx.beginPath()
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Inner slender solid halo arc with 4 tiny cardinal star ticks
      ctx.save()
      ctx.rotate(-this.elapsed * 0.032)
      ctx.strokeStyle = `rgba(228, 240, 252, ${(0.16 + cardiac * 0.14).toFixed(3)})`
      ctx.lineWidth = 0.85
      ctx.beginPath()
      ctx.arc(0, 0, rInner, 0.25, Math.PI * 1.15)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, rInner, Math.PI + 0.25, Math.PI * 2.15)
      ctx.stroke()
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2
        ctx.fillStyle = `rgba(${rgbStr}, ${(0.48 + cardiac * 0.35).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(Math.cos(a) * rOuter, Math.sin(a) * rOuter, 2.0 + cardiac * 0.8, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
      ctx.restore()
    }

    // B. Living traveling ECG cardiac pulse wave gliding smoothly along the Aegean horizon seam!
    if (detailAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha * (0.35 + 0.65 * outroCalm)
      const ecgY = h * 0.775
      const ecgLeft = w * 0.12
      const ecgRight = w * 0.88
      const ecgSpan = ecgRight - ecgLeft
      // Smooth traveling heartbeat sweep across the horizon (2-beat cycle -> slows calmly in outro!)
      const sweepU = ((this.elapsed * (0.28 + climax * 0.14)) % 1.24) - 0.12
      const ecgGrad = ctx.createLinearGradient(ecgLeft, ecgY, ecgRight, ecgY)
      ecgGrad.addColorStop(0, `rgba(${rgbStr}, 0)`)
      ecgGrad.addColorStop(0.20, `rgba(${rgbStr}, ${(0.22 + cardiac * 0.22).toFixed(3)})`)
      ecgGrad.addColorStop(0.50, `rgba(246, 250, 255, ${(0.45 + cardiac * 0.42).toFixed(3)})`)
      ecgGrad.addColorStop(0.80, `rgba(${rgbStr}, ${(0.22 + cardiac * 0.22).toFixed(3)})`)
      ecgGrad.addColorStop(1, `rgba(${rgbStr}, 0)`)

      ctx.strokeStyle = ecgGrad
      ctx.lineWidth = 1.4
      ctx.shadowColor = `rgba(${rgbStr}, 0.78)`
      ctx.shadowBlur = 10
      ctx.beginPath()
      const samples = 150
      for (let i = 0; i <= samples; i++) {
        const u = i / samples
        const x = ecgLeft + u * ecgSpan
        // Center QRS pulse + traveling secondary phosphor pulse wave
        const dCenter = (u - 0.5) * 16.0
        const dSweep = (u - sweepU) * 18.0
        const qrsC =
          Math.exp(-Math.pow((dCenter + 0.7) / 0.26, 2)) * -0.22 +
          Math.exp(-Math.pow(dCenter / 0.16, 2)) * 1.0 +
          Math.exp(-Math.pow((dCenter - 0.32) / 0.18, 2)) * -0.35 +
          Math.exp(-Math.pow((dCenter - 1.35) / 0.55, 2)) * 0.28
        const qrsS = Math.exp(-Math.pow(dSweep / 0.22, 2)) * 0.55 - Math.exp(-Math.pow((dSweep - 0.34) / 0.22, 2)) * 0.20
        const amp = (11 + cardiac * 25 + climax * 14) * (0.35 + cardiac * 0.65) * (0.25 + 0.75 * outroCalm)
        const y = ecgY - (qrsC * 0.82 + qrsS * 0.46) * amp
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Pinpoint glowing phosphor dot leading the traveling horizon pulse!
      if (sweepU > 0.04 && sweepU < 0.96) {
        const px = ecgLeft + sweepU * ecgSpan
        const pg = ctx.createRadialGradient(px, ecgY, 0, px, ecgY, 9 + cardiac * 6)
        pg.addColorStop(0, `rgba(255, 252, 250, ${(0.82 * outroCalm).toFixed(3)})`)
        pg.addColorStop(0.4, `rgba(${rgbStr}, ${(0.45 * outroCalm).toFixed(3)})`)
        pg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = pg
        ctx.beginPath()
        ctx.arc(px, ecgY, 9 + cardiac * 6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    // =========================================================================
    // 3. UNIFIED VELVET-CORE BEATING ANATOMICAL HEART + RISING STARLIGHT EMBERS
    //    Emerges smoothly out from inside the split sun to claim center stage!
    // =========================================================================
    if (heartAlpha > 0.01) {
      if (this.heartMaskImg.complete && this.heartMaskImg.naturalWidth) {
        // Softly part the sky lyrics behind the heart silhouette while letting twilight sky breathe through
        ctx.save()
        ctx.globalAlpha = this.opacity * heartAlpha * 0.78
        ctx.globalCompositeOperation = 'destination-out'
        ctx.drawImage(this.heartMaskImg, cx - drawW * 0.54, cy - drawH * 0.53, drawW * 1.08, drawH * 1.06)
        ctx.restore()

        // Translucent dark velvet interior core so clouds & moonlight bleed subtly through the heart!
        ctx.save()
        ctx.globalAlpha = this.opacity * heartAlpha * 0.48
        ctx.drawImage(this.heartMaskImg, cx - drawW * 0.50, cy - drawH * 0.50, drawW * 1.00, drawH * 1.00)
        ctx.restore()
      }

      // Soft atmospheric internal & external cardiac luminescence
      ctx.save()
      ctx.globalAlpha = this.opacity * heartAlpha * 0.85
      const auraR = drawH * (0.74 + cardiac * 0.20)
      const aura = ctx.createRadialGradient(cx, cy, drawH * 0.03, cx, cy, auraR)
      aura.addColorStop(0, `rgba(${rgbStr}, ${(0.22 + cardiac * 0.20 + climax * 0.12).toFixed(3)})`)
      aura.addColorStop(0.45, `rgba(${rgbStr}, ${(0.08 + cardiac * 0.08).toFixed(3)})`)
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Gentle rising arterial starlight embers floating slowly upward from the split sun & heart's crown
      ctx.save()
      ctx.globalAlpha = this.opacity * heartAlpha * 0.88
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < this.sparks.length; i++) {
        const sp = this.sparks[i]
        const p = (this.elapsed * sp.speed + sp.phase) % 1
        const sx = cx + sp.spreadX * Math.max(drawW, w * 0.12) * 0.95 + Math.sin(this.elapsed * sp.swayFreq + i * 2.1) * sp.swayAmp
        const sy = cy - drawH * 0.08 - p * h * 0.34
        const life = Math.sin(p * Math.PI)
        const sa = life * (0.44 + cardiac * 0.32)
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.size * 4.5)
        g.addColorStop(0, `rgba(255, 248, 244, ${(sa * 0.85).toFixed(3)})`)
        g.addColorStop(0.38, `rgba(${rgbStr}, ${(sa * 0.60).toFixed(3)})`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(sx, sy, sp.size * 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // Expanding silky cardiac echo-wave + translucent blended glowing anatomical heart linework
      const tintedHeart = this._getTintedHeart(heartRgb)
      if (tintedHeart) {
        if (beatFrac < 0.68 && detailAlpha > 0.1) {
          const echoP = beatFrac / 0.68
          const echoScale = 1.01 + echoP * (0.16 + climax * 0.12)
          const echoW = drawW * echoScale
          const echoH = drawH * echoScale
          ctx.save()
          ctx.globalAlpha = this.opacity * heartAlpha * detailAlpha * Math.pow(1 - echoP, 2.2) * (0.24 + climax * 0.22)
          ctx.globalCompositeOperation = 'lighter'
          ctx.drawImage(tintedHeart, cx - echoW * 0.5, cy - echoH * 0.5, echoW, echoH)
          ctx.restore()
        }

        ctx.save()
        ctx.globalAlpha = this.opacity * heartAlpha * 0.78
        ctx.shadowColor = `rgba(${rgbStr}, ${(0.62 + cardiac * 0.28).toFixed(2)})`
        ctx.shadowBlur = 14 + cardiac * 14 + climax * 10
        ctx.drawImage(tintedHeart, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH)
        // Subtle luminous arterial blend highlight on lub peak
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = this.opacity * heartAlpha * (0.20 + cardiac * 0.28)
        ctx.drawImage(tintedHeart, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH)
        ctx.restore()

        // Razor-thin 35mm Panavision anamorphic lens flare grazing the beating heart on strong lub peaks!
        if (detailAlpha > 0.15 && (cardiac > 0.42 || climax > 0.2)) {
          ctx.save()
          const flareStrength = Math.max(0, (cardiac - 0.35) * 0.75 + climax * 0.45 + stormFlash * 0.45) * detailAlpha * (0.3 + 0.7 * outroCalm)
          const flareW = w * (0.38 + cardiac * 0.22 + climax * 0.20)
          const flareH = 2.6 + climax * 1.8
          const fg = ctx.createLinearGradient(cx - flareW * 0.5, cy, cx + flareW * 0.5, cy)
          fg.addColorStop(0, 'rgba(180, 220, 255, 0)')
          fg.addColorStop(0.32, `rgba(${rgbStr}, ${(flareStrength * 0.28).toFixed(3)})`)
          fg.addColorStop(0.50, `rgba(255, 248, 246, ${(flareStrength * 0.62).toFixed(3)})`)
          fg.addColorStop(0.68, `rgba(${rgbStr}, ${(flareStrength * 0.28).toFixed(3)})`)
          fg.addColorStop(1, 'rgba(180, 220, 255, 0)')
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = this.opacity * heartAlpha
          ctx.fillStyle = fg
          ctx.fillRect(cx - flareW * 0.5, cy - flareH * 0.5, flareW, flareH)
          ctx.restore()
        }
      }
    }

    // Subtle Act III 35mm silver storm-sheet ambient flash across the panoramic glass
    if (stormFlash > 0.04) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = `rgba(210, 232, 255, ${(stormFlash * 0.14).toFixed(3)})`
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }

    ctx.restore()
    return true
  }
}
