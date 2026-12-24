import thomFigureSrc from './assets/exit-thom-figure.webp'
import thomContourSrc from './assets/exit-thom-contour.webp'
import thomPureLightSrc from './assets/exit-thom-purelight.webp'
import donwoodSkySrc from './assets/exit-donwood-sky.webp'
import okcLostChildSrc from './assets/exit-okc-lostchild.webp'
import okcEscapeSrc from './assets/exit-okc-escape.webp'
import okcHighwaySrc from './assets/exit-okc-highway.webp'

// ============================================================================
// ExitMusicScene — Poetic Night-Sky Lyric Wall, Donwood Sky Wash &
//   Sequencing Thom Yorke -> Pure-Light Celestial Transformation
//   Rendered onto an offscreen canvas and mounted natively in WebGL at z = -3.4
//   strictly BEHIND the architectural window mullions & matte-black curtains!
//
//   4-Act Musical & Visual Arc (strictly locked to real YouTube playback time):
//   • Act I   (0:00 – 1:26.5): Cracking sun -> ghostly acoustic apparition of
//     Thom Yorke rises at 0:23.5 ("WAKE FROM YOUR SLEEP") with delicate
//     traveling light contours over his guitar & singing silhouette, framed by
//     flowing Amatic SC sky lyrics & subtle Donwood twilight washes.
//   • Act II  (1:26.5 – 2:49.8): Mellotron choir ("BREATHE, KEEP BREATHING") —
//     sequencing cyan/magenta chromatic light-echo trails ripple outward from
//     Thom as his figure begins illuminating from within.
//   • Act III (2:50.0 – 3:51.5): Full fuzz-bass & drum climax ("NOW WE ARE ONE
//     IN EVERLASTING PEACE") — Thom's solid form dissolves into PURE INCANDESCENT
//     LIGHT, radiating solar rays & pure-light shockwaves that mesh seamlessly
//     into the Donwood cosmic sky, god-rays, and thunderstorm sequence!
//   • Act IV  (3:51.5 – END): Whispered outro ("WE HOPE THAT YOU CHOKE") —
//     exhales calmly back into a fragile starlight apparition fading to night.
// ============================================================================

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

// Strictly dark anthemic cinema storm palette (glacier ice-silver, midnight steel-blue, pale moonlight, dark arterial crimson — ZERO rainbow!)
const LIGHT_PALETTE = [
  [124, 198, 236], // OK Computer glacial ice-blue
  [182, 212, 238], // Cold moonlit silver-steel
  [146, 174, 218], // Bruised storm-indigo
  [214, 72, 92],   // Deep storm arterial crimson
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

    this.thomFigureImg = new Image()
    this.thomFigureImg.src = thomFigureSrc
    this.thomContourImg = new Image()
    this.thomContourImg.src = thomContourSrc
    this.thomPureLightImg = new Image()
    this.thomPureLightImg.src = thomPureLightSrc
    this.donwoodSkyImg = new Image()
    this.donwoodSkyImg.src = donwoodSkySrc
    this.okcLostChildImg = new Image()
    this.okcLostChildImg.src = okcLostChildSrc
    this.okcEscapeImg = new Image()
    this.okcEscapeImg.src = okcEscapeSrc
    this.okcHighwayImg = new Image()
    this.okcHighwayImg.src = okcHighwaySrc

    // Reusable offscreen tinting buffers for chromatic & pure-light Thom contour passes
    this.tintCanvasA = document.createElement('canvas')
    this.tintCtxA = this.tintCanvasA.getContext('2d')
    this.tintCanvasB = document.createElement('canvas')
    this.tintCtxB = this.tintCanvasB.getContext('2d')

    // Gentle floating starlight ember particles rising slowly from the cracking sun & Thom's light crown
    this.sparks = Array.from({ length: 28 }, (_, i) => ({
      phase: i / 28,
      speed: 0.052 + (i % 5) * 0.014,
      spreadX: ((i * 37) % 100) / 100 - 0.5,
      size: 1.3 + (i % 4) * 0.72,
      swayAmp: 10 + (i % 4) * 7,
      swayFreq: 0.55 + (i % 3) * 0.25,
    }))

    // Delicate winter-chill moonlight motes / falling tears
    this.chillDrops = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 61.7 + 13) % 100) / 100,
      phase: (i * 0.137) % 1,
      speed: 0.065 + (i % 6) * 0.014,
      len: 10 + (i % 4) * 6,
      drift: -0.025 + (i % 3) * 0.012,
    }))

    // 72 Wind-whipped slanted storm rain streaks scaling up from quiet winter chill -> full-rage Act III tempest!
    this.stormRain = Array.from({ length: 72 }, (_, i) => ({
      x: ((i * 53.3 + 7) % 100) / 100,
      phase: (i * 0.173) % 1,
      speed: 0.78 + (i % 7) * 0.16,
      len: 22 + (i % 5) * 14,
      alpha: 0.24 + (i % 4) * 0.12,
      width: 0.75 + (i % 3) * 0.40,
    }))

    // 8 crisp storm lightning arcs radiating outward from Thom's pure-light silhouette into the storm clouds at Act III!
    this.lightRays = Array.from({ length: 8 }, (_, i) => ({
      angle: -Math.PI * 0.92 + (i / 7) * Math.PI * 0.84 + ((i % 2 === 0 ? 1 : -1) * 0.05),
      lenScale: 0.85 + (i % 3) * 0.30,
      width: 6 + (i % 3) * 4,
      phase: i * 1.13,
      seed: i * 7.31 + 2.1,
    }))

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

  _getLightRgb(t, climax) {
    if (climax > 0.35) {
      const p = 0.5 + 0.5 * Math.sin(t * 1.15)
      return [
        Math.round(lerp(178, 224, p)),
        Math.round(lerp(218, 238, p)),
        Math.round(lerp(252, 255, p)),
      ]
    }
    const cycle = (t * 0.045) % LIGHT_PALETTE.length
    const i0 = Math.floor(cycle)
    const i1 = (i0 + 1) % LIGHT_PALETTE.length
    const f = cycle - i0
    const sf = f * f * (3 - 2 * f)
    const c0 = LIGHT_PALETTE[i0]
    const c1 = LIGHT_PALETTE[i1]
    return [
      Math.round(lerp(c0[0], c1[0], sf)),
      Math.round(lerp(c0[1], c1[1], sf)),
      Math.round(lerp(c0[2], c1[2], sf)),
    ]
  }

  _getTintedSprite(img, rgb, bufCanvas, bufCtx) {
    if (!img.complete || !img.naturalWidth) return null
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    if (bufCanvas.width !== iw || bufCanvas.height !== ih) {
      bufCanvas.width = iw
      bufCanvas.height = ih
    }
    bufCtx.clearRect(0, 0, iw, ih)
    bufCtx.globalCompositeOperation = 'source-over'
    bufCtx.drawImage(img, 0, 0, iw, ih)
    bufCtx.globalCompositeOperation = 'source-in'
    bufCtx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    bufCtx.fillRect(0, 0, iw, ih)
    bufCtx.globalCompositeOperation = 'source-over'
    return bufCanvas
  }

  render({ isActive, songSec, beatEnergy }) {
    if (!this.ctx || !this.width || !this.height) return false
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastMs) / 1000))
    this._lastMs = now

    const targetOp = isActive ? 1 : 0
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
      this.seqElapsed = 0
      this.curText = EXIT_LYRICS_TIMELINE[0].text
      this.prevText = ''
      this.textBlend = 0
    } else if (isActive && songSec < 0.45 && this._lastSongSec > 2.5) {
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

    // Strictly locked to real YouTube songSec (or URL debug time passed cleanly from main.js)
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

    // 4-Act dramatic progression locked to exact real Exit Music cues:
    //   0:00–1:26.5: Quiet acoustic intro & verses
    //   1:26.5–2:49.8: Mellotron choir build ("BREATHE, KEEP BREATHING")
    //   2:50.0–3:51.5: Exact drum & fuzz-bass liftoff crescendo!
    //   3:51.5–4:24: Quiet whispered outro ("WE HOPE THAT YOU CHOKE")
    const outroCalm = 1 - Math.max(0, Math.min(1, (tSong - 231.5) / 11))
    const choir = Math.max(0, Math.min(1, (tSong - 86.0) / 68.0)) * (0.20 + 0.80 * outroCalm)
    const climax = Math.max(0, Math.min(1, (tSong - 169.8) / 2.2)) * outroCalm
    // Smooth progressive transformation into PURE LIGHT as song builds (Act I -> Act II -> Act III full fusion!)
    const pureLightMix = Math.min(1, Math.max(0,
      0.06
      + choir * 0.42
      + climax * 0.56
    ) * (0.28 + 0.72 * outroCalm))

    const tearsEnv = Math.max(0, Math.min(1, (tSong - 30.5) / 2.2)) * (1 - Math.max(0, Math.min(1, (tSong - 41.0) / 3.0)))
    const chillEnv = Math.max(0, Math.min(1, (tSong - 152.5) / 3.0)) * (1 - Math.max(0, Math.min(1, (tSong - 171.5) / 2.5)))
    const frostFactor = Math.max(tearsEnv * 0.72, chillEnv * 1.0, climax * 0.35)
    const choirBreath = choir * (0.5 + 0.5 * Math.sin(this.elapsed * 1.38))

    const boltTick = Math.floor(this.elapsed * 1.35)
    const boltSeed = Math.abs(Math.sin(boltTick * 127.1 + 7.13) * 43758.5453) % 1
    const stormFlash = climax * (boltSeed > 0.64 ? Math.pow(Math.max(0, beatEnergy), 1.35) * 0.55 : 0)

    // Synchronized Sun-Crack (0:03.0..0:11.5) -> Sun-Split & Thom Yorke Emergence (0:11.5..0:23.5)
    const crackP = Math.max(0, Math.min(1, (tSong - 3.0) / 8.5))
    const emergeRaw = Math.max(0, Math.min(1, (tSong - 11.5) / 12.0))
    const emergeEase = emergeRaw * emergeRaw * (3 - 2 * emergeRaw)
    const figAlpha = Math.max(0, Math.min(1, emergeRaw / 0.22))
    const detailAlpha = Math.max(0, Math.min(1, (emergeRaw - 0.34) / 0.58))
    const lyricReveal = Math.max(0, Math.min(1, (tSong - 0.6) / 2.4))

    // Weighted rhythmic pulse (~56 BPM acoustic -> 60 BPM choir -> 72 BPM climax drums!)
    const pulseBpm = 56 + choir * 4 + climax * 16
    const beatFrac = ((tSong > 0.05 ? tSong : this.elapsed) * pulseBpm / 60) % 1
    const beatCount = ((tSong > 0.05 ? tSong : this.elapsed) * pulseBpm / 60)
    const lub = Math.exp(-Math.pow((beatFrac - 0.10) / 0.095, 2))
    const dub = Math.exp(-Math.pow((beatFrac - 0.30) / 0.085, 2)) * 0.58
    const cardiac = Math.min(1.15, lub + dub + beatEnergy * 0.18)

    const lightRgb = this._getLightRgb(this.elapsed, climax)
    const rgbStr = `${lightRgb[0]}, ${lightRgb[1]}, ${lightRgb[2]}`

    const cx = w * 0.5
    const sunCy = h * 0.72
    const targetCy = h * 0.475 + Math.sin(this.elapsed * 0.52) * 4.5 * emergeEase
    const cy = lerp(sunCy, targetCy, emergeEase)

    ctx.save()
    ctx.globalAlpha = this.opacity

    // =========================================================================
    // 0. SUBTLE DARK NOCTURNAL DONWOOD STORM TEXTURE (Strictly dark indigo-slate, ZERO rainbow!)
    //    Keeps the night sky dark, brooding, and cinematic while adding subtle painter's brushwork!
    // =========================================================================
    if (this.donwoodSkyImg.complete && this.donwoodSkyImg.naturalWidth) {
      const donIntro = Math.max(0, Math.min(1, (tSong - 2.0) / 10.0))
      const donOp = (0.08 * donIntro + 0.06 * choir + 0.08 * climax) * (0.28 + 0.72 * outroCalm)
      if (donOp > 0.01) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, w, h * 0.72)
        ctx.clip()
        const skyW = w * 1.10
        const skyH = h * 0.74
        const driftX = Math.sin(this.elapsed * 0.11) * w * 0.03
        const driftY = Math.cos(this.elapsed * 0.09) * h * 0.015
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * donOp * (0.85 + cardiac * 0.22 + stormFlash * 0.45)
        ctx.drawImage(this.donwoodSkyImg, (w - skyW) * 0.5 + driftX, -h * 0.02 + driftY, skyW, skyH)
        ctx.restore()
      }
    }

    // =========================================================================
    // 1. ALIVE, GRACEFULLY FLOWING HAND-DRAWN LYRIC WALL IN THE NIGHT SKY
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
        const distFromFocus = Math.abs((r - 2.3) / 2.6)
        const focusFactor = Math.max(0.32, 1.0 - distFromFocus * 0.54)
        const rowFontSz = Math.round(baseFontSize * (0.90 + focusFactor * 0.15))
        ctx.font = `400 ${rowFontSz}px "Amatic SC", "Space Grotesk", sans-serif`

        const unit = `${phrase}        ·        `
        const unitW = Math.max(180, ctx.measureText(unit).width)

        const dir = r % 2 === 0 ? 1 : -1
        const speed = (18.0 + (r % 3) * 4.2 + choir * 5.0 + climax * 10.0) * dir
        const offset = (((this.elapsed * speed + r * 145) % unitW) + unitW) % unitW

        const shimmer = 0.80 + 0.20 * Math.sin(this.elapsed * 0.95 + r * 1.15)
        const rowAlpha = alphaMult * lyricReveal * focusFactor * shimmer * (0.46 + choir * 0.14 + climax * 0.22 + cardiac * 0.06)

        ctx.fillStyle = climax > 0.45
          ? `rgba(255, 246, 250, ${rowAlpha.toFixed(3)})`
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

    // Soft atmospheric vignette mask on the lyric wall + Donwood wash so edges melt into the sky & horizon
    ctx.save()
    ctx.globalCompositeOperation = 'destination-in'
    const edgeGrad = ctx.createRadialGradient(w * 0.5, h * 0.38, Math.min(w, h) * 0.16, w * 0.5, h * 0.40, Math.max(w, h) * 0.58)
    edgeGrad.addColorStop(0, 'rgba(0,0,0,1)')
    edgeGrad.addColorStop(0.70, 'rgba(0,0,0,0.84)')
    edgeGrad.addColorStop(1, 'rgba(0,0,0,0.05)')
    ctx.fillStyle = edgeGrad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()

    // =========================================================================
    // 1B. GHOSTLY OK COMPUTER ARTWORK DOUBLE-EXPOSURES (Subtle, Lyric-Timed!)
    // =========================================================================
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
    // 2. PRE-SPLIT CRACKING SUN, CHOIR VEILS, TEARS/FROST & HORIZON ECG WAVE
    // =========================================================================
    const emergeScale = lerp(0.28, 1.0, emergeEase)
    const figBaseH = Math.min(h * 0.52, w * 0.66) * emergeScale
    const figAspect = 520 / 700
    const breathX = 1.0 + cardiac * (0.022 + climax * 0.024) + choir * 0.022
    const breathY = 1.0 + cardiac * (0.028 + climax * 0.028) + choir * 0.022
    const drawH = figBaseH * breathY
    const drawW = figBaseH * figAspect * breathX
    // Natural acoustic strumming & singing vocal sway (tightened during pure-light climax!)
    const thomTilt = Math.sin(this.elapsed * 0.82) * (0.024 + choir * 0.014) * (1.0 - climax * 0.35)

    // Pre-split internal glow + rising sparks inside the cracking sun (0:03.0..0:11.5)
    if (crackP > 0.01 && emergeEase < 0.88) {
      ctx.save()
      const fissureAlpha = crackP * (1 - emergeEase * 0.85) * (0.55 + cardiac * 0.45)
      const fR = Math.min(w, h) * (0.15 + cardiac * 0.055)
      const fGrad = ctx.createRadialGradient(cx, sunCy, 2, cx, sunCy, fR)
      fGrad.addColorStop(0, `rgba(255, 244, 248, ${(fissureAlpha * 0.76).toFixed(3)})`)
      fGrad.addColorStop(0.35, `rgba(${rgbStr}, ${(fissureAlpha * 0.52).toFixed(3)})`)
      fGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = fGrad
      ctx.beginPath()
      ctx.arc(cx, sunCy, fR, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 12; i++) {
        const sp = this.sparks[i]
        const p = (this.elapsed * (sp.speed * 1.45) + sp.phase) % 1
        const sx = cx + sp.spreadX * w * 0.055 * (0.4 + p * 1.3) + Math.sin(this.elapsed * 1.8 + i) * 5
        const sy = sunCy - p * h * (0.22 + crackP * 0.14)
        const life = Math.sin(p * Math.PI) * fissureAlpha
        const rSpark = Math.max(1.2, sp.size * 1.45)
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rSpark * 2.2)
        sg.addColorStop(0, `rgba(255, 248, 244, ${(life * 0.90).toFixed(3)})`)
        sg.addColorStop(0.32, `rgba(${rgbStr}, ${(life * 0.42).toFixed(3)})`)
        sg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.arc(sx, sy, rSpark * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    // Act II Cathedral Mellotron Choir Light-Veils ("BREATHE, KEEP BREATHING")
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
        vg.addColorStop(0.75, `rgba(${rgbStr}, ${(0.14 + climax * 0.16).toFixed(3)})`)
        vg.addColorStop(1, 'rgba(156, 204, 242, 0)')
        ctx.fillStyle = vg
        ctx.fillRect(vx - vw * 0.5, h * 0.04, vw, h * 0.76)
      }
      ctx.restore()
    }

    // Lyric-Synced Falling Silver Tears & Winter Chill Frost Motes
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

    // Counter-rotating fine celestial astrolabe rings framing Thom Yorke
    if (detailAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha * (0.78 + pureLightMix * 0.22)
      ctx.translate(cx, cy - drawH * 0.04)
      const ringExpand = 0.76 + 0.24 * detailAlpha + pureLightMix * 0.14
      const rOuter = figBaseH * (0.54 + cardiac * 0.025) * ringExpand
      const rInner = figBaseH * (0.46 - cardiac * 0.015) * ringExpand

      ctx.save()
      ctx.rotate(this.elapsed * 0.045)
      ctx.strokeStyle = `rgba(${rgbStr}, ${(0.22 + cardiac * 0.16 + pureLightMix * 0.18).toFixed(3)})`
      ctx.lineWidth = 1.05
      ctx.setLineDash([4, 10])
      ctx.beginPath()
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      ctx.save()
      ctx.rotate(-this.elapsed * 0.032)
      ctx.strokeStyle = `rgba(228, 244, 255, ${(0.16 + cardiac * 0.14 + pureLightMix * 0.22).toFixed(3)})`
      ctx.lineWidth = 0.85
      ctx.beginPath()
      ctx.arc(0, 0, rInner, 0.25, Math.PI * 1.15)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, rInner, Math.PI + 0.25, Math.PI * 2.15)
      ctx.stroke()
      ctx.restore()
      ctx.restore()
    }

    // Living traveling horizon pulse wave gliding smoothly along the Aegean horizon seam (h * 0.775)
    if (detailAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha * (0.35 + 0.65 * outroCalm)
      const ecgY = h * 0.775
      const ecgLeft = w * 0.12
      const ecgRight = w * 0.88
      const ecgSpan = ecgRight - ecgLeft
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
    // 3. SEQUENCING THOM YORKE FIGURE -> PURE INCANDESCENT LIGHT TRANSFORMATION!
    //    Replaces the heart cleanly:
    //      Act I  -> Ghostly cyan/magenta live figure + traveling contour light
    //      Act II -> Chromatic kinetic sequencing echoes + rising internal light
    //      Act III -> Dissolves into PURE LIGHT + radiant sky-meshing solar beams!
    // =========================================================================
    if (figAlpha > 0.01) {
      // 3A. Softly part the sky lyrics right behind Thom (letting pure light mesh freely at Act III!)
      ctx.save()
      const partStrength = (1.0 - pureLightMix * 0.65) * 0.58 * figAlpha
      if (partStrength > 0.02) {
        ctx.globalCompositeOperation = 'destination-out'
        const partGrad = ctx.createRadialGradient(cx, cy, drawH * 0.05, cx, cy, drawH * 0.52)
        partGrad.addColorStop(0, `rgba(0,0,0,${partStrength.toFixed(3)})`)
        partGrad.addColorStop(0.65, `rgba(0,0,0,${(partStrength * 0.45).toFixed(3)})`)
        partGrad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = partGrad
        ctx.beginPath()
        ctx.arc(cx, cy, drawH * 0.52, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // 3B. FULL-RAGE STORM LIGHTNING ARCS & ELECTRIC FILAMENTS RADIATING FROM THOM INTO THE DARK STORM CLOUDS!
      //     Replaces milky pastel rays with sharp jagged electric storm tendrils + forked sky strikes synced to drums!
      if (climax > 0.04 || choir > 0.35) {
        const stormIntensity = Math.min(1, Math.max(0, climax + Math.max(0, choir - 0.35) * 0.35))
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'

        // (1) Dramatic forked storm lightning bolts cracking down from the dark upper clouds into the horizon on beats!
        if (climax > 0.08) {
          for (let b = 0; b < 3; b++) {
            const rate = b === 0 ? 1.35 : b === 1 ? 1.82 : 2.25
            const cyc = Math.floor(this.elapsed * rate + b * 4.1)
            const frac = (this.elapsed * rate + b * 4.1) % 1
            const decay = Math.exp(-frac * 6.4)
            const hSeed = Math.abs(Math.sin(cyc * 127.1 + b * 31.7) * 43758.5453) % 1
            const trig = hSeed > 0.36 ? decay * climax * (0.55 + cardiac * 0.55) : 0
            if (trig < 0.04) continue

            const laneX = b === 0 ? w * (0.14 + (hSeed * 0.18)) : b === 1 ? w * (0.68 + (hSeed * 0.18)) : w * (0.36 + (hSeed * 0.28))
            const segs = 12
            const endY = h * (0.58 + (hSeed * 0.16))
            let px = laneX
            let py = h * 0.02

            ctx.save()
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctx.shadowColor = 'rgba(148, 212, 255, 0.95)'
            ctx.shadowBlur = 16
            ctx.strokeStyle = `rgba(232, 246, 255, ${(trig * 0.92).toFixed(3)})`
            ctx.lineWidth = 1.6 + trig * 1.4
            ctx.beginPath()
            ctx.moveTo(px, py)
            let forkX = px
            let forkY = py
            for (let s = 1; s <= segs; s++) {
              const p = s / segs
              const j = (Math.sin(cyc * 19.3 + s * 7.1 + b * 5.0) * 0.55 + Math.cos(cyc * 7.7 + s * 13.4) * 0.45) * w * 0.036
              px = laneX + j * Math.sin(p * Math.PI) + (b === 0 ? -1 : 1) * p * w * 0.04
              py = h * 0.02 + p * (endY - h * 0.02)
              ctx.lineTo(px, py)
              if (s === 5) { forkX = px; forkY = py }
            }
            ctx.stroke()

            // Sharp forked tributary lightning branch!
            ctx.lineWidth = 0.95 + trig * 0.65
            ctx.strokeStyle = `rgba(186, 226, 255, ${(trig * 0.68).toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(forkX, forkY)
            for (let fs = 1; fs <= 5; fs++) {
              const fp = fs / 5
              const fj = Math.sin(cyc * 11.1 + fs * 9.3 + b) * w * 0.018
              ctx.lineTo(forkX + (b === 1 ? -1 : 1) * fp * w * 0.09 + fj, forkY + fp * h * 0.22)
            }
            ctx.stroke()
            ctx.restore()
          }
        }

        // (2) Sleek silver-ice electric arcs & subtle directional light shafts firing out from pure-light Thom into the storm!
        ctx.translate(cx, cy - drawH * 0.10)
        for (let i = 0; i < this.lightRays.length; i++) {
          const ray = this.lightRays[i]
          const ang = ray.angle + Math.sin(this.elapsed * 0.48 + ray.phase) * 0.06
          const pulse = 0.45 + 0.55 * Math.sin(beatCount * Math.PI * 0.5 + ray.phase)
          const rLen = Math.max(w, h) * (0.24 + stormIntensity * 0.32) * ray.lenScale * (0.85 + cardiac * 0.25)

          // Slender dark-framed silver-cyan storm beam (NOT wide milky glare!)
          ctx.save()
          ctx.rotate(ang)
          const rg = ctx.createLinearGradient(0, 0, rLen, 0)
          const peakA = stormIntensity * pulse * (0.08 + climax * 0.12 + stormFlash * 0.14)
          rg.addColorStop(0, `rgba(220, 242, 255, ${(peakA * 0.95).toFixed(3)})`)
          rg.addColorStop(0.35, `rgba(128, 198, 242, ${(peakA * 0.42).toFixed(3)})`)
          rg.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = rg
          ctx.beginPath()
          ctx.moveTo(0, -ray.width * 0.15)
          ctx.lineTo(rLen, -ray.width * 0.95)
          ctx.lineTo(rLen, ray.width * 0.95)
          ctx.lineTo(0, ray.width * 0.15)
          ctx.closePath()
          ctx.fill()

          // Crackling jagged electric arc tracing down the beam when the drums hit in Act III!
          if (climax > 0.15 && pulse > 0.62) {
            const stepT = Math.floor(this.elapsed * 14.0 + ray.seed)
            ctx.strokeStyle = `rgba(218, 242, 255, ${(climax * (pulse - 0.55) * 1.15).toFixed(3)})`
            ctx.lineWidth = 1.05
            ctx.beginPath()
            ctx.moveTo(drawH * 0.14, 0)
            for (let k = 1; k <= 7; k++) {
              const kp = k / 7
              const jag = Math.sin(stepT * 3.7 + k * 5.9 + ray.seed) * 14 * Math.sin(kp * Math.PI)
              ctx.lineTo(drawH * 0.14 + kp * rLen * 0.72, jag)
            }
            ctx.stroke()
          }
          ctx.restore()
        }
        ctx.restore()
      }

      // 3C. Compact darkroom ice-silver luminescence hugging Thom (preserves dark storm sky contrast around him!)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const auraR = drawH * (0.50 + pureLightMix * 0.36 + cardiac * 0.12)
      const aura = ctx.createRadialGradient(cx, cy - drawH * 0.06, drawH * 0.04, cx, cy - drawH * 0.06, auraR)
      aura.addColorStop(0, `rgba(210, 236, 255, ${(figAlpha * (0.08 + pureLightMix * 0.16 + cardiac * 0.08)).toFixed(3)})`)
      aura.addColorStop(0.32, `rgba(${rgbStr}, ${(figAlpha * (0.12 + pureLightMix * 0.16 + cardiac * 0.08)).toFixed(3)})`)
      aura.addColorStop(0.68, `rgba(92, 162, 220, ${(figAlpha * (0.04 + pureLightMix * 0.08)).toFixed(3)})`)
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(cx, cy - drawH * 0.06, auraR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // 3D. Rising celestial starlight embers streaming upward from Thom's guitar & singing silhouette
      ctx.save()
      ctx.globalAlpha = this.opacity * figAlpha * (0.78 + pureLightMix * 0.22)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < this.sparks.length; i++) {
        const sp = this.sparks[i]
        const p = (this.elapsed * (sp.speed * (1 + climax * 0.65)) + sp.phase) % 1
        const sx = cx + sp.spreadX * Math.max(drawW, w * 0.14) * (0.85 + pureLightMix * 0.45) + Math.sin(this.elapsed * sp.swayFreq + i * 2.1) * sp.swayAmp
        const sy = cy + drawH * 0.12 - p * h * (0.38 + pureLightMix * 0.18)
        const life = Math.sin(p * Math.PI)
        const sa = life * (0.44 + cardiac * 0.32 + pureLightMix * 0.25)
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.size * (4.2 + pureLightMix * 2.2))
        g.addColorStop(0, `rgba(255, 252, 255, ${(sa * 0.92).toFixed(3)})`)
        g.addColorStop(0.38, `rgba(${rgbStr}, ${(sa * 0.62).toFixed(3)})`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(sx, sy, sp.size * (4.2 + pureLightMix * 2.2), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // Prepare tinted luminous contours strictly in dark anthemic storm silver-cyan & glacial steel-indigo (ZERO neon pink!)
      const cyanContour = this._getTintedSprite(this.thomContourImg, [142, 214, 252], this.tintCanvasA, this.tintCtxA)
      const roseContour = this._getTintedSprite(this.thomContourImg, [176, 198, 236], this.tintCanvasB, this.tintCtxB)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(thomTilt)

      // 3E. SEQUENCING KINETIC ECHO SILHOUETTES (Act I subtle whisper -> Act II choir trails -> Act III pure-light shockwaves!)
      if (detailAlpha > 0.05 && cyanContour && roseContour) {
        const seqSpread = (8 + choir * 26 + climax * 48) * (0.45 + 0.55 * Math.sin(beatCount * Math.PI * 0.25))
        // Twin opposing cyan & magenta sequencing ghosts breathing left & right from Thom!
        const ghostAlpha = figAlpha * detailAlpha * (0.14 + choir * 0.30 + climax * 0.36) * (0.72 + cardiac * 0.42)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = this.opacity * ghostAlpha
        ctx.drawImage(cyanContour, -drawW * 0.5 - seqSpread, -drawH * 0.5 - seqSpread * 0.14, drawW, drawH)
        ctx.drawImage(roseContour, -drawW * 0.5 + seqSpread, -drawH * 0.5 + seqSpread * 0.10, drawW, drawH)
        ctx.restore()

        // Expanding rhythmic pure-light shockwave silhouette rippling outward on every beat!
        if (beatFrac < 0.72) {
          const echoP = beatFrac / 0.72
          const echoS = 1.01 + echoP * (0.16 + choir * 0.12 + climax * 0.26)
          const ew = drawW * echoS
          const eh = drawH * echoS
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = this.opacity * figAlpha * detailAlpha * Math.pow(1 - echoP, 2.1) * (0.20 + choir * 0.20 + climax * 0.45)
          const echoImg = pureLightMix > 0.48 && this.thomPureLightImg.complete ? this.thomPureLightImg : cyanContour
          ctx.drawImage(echoImg, -ew * 0.5, -eh * 0.5, ew, eh)
          ctx.restore()
        }
      }

      // 3F. PHOTOGRAPHIC LIVE THOM YORKE APPARITION (strong in Act I/II, gracefully dissolving into PURE LIGHT in Act III!)
      if (this.thomFigureImg.complete && this.thomFigureImg.naturalWidth) {
        const solidWeight = Math.max(0.10, 1.0 - pureLightMix * 0.88)
        ctx.save()
        // Use 'screen' as pureLightMix rises so dark shadows vanish into the night sky and ONLY light remains!
        ctx.globalCompositeOperation = pureLightMix > 0.42 ? 'screen' : 'source-over'
        ctx.globalAlpha = this.opacity * figAlpha * solidWeight * 0.88
        ctx.shadowColor = `rgba(${rgbStr}, ${(0.42 + pureLightMix * 0.45).toFixed(2)})`
        ctx.shadowBlur = 12 + cardiac * 12 + pureLightMix * 18
        ctx.drawImage(this.thomFigureImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        ctx.restore()
      }

      // 3G. SEQUENCING LUMINOUS CONTOUR FILAMENTS (travels across Thom's guitar & singing silhouette!)
      if (this.thomContourImg.complete && this.thomContourImg.naturalWidth) {
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        // Base glowing edge contours tracing his guitar strings, hands & tilted head
        ctx.globalAlpha = this.opacity * figAlpha * (0.34 + choir * 0.34 + climax * 0.42 + cardiac * 0.22)
        ctx.shadowColor = `rgba(${rgbStr}, 0.85)`
        ctx.shadowBlur = 8 + cardiac * 12 + pureLightMix * 14
        ctx.drawImage(this.thomContourImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)

        // Sequencing vertical light-scan sweep climbing from his strumming guitar up to his singing voice!
        const scanY = (1.0 - ((this.elapsed * (0.36 + choir * 0.22 + climax * 0.35)) % 1.0)) * drawH - drawH * 0.5
        const bandH = drawH * (0.24 + pureLightMix * 0.30)
        ctx.save()
        ctx.beginPath()
        ctx.rect(-drawW * 0.55, scanY - bandH * 0.5, drawW * 1.1, bandH)
        ctx.clip()
        ctx.globalAlpha = this.opacity * figAlpha * (0.58 + cardiac * 0.35)
        if (cyanContour) ctx.drawImage(cyanContour, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        ctx.restore()
        ctx.restore()
      }

      // 3H. PURE INCANDESCENT LIGHT BODY (sculpted pure-light figure — zero blown-out white blob, full silhouette clarity!)
      if (this.thomPureLightImg.complete && this.thomPureLightImg.naturalWidth && pureLightMix > 0.04) {
        ctx.save()
        // Use 'screen' so highlights cap cleanly at luminous ivory-cyan light instead of clipping into a featureless white mass!
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * figAlpha * Math.min(0.84, pureLightMix * (0.62 + cardiac * 0.20))
        ctx.shadowColor = `rgba(${rgbStr}, ${(0.48 + climax * 0.32).toFixed(2)})`
        ctx.shadowBlur = 12 + pureLightMix * 16 + cardiac * 8
        ctx.drawImage(this.thomPureLightImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)

        // Crisp luminous guitar & face contour re-etched right over the pure-light core so Thom's form reads unmistakably!
        if (this.thomContourImg.complete && climax > 0.05) {
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = this.opacity * figAlpha * (0.45 + climax * 0.35 + cardiac * 0.18)
          ctx.shadowBlur = 6 + cardiac * 6
          ctx.drawImage(this.thomContourImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        }
        ctx.restore()
      }

      ctx.restore() // end Thom transform

      // 3I. Razor-thin 35mm Panavision anamorphic light flare slicing through Thom's singing head & guitar!
      if (detailAlpha > 0.15 && (cardiac > 0.36 || pureLightMix > 0.30)) {
        ctx.save()
        const flareStrength = Math.max(0, (cardiac - 0.30) * 0.65 + pureLightMix * 0.58 + stormFlash * 0.48) * detailAlpha * (0.3 + 0.7 * outroCalm)
        const flareW = w * (0.44 + pureLightMix * 0.48 + cardiac * 0.18)
        const flareH = 2.6 + pureLightMix * 3.2
        const flareY = cy - drawH * 0.18 // Passes right across Thom's singing voice & mic!
        const fg = ctx.createLinearGradient(cx - flareW * 0.5, flareY, cx + flareW * 0.5, flareY)
        fg.addColorStop(0, 'rgba(180, 224, 255, 0)')
        fg.addColorStop(0.28, `rgba(${rgbStr}, ${(flareStrength * 0.34).toFixed(3)})`)
        fg.addColorStop(0.50, `rgba(255, 252, 255, ${(flareStrength * 0.78).toFixed(3)})`)
        fg.addColorStop(0.72, `rgba(${rgbStr}, ${(flareStrength * 0.34).toFixed(3)})`)
        fg.addColorStop(1, 'rgba(180, 224, 255, 0)')
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = this.opacity * figAlpha
        ctx.fillStyle = fg
        ctx.fillRect(cx - flareW * 0.5, flareY - flareH * 0.5, flareW, flareH)
        ctx.restore()
      }
    }

    // 4. WIND-WHIPPED SLANTED TORRENTIAL STORM RAIN ACROSS THE NIGHT SKY (Act II sleet -> Act III full-rage gale!)
    const galeRain = Math.min(1, choir * 0.25 + climax * 1.0) * (0.25 + 0.75 * outroCalm)
    if (galeRain > 0.03) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, w, h * 0.78)
      ctx.clip()
      ctx.lineCap = 'round'
      const windDx = -(12 + climax * 22)
      for (let i = 0; i < this.stormRain.length; i++) {
        const sr = this.stormRain[i]
        const p = (this.elapsed * sr.speed * (0.65 + climax * 0.75) + sr.phase) % 1
        const rx = ((sr.x - p * (0.14 + climax * 0.16) + 2) % 1) * w
        const ry = -sr.len + p * (h * 0.84 + sr.len)
        const rAlpha = this.opacity * galeRain * sr.alpha * (0.75 + stormFlash * 0.85 + cardiac * 0.25)
        const rg = ctx.createLinearGradient(rx, ry, rx + windDx, ry + sr.len)
        rg.addColorStop(0, 'rgba(180, 218, 252, 0)')
        rg.addColorStop(1, `rgba(218, 238, 255, ${Math.min(0.82, rAlpha).toFixed(3)})`)
        ctx.strokeStyle = rg
        ctx.lineWidth = sr.width
        ctx.beginPath()
        ctx.moveTo(rx, ry)
        ctx.lineTo(rx + windDx, ry + sr.len)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Subtle Act III 35mm silver storm-sheet ambient flash across the panoramic glass
    if (stormFlash > 0.04) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = `rgba(196, 226, 255, ${(stormFlash * 0.14).toFixed(3)})`
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }

    ctx.restore()
    return true
  }
}
