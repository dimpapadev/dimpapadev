// ============================================================================
// MAC MILLER — "DIABLO" (5-ACT BALLOONERISM DOGGY DREAM BATTLE MINI-SCENE)
//   Mounted strictly BEHIND window mullions (z = -2.2) & curtains (z = -1.92)
//   at z = -3.30, starring the user's actual dog in Mac Miller's navy captain hat!
//
//   ACT 1 (0:00 – 0:18) — Asleep on the Floating Dog Bed:
//     Tiny Captain Doggy floats peacefully fast asleep in his braided dream bed
//     above the churning miniature toy-debris sea with warm lullaby lighting & "Zz".
//
//   ACT 2 (0:18 – 0:46) — The Bad Dream Begins (Giants Rise & Doggy Wakes Up!):
//     Storm clouds, branching lightning & ominous crimson under-lighting surge as
//     3 colossal Debris Giants tower 4.5x above the tiny bed. At 0:30 Captain Doggy
//     wakes up with a startled hop onto his floating bed to face the monsters!
//
//   ACT 3 (0:46 – 1:16) — The Heroic Bark Battle!
//     Tiny Captain Doggy rears up & unleashes 3 blazing golden-cyan sonic bark
//     shockwaves (0:48, 0:57, 1:06) with full-sky cinema flash lighting that stagger
//     & crack the towering dream demons!
//
//   ACT 4 (1:16 – 1:42) — Monster Collapse & Victory Sunrise!
//     Struck by the final bark, all 3 Debris Giants shear apart, stagger, tilt &
//     collapse downward, exploding into 120+ tumbling colorful debris shards as
//     triumphant golden-dawn volumetric god-rays break through the parting storm!
//
//   ACT 5 (1:42 – END) — Sweet Dreams Victory (Back to Sleep!):
//     With the dream demons vanquished, tiny Captain Doggy curls right back up
//     peacefully asleep on his floating bed under serene golden starlight until end!
// ============================================================================

import dogBedSleepSrc from './assets/diablo-dog-bed-sleep.webp'
import dogBedEmptySrc from './assets/diablo-dog-bed-empty.webp'
import captainDogHeroSrc from './assets/diablo-captain-dog.webp'
import captainDogBarkSrc from './assets/diablo-dog-bark.webp'
import giantMainSrc from './assets/diablo-giant-main.webp'
import giantSideSrc from './assets/diablo-giant-side.webp'
import debrisSeaSrc from './assets/diablo-debris-sea.webp'

const BPM = 80
const BEAT_SEC = 60 / BPM

// Authentic Balloonerism stop-motion miniature toy-debris palette
const DEBRIS_COLORS = [
  '#c83c2b', // painted toy vermilion
  '#d89b2c', // warm mustard-ochre
  '#3876a8', // dusty cobalt toy blue
  '#e2d2b4', // aged ivory plastic
  '#4e7a56', // vintage sage tin
  '#8c3442', // oxblood wood
  '#d26c34', // burnt terracotta
]

// Exact bark sonic-blast cues (seconds) driving shockwaves, flashes & monster stagger/collapse!
const BARK_CUES = [48.0, 57.0, 66.0, 73.5]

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

export class DiabloScene {
  constructor() {
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')
    this.w = 1024
    this.h = 560
    this.canvas.width = this.w
    this.canvas.height = this.h

    this.active = false
    this.fade = 0
    this.seqElapsed = 0
    this.lastMs = performance.now()

    // Live lighting uniforms exported to vistaMat (sky/clouds/sun/room light react in 1:1 sync!)
    this.dreamStorm = 0   // 0..1 ominous storm clouds & dread
    this.dreamFlash = 0   // 0..1 lightning & heroic bark sonic illumination flash
    this.dreamVictory = 0 // 0..1 golden victory dawn breaking through clouds

    this.imgBedSleep = null
    this.imgBedEmpty = null
    this.imgDogHero = null
    this.imgDogBark = null
    this.imgGiantMain = null
    this.imgGiantSide = null
    this.imgDebrisSea = null

    loadImg(dogBedSleepSrc, (im) => { this.imgBedSleep = im })
    loadImg(dogBedEmptySrc, (im) => { this.imgBedEmpty = im })
    loadImg(captainDogHeroSrc, (im) => { this.imgDogHero = im })
    loadImg(captainDogBarkSrc, (im) => { this.imgDogBark = im })
    loadImg(giantMainSrc, (im) => { this.imgGiantMain = im })
    loadImg(giantSideSrc, (im) => { this.imgGiantSide = im })
    loadImg(debrisSeaSrc, (im) => { this.imgDebrisSea = im })

    // 48 floating ambient miniature toy-debris shards drifting dreamily up from the sea
    this.shards = Array.from({ length: 48 }, (_, i) => ({
      x0: 0.04 + ((i * 0.173 + 0.05) % 0.92),
      phase: (i * 0.083) % 1.0,
      speed: 0.042 + (i % 6) * 0.013,
      size: 2.8 + (i % 5) * 1.8,
      aspect: 0.45 + (i % 4) * 0.28,
      shape: i % 4,
      color: DEBRIS_COLORS[i % DEBRIS_COLORS.length],
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.9 + (i % 5) * 0.45),
      swirlAmp: 0.032 + (i % 4) * 0.016,
      wobPhase: i * 1.37,
      layer: i % 2,
    }))

    // 120 deterministic collapse-explosion debris chunks bursting out of the 3 shattering giants in Act 4!
    this.collapseChunks = Array.from({ length: 120 }, (_, i) => {
      const giantIdx = i % 3 // 0: main center-left, 1: right giant, 2: far-left shadow giant
      const gx = giantIdx === 0 ? 0.30 : giantIdx === 1 ? 0.82 : 0.13
      const gy = giantIdx === 0 ? 0.44 : giantIdx === 1 ? 0.50 : 0.54
      const spreadX = (((i * 73) % 100) / 100 - 0.5) * (giantIdx === 0 ? 0.20 : 0.14)
      const spreadY = (((i * 41) % 100) / 100 - 0.5) * 0.38
      return {
        giantIdx,
        x0: gx + spreadX,
        y0: gy + spreadY,
        vx: (((i * 97) % 100) / 100 - 0.5) * 0.42 + (giantIdx === 0 ? -0.08 : giantIdx === 1 ? 0.10 : -0.10),
        vy: -0.22 - (((i * 53) % 100) / 100) * 0.42, // initial explosive upward pop before gravity pulls down!
        gravity: 0.62 + (i % 5) * 0.12,
        delay: ((i * 19) % 100) / 100 * 2.6,
        size: 3.5 + (i % 6) * 2.2,
        aspect: 0.45 + (i % 4) * 0.25,
        shape: i % 4,
        color: DEBRIS_COLORS[i % DEBRIS_COLORS.length],
        spin: (i % 2 === 0 ? 1 : -1) * (2.5 + (i % 5) * 1.4),
      }
    })

    // 10 billowing stop-motion storm smoke clouds
    this.smokePuffs = Array.from({ length: 10 }, (_, i) => ({
      x: (i / 10) + ((i * 29) % 13) * 0.006,
      y: i < 5 ? 0.72 + (i % 3) * 0.04 : 0.14 + (i % 3) * 0.06,
      r: 0.15 + (i % 4) * 0.045,
      speed: (i < 5 ? 0.016 : -0.013) * (0.8 + (i % 3) * 0.25),
      warm: i % 3 === 0,
      phase: i * 1.19,
    }))
  }

  reset() {
    this.seqElapsed = 0
    this.dreamStorm = 0
    this.dreamFlash = 0
    this.dreamVictory = 0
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
      this.fade = Math.min(1, this.fade + dt * 2.2)
      this.seqElapsed += dt
    } else {
      // Snappy fade-out so switching tracks leaves zero lingering ghosts!
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.dreamStorm = 0
        this.dreamFlash = 0
        this.dreamVictory = 0
      }
    }

    this.active = this.fade > 0.004
    if (!this.active) return false

    const ctx = this.ctx
    const W = this.w
    const H = this.h
    ctx.clearRect(0, 0, W, H)

    // Advance seamlessly with real song time (or seqElapsed while buffering)
    const tStory = Math.max(songSec || 0, this.seqElapsed)
    const t = this.seqElapsed

    // 80 BPM laid-back jazz boom-bap pulse
    const beatPos = (t / BEAT_SEC) % 1
    const snarePos = ((t + BEAT_SEC * 0.5) / BEAT_SEC) % 1
    const kick = Math.exp(-beatPos * 5.2) * 0.65 + Math.min(1, beatEnergy) * 0.52
    const snare = Math.exp(-snarePos * 6.5) * 0.48 + Math.min(1, beatEnergy) * 0.35

    // =========================================================================
    // 5-ACT DOGGY DREAM STORY ENVELOPES (ONE-WAY EMOTIONAL ARC!)
    //   Act 1 (0:00 – 0:18): Sleeping peacefully on floating bed
    //   Act 2 (0:18 – 0:46): Storm & colossal Debris Giants rise; Doggy wakes @ 0:30!
    //   Act 3 (0:46 – 1:16): Heroic Bark Battle (4 sonic shockwave blasts!)
    //   Act 4 (1:16 – 1:40): Giants fracture, collapse & shatter -> Victory sunrise!
    //   Act 5 (1:40 – END):  Captain Doggy curls back up asleep on his floating bed!
    // =========================================================================
    const stormIn = smoothstep(15.0, 29.0, tStory)
    const victoryDawn = smoothstep(76.0, 96.0, tStory)
    const stormLevel = clamp(stormIn * (1.0 - victoryDawn * 0.88), 0, 1)

    const giantsRise = smoothstep(18.0, 34.0, tStory)
    // Staggered monster collapse: Right giant falls first (1:14), Left shadow next (1:18), Main giant last (1:22)!
    const collapseRight = smoothstep(73.8, 84.5, tStory)
    const collapseLeft = smoothstep(76.5, 87.5, tStory)
    const collapseMain = smoothstep(79.0, 92.0, tStory)

    // Doggy sleep/wake/bark/back-to-sleep state envelopes
    const wakeUp = smoothstep(29.0, 32.0, tStory)
    const backToSleep = smoothstep(99.0, 104.0, tStory)
    const isAwake = clamp(wakeUp * (1.0 - backToSleep), 0, 1)

    // Compute active bark burst envelope across all 4 heroic bark cues!
    let barkBurst = 0
    let barkFlash = 0
    for (let i = 0; i < BARK_CUES.length; i++) {
      const age = tStory - BARK_CUES[i]
      if (age >= -0.25 && age < 4.4) {
        // Mouth wide open & brave recoil for ~2.6s on each bark
        const poseEnv = smoothstep(-0.22, 0.14, age) * (1.0 - smoothstep(1.9, 3.0, age))
        barkBurst = Math.max(barkBurst, poseEnv)
        if (age >= 0 && age < 2.2) {
          barkFlash = Math.max(barkFlash, Math.exp(-age * 2.8) * (i === BARK_CUES.length - 1 ? 1.25 : 0.90))
        }
      }
    }

    // Dramatic intermittent dream-storm lightning flash during Act 2 & Act 3
    const boltCycle = Math.floor(t * 0.72)
    const boltSeed = Math.abs(Math.sin(boltCycle * 127.1 + 19.3) * 43758.5453) % 1
    const boltLocal = (t * 0.72) - boltCycle
    const stormBolt = stormLevel * (boltSeed > 0.56 ? Math.exp(-boltLocal * 9.5) * 0.92 : 0)

    // Export live animated lighting states to vistaMat!
    this.dreamStorm = stormLevel
    this.dreamFlash = clamp(Math.max(stormBolt, barkFlash), 0, 1)
    this.dreamVictory = victoryDawn

    // Tiny heroic floating bed coordinates (levitating cleanly above the churning debris sea!)
    const bedX = W * 0.61 + Math.sin(t * 0.55) * W * 0.025
    const bedY = H * 0.66 + Math.sin(t * 1.15) * H * 0.018 - kick * 4
    // Muzzle point where tiny Captain Doggy fires sonic bark shockwaves toward the giants!
    const muzzleX = bedX - Math.min(H * 0.19, W * 0.14) * 0.28
    const muzzleY = bedY - Math.min(H * 0.19, W * 0.14) * 0.72

    ctx.save()
    ctx.globalAlpha = this.fade

    // 1. CINEMATIC ANIMATED DREAM LIGHTING (Lullaby -> Storm Lightning & Pivoting Searchlights -> Victory Sunrise God-Rays!)
    this._drawAnimatedDreamLighting(ctx, W, H, t, stormLevel, victoryDawn, stormBolt, barkFlash, kick, bedX, bedY, boltCycle)

    // 2. FAR AMBIENT DEBRIS SHARDS
    this._drawDebrisShards(ctx, W, H, t, 0, stormLevel, victoryDawn, kick, snare)

    // 3. COLOSSAL BALLOONERISM DEBRIS GIANTS (RISE -> STAGGER ON BARKS -> FRACTURE & COLLAPSE IN DEFEAT!)
    if (giantsRise > 0.005 && (collapseMain < 0.99 || collapseRight < 0.99 || collapseLeft < 0.99)) {
      this._drawDebrisGiants(
        ctx, W, H, t, tStory, giantsRise,
        { main: collapseMain, right: collapseRight, left: collapseLeft },
        stormLevel, barkFlash, stormBolt, kick, snare
      )
    }

    // 4. EXPLODING MONSTER COLLAPSE DEBRIS SHARDS (120+ tumbling chunks raining down as the giants shatter!)
    if (tStory > 73.5 && tStory < 99.0) {
      this._drawCollapseDebrisBurst(ctx, W, H, tStory, kick)
    }

    // 5. HEROIC SONIC BARK SHOCKWAVE RINGS & LIGHT BEAMS BLASTING FROM CAPTAIN DOGGY INTO THE GIANTS!
    this._drawBarkShockwaves(ctx, W, H, tStory, muzzleX, muzzleY)

    // 6. ROLLING STOP-MOTION HORIZON SMOKE (clears gracefully during Victory Sunrise!)
    this._drawHorizonSmoke(ctx, W, H, t, stormLevel, victoryDawn, barkFlash, stormBolt, kick)

    // 7. SURREAL CHURNING MINIATURE TOY-DEBRIS OCEAN ALONG THE LOWER WINDOW!
    this._drawDebrisSea(ctx, W, H, t, stormLevel, victoryDawn, barkFlash, kick)

    // 8. TINY BRAVE CAPTAIN DOGGY ON HIS FLOATING COZY DOG BED
    //    Act 1: Sleeping ("Zz") -> Act 2: Wakes up startled! -> Act 3: Barks bravely! -> Act 4: Proud victor! -> Act 5: Back to sleep ("Zz")!
    this._drawFloatingBedAndCaptainDoggy(
      ctx, W, H, t, tStory, bedX, bedY,
      isAwake, wakeUp, backToSleep, barkBurst, barkFlash, stormLevel, victoryDawn, kick, snare
    )

    // 9. FOREGROUND FLOATING SHARDS & GOLDEN DREAM MOTES
    this._drawDebrisShards(ctx, W, H, t, 1, stormLevel, victoryDawn, kick, snare)

    // 10. FULL-GLASS LIGHTNING / BARK FLASH WASH + TACTILE 35MM DREAM VIGNETTE
    if (barkFlash > 0.04 || stormBolt > 0.06) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      if (barkFlash > 0.04) {
        const bg = ctx.createRadialGradient(muzzleX, muzzleY, 10, muzzleX, muzzleY, W * 0.72)
        bg.addColorStop(0, `rgba(255, 240, 198, ${(barkFlash * 0.34).toFixed(3)})`)
        bg.addColorStop(0.45, `rgba(232, 162, 76, ${(barkFlash * 0.16).toFixed(3)})`)
        bg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, W, H)
      }
      if (stormBolt > 0.06) {
        ctx.fillStyle = `rgba(185, 212, 248, ${(stormBolt * 0.16).toFixed(3)})`
        ctx.fillRect(0, 0, W, H)
      }
      ctx.restore()
    }

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.50, Math.min(W, H) * 0.28, W * 0.5, H * 0.50, Math.max(W, H) * 0.68)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(0.76, `rgba(10, 12, 18, ${(0.16 + stormLevel * 0.16).toFixed(3)})`)
    vig.addColorStop(1, `rgba(6, 8, 12, ${(0.48 + stormLevel * 0.22 - victoryDawn * 0.12).toFixed(3)})`)
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, W, H)

    ctx.restore()
    return true
  }

  // ===========================================================================
  // 1. CINEMATIC ANIMATED DREAM LIGHTING (Lullaby -> Storm Lightning -> Victory Dawn!)
  // ===========================================================================
  _drawAnimatedDreamLighting(ctx, W, H, t, storm, victory, stormBolt, barkFlash, kick, bedX, bedY, boltCycle) {
    ctx.save()

    // A. Sweeping volumetric stop-motion dream light shafts (shift from moody teal/amber -> golden victory sunrise!)
    ctx.globalCompositeOperation = 'lighter'
    const shafts = [
      { ax: 0.18, ang: 0.30, warm: true },
      { ax: 0.48, ang: 0.05, warm: false },
      { ax: 0.66, ang: -0.10, warm: true },
      { ax: 0.85, ang: -0.28, warm: false },
    ]
    for (let i = 0; i < shafts.length; i++) {
      const sh = shafts[i]
      const sway = Math.sin(t * (0.28 + storm * 0.22) + i * 1.9) * (0.10 + storm * 0.06)
      const xTop = W * sh.ax
      const xBot = xTop + Math.sin(sh.ang + sway) * H * 0.98
      const beamW = W * (0.12 + victory * 0.07 + barkFlash * 0.05)
      const alpha = 0.065 + kick * 0.05 + victory * 0.095 + barkFlash * 0.10 + stormBolt * 0.08
      // Blend shaft hue from brooding storm-teal/crimson -> triumphant warm honey-gold!
      const r = Math.round(sh.warm ? 236 : 92 + victory * 140)
      const g = Math.round(sh.warm ? 168 + victory * 30 : 148 + victory * 42)
      const b = Math.round(sh.warm ? 78 + victory * 24 : 182 - victory * 65)

      const grad = ctx.createLinearGradient(xTop, 0, xBot, H * 0.88)
      grad.addColorStop(0, `rgba(${r},${g},${b},${(alpha * 1.25).toFixed(3)})`)
      grad.addColorStop(0.52, `rgba(${r},${g},${b},${(alpha * 0.45).toFixed(3)})`)
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(xTop - beamW * 0.32, -10)
      ctx.lineTo(xTop + beamW * 0.32, -10)
      ctx.lineTo(xBot + beamW * 0.92, H * 0.88)
      ctx.lineTo(xBot - beamW * 0.92, H * 0.88)
      ctx.closePath()
      ctx.fill()
    }

    // B. Soft warm dream-spotlight halo descending gently onto the floating dog bed (strongest during Sleep Acts 1 & 5!)
    const sleepGlow = clamp(1.0 - storm * 0.65 + victory * 0.55, 0.25, 1.2)
    const spotG = ctx.createRadialGradient(bedX, bedY - H * 0.04, 6, bedX, bedY, H * 0.34)
    spotG.addColorStop(0, `rgba(252, 206, 128, ${(0.22 * sleepGlow + kick * 0.08).toFixed(3)})`)
    spotG.addColorStop(0.55, `rgba(218, 134, 66, ${(0.08 * sleepGlow).toFixed(3)})`)
    spotG.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = spotG
    ctx.beginPath()
    ctx.arc(bedX, bedY, H * 0.34, 0, Math.PI * 2)
    ctx.fill()

    // C. Branching dramatic dream-storm lightning bolt flashing behind the towering giants during Acts 2 & 3!
    if (stormBolt > 0.14) {
      const bx = W * (0.18 + ((boltCycle * 37) % 58) / 100)
      ctx.save()
      ctx.strokeStyle = `rgba(222, 236, 255, ${(stormBolt * 0.88).toFixed(3)})`
      ctx.shadowColor = 'rgba(130, 180, 255, 0.9)'
      ctx.shadowBlur = 16
      ctx.lineWidth = 2.1
      ctx.beginPath()
      let cx = bx
      let cy = 0
      ctx.moveTo(cx, cy)
      for (let seg = 1; seg <= 9; seg++) {
        cx += (Math.sin(boltCycle * 11.3 + seg * 7.7) * W * 0.036)
        cy = (seg / 9) * H * 0.68
        ctx.lineTo(cx, cy)
        if (seg === 4 || seg === 6) {
          // Subtle jagged lightning fork
          const fx = cx + (seg === 4 ? -W * 0.05 : W * 0.06)
          const fy = cy + H * 0.12
          ctx.moveTo(cx, cy)
          ctx.lineTo(fx, fy)
          ctx.moveTo(cx, cy)
        }
      }
      ctx.stroke()
      ctx.restore()
    }

    // D. Upper billowing dark storm clouds (recede warmly during Victory Sunrise!)
    ctx.globalCompositeOperation = 'source-over'
    for (let i = 5; i < this.smokePuffs.length; i++) {
      const p = this.smokePuffs[i]
      const px = (((p.x + t * p.speed) % 1.3) + 1.3) % 1.3 - 0.15
      const cx = px * W
      const cy = p.y * H + Math.sin(t * 0.42 + p.phase) * 8
      const rad = p.r * W * (0.90 + storm * 0.32 - victory * 0.20)
      const g = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad)
      const op = (0.18 + storm * 0.30) * (1.0 - victory * 0.55)
      if (op > 0.02) {
        const litBoost = Math.round((stormBolt * 65 + barkFlash * 75))
        g.addColorStop(0, `rgba(${26 + litBoost}, ${36 + litBoost}, ${52 + litBoost}, ${op.toFixed(3)})`)
        g.addColorStop(0.6, `rgba(14, 20, 32, ${(op * 0.55).toFixed(3)})`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cx, cy, rad, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    ctx.restore()
  }

  // ===========================================================================
  // 3. TOWERING DEBRIS GIANTS WITH BARK-STAGGER & SHATTERING COLLAPSE ANIMATION!
  // ===========================================================================
  _drawDebrisGiants(ctx, W, H, t, tStory, giantsRise, collapses, storm, barkFlash, stormBolt, kick, snare) {
    const riseEase = giantsRise * giantsRise * (3 - 2 * giantsRise)

    // Compute shock recoil from each bark cue
    let hitRecoil = 0
    for (let i = 0; i < BARK_CUES.length; i++) {
      const age = tStory - (BARK_CUES[i] + 0.35) // wave travel delay from doggy to giants!
      if (age > 0 && age < 1.8) {
        hitRecoil = Math.max(hitRecoil, Math.exp(-age * 2.6) * Math.sin(age * 16.0))
      }
    }

    const drawFracturingGiant = (img, cx, baseY, gH, flipX, baseAlpha, colP, tiltDir, phase) => {
      if (!img || colP >= 0.99) return
      const gW = gH * (img.width / Math.max(1, img.height))
      const colEase = colP * colP
      const sinkY = colEase * H * 0.58
      const fallTilt = tiltDir * colEase * 0.62 + hitRecoil * 0.065 * (1 - colP) + Math.sin(t * 0.36 + phase) * 0.022
      const jitterX = (Math.abs(hitRecoil) * 9 + colP * (1 - colP) * 14) * Math.sin(t * 38.0 + phase)

      ctx.save()
      ctx.globalAlpha = this.fade * baseAlpha * (1 - smoothstep(0.55, 0.98, colP))

      // Ominous crimson/amber under-glow OR lightning/bark rim backlight behind the monster!
      const glowA = (0.18 + storm * 0.14 + barkFlash * 0.35 + stormBolt * 0.30) * (1 - colEase)
      const bg = ctx.createRadialGradient(cx, baseY + sinkY - gH * 0.05, gW * 0.05, cx, baseY + sinkY, gH * 0.58)
      bg.addColorStop(0, barkFlash > 0.15
        ? `rgba(255, 224, 146, ${glowA.toFixed(3)})`
        : `rgba(218, 92, 54, ${glowA.toFixed(3)})`)
      bg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.arc(cx, baseY + sinkY, gH * 0.58, 0, Math.PI * 2)
      ctx.fill()

      ctx.translate(cx + jitterX, baseY + sinkY)
      ctx.rotate(fallTilt)
      if (flipX) ctx.scale(-1, 1)

      if (colP < 0.04) {
        // Intact looming giant
        ctx.drawImage(img, -gW * 0.5, -gH * 0.5, gW, gH)
      } else {
        // ACT 4 COLLAPSE: Visually shear & fracture the giant into 8 horizontal crumbling bands separating apart!
        const bands = 8
        const srcBandH = img.height / bands
        const dstBandH = gH / bands
        for (let b = 0; b < bands; b++) {
          const frac = b / (bands - 1) // 0 = head, 1 = legs
          const topCollapse = (1.15 - frac * 0.65) * colEase
          const dx = (b % 2 === 0 ? 1 : -1) * topCollapse * gW * 0.52 * Math.sin(b * 2.1 + 1.0)
          const dy = topCollapse * gH * 0.28
          const bandScale = 1.0 - topCollapse * 0.28
          const bw = gW * bandScale
          const bh = dstBandH * (1.0 - topCollapse * 0.18)
          ctx.save()
          ctx.globalAlpha *= clamp(1.0 - topCollapse * 0.72, 0, 1)
          ctx.drawImage(
            img,
            0, b * srcBandH, img.width, srcBandH,
            -bw * 0.5 + dx, -gH * 0.5 + b * dstBandH + dy, bw, bh
          )
          ctx.restore()
        }
      }
      ctx.restore()
    }

    // 1. Far-left misty shadow giant (collapses second)
    drawFracturingGiant(
      this.imgGiantSide,
      W * 0.13 + Math.sin(t * 0.30) * 7,
      H * (1.00 - riseEase * 0.44) + Math.sin(t * 0.65 + 1.1) * 5 - kick * 4,
      Math.min(H * 0.64, W * 0.38),
      true,
      riseEase * 0.62,
      collapses.left,
      -1,
      1.1
    )

    // 2. Right towering amber giant (collapses first!)
    drawFracturingGiant(
      this.imgGiantSide,
      W * 0.83 + Math.cos(t * 0.28) * 8,
      H * (1.04 - riseEase * 0.50) + Math.sin(t * 0.58 + 2.2) * 6 - kick * 5,
      Math.min(H * 0.76, W * 0.45),
      false,
      riseEase * 0.86,
      collapses.right,
      1,
      2.4
    )

    // 3. HERO COLOSSAL CENTRAL-LEFT DEBRIS GIANT raising its hand (dwarfs tiny Captain Doggy 4.5x!)
    drawFracturingGiant(
      this.imgGiantMain,
      W * 0.32 + Math.sin(t * 0.24) * 9,
      H * (1.08 - riseEase * 0.57) + Math.sin(t * 0.52) * 6 - kick * 6,
      Math.min(H * 0.88, W * 0.54) * (1 + kick * 0.012),
      false,
      riseEase * 0.94,
      collapses.main,
      -1,
      0.2
    )
  }

  // ===========================================================================
  // 4. EXPLODING MONSTER COLLAPSE DEBRIS SHARDS (120+ tumbling chunks!)
  // ===========================================================================
  _drawCollapseDebrisBurst(ctx, W, H, tStory, kick) {
    ctx.save()
    const startTimes = [78.8, 73.8, 76.5] // main, right, left
    for (let i = 0; i < this.collapseChunks.length; i++) {
      const c = this.collapseChunks[i]
      const age = tStory - (startTimes[c.giantIdx] + c.delay)
      if (age <= 0 || age > 7.5) continue
      const p = age / 7.5
      const x = (c.x0 + c.vx * age) * W
      const y = (c.y0 + c.vy * age + 0.5 * c.gravity * age * age) * H
      if (y > H + 30) continue
      const alpha = smoothstep(0.0, 0.06, p) * (1.0 - smoothstep(0.68, 1.0, p))
      const sz = c.size * (1.0 + (1 - p) * 0.35 + kick * 0.15)

      ctx.save()
      ctx.globalAlpha = this.fade * alpha * 0.92
      ctx.translate(x, y)
      ctx.rotate(age * c.spin)
      ctx.fillStyle = c.color
      if (c.shape === 0) {
        ctx.fillRect(-sz * 0.5, -sz * c.aspect * 0.5, sz, sz * c.aspect)
      } else if (c.shape === 1) {
        ctx.beginPath()
        ctx.moveTo(0, -sz * 0.6)
        ctx.lineTo(sz * 0.55, sz * 0.45)
        ctx.lineTo(-sz * 0.5, sz * 0.35)
        ctx.closePath()
        ctx.fill()
      } else {
        ctx.strokeStyle = c.color
        ctx.lineWidth = Math.max(1.5, sz * 0.25)
        ctx.beginPath()
        ctx.arc(0, 0, sz * 0.42, 0, Math.PI * 1.5)
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.restore()
  }

  // ===========================================================================
  // 5. HEROIC SONIC BARK SHOCKWAVE RINGS BLASTING FROM TINY CAPTAIN DOGGY!
  // ===========================================================================
  _drawBarkShockwaves(ctx, W, H, tStory, mx, my) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < BARK_CUES.length; i++) {
      const age = tStory - BARK_CUES[i]
      if (age < 0 || age > 3.2) continue
      const isFinal = i === BARK_CUES.length - 1
      const maxR = Math.max(W, H) * (isFinal ? 0.92 : 0.72)

      // 3 staggered concentric painterly sonic pressure arcs exploding outward toward the monsters!
      for (let r = 0; r < 3; r++) {
        const ra = age - r * 0.16
        if (ra <= 0 || ra > 2.4) continue
        const rp = ra / 2.4
        const ease = 1 - Math.pow(1 - rp, 2.2)
        const rad = 16 + ease * maxR
        const alpha = (1 - rp) * (1 - rp) * (r === 0 ? 0.85 : 0.55) * (isFinal ? 1.2 : 1.0)

        ctx.save()
        ctx.strokeStyle = r === 1
          ? `rgba(128, 224, 245, ${clamp(alpha, 0, 1).toFixed(3)})`
          : `rgba(255, 212, 118, ${clamp(alpha, 0, 1).toFixed(3)})`
        ctx.lineWidth = Math.max(1.2, (1 - rp) * (r === 0 ? 5.5 : 3.2))
        ctx.shadowColor = r === 1 ? 'rgba(110, 210, 245, 0.8)' : 'rgba(255, 185, 78, 0.9)'
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.arc(mx, my, rad, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      // Bright sonic muzzle flash burst right as Captain Doggy barks!
      if (age < 0.7) {
        const fp = 1 - age / 0.7
        const fR = 26 + (1 - fp) * 75
        const fg = ctx.createRadialGradient(mx, my, 2, mx, my, fR)
        fg.addColorStop(0, `rgba(255, 252, 232, ${(fp * 0.92).toFixed(3)})`)
        fg.addColorStop(0.45, `rgba(248, 178, 76, ${(fp * 0.52).toFixed(3)})`)
        fg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = fg
        ctx.beginPath()
        ctx.arc(mx, my, fR, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()
  }

  _drawHorizonSmoke(ctx, W, H, t, storm, victory, barkFlash, stormBolt, kick) {
    ctx.save()
    for (let i = 0; i < 5; i++) {
      const p = this.smokePuffs[i]
      const px = (((p.x + t * p.speed) % 1.3) + 1.3) % 1.3 - 0.15
      const cx = px * W
      const cy = p.y * H + Math.sin(t * 0.55 + p.phase) * 7
      const rad = p.r * W * (0.85 + storm * 0.30 - victory * 0.15)
      const g = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad)
      const op = (0.18 + storm * 0.26) * (1.0 - victory * 0.45) + kick * 0.05
      const flashAdd = Math.round(barkFlash * 60 + stormBolt * 50)
      if (p.warm || victory > 0.35) {
        g.addColorStop(0, `rgba(${188 + flashAdd}, ${134 + flashAdd}, ${88}, ${(op * 0.65).toFixed(3)})`)
        g.addColorStop(0.55, `rgba(74, 58, 54, ${(op * 0.42).toFixed(3)})`)
      } else {
        g.addColorStop(0, `rgba(${104 + flashAdd}, ${124 + flashAdd}, ${146 + flashAdd}, ${(op * 0.55).toFixed(3)})`)
        g.addColorStop(0.55, `rgba(34, 44, 58, ${(op * 0.40).toFixed(3)})`)
      }
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, rad, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  _drawDebrisSea(ctx, W, H, t, storm, victory, barkFlash, kick) {
    if (!this.imgDebrisSea) return
    ctx.save()
    const seaH = H * (0.26 + storm * 0.025)
    const yBack = H - seaH * 1.04 + Math.sin(t * 0.85) * 4
    const yFront = H - seaH * 0.82 + Math.cos(t * 1.15) * 3 - kick * 3

    const scrollBack = ((t * (16 + storm * 12)) % W)
    ctx.globalAlpha = this.fade * 0.78
    ctx.drawImage(this.imgDebrisSea, -scrollBack, yBack, W + 4, seaH)
    ctx.drawImage(this.imgDebrisSea, W - scrollBack, yBack, W + 4, seaH)

    const scrollFront = ((t * -(24 + storm * 14)) % W + W) % W
    ctx.globalAlpha = this.fade * 0.96
    ctx.drawImage(this.imgDebrisSea, -scrollFront, yFront, W + 4, seaH * 0.95)
    ctx.drawImage(this.imgDebrisSea, W - scrollFront, yFront, W + 4, seaH * 0.95)
    ctx.restore()
  }

  // ===========================================================================
  // 8. TINY CAPTAIN DOGGY ON HIS FLOATING COZY DOG BED (5-ACT LIFE CYCLE!)
  //    Act 1 (Sleep) -> Act 2 (Wake hop!) -> Act 3 (Brave Bark!) -> Act 4 (Victor!) -> Act 5 (Back to Sleep!)
  // ===========================================================================
  _drawFloatingBedAndCaptainDoggy(
    ctx, W, H, t, tStory, bedX, bedY,
    isAwake, wakeUp, backToSleep, barkBurst, barkFlash, storm, victory, kick, snare
  ) {
    ctx.save()
    // MUCH SMALLER heroic proportion so the towering Debris Giants look truly colossal!
    const bedH = Math.min(H * 0.145, W * 0.115)
    const dogH = Math.min(H * 0.195, W * 0.145)

    // Levitation tilt & dreamy soft golden cloud cushion glowing right beneath the floating bed!
    const bedTilt = Math.sin(t * 0.82) * 0.042 + barkBurst * 0.04
    const hoverGlow = ctx.createRadialGradient(bedX, bedY + bedH * 0.18, bedH * 0.08, bedX, bedY + bedH * 0.15, bedH * 1.15)
    hoverGlow.addColorStop(0, `rgba(246, 186, 98, ${(0.34 + kick * 0.14 + barkFlash * 0.35 + victory * 0.18).toFixed(3)})`)
    hoverGlow.addColorStop(0.55, `rgba(182, 108, 62, ${(0.12 + victory * 0.10).toFixed(3)})`)
    hoverGlow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = hoverGlow
    ctx.beginPath()
    ctx.arc(bedX, bedY + bedH * 0.15, bedH * 1.15, 0, Math.PI * 2)
    ctx.fill()

    // Soft floating shadow cast downward onto the debris sea far below
    ctx.fillStyle = 'rgba(6, 6, 12, 0.34)'
    ctx.beginPath()
    ctx.ellipse(bedX, H * 0.86, bedH * 0.68, bedH * 0.12, 0, 0, Math.PI * 2)
    ctx.fill()

    // A. SLEEPING CAPTAIN DOGGY IN FLOATING BED (Acts 1 & 5!)
    const sleepVis = 1.0 - isAwake
    if (this.imgBedSleep && sleepVis > 0.01) {
      const sH = bedH * 1.24
      const sW = sH * (this.imgBedSleep.width / Math.max(1, this.imgBedSleep.height))
      // Cozy slow breathing rise & fall while fast asleep!
      const breath = 1.0 + Math.sin(t * 1.65) * 0.018
      ctx.save()
      ctx.globalAlpha = this.fade * sleepVis
      ctx.translate(bedX, bedY)
      ctx.rotate(bedTilt)
      ctx.scale(breath, 2.0 - breath)
      ctx.drawImage(this.imgBedSleep, -sW * 0.5, -sH * 0.55, sW, sH)
      ctx.restore()

      // Delicate rising golden starlight "z  z" dream motes floating gently above his sleeping captain hat!
      ctx.save()
      ctx.globalAlpha = this.fade * sleepVis * 0.78
      ctx.font = `600 ${Math.max(11, Math.round(bedH * 0.22))}px "Space Grotesk", sans-serif`
      ctx.textAlign = 'center'
      for (let z = 0; z < 3; z++) {
        const zp = (t * 0.26 + z * 0.33) % 1.0
        const zx = bedX + sW * 0.16 + zp * 24 + Math.sin(t * 2.1 + z * 2.0) * 5
        const zy = bedY - sH * 0.42 - zp * (bedH * 0.85)
        const za = Math.sin(zp * Math.PI) * 0.85
        ctx.fillStyle = `rgba(248, 224, 174, ${za.toFixed(3)})`
        ctx.shadowColor = 'rgba(238, 174, 88, 0.7)'
        ctx.shadowBlur = 8
        ctx.fillText(z === 0 ? 'Z' : 'z', zx, zy)
      }
      ctx.restore()
    }

    // B. AWAKE / BARKING / VICTORIOUS CAPTAIN DOGGY STANDING BRAVELY ON THE EMPTY FLOATING BED (Acts 2, 3, 4!)
    if (isAwake > 0.01) {
      // 1. Empty floating woven dog bed hovering right under his tiny paws!
      if (this.imgBedEmpty) {
        const eH = bedH * 1.08
        const eW = eH * (this.imgBedEmpty.width / Math.max(1, this.imgBedEmpty.height))
        ctx.save()
        ctx.globalAlpha = this.fade * isAwake
        ctx.translate(bedX, bedY + bedH * 0.06)
        ctx.rotate(bedTilt)
        ctx.drawImage(this.imgBedEmpty, -eW * 0.5, -eH * 0.52, eW, eH)
        ctx.restore()
      }

      // Little startled wake-up hop @ 0:30 AND proud bark-recoil jump during Act 3!
      const wakeHop = Math.sin(clamp((tStory - 29.5) / 1.4, 0, 1) * Math.PI) * dogH * 0.26
      const barkHop = barkBurst * dogH * 0.12
      const dogY = bedY - bedH * 0.16 - wakeHop - barkHop
      const dogTilt = bedTilt * 0.65 + (barkBurst * 0.10) + Math.sin(t * 1.8) * 0.025

      // 2. Alert heroic stance (between barks & during victory!)
      const heroAlpha = isAwake * (1.0 - barkBurst)
      if (this.imgDogHero && heroAlpha > 0.01) {
        const hH = dogH * (1.0 + kick * 0.022)
        const hW = hH * (this.imgDogHero.width / Math.max(1, this.imgDogHero.height))
        ctx.save()
        ctx.globalAlpha = this.fade * heroAlpha
        ctx.translate(bedX, dogY)
        ctx.rotate(dogTilt)
        // Face slightly left toward the colossal Central Giant!
        ctx.scale(-1, 1)
        ctx.drawImage(this.imgDogHero, -hW * 0.5, -hH * 0.78, hW, hH)
        ctx.restore()
      }

      // 3. FIERCE BRAVE BARKING POSE facing left & upward at the towering monsters!
      const barkAlpha = isAwake * barkBurst
      if (this.imgDogBark && barkAlpha > 0.01) {
        const bH = dogH * (1.04 + barkFlash * 0.06)
        const bW = bH * (this.imgDogBark.width / Math.max(1, this.imgDogBark.height))
        ctx.save()
        ctx.globalAlpha = this.fade * barkAlpha
        ctx.translate(bedX - barkBurst * 4, dogY - barkBurst * 3)
        ctx.rotate(dogTilt - 0.04)
        ctx.drawImage(this.imgDogBark, -bW * 0.5, -bH * 0.80, bW, bH)
        ctx.restore()
      }
    }

    ctx.restore()
  }

  _drawDebrisShards(ctx, W, H, t, layerIdx, storm, victory, kick, snare) {
    ctx.save()
    const speedMult = 0.85 + storm * 0.85 - victory * 0.25
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i]
      if (s.layer !== layerIdx) continue
      const prog = (s.phase + t * s.speed * speedMult) % 1.0
      const vortex = storm * Math.sin(prog * Math.PI * 2.2 + s.wobPhase) * 0.075
      const sx = (s.x0 + Math.sin(t * 0.9 + s.wobPhase) * s.swirlAmp + vortex) * W
      const sy = (0.94 - prog * 1.02) * H - kick * (2 + layerIdx * 3)
      const alpha = smoothstep(0.0, 0.14, prog) * (1.0 - smoothstep(0.84, 1.0, prog)) * (layerIdx === 0 ? 0.52 : 0.76)
      if (alpha < 0.02) continue

      const sz = s.size * (0.75 + layerIdx * 0.25) * (1 + snare * 0.10)
      ctx.save()
      ctx.globalAlpha = this.fade * alpha
      ctx.translate(sx, sy)
      ctx.rotate(t * s.spinSpeed + s.wobPhase)
      ctx.fillStyle = s.color
      if (s.shape === 0) {
        ctx.fillRect(-sz * 0.5, -sz * s.aspect * 0.5, sz, sz * s.aspect)
      } else if (s.shape === 1) {
        ctx.beginPath()
        ctx.moveTo(0, -sz * 0.6)
        ctx.lineTo(sz * 0.55, sz * 0.45)
        ctx.lineTo(-sz * 0.5, sz * 0.35)
        ctx.closePath()
        ctx.fill()
      } else {
        ctx.strokeStyle = s.color
        ctx.lineWidth = Math.max(1.3, sz * 0.25)
        ctx.beginPath()
        ctx.arc(0, 0, sz * 0.42, 0, Math.PI * 1.6)
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.restore()
  }
}
