// ============================================================================
// ACTIVE MEMBER — "ΑΣΤΕΓΗ ΜΠΑΛΑΝΤΑ" (SYMMETRIC TRIGONAL DARKWAVE TRIPTYCH)
//   Bespoke Slow-Burn Low Bap / Darkwave 35mm Cinema Mini-Scene (78 BPM):
//     • LEFT DIAGONAL CURTAIN PANEL — "Μέρες Παράξενες, Θαυμάσιες Μέρες":
//         Scaled cleanly so the ENTIRE golden skeleton ribcage & climbing path
//         are clearly visible inside the mirrored FIERA organic diagonal splatter
//         cut, with 16 real hand-painted golden figures ascending smoothly up the
//         terracotta slope into the glowing ribs — softly color-graded & feathered
//         into the smoky darkwave obsidian-crimson sky!
//     • CENTER TRIGONAL OPENING (▽) — Flaming Barbed-Wire Low Bap Sun Logo crowning
//         upper-center above our deeply darkwave-integrated Sadahzinia silhouette
//         (clean silhouette alpha, rich warm darkwave velvet contrast, dual rim light).
//     • RIGHT DIAGONAL CURTAIN PANEL — "FIERA" Darkwave Screenprint Poster tilted
//         symmetrically inward (+3.0°), softly atmospheric-blended at edges, with
//         the glowing white Active Member emblem orb radiating deep blood-crimson &
//         warm ivory-gold light.
//     • UNIFIED ATMOSPHERE — Slow architectural stage beams, shared smoky darkwave
//         foreground mist veil, & gentle rising embers tying all 3 bays into one
//         cohesive 35mm cinema frame (ZERO bounce, ZERO jitter, ZERO stick figures!).
// ============================================================================

import sunEmblemSrc from './assets/activemember-sun-emblem.webp'
import sunFlamesSrc from './assets/activemember-sun-flames.webp'
import fieraPosterSrc from './assets/activemember-fiera-poster.webp'
import fieraOrbSrc from './assets/activemember-fiera-orb.webp'
import fieraGlowSrc from './assets/activemember-fiera-glow.webp'
import leftCurtainMaskSrc from './assets/activemember-left-curtain-mask.webp'
import meresBaseSrc from './assets/activemember-meres-base.webp'
import meresBonesSrc from './assets/activemember-meres-bones.webp'
import meresFig0Src from './assets/activemember-meres-fig-0.webp'
import meresFig1Src from './assets/activemember-meres-fig-1.webp'
import meresFig2Src from './assets/activemember-meres-fig-2.webp'
import meresFig3Src from './assets/activemember-meres-fig-3.webp'
import meresFig4Src from './assets/activemember-meres-fig-4.webp'
import girlFigureSrc from './assets/active-member-girl.webp'

const BPM = 78
const BEAT_SEC = 60 / BPM
const CANVAS_W = 1280
const CANVAS_H = 704
const CANVAS_ASPECT = CANVAS_W / CANVAS_H

// Exact measured center of the white emblem orb inside the 720x720 FIERA poster
const ORB_NORM_X = 0.551
const ORB_NORM_Y = 0.545
const ORB_NORM_R = 34.5 / 720.0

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

export class ActiveMemberScene {
  constructor() {
    // Fixed crisp internal canvas resolution (NEVER mutated after CanvasTexture creation!)
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')
    this.w = CANVAS_W
    this.h = CANVAS_H
    this.canvas.width = this.w
    this.canvas.height = this.h
    this.winAspect = CANVAS_ASPECT

    // Offscreen scratch canvas for deeply integrated darkwave Sadahzinia silhouette
    this.girlCanvas = document.createElement('canvas')
    this.girlCanvas.width = 388
    this.girlCanvas.height = 540
    this.girlCtx = this.girlCanvas.getContext('2d')

    // Offscreen scratch canvas for LEFT diagonal curtain panel (Μέρες Παράξενες + climbing figures + mirrored FIERA cut)
    this.leftPanelCanvas = document.createElement('canvas')
    this.leftPanelCanvas.width = 720
    this.leftPanelCanvas.height = 720
    this.leftPanelCtx = this.leftPanelCanvas.getContext('2d')

    // Offscreen scratch canvas for RIGHT diagonal curtain panel (FIERA + soft atmospheric edge integration)
    this.rightPanelCanvas = document.createElement('canvas')
    this.rightPanelCanvas.width = 720
    this.rightPanelCanvas.height = 720
    this.rightPanelCtx = this.rightPanelCanvas.getContext('2d')

    // Offscreen scratch canvas for smooth diagonal stage-light sweep across FIERA
    this.fieraFxCanvas = document.createElement('canvas')
    this.fieraFxCanvas.width = 720
    this.fieraFxCanvas.height = 720
    this.fieraFxCtx = this.fieraFxCanvas.getContext('2d')

    // Offscreen scratch canvas for slow ascending firelight glow along the skeleton ribs
    this.bonesFxCanvas = document.createElement('canvas')
    this.bonesFxCanvas.width = 760
    this.bonesFxCanvas.height = 620
    this.bonesFxCtx = this.bonesFxCanvas.getContext('2d')

    this.active = false
    this.fade = 0
    this.seqElapsed = 0
    this.lastMs = performance.now()
    this.smoothBeat = 0

    // Exported live lighting intensities for vistaMat in scene.js
    this.lightFlare = 0
    this.crimsonEnergy = 0

    this.imgSun = null
    this.imgFlames = null
    this.imgFiera = null
    this.imgOrb = null
    this.imgFieraGlow = null
    this.imgLeftMask = null
    this.imgMeresBase = null
    this.imgMeresBones = null
    this.imgMeresFigs = [null, null, null, null, null]
    this.imgGirl = null

    loadImg(sunEmblemSrc, (im) => { this.imgSun = im })
    loadImg(sunFlamesSrc, (im) => { this.imgFlames = im })
    loadImg(fieraPosterSrc, (im) => { this.imgFiera = im })
    loadImg(fieraOrbSrc, (im) => { this.imgOrb = im })
    loadImg(fieraGlowSrc, (im) => { this.imgFieraGlow = im })
    loadImg(leftCurtainMaskSrc, (im) => { this.imgLeftMask = im })
    loadImg(meresBaseSrc, (im) => { this.imgMeresBase = im })
    loadImg(meresBonesSrc, (im) => { this.imgMeresBones = im })
    loadImg(girlFigureSrc, (im) => { this.imgGirl = im })
    ;[meresFig0Src, meresFig1Src, meresFig2Src, meresFig3Src, meresFig4Src].forEach((src, i) => {
      loadImg(src, (im) => { this.imgMeresFigs[i] = im })
    })

    // 16 REAL hand-painted climbing figures gliding slowly, smoothly up the terracotta slope
    // in the exact footprint of the original painting's crowd -> feeding into the visible sternum & ribs!
    this.climberLanes = [
      { sx: 0.06, sy: 0.94, cx: 0.16, cy: 0.62, ex: 0.28, ey: 0.34, tilt: 0.18 },
      { sx: 0.19, sy: 0.97, cx: 0.27, cy: 0.64, ex: 0.37, ey: 0.27, tilt: 0.14 },
      { sx: 0.33, sy: 0.98, cx: 0.38, cy: 0.65, ex: 0.43, ey: 0.28, tilt: 0.08 },
      { sx: 0.48, sy: 0.96, cx: 0.48, cy: 0.68, ex: 0.47, ey: 0.38, tilt: -0.04 },
    ]

    this.climbers = Array.from({ length: 16 }, (_, i) => {
      const laneIdx = i % 4
      const slot = Math.floor(i / 4)
      return {
        laneIdx,
        figIdx: (i * 3 + laneIdx) % 5,
        phase: (slot * 0.25 + laneIdx * 0.068) % 1.0,
        speed: 0.042 + (laneIdx % 2) * 0.007 + (slot % 2) * 0.004,
        swayPhase: i * 1.618,
        swayAmp: 0.010 + (i % 3) * 0.003,
        scaleMul: 0.86 + (i % 4) * 0.08,
        flip: i % 5 === 2,
      }
    })

    // 52 slow-drifting molten crimson & warm-gold embers floating smoothly upward
    this.embers = Array.from({ length: 52 }, (_, i) => ({
      x0: (i * 0.079 + (i % 5) * 0.041) % 1.0,
      phase: (i * 0.067) % 1.0,
      speed: 0.025 + (i % 5) * 0.009,
      drift: (((i * 29) % 100) / 100 - 0.5) * 0.08,
      wob: i * 1.41,
      size: 1.1 + (i % 4) * 0.72,
      hot: i % 3 === 0,
    }))

    // 6 slow-drifting low-lying darkwave smoke puffs unifying the lower horizon & curtains
    this.smokePuffs = Array.from({ length: 6 }, (_, i) => ({
      x0: (i * 0.19) % 1.1,
      y: 0.78 + (i % 3) * 0.08,
      rx: 210 + (i % 3) * 65,
      ry: 78 + (i % 2) * 26,
      speed: 0.010 + (i % 3) * 0.004,
      phase: i * 1.9,
    }))
  }

  reset() {
    this.seqElapsed = 0
    this.smoothBeat = 0
    this.lightFlare = 0
    this.crimsonEnergy = 0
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

  render({ isActive = false, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 1.8)
      this.seqElapsed += dt
    } else {
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.smoothBeat = 0
        this.lightFlare = 0
        this.crimsonEnergy = 0
      }
    }

    this.active = this.fade > 0.004
    if (!this.active) return false

    const ctx = this.ctx
    const W = this.w
    const H = this.h
    ctx.clearRect(0, 0, W, H)

    const t = this.seqElapsed

    // =========================================================================
    // SLOW, VELVETY 78 BPM DARKWAVE LIGHTING PULSE (ZERO BOUNCE, ZERO JITTER!)
    // =========================================================================
    const totalBeats = t / BEAT_SEC
    const slowBarWave = 0.5 + 0.5 * Math.sin(totalBeats * Math.PI * 0.5)
    const barIdx = Math.floor(totalBeats / 4) % 4
    const targetPulse = clamp(0.32 + slowBarWave * 0.36 + Math.min(1, beatEnergy) * 0.32, 0, 1)
    this.smoothBeat += (targetPulse - this.smoothBeat) * Math.min(1, dt * 2.6)
    const pulse = this.smoothBeat

    const beamDrive = 0.52 + pulse * 0.34 + (barIdx === 0 ? 0.14 : 0)
    const sunDrive = 0.50 + pulse * 0.38 + (barIdx === 2 ? 0.16 : 0)
    const orbDrive = 0.50 + pulse * 0.38 + (barIdx === 1 ? 0.16 : 0)

    this.lightFlare = clamp(0.24 + sunDrive * 0.52, 0, 1)
    this.crimsonEnergy = clamp(0.34 + orbDrive * 0.44, 0, 1)

    const enter = smoothstep(0.0, 2.4, t)
    const isPortrait = this.winAspect < 0.92
    const xComp = clamp(CANVAS_ASPECT / this.winAspect, 0.72, 3.95)
    const mobileScale = isPortrait ? clamp(0.52 + (this.winAspect - 0.35) * 0.40, 0.52, 0.80) : 1.0

    // =========================================================================
    // SYMMETRIC TRIGONAL CURTAIN TRIPTYCH GEOMETRY (DESKTOP + PORTRAIT MOBILE):
    //   • Both side curtains fill full window height (zero top/bottom seam!)
    //   • Scaled cleanly so BOTH the full golden skeleton ribcage + climbing
    //     figures (left) AND FIERA child + orb (right) AND Sadahzinia + Flaming
    //     Sun (center) have generous room on desktop AND mobile portrait!
    // =========================================================================
    const panelH = H * 1.06
    // Balanced curtain widths so BOTH full skeleton upper ribs/shoulder (left) AND full FIERA child's head + orb (right) stay 100% visible!
    const panelW = isPortrait ? W * 0.62 : Math.min(W * 0.50, panelH * xComp)
    const curtainAngle = isPortrait ? 0.032 : 0.046 // graceful mirrored curtain drape!
    const sideInset = isPortrait ? 0.14 : 0.055 // keeps the child's ENTIRE head on right & full skeleton ribs/shoulder on left uncropped!

    const leftX = -panelW * sideInset
    const leftY = -H * 0.02

    const rightX = W - panelW * (1 - sideInset)
    const rightY = -H * 0.02

    // Exact rotated screen coordinates of the FIERA glowing orb around pivot (W, 0)
    const rawOrbX = rightX + (0.04 + ORB_NORM_X * 0.92) * panelW
    const rawOrbY = rightY + (0.05 + ORB_NORM_Y * 0.92) * panelH
    const cosR = Math.cos(curtainAngle)
    const sinR = Math.sin(curtainAngle)
    const dxR = rawOrbX - W
    const dyR = rawOrbY - 0
    const orbX = W + dxR * cosR - dyR * sinR
    const orbY = 0 + dxR * sinR + dyR * cosR
    const orbR = ORB_NORM_R * 0.92 * (isPortrait ? panelW / xComp : panelH)

    // CENTER TRIGONAL OPENING — Flaming Barbed-Wire Sun Logo crowning dead-center above Sadahzinia!
    const sunX = W * 0.50
    const sunY = H * (isPortrait ? 0.22 : 0.25)
    const sunW = (isPortrait ? 315 : 350) * mobileScale

    ctx.save()
    ctx.globalAlpha = this.fade

    // 1. SLOW ARCHITECTURAL FLAMING DARKWAVE STAGE BEAMS
    this._drawFlamingLightshowBeams(ctx, W, H, t, beamDrive, sunDrive)

    // 2. LEFT DIAGONAL CURTAIN PANEL — "Μέρες Παράξενες" (Full visible ribcage + 16 smooth climbing figures + atmospheric blend!)
    this._drawLeftCurtainPanel(ctx, W, H, t, leftX, leftY, panelW, panelH, -curtainAngle, enter, sunDrive, pulse)

    // 3. RIGHT DIAGONAL CURTAIN PANEL — "FIERA" (Mirrored tilt + atmospheric blend + glowing orb!)
    this._drawRightCurtainPanel(ctx, W, H, t, rightX, rightY, panelW, panelH, curtainAngle, enter, orbDrive, pulse)

    // 4. CENTER TRIGONAL OPENING (TOP) — FLAMING BARBED-WIRE LOW BAP SUN LOGO
    this._drawCenterFlamingSun(ctx, t, xComp, sunX, sunY, sunW, enter, sunDrive, pulse)

    // 5. CENTER TRIGONAL OPENING (BOTTOM) — DEEPLY INTEGRATED DARKWAVE SADAHZINIA (scaled clearly & blended!)
    this._drawCenterSadahzinia(ctx, W, H, t, xComp, mobileScale, isPortrait, enter, sunDrive, orbDrive)

    // 6. SUBTLE CINEMATIC FIERA ORB BLOOM & 35MM ANAMORPHIC FLARE
    this._drawOrbLightshow(ctx, W, H, t, orbX, orbY, orbR, xComp, enter, orbDrive, pulse)

    // 7. UNIFYING DARKWAVE FOREGROUND SMOKE VEIL, CINEMA VIGNETTE & RISING EMBERS
    this._drawAtmosphericFinish(ctx, W, H, t, sunDrive, xComp)

    ctx.restore()
    return true
  }

  // ===========================================================================
  // 1. SLOW ARCHITECTURAL FLAMING STAGE BEAMS
  // ===========================================================================
  _drawFlamingLightshowBeams(ctx, W, H, t, beamDrive, sunDrive) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    const beams = [
      { ox: W * 0.14, oy: -24, baseAng: 0.28, sway: 0.14, spd: 0.15, spread: 0.10, col: [214, 108, 34] },
      { ox: W * 0.42, oy: -24, baseAng: 0.08, sway: -0.12, spd: 0.13, spread: 0.11, col: [188, 26, 28] },
      { ox: W * 0.58, oy: -24, baseAng: -0.08, sway: 0.12, spd: 0.14, spread: 0.11, col: [232, 128, 42] },
      { ox: W * 0.86, oy: -24, baseAng: -0.26, sway: -0.14, spd: 0.16, spread: 0.10, col: [196, 22, 30] },
    ]

    for (let i = 0; i < beams.length; i++) {
      const b = beams[i]
      const ang = b.baseAng + Math.sin(t * b.spd + i * 1.55) * b.sway
      const len = H * 1.32
      const a = clamp(0.042 + beamDrive * 0.044, 0.02, 0.12)
      const [r, g, bl] = b.col
      const ex = b.ox + Math.sin(ang) * len
      const ey = b.oy + Math.cos(ang) * len
      const grad = ctx.createLinearGradient(b.ox, b.oy, ex, ey)
      grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${(a * 1.35).toFixed(3)})`)
      grad.addColorStop(0.55, `rgba(${r}, ${Math.round(g * 0.72)}, ${bl}, ${(a * 0.36).toFixed(3)})`)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(b.ox, b.oy)
      ctx.lineTo(b.ox + Math.sin(ang - b.spread) * len, b.oy + Math.cos(ang - b.spread) * len)
      ctx.lineTo(b.ox + Math.sin(ang + b.spread) * len, b.oy + Math.cos(ang + b.spread) * len)
      ctx.closePath()
      ctx.fill()
    }

    const floorFire = ctx.createLinearGradient(0, H, 0, H * 0.52)
    const fa = 0.11 + sunDrive * 0.08
    floorFire.addColorStop(0, `rgba(154, 24, 20, ${fa.toFixed(3)})`)
    floorFire.addColorStop(0.55, `rgba(92, 16, 16, ${(fa * 0.35).toFixed(3)})`)
    floorFire.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = floorFire
    ctx.fillRect(0, H * 0.52, W, H * 0.48)

    ctx.restore()
  }

  // ===========================================================================
  // 2. LEFT DIAGONAL CURTAIN PANEL — "Μέρες Παράξενες"
  //    Scaled cleanly (~675x550 framed inside 720x720) so the ENTIRE golden
  //    skeleton ribcage AND the smooth ascending painted figures are clearly
  //    visible, deeply blended with darkwave crimson/obsidian atmosphere!
  // ===========================================================================
  _drawLeftCurtainPanel(ctx, W, H, t, lx, ly, pw, ph, tiltRad, enter, sunDrive, pulse) {
    if (!this.imgMeresBase || !this.imgLeftMask || enter < 0.01) return

    const pctx = this.leftPanelCtx
    const S = 720
    pctx.clearRect(0, 0, S, S)

    // Deep obsidian-crimson under-fill so the scaled painting sits seamlessly inside the full diagonal curtain
    const underBg = pctx.createLinearGradient(0, 0, 0, S)
    underBg.addColorStop(0, 'rgba(20, 7, 9, 0.94)')
    underBg.addColorStop(0.55, 'rgba(54, 14, 14, 0.92)')
    underBg.addColorStop(1, 'rgba(26, 7, 9, 0.96)')
    pctx.fillStyle = underBg
    pctx.fillRect(0, 0, S, S)

    // Scale painting cleanly so the FULL upper skeleton (clavicle, sternum, ALL sweeping ribs & shoulder joint!)
    // AND the full terracotta climbing slope sit 100% visible inside the mirrored FIERA diagonal cut!
    const artW = 585
    const artH = Math.round(artW * (620 / 760)) // ~477px — 100% natural proportions!
    const artX = -4
    const artY = 148 // frames the entire upper ribcage & shoulder cleanly below the top vignette!

    pctx.globalCompositeOperation = 'source-over'
    pctx.globalAlpha = 0.94
    pctx.drawImage(this.imgMeresBase, artX, artY, artW, artH)

    // Smoothly animate 16 REAL hand-painted golden climbing figures ascending into the visible skeleton ribs!
    for (let i = 0; i < this.climbers.length; i++) {
      const c = this.climbers[i]
      const figImg = this.imgMeresFigs[c.figIdx]
      if (!figImg) continue

      const lane = this.climberLanes[c.laneIdx]
      const prog = (c.phase + t * c.speed) % 1.0
      const inv = 1 - prog

      const sway = Math.sin(t * 0.65 + c.swayPhase) * c.swayAmp * (1.0 - prog * 0.45)
      const nx = inv * inv * lane.sx + 2 * inv * prog * lane.cx + prog * prog * lane.ex + sway
      const ny = inv * inv * lane.sy + 2 * inv * prog * lane.cy + prog * prog * lane.ey

      const env = smoothstep(0.0, 0.16, prog) * (1.0 - smoothstep(0.78, 1.0, prog))
      if (env < 0.015) continue

      const persp = lerp(1.02, 0.46, prog) * c.scaleMul
      const drawW = (figImg.width / 760) * artW * 1.10 * persp
      const drawH = (figImg.height / 620) * artH * 1.10 * persp
      const fx = artX + nx * artW
      const fy = artY + ny * artH
      const rot = lane.tilt + Math.sin(t * 0.8 + c.swayPhase) * 0.042

      pctx.save()
      pctx.translate(fx, fy)
      pctx.rotate(rot)
      if (c.flip) pctx.scale(-1, 1)
      pctx.globalAlpha = env * 0.92
      pctx.drawImage(figImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)

      const mergeGlow = smoothstep(0.62, 0.88, prog) * (1.0 - smoothstep(0.88, 1.0, prog))
      if (mergeGlow > 0.02) {
        pctx.globalCompositeOperation = 'lighter'
        pctx.globalAlpha = mergeGlow * 0.30
        pctx.drawImage(figImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
      }
      pctx.restore()
    }

    // Slow, solemn golden firelight wave climbing upward along the real skeleton ribs (`activemember-meres-bones.webp`)
    if (this.imgMeresBones) {
      const bctx = this.bonesFxCtx
      const Bw = 760
      const Bh = 620
      bctx.clearRect(0, 0, Bw, Bh)
      bctx.globalCompositeOperation = 'source-over'
      bctx.drawImage(this.imgMeresBones, 0, 0, Bw, Bh)

      bctx.globalCompositeOperation = 'destination-in'
      const wave = ((t * 0.15) % 1.5) - 0.25
      const gBone = bctx.createLinearGradient(Bw * 0.22, Bh * 0.85, Bw * 0.88, Bh * 0.08)
      const p0 = clamp(wave - 0.24, 0, 1)
      const p1 = clamp(wave, 0, 1)
      const p2 = clamp(wave + 0.24, 0, 1)
      gBone.addColorStop(0, 'rgba(255,255,255,0.06)')
      if (p0 > 0 && p0 < 1) gBone.addColorStop(p0, 'rgba(255,255,255,0.08)')
      if (p1 > 0 && p1 < 1) gBone.addColorStop(p1, `rgba(255,255,255,${(0.55 + pulse * 0.35).toFixed(2)})`)
      if (p2 > 0 && p2 < 1) gBone.addColorStop(p2, 'rgba(255,255,255,0.08)')
      gBone.addColorStop(1, 'rgba(255,255,255,0.06)')
      bctx.fillStyle = gBone
      bctx.fillRect(0, 0, Bw, Bh)
      bctx.globalCompositeOperation = 'source-over'

      pctx.save()
      pctx.globalCompositeOperation = 'lighter'
      pctx.globalAlpha = 0.22 + sunDrive * 0.22
      pctx.drawImage(this.bonesFxCanvas, artX, artY, artW, artH)
      pctx.restore()
    }

    // Cohesive darkwave oxblood-crimson atmosphere glaze so the left panel blends natively with the sky & FIERA!
    pctx.globalCompositeOperation = 'source-atop'
    const darkGlaze = pctx.createLinearGradient(0, 0, S * 0.85, S)
    darkGlaze.addColorStop(0, 'rgba(18, 5, 7, 0.42)')
    darkGlaze.addColorStop(0.38, 'rgba(42, 8, 10, 0.20)')
    darkGlaze.addColorStop(0.75, 'rgba(32, 6, 8, 0.24)')
    darkGlaze.addColorStop(1, 'rgba(14, 4, 6, 0.56)')
    pctx.fillStyle = darkGlaze
    pctx.fillRect(0, 0, S, S)

    // Apply the EXACT mirrored FIERA organic diagonal silkscreen splatter mask (`activemember-left-curtain-mask.webp`)!
    pctx.globalCompositeOperation = 'destination-in'
    pctx.globalAlpha = 1
    pctx.drawImage(this.imgLeftMask, 0, 0, S, S)

    // Soft top & bottom atmospheric melt so the panel blends seamlessly into the smoky sky & lower mist!
    const vMelt = pctx.createLinearGradient(0, 0, 0, S)
    vMelt.addColorStop(0, 'rgba(255,255,255,0.12)')
    vMelt.addColorStop(0.14, 'rgba(255,255,255,0.92)')
    vMelt.addColorStop(0.84, 'rgba(255,255,255,0.94)')
    vMelt.addColorStop(1, 'rgba(255,255,255,0.18)')
    pctx.fillStyle = vMelt
    pctx.fillRect(0, 0, S, S)
    pctx.globalCompositeOperation = 'source-over'

    // Draw the blended left curtain panel rotated gently inward around top-left (0, 0)!
    ctx.save()
    ctx.translate(0, 0)
    ctx.rotate(tiltRad)
    ctx.globalAlpha = this.fade * enter * 0.86
    ctx.drawImage(this.leftPanelCanvas, lx, ly, pw, ph)
    ctx.restore()
  }

  // ===========================================================================
  // 3. RIGHT DIAGONAL CURTAIN PANEL — "FIERA" DARKWAVE POSTER
  //    Symmetrically rotated & softly atmospheric-blended at top/bottom/shadows
  //    so BOTH curtains sit inside the exact same smoky darkwave stage!
  // ===========================================================================
  _drawRightCurtainPanel(ctx, W, H, t, rx, ry, pw, ph, tiltRad, enter, orbDrive, pulse) {
    if (!this.imgFiera || enter < 0.01) return

    const rctx = this.rightPanelCtx
    const S = 720
    const fS = S * 0.92
    const fOx = S * 0.04
    const fOy = S * 0.05
    rctx.clearRect(0, 0, S, S)
    rctx.globalCompositeOperation = 'source-over'
    rctx.globalAlpha = 1
    rctx.drawImage(this.imgFiera, fOx, fOy, fS, fS)

    // Slow diagonal blood-crimson firelight sweep across FIERA
    if (this.imgFieraGlow) {
      const fctx = this.fieraFxCtx
      fctx.clearRect(0, 0, S, S)
      fctx.globalCompositeOperation = 'source-over'
      fctx.drawImage(this.imgFieraGlow, 0, 0, S, S)

      fctx.globalCompositeOperation = 'destination-in'
      const sweepPos = ((t * 0.16) % 1.6) - 0.3
      const gSweep = fctx.createLinearGradient(0, S * sweepPos, S, S * (sweepPos + 0.55))
      gSweep.addColorStop(0, 'rgba(255,255,255,0.04)')
      gSweep.addColorStop(0.5, `rgba(255,255,255,${clamp(0.30 + orbDrive * 0.30, 0, 1).toFixed(3)})`)
      gSweep.addColorStop(1, 'rgba(255,255,255,0.04)')
      fctx.fillStyle = gSweep
      fctx.fillRect(0, 0, S, S)
      fctx.globalCompositeOperation = 'source-over'

      rctx.save()
      rctx.globalCompositeOperation = 'lighter'
      rctx.globalAlpha = clamp(0.14 + orbDrive * 0.16, 0.08, 0.34)
      rctx.drawImage(this.fieraFxCanvas, fOx, fOy, fS, fS)
      rctx.restore()
    }

    // Subtle darkwave shadow-glaze at outer corners so FIERA blends seamlessly with the obsidian sky
    rctx.globalCompositeOperation = 'source-atop'
    const rGlaze = rctx.createLinearGradient(S, 0, S * 0.15, S)
    rGlaze.addColorStop(0, 'rgba(14, 4, 6, 0.34)')
    rGlaze.addColorStop(0.45, 'rgba(24, 5, 7, 0.12)')
    rGlaze.addColorStop(1, 'rgba(12, 4, 6, 0.46)')
    rctx.fillStyle = rGlaze
    rctx.fillRect(0, 0, S, S)

    // Matching soft top & bottom atmospheric melt (zero hard seam on mobile or desktop!)
    rctx.globalCompositeOperation = 'destination-in'
    const vMelt = rctx.createLinearGradient(0, 0, 0, S)
    vMelt.addColorStop(0, 'rgba(255,255,255,0.14)')
    vMelt.addColorStop(0.14, 'rgba(255,255,255,0.94)')
    vMelt.addColorStop(0.84, 'rgba(255,255,255,0.94)')
    vMelt.addColorStop(1, 'rgba(255,255,255,0.18)')
    rctx.fillStyle = vMelt
    rctx.fillRect(0, 0, S, S)
    rctx.globalCompositeOperation = 'source-over'

    // Independently lit crisp glowing Emblem Orb drawn cleanly inside the child's cradled hands
    if (this.imgOrb) {
      const oScale = 1.0 + Math.sin(t * 1.1) * 0.014
      const oSpin = Math.sin(t * 0.32) * 0.045
      const ox = fOx + ORB_NORM_X * fS
      const oy = fOy + ORB_NORM_Y * fS
      const d = ORB_NORM_R * fS * 2.04 * oScale
      rctx.save()
      rctx.translate(ox, oy)
      rctx.rotate(oSpin)
      rctx.drawImage(this.imgOrb, -d * 0.5, -d * 0.5, d, d)
      rctx.restore()
    }

    ctx.save()
    ctx.translate(W, 0)
    ctx.rotate(tiltRad)
    ctx.globalAlpha = this.fade * enter * 0.88
    ctx.drawImage(this.rightPanelCanvas, rx - W, ry, pw, ph)
    ctx.restore()
  }

  // ===========================================================================
  // 4. CENTER TRIGONAL OPENING (TOP) — FLAMING BARBED-WIRE LOW BAP SUN LOGO
  // ===========================================================================
  _drawCenterFlamingSun(ctx, t, xComp, sunX, sunY, sunW, enter, sunDrive, pulse) {
    if (!this.imgSun || enter < 0.01) return
    const sunH = sunW * (this.imgSun.height / Math.max(1, this.imgSun.width))
    const sunRot = Math.sin(t * 0.22) * 0.028

    ctx.save()
    this._drawIso(ctx, sunX, sunY, 0, xComp, () => {
      const corR = sunW * 0.68
      const cor = ctx.createRadialGradient(0, 0, sunW * 0.06, 0, 0, corR)
      cor.addColorStop(0, `rgba(246, 152, 48, ${(enter * (0.24 + sunDrive * 0.20)).toFixed(3)})`)
      cor.addColorStop(0.48, `rgba(168, 28, 22, ${(enter * (0.18 + sunDrive * 0.14)).toFixed(3)})`)
      cor.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = cor
      ctx.beginPath()
      ctx.arc(0, 0, corR, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = this.fade * enter * 0.94
      ctx.save()
      ctx.rotate(sunRot)
      ctx.drawImage(this.imgSun, -sunW * 0.5, -sunH * 0.5, sunW, sunH)

      if (this.imgFlames) {
        const smoothBurn = 0.78 + 0.22 * Math.sin(t * 1.45) * Math.cos(t * 0.72)
        const flameScale = 1.0 + pulse * 0.015
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = this.fade * enter * clamp((0.26 + sunDrive * 0.34) * smoothBurn, 0.14, 0.72)
        ctx.save()
        ctx.scale(flameScale, flameScale)
        ctx.drawImage(this.imgFlames, -sunW * 0.5, -sunH * 0.5, sunW, sunH)
        ctx.restore()
      }
      ctx.restore()
    })
    ctx.restore()
  }

  // ===========================================================================
  // 5. CENTER TRIGONAL OPENING (BOTTOM) — SADAHZINIA (active-member-girl.webp)
  //    Deeply color-graded via multiply crimson-velvet shadows so her jacket
  //    blends seamlessly into the darkwave world, scaled prominently & cleanly!
  // ===========================================================================
  _drawCenterSadahzinia(ctx, W, H, t, xComp, mobileScale, isPortrait, enter, sunDrive, orbDrive) {
    if (!this.imgGirl || enter < 0.01) return

    const gc = this.girlCanvas
    const gctx = this.girlCtx
    gctx.clearRect(0, 0, gc.width, gc.height)
    gctx.globalCompositeOperation = 'source-over'
    gctx.drawImage(this.imgGirl, 0, 0, gc.width, gc.height)

    // Multiply rich warm oxblood-velvet shadow into bright beige camo so she lives natively in the fiery darkwave stage!
    gctx.globalCompositeOperation = 'multiply'
    const multTone = gctx.createLinearGradient(0, 0, 0, gc.height)
    multTone.addColorStop(0, 'rgb(218, 178, 166)')   // keeps her face warm, clear & readable!
    multTone.addColorStop(0.34, 'rgb(196, 134, 126)')
    multTone.addColorStop(0.62, 'rgb(132, 68, 68)')  // deepens light camo sweater into dark crimson-charcoal velvet!
    multTone.addColorStop(1, 'rgb(62, 26, 28)')
    gctx.fillStyle = multTone
    gctx.fillRect(0, 0, gc.width, gc.height)

    // Subtle dark atmospheric shadow gradient from bottom
    gctx.globalCompositeOperation = 'source-atop'
    const darkWash = gctx.createLinearGradient(0, 0, 0, gc.height)
    darkWash.addColorStop(0, 'rgba(20, 6, 8, 0.12)')
    darkWash.addColorStop(0.55, 'rgba(22, 6, 8, 0.32)')
    darkWash.addColorStop(1, 'rgba(10, 3, 5, 0.78)')
    gctx.fillStyle = darkWash
    gctx.fillRect(0, 0, gc.width, gc.height)

    // Subtle dual cinema rim light from left golden skeleton & right crimson FIERA orb
    gctx.globalCompositeOperation = 'lighter'
    const rimL = gctx.createLinearGradient(0, gc.height * 0.14, gc.width * 0.34, gc.height * 0.42)
    rimL.addColorStop(0, `rgba(246, 168, 66, ${(0.22 + sunDrive * 0.14).toFixed(3)})`)
    rimL.addColorStop(1, 'rgba(0,0,0,0)')
    gctx.fillStyle = rimL
    gctx.fillRect(0, 0, gc.width, gc.height)

    const rimR = gctx.createLinearGradient(gc.width * 0.64, 0, gc.width, gc.height * 0.38)
    rimR.addColorStop(0, 'rgba(0,0,0,0)')
    rimR.addColorStop(0.65, `rgba(208, 32, 34, ${(0.20 + orbDrive * 0.14).toFixed(3)})`)
    rimR.addColorStop(1, `rgba(255, 194, 120, ${(0.22 + orbDrive * 0.12).toFixed(3)})`)
    gctx.fillStyle = rimR
    gctx.fillRect(0, 0, gc.width, gc.height)

    // CRITICAL: Re-clip strictly back to the original girl silhouette alpha -> ZERO rectangular box!
    gctx.globalCompositeOperation = 'destination-in'
    gctx.drawImage(this.imgGirl, 0, 0, gc.width, gc.height)

    // Soft smoky feather at bottom waist & outer lower shoulders so she melts effortlessly into the lower darkwave haze
    const botFade = gctx.createLinearGradient(0, gc.height * 0.72, 0, gc.height)
    botFade.addColorStop(0, 'rgba(255,255,255,1)')
    botFade.addColorStop(1, 'rgba(255,255,255,0)')
    gctx.fillStyle = botFade
    gctx.fillRect(0, 0, gc.width, gc.height)
    gctx.globalCompositeOperation = 'source-over'

    // Scaled boldly & clearly inside the center trigonal opening on both Desktop AND Mobile!
    const figH = (isPortrait ? 375 : 428) * mobileScale
    const figW = figH * (gc.width / gc.height)
    const gx = W * 0.50 - figW * 0.055 * xComp + Math.sin(t * 0.28) * 2.8
    const gy = H * (isPortrait ? 1.00 : 1.015) + (1 - enter) * 26 + Math.sin(t * 0.42) * 2.0

    ctx.save()
    this._drawIso(ctx, gx, gy, 0, xComp, () => {
      // Soft smoky obsidian halo behind her silhouette so her face & dark hair separate gracefully from the crimson sky
      const backGlow = ctx.createRadialGradient(figW * 0.04, -figH * 0.56, 18, figW * 0.04, -figH * 0.56, figW * 0.78)
      backGlow.addColorStop(0, 'rgba(12, 3, 5, 0.58)')
      backGlow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = backGlow
      ctx.beginPath()
      ctx.arc(figW * 0.04, -figH * 0.56, figW * 0.78, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalAlpha = this.fade * enter * 0.94
      ctx.drawImage(gc, -figW * 0.5, -figH, figW, figH)
    })
    ctx.restore()
  }

  // ===========================================================================
  // 6. RESTRAINED CINEMATIC FIERA ORB BLOOM & 35MM ANAMORPHIC FLARE
  // ===========================================================================
  _drawOrbLightshow(ctx, W, H, t, orbX, orbY, orbR, xComp, enter, orbDrive, pulse) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    this._drawIso(ctx, orbX, orbY, 0, xComp, () => {
      const haloR = orbR * (4.0 + orbDrive * 1.3)
      const halo = ctx.createRadialGradient(0, 0, orbR * 0.55, 0, 0, haloR)
      halo.addColorStop(0, `rgba(255, 246, 224, ${(enter * (0.40 + pulse * 0.20)).toFixed(3)})`)
      halo.addColorStop(0.28, `rgba(232, 118, 44, ${(enter * (0.18 + orbDrive * 0.12)).toFixed(3)})`)
      halo.addColorStop(0.62, `rgba(156, 16, 22, ${(enter * (0.12 + orbDrive * 0.09)).toFixed(3)})`)
      halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(0, 0, haloR, 0, Math.PI * 2)
      ctx.fill()

      const rayCount = 8
      const baseRot = t * 0.08
      for (let r = 0; r < rayCount; r++) {
        const ang = baseRot + (r / rayCount) * Math.PI * 2
        const rLen = orbR * (3.6 + (r % 2) * 1.3 + pulse * 0.7)
        const rSp = 0.075
        const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * rLen, Math.sin(ang) * rLen)
        const ra = enter * (0.042 + orbDrive * 0.036)
        rg.addColorStop(0, `rgba(255, 232, 188, ${(ra * 1.35).toFixed(3)})`)
        rg.addColorStop(0.5, `rgba(182, 24, 28, ${(ra * 0.42).toFixed(3)})`)
        rg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = rg
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(ang - rSp) * rLen, Math.sin(ang - rSp) * rLen)
        ctx.lineTo(Math.cos(ang + rSp) * rLen, Math.sin(ang + rSp) * rLen)
        ctx.closePath()
        ctx.fill()
      }
    })

    const flareW = W * (0.28 + orbDrive * 0.12)
    const flareH = 6 + pulse * 4
    const fl = ctx.createLinearGradient(orbX - flareW * 0.85, orbY, orbX + flareW * 0.45, orbY)
    fl.addColorStop(0, 'rgba(0,0,0,0)')
    fl.addColorStop(0.42, `rgba(178, 22, 28, ${(enter * (0.09 + orbDrive * 0.07)).toFixed(3)})`)
    fl.addColorStop(0.65, `rgba(255, 236, 198, ${(enter * (0.26 + pulse * 0.14)).toFixed(3)})`)
    fl.addColorStop(0.84, `rgba(178, 22, 28, ${(enter * (0.07 + orbDrive * 0.05)).toFixed(3)})`)
    fl.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = fl
    ctx.fillRect(orbX - flareW * 0.85, orbY - flareH * 0.5, flareW * 1.3, flareH)

    ctx.restore()
  }

  // ===========================================================================
  // 7. UNIFYING DARKWAVE FOREGROUND SMOKE, 35MM CINEMA VIGNETTE & RISING EMBERS
  //    Ties Left Skeleton, Center Sun+Sadahzinia, and Right FIERA into ONE frame!
  // ===========================================================================
  _drawAtmosphericFinish(ctx, W, H, t, sunDrive, xComp) {
    ctx.save()

    // Slow drifting low-lying smoky crimson-obsidian stage mist across the lower third of ALL 3 panes!
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const s = this.smokePuffs[i]
      const sx = (((s.x0 + t * s.speed) % 1.3) - 0.15) * W
      const sy = (s.y + Math.sin(t * 0.22 + s.phase) * 0.025) * H
      const g = ctx.createRadialGradient(sx, sy, 12, sx, sy, s.rx)
      g.addColorStop(0, 'rgba(42, 10, 12, 0.28)')
      g.addColorStop(0.55, 'rgba(18, 5, 7, 0.14)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.save()
      ctx.translate(sx, sy)
      ctx.scale(1, s.ry / s.rx)
      ctx.beginPath()
      ctx.arc(0, 0, s.rx, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Soft dark obsidian horizon mist along the windowsill & subtle top theater proscenium shadow
    const botMist = ctx.createLinearGradient(0, H * 0.76, 0, H)
    botMist.addColorStop(0, 'rgba(10, 3, 5, 0)')
    botMist.addColorStop(1, 'rgba(10, 3, 5, 0.64)')
    ctx.fillStyle = botMist
    ctx.fillRect(0, H * 0.76, W, H * 0.24)

    const topMist = ctx.createLinearGradient(0, 0, 0, H * 0.20)
    topMist.addColorStop(0, 'rgba(8, 3, 5, 0.56)')
    topMist.addColorStop(1, 'rgba(8, 3, 5, 0)')
    ctx.fillStyle = topMist
    ctx.fillRect(0, 0, W, H * 0.20)

    // 52 slow-drifting molten embers floating smoothly upward across all 3 panes
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i]
      const prog = (e.phase + t * e.speed) % 1.0
      const ex = ((e.x0 + e.drift * prog + Math.sin(t * 0.65 + e.wob) * 0.014) + 1.0) % 1.0 * W
      const ey = (1.04 - prog * 1.12) * H
      const env = smoothstep(0.0, 0.14, prog) * (1.0 - smoothstep(0.76, 1.0, prog))
      if (env < 0.02) continue

      const alpha = clamp(env * (0.34 + sunDrive * 0.24), 0, 0.76)
      const r = e.size * (0.88 + 0.22 * Math.sin(t * 1.8 + e.wob))

      ctx.save()
      ctx.translate(ex, ey)
      ctx.scale(xComp, 1)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.8)
      if (e.hot) {
        g.addColorStop(0, `rgba(255, 224, 152, ${alpha.toFixed(3)})`)
        g.addColorStop(0.42, `rgba(232, 114, 34, ${(alpha * 0.45).toFixed(3)})`)
      } else {
        g.addColorStop(0, `rgba(232, 54, 38, ${alpha.toFixed(3)})`)
        g.addColorStop(0.48, `rgba(148, 16, 20, ${(alpha * 0.36).toFixed(3)})`)
      }
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, r * 3.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    ctx.restore()
  }
}
