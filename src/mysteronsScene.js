import djHandSrc from './assets/mysterons-dj-hand.webp'

// ============================================================================
// MysteronsScene — Editorial Anaglyph Noir Glitch Mini-Scene
//   For Portishead — "Mysterons" (Roseland NYC Live, YouTube rRZdai5UPjE, 5:40)
//   Mounted natively in WebGL at z = -3.36 strictly BEHIND window mullions &
//   matte-black curtains — ZERO sci-fi HUD, ZERO radar rings, ZERO clutter.
//
//   Aesthetic & Craft (strictly scoped to Mysterons only):
//   • High-fashion smoky silver-slate noir cinema with electric crimson-red
//     (#ff2238) & cold acid-cyan (#24f2ea) anaglyph chromatic dispersion
//   • Exact Roseland NYC Live synced lyrics strictly locked to YouTube songSec
//   • Sweeping hairline curved optical light-arcs with racing beat-pulse nodes
//     and vertical pixel-comb fracture teeth
//   • Floating dark-glass noir refraction shards edged with glitching cyan/red
//     neon contours, cascading vertical pixel-sort light filaments, whisper-thin
//     35mm optical film-soundtrack wave along the horizon & chromatic micro-glints
// ============================================================================

// Exact verified studio "Dummy" (1994, 5:06 / YouTube l77slEARpLQ) synced LRC timestamps
//   0:00–0:25.3: Eerie theremin & 81 BPM Bristol breakbeat intro
//   0:25.3–1:53.3: Verse 1 & Chorus 1 ("Did you really want?" x4)
//   1:53.3–2:22.2: Instrumental turntable scratch & theremin bridge
//   2:22.2–3:17.1: Verse 2 & Chorus 2 ("Did you really want?" x4)
//   3:17.1–5:09: Extended haunted instrumental & theremin outro
const MYSTERONS_LYRICS_TIMELINE = [
  { start: 0.0,    end: 25.31,  text: 'MYSTERONS',                     mood: 'intro' },
  { start: 25.31,  end: 31.04,  text: "INSIDE YOU'RE PRETENDING",      mood: 'pretend' },
  { start: 31.04,  end: 38.06,  text: 'CRIMES HAVE BEEN SWEPT ASIDE',  mood: 'sweep' },
  { start: 38.06,  end: 42.03,  text: 'SOMEWHERE',                     mood: 'pretend' },
  { start: 42.03,  end: 47.33,  text: 'WHERE THEY CAN FORGET',         mood: 'phantom' },
  { start: 47.33,  end: 59.06,  text: '',                              mood: 'groove' },
  { start: 59.06,  end: 67.65,  text: 'DIVINE UPPER REACHES',          mood: 'sweep' },
  { start: 67.65,  end: 73.30,  text: 'STILL HOLDING ON',              mood: 'pretend' },
  { start: 73.30,  end: 78.34,  text: 'THIS OCEAN',                    mood: 'ocean' },
  { start: 78.34,  end: 84.53,  text: 'WILL NOT BE GRASPED',           mood: 'ocean' },
  { start: 84.53,  end: 92.60,  text: 'ALL FOR NOTHING',               mood: 'corrode' },
  { start: 92.60,  end: 98.53,  text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 98.53,  end: 104.42, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 104.42, end: 110.30, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 110.30, end: 114.20, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 114.20, end: 142.26, text: '',                              mood: 'bridge' },
  { start: 142.26, end: 148.24, text: 'REFUSE TO SURRENDER',           mood: 'corrode' },
  { start: 148.24, end: 155.23, text: 'STRUNG OUT UNTIL RIPPED APART', mood: 'rip' },
  { start: 155.23, end: 160.31, text: 'WHO DARES',                     mood: 'pretend' },
  { start: 160.31, end: 166.32, text: 'WHO DARES TO CONDEMN?',         mood: 'corrode' },
  { start: 166.32, end: 174.62, text: 'ALL FOR NOTHING',               mood: 'corrode' },
  { start: 174.62, end: 180.43, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 180.43, end: 186.32, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 186.32, end: 192.18, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 192.18, end: 197.50, text: 'DID YOU REALLY WANT?',          mood: 'peak' },
  { start: 197.50, end: 320.0,  text: 'MYSTERONS',                     mood: 'outro' },
]

function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function evalQuad(p0, p1, p2, u) {
  const inv = 1 - u
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  }
}

export class MysteronsScene {
  constructor(canvas = null) {
    this.canvas = canvas || document.createElement('canvas')
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null
    this.active = false
    this.opacity = 0
    this.elapsed = 0
    this._lastSongSec = 0
    this._lastMs = performance.now()

    this.curIdx = 0
    this.curText = MYSTERONS_LYRICS_TIMELINE[0].text
    this.prevText = ''
    this.textBlend = 1
    this.lineGlitch = 0
    this.glitchBurst = 0
    this.glitchSeed = 1
    this._prevSnareSlot = -1
    this.sunScratchAngle = 0
    this.sunScratchEnergy = 0

    // Offscreen scratch buffer for clean anaglyph + vertical pixel-comb lyric rendering
    this.textBuf = document.createElement('canvas')
    this.textCtx = this.textBuf.getContext('2d')

    // Real 35mm editorial noir DJ hand + pre-tinted cyan/crimson anaglyph contour buffers!
    this.djHandImg = new Image()
    this.djHandImg.src = djHandSrc
    this.handCyanBuf = null
    this.handRedBuf = null
    this.djHandImg.onload = () => {
      const iw = this.djHandImg.naturalWidth
      const ih = this.djHandImg.naturalHeight
      if (!iw || !ih) return
      const makeTint = (color) => {
        const c = document.createElement('canvas')
        c.width = iw
        c.height = ih
        const g = c.getContext('2d')
        g.drawImage(this.djHandImg, 0, 0)
        g.globalCompositeOperation = 'source-in'
        g.fillStyle = color
        g.fillRect(0, 0, iw, ih)
        return c
      }
      this.handCyanBuf = makeTint('#24f2ea')
      this.handRedBuf = makeTint('#ff2238')
    }

    // 6 floating dark-glass noir refraction prism panes edged with glitching cyan/red neon contours!
    this.prisms = [
      { u: 0.13, v: 0.30, w: 0.052, h: 0.24, speed: 0.38, phase: 0.4 },
      { u: 0.25, v: 0.56, w: 0.036, h: 0.19, speed: 0.44, phase: 2.1 },
      { u: 0.08, v: 0.64, w: 0.028, h: 0.15, speed: 0.52, phase: 4.3 },
      { u: 0.87, v: 0.32, w: 0.052, h: 0.24, speed: 0.36, phase: 1.5 },
      { u: 0.75, v: 0.54, w: 0.038, h: 0.20, speed: 0.48, phase: 3.7 },
      { u: 0.92, v: 0.65, w: 0.028, h: 0.16, speed: 0.42, phase: 5.2 },
    ]

    // Suspended vertical dark-charcoal & silver-slate pixel-sort drop blocks
    this.blocks = Array.from({ length: 26 }, (_, i) => {
      const side = i % 2 === 0 ? 0 : 1
      const lane = hash1(i * 17.3 + 4.1)
      const u = side === 0 ? 0.03 + lane * 0.29 : 0.68 + lane * 0.29
      return {
        u,
        v: 0.14 + hash1(i * 31.7) * 0.72,
        w: 3 + hash1(i * 11.9) * 10,
        h: 14 + hash1(i * 43.3) * 46,
        phase: hash1(i * 7.3),
        dark: hash1(i * 53.7) > 0.32,
        tint: i % 5,
      }
    })

    // Fine vertical pixel-sort light filaments cascading slowly through the smoky noir mist
    this.threads = Array.from({ length: 42 }, (_, i) => ({
      u: 0.02 + hash1(i * 19.7 + 1.3) * 0.96,
      len: 0.18 + hash1(i * 41.9) * 0.38,
      speed: 0.055 + hash1(i * 13.3) * 0.085,
      phase: hash1(i * 61.7),
      kind: i % 4, // 0,1: smoky silver-slate, 2: acid-cyan filament, 3: electric crimson filament
    }))

    // Delicate chromatic specular dust glints (pinpoint red/cyan/silver micro-sparks)
    this.glints = Array.from({ length: 30 }, (_, i) => ({
      u: 0.06 + hash1(i * 37.1) * 0.88,
      v: 0.10 + hash1(i * 59.3) * 0.76,
      phase: hash1(i * 11.3) * Math.PI * 2,
      speed: 1.5 + hash1(i * 23.9) * 2.4,
      size: 1.1 + hash1(i * 47.7) * 1.7,
      kind: i % 3,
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

  _getCueIndex(songSec) {
    for (let i = 0; i < MYSTERONS_LYRICS_TIMELINE.length; i++) {
      const item = MYSTERONS_LYRICS_TIMELINE[i]
      if (songSec >= item.start && songSec < item.end) return i
    }
    return MYSTERONS_LYRICS_TIMELINE.length - 1
  }

  render({ isActive, songSec, beatEnergy }) {
    if (!this.ctx || !this.width || !this.height) return false
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastMs) / 1000))
    this._lastMs = now

    const targetOp = isActive ? 1 : 0
    this.opacity += (targetOp - this.opacity) * Math.min(1, dt * (isActive ? 2.8 : 7.5))
    if (this.opacity < 0.015 && !isActive) {
      if (this.active) {
        this.active = false
        this.opacity = 0
        this._lastSongSec = 0
        this.curIdx = 0
        this.curText = MYSTERONS_LYRICS_TIMELINE[0].text
        this.prevText = ''
        this.textBlend = 1
        this.glitchBurst = 0
        this.lineGlitch = 0
        this._prevSnareSlot = -1
        this.ctx.clearRect(0, 0, this.width, this.height)
      }
      return false
    }

    if (!this.active && isActive) {
      this.curIdx = 0
      this.curText = MYSTERONS_LYRICS_TIMELINE[0].text
      this.prevText = ''
      this.textBlend = 0
      this.lineGlitch = 1.0
      this.glitchBurst = 0.72
      this.glitchSeed += 7.3
      this._prevSnareSlot = -1
    } else if (isActive && songSec < 0.45 && this._lastSongSec > 2.5) {
      this.curIdx = 0
      this.curText = MYSTERONS_LYRICS_TIMELINE[0].text
      this.prevText = ''
      this.textBlend = 0
      this.lineGlitch = 1.0
      this.glitchBurst = 0.72
      this.glitchSeed += 11.1
      this._prevSnareSlot = -1
    }
    this._lastSongSec = songSec
    this.active = true
    this.elapsed += dt

    // STRICTLY LOCKED TO REAL YOUTUBE songSec (never races ahead while YouTube buffers!)
    const tSong = Math.max(0, songSec)
    const nextIdx = this._getCueIndex(tSong)
    if (nextIdx !== this.curIdx) {
      this.prevText = this.curText
      this.curIdx = nextIdx
      this.curText = MYSTERONS_LYRICS_TIMELINE[nextIdx].text
      this.textBlend = 0
      this.lineGlitch = 1.0
      this.glitchBurst = Math.max(this.glitchBurst, 0.88)
      this.glitchSeed += 13.7
    }
    if (this.textBlend < 1) {
      this.textBlend = Math.min(1, this.textBlend + dt * 2.2)
    }

    const cue = MYSTERONS_LYRICS_TIMELINE[this.curIdx]
    const isPeak = cue.mood === 'peak'
    const isRip = cue.mood === 'rip'
    const isOcean = cue.mood === 'ocean'
    const isCorrode = cue.mood === 'corrode' || isRip
    const isPhantom = cue.mood === 'phantom' || cue.mood === 'outro'
    const isPretend = cue.mood === 'pretend'

    // =========================================================================
    // 82 BPM ROSELAND NYC LIVE TRIP-HOP KICK & DUSTY SNARE GROOVE ENGINE
    //   Uses real YouTube playback clock once playing, gentle ambient pulse while buffering
    // =========================================================================
    const grooveClock = tSong > 0.05 ? tSong : this.elapsed
    const beatPos = (grooveClock * 81.0) / 60.0
    const halfBar = (beatPos * 0.5) % 1
    const kickEnv = Math.exp(-halfBar * 5.6)
    const snarePhase = (beatPos * 0.5 + 0.5) % 1
    const snareEnv = Math.exp(-snarePhase * 7.6)
    const pulse = Math.min(1.0, Math.max(beatEnergy, kickEnv * 0.76 + snareEnv * 0.44))

    const snareSlot = Math.floor(beatPos * 0.5 + 0.5)
    if (snareSlot !== this._prevSnareSlot) {
      this._prevSnareSlot = snareSlot
      const boost = isPeak || isRip ? 0.98 : isCorrode ? 0.88 : 0.68
      this.glitchBurst = Math.max(this.glitchBurst, Math.min(1.0, boost * (0.68 + beatEnergy * 0.45)))
      this.glitchSeed = snareSlot * 19.3 + 5.1
    }

    // Exact 81 BPM vinyl-scratch clock driving BOTH the spinning noir sun AND the DJ silhouette hand!
    const scratchBarFrac = (beatPos * 0.25) % 1.0
    const isScratchPeak = cue.mood === 'bridge' || isPeak
    let handEngage = 0
    let handRub = 0
    if (scratchBarFrac > 0.52 && scratchBarFrac < 0.97) {
      const sp = (scratchBarFrac - 0.52) / 0.45 // 0..1 scratch phrase
      handEngage = Math.sin(sp * Math.PI)
      const rubs = isScratchPeak ? 3.5 : 2.0
      const saw = Math.sin(sp * Math.PI * 2.0 * rubs)
      handRub = Math.sign(saw) * Math.pow(Math.abs(saw), 0.65) * handEngage
    }
    this.sunScratchAngle = grooveClock * 0.85 + handRub * (isScratchPeak ? 0.72 : 0.48)
    this.sunScratchEnergy = handEngage

    this.glitchBurst = Math.max(0, this.glitchBurst - dt * 4.0)
    this.lineGlitch = Math.max(0, this.lineGlitch - dt * 2.2)

    const ctx = this.ctx
    const w = this.width
    const h = this.height
    const isPortrait = w / h < 0.85
    const t = this.elapsed

    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.globalAlpha = this.opacity

    // =========================================================================
    // 1. CASCADING VERTICAL PIXEL-SORT FILAMENTS & SUSPENDED GLITCH BLOCKS
    //    Silky falling light-threads (accelerating softly on chorus/swells) +
    //    crisp suspended dark/silver glitch fragments flanking Beth Gibbons
    // =========================================================================
    ctx.save()
    const threadN = isPortrait ? 24 : this.threads.length
    const fallMult = isPeak ? 1.55 : isOcean ? 1.30 : 1.0
    for (let i = 0; i < threadN; i++) {
      const th = this.threads[i]
      const centerDist = Math.abs(th.u - 0.5)
      const faceMask = centerDist < 0.14 ? 0.30 : 1.0
      const shift = Math.sin(t * 0.36 + th.phase * 6.28) * 3.5
      const x = th.u * w + shift
      const prog = (th.phase + t * th.speed * fallMult) % 1.0
      const y = (prog * 1.25 - 0.25) * h
      const len = th.len * h * (0.85 + kickEnv * 0.28)
      const a = (0.06 + pulse * 0.08 + (isPeak ? 0.04 : 0)) * faceMask

      const grad = ctx.createLinearGradient(x, y, x, y + len)
      if (th.kind === 2) {
        grad.addColorStop(0, 'rgba(36, 242, 234, 0)')
        grad.addColorStop(0.55, `rgba(36, 242, 234, ${(a * 1.25).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(36, 242, 234, 0)')
      } else if (th.kind === 3) {
        grad.addColorStop(0, 'rgba(255, 34, 56, 0)')
        grad.addColorStop(0.55, `rgba(255, 34, 56, ${(a * 1.18).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(255, 34, 56, 0)')
      } else {
        grad.addColorStop(0, 'rgba(218, 230, 236, 0)')
        grad.addColorStop(0.55, `rgba(218, 230, 236, ${(a * 1.0).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(218, 230, 236, 0)')
      }
      ctx.fillStyle = grad
      ctx.fillRect(x, y, 1.05, len)

      // Delicate glowing droplet tip on select descending filaments
      if (th.kind >= 2 && faceMask > 0.5 && prog > 0.12 && prog < 0.88) {
        ctx.fillStyle = th.kind === 2
          ? `rgba(148, 250, 246, ${(a * 2.1).toFixed(3)})`
          : `rgba(255, 110, 126, ${(a * 2.0).toFixed(3)})`
        ctx.fillRect(x - 0.4, y + len * 0.72, 1.8, 3.2)
      }
    }

    // Suspended vertical dark-charcoal & smoky-silver pixel-sort drop blocks
    const blockN = isPortrait ? 14 : this.blocks.length
    for (let i = 0; i < blockN; i++) {
      const b = this.blocks[i]
      const drift = Math.sin(t * 0.52 + b.phase * 6.28) * 12
      const snapY = this.glitchBurst > 0.24
        ? (hash1(this.glitchSeed + i * 11.7) - 0.5) * 20 * this.glitchBurst
        : 0
      const bx = b.u * w
      const by = b.v * h + drift + snapY
      const bw = isPortrait ? b.w * 0.72 : b.w
      const bh = (isPortrait ? b.h * 0.75 : b.h) * (0.85 + kickEnv * 0.30)

      if (b.dark) {
        ctx.fillStyle = `rgba(6, 9, 14, ${(0.36 + pulse * 0.18).toFixed(3)})`
        ctx.fillRect(bx, by, bw, bh)
        if (b.tint === 0) {
          ctx.fillStyle = `rgba(36, 242, 234, ${(0.34 + pulse * 0.28).toFixed(3)})`
          ctx.fillRect(bx - 1, by, 1.2, bh * 0.7)
        } else if (b.tint === 1) {
          ctx.fillStyle = `rgba(255, 34, 56, ${(0.36 + pulse * 0.30).toFixed(3)})`
          ctx.fillRect(bx + bw, by + bh * 0.22, 1.2, bh * 0.74)
        }
      } else {
        ctx.fillStyle = `rgba(202, 220, 226, ${(0.08 + pulse * 0.08).toFixed(3)})`
        ctx.fillRect(bx, by, bw, bh)
      }
    }
    ctx.restore()

    // =========================================================================
    // 2. FLOATING DARK-GLASS NOIR REFRACTION PRISMS WITH GLITCHING NEON EDGES
    //    Sleek floating translucent noir glass panes flanking left & right bays,
    //    outlined with cyan-left & crimson-right anaglyph neon lighting!
    // =========================================================================
    ctx.save()
    const prismList = isPortrait ? [this.prisms[0], this.prisms[3]] : this.prisms
    prismList.forEach((p, idx) => {
      const floatY = Math.sin(t * p.speed + p.phase) * h * 0.025
      const glitchDx = this.glitchBurst > 0.26
        ? (hash1(this.glitchSeed * 2.1 + idx * 17.3) - 0.5) * 14 * this.glitchBurst
        : 0
      const pw = p.w * w * (isPortrait ? 1.45 : 1.0)
      const ph = p.h * h * (0.94 + kickEnv * 0.08)
      const px = p.u * w - pw * 0.5 + glitchDx
      const py = p.v * h - ph * 0.5 + floatY

      // Translucent smoked-glass prism interior with soft top/bottom atmospheric dissolve
      const glassGrad = ctx.createLinearGradient(px, py, px, py + ph)
      glassGrad.addColorStop(0, 'rgba(18, 26, 34, 0)')
      glassGrad.addColorStop(0.22, 'rgba(18, 26, 34, 0.24)')
      glassGrad.addColorStop(0.50, 'rgba(196, 218, 226, 0.09)')
      glassGrad.addColorStop(0.78, 'rgba(8, 12, 18, 0.28)')
      glassGrad.addColorStop(1, 'rgba(8, 12, 18, 0)')
      ctx.fillStyle = glassGrad
      ctx.fillRect(px, py, pw, ph)

      // Delicate internal vertical pixel-comb lines inside each glass shard
      ctx.fillStyle = `rgba(220, 236, 242, ${(0.055 + pulse * 0.055).toFixed(3)})`
      for (let c = 1; c <= 4; c++) {
        ctx.fillRect(px + (pw * c) / 5, py + ph * 0.14, 0.8, ph * 0.72)
      }

      // Feathered glitching anaglyph neon edge contours (soft vertical fade at top & bottom — pure cinema optics!)
      const edgeA = 0.34 + pulse * 0.38 + this.glitchBurst * 0.24
      const cyanEdge = ctx.createLinearGradient(px, py, px, py + ph)
      cyanEdge.addColorStop(0, 'rgba(36, 242, 234, 0)')
      cyanEdge.addColorStop(0.22, `rgba(36, 242, 234, ${edgeA.toFixed(3)})`)
      cyanEdge.addColorStop(0.78, `rgba(36, 242, 234, ${(edgeA * 0.85).toFixed(3)})`)
      cyanEdge.addColorStop(1, 'rgba(36, 242, 234, 0)')
      ctx.fillStyle = cyanEdge
      ctx.fillRect(px, py, 1.35, ph)

      const redEdge = ctx.createLinearGradient(px + pw, py, px + pw, py + ph)
      redEdge.addColorStop(0, 'rgba(255, 34, 56, 0)')
      redEdge.addColorStop(0.22, `rgba(255, 34, 56, ${(edgeA * 1.04).toFixed(3)})`)
      redEdge.addColorStop(0.78, `rgba(255, 34, 56, ${(edgeA * 0.88).toFixed(3)})`)
      redEdge.addColorStop(1, 'rgba(255, 34, 56, 0)')
      ctx.fillStyle = redEdge
      ctx.fillRect(px + pw - 1.35, py, 1.35, ph)
    })
    ctx.restore()

    // =========================================================================
    // 3. SWEEPING CURVED OPTICAL LIGHT-ARCS WITH RACING BEAT-PULSE BEADS &
    //    VERTICAL PIXEL-COMB TEETH (DIRECTLY ECHOING THE REFERENCE ARTWORK!)
    // =========================================================================
    const drawOpticalArc = (p0, p1, p2, arcIdx) => {
      const split = 2.0 + kickEnv * 2.6 + this.glitchBurst * 5.8
      const alphaBase = (0.30 + pulse * 0.28 + (isPeak ? 0.16 : 0)) * (arcIdx === 0 ? 1.0 : 0.80)

      ctx.save()
      // Left cyan anaglyph filament
      ctx.strokeStyle = `rgba(36, 242, 234, ${(alphaBase * 0.76).toFixed(3)})`
      ctx.lineWidth = 1.05
      ctx.beginPath()
      ctx.moveTo(p0.x - split, p0.y - split * 0.3)
      ctx.quadraticCurveTo(p1.x - split, p1.y - split * 0.3, p2.x - split, p2.y - split * 0.3)
      ctx.stroke()

      // Right crimson-red anaglyph filament
      ctx.strokeStyle = `rgba(255, 34, 56, ${(alphaBase * 0.80).toFixed(3)})`
      ctx.lineWidth = 1.05
      ctx.beginPath()
      ctx.moveTo(p0.x + split, p0.y + split * 0.3)
      ctx.quadraticCurveTo(p1.x + split, p1.y + split * 0.3, p2.x + split, p2.y + split * 0.3)
      ctx.stroke()

      // Primary razor-sharp silver-white optical hair
      ctx.shadowColor = 'rgba(220, 242, 248, 0.58)'
      ctx.shadowBlur = 6 + kickEnv * 4
      ctx.strokeStyle = `rgba(236, 246, 248, ${(alphaBase * 0.94).toFixed(3)})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(p0.x, p0.y)
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y)
      ctx.stroke()
      ctx.shadowBlur = 0

      // Vertical pixel-comb fracture teeth combing through the curve on 82 BPM!
      const toothCount = isPortrait ? 24 : 42
      for (let k = 0; k < toothCount; k++) {
        const u = (k + 0.5) / toothCount
        const pt = evalQuad(p0, p1, p2, u)
        const rnd = hash1(k * 17.3 + arcIdx * 71.1)
        const waveMod = 0.5 + 0.5 * Math.sin(u * 14.0 - t * 1.6 + arcIdx * 2.1)
        if (rnd * waveMod > 0.20) {
          const toothLen = (10 + rnd * 32) * (0.65 + kickEnv * 0.65 + this.glitchBurst * 0.55)
          const ta = alphaBase * (0.38 + 0.58 * waveMod)
          const g = ctx.createLinearGradient(pt.x, pt.y - toothLen * 0.45, pt.x, pt.y + toothLen * 0.55)
          if (k % 3 === 0) {
            g.addColorStop(0, 'rgba(36, 242, 234, 0)')
            g.addColorStop(0.45, `rgba(36, 242, 234, ${ta.toFixed(3)})`)
            g.addColorStop(1, 'rgba(36, 242, 234, 0)')
          } else if (k % 3 === 1) {
            g.addColorStop(0, 'rgba(255, 34, 56, 0)')
            g.addColorStop(0.45, `rgba(255, 34, 56, ${ta.toFixed(3)})`)
            g.addColorStop(1, 'rgba(255, 34, 56, 0)')
          } else {
            g.addColorStop(0, 'rgba(232, 242, 246, 0)')
            g.addColorStop(0.45, `rgba(232, 242, 246, ${(ta * 0.92).toFixed(3)})`)
            g.addColorStop(1, 'rgba(232, 242, 246, 0)')
          }
          ctx.fillStyle = g
          ctx.fillRect(pt.x, pt.y - toothLen * 0.45, 1.2, toothLen)
        }
      }

      // Twin counter-gliding luminous anaglyph light beads with authentic Portishead DJ VINYL SCRATCH choreography!
      // Smoothly glide -> catch the 81 BPM snare/scratch bar -> snap back-and-forth like a turntable needle (leaving
      // luminous comet scratch trails!) -> release & glide forward again!
      const isBridgeScratch = cue.mood === 'bridge' || cue.mood === 'peak'
      for (let b = 0; b < 2; b++) {
        const dir = b === 0 ? 1 : -1
        const barFrac = (beatPos * 0.25 + arcIdx * 0.17 + b * 0.5) % 1.0
        const barIdx = Math.floor(beatPos * 0.25 + arcIdx * 0.17 + b * 0.5)

        // Glide smoothly during first 58% of the musical bar, then vinyl-scratch back-and-forth during 58%..94%!
        const glideBase = (barIdx * 0.175 + Math.min(1, barFrac / 0.58) * 0.175) * dir + arcIdx * 0.37 + b * 0.52
        let scratchOffset = 0
        let scratchEnergy = 0
        if (barFrac > 0.58 && barFrac < 0.96) {
          const sp = (barFrac - 0.58) / 0.38 // 0..1 scratch window
          const env = Math.sin(sp * Math.PI)
          // Crisp "wicka-wicka" vinyl pull-back & forward-flick reversals synced to 81 BPM subdivisions!
          const rubs = isBridgeScratch ? 3.5 : 2.0
          const saw = Math.sin(sp * Math.PI * 2.0 * rubs)
          const sharp = Math.sign(saw) * Math.pow(Math.abs(saw), 0.65)
          scratchOffset = sharp * (isBridgeScratch ? 0.095 : 0.068) * env * dir
          scratchEnergy = env * (0.65 + 0.35 * Math.abs(Math.cos(sp * Math.PI * 2.0 * rubs)))
        }

        const wrapU = (u) => {
          const m = u % 1.0
          return m < 0 ? m + 1.0 : m
        }
        const nodeU = wrapU(glideBase + scratchOffset)
        const np = evalQuad(p0, p1, p2, nodeU)
        const isCyan = (arcIdx + b) % 2 === 0

        // Luminous turntable-scratch motion-blur comet tail along the arc when scratching or snapping on beat!
        const tailSteps = scratchEnergy > 0.08 ? 7 : 3
        const tailDir = scratchEnergy > 0.08 ? -Math.sign(scratchOffset || dir) : -dir
        for (let ts = tailSteps; ts >= 1; ts--) {
          const tu = wrapU(nodeU + tailDir * ts * (0.008 + scratchEnergy * 0.011))
          const tp = evalQuad(p0, p1, p2, tu)
          const ta = (1 - ts / (tailSteps + 1)) * (0.28 + scratchEnergy * 0.42)
          const tr = (1.6 + (1 - ts / tailSteps) * 2.4) * (1 + scratchEnergy * 0.45)
          ctx.fillStyle = isCyan
            ? `rgba(36, 242, 234, ${ta.toFixed(3)})`
            : `rgba(255, 34, 56, ${ta.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(tp.x, tp.y, tr, 0, Math.PI * 2)
          ctx.fill()
        }

        const nr = (b === 0 ? 3.8 : 2.8) + kickEnv * 3.2 + scratchEnergy * 3.4
        const ng = ctx.createRadialGradient(np.x, np.y, 0, np.x, np.y, nr * 3.6)
        ng.addColorStop(0, 'rgba(252, 254, 255, 0.98)')
        ng.addColorStop(0.32, isCyan ? 'rgba(36, 242, 234, 0.68)' : 'rgba(255, 34, 56, 0.68)')
        ng.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = ng
        ctx.beginPath()
        ctx.arc(np.x, np.y, nr * 3.6, 0, Math.PI * 2)
        ctx.fill()

        // Crisp vertical anaglyph needle glint when the bead reverses direction during a scratch!
        if (scratchEnergy > 0.25) {
          const rayH = (12 + scratchEnergy * 24) * (1 + kickEnv * 0.4)
          ctx.fillStyle = isCyan
            ? `rgba(148, 252, 248, ${(scratchEnergy * 0.55).toFixed(3)})`
            : `rgba(255, 118, 134, ${(scratchEnergy * 0.55).toFixed(3)})`
          ctx.fillRect(np.x - 0.6, np.y - rayH * 0.5, 1.2, rayH)
        }
      }
      ctx.restore()
    }

    const swayA = Math.sin(t * 0.34) * h * 0.035
    const swayB = Math.cos(t * 0.28 + 1.2) * h * 0.038
    drawOpticalArc(
      { x: w * 0.01, y: h * 0.44 + swayA },
      { x: w * 0.36, y: h * 0.07 - swayA * 0.6 },
      { x: w * 0.99, y: h * 0.31 + swayB },
      0
    )
    drawOpticalArc(
      { x: w * 0.99, y: h * 0.14 - swayB },
      { x: w * 0.64, y: h * 0.52 + swayA },
      { x: w * 0.02, y: h * 0.74 - swayA * 0.5 },
      1
    )
    drawOpticalArc(
      { x: w * 0.08, y: h * 0.80 + swayB * 0.4 },
      { x: w * 0.50, y: h * 0.64 - swayA * 0.55 },
      { x: w * 0.94, y: h * 0.78 + swayA * 0.35 },
      2
    )

    // =========================================================================
    // 4. WHISPER-THIN 35MM OPTICAL FILM-SOUNDTRACK WAVE ALONG THE SEA HORIZON
    //    Delicate vertical optical audio needles dancing to theremin & 82 BPM!
    // =========================================================================
    ctx.save()
    const waveY = h * 0.79
    const barCount = isPortrait ? 58 : 112
    const spanL = w * 0.04
    const spanW = w * 0.92
    const waveGain = (isOcean ? 1.55 : isPeak ? 1.40 : 1.0) * (0.55 + kickEnv * 0.65 + pulse * 0.35)
    for (let i = 0; i < barCount; i++) {
      const u = i / (barCount - 1)
      const env = Math.sin(u * Math.PI)
      // Subtle dip right behind Beth's waist so she stays cleanly framed
      const midDip = 1.0 - 0.42 * Math.exp(-Math.pow((u - 0.5) / 0.15, 2))
      const theremin = Math.sin(u * 22.0 - t * 3.1 + Math.sin(u * 7.0 + t * 0.9)) * 0.55
        + Math.sin(u * 48.0 + t * 5.2) * 0.30
        + (hash1(i * 11.3 + Math.floor(t * 14.0)) - 0.5) * 0.38 * this.glitchBurst
      const bh = Math.abs(theremin) * (isPortrait ? 18 : 26) * waveGain * env * midDip
      if (bh < 1.2) continue
      const bx = spanL + u * spanW
      const ba = (0.20 + pulse * 0.26) * env

      ctx.fillStyle = `rgba(36, 242, 234, ${(ba * 0.72).toFixed(3)})`
      ctx.fillRect(bx - 1.4, waveY - bh * 0.55, 1.0, bh * 1.1)
      ctx.fillStyle = `rgba(255, 34, 56, ${(ba * 0.76).toFixed(3)})`
      ctx.fillRect(bx + 1.4, waveY - bh * 0.45, 1.0, bh * 0.95)
      ctx.fillStyle = `rgba(232, 242, 246, ${(ba * 0.85).toFixed(3)})`
      ctx.fillRect(bx, waveY - bh * 0.5, 1.0, bh)
    }
    ctx.restore()

    // =========================================================================
    // 5. PINPOINT CHROMATIC SPECULAR GLINTS (RED / CYAN / SILVER MICRO-SPARKS)
    // =========================================================================
    ctx.save()
    for (let i = 0; i < this.glints.length; i++) {
      const g = this.glints[i]
      const tw = 0.5 + 0.5 * Math.sin(t * g.speed + g.phase)
      const sparkle = Math.pow(tw, 2.8) * (0.48 + pulse * 0.65 + (isPeak ? 0.25 : 0))
      if (sparkle < 0.06) continue
      const gx = g.u * w
      const gy = g.v * h
      const gr = g.size * (1.0 + kickEnv * 0.58)

      const col =
        g.kind === 1
          ? `rgba(36, 242, 234, ${(sparkle * 0.90).toFixed(3)})`
          : g.kind === 2
            ? `rgba(255, 34, 56, ${(sparkle * 0.90).toFixed(3)})`
            : `rgba(244, 250, 254, ${(sparkle * 0.88).toFixed(3)})`
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(gx, gy, gr, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(gx - 0.45, gy - gr * 4.2, 0.9, gr * 8.4)
    }
    ctx.restore()

    // =========================================================================
    // 5B. PERSISTENT EDITORIAL ANAGLYPH NOIR DJ HAND SCRATCHING THE VINYL SUN!
    //     Photorealistic 35mm monochrome hand persistently poised right on the
    //     upper-right rim of the eclipsed spinning sun, riding the 81 BPM vinyl
    //     groove and scratching back-and-forth in exact 1:1 sync with the sun
    //     grooves & glowing beads, edged with cyan/crimson anaglyph neon contours!
    // =========================================================================
    if (this.djHandImg.complete && this.djHandImg.naturalWidth > 0) {
      const sunCx = w * 0.5
      const sunCy = h * (1.0 - 0.315)
      const sunR = h * 0.195

      // Fingertips rest persistently right on the upper-right vinyl rim (~-42 deg), rocking tangentially on every scratch!
      const baseAng = -Math.PI * 0.24
      const grooveRock = Math.sin(beatPos * Math.PI) * 0.018 * (1 - handEngage)
      const rimAng = baseAng + handRub * 0.22 + grooveRock
      const contactX = sunCx + Math.cos(rimAng) * (sunR * 0.96)
      const contactY = sunCy + Math.sin(rimAng) * (sunR * 0.96)

      // Radial cyan & crimson rotational vinyl-scratch spark arcs right under the scratching fingertips!
      if (handEngage > 0.12) {
        ctx.save()
        const sparkA = handEngage * (0.48 + pulse * 0.45)
        for (let sr = 0; sr < 2; sr++) {
          const rArc = sunR * (1.03 + sr * 0.062)
          const sweep = 0.24 + Math.abs(handRub) * 0.44
          ctx.strokeStyle = sr === 0
            ? `rgba(36, 242, 234, ${sparkA.toFixed(3)})`
            : `rgba(255, 34, 56, ${(sparkA * 1.05).toFixed(3)})`
          ctx.lineWidth = 1.65
          ctx.beginPath()
          ctx.arc(sunCx, sunCy, rArc, rimAng - sweep * 0.65, rimAng + sweep * 0.65)
          ctx.stroke()
        }
        ctx.restore()
      }

      const handW = Math.min(w * (isPortrait ? 0.44 : 0.22), sunR * (isPortrait ? 1.55 : 1.72))
      const handH = handW * (this.djHandImg.naturalHeight / this.djHandImg.naturalWidth)
      // Index & middle fingertips sit at exact (0.12 * handW, 0.88 * handH) in mysterons-dj-hand.webp!
      const pivX = handW * 0.12
      const pivY = handH * 0.88
      const splitPx = 2.6 + kickEnv * 2.4 + Math.abs(handRub) * 4.2
      const rot = handRub * 0.20 + grooveRock * 1.4 - kickEnv * 0.025

      ctx.save()
      ctx.translate(contactX, contactY)
      ctx.rotate(rot)

      // Directional anaglyph neon contours (cyan shifted left, crimson shifted right — matching Beth!)
      if (this.handCyanBuf && this.handRedBuf) {
        ctx.save()
        ctx.globalAlpha *= 0.72 + pulse * 0.24
        ctx.drawImage(this.handCyanBuf, -pivX - splitPx, -pivY - 0.8, handW, handH)
        ctx.drawImage(this.handRedBuf, -pivX + splitPx, -pivY + 0.8, handW, handH)
        ctx.restore()
      }

      // Primary crisp 35mm monochrome noir photographic DJ hand
      ctx.drawImage(this.djHandImg, -pivX, -pivY, handW, handH)
      ctx.restore()
    }

    // =========================================================================
    // 6. SYNCED EDITORIAL ANAGLYPH NOIR LYRICS (UPPER SKY, ZERO CLUTTER!)
    //    Strictly synced to YouTube songSec; smooth cross-fade + vertical comb
    //    glitch on 82 BPM snares & dramatic split on peak/rip lyric cues!
    // =========================================================================
    const headlineY = h * (isPortrait ? 0.155 : 0.165)
    const headlineFontPx = isPortrait
      ? Math.max(16, Math.min(24, Math.round(w * 0.064)))
      : Math.max(22, Math.min(40, Math.round(Math.min(w * 0.032, h * 0.056))))

    const renderLyricPhrase = (phrase, alphaMult, yOffset = 0) => {
      if (!phrase || alphaMult <= 0.01) return
      const bufW = w
      const bufH = Math.max(92, Math.round(headlineFontPx * 2.9))
      if (this.textBuf.width !== bufW || this.textBuf.height !== bufH) {
        this.textBuf.width = bufW
        this.textBuf.height = bufH
      }
      const tc = this.textCtx
      tc.clearRect(0, 0, bufW, bufH)

      const textGlitch = Math.max(this.lineGlitch, this.glitchBurst * (isRip || isPeak ? 0.95 : 0.78))
      const midY = bufH * 0.50

      tc.save()
      tc.globalAlpha = alphaMult
      tc.textAlign = 'center'
      tc.textBaseline = 'middle'
      tc.font = `400 ${headlineFontPx}px "Space Grotesk", sans-serif`
      if ('letterSpacing' in tc) tc.letterSpacing = isPortrait ? '0.09em' : '0.14em'

      if (isPhantom || isPretend || isPeak || isRip) {
        const ghostDist = (isPeak || isRip ? 18 : 11) + Math.sin(t * 1.5) * 5 + kickEnv * 10
        tc.fillStyle = `rgba(36, 242, 234, ${(0.14 + pulse * 0.12).toFixed(3)})`
        tc.fillText(phrase, bufW * 0.5 - ghostDist, midY)
        tc.fillStyle = `rgba(255, 34, 56, ${(0.14 + pulse * 0.12).toFixed(3)})`
        tc.fillText(phrase, bufW * 0.5 + ghostDist, midY)
      }

      const chroma = 2.0 + kickEnv * 2.6 + textGlitch * (isRip ? 12.0 : 8.5)
      tc.fillStyle = `rgba(36, 242, 234, ${(0.60 + textGlitch * 0.34).toFixed(3)})`
      tc.fillText(phrase, bufW * 0.5 - chroma, midY)

      tc.fillStyle = `rgba(255, 34, 56, ${(0.64 + textGlitch * 0.34).toFixed(3)})`
      tc.fillText(phrase, bufW * 0.5 + chroma, midY)

      tc.shadowColor = 'rgba(220, 238, 244, 0.48)'
      tc.shadowBlur = 10 + kickEnv * 6
      tc.fillStyle = 'rgba(244, 248, 250, 0.95)'
      tc.fillText(phrase, bufW * 0.5, midY)

      if (textGlitch > 0.22) {
        tc.shadowBlur = 0
        const span = Math.min(bufW * 0.74, phrase.length * headlineFontPx * 0.56)
        for (let c = 0; c < 16; c++) {
          const cx = bufW * 0.5 + (hash1(this.glitchSeed * 7.1 + c * 13.3) - 0.5) * span
          const ch = headlineFontPx * (0.9 + hash1(this.glitchSeed + c * 5.1) * 0.95)
          tc.fillStyle = c % 2 === 0
            ? `rgba(36, 242, 234, ${(0.24 * textGlitch).toFixed(3)})`
            : `rgba(255, 34, 56, ${(0.26 * textGlitch).toFixed(3)})`
          tc.fillRect(cx, midY - ch * 0.5, 1.3, ch)
        }
      }
      tc.restore()

      const destTop = Math.round(headlineY - midY + yOffset)
      if (textGlitch > 0.08) {
        const sliceCount = 9
        const sliceH = Math.ceil(bufH / sliceCount)
        for (let s = 0; s < sliceCount; s++) {
          const sy = s * sliceH
          const sh = Math.min(sliceH, bufH - sy)
          const rnd = hash1(this.glitchSeed * 3.1 + s * 19.7)
          const tear = rnd > 0.50 ? (rnd - 0.72) * (isRip ? 62 : 44) * textGlitch : (rnd - 0.5) * 3.5 * textGlitch
          ctx.drawImage(this.textBuf, 0, sy, bufW, sh, Math.round(tear), destTop + sy, bufW, sh)
        }
      } else {
        ctx.drawImage(this.textBuf, 0, destTop)
      }
    }

    const easeIn = this.textBlend * this.textBlend * (3 - 2 * this.textBlend)
    if (this.textBlend < 1 && this.prevText) {
      const easeOut = 1 - this.textBlend
      renderLyricPhrase(this.prevText, easeOut * easeOut, -easeIn * 6)
    }
    if (this.curText) {
      renderLyricPhrase(this.curText, easeIn, (1 - easeIn) * 6)
    }

    // Brief restrained anaglyph horizontal slip-hair on sharp snare peaks
    if (this.glitchBurst > 0.26) {
      ctx.save()
      for (let b = 0; b < 4; b++) {
        const s = this.glitchSeed * 13.7 + b * 29.3
        const by = hash1(s) * h * 0.84 + h * 0.08
        const bx = hash1(s + 5.1) * w * 0.55
        const bw = w * (0.14 + hash1(s + 8.7) * 0.36)
        const a = (0.14 + 0.24 * hash1(s + 11.2)) * this.glitchBurst
        ctx.fillStyle = b % 2 === 0 ? `rgba(36, 242, 234, ${a.toFixed(3)})` : `rgba(255, 34, 56, ${a.toFixed(3)})`
        ctx.fillRect(bx, by, bw, 1.3)
      }
      ctx.restore()
    }

    ctx.restore()
    return true
  }
}
