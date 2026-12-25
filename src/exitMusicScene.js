import thomFigureSrc from './assets/exit-thom-figure.webp'
import thomContourSrc from './assets/exit-thom-contour.webp'
import thomPureLightSrc from './assets/exit-thom-purelight.webp'
import donwoodSkySrc from './assets/exit-donwood-sky.webp'

// ============================================================================
// ExitMusicScene — Modern A24 / IMAX Dark Anthemic Storm Cinema &
//   Sequencing Thom Yorke -> Volumetric Pure-Light Storm Metamorphosis
//   Rendered onto an offscreen canvas and mounted natively in WebGL at z = -3.4
//   strictly BEHIND the architectural window mullions & matte-black curtains!
//
//   Unified Aerodynamic Flow & 4-Act Visual Choreography:
//   • Act I   (0:00 – 1:26.5): Cracking sun -> 35mm silver-gelatin moonlit Thom Yorke
//     emerges on "WAKE FROM YOUR SLEEP" (0:23.5) under deep starlit night with clean
//     auto-fitted cinema title, delicate acoustic-fret light breath & falling silver tears.
//   • Act II  (1:26.5 – 2:49.8): Mellotron choir ("BREATHE, KEEP BREATHING") —
//     rising cathedral choir shafts, expanding soft acoustic halo rings, angled sleet,
//     rolling waist-level mist, and internal cobalt-silver light waking inside Thom's chest!
//   • Act III (2:50.0 – 3:51.5): Full-Rage Tempest ("WE HOPE YOUR RULES AND WISDOM
//     CHOKE YOU" / "NOW WE ARE ONE IN EVERLASTING PEACE") —
//     Photographic dendritic tapered forked lightning bolts cracking from dark thunderheads,
//     240-needle 3-layer gusting rain squalls, unified downwind luminous mist-plumes &
//     embers flowing seamlessly off Thom's sculpted pure-light silhouette into the storm sky,
//     plus foreground billowing dark storm clouds grounding him inside 3D storm depth!
//   • Act IV  (3:51.5 – END): Quiet whispered outro — tempest exhales back to night.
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

// Strictly dark, cohesive nocturnal storm palette (glacier ice-blue, moonlit silver, deep storm indigo)
const LIGHT_PALETTE = [
  [124, 192, 236],
  [172, 208, 238],
  [132, 168, 222],
  [178, 114, 134],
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

    this.tintCanvasA = document.createElement('canvas')
    this.tintCtxA = this.tintCanvasA.getContext('2d')

    // 72 Fine atmospheric light-embers drifting in ONE unified storm-wind vector off Thom's silhouette into the clouds!
    // (Gentle curved downwind flow — zero X-crosshatch clash against the slanted storm rain!)
    this.windEmbers = Array.from({ length: 72 }, (_, i) => ({
      phase: i / 72,
      speed: 0.072 + (i % 9) * 0.020,
      originX: ((i * 37.3) % 100) / 100 - 0.5,
      originY: (((i * 29.1) % 100) / 100 - 0.5) * 0.74,
      size: 0.8 + (i % 4) * 0.45,
      tailLen: 4.5 + (i % 5) * 2.8,
      driftY: (((i * 19.7) % 100) / 100 - 0.5) * 0.35,
      windMult: 0.70 + (i % 5) * 0.22,
      curlFreq: 1.1 + (i % 4) * 0.35,
    }))

    // Delicate winter-chill falling silver tears (Act I "THE DRYING OF YOUR TEARS" / Act II "SUCH A CHILL")
    this.chillDrops = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 61.7 + 13) % 100) / 100,
      phase: (i * 0.137) % 1,
      speed: 0.078 + (i % 6) * 0.016,
      len: 10 + (i % 4) * 6,
      drift: -0.025 + (i % 3) * 0.012,
    }))

    // 240 High-definition 3-layer parallax hairline storm rain needles with gusting squall waves!
    //   Layer 0: distant fine silver mist rain | Layer 1: mid-ground crisp slanted rain | Layer 2: fast foreground gale streaks
    this.stormRain = Array.from({ length: 240 }, (_, i) => {
      const layer = i < 95 ? 0 : i < 185 ? 1 : 2
      return {
        layer,
        x: ((i * 41.3 + 7.9) % 100) / 100,
        phase: (i * 0.083) % 1,
        speed: layer === 0 ? (0.72 + (i % 5) * 0.09) : layer === 1 ? (1.18 + (i % 6) * 0.13) : (1.72 + (i % 5) * 0.18),
        len: layer === 0 ? (14 + (i % 4) * 4) : layer === 1 ? (24 + (i % 5) * 7) : (40 + (i % 4) * 12),
        width: layer === 0 ? 0.50 : layer === 1 ? 0.80 : 1.10,
        alpha: layer === 0 ? 0.16 : layer === 1 ? 0.28 : 0.44,
        squallSeed: (i * 1.618) % 6.283,
      }
    })

    // 8 Soft rolling foreground storm-mist puffs drifting smoothly across Thom's lower torso & horizon seam
    // to anchor him organically INSIDE the 3D tempest depth!
    this.mistBanks = Array.from({ length: 8 }, (_, i) => ({
      x: i / 7,
      y: 0.64 + (i % 3) * 0.046,
      rx: 0.23 + (i % 3) * 0.075,
      ry: 0.068 + (i % 2) * 0.032,
      speed: 0.024 + (i % 4) * 0.012,
      dark: i % 2 === 0,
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
      const p = 0.5 + 0.5 * Math.sin(t * 1.05)
      return [
        Math.round(lerp(156, 212, p)),
        Math.round(lerp(206, 234, p)),
        Math.round(lerp(246, 255, p)),
      ]
    }
    const cycle = (t * 0.038) % LIGHT_PALETTE.length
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

  // Cleanly split long lyrics into 2 balanced centered cinema lines on narrow mobile screens so ZERO letters ever clip!
  _layoutLyricLines(ctx, phrase, maxW) {
    if (ctx.measureText(phrase).width <= maxW) return [phrase]
    const words = phrase.split(' ')
    if (words.length < 2) return [phrase]
    let bestSplit = 1
    let bestDiff = Infinity
    for (let i = 1; i < words.length; i++) {
      const l1 = words.slice(0, i).join(' ')
      const l2 = words.slice(i).join(' ')
      const diff = Math.abs(ctx.measureText(l1).width - ctx.measureText(l2).width)
      if (diff < bestDiff) {
        bestDiff = diff
        bestSplit = i
      }
    }
    return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')]
  }

  // Photographic tapered dendritic lightning branch generator (thick trunk -> razor-fine tapering forks!)
  _drawDendriticBranch(ctx, startX, startY, endX, endY, steps, jitter, baseWidth, alpha, seed) {
    const pts = [[startX, startY]]
    let px = startX
    let py = startY
    for (let s = 1; s <= steps; s++) {
      const p = s / steps
      const env = Math.sin(p * Math.PI)
      const n1 = Math.sin(seed * 17.3 + s * 7.9) * 0.55 + Math.cos(seed * 9.1 + s * 13.7) * 0.45
      px = lerp(startX, endX, p) + n1 * jitter * env
      py = lerp(startY, endY, p) + Math.sin(seed * 5.3 + s * 11.1) * jitter * 0.14 * env
      pts.push([px, py])
    }

    // Soft electric-cobalt outer plasma sheath
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let s = 0; s < pts.length - 1; s++) {
      const taper = 1.0 - (s / pts.length) * 0.68
      ctx.strokeStyle = `rgba(112, 186, 255, ${(alpha * 0.34 * taper).toFixed(3)})`
      ctx.lineWidth = baseWidth * 3.8 * taper
      ctx.beginPath()
      ctx.moveTo(pts[s][0], pts[s][1])
      ctx.lineTo(pts[s + 1][0], pts[s + 1][1])
      ctx.stroke()
    }
    // Crisp incandescent silver-white inner filament tapering cleanly to razor tip
    ctx.shadowColor = 'rgba(170, 220, 255, 0.90)'
    ctx.shadowBlur = 9
    for (let s = 0; s < pts.length - 1; s++) {
      const taper = 1.0 - (s / pts.length) * 0.62
      ctx.strokeStyle = `rgba(246, 252, 255, ${(alpha * 0.96 * (0.45 + 0.55 * taper)).toFixed(3)})`
      ctx.lineWidth = Math.max(0.45, baseWidth * taper)
      ctx.beginPath()
      ctx.moveTo(pts[s][0], pts[s][1])
      ctx.lineTo(pts[s + 1][0], pts[s + 1][1])
      ctx.stroke()
    }
    ctx.restore()
    return pts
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

    // 4-Act dramatic progression locked strictly to real YouTube cues:
    //   Act I   (0:00–1:26.5): Acoustic whisper & verses
    //   Act II  (1:26.5–2:49.8): Mellotron choir & gathering gothic storm
    //   Act III (2:50.0–3:51.5): Full-rage tempest + Thom volumetric pure-light metamorphosis!
    //   Act IV  (3:51.5–4:24): Quiet whispered outro
    const outroCalm = 1 - Math.max(0, Math.min(1, (tSong - 231.5) / 11))
    const choir = Math.max(0, Math.min(1, (tSong - 86.0) / 52.0)) * (0.20 + 0.80 * outroCalm)
    const climax = Math.max(0, Math.min(1, (tSong - 169.8) / 2.2)) * outroCalm
    const pureLightMix = Math.min(1, Math.max(0, 0.03 + choir * 0.44 + climax * 0.56) * (0.24 + 0.76 * outroCalm))

    const tearsEnv = Math.max(0, Math.min(1, (tSong - 30.5) / 2.2)) * (1 - Math.max(0, Math.min(1, (tSong - 41.0) / 3.0)))
    const chillEnv = Math.max(0, Math.min(1, (tSong - 152.5) / 3.0)) * (1 - Math.max(0, Math.min(1, (tSong - 171.5) / 2.5)))
    const frostFactor = Math.max(tearsEnv * 0.72, chillEnv * 1.0)
    const choirBreath = choir * (0.5 + 0.5 * Math.sin(this.elapsed * 1.38))

    const pulseBpm = 56 + choir * 4 + climax * 16
    const beatCount = ((tSong > 0.05 ? tSong : this.elapsed) * pulseBpm / 60)
    const beatFrac = beatCount % 1
    const lub = Math.exp(-Math.pow((beatFrac - 0.10) / 0.095, 2))
    const dub = Math.exp(-Math.pow((beatFrac - 0.30) / 0.085, 2)) * 0.58
    const cardiac = Math.min(1.15, lub + dub + beatEnergy * 0.18)

    // Evaluate 3-lane Act III dendritic lightning bolts (synced to GLSL storm cloud flash rates!)
    const bolts = []
    let stormFlash = 0
    if (climax > 0.04) {
      const rates = [1.35, 1.72, 1.08]
      for (let b = 0; b < 3; b++) {
        const rate = rates[b]
        const cyc = Math.floor(this.elapsed * rate + b * 3.91)
        const frac = (this.elapsed * rate + b * 3.91) % 1
        // Natural double-flicker thunderbolt discharge synced to Act III heavy drum crashes
        const decay = Math.exp(-frac * 4.4) + Math.exp(-Math.abs(frac - 0.24) * 20.0) * 0.68
        const hSeed = Math.abs(Math.sin(cyc * 127.1 + b * 31.7) * 43758.5453) % 1
        const trig = hSeed > 0.16 ? decay * climax * (0.56 + cardiac * 0.48) : 0
        if (trig > 0.05) {
          bolts.push({ b, cyc, hSeed, trig })
          stormFlash = Math.max(stormFlash, Math.min(1, trig * 0.84))
        }
      }
    }

    // Sun-Crack (0:03.0..0:11.5) -> Emergence of Thom Yorke (0:11.5..0:23.5)
    const crackP = Math.max(0, Math.min(1, (tSong - 3.0) / 8.5))
    const emergeRaw = Math.max(0, Math.min(1, (tSong - 11.5) / 12.0))
    const emergeEase = emergeRaw * emergeRaw * (3 - 2 * emergeRaw)
    const figAlpha = Math.max(0, Math.min(1, emergeRaw / 0.22))
    const detailAlpha = Math.max(0, Math.min(1, (emergeRaw - 0.34) / 0.58))
    const lyricReveal = Math.max(0, Math.min(1, (tSong - 0.6) / 2.4))

    const lightRgb = this._getLightRgb(this.elapsed, climax)
    const rgbStr = `${lightRgb[0]}, ${lightRgb[1]}, ${lightRgb[2]}`

    const cx = w * 0.5
    const sunCy = h * 0.72
    const targetCy = h * 0.495 + Math.sin(this.elapsed * 0.52) * 3.8 * emergeEase
    const cy = lerp(sunCy, targetCy, emergeEase)

    ctx.save()
    ctx.globalAlpha = this.opacity

    // =========================================================================
    // 0. FEATHERED DARK NOCTURNAL DONWOOD STORM TEXTURE (Subtle upper brushwork!)
    // =========================================================================
    if (this.donwoodSkyImg.complete && this.donwoodSkyImg.naturalWidth) {
      const donIntro = Math.max(0, Math.min(1, (tSong - 2.0) / 10.0))
      const donOp = (0.05 * donIntro + 0.05 * choir + 0.07 * climax) * (0.28 + 0.72 * outroCalm)
      if (donOp > 0.01) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, w, h * 0.70)
        ctx.clip()
        const skyW = w * 1.14
        const skyH = h * 0.70
        const driftX = Math.sin(this.elapsed * 0.09) * w * 0.032
        const driftY = Math.cos(this.elapsed * 0.07) * h * 0.012
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * donOp * (0.85 + stormFlash * 0.85)
        ctx.drawImage(this.donwoodSkyImg, (w - skyW) * 0.5 + driftX, -h * 0.02 + driftY, skyW, skyH)
        ctx.restore()
      }
    }

    // =========================================================================
    // 1. MODERN A24 EDITORIAL CINEMA LYRIC (CLEAN SINGLE HERO TITLE — ZERO CLIP!)
    // =========================================================================
    const drawCinemaLyric = (phrase, alphaMult, yShift = 0) => {
      if (!phrase || alphaMult <= 0.01 || lyricReveal <= 0.01) return
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const isNarrow = w < 540
      const baseSz = isNarrow
        ? Math.max(22, Math.min(34, Math.round(w * 0.076)))
        : Math.max(28, Math.min(48, Math.round(Math.min(h * 0.064, w * 0.046))))
      let fontSz = baseSz
      const spaced = !isNarrow ? phrase.split('').join('\u200A') : phrase
      ctx.font = `400 ${fontSz}px "Amatic SC", "Space Grotesk", sans-serif`

      const maxTextW = w * (isNarrow ? 0.86 : 0.84)
      const lines = isNarrow ? this._layoutLyricLines(ctx, spaced, maxTextW) : [spaced]
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
      if (widest > maxTextW) {
        fontSz = Math.max(18, Math.floor(fontSz * (maxTextW / widest)))
        ctx.font = `400 ${fontSz}px "Amatic SC", "Space Grotesk", sans-serif`
      }

      const lineH = fontSz * 1.16
      const baseY = h * (lines.length > 1 ? 0.115 : 0.125) + Math.sin(this.elapsed * 0.52) * 2.5 + yShift
      const heroA = alphaMult * lyricReveal * (0.76 + choir * 0.08 + climax * 0.14 + stormFlash * 0.16)

      ctx.shadowColor = `rgba(${rgbStr}, ${(heroA * 0.78).toFixed(3)})`
      ctx.shadowBlur = 16 + climax * 10 + stormFlash * 8
      ctx.fillStyle = `rgba(238, 246, 255, ${Math.min(0.96, heroA).toFixed(3)})`
      lines.forEach((line, idx) => {
        const ly = baseY + (idx - (lines.length - 1) * 0.5) * lineH
        ctx.fillText(line, cx, ly)
      })

      if (alphaMult < 0.96 || climax > 0.25) {
        const echoA = heroA * (0.14 + stormFlash * 0.10)
        ctx.shadowBlur = 22
        ctx.fillStyle = `rgba(${rgbStr}, ${echoA.toFixed(3)})`
        lines.forEach((line, idx) => {
          const ly = baseY + (idx - (lines.length - 1) * 0.5) * lineH + 4
          ctx.fillText(line, cx, ly)
        })
      }
      ctx.restore()
    }

    const easeIn = this.textBlend * this.textBlend * (3 - 2 * this.textBlend)
    if (this.textBlend < 1 && this.prevText) {
      const easeOut = 1 - this.textBlend
      drawCinemaLyric(this.prevText, easeOut * easeOut, -easeIn * 8)
    }
    drawCinemaLyric(this.curText, easeIn, (1 - easeIn) * 8)

    // =========================================================================
    // 2. PRE-SPLIT CRACKING SUN, ACT II MELLOTRON CHOIR CATHEDRAL VEILS & PULSE
    // =========================================================================
    const emergeScale = lerp(0.28, 1.0, emergeEase)
    const figBaseH = Math.min(h * 0.51, w * 0.64) * emergeScale
    const figAspect = 520 / 700
    const breathX = 1.0 + cardiac * (0.018 + climax * 0.020) + choir * 0.016
    const breathY = 1.0 + cardiac * (0.022 + climax * 0.024) + choir * 0.016
    const drawH = figBaseH * breathY
    const drawW = figBaseH * figAspect * breathX
    const thomTilt = Math.sin(this.elapsed * 0.78) * (0.020 + choir * 0.012) * (1.0 - climax * 0.35)

    if (crackP > 0.01 && emergeEase < 0.88) {
      ctx.save()
      const fissureAlpha = crackP * (1 - emergeEase * 0.85) * (0.55 + cardiac * 0.45)
      const fR = Math.min(w, h) * (0.14 + cardiac * 0.05)
      const fGrad = ctx.createRadialGradient(cx, sunCy, 2, cx, sunCy, fR)
      fGrad.addColorStop(0, `rgba(240, 248, 255, ${(fissureAlpha * 0.72).toFixed(3)})`)
      fGrad.addColorStop(0.35, `rgba(${rgbStr}, ${(fissureAlpha * 0.48).toFixed(3)})`)
      fGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = fGrad
      ctx.beginPath()
      ctx.arc(cx, sunCy, fR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Act II Cathedral Mellotron Choir Light-Shafts & Ethereal Vocal Harmonic Rings (distinct visual lift for Act II!)
    if (choir > 0.02 && detailAlpha > 0.05) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const veilAlpha = this.opacity * detailAlpha * choir * (0.18 + choirBreath * 0.18) * (1 - climax * 0.58)
      if (veilAlpha > 0.01) {
        ctx.globalAlpha = veilAlpha
        const veilOffsets = [-0.30, -0.14, 0.14, 0.30]
        for (let vi = 0; vi < veilOffsets.length; vi++) {
          const vx = cx + w * veilOffsets[vi] + Math.sin(this.elapsed * 0.32 + vi * 1.9) * 14
          const vw = w * ((vi === 1 || vi === 2 ? 0.065 : 0.085) + choirBreath * 0.025)
          const vg = ctx.createLinearGradient(vx, h * 0.74, vx, h * 0.04)
          vg.addColorStop(0, 'rgba(130, 186, 236, 0)')
          vg.addColorStop(0.38, `rgba(154, 206, 248, ${(0.28 + choirBreath * 0.16).toFixed(3)})`)
          vg.addColorStop(1, 'rgba(130, 186, 236, 0)')
          ctx.fillStyle = vg
          ctx.fillRect(vx - vw * 0.5, h * 0.04, vw, h * 0.70)
        }
      }

      // Soft breathing Mellotron vocal acoustic halo rings expanding smoothly behind Thom in Act II!
      const ringVis = choir * (1 - climax * 0.65)
      if (ringVis > 0.04) {
        for (let r = 0; r < 2; r++) {
          const rp = (this.elapsed * 0.24 + r * 0.5) % 1
          const rr = drawH * (0.28 + rp * 0.56)
          const ra = Math.sin(rp * Math.PI) * ringVis * 0.22 * (0.75 + cardiac * 0.35)
          const rg = ctx.createRadialGradient(cx, cy - drawH * 0.05, Math.max(2, rr - 14), cx, cy - drawH * 0.05, rr + 14)
          rg.addColorStop(0, 'rgba(148, 204, 248, 0)')
          rg.addColorStop(0.5, `rgba(176, 218, 252, ${ra.toFixed(3)})`)
          rg.addColorStop(1, 'rgba(148, 204, 248, 0)')
          ctx.globalAlpha = this.opacity * detailAlpha
          ctx.fillStyle = rg
          ctx.beginPath()
          ctx.arc(cx, cy - drawH * 0.05, rr + 14, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }

    // Act I/II Falling Silver Tears & Winter Chill Motes
    if (frostFactor > 0.02) {
      ctx.save()
      ctx.globalAlpha = this.opacity * frostFactor * 0.65
      ctx.lineCap = 'round'
      for (let i = 0; i < this.chillDrops.length; i++) {
        const dr = this.chillDrops[i]
        const p = (this.elapsed * dr.speed + dr.phase) % 1
        const dx = ((dr.x + p * dr.drift + 1) % 1) * w
        const dy = h * (0.04 + p * 0.72)
        const life = Math.sin(p * Math.PI)
        const dg = ctx.createLinearGradient(dx, dy - dr.len, dx + dr.drift * 40, dy)
        dg.addColorStop(0, 'rgba(196, 226, 252, 0)')
        dg.addColorStop(1, `rgba(226, 242, 255, ${(life * 0.52).toFixed(3)})`)
        ctx.strokeStyle = dg
        ctx.lineWidth = 1.0
        ctx.beginPath()
        ctx.moveTo(dx, dy - dr.len)
        ctx.lineTo(dx + dr.drift * 40, dy)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Living traveling horizon ECG pulse wave along the Aegean horizon seam (h * 0.765)
    if (detailAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.opacity * detailAlpha * (0.28 + 0.52 * outroCalm)
      const ecgY = h * 0.765
      const ecgLeft = w * 0.14
      const ecgRight = w * 0.86
      const ecgSpan = ecgRight - ecgLeft
      const sweepU = ((this.elapsed * (0.28 + climax * 0.16)) % 1.24) - 0.12
      const ecgGrad = ctx.createLinearGradient(ecgLeft, ecgY, ecgRight, ecgY)
      ecgGrad.addColorStop(0, `rgba(${rgbStr}, 0)`)
      ecgGrad.addColorStop(0.22, `rgba(${rgbStr}, ${(0.18 + cardiac * 0.16).toFixed(3)})`)
      ecgGrad.addColorStop(0.50, `rgba(232, 244, 255, ${(0.36 + cardiac * 0.34).toFixed(3)})`)
      ecgGrad.addColorStop(0.78, `rgba(${rgbStr}, ${(0.18 + cardiac * 0.16).toFixed(3)})`)
      ecgGrad.addColorStop(1, `rgba(${rgbStr}, 0)`)

      ctx.strokeStyle = ecgGrad
      ctx.lineWidth = 1.15
      ctx.shadowColor = `rgba(${rgbStr}, 0.65)`
      ctx.shadowBlur = 7
      ctx.beginPath()
      const samples = 140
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
        const amp = (10 + cardiac * 22 + climax * 14) * (0.35 + cardiac * 0.65) * (0.25 + 0.75 * outroCalm)
        const y = ecgY - (qrsC * 0.82 + qrsS * 0.46) * amp
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }

    // =========================================================================
    // 3. PHOTOGRAPHIC TAPERED DENDRITIC FORKED LIGHTNING (Sole bolt renderer — ZERO duplicates!)
    //    Cracks cleanly out of the GLSL thunderclouds with natural tapered forks!
    // =========================================================================
    if (bolts.length > 0) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < bolts.length; i++) {
        const { b, cyc, hSeed, trig } = bolts[i]
        const startX =
          b === 0 ? w * (0.12 + hSeed * 0.18) :
          b === 1 ? w * (0.70 + hSeed * 0.18) :
                    w * (0.28 + hSeed * 0.44)
        const dirSign = b === 1 ? -1 : 1
        const endX = startX + dirSign * w * (0.04 + hSeed * 0.04)
        const endY = h * (0.60 + hSeed * 0.13)

        // Soft upper thundercloud ignition pocket right at the bolt's crown
        const crown = ctx.createRadialGradient(startX, h * 0.04, 2, startX, h * 0.08, w * 0.18)
        crown.addColorStop(0, `rgba(220, 240, 255, ${(trig * 0.40).toFixed(3)})`)
        crown.addColorStop(0.45, `rgba(104, 168, 232, ${(trig * 0.16).toFixed(3)})`)
        crown.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = crown
        ctx.fillRect(startX - w * 0.20, 0, w * 0.40, h * 0.30)

        // Primary tapered lightning trunk
        const mainPts = this._drawDendriticBranch(
          ctx,
          startX,
          h * 0.01,
          endX,
          endY,
          15,
          w * 0.036,
          1.45 + trig * 0.95,
          trig,
          cyc * 1.37 + b * 7.1
        )
        // Secondary dendritic forks branching naturally off trunk joints
        const j1 = mainPts[4]
        const j2 = mainPts[8]
        const j3 = mainPts[11]
        this._drawDendriticBranch(
          ctx,
          j1[0],
          j1[1],
          j1[0] - dirSign * w * 0.085,
          j1[1] + h * 0.22,
          7,
          w * 0.018,
          0.95 + trig * 0.45,
          trig * 0.78,
          cyc * 2.13 + b * 11.7
        )
        this._drawDendriticBranch(
          ctx,
          j2[0],
          j2[1],
          j2[0] + dirSign * w * 0.072,
          j2[1] + h * 0.18,
          6,
          w * 0.015,
          0.80 + trig * 0.35,
          trig * 0.65,
          cyc * 3.19 + b * 19.3
        )
        if (trig > 0.35) {
          this._drawDendriticBranch(
            ctx,
            j3[0],
            j3[1],
            j3[0] - dirSign * w * 0.045,
            j3[1] + h * 0.11,
            4,
            w * 0.010,
            0.55,
            trig * 0.52,
            cyc * 4.71 + b * 5.9
          )
        }
      }
      ctx.restore()
    }

    // =========================================================================
    // 4. SEQUENCING THOM YORKE -> VOLUMETRIC PURE-LIGHT METAMORPHOSIS!
    //    • ZERO spider-leg arcs, ZERO X-crosshatch clash, ZERO blown-out white face!
    //    • Unified downwind luminous mist plumes & fine glowing embers sweep off
    //      Thom's sculpted light body in the exact storm-wind direction so he
    //      literally merges with the raging sky!
    // =========================================================================
    if (figAlpha > 0.01) {
      // Compact moody atmospheric backlight hugging Thom (enhances dark storm chiaroscuro!)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const auraR = drawH * (0.42 + pureLightMix * 0.28 + cardiac * 0.06 + stormFlash * 0.06)
      const aura = ctx.createRadialGradient(cx, cy - drawH * 0.06, drawH * 0.04, cx, cy - drawH * 0.06, auraR)
      aura.addColorStop(0, `rgba(164, 212, 252, ${(figAlpha * (0.05 + choir * 0.07 + pureLightMix * 0.09 + cardiac * 0.04 + stormFlash * 0.05)).toFixed(3)})`)
      aura.addColorStop(0.38, `rgba(${rgbStr}, ${(figAlpha * (0.05 + pureLightMix * 0.09 + cardiac * 0.04)).toFixed(3)})`)
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(cx, cy - drawH * 0.06, auraR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // 72 Unified Downwind Luminous Storm-Embers drifting gently off Thom's silhouette into the dark storm clouds!
      // Flows smoothly DOWN-LEFT with the prevailing storm wind (same aerodynamic flow as rain & clouds!)
      ctx.save()
      ctx.globalAlpha = this.opacity * figAlpha * (0.45 + pureLightMix * 0.55)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (let i = 0; i < this.windEmbers.length; i++) {
        const em = this.windEmbers[i]
        const p = (this.elapsed * (em.speed * (0.70 + climax * 1.25)) + em.phase) % 1
        const life = Math.sin(p * Math.PI)
        // Act I/II: soft slow vertical atmospheric drift | Act III: swept smoothly downwind-left into the storm!
        const windDx = -p * p * (14 + climax * 155) * em.windMult
        const windDy = p * h * lerp(-0.14, 0.06 + em.driftY * 0.14, climax) + Math.sin(this.elapsed * em.curlFreq + i * 2.1) * (5 + climax * 12)
        const sx = cx + em.originX * drawW * (0.64 + pureLightMix * 0.24) + windDx
        const sy = cy + em.originY * drawH + windDy
        const ea = life * (0.22 + cardiac * 0.20 + pureLightMix * 0.34 + stormFlash * 0.22)
        // Soft pinpoint glow + ultra-short trailing whisper aligned strictly to wind vector
        const vx = -(1.5 + climax * 9.5) * em.windMult
        const vy = lerp(-4.5, 2.2 + em.driftY * 2.5, climax)
        const vMag = Math.hypot(vx, vy) || 1
        const tLen = em.tailLen * (0.45 + climax * 0.85) * life
        const fg = ctx.createLinearGradient(sx, sy, sx - (vx / vMag) * tLen, sy - (vy / vMag) * tLen)
        fg.addColorStop(0, `rgba(240, 248, 255, ${Math.min(0.88, ea).toFixed(3)})`)
        fg.addColorStop(0.45, `rgba(${rgbStr}, ${(ea * 0.50).toFixed(3)})`)
        fg.addColorStop(1, 'rgba(130, 198, 255, 0)')
        ctx.strokeStyle = fg
        ctx.lineWidth = em.size
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(sx - (vx / vMag) * tLen, sy - (vy / vMag) * tLen)
        ctx.stroke()
      }
      ctx.restore()

      const iceContour = this._getTintedSprite(this.thomContourImg, [142, 210, 255], this.tintCanvasA, this.tintCtxA)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(thomTilt)

      // 4A. WIND-SHEARED PURE-LIGHT MIST DISPERSION (Act II/III — Thom's light literally weaves into the storm clouds!)
      if (this.thomPureLightImg.complete && this.thomPureLightImg.naturalWidth && pureLightMix > 0.14) {
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        const trailCount = climax > 0.15 ? 4 : 2
        for (let tr = 1; tr <= trailCount; tr++) {
          const frac = tr / trailCount
          // Sweeps gently downwind-left in sync with storm gusts
          const windShiftX = -frac * (12 + choir * 14 + climax * 54) * (0.78 + 0.22 * Math.sin(this.elapsed * 1.25 - tr))
          const windShiftY = frac * (climax * 10 - choir * 4)
          const sc = 1.0 + frac * (0.04 + climax * 0.11)
          const tw = drawW * sc
          const th = drawH * sc
          const trA = this.opacity * figAlpha * pureLightMix * (1.0 - frac * 0.72) * (0.12 + climax * 0.14 + stormFlash * 0.06)
          ctx.globalAlpha = trA
          ctx.drawImage(this.thomPureLightImg, -tw * 0.5 + windShiftX, -th * 0.5 + windShiftY, tw, th)
        }
        ctx.restore()
      }

      // 4B. 35mm Silver-Gelatin Photographic Thom Yorke (intimate & crisp in Act I -> fades gracefully into pure light in Act III!)
      if (this.thomFigureImg.complete && this.thomFigureImg.naturalWidth) {
        const solidWeight = Math.max(0.05, 1.0 - pureLightMix * 0.94)
        ctx.save()
        ctx.globalCompositeOperation = pureLightMix > 0.62 ? 'screen' : 'source-over'
        ctx.globalAlpha = this.opacity * figAlpha * solidWeight * 0.92
        ctx.shadowColor = `rgba(${rgbStr}, 0.30)`
        ctx.shadowBlur = 10 + cardiac * 6
        ctx.drawImage(this.thomFigureImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        ctx.restore()
      }

      // 4C. SCULPTED PURE INCANDESCENT LIGHT BODY (Primary Act II/III radiant form — crisp facial relief, ZERO white blowout!)
      if (this.thomPureLightImg.complete && this.thomPureLightImg.naturalWidth && pureLightMix > 0.04) {
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = this.opacity * figAlpha * Math.min(0.84, pureLightMix * (0.64 + choir * 0.12 + cardiac * 0.14 + stormFlash * 0.10))
        ctx.shadowColor = `rgba(128, 198, 255, ${(0.42 + climax * 0.28).toFixed(2)})`
        ctx.shadowBlur = 10 + pureLightMix * 12 + stormFlash * 6
        ctx.drawImage(this.thomPureLightImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        ctx.restore()
      }

      // 4D. Ultra-Refined Hairline Guitar & Vocal Filaments (subtle precision accents — preserves face & mouth clarity!)
      if (this.thomContourImg.complete && this.thomContourImg.naturalWidth) {
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = this.opacity * figAlpha * (0.18 + choir * 0.16 + climax * 0.22 + cardiac * 0.12 + stormFlash * 0.14)
        ctx.shadowColor = `rgba(142, 208, 255, 0.72)`
        ctx.shadowBlur = 4 + cardiac * 4
        ctx.drawImage(this.thomContourImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)

        // Sequencing vertical light-wave rising smoothly up his guitar frets & singing throat
        const scanY = (1.0 - ((this.elapsed * (0.34 + choir * 0.22 + climax * 0.36)) % 1.0)) * drawH - drawH * 0.5
        const bandH = drawH * (0.16 + pureLightMix * 0.18)
        ctx.save()
        ctx.beginPath()
        ctx.rect(-drawW * 0.55, scanY - bandH * 0.5, drawW * 1.1, bandH)
        ctx.clip()
        ctx.globalAlpha = this.opacity * figAlpha * (0.36 + cardiac * 0.24 + stormFlash * 0.16)
        if (iceContour) ctx.drawImage(iceContour, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
        ctx.restore()
        ctx.restore()
      }

      ctx.restore() // end Thom transform
    }

    // =========================================================================
    // 5. FOREGROUND DRIFTING STORM-MIST BANKS (Curls gently IN FRONT of Thom's
    //    lower torso & horizon so he sits organically INSIDE the 3D storm depth!)
    // =========================================================================
    const mistStrength = Math.min(1, 0.18 + choir * 0.45 + climax * 0.70) * (0.35 + 0.65 * outroCalm)
    if (mistStrength > 0.04) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, h * 0.50, w, h * 0.34)
      ctx.clip()
      for (let i = 0; i < this.mistBanks.length; i++) {
        const mb = this.mistBanks[i]
        const mx = (((mb.x - this.elapsed * mb.speed * (0.6 + climax * 1.7)) % 1.4) + 1.4) % 1.4 - 0.2
        const cxM = mx * w
        const cyM = mb.y * h
        const rx = mb.rx * w
        const ry = mb.ry * h
        ctx.save()
        ctx.translate(cxM, cyM)
        ctx.scale(1, ry / Math.max(1, rx))
        const mg = ctx.createRadialGradient(0, 0, rx * 0.06, 0, 0, rx)
        if (mb.dark) {
          mg.addColorStop(0, `rgba(5, 10, 22, ${(mistStrength * 0.48).toFixed(3)})`)
          mg.addColorStop(0.55, `rgba(11, 22, 40, ${(mistStrength * 0.24).toFixed(3)})`)
          mg.addColorStop(1, 'rgba(5, 10, 22, 0)')
        } else {
          const sprayA = mistStrength * (0.14 + stormFlash * 0.20)
          mg.addColorStop(0, `rgba(154, 198, 236, ${sprayA.toFixed(3)})`)
          mg.addColorStop(0.55, `rgba(88, 134, 184, ${(sprayA * 0.40).toFixed(3)})`)
          mg.addColorStop(1, 'rgba(88, 134, 184, 0)')
        }
        ctx.fillStyle = mg
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()
    }

    // =========================================================================
    // 6. HIGH-DEFINITION 3-LAYER GUSTING WIND-WHIPPED STORM RAIN SQUALLS!
    // =========================================================================
    const galeRain = Math.min(1, choir * 0.36 + climax * 1.0) * (0.25 + 0.75 * outroCalm)
    if (galeRain > 0.03) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, w, h * 0.82)
      ctx.clip()
      ctx.lineCap = 'round'
      const windGust = 0.5 + 0.5 * Math.sin(this.elapsed * 0.95)
      for (let i = 0; i < this.stormRain.length; i++) {
        const sr = this.stormRain[i]
        const layerVis = sr.layer === 2 ? climax : sr.layer === 1 ? Math.min(1, choir * 0.62 + climax) : galeRain
        if (layerVis < 0.04) continue
        const p = (this.elapsed * sr.speed * (0.72 + climax * 0.72) + sr.phase) % 1
        const windSlope = -(0.24 + climax * (0.24 + windGust * 0.08))
        const dx = sr.len * windSlope
        const rx = ((sr.x + p * windSlope * 0.82 + 4) % 1) * w
        const ry = -sr.len + p * (h * 0.86 + sr.len)
        const squallBand = 0.55 + 0.45 * Math.sin((rx / Math.max(1, w)) * 5.5 + this.elapsed * 1.45 + sr.squallSeed * 0.35)
        const rAlpha = this.opacity * layerVis * sr.alpha * squallBand * (0.76 + stormFlash * 1.35 + cardiac * 0.24)
        const rg = ctx.createLinearGradient(rx, ry, rx + dx, ry + sr.len)
        rg.addColorStop(0, 'rgba(176, 214, 248, 0)')
        rg.addColorStop(1, `rgba(222, 242, 255, ${Math.min(0.88, rAlpha).toFixed(3)})`)
        ctx.strokeStyle = rg
        ctx.lineWidth = sr.width
        ctx.beginPath()
        ctx.moveTo(rx, ry)
        ctx.lineTo(rx + dx, ry + sr.len)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Subtle cinema lightning sheet-flash across the dark glass on thunderbolts
    if (stormFlash > 0.05) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = `rgba(174, 214, 255, ${(stormFlash * 0.08).toFixed(3)})`
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }

    ctx.restore()
    return true
  }
}
