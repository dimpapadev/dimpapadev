// ============================================================================
// SOLTI ft. TAF LATHOS & ASARKOS — "ME LENE ZOI" (Με λένε Ζωή)
//   Seamless 35mm Cinematic 4-Epoch Tree of Life Mini-Scene (88 BPM):
//     • Monumental Tree of Life anchored seamlessly into a 4-layer wind-swept
//       animated Grass Sea (zero flat midday photo grass, zero cropped top edge!)
//     • Real pixel-exact bark-fissure & branch-core emissive vein map
//       (taflathos-vein-map.webp) illuminated by an animated rising 88 BPM
//       bioluminescent light wave exposing warm life-light FROM INSIDE the wood!
//     • Twig-conformed photorealistic seasonal foliage blooming directly on the
//       exact branches across 4 epochs:
//         0 — WINTER  (Bare frosted tree, silver-gold veins, snow, frosted sage grass)
//         1 — SPRING  (Blossoms & fresh emerald leaves, dawn sky, drifting petals, lush meadow)
//         2 — SUMMER  (Golden-hour Mediterranean leaves, sunbeams, molten gold veins, golden grass)
//         3 — AUTUMN  (Russet-amber leaves, storm clouds, slanted rain, falling leaves, copper meadow)
//     • Walking Taf Lathos & Shepherd Dog strolling gracefully through the swaying
//       animated Grass Sea at grounded human scale next to the monumental tree!
//     • Celestial lunar-graded vintage soccer ball spinning smoothly upper-right
//     • Cushioned, musical 88 BPM boom-bap head-nod groove (subtle & never jarring)
// ============================================================================

import treeBaseSrc from './assets/taflathos-tree-base.webp'
import veinMapSrc from './assets/taflathos-vein-map.webp'
import canopySpringSrc from './assets/taflathos-canopy-spring.webp'
import canopySummerSrc from './assets/taflathos-canopy-summer.webp'
import canopyAutumnSrc from './assets/taflathos-canopy-autumn.webp'
import grassPlateSrc from './assets/taflathos-grass-plate.webp'
import tafWalkerSrc from './assets/taf-lathos-dog.webp'

const BPM = 88
const BEAT_SEC = 60 / BPM
const EPOCH_SEC = 22.0 // 22s per epoch -> 88s seamless 4-season cycle of life
const CANVAS_W = 1280
const CANVAS_H = 704
const CANVAS_ASPECT = CANVAS_W / CANVAS_H

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function loadImg(src, onReady) {
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => onReady(img)
  img.src = src
}

export class TafLathosScene {
  constructor() {
    // Fixed internal landscape resolution (NEVER mutated after CanvasTexture creation!)
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')
    this.w = CANVAS_W
    this.h = CANVAS_H
    this.canvas.width = this.w
    this.canvas.height = this.h
    this.winAspect = CANVAS_ASPECT

    // Offscreen scratch canvas for animating the rising 88 BPM light wave inside the real bark vein map!
    this.veinCanvas = document.createElement('canvas')
    this.veinCanvas.width = this.w
    this.veinCanvas.height = this.h
    this.veinCtx = this.veinCanvas.getContext('2d')

    // Offscreen scratch canvas for epoch-graded photorealistic meadow grass layers
    this.grassCanvas = document.createElement('canvas')
    this.grassCanvas.width = 1280
    this.grassCanvas.height = 160
    this.grassCtx = this.grassCanvas.getContext('2d')

    // Offscreen scratch canvas for epoch-tinted atmospheric blending of the walking Taf Lathos & dog avatar
    this.walkerCanvas = document.createElement('canvas')
    this.walkerCanvas.width = 280
    this.walkerCanvas.height = 380
    this.walkerCtx = this.walkerCanvas.getContext('2d')

    this.active = false
    this.fade = 0
    this.seqElapsed = 0
    this.windPhase = 0
    this.lastMs = performance.now()

    // Live epoch & beat states exported to vistaMat in scene.js
    this.seasonCycle = 0
    this.veinPulse = 0
    this.rainWeight = 0

    this.imgTree = null
    this.imgVeinMap = null
    this.imgSpring = null
    this.imgSummer = null
    this.imgAutumn = null
    this.imgGrass = null
    this.imgWalker = null

    loadImg(treeBaseSrc, (im) => { this.imgTree = im })
    loadImg(veinMapSrc, (im) => { this.imgVeinMap = im })
    loadImg(canopySpringSrc, (im) => { this.imgSpring = im })
    loadImg(canopySummerSrc, (im) => { this.imgSummer = im })
    loadImg(canopyAutumnSrc, (im) => { this.imgAutumn = im })
    loadImg(grassPlateSrc, (im) => { this.imgGrass = im })
    loadImg(tafWalkerSrc, (im) => { this.imgWalker = im })

    // 64 delicate winter snow crystals
    this.snowflakes = Array.from({ length: 64 }, (_, i) => ({
      x: (i * 0.073 + (i % 7) * 0.041) % 1.0,
      y: (i * 0.059 + (i % 11) * 0.037) % 1.0,
      r: 1.0 + (i % 4) * 0.72,
      vy: 0.042 + (i % 5) * 0.014,
      vx: -0.016 - (i % 3) * 0.008,
      wob: i * 1.43,
      op: 0.28 + (i % 5) * 0.10,
    }))

    // 32 delicate Spring blossom petals & Summer golden firefly/pollen motes
    this.petals = Array.from({ length: 32 }, (_, i) => ({
      x0: 0.20 + ((i * 0.137) % 0.58),
      y0: 0.06 + ((i * 0.113) % 0.48),
      phase: (i * 0.089) % 1.0,
      speed: 0.068 + (i % 5) * 0.016,
      driftX: 0.11 + (i % 4) * 0.05,
      size: 2.6 + (i % 4) * 1.2,
      spin: (i % 2 === 0 ? 1 : -1) * (1.1 + (i % 4) * 0.5),
      tint: i % 3 === 0 ? '#f6d4dc' : i % 3 === 1 ? '#f8eee6' : '#c0dc98',
    }))

    // 36 windswept Autumn leaves detaching from the branches
    this.autumnLeaves = Array.from({ length: 36 }, (_, i) => ({
      x0: 0.16 + ((i * 0.149) % 0.62),
      y0: 0.08 + ((i * 0.107) % 0.48),
      phase: (i * 0.079) % 1.0,
      speed: 0.105 + (i % 6) * 0.020,
      windX: 0.22 + (i % 5) * 0.06,
      size: 3.6 + (i % 4) * 1.6,
      spin: (i % 2 === 0 ? 1 : -1) * (2.0 + (i % 5) * 0.65),
      col: ['#b8461c', '#cc7424', '#8e281c', '#d69434', '#7a3818'][i % 5],
    }))

    // 72 fine slanted silver poetic Autumn rain streaks
    this.raindrops = Array.from({ length: 72 }, (_, i) => ({
      x: (i * 0.067 + (i % 9) * 0.031) % 1.0,
      y: (i * 0.083 + (i % 7) * 0.043) % 1.0,
      len: 16 + (i % 5) * 7,
      speed: 0.82 + (i % 4) * 0.20,
      op: 0.16 + (i % 4) * 0.07,
    }))
  }

  reset() {
    this.seqElapsed = 0
    this.windPhase = 0
    this.seasonCycle = 0
    this.veinPulse = 0
    this.rainWeight = 0
  }

  resize(winW, winH) {
    if (!winW || !winH) return
    this.winAspect = clamp(winW / Math.max(1, winH), 0.35, 3.2)
  }

  _drawIso(ctx, cx, cy, rot, xComp, fn) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(xComp, 1)
    if (rot) ctx.rotate(rot)
    fn()
    ctx.restore()
  }

  _seasonWeight(cycle, sIdx) {
    let d = Math.abs(cycle - sIdx)
    if (d > 2.0) d = 4.0 - d
    return clamp(1.0 - smoothstep(0.16, 0.96, d), 0, 1)
  }

  render({ isActive = false, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 2.2)
      this.seqElapsed += dt
    } else {
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.windPhase = 0
        this.seasonCycle = 0
        this.veinPulse = 0
        this.rainWeight = 0
      }
    }

    this.active = this.fade > 0.004
    if (!this.active) return false

    const ctx = this.ctx
    const W = this.w
    const H = this.h
    ctx.clearRect(0, 0, W, H)

    const tStory = Math.max(songSec || 0, this.seqElapsed)
    const t = this.seqElapsed

    // =========================================================================
    // 88 BPM RHYTHMIC HEARTBEAT (Drives internal glowing bark veins & lighting
    // while keeping the 35mm cinema camera completely serene and rock-steady!)
    // =========================================================================
    const beatPos = (t / BEAT_SEC) % 1
    const halfPos = (t / (BEAT_SEC * 2)) % 1
    const kickEnv = Math.exp(-beatPos * 4.6) * 0.62 + Math.min(1, beatEnergy) * 0.44

    // Continuous 4-Epoch cycle: 0=Winter -> 1=Spring -> 2=Summer -> 3=Autumn
    const cycle = ((tStory / EPOCH_SEC) + 0.10) % 4.0
    const wWinter = this._seasonWeight(cycle, 0)
    const wSpring = this._seasonWeight(cycle, 1)
    const wSummer = this._seasonWeight(cycle, 2)
    const wAutumn = this._seasonWeight(cycle, 3)

    // Smoothly integrated grass wind phase (accelerates naturally during Autumn storm without snapping!)
    this.windPhase += dt * (1.35 + wAutumn * 1.25 + wSpring * 0.25)

    this.seasonCycle = cycle
    this.veinPulse = clamp(0.24 + kickEnv * 0.76, 0, 1)
    this.rainWeight = wAutumn

    const isPortrait = this.winAspect < 0.92
    const xComp = clamp(CANVAS_ASPECT / this.winAspect, 0.72, 3.95)
    const mobileScale = isPortrait ? clamp(0.46 + (this.winAspect - 0.35) * 0.42, 0.46, 0.76) : 1.0

    // Anchor monumental Tree of Life cleanly ABOVE the top window edge (treeY = -12) so there is
    // ZERO flat horizontal cut across the sky, while its trunk roots naturally into our rolling Grass Sea!
    const treeW = W * 1.08
    const treeH = H * 1.04
    const treeX = -W * 0.04
    const treeY = -12

    ctx.save()
    ctx.globalAlpha = this.fade

    // Prepare epoch-graded photorealistic meadow grass texture once per frame
    this._prepareGradedGrass(wWinter, wSpring, wSummer, wAutumn)

    // 1. RADIANT SPRING/SUMMER VOLUMETRIC SUNBEAMS BEHIND THE TREE (sky clouds live cleanly in GPU vistaMat!)
    this._drawEpochSunbeams(ctx, W, H, t, wSpring, wSummer, wAutumn, kickEnv)

    // 2. DISTANT PHOTOGRAPHED WIND-RIPPLING MEADOW LAYER (Layer 0 — BEHIND the Tree of Life trunk!)
    this._drawPhotoGrassLayer(ctx, W, H, 0, wWinter, wSpring, wSummer, wAutumn, kickEnv)

    // 3. MONUMENTAL TREE OF LIFE + 4-BAR SYNCOPATED BARK-FISSURE VEIN CHOREOGRAPHY + TWIG FOLIAGE!
    this._drawTreeAndFoliage(
      ctx, W, H, t, treeX, treeY, treeW, treeH,
      beatPos, kickEnv, beatEnergy, wWinter, wSpring, wSummer, wAutumn
    )

    // 4. MIDGROUND WIND-RIPPLING PHOTOGRAPHED MEADOW (Layer 1 — roots the Tree of Life organically!)
    this._drawPhotoGrassLayer(ctx, W, H, 1, wWinter, wSpring, wSummer, wAutumn, kickEnv)

    // 5. WALKING TAF LATHOS & SHEPHERD DOG STROLLING PEACEFULLY THROUGH THE SWAYING MEADOW!
    this._drawWalkingTafAndDog(ctx, W, H, t, tStory, xComp, mobileScale, isPortrait, wWinter, wSpring, wSummer, wAutumn, kickEnv)

    // 6. FOREGROUND WIND-RIPPLING PHOTOGRAPHED MEADOW (Layer 2 — laps naturally across boots & paws!)
    this._drawPhotoGrassLayer(ctx, W, H, 2, wWinter, wSpring, wSummer, wAutumn, kickEnv)

    // 7. EPOCH ATMOSPHERIC PARTICLES (Winter Snow -> Spring Petals -> Summer Golden Pollen -> Autumn Leaves & Rain!)
    this._drawEpochParticles(ctx, W, H, t, wWinter, wSpring, wSummer, wAutumn, kickEnv, xComp)

    ctx.restore()
    return true
  }

  // ===========================================================================
  // 1. SOFT VOLUMETRIC GOLDEN SUNBEAMS BEHIND THE TREE (Spring & Summer)
  // ===========================================================================
  _drawEpochSunbeams(ctx, W, H, t, wSpring, wSummer, wAutumn, kick) {
    const sunVis = clamp(wSpring * 0.50 + wSummer * 0.95 + wAutumn * 0.22, 0, 1)
    if (sunVis < 0.02) return

    const sunX = W * 0.42
    const sunY = H * (0.28 - wSummer * 0.04)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    const sg = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, W * 0.42)
    const sR = Math.round(lerp(255, 240, wAutumn))
    const sG = Math.round(lerp(214, 146, wAutumn))
    const sB = Math.round(lerp(132, 82, wAutumn))
    sg.addColorStop(0, `rgba(${sR}, ${sG}, ${sB}, ${(sunVis * (0.24 + kick * 0.12)).toFixed(3)})`)
    sg.addColorStop(0.5, `rgba(${sR}, ${Math.round(sG * 0.82)}, ${Math.round(sB * 0.68)}, ${(sunVis * 0.08).toFixed(3)})`)
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = sg
    ctx.beginPath()
    ctx.arc(sunX, sunY, W * 0.42, 0, Math.PI * 2)
    ctx.fill()

    // Subtle Terrence Malick golden-hour shafts filtering through the crown
    const rayA = sunVis * (0.040 + wSummer * 0.036 + kick * 0.024)
    for (let r = 0; r < 5; r++) {
      const ang = -0.34 + r * 0.21 + Math.sin(t * 0.20 + r * 1.4) * 0.04
      const len = H * 0.90
      const spread = 0.068 + (r % 2) * 0.03
      const rg = ctx.createLinearGradient(sunX, sunY, sunX + Math.sin(ang) * len, sunY + Math.cos(ang) * len)
      rg.addColorStop(0, `rgba(255, 232, 166, ${(rayA * 1.35).toFixed(3)})`)
      rg.addColorStop(0.62, `rgba(255, 204, 118, ${(rayA * 0.35).toFixed(3)})`)
      rg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = rg
      ctx.beginPath()
      ctx.moveTo(sunX, sunY)
      ctx.lineTo(sunX + Math.sin(ang - spread) * len, sunY + Math.cos(ang - spread) * len)
      ctx.lineTo(sunX + Math.sin(ang + spread) * len, sunY + Math.cos(ang + spread) * len)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }

  // ===========================================================================
  // 3. MONUMENTAL TREE OF LIFE + 4-BAR SYNCOPATED BARK-FISSURE VEIN CHOREOGRAPHY!
  //    Replaces monotone bottom-to-top sweeping with a living, breathing 4-bar
  //    boom-bap heartbeat:
  //      Bar 0 — Lub-DUB ascending root surge sweeping into the LEFT boughs
  //      Bar 1 — Syncopated snare pocket surge crossing into the RIGHT boughs + twig shimmer
  //      Bar 2 — Radial heart-of-the-tree bloom expanding outward from main fork
  //      Bar 3 — Deep poetic hush/exhale down to glowing embers -> explosive turnaround swell!
  // ===========================================================================
  _drawTreeAndFoliage(ctx, W, H, t, treeX, treeY, treeW, treeH, beatPos, kick, beatEnergy, wWinter, wSpring, wSummer, wAutumn) {
    if (!this.imgTree) return

    // A. Base cinema-graded Tree of Life (bare dark sculptural silhouette & hanging soccer ball!)
    ctx.save()
    ctx.drawImage(this.imgTree, treeX, treeY, treeW, treeH)

    // B. 4-BAR DYNAMIC MUSICAL BARK-FISSURE VEIN ENGINE (taflathos-vein-map.webp)
    if (this.imgVeinMap) {
      const vctx = this.veinCtx
      vctx.clearRect(0, 0, W, H)
      vctx.globalCompositeOperation = 'source-over'
      vctx.drawImage(this.imgVeinMap, treeX, treeY, treeW, treeH)

      // 4-bar phrase clock at 88 BPM (4 beats per bar = 16 beats per full phrase!)
      const totalBeats = t / BEAT_SEC
      const barIdx = Math.floor(totalBeats / 4) % 4
      const barFrac = (totalBeats % 4) / 4 // [0..1) across current bar
      // Authentic syncopated boom-bap heartbeat envelope ("lub-DUB!" on beats 1, 2.5, 4)
      const lub = Math.exp(-Math.pow((beatPos - 0.02) / 0.11, 2))
      const dub = Math.exp(-Math.pow((beatPos - 0.28) / 0.14, 2)) * 0.72
      const offHit = Math.exp(-Math.pow((beatPos - 0.62) / 0.10, 2)) * 0.58
      const liveE = Math.min(1, beatEnergy)
      const dynPulse = clamp(Math.max(lub, dub, barIdx === 1 ? offHit : 0) * (0.65 + liveE * 0.55), 0, 1.2)

      // Dynamic color-temperature shift: deep molten amber at rest -> blazing ivory-gold on peaks!
      const vR = Math.round(wWinter * 204 + wSpring * 198 + wSummer * 255 + wAutumn * 246)
      const vG = Math.round(wWinter * 224 + wSpring * 244 + wSummer * 212 + wAutumn * 162)
      const vB = Math.round(wWinter * 248 + wSpring * 166 + wSummer * 116 + wAutumn * 88)
      const hotMix = clamp(dynPulse * 0.55, 0, 0.65)
      const pR = Math.round(lerp(vR, 255, hotMix))
      const pG = Math.round(lerp(vG, 248, hotMix))
      const pB = Math.round(lerp(vB, 218, hotMix))

      vctx.globalCompositeOperation = 'source-atop'
      vctx.fillStyle = `rgba(${pR}, ${pG}, ${pB}, ${(0.34 + dynPulse * 0.34).toFixed(3)})`
      vctx.fillRect(0, 0, W, H)

      // Build dynamic spatial illumination mask (`destination-in`) based on the active bar's musical phrase!
      vctx.globalCompositeOperation = 'destination-in'
      const heartX = treeX + 0.473 * treeW
      const heartY = treeY + 0.56 * treeH
      const maskCanvasMaxR = treeW * 0.52

      // Clear mask to subtle breathing ember floor first via radial gradient centered on trunk heart
      if (barIdx === 0) {
        // BAR 0: Lub-DUB surge rising up trunk and sweeping dramatically out across the LEFT boughs!
        const sweepP = smoothstep(0.0, 0.88, barFrac)
        const fx = heartX - sweepP * treeW * 0.34
        const fy = treeY + treeH * (0.88 - sweepP * 0.62)
        const rad = treeW * (0.18 + sweepP * 0.24)
        const g = vctx.createRadialGradient(fx, fy, 8, fx, fy, rad)
        g.addColorStop(0, `rgba(255,255,255,${clamp(0.75 + dynPulse * 0.25, 0, 1).toFixed(3)})`)
        g.addColorStop(0.55, `rgba(255,255,255,${(0.32 + dynPulse * 0.28).toFixed(3)})`)
        g.addColorStop(1, 'rgba(255,255,255,0.10)')
        vctx.fillStyle = g
        vctx.fillRect(0, 0, W, H)
      } else if (barIdx === 1) {
        // BAR 1: Syncopated snare pocket surge crossing over into the RIGHT boughs toward Taf Lathos!
        const sweepP = smoothstep(0.0, 0.85, barFrac)
        const fx = heartX + sweepP * treeW * 0.32
        const fy = treeY + treeH * (0.82 - sweepP * 0.54)
        const rad = treeW * (0.18 + sweepP * 0.24)
        const g = vctx.createRadialGradient(fx, fy, 8, fx, fy, rad)
        g.addColorStop(0, `rgba(255,255,255,${clamp(0.76 + dynPulse * 0.24, 0, 1).toFixed(3)})`)
        g.addColorStop(0.55, `rgba(255,255,255,${(0.30 + dynPulse * 0.30).toFixed(3)})`)
        g.addColorStop(1, 'rgba(255,255,255,0.12)')
        vctx.fillStyle = g
        vctx.fillRect(0, 0, W, H)
      } else if (barIdx === 2) {
        // BAR 2: Expanding radial ring of golden life-light bursting outward from the heart of the fork to ALL branch tips!
        const ringR = Math.max(12, barFrac * maskCanvasMaxR * 1.15)
        const band = treeW * 0.14
        const g = vctx.createRadialGradient(heartX, heartY, Math.max(2, ringR - band), heartX, heartY, ringR + band)
        g.addColorStop(0, 'rgba(255,255,255,0.18)')
        g.addColorStop(0.5, `rgba(255,255,255,${clamp(0.82 + dynPulse * 0.18, 0, 1).toFixed(3)})`)
        g.addColorStop(1, 'rgba(255,255,255,0.08)')
        vctx.fillStyle = g
        vctx.fillRect(0, 0, W, H)
      } else {
        // BAR 3: Poetic dynamic exhale (first 70% hushes into deep glowing trunk embers -> final beat explodes upward!)
        const turnaround = smoothstep(0.68, 0.96, barFrac)
        const exhale = 1.0 - smoothstep(0.0, 0.55, barFrac) * 0.65
        const fy = treeY + treeH * lerp(0.68, 0.32, turnaround)
        const rad = treeW * lerp(0.16, 0.56, turnaround)
        const g = vctx.createRadialGradient(heartX, fy, 10, heartX, fy, rad)
        const peakA = clamp(0.26 * exhale + turnaround * (0.72 + dynPulse * 0.28), 0.12, 1.0)
        g.addColorStop(0, `rgba(255,255,255,${peakA.toFixed(3)})`)
        g.addColorStop(0.6, `rgba(255,255,255,${(peakA * 0.45).toFixed(3)})`)
        g.addColorStop(1, `rgba(255,255,255,${(0.08 + turnaround * 0.32).toFixed(3)})`)
        vctx.fillStyle = g
        vctx.fillRect(0, 0, W, H)
      }
      vctx.globalCompositeOperation = 'source-over'

      // Composite the living, dynamically phrased bark veins additively onto the real tree!
      const barIntensity = barIdx === 3 ? (0.42 + smoothstep(0.68, 0.96, barFrac) * 0.58) : (0.58 + dynPulse * 0.38)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = this.fade * clamp(barIntensity, 0.22, 0.96)
      ctx.drawImage(this.veinCanvas, 0, 0)
      ctx.restore()
    }

    // C. REAL-TWIG-CONFORMED SEASONAL FOLIAGE (drawn in EXACT pixel lockstep with treeX, treeY, treeW, treeH!)
    const drawConformed = (img, weight) => {
      if (!img || weight < 0.015) return
      ctx.save()
      ctx.globalAlpha = this.fade * clamp(weight * 0.92, 0, 0.92)
      ctx.drawImage(img, treeX, treeY, treeW, treeH)
      ctx.restore()
    }
    drawConformed(this.imgSpring, wSpring)
    drawConformed(this.imgSummer, wSummer)
    drawConformed(this.imgAutumn, wAutumn)

    // Subtle syncopated vein light bleeding softly through the blooming foliage canopy on strong beats!
    if (this.imgVeinMap && (wSpring + wSummer + wAutumn) > 0.15) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = this.fade * (0.14 + kick * 0.26)
      ctx.drawImage(this.veinCanvas, 0, 0)
      ctx.restore()
    }

    ctx.restore()
  }

  // ===========================================================================
  // 2/4/6. PHOTOREALISTIC 35MM WIND-RIPPLING MEADOW GRASS SEA (ZERO DRAWN STROKES!)
  //        Uses real photographed meadow texture sliced into smooth wind-shearing
  //        parallax wave bands with traveling golden/silver wind-gust light waves!
  // ===========================================================================
  _evalHillY(u, layerIdx, H) {
    const baseFrac = [0.768, 0.818, 0.885][layerIdx] || 0.82
    const w1 = Math.sin(u * Math.PI * (1.55 + layerIdx * 0.25) + layerIdx * 1.4) * (10 - layerIdx * 2.0)
    const mound = Math.exp(-Math.pow((u - 0.473) / 0.30, 2)) * (12 - layerIdx * 3.0)
    return H * baseFrac - w1 - mound
  }

  _prepareGradedGrass(wWinter, wSpring, wSummer, wAutumn) {
    if (!this.imgGrass) return
    const gctx = this.grassCtx
    const gw = this.grassCanvas.width
    const gh = this.grassCanvas.height
    gctx.clearRect(0, 0, gw, gh)
    gctx.globalCompositeOperation = 'source-over'
    gctx.drawImage(this.imgGrass, 0, 0, gw, gh)

    // Cohesive 35mm epoch color glaze locked strictly to the real photographed grass!
    gctx.globalCompositeOperation = 'source-atop'
    if (wWinter > 0.05) {
      gctx.fillStyle = `rgba(54, 86, 128, ${(wWinter * 0.56).toFixed(3)})`
      gctx.fillRect(0, 0, gw, gh)
    }
    if (wSpring > 0.05) {
      gctx.fillStyle = `rgba(34, 92, 54, ${(wSpring * 0.24).toFixed(3)})`
      gctx.fillRect(0, 0, gw, gh)
    }
    if (wSummer > 0.05) {
      gctx.fillStyle = `rgba(178, 128, 42, ${(wSummer * 0.30).toFixed(3)})`
      gctx.fillRect(0, 0, gw, gh)
    }
    if (wAutumn > 0.05) {
      gctx.fillStyle = `rgba(136, 58, 22, ${(wAutumn * 0.54).toFixed(3)})`
      gctx.fillRect(0, 0, gw, gh)
    }
    gctx.globalCompositeOperation = 'source-over'
  }

  _drawPhotoGrassLayer(ctx, W, H, layerIdx, wWinter, wSpring, wSummer, wAutumn, kick) {
    if (!this.imgGrass) return
    const wind = this.windPhase
    const gustStrength = 1.0 + wAutumn * 0.75
    const gw = this.grassCanvas.width
    const gh = this.grassCanvas.height

    // Layer depth geometry: distant background meadow -> midground -> lush swaying foreground!
    const topY = [H * 0.742, H * 0.796, H * 0.872][layerIdx]
    const drawH = [H * 0.27, H * 0.23, H * 0.165][layerIdx]
    const flipX = layerIdx === 1
    const baseShear = [4.5, 9.5, 16.5][layerIdx] * gustStrength
    const strips = 18

    ctx.save()
    ctx.globalAlpha = this.fade * [0.84, 0.94, 0.98][layerIdx]

    // Render real photographed grass in smooth horizontal wave-shear strips so the TOP blades sway
    // organically in the wind while the rooted ground stays anchored (Days of Heaven wind-ripple effect!)
    const srcStep = gh / strips
    const dstStep = drawH / strips
    for (let s = 0; s < strips; s++) {
      const frac = s / (strips - 1) // 0 = airy swaying grass tips, 1 = rooted meadow earth
      const swayWeight = Math.pow(1.0 - frac, 1.35)
      const dx = (
        Math.sin(wind * (1.25 + layerIdx * 0.28) - frac * 3.8 + layerIdx * 1.9) * 0.72 +
        Math.sin(wind * 2.35 - frac * 6.2 + layerIdx) * 0.28
      ) * baseShear * swayWeight
      const dy = Math.sin(wind * 0.85 + layerIdx * 1.4 - frac * 2.2) * (1.8 + layerIdx * 1.1) * swayWeight
      const dstY = topY + s * dstStep + dy

      ctx.save()
      if (flipX) {
        ctx.translate(W, 0)
        ctx.scale(-1, 1)
      }
      // Slight horizontal overscan (+44px) so wind shear NEVER exposes a side gap!
      ctx.drawImage(
        this.grassCanvas,
        0, s * srcStep, gw, srcStep + 1.2,
        -22 + dx, dstY, W + 44, dstStep + 1.8
      )
      ctx.restore()
    }

    // Traveling atmospheric sunlight / moonlight wind-ripple sheen gliding smoothly across the real grass!
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const sheenU = ((wind * 0.11 + layerIdx * 0.37) % 1.4) - 0.2
    const sheenX = sheenU * W
    const sheenR = W * (0.20 + layerIdx * 0.05)
    const sg = ctx.createRadialGradient(sheenX, topY + drawH * 0.28, 12, sheenX, topY + drawH * 0.32, sheenR)
    const shR = Math.round(wWinter * 165 + wSpring * 188 + wSummer * 248 + wAutumn * 218)
    const shG = Math.round(wWinter * 192 + wSpring * 224 + wSummer * 204 + wAutumn * 136)
    const shB = Math.round(wWinter * 228 + wSpring * 148 + wSummer * 112 + wAutumn * 82)
    const shA = (0.065 + kick * 0.04 + wSummer * 0.045) * (1.0 - layerIdx * 0.12)
    sg.addColorStop(0, `rgba(${shR}, ${shG}, ${shB}, ${shA.toFixed(3)})`)
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = sg
    ctx.fillRect(0, topY, W, drawH * 0.72)
    ctx.restore()

    // Soft dark ground contact shadow right along the bottom windowsill edge on foreground layer
    if (layerIdx === 2) {
      const botG = ctx.createLinearGradient(0, H * 0.90, 0, H)
      botG.addColorStop(0, 'rgba(0,0,0,0)')
      botG.addColorStop(1, 'rgba(4, 6, 9, 0.72)')
      ctx.fillStyle = botG
      ctx.fillRect(0, H * 0.90, W, H * 0.12)
    }

    ctx.restore()
  }

  // ===========================================================================
  // 6. WALKING TAF LATHOS & SHEPHERD DOG (Blended Naturally in the Grass Sea!)
  //    Sandwiched between Grass Layers 2 & 3 so foreground grass blades lap
  //    right over his boots & his dog's paws at grounded human scale!
  // ===========================================================================
  _drawWalkingTafAndDog(ctx, W, H, t, tStory, xComp, mobileScale, isPortrait, wWinter, wSpring, wSummer, wAutumn, kick) {
    if (!this.imgWalker) return

    // Slow meditative stroll along the meadow path from right toward the Tree of Life, gently looping/pausing
    const walkDur = 34.0
    const rawP = clamp(tStory / walkDur, 0, 1)
    const easeP = 1.0 - Math.pow(1.0 - rawP, 1.8)
    const walkFactor = 1.0 - smoothstep(0.84, 1.0, rawP)

    const startU = isPortrait ? 0.80 : 0.82
    const endU = isPortrait ? 0.60 : 0.635
    const curU = lerp(startU, endU, easeP)
    const wx = curU * W
    // Grounded cleanly on Midground Meadow (Layer 1) with Foreground Grass (Layer 2) lapping organically over his boots!
    const hillY = this._evalHillY(curU, 1, H)
    const strideBob = Math.abs(Math.sin(t * 4.4)) * 3.2 * walkFactor
    const idleBreath = Math.sin(t * 1.4) * 1.2 * (1 - walkFactor)
    const walkTilt = Math.sin(t * 4.4) * 0.016 * walkFactor

    // Grounded natural human scale beside the monumental Tree of Life (~25% window height!)
    const figH = (isPortrait ? 148 : 178) * mobileScale * (1.0 + kick * 0.008)
    const figW = figH * (this.imgWalker.width / Math.max(1, this.imgWalker.height))

    // Grade the walking avatar seamlessly into the active epoch's 35mm cinema atmosphere via scratch canvas!
    const wc = this.walkerCanvas
    const wctx = this.walkerCtx
    wctx.clearRect(0, 0, wc.width, wc.height)
    wctx.globalCompositeOperation = 'source-over'
    wctx.drawImage(this.imgWalker, 0, 0, wc.width, wc.height)

    // Atmospheric shadow/epoch color glaze locked strictly to the figure's silhouette!
    wctx.globalCompositeOperation = 'source-atop'
    const tintR = Math.round(wWinter * 76 + wSpring * 158 + wSummer * 224 + wAutumn * 168)
    const tintG = Math.round(wWinter * 102 + wSpring * 134 + wSummer * 172 + wAutumn * 102)
    const tintB = Math.round(wWinter * 144 + wSpring * 132 + wSummer * 108 + wAutumn * 76)
    wctx.fillStyle = `rgba(${tintR}, ${tintG}, ${tintB}, 0.28)`
    wctx.fillRect(0, 0, wc.width, wc.height)
    // Soft shadow grounding along boots & paws where they step into the deep meadow grass!
    const bootG = wctx.createLinearGradient(0, wc.height * 0.72, 0, wc.height)
    bootG.addColorStop(0, 'rgba(0,0,0,0)')
    bootG.addColorStop(1, 'rgba(8, 12, 16, 0.72)')
    wctx.fillStyle = bootG
    wctx.fillRect(0, wc.height * 0.72, wc.width, wc.height * 0.28)
    wctx.globalCompositeOperation = 'source-over'

    ctx.save()
    this._drawIso(ctx, wx, hillY + 26 - strideBob - idleBreath, walkTilt, xComp, () => {
      // Soft contact shadow nestled in the grass under his boots & dog's paws
      const shG = ctx.createRadialGradient(0, -10, 4, 0, -10, figW * 0.56)
      shG.addColorStop(0, 'rgba(4, 8, 12, 0.56)')
      shG.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = shG
      ctx.beginPath()
      ctx.ellipse(0, -10, figW * 0.56, 12, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalAlpha = this.fade * 0.94
      ctx.drawImage(wc, -figW * 0.5, -figH, figW, figH)
    })
    ctx.restore()
  }

  // ===========================================================================
  // 8. EPOCH ATMOSPHERIC WEATHER PARTICLES (Snow / Petals / Pollen / Leaves & Rain)
  // ===========================================================================
  _drawEpochParticles(ctx, W, H, t, wWinter, wSpring, wSummer, wAutumn, kick, xComp) {
    // WINTER: Delicate drifting snow flurries
    if (wWinter > 0.04) {
      ctx.save()
      for (let i = 0; i < this.snowflakes.length; i++) {
        const s = this.snowflakes[i]
        const sx = (((s.x + t * s.vx + Math.sin(t * 0.9 + s.wob) * 0.016) % 1.0) + 1.0) % 1.0 * W
        const sy = ((s.y + t * s.vy) % 1.0) * H
        const a = s.op * wWinter * this.fade
        ctx.fillStyle = `rgba(224, 238, 255, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.ellipse(sx, sy, s.r * xComp * 0.85, s.r, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    // SPRING & SUMMER: Delicate drifting blossom petals & warm golden firefly pollen
    if (wSpring > 0.05 || wSummer > 0.05) {
      ctx.save()
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i]
        const prog = (p.phase + t * p.speed) % 1.0
        const px = (p.x0 + prog * p.driftX + Math.sin(t * 1.5 + i * 1.7) * 0.025) * W
        const py = (p.y0 + prog * (wSummer > wSpring ? 0.22 : 0.58) + Math.cos(t * 1.1 + i) * 0.018) * H
        const env = smoothstep(0.0, 0.14, prog) * (1.0 - smoothstep(0.76, 1.0, prog))
        if (env < 0.02) continue

        if (wSpring > 0.15) {
          ctx.save()
          ctx.globalAlpha = this.fade * env * wSpring * 0.72
          ctx.translate(px, py)
          ctx.scale(xComp, 1)
          ctx.rotate(t * p.spin + i)
          ctx.fillStyle = p.tint
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.55, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        if (wSummer > 0.15) {
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          const ga = this.fade * env * wSummer * (0.38 + kick * 0.36)
          const gr = p.size * (0.85 + kick * 0.30)
          const g = ctx.createRadialGradient(px, py, 0.5, px, py, gr * 2.2)
          g.addColorStop(0, `rgba(255, 242, 182, ${ga.toFixed(3)})`)
          g.addColorStop(0.5, `rgba(246, 190, 86, ${(ga * 0.38).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(px, py, gr * 2.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }
      ctx.restore()
    }

    // AUTUMN: Windblown falling amber/crimson leaves + fine slanted poetic silver rain!
    if (wAutumn > 0.04) {
      ctx.save()
      for (let i = 0; i < this.autumnLeaves.length; i++) {
        const l = this.autumnLeaves[i]
        const prog = (l.phase + t * l.speed) % 1.0
        const lx = (l.x0 + prog * l.windX + Math.sin(t * 2.2 + i) * 0.024) * W
        const ly = (l.y0 + prog * 0.76) * H
        const env = smoothstep(0.0, 0.12, prog) * (1.0 - smoothstep(0.80, 1.0, prog))
        if (env < 0.02) continue

        ctx.save()
        ctx.globalAlpha = this.fade * env * wAutumn * 0.80
        ctx.translate(lx, ly)
        ctx.scale(xComp, 1)
        ctx.rotate(t * l.spin + i * 1.1)
        ctx.fillStyle = l.col
        ctx.beginPath()
        ctx.moveTo(-l.size * 1.25, 0)
        ctx.quadraticCurveTo(0, -l.size * 0.75, l.size * 1.25, 0)
        ctx.quadraticCurveTo(0, l.size * 0.75, -l.size * 1.25, 0)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      ctx.save()
      ctx.lineWidth = 1.1
      ctx.lineCap = 'round'
      for (let i = 0; i < this.raindrops.length; i++) {
        const r = this.raindrops[i]
        const ry = ((r.y + t * r.speed) % 1.08 - 0.04) * H
        const rx = (((r.x - t * r.speed * 0.24) % 1.0) + 1.0) % 1.0 * W
        const ra = r.op * wAutumn * this.fade
        ctx.strokeStyle = `rgba(208, 224, 240, ${ra.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(rx, ry)
        ctx.lineTo(rx - r.len * 0.24, ry + r.len)
        ctx.stroke()
      }
      ctx.restore()
    }
  }
}
