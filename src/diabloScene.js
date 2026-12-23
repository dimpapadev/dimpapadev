// ============================================================================
// MAC MILLER — "DIABLO" (BLINKINK STOP-MOTION 3D PERSPECTIVE 5-ACT CINEMA)
//   True 3D perspective camera rig + stepped stop-motion cadence ("on twos")
//   using 100% physical miniature stop-motion photography assets:
//     • Giant razor-sharp circular cratered stop-motion moon
//     • Sculpted clay desert diorama & jagged rocky spire
//     • Pulled cotton-batting / wool stop-motion smoke plumes
//     • 6 handcrafted wooden/brass miniature props in a 3D helical vortex
//     • Miniature flying wrought-iron bed & tiny brave Captain Yorkie
//
//   ACT 1 (0:00 – 0:18) — Tiny Flying Iron Bed Drifts Out of Cosmic Dark Under the Moon
//   ACT 2 (0:18 – 0:44) — Colossal Debris Giants Loom Behind the Clay Crag; Doggy Wakes @ 0:28
//   ACT 3 (0:44 – 1:14) — Volumetric Acoustic Bark Blasts (4 Physical Shockwaves + Camera Recoil)
//   ACT 4 (1:14 – 1:38) — Ballistic Giant Collapse + Erupting Wool Smoke & 120 3D Tumbling Props
//   ACT 5 (1:38 – END)  — Moonlit Calm; Miniature Bed Recedes & Captain Doggy Sleeps Again
// ============================================================================

import flyingBedSleepSrc from './assets/diablo-flying-bed-sleep.webp'
import flyingBedEmptySrc from './assets/diablo-flying-bed-empty.webp'
import stopmoMoonSrc from './assets/diablo-stopmo-moon.webp'
import stopmoShipSrc from './assets/diablo-stopmo-ship.webp'
import pianoCaptainSrc from './assets/diablo-piano-captain.webp'
import stopmoSmokeSrc from './assets/diablo-stopmo-smoke.webp'
import prop0Src from './assets/diablo-prop-0.webp'
import prop1Src from './assets/diablo-prop-1.webp'
import prop2Src from './assets/diablo-prop-2.webp'
import prop3Src from './assets/diablo-prop-3.webp'
import prop4Src from './assets/diablo-prop-4.webp'
import prop5Src from './assets/diablo-prop-5.webp'
import captainDogHeroSrc from './assets/diablo-captain-dog.webp'
import captainDogBarkSrc from './assets/diablo-dog-bark.webp'
import giantMainSrc from './assets/diablo-giant-main.webp'
import giantSideSrc from './assets/diablo-giant-side.webp'

const BPM = 80
const BEAT_SEC = 60 / BPM
const BARK_CUES = [46.0, 55.0, 64.0, 71.5]
const FOCAL = 2.65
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

function loadImg(src, onReady) {
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => onReady(img)
  img.src = src
}

export class DiabloScene {
  constructor() {
    // Fixed crisp internal canvas resolution — NEVER mutated after CanvasTexture creation
    // (guarantees zero WebGL texSubImage2D border ghosting on any resize or viewport!)
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')
    this.w = CANVAS_W
    this.h = CANVAS_H
    this.canvas.width = this.w
    this.canvas.height = this.h
    this.winAspect = CANVAS_ASPECT

    this.active = false
    this.fade = 0
    this.seqElapsed = 0
    this.seaPhase = 0
    this.lastMs = performance.now()

    // Live lighting states exported to vistaMat
    this.dreamStorm = 0
    this.dreamFlash = 0
    this.dreamVictory = 0

    this.imgBedSleep = null
    this.imgBedEmpty = null
    this.imgMoon = null
    this.imgShip = null
    this.imgCaptain = null
    this.imgSmoke = null
    this.imgDogHero = null
    this.imgDogBark = null
    this.imgGiantMain = null
    this.imgGiantSide = null
    this.propImgs = [null, null, null, null, null, null]

    loadImg(flyingBedSleepSrc, (im) => { this.imgBedSleep = im })
    loadImg(flyingBedEmptySrc, (im) => { this.imgBedEmpty = im })
    loadImg(stopmoMoonSrc, (im) => { this.imgMoon = im })
    loadImg(stopmoShipSrc, (im) => { this.imgShip = im })
    loadImg(pianoCaptainSrc, (im) => { this.imgCaptain = im })
    loadImg(stopmoSmokeSrc, (im) => { this.imgSmoke = im })
    loadImg(captainDogHeroSrc, (im) => { this.imgDogHero = im })
    loadImg(captainDogBarkSrc, (im) => { this.imgDogBark = im })
    loadImg(giantMainSrc, (im) => { this.imgGiantMain = im })
    loadImg(giantSideSrc, (im) => { this.imgGiantSide = im })
    ;[prop0Src, prop1Src, prop2Src, prop3Src, prop4Src, prop5Src].forEach((src, i) => {
      loadImg(src, (im) => { this.propImgs[i] = im })
    })

    // 16 subtle, delicate 3D miniature wooden/brass props drifting tastefully in the distant vortex & outer margins
    // (small scale, zero screen clutter, strictly BEHIND the forefront bed & Captain Doggy!)
    this.vortexProps = Array.from({ length: 16 }, (_, i) => {
      const inLeftVortex = i < 11
      return {
        propIdx: i % 6,
        inLeftVortex,
        phase: (i * 0.091 + (i % 5) * 0.047) % 1.0,
        speed: inLeftVortex ? (0.056 + (i % 4) * 0.012) : (0.042 + (i % 3) * 0.010),
        baseX: inLeftVortex ? (-1.04 + ((i * 0.11) % 0.44)) : (0.68 + ((i * 0.16) % 0.30)),
        helixR: inLeftVortex ? (0.06 + (i % 3) * 0.032) : (0.035 + (i % 2) * 0.022),
        helixAngle: i * 1.47,
        helixSpeed: (i % 2 === 0 ? 1 : -1) * (0.68 + (i % 3) * 0.25),
        zBase: 2.45 + ((i * 0.23) % 1.35),
        baseScale: 9.5 + (i % 4) * 3.0,
        spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.78 + (i % 4) * 0.34),
        spinOffset: i * 1.13,
      }
    })

    // 48 restrained ballistic 3D wooden/brass props erupting at giant depth when the monsters shatter in Act 4
    this.collapseProps = Array.from({ length: 48 }, (_, i) => {
      const giantIdx = i % 3 // 0: main center-left, 1: right, 2: far left
      const gx = giantIdx === 0 ? -0.46 : giantIdx === 1 ? 0.68 : -0.82
      const gy = giantIdx === 0 ? -0.06 : giantIdx === 1 ? 0.02 : 0.06
      const gz = giantIdx === 0 ? 2.65 : giantIdx === 1 ? 2.85 : 3.25
      const ang = ((i * 137.5) % 360) * (Math.PI / 180)
      const spd = 0.20 + ((i * 29) % 100) / 100 * 0.38
      return {
        giantIdx,
        propIdx: i % 6,
        x0: gx + Math.cos(ang) * 0.14,
        y0: gy + (((i * 41) % 100) / 100 - 0.5) * 0.44,
        z0: gz + (((i * 17) % 100) / 100 - 0.5) * 0.25,
        vx: Math.cos(ang) * spd + (giantIdx === 1 ? 0.10 : -0.08),
        vy: -0.18 - (((i * 53) % 100) / 100) * 0.38,
        vz: (((i * 71) % 100) / 100 - 0.35) * 0.15,
        gravity: 0.52 + (i % 5) * 0.10,
        delay: ((i * 19) % 100) / 100 * 2.0,
        baseScale: 10.5 + (i % 4) * 3.2,
        spin: (i % 2 === 0 ? 1 : -1) * (1.5 + (i % 4) * 0.78),
      }
    })

    // 6 subtle atmospheric pulled cotton-wool background fog wisps drifting gently ACROSS the entire distant scene
    // STRICTLY BEHIND BOTH the towering Debris Giants AND the forefront Captain Doggy!
    this.woolClouds = [
      { x3: -1.05, y3: 0.28, z3: 3.45, size: 390, rot: -0.22, speed: 0.028, op: 0.24, left: true },
      { x3: -0.52, y3: 0.14, z3: 3.70, size: 420, rot: 0.14, speed: 0.022, op: 0.19, left: false },
      { x3: -0.02, y3: 0.22, z3: 3.85, size: 440, rot: -0.30, speed: 0.018, op: 0.17, left: false },
      { x3: 0.48, y3: 0.18, z3: 3.75, size: 410, rot: 0.26, speed: 0.020, op: 0.18, left: false },
      { x3: 0.96, y3: 0.26, z3: 3.55, size: 380, rot: -0.18, speed: 0.024, op: 0.20, left: false },
      { x3: -0.82, y3: -0.08, z3: 3.60, size: 340, rot: -0.36, speed: 0.030, op: 0.18, left: true },
    ]
  }

  reset() {
    this.seqElapsed = 0
    this.seaPhase = 0
    this.dreamStorm = 0
    this.dreamFlash = 0
    this.dreamVictory = 0
  }

  // Only record physical window aspect ratio so isotropic projection stays 100% undistorted on mobile & desktop!
  resize(winW, winH) {
    if (!winW || !winH) return
    this.winAspect = clamp(winW / Math.max(1, winH), 0.35, 3.2)
  }

  // Project true 3D scene point (x3, y3, z3) into 2D canvas coordinates with camera rig & aspect compensation
  _proj(x3, y3, z3, cam) {
    const dz = Math.max(0.45, z3 - cam.z)
    const pScale = (FOCAL * cam.zoom) / dz
    const sx = cam.vpX + (x3 - cam.x) * pScale * (this.h * 0.46) * cam.xComp
    const sy = cam.vpY + (y3 - cam.y) * pScale * (this.h * 0.46)
    return { x: sx, y: sy, s: pScale * cam.mobileScale, dz }
  }

  // Draw any aspect-sensitive sprite/circle isotropically so it NEVER squishes into ovals on mobile portrait!
  _drawIso(ctx, cx, cy, rot, cam, fn) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(cam.xComp, 1)
    if (rot) ctx.rotate(rot)
    fn()
    ctx.restore()
  }

  render({ isActive = false, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 2.4)
      this.seqElapsed += dt
    } else {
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

    const tStory = Math.max(songSec || 0, this.seqElapsed)
    const t = this.seqElapsed
    // Subtle stop-motion stepped time ("animated on twos" ~15fps blended with smooth motion for genuine tactile weight!)
    const tQuant = Math.floor(t * 15) / 15
    const tStop = t * 0.42 + tQuant * 0.58

    // 80 BPM laid-back jazz boom-bap groove
    const beatPos = (t / BEAT_SEC) % 1
    const snarePos = ((t + BEAT_SEC * 0.5) / BEAT_SEC) % 1
    const kick = Math.exp(-beatPos * 5.2) * 0.58 + Math.min(1, beatEnergy) * 0.44
    const snare = Math.exp(-snarePos * 6.5) * 0.42 + Math.min(1, beatEnergy) * 0.30

    // =========================================================================
    // 5-ACT BLINKINK STOP-MOTION CINEMA ENVELOPES
    // =========================================================================
    const stormIn = smoothstep(15.0, 29.0, tStory)
    const victoryDawn = smoothstep(74.5, 95.0, tStory)
    const stormLevel = clamp(stormIn * (1.0 - victoryDawn * 0.88), 0, 1)

    const giantsRise = smoothstep(18.0, 34.0, tStory)
    const collapseRight = smoothstep(71.8, 83.5, tStory)
    const collapseLeft = smoothstep(74.8, 86.5, tStory)
    const collapseMain = smoothstep(77.5, 91.5, tStory)

    const wakeUp = smoothstep(27.5, 30.8, tStory)
    const backToSleep = smoothstep(97.5, 103.5, tStory)
    const isAwake = clamp(wakeUp * (1.0 - backToSleep), 0, 1)

    // Evaluate active volumetric bark shockwaves (ZERO cartoon rings!)
    let barkBurst = 0
    let barkFlash = 0
    let barkWaveAge = -1
    let barkWaveStrength = 0
    for (let i = 0; i < BARK_CUES.length; i++) {
      const age = tStory - BARK_CUES[i]
      if (age >= -0.22 && age < 3.6) {
        const poseEnv = smoothstep(-0.20, 0.14, age) * (1.0 - smoothstep(1.85, 2.85, age))
        barkBurst = Math.max(barkBurst, poseEnv)
        if (age >= 0 && age < 2.6) {
          const isFinal = i === BARK_CUES.length - 1
          const fl = Math.exp(-age * 3.1) * (isFinal ? 1.25 : 0.90)
          if (fl > barkFlash) {
            barkFlash = fl
            barkWaveAge = age
            barkWaveStrength = isFinal ? 1.3 : 1.0
          }
        }
      }
    }

    // Subtle organic chiaroscuro storm lightning pulses during Acts 2 & 3
    const boltCycle = Math.floor(t * 0.68)
    const boltSeed = Math.abs(Math.sin(boltCycle * 127.1 + 19.3) * 43758.5453) % 1
    const boltLocal = (t * 0.68) - boltCycle
    const stormBolt = stormLevel * (boltSeed > 0.60 ? Math.exp(-boltLocal * 10.5) * 0.85 : 0)

    this.dreamStorm = stormLevel
    this.dreamFlash = clamp(Math.max(stormBolt, barkFlash), 0, 1)
    this.dreamVictory = victoryDawn

    // Smoothly integrated wave phase so storm swell transitions NEVER snap or fast-forward!
    this.seaPhase += dt * (1.15 + stormLevel * 0.92 - victoryDawn * 0.28)

    // =========================================================================
    // TRUE 3D CINEMATOGRAPHY CAMERA RIG (Dolly, Handheld Drift, Bark Recoil!)
    // =========================================================================
    const isPortrait = this.winAspect < 0.92
    const xComp = clamp(CANVAS_ASPECT / this.winAspect, 0.72, 3.95)
    const mobileScale = isPortrait ? clamp(0.46 + (this.winAspect - 0.35) * 0.42, 0.46, 0.76) : 1.0

    // Slow intentional dolly-in as giants appear, slight dramatic pullback for victory calm
    const dollyZoom = 0.96 + smoothstep(0, 32, tStory) * 0.08 - smoothstep(82, 108, tStory) * 0.06
    const shakeAmp = barkFlash * 10.5 + stormBolt * 3.5
    const shakeX = Math.sin(t * 54.0) * shakeAmp
    const shakeY = Math.cos(t * 47.0 + 1.1) * shakeAmp * 0.65

    const cam = {
      x: Math.sin(t * 0.14) * 0.055 - stormLevel * 0.025,
      y: Math.cos(t * 0.11) * 0.025 - giantsRise * 0.03 * (1 - victoryDawn),
      z: -0.15 + Math.sin(t * 0.09) * 0.08,
      zoom: dollyZoom,
      vpX: W * 0.50 + shakeX,
      vpY: H * 0.56 + shakeY,
      xComp,
      mobileScale,
      isPortrait,
    }

    // =========================================================================
    // FOREFRONT HERO — TINY CAPTAIN YORKIE & MINIATURE FLYING IRON BED!
    //   The dog is the STAR OF THE SHOW: framed cleanly in the dark starry sky
    //   foreground (z = 1.48..1.72), centered just left of the craggy spire so
    //   his silhouette & flying bed pop crisply against the pitch-black cosmos
    //   with ALL background fog, distant monsters, and vortex debris behind him!
    // =========================================================================
    const approachZ = 1.72 - smoothstep(0, 24, tStory) * 0.22 + smoothstep(92, 114, tStory) * 0.18
    const bedX3 = -0.02 + Math.sin(tStop * 0.28) * 0.075 + Math.cos(tStop * 0.15) * 0.03 - isAwake * 0.02
    const bedY3 = 0.15 + Math.sin(tStop * 0.54) * 0.030 - isAwake * 0.025
    const bedZ3 = approachZ + Math.sin(tStop * 0.20) * 0.04
    const bedP = this._proj(bedX3, bedY3, bedZ3, cam)

    // Goldilocks forefront hero scale (~228–244px bed + crisp ~112px Captain Yorkie) — star of the show!
    const bedW = 148 * bedP.s
    const dogH = bedW * 0.48 // Bold, unmistakably readable tiny Captain Yorkie at forefront, dwarfed ~4x by towering giants behind!
    const bedTilt = -0.062 + Math.sin(tStop * 0.44) * 0.026 + Math.cos(tStop * 0.24) * 0.012 + barkBurst * 0.028

    // Exact muzzle origin of tiny Captain Doggy in screen coords
    const muzzleX = bedP.x - dogH * 0.16 * xComp
    const muzzleY = bedP.y - bedW * 0.13 - dogH * 0.58

    ctx.save()
    ctx.globalAlpha = this.fade

    // 1. DEEPEST COSMOS: Giant razor-sharp circular cratered moon + subtle chiaroscuro moonlight
    this._drawStopMoMoon(ctx, W, H, t, cam, stormLevel, victoryDawn, stormBolt, barkFlash, kick, bedP)

    // 2. SUBTLE BACKGROUND FOG: Low-opacity cotton-wool mist drifting gently ACROSS the entire distant scene
    //    STRICTLY BEHIND BOTH the Debris Giants AND the forefront Captain Doggy!
    this._drawWoolSmokePlumes(ctx, tStop, cam, 2.0, 9.0, stormLevel, victoryDawn, barkFlash, stormBolt, barkWaveAge)

    // 3. SUBTLE DISTANT 3D MINIATURE PROPS (16 delicate props strictly along far-left/right background depth!)
    this._drawVortexProps(ctx, tStop, cam, 2.0, 9.0, stormLevel, victoryDawn, barkWaveAge, barkWaveStrength, bedP, snare)

    // 4. COLOSSAL BALLOONERISM DEBRIS GIANTS — 100% CRISP & UNOBSTRUCTED IN FRONT OF THE BACKGROUND FOG!
    if (giantsRise > 0.005 && (collapseMain < 0.99 || collapseRight < 0.99 || collapseLeft < 0.99)) {
      this._drawDebrisGiants(
        ctx, W, H, t, tStop, tStory, cam, giantsRise,
        { main: collapseMain, right: collapseRight, left: collapseLeft },
        stormLevel, barkFlash, stormBolt, kick
      )
    }

    // 5. ANIMATED STYLIZED BLINKINK CARTOON/STOP-MOTION SEA + SAILING SHIP + PIANO-BODY SEA CAPTAIN!
    //    Replaces the moon-rock floor with 5 depth-layered rolling waves sandwiching the pitching wooden ship!
    this._drawAnimatedSeaAndShip(ctx, W, H, t, tStop, cam, stormLevel, victoryDawn, barkFlash, stormBolt, kick)

    // 6. BALLISTIC 3D COLLAPSE DEBRIS AT GIANT DEPTH (Act 4 monster shatter — strictly behind the forefront dog!)
    if (tStory > 71.2 && tStory < 99.0) {
      this._drawCollapseExplosion(ctx, tStory, tStop, cam, kick)
    }

    // 7. VOLUMETRIC ACOUSTIC BARK BLAST SHOOTING FROM FOREFRONT CAPTAIN DOGGY TOWARD THE TOWERS!
    if (barkWaveAge >= 0 && barkWaveAge < 2.6) {
      this._drawAcousticBarkBlast(ctx, W, H, barkWaveAge, barkWaveStrength, muzzleX, muzzleY, cam)
    }

    // 8. FOREFRONT STAR OF THE SHOW — MINIATURE FLYING WROUGHT-IRON BED + TINY CAPTAIN YORKIE (100% UNOBSTRUCTED!)
    this._drawMiniatureBedAndDoggy(
      ctx, t, tStop, tStory, cam, bedP, bedW, bedTilt, dogH,
      isAwake, barkBurst, barkFlash, stormLevel, victoryDawn, kick
    )

    // 11. SOFT FEATHERED ATMOSPHERIC FLASH (ZERO full-rect box borders — strictly radial feathered light!)
    if (barkFlash > 0.04 || stormBolt > 0.06) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      if (barkFlash > 0.04) {
        const bg = ctx.createRadialGradient(muzzleX, muzzleY, 8, muzzleX, muzzleY, Math.min(W, H) * 0.62)
        bg.addColorStop(0, `rgba(255, 240, 204, ${(barkFlash * 0.30).toFixed(3)})`)
        bg.addColorStop(0.45, `rgba(220, 152, 74, ${(barkFlash * 0.12).toFixed(3)})`)
        bg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.arc(muzzleX, muzzleY, Math.min(W, H) * 0.62, 0, Math.PI * 2)
        ctx.fill()
      }
      if (stormBolt > 0.06) {
        const sg = ctx.createRadialGradient(W * 0.32, H * 0.25, 10, W * 0.32, H * 0.25, Math.min(W, H) * 0.68)
        sg.addColorStop(0, `rgba(196, 220, 255, ${(stormBolt * 0.20).toFixed(3)})`)
        sg.addColorStop(0.6, `rgba(128, 162, 214, ${(stormBolt * 0.08).toFixed(3)})`)
        sg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.arc(W * 0.32, H * 0.25, Math.min(W, H) * 0.68, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    ctx.restore()
    return true
  }

  // ===========================================================================
  // 1. GIANT TRUE-CIRCULAR CRATERED STOP-MOTION MOON + SUBTLE CHIAROSCURO BEAM
  // ===========================================================================
  _drawStopMoMoon(ctx, W, H, t, cam, storm, victory, stormBolt, barkFlash, kick, bedP) {
    const moonX = W * (cam.isPortrait ? 0.72 : 0.79) + Math.sin(t * 0.07) * 18 - cam.x * 48
    const moonY = H * (cam.isPortrait ? 0.20 : 0.25) + Math.cos(t * 0.09) * 10 - cam.y * 36
    const moonD = (cam.isPortrait ? 215 : 272) * cam.mobileScale * (0.98 + cam.zoom * 0.02)

    ctx.save()
    // Subtle cold-silver / warm-victory lunar corona strictly hugging the moon sphere (isotropic circle!)
    this._drawIso(ctx, moonX, moonY, 0, cam, () => {
      const aura = ctx.createRadialGradient(-moonD * 0.14, 0, moonD * 0.34, 0, 0, moonD * 1.12)
      aura.addColorStop(0, victory > 0.3
        ? `rgba(242, 206, 146, ${(0.22 + kick * 0.08 + victory * 0.14).toFixed(3)})`
        : `rgba(164, 194, 228, ${(0.20 + kick * 0.07 + stormBolt * 0.12).toFixed(3)})`)
      aura.addColorStop(0.55, `rgba(82, 114, 152, ${(0.06 + kick * 0.03).toFixed(3)})`)
      aura.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(0, 0, moonD * 1.12, 0, Math.PI * 2)
      ctx.fill()

      if (this.imgMoon) {
        ctx.rotate(Math.sin(t * 0.06) * 0.035)
        ctx.drawImage(this.imgMoon, -moonD * 0.5, -moonD * 0.5, moonD, moonD)
      }
    })

    // Subtle atmospheric chiaroscuro shaft grazing from moon toward the miniature bed & clay spire
    ctx.globalCompositeOperation = 'lighter'
    const beamG = ctx.createLinearGradient(moonX, moonY, bedP.x - W * 0.10, H * 0.88)
    const beamA = 0.052 + kick * 0.025 + victory * 0.065 + barkFlash * 0.055
    beamG.addColorStop(0, victory > 0.35
      ? `rgba(242, 192, 118, ${(beamA * 1.15).toFixed(3)})`
      : `rgba(170, 198, 228, ${(beamA * 1.05).toFixed(3)})`)
    beamG.addColorStop(0.58, `rgba(128, 156, 192, ${(beamA * 0.32).toFixed(3)})`)
    beamG.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = beamG
    ctx.beginPath()
    ctx.moveTo(moonX - moonD * 0.28 * cam.xComp, moonY - moonD * 0.05)
    ctx.lineTo(moonX + moonD * 0.16 * cam.xComp, moonY + moonD * 0.24)
    ctx.lineTo(bedP.x + W * 0.12, H * 0.92)
    ctx.lineTo(bedP.x - W * 0.26, H * 0.92)
    ctx.closePath()
    ctx.fill()

    // Sparse natural branching lightning crackling high in the dark storm clouds (Acts 2 & 3 only)
    if (stormBolt > 0.18) {
      const boltCycle = Math.floor(t * 0.68)
      const bx = W * (0.18 + ((boltCycle * 37) % 44) / 100)
      ctx.strokeStyle = `rgba(218, 232, 255, ${(stormBolt * 0.78).toFixed(3)})`
      ctx.shadowColor = 'rgba(130, 178, 245, 0.85)'
      ctx.shadowBlur = 14
      ctx.lineWidth = 1.6
      ctx.beginPath()
      let cx = bx
      let cy = H * 0.04
      ctx.moveTo(cx, cy)
      for (let seg = 1; seg <= 8; seg++) {
        cx += Math.sin(boltCycle * 11.3 + seg * 7.7) * W * 0.028
        cy = H * 0.04 + (seg / 8) * H * 0.56
        ctx.lineTo(cx, cy)
        if (seg === 3 || seg === 5) {
          ctx.moveTo(cx, cy)
          ctx.lineTo(cx + (seg === 3 ? -W * 0.04 : W * 0.045), cy + H * 0.10)
          ctx.moveTo(cx, cy)
        }
      }
      ctx.stroke()
    }
    ctx.restore()
  }

  // ===========================================================================
  // 3. COLOSSAL DEBRIS GIANTS WITH HEAVY BALLISTIC GRAVITY COLLAPSE (ZERO SLICING!)
  // ===========================================================================
  _drawDebrisGiants(ctx, W, H, t, tStop, tStory, cam, giantsRise, collapses, storm, barkFlash, stormBolt, kick) {
    const riseEase = giantsRise * giantsRise * (3 - 2 * giantsRise)
    // Heavy low-frequency stop-motion recoil when struck by an acoustic bark blast!
    let hitRecoil = 0
    for (let i = 0; i < BARK_CUES.length; i++) {
      const age = tStory - (BARK_CUES[i] + 0.28)
      if (age > 0 && age < 1.9) {
        hitRecoil = Math.max(hitRecoil, Math.exp(-age * 2.4) * Math.sin(age * 11.5))
      }
    }

    const drawGiant = (img, x3, y3, z3, baseH, flipX, baseAlpha, colP, fallDir, phase) => {
      if (!img || colP >= 0.99) return
      // Ballistic gravity fall: giant leans violently backward & sinks behind the clay ridge!
      const colAccel = colP * colP * colP
      const p = this._proj(
        x3 + fallDir * colAccel * 0.24 + Math.sin(tStop * 0.22 + phase) * 0.025,
        y3 + (1 - riseEase) * 0.92 + colAccel * 1.05,
        z3 + colAccel * 0.45,
        cam
      )
      const gH = baseH * p.s * (1 + kick * 0.008)
      const gW = gH * (img.width / Math.max(1, img.height))
      const sway = Math.sin(tStop * 0.30 + phase) * 0.018
      const recoilTilt = -fallDir * hitRecoil * 0.065 * (1 - colP)
      const fallTilt = fallDir * (colP * colP) * 0.72 + recoilTilt + sway
      const shudderX = (Math.abs(hitRecoil) * 6.5 + colP * (1 - colP) * 9.0) * Math.sin(tStop * 32.0 + phase)

      ctx.save()
      ctx.globalAlpha = this.fade * baseAlpha * (1 - smoothstep(0.58, 0.98, colP))

      // Dramatic chiaroscuro rim backlight behind the colossal silhouette!
      this._drawIso(ctx, p.x + shudderX, p.y, 0, cam, () => {
        const glowA = (0.18 + storm * 0.14 + barkFlash * 0.34 + stormBolt * 0.26) * (1 - colAccel)
        const bg = ctx.createRadialGradient(0, -gH * 0.1, gW * 0.05, 0, 0, gH * 0.56)
        bg.addColorStop(0, barkFlash > 0.12
          ? `rgba(255, 224, 152, ${glowA.toFixed(3)})`
          : `rgba(182, 74, 42, ${glowA.toFixed(3)})`)
        bg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.arc(0, 0, gH * 0.56, 0, Math.PI * 2)
        ctx.fill()
      })

      // Render giant pivoting around its base (feet planted behind the sculpted clay ridge!)
      this._drawIso(ctx, p.x + shudderX, p.y + gH * 0.42, fallTilt, cam, () => {
        if (flipX) ctx.scale(-1, 1)
        ctx.drawImage(img, -gW * 0.5, -gH * 0.92, gW, gH)
      })
      ctx.restore()
    }

    // Distant left giant, looming right giant, and colossal central-left Balloonerism giant (strictly background depth behind clay ridge & forefront dog!)
    drawGiant(this.imgGiantSide, -0.84, 0.14, 3.25, 450, true, riseEase * 0.58, collapses.left, -1, 1.1)
    drawGiant(this.imgGiantSide, 0.74, 0.12, 2.95, 470, false, riseEase * 0.76, collapses.right, 1, 2.4)
    drawGiant(this.imgGiantMain, -0.48, 0.08, 2.65, 520, false, riseEase * 0.90, collapses.main, -1, 0.2)
  }

  // ===========================================================================
  // 5. ANIMATED STYLIZED BLINKINK SEA WAVES + PITCHING WOODEN SHIP + PIANO CAPTAIN!
  //    5 depth-layered rolling cartoon/stop-motion waves sandwiching the handcrafted
  //    wooden sailing ship & Wooden Piano-Body Sea Captain riding the swells!
  // ===========================================================================
  _evalWaveY(u, layerIdx, phase, ampScale, H) {
    const baseFrac = [0.745, 0.785, 0.828, 0.878, 0.935][layerIdx]
    const dir = layerIdx % 2 === 0 ? 1 : -0.82
    const freq = 5.4 - layerIdx * 0.55
    const amp = (9.5 + layerIdx * 4.4) * ampScale
    const ph = phase * (0.72 + layerIdx * 0.22) * dir + layerIdx * 1.93
    const s1 = Math.sin(u * Math.PI * 2 * freq * 0.34 + ph)
    // Crisp stylized scalloped cartoon/stop-motion wave crest (broad rounded troughs, sculpted curling peaks!)
    const crest = Math.pow(0.5 + 0.5 * s1, 1.55) * 2.0 - 1.0
    const s2 = Math.sin(u * Math.PI * 2 * freq * 0.62 - ph * 1.18 + layerIdx) * 0.34
    const chop = Math.cos(u * Math.PI * 2 * (freq * 1.15) + ph * 0.75) * 0.14
    return H * baseFrac - (crest * 0.74 + s2 * 0.26 + chop) * amp
  }

  _drawWaveLayer(ctx, W, H, layerIdx, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick) {
    const steps = 64
    const topPts = []
    for (let s = 0; s <= steps; s++) {
      const u = s / steps
      const x = u * W
      const y = this._evalWaveY(u, layerIdx, phase, ampScale, H)
      topPts.push([x, y])
    }

    // Rich Blinkink nocturnal deep-indigo / petrol-teal gradient darkening gracefully toward foreground!
    const layerT = layerIdx / 4
    const minY = H * (0.71 + layerT * 0.18)
    const g = ctx.createLinearGradient(0, minY, 0, H)
    const flashLift = Math.round(barkFlash * 32 + stormBolt * 28)
    const vicWarm = Math.round(victory * 24)
    const rTop = clamp(Math.round(18 - layerT * 10 + vicWarm + flashLift * 0.65), 4, 140)
    const gTop = clamp(Math.round(42 - layerT * 20 + vicWarm * 0.55 + flashLift * 0.75), 10, 165)
    const bTop = clamp(Math.round(68 - layerT * 28 - vicWarm * 0.25 + flashLift * 0.95), 18, 200)
    const rBot = clamp(Math.round(5 - layerT * 2 + vicWarm * 0.2), 2, 40)
    const gBot = clamp(Math.round(13 - layerT * 5 + vicWarm * 0.15), 5, 55)
    const bBot = clamp(Math.round(25 - layerT * 10), 10, 80)

    g.addColorStop(0, `rgba(${rTop}, ${gTop}, ${bTop}, ${(0.88 + layerT * 0.10).toFixed(2)})`)
    g.addColorStop(0.55, `rgba(${Math.round((rTop + rBot) * 0.5)}, ${Math.round((gTop + gBot) * 0.5)}, ${Math.round((bTop + bBot) * 0.5)}, 0.95)`)
    g.addColorStop(1, `rgba(${rBot}, ${gBot}, ${bBot}, 0.99)`)

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(0, H + 4)
    for (let s = 0; s <= steps; s++) {
      ctx.lineTo(topPts[s][0], topPts[s][1])
    }
    ctx.lineTo(W, H + 4)
    ctx.closePath()
    ctx.fillStyle = g
    ctx.fill()

    // Crisp stylized painted cartoon/stop-motion curling foam rim along each rolling wave crest!
    const crestOp = (0.34 + layerT * 0.26 + storm * 0.16 + kick * 0.10 + barkFlash * 0.22 + stormBolt * 0.20)
    const moonX = W * (cam.isPortrait ? 0.72 : 0.79)
    const rimGrad = ctx.createLinearGradient(0, minY, W, minY)
    const rimColBase = victory > 0.35
      ? `rgba(240, 204, 148, ${(crestOp * 0.62).toFixed(3)})`
      : `rgba(146, 190, 224, ${(crestOp * 0.58).toFixed(3)})`
    const rimColMoon = victory > 0.35
      ? `rgba(255, 232, 186, ${clamp(crestOp * 1.15, 0, 0.95).toFixed(3)})`
      : `rgba(214, 236, 255, ${clamp(crestOp * 1.12, 0, 0.92).toFixed(3)})`
    const mStop = clamp(moonX / W, 0.15, 0.88)
    rimGrad.addColorStop(0, rimColBase)
    rimGrad.addColorStop(Math.max(0.02, mStop - 0.18), rimColBase)
    rimGrad.addColorStop(mStop, rimColMoon)
    rimGrad.addColorStop(Math.min(0.98, mStop + 0.18), rimColBase)
    rimGrad.addColorStop(1, rimColBase)

    ctx.strokeStyle = rimGrad
    ctx.lineWidth = 2.0 + layerT * 1.8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (let s = 0; s <= steps; s++) {
      if (s === 0) ctx.moveTo(topPts[s][0], topPts[s][1] + 0.8)
      else ctx.lineTo(topPts[s][0], topPts[s][1] + 0.8)
    }
    ctx.stroke()

    // Subtle secondary dark-ink shadow crease tucked just under the painted crest (classic stop-motion wave relief!)
    ctx.strokeStyle = `rgba(3, 9, 18, ${(0.42 + layerT * 0.22).toFixed(2)})`
    ctx.lineWidth = 1.6 + layerT * 1.2
    ctx.beginPath()
    for (let s = 0; s <= steps; s++) {
      if (s === 0) ctx.moveTo(topPts[s][0], topPts[s][1] + 4.5 + layerT * 2.5)
      else ctx.lineTo(topPts[s][0], topPts[s][1] + 4.5 + layerT * 2.5)
    }
    ctx.stroke()

    // Shimmering vertical silver moonlight reflection ribbons glancing off the rolling dark water below the moon!
    if (layerIdx >= 1) {
      const mIdx = clamp(Math.round(mStop * steps), 2, steps - 2)
      const mx = topPts[mIdx][0]
      const my = topPts[mIdx][1]
      const rw = (36 + layerT * 78) * (1 + storm * 0.22)
      const rg = ctx.createRadialGradient(mx, my + 10, 4, mx, my + 12, rw)
      rg.addColorStop(0, victory > 0.35
        ? `rgba(255, 224, 162, ${(0.22 + kick * 0.08).toFixed(3)})`
        : `rgba(196, 224, 250, ${(0.24 + kick * 0.08 + stormBolt * 0.14).toFixed(3)})`)
      rg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = rg
      ctx.fillRect(mx - rw, my, rw * 2, 22 + layerT * 12)
    }
    ctx.restore()
  }

  _drawAnimatedSeaAndShip(ctx, W, H, t, tStop, cam, storm, victory, barkFlash, stormBolt, kick) {
    const phase = this.seaPhase
    const ampScale = 0.86 + storm * 0.58 - victory * 0.16 + kick * 0.08

    // 1. BACK SEA LAYERS (0 & 1) — behind the sailing ship!
    this._drawWaveLayer(ctx, W, H, 0, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick)
    this._drawWaveLayer(ctx, W, H, 1, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick)

    // 2. HANDCRAFTED BLINKINK WOODEN SAILING SHIP + WOODEN PIANO-BODY SEA CAPTAIN RIDING WAVE LAYER 2!
    if (this.imgShip) {
      // Keep the sailing ship framed cleanly in the right bay (0.79 ± 0.03) so Piano Captain NEVER overlaps the forefront bed!
      const shipU = (cam.isPortrait ? 0.72 : 0.795) + Math.sin(tStop * 0.14) * 0.032
      const shipX = shipU * W - cam.x * 48
      const du = 0.028
      const yC = this._evalWaveY(shipU, 2, phase, ampScale, H)
      const yL = this._evalWaveY(clamp(shipU - du, 0.01, 0.99), 2, phase, ampScale, H)
      const yR = this._evalWaveY(clamp(shipU + du, 0.01, 0.99), 2, phase, ampScale, H)
      // Real buoyant wave pitch locked strictly to the rolling ocean slope!
      const slopeAngle = Math.atan2(yR - yL, (du * 2) * W)
      const shipPitch = clamp(slopeAngle * 1.15 + Math.sin(tStop * 0.85) * 0.025, -0.26, 0.26)

      const shipW = (cam.isPortrait ? 205 : 292) * cam.mobileScale
      const shipH = shipW * (this.imgShip.height / Math.max(1, this.imgShip.width))
      // Sit the hull physically IN Wave Layer 2 so Wave Layers 2..4 lap cleanly over the lower keel!
      const shipY = yC - shipH * 0.26

      ctx.save()
      ctx.globalAlpha = this.fade * 0.98
      this._drawIso(ctx, shipX, shipY, shipPitch, cam, () => {
        // Subtle moonlight & warm flash backlight hugging the wooden ship silhouette
        const sGlow = ctx.createRadialGradient(0, -shipH * 0.05, shipW * 0.08, 0, 0, shipW * 0.65)
        sGlow.addColorStop(0, barkFlash > 0.12
          ? `rgba(255, 224, 152, ${(0.22 + barkFlash * 0.24).toFixed(3)})`
          : `rgba(148, 192, 228, ${(0.14 + stormBolt * 0.18 + victory * 0.10).toFixed(3)})`)
        sGlow.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = sGlow
        ctx.beginPath()
        ctx.arc(0, 0, shipW * 0.65, 0, Math.PI * 2)
        ctx.fill()

        // A. Draw the Wooden Piano-Body Sea Captain standing firmly INSIDE the center-left deck, leaning out & gesturing!
        if (this.imgCaptain) {
          const capH = shipH * 0.58
          const capW = capH * (this.imgCaptain.width / Math.max(1, this.imgCaptain.height))
          // Subtle 80 BPM captain groove sway & dramatic reach toward Captain Doggy!
          const capSway = Math.sin(tStop * 1.65) * 0.06 + barkFlash * 0.08
          const capX = -shipW * 0.11
          const capY = shipH * 0.21
          ctx.save()
          ctx.translate(capX, capY)
          ctx.rotate(capSway)
          // Draw Piano Captain facing left toward Captain Doggy & the towering Debris Giants!
          ctx.drawImage(this.imgCaptain, -capW * 0.5, -capH * 0.88, capW, capH)
          ctx.restore()
        }

        // B. Draw the handcrafted wooden ship hull, mast, wheel & rigging (gunwale rail cleanly overlaps Captain's lower legs!)
        ctx.drawImage(this.imgShip, -shipW * 0.5, -shipH * 0.5, shipW, shipH)

        // Re-overlay the Piano Captain's upper torso, piano keys, head, pipe & reaching white glove OVER the gunwale rail
        if (this.imgCaptain) {
          const capH = shipH * 0.58
          const capW = capH * (this.imgCaptain.width / Math.max(1, this.imgCaptain.height))
          const capSway = Math.sin(tStop * 1.65) * 0.06 + barkFlash * 0.08
          const capX = -shipW * 0.11
          const capY = shipH * 0.21
          ctx.save()
          ctx.translate(capX, capY)
          ctx.rotate(capSway)
          const srcH = Math.round(this.imgCaptain.height * 0.62)
          ctx.drawImage(
            this.imgCaptain,
            0, 0, this.imgCaptain.width, srcH,
            -capW * 0.5, -capH * 0.88, capW, capH * 0.62
          )
          ctx.restore()
        }
      })
      ctx.restore()
    }

    // 3. WATERLINE & FOREGROUND ROLLING WAVES (Layers 2, 3, 4) — lapping physically IN FRONT of the ship's keel!
    this._drawWaveLayer(ctx, W, H, 2, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick)
    this._drawWaveLayer(ctx, W, H, 3, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick)
    this._drawWaveLayer(ctx, W, H, 4, phase, ampScale, cam, storm, victory, barkFlash, stormBolt, kick)
  }

  // ===========================================================================
  // 2. SUBTLE BACKGROUND ATMOSPHERIC COTTON-WOOL FOG DRIFTING ACROSS THE SCENE
  //    Strictly behind BOTH the towering Debris Giants AND the forefront dog!
  // ===========================================================================
  _drawWoolSmokePlumes(ctx, tStop, cam, zMin, zMax, storm, victory, barkFlash, stormBolt, barkWaveAge) {
    if (!this.imgSmoke) return
    ctx.save()
    for (let i = 0; i < this.woolClouds.length; i++) {
      const c = this.woolClouds[i]
      if (c.z3 < zMin || c.z3 >= zMax) continue
      // Slow, tranquil horizontal atmospheric drift across the dark cosmos
      const driftX = Math.sin(tStop * 0.16 + i * 1.3) * 0.16
      const driftY = Math.cos(tStop * 0.14 + i * 0.9) * 0.05
      const p = this._proj(c.x3 + driftX, c.y3 + driftY, c.z3, cam)
      const sz = c.size * p.s * (0.95 + storm * 0.14)
      const alpha = c.op * (0.78 + storm * 0.24 - victory * 0.18 + barkFlash * 0.16 + stormBolt * 0.14)
      if (alpha < 0.015) continue

      ctx.globalAlpha = this.fade * clamp(alpha, 0, 0.34)
      this._drawIso(ctx, p.x, p.y, c.rot + Math.sin(tStop * 0.18 + i) * 0.05, cam, () => {
        ctx.drawImage(this.imgSmoke, -sz * 0.5, -sz * 0.5, sz, sz)
      })
    }
    ctx.restore()
  }

  // ===========================================================================
  // 6. BALLISTIC 3D MONSTER COLLAPSE EXPLOSION (48 WOODEN PROPS + SUBTLE DUST!)
  // ===========================================================================
  _drawCollapseExplosion(ctx, tStory, tStop, cam, kick) {
    const startTimes = [77.5, 71.8, 74.8]
    const giantOrigins = [
      { x3: -0.46, y3: 0.24, z3: 2.65 },
      { x3: 0.72, y3: 0.26, z3: 2.95 },
      { x3: -0.84, y3: 0.28, z3: 3.25 },
    ]

    // A. Restrained low-horizon dust puff rising cleanly at the collapsing giants' base (NEVER covers sky/moon/dog!)
    if (this.imgSmoke) {
      ctx.save()
      for (let g = 0; g < 3; g++) {
        const age = tStory - startTimes[g]
        if (age < 0 || age > 8.5) continue
        const env = smoothstep(0, 0.8, age) * (1 - smoothstep(4.0, 8.5, age))
        const o = giantOrigins[g]
        const p = this._proj(o.x3, o.y3 - age * 0.025, o.z3 + 0.15, cam)
        const sz = (190 + age * 24) * p.s
        ctx.globalAlpha = this.fade * env * 0.28
        this._drawIso(ctx, p.x, p.y, (g === 1 ? 0.3 : -0.25) + age * 0.04, cam, () => {
          ctx.drawImage(this.imgSmoke, -sz * 0.5, -sz * 0.5, sz, sz)
        })
      }
      ctx.restore()
    }

    // B. 115 real photographed wooden/brass stop-motion props bursting out under true 3D ballistic gravity!
    ctx.save()
    for (let i = 0; i < this.collapseProps.length; i++) {
      const c = this.collapseProps[i]
      const img = this.propImgs[c.propIdx]
      if (!img) continue
      const age = tStory - (startTimes[c.giantIdx] + c.delay)
      if (age <= 0 || age > 7.8) continue
      const ageStep = Math.floor(age * 15) / 15 * 0.55 + age * 0.45
      const pFrac = age / 7.8

      const x3 = c.x0 + c.vx * ageStep
      const y3 = c.y0 + c.vy * ageStep + 0.5 * c.gravity * ageStep * ageStep
      const z3 = Math.max(2.25, c.z0 + c.vz * ageStep)
      const p = this._proj(x3, y3, z3, cam)
      if (p.y > this.h + 120 || p.x < -140 || p.x > this.w + 140) continue

      const alpha = smoothstep(0.0, 0.06, pFrac) * (1.0 - smoothstep(0.68, 1.0, pFrac))
      const sz = c.baseScale * p.s * (1.0 + kick * 0.08)
      const w = sz
      const h = sz * (img.height / Math.max(1, img.width))

      ctx.globalAlpha = this.fade * alpha * clamp(1.35 - z3 * 0.22, 0.45, 0.96)
      this._drawIso(ctx, p.x, p.y, ageStep * c.spin, cam, () => {
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h)
      })
    }
    ctx.restore()
  }

  // ===========================================================================
  // 7. TRUE 3D PERSPECTIVE HELICAL VORTEX OF HANDCRAFTED MINIATURE PROPS!
  //    Replaces 100% of flat Canvas shapes & Cheerios C-rings with real
  //    photographed miniature books, crescents, suitcases, trumpets, coils, chairs!
  // ===========================================================================
  _drawVortexProps(ctx, tStop, cam, zMin, zMax, storm, victory, barkWaveAge, barkWaveStrength, bedP, snare) {
    ctx.save()
    const speedMult = 0.85 + storm * 0.62 - victory * 0.28
    const blastR = barkWaveAge >= 0 ? barkWaveAge * 580 * barkWaveStrength : -1

    for (let i = 0; i < this.vortexProps.length; i++) {
      const o = this.vortexProps[i]
      const img = this.propImgs[o.propIdx]
      if (!img) continue

      const prog = (o.phase + tStop * o.speed * speedMult) % 1.0
      const ang = o.helixAngle + tStop * o.helixSpeed
      // True 3D helical swirl sweeping up from left abyss into dark starry cosmos!
      const z3 = o.zBase + Math.sin(ang) * o.helixR * 1.4
      if (z3 < zMin || z3 >= zMax) continue

      const x3 = o.baseX + Math.cos(ang) * o.helixR - (o.inLeftVortex ? prog * 0.14 : 0)
      const y3 = 0.78 - prog * 1.65
      const p = this._proj(x3, y3, z3, cam)

      // Physical acoustic blast deflection: props near the bark wavefront get physically shoved outward!
      let pushX = 0
      let pushY = 0
      if (blastR > 0) {
        const dx = p.x - bedP.x
        const dy = p.y - bedP.y
        const d = Math.max(20, Math.hypot(dx, dy))
        const shell = Math.exp(-Math.pow((d - blastR) / 110, 2))
        const force = shell * 38 * barkWaveStrength * Math.exp(-barkWaveAge * 1.4)
        pushX = (dx / d) * force
        pushY = (dy / d) * force
      }

      const env = smoothstep(0.0, 0.12, prog) * (1.0 - smoothstep(0.84, 1.0, prog))
      // Atmospheric depth attenuation: distant props darken subtly, foreground props pop bold near the lens!
      const depthAlpha = clamp(1.22 - z3 * 0.24, 0.34, 0.96)
      const alpha = env * depthAlpha
      if (alpha < 0.02) continue

      const sz = o.baseScale * p.s * (1 + snare * 0.05)
      const w = sz
      const h = sz * (img.height / Math.max(1, img.width))

      ctx.globalAlpha = this.fade * alpha
      this._drawIso(ctx, p.x + pushX, p.y + pushY, o.spinOffset + tStop * o.spinSpeed, cam, () => {
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h)
      })
    }
    ctx.restore()
  }

  // ===========================================================================
  // 8. VOLUMETRIC ACOUSTIC BARK BLAST (ZERO NEON CARTOON RINGS!)
  //    Backlit wool-dust shock plume + soft directional chiaroscuro air-shear
  //    sweeping straight from tiny Captain Doggy into the colossal Debris Giants!
  // ===========================================================================
  _drawAcousticBarkBlast(ctx, W, H, age, strength, mx, my, cam) {
    const p = clamp(age / 2.2, 0, 1)
    const ease = 1 - Math.pow(1 - p, 2.4)
    const alpha = (1 - p) * (1 - p) * clamp(strength, 0.8, 1.25)
    if (alpha < 0.015) return

    ctx.save()
    // A. Subtle backlit mist gust shooting LEFT toward the distant giants (never blocks the dog or giants!)
    if (this.imgSmoke) {
      const dist = 36 + ease * 340 * cam.mobileScale
      const gustX = mx - dist * cam.xComp * 0.72
      const gustY = my - ease * 32
      const gustW = (70 + ease * 145) * cam.mobileScale
      const gustH = (48 + ease * 105) * cam.mobileScale
      ctx.globalCompositeOperation = 'screen'
      ctx.globalAlpha = this.fade * alpha * 0.26
      this._drawIso(ctx, gustX, gustY, -0.22, cam, () => {
        ctx.drawImage(this.imgSmoke, -gustW * 0.5, -gustH * 0.5, gustW, gustH)
      })
    }

    // B. Soft directional crescent air-compression shear (subtle warm silver-amber atmospheric shimmer, NOT a neon wire circle!)
    ctx.globalCompositeOperation = 'lighter'
    const arcR = (38 + ease * 360 * strength) * cam.mobileScale
    this._drawIso(ctx, mx, my, 0, cam, () => {
      // Soft wide backlit crescent facing the left giants (angle ~135deg to ~235deg)
      const grad = ctx.createRadialGradient(0, 0, Math.max(4, arcR - 34), 0, 0, arcR + 18)
      grad.addColorStop(0, 'rgba(255, 232, 184, 0)')
      grad.addColorStop(0.55, `rgba(255, 224, 162, ${(alpha * 0.26).toFixed(3)})`)
      grad.addColorStop(0.82, `rgba(184, 214, 245, ${(alpha * 0.14).toFixed(3)})`)
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(0, 0, arcR + 18, Math.PI * 0.62, Math.PI * 1.48)
      ctx.arc(0, 0, Math.max(4, arcR - 34), Math.PI * 1.48, Math.PI * 0.62, true)
      ctx.closePath()
      ctx.fill()

      // Brief warm muzzle chiaroscuro flash right at Captain Doggy's silhouette
      if (age < 0.52) {
        const fp = 1 - age / 0.52
        const fR = (16 + (1 - fp) * 52) * cam.mobileScale
        const fg = ctx.createRadialGradient(0, 0, 1, 0, 0, fR)
        fg.addColorStop(0, `rgba(255, 246, 220, ${(fp * 0.72).toFixed(3)})`)
        fg.addColorStop(0.5, `rgba(236, 174, 88, ${(fp * 0.28).toFixed(3)})`)
        fg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = fg
        ctx.beginPath()
        ctx.arc(0, 0, fR, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    ctx.restore()
  }

  // ===========================================================================
  // 9. MINIATURE FLYING WROUGHT-IRON BED + TINY CAPTAIN YORKIE (TRUE SCALE!)
  // ===========================================================================
  _drawMiniatureBedAndDoggy(
    ctx, t, tStop, tStory, cam, bedP, bedW, bedTilt, dogH,
    isAwake, barkBurst, barkFlash, storm, victory, kick
  ) {
    ctx.save()

    // Subtle cold moonlight + warm ember rim cradling the tiny bed in the vast black cosmos
    this._drawIso(ctx, bedP.x, bedP.y, 0, cam, () => {
      const glow = ctx.createRadialGradient(0, -bedW * 0.04, bedW * 0.08, 0, 0, bedW * 0.82)
      glow.addColorStop(0, `rgba(196, 214, 238, ${(0.14 + kick * 0.05 + barkFlash * 0.24 + victory * 0.12).toFixed(3)})`)
      glow.addColorStop(0.55, `rgba(220, 154, 78, ${(0.05 + victory * 0.09).toFixed(3)})`)
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, 0, bedW * 0.82, 0, Math.PI * 2)
      ctx.fill()
    })

    // A. SLEEPING TINY CAPTAIN YORKIE TUCKED UNDER THE STARRY QUILT (Acts 1 & 5 — ZERO "Z z" text!)
    const sleepVis = 1.0 - isAwake
    if (this.imgBedSleep && sleepVis > 0.01) {
      const sW = bedW
      const sH = sW * (this.imgBedSleep.height / Math.max(1, this.imgBedSleep.width))
      ctx.globalAlpha = this.fade * sleepVis
      this._drawIso(ctx, bedP.x, bedP.y, bedTilt, cam, () => {
        ctx.drawImage(this.imgBedSleep, -sW * 0.5, -sH * 0.5, sW, sH)
        // Ultra-delicate drifting silver dream-dust motes (poetic, cinematic — ZERO cartoon text!)
        for (let m = 0; m < 4; m++) {
          const mp = (t * 0.18 + m * 0.25) % 1.0
          const mx = sW * 0.08 + mp * sW * 0.16 + Math.sin(t * 1.4 + m * 2.1) * 4
          const my = -sH * 0.22 - mp * sH * 0.45
          const ma = Math.sin(mp * Math.PI) * 0.48 * sleepVis
          const mr = 1.1 + (m % 2) * 0.7
          ctx.fillStyle = `rgba(224, 236, 250, ${ma.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(mx, my, mr, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    }

    // B. AWAKE / HEROIC BARKING TINY CAPTAIN YORKIE ON THE MINIATURE FLYING IRON BED (Acts 2, 3, 4!)
    if (isAwake > 0.01) {
      this._drawIso(ctx, bedP.x, bedP.y, bedTilt, cam, () => {
        if (this.imgBedEmpty) {
          const eW = bedW
          const eH = eW * (this.imgBedEmpty.height / Math.max(1, this.imgBedEmpty.width))
          ctx.globalAlpha = this.fade * isAwake
          ctx.drawImage(this.imgBedEmpty, -eW * 0.5, -eH * 0.5, eW, eH)
        }

        // Grounded physical armature stance nestled cleanly ON the starry quilt (zero cartoonish spring-bounce!)
        const riseSettle = smoothstep(27.6, 29.4, tStory)
        const dogLocalX = bedW * 0.045 - barkBurst * 3.5
        const dogLocalY = -bedW * 0.085 + (1 - riseSettle) * dogH * 0.18 - barkBurst * 2.5
        const dogTilt = barkBurst * 0.075 + Math.sin(tStop * 1.4) * 0.014

        // Alert standing stance
        const heroAlpha = isAwake * (1.0 - barkBurst)
        if (this.imgDogHero && heroAlpha > 0.01) {
          const hH = dogH
          const hW = hH * (this.imgDogHero.width / Math.max(1, this.imgDogHero.height))
          ctx.save()
          ctx.globalAlpha = this.fade * heroAlpha
          ctx.translate(dogLocalX, dogLocalY)
          ctx.rotate(dogTilt)
          ctx.scale(-1, 1) // Facing left toward the colossal Central Giant!
          ctx.drawImage(this.imgDogHero, -hW * 0.5, -hH * 0.84, hW, hH)
          ctx.restore()
        }

        // Heroic mid-bark silhouette confronting the dream giants!
        const barkAlpha = isAwake * barkBurst
        if (this.imgDogBark && barkAlpha > 0.01) {
          const bH = dogH * (1.04 + barkFlash * 0.04)
          const bW = bH * (this.imgDogBark.width / Math.max(1, this.imgDogBark.height))
          ctx.save()
          ctx.globalAlpha = this.fade * barkAlpha
          ctx.translate(dogLocalX, dogLocalY)
          ctx.rotate(dogTilt - 0.04)
          ctx.drawImage(this.imgDogBark, -bW * 0.5, -bH * 0.86, bW, bH)
          ctx.restore()
        }
      })
    }

    ctx.restore()
  }
}
