import figureSrc from './assets/massive-protection-figure.webp'
import handTopSrc from './assets/massive-hand-top.webp'
import handBottomSrc from './assets/massive-hand-bottom.webp'
import handLeftSrc from './assets/massive-hand-left.webp'
import handRightSrc from './assets/massive-hand-right.webp'
import twinLeftSrc from './assets/massive-twin-left.webp'
import twinRightSrc from './assets/massive-twin-right.webp'

// ============================================================================
// MassiveAttackScene — 2-Chapter Dark-Warm Surreal Psychedelic Animation
//   For Massive Attack — "Live With Me" (91 BPM)
//   Mounted natively in WebGL at z = -3.34 strictly BEHIND window mullions &
//   matte-black curtains — ZERO glitch, ZERO cold noir, ZERO tacky mandalas!
//
//   44-Second Evolving Two-Chapter Choreography:
//   • CHAPTER 1 (0.0–19.0s) — "PROTECTION" DARK-WARM BAD-DREAM SEQUENCE:
//       - Ghostly pale Protection figure rises into molten amber/oxblood mist
//       - 4 distressed vermilion stenciled hands creep in one-by-one from the
//         4 dark window borders with warm cel smear trails & lock into place
//       - Fever-dream climax: hands squeeze on 91 BPM, towering shadow-hands
//         sway behind, hand-wobbled boiling fever ripples radiate, warm wax
//         drips ooze from above & stylized vintage cartoon eyes blink in shadows
//   • TRANSITION (17.5–21.0s) — LIQUID VERTICAL SPLIT-SCREEN PAINT WASH:
//       - Chapter 1 melts into swirling smoke as the window splits cleanly down
//         x = 50% into DARK WARM OCHRE/AMBER (Left) vs DARK TEAL/COBALT (Right)!
//   • CHAPTER 2 (20.5–44.0s) — "LIVE WITH ME" TWIN SKULL FIGURES MEET & BLEND:
//       - Left half animates with warm molten amber painterly brush-waves & embers
//       - Right half animates with cool underwater verdigris streaks & indigo drops
//       - Left skull figure (warm orange halo) & Right skull figure (cool cerulean
//         halo) glide in from opposite sides and meet fingertip-to-fingertip at x = 50%!
//       - On fingertip touch: a luminous liquid electric-indigo & chalk-white
//         paint bridge blooms down the center seam, sending warm amber wisps into
//         the cool right half & cool teal/indigo veins into the warm left half!
// ============================================================================

const CYCLE_DUR = 34.0

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function easeOutBack(t) {
  const c1 = 1.32
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

export class MassiveAttackScene {
  constructor(canvas = null) {
    this.canvas = canvas || document.createElement('canvas')
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null
    this.active = false
    this.opacity = 0
    this.splitFactor = 0 // 0 = Chapter 1 (Protection fever), 1 = Chapter 2 (Twin Figures split)
    this.elapsed = 0
    this.seqElapsed = 0
    this._lastSongSec = 0
    this._lastMs = performance.now()

    this.figImg = new Image()
    this.figImg.src = figureSrc

    this.handImgs = {
      top: new Image(),
      left: new Image(),
      right: new Image(),
      bottom: new Image(),
    }
    this.handImgs.top.src = handTopSrc
    this.handImgs.left.src = handLeftSrc
    this.handImgs.right.src = handRightSrc
    this.handImgs.bottom.src = handBottomSrc

    this.twinLeftImg = new Image()
    this.twinLeftImg.src = twinLeftSrc
    this.twinRightImg = new Image()
    this.twinRightImg.src = twinRightSrc

    this.impactRipples = []
    this._lockedMask = [false, false, false, false]
    this._touchBurstFired = false
    this._lastCycleIdx = -1

    // Warm opium-amber embers & acidic ochre motes (Chapter 1 + Chapter 2 Left Half)
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      u: 0.05 + hash1(i * 19.3 + 1.1) * 0.90,
      phase: hash1(i * 37.7),
      speed: 0.044 + hash1(i * 11.9) * 0.055,
      swayAmp: 10 + hash1(i * 23.1) * 20,
      swayFreq: 0.65 + hash1(i * 41.3) * 0.85,
      size: 1.8 + hash1(i * 53.7) * 3.2,
      kind: i % 3,
    }))

    // Cool verdigris-teal & electric-indigo droplets (Chapter 2 Right Half!)
    this.coolDrops = Array.from({ length: 22 }, (_, i) => ({
      u: 0.51 + hash1(i * 23.7 + 3.1) * 0.46,
      phase: hash1(i * 47.3),
      speed: 0.052 + hash1(i * 17.1) * 0.068,
      len: 16 + hash1(i * 31.3) * 44,
      size: 1.4 + hash1(i * 59.1) * 2.2,
      kind: i % 3, // 0: pale verdigris, 1: cerulean cyan, 2: electric indigo
    }))

    // Melting warm celluloid paint drips oozing from top soffit (Chapter 1)
    this.drips = Array.from({ length: 14 }, (_, i) => ({
      u: 0.05 + (i / 13) * 0.90 + (hash1(i * 29.1) - 0.5) * 0.035,
      width: 6 + hash1(i * 17.7) * 14,
      maxLen: 0.10 + hash1(i * 43.9) * 0.24,
      speed: 0.28 + hash1(i * 13.3) * 0.34,
      phase: hash1(i * 61.1) * Math.PI * 2,
      warmTone: i % 3,
    }))

    // Surreal hand-inked vintage cartoon dream-eyes in dark outer margins (Chapter 1)
    this.dreamEyes = [
      { u: 0.14, v: 0.28, scale: 1.0, phase: 0.2, tilt: -0.14 },
      { u: 0.86, v: 0.31, scale: 0.95, phase: 2.3, tilt: 0.16 },
      { u: 0.18, v: 0.64, scale: 0.82, phase: 4.1, tilt: 0.10 },
      { u: 0.82, v: 0.62, scale: 0.86, phase: 5.5, tilt: -0.12 },
    ]

    // 6 dark rubber-hose surreal shadow tendrils swaying upward (Chapter 1)
    this.tendrils = [
      { baseU: 0.04, lean: 0.10, height: 0.56, thick: 26, phase: 0.0, freq: 0.72 },
      { baseU: 0.12, lean: 0.14, height: 0.44, thick: 19, phase: 1.4, freq: 0.88 },
      { baseU: 0.21, lean: 0.08, height: 0.30, thick: 14, phase: 2.6, freq: 1.05 },
      { baseU: 0.96, lean: -0.10, height: 0.58, thick: 26, phase: 0.8, freq: 0.76 },
      { baseU: 0.88, lean: -0.14, height: 0.45, thick: 19, phase: 2.1, freq: 0.92 },
      { baseU: 0.79, lean: -0.08, height: 0.31, thick: 14, phase: 3.4, freq: 1.02 },
    ]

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

  _drawWobbledRing(ctx, cx, cy, radius, wobbleAmp, seed, strokeStyle, lineWidth) {
    const segs = 44
    ctx.beginPath()
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2
      const w1 = Math.sin(a * 3.0 + seed * 1.4) * wobbleAmp
      const w2 = Math.cos(a * 5.0 - seed * 2.1) * (wobbleAmp * 0.55)
      const w3 = Math.sin(a * 7.0 + seed * 0.9) * (wobbleAmp * 0.28)
      const r = radius + w1 + w2 + w3
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r * 0.92
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = strokeStyle
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }

  _drawTendril(ctx, w, h, td, t, fever, kickEnv, boil) {
    const bx = td.baseU * w
    const by = h * 1.03
    const len = h * td.height * (0.72 + fever * 0.34 + kickEnv * 0.08)
    const sway1 = Math.sin(t * td.freq + td.phase) * w * 0.045
    const sway2 = Math.cos(t * (td.freq * 1.45) + td.phase * 1.3) * w * 0.032
    const c1x = bx + td.lean * w * 0.45 + sway1 * 0.6
    const c1y = by - len * 0.38
    const c2x = bx + td.lean * w * 0.95 - sway2 * 0.8
    const c2y = by - len * 0.72
    const tipX = bx + td.lean * w * 0.62 + sway1 + sway2 * 0.5 + Math.sin(boil + td.phase) * 2.5
    const tipY = by - len

    const baseHalf = td.thick * (w < 600 ? 0.58 : 1.0)
    const steps = 16
    const leftPts = []
    const rightPts = []
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const inv = 1 - u
      const x =
        inv * inv * inv * bx +
        3 * inv * inv * u * c1x +
        3 * inv * u * u * c2x +
        u * u * u * tipX
      const y =
        inv * inv * inv * by +
        3 * inv * inv * u * c1y +
        3 * inv * u * u * c2y +
        u * u * u * tipY
      const thick = baseHalf * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(u * 9.0 - t * 2.4 + td.phase))
      leftPts.push([x - thick, y])
      rightPts.push([x + thick, y])
    }

    ctx.beginPath()
    ctx.moveTo(leftPts[0][0], leftPts[0][1])
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1])
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1])
    ctx.closePath()

    const g = ctx.createLinearGradient(bx, by, tipX, tipY)
    g.addColorStop(0, 'rgba(12, 4, 7, 0.88)')
    g.addColorStop(0.65, 'rgba(26, 7, 12, 0.74)')
    g.addColorStop(1, 'rgba(72, 18, 16, 0.42)')
    ctx.fillStyle = g
    ctx.fill()

    ctx.strokeStyle = `rgba(226, 98, 36, ${(0.18 + fever * 0.22 + kickEnv * 0.14).toFixed(3)})`
    ctx.lineWidth = 1.4
    ctx.stroke()
  }

  _drawDreamEye(ctx, w, h, eye, t, fever, kickEnv, figX, figY, boil) {
    const cycle = 0.5 + 0.5 * Math.sin(t * 0.55 + eye.phase)
    const vis = fever * smoothstep(0.24, 0.68, cycle)
    if (vis < 0.02) return

    const blinkWave = Math.sin(t * 1.45 + eye.phase * 2.3)
    const openness = clamp01(1.0 - Math.pow(Math.max(0, blinkWave), 16.0)) * vis
    if (openness < 0.04) return

    const ex = eye.u * w + Math.sin(t * 0.4 + eye.phase) * 7
    const ey = eye.v * h + Math.cos(t * 0.35 + eye.phase) * 8
    const rx = (w < 600 ? 18 : 26) * eye.scale
    const ry = rx * 0.46 * openness

    ctx.save()
    ctx.translate(ex, ey)
    ctx.rotate(eye.tilt + Math.sin(t * 0.5 + eye.phase) * 0.06)
    ctx.globalAlpha *= vis * 0.78

    const aura = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx * 1.8)
    aura.addColorStop(0, 'rgba(224, 146, 48, 0.28)')
    aura.addColorStop(0.55, 'rgba(138, 28, 24, 0.14)')
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.arc(0, 0, rx * 1.8, 0, Math.PI * 2)
    ctx.fill()

    const bw = Math.sin(boil + eye.phase) * 0.8
    ctx.beginPath()
    ctx.moveTo(-rx, 0)
    ctx.quadraticCurveTo(0, -ry * 1.9 + bw, rx, 0)
    ctx.quadraticCurveTo(0, ry * 1.9 - bw, -rx, 0)
    ctx.closePath()
    ctx.fillStyle = 'rgba(236, 206, 152, 0.84)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(28, 6, 10, 0.92)'
    ctx.lineWidth = 2.0
    ctx.stroke()

    ctx.save()
    ctx.clip()
    const lookAng = Math.atan2(figY - ey, figX - ex) - eye.tilt
    const lookX = Math.cos(lookAng) * rx * 0.22
    const lookY = Math.sin(lookAng) * ry * 0.32
    const irisR = rx * 0.34
    const irisGrad = ctx.createRadialGradient(lookX, lookY, irisR * 0.2, lookX, lookY, irisR)
    irisGrad.addColorStop(0, '#c8a62c')
    irisGrad.addColorStop(0.62, '#d8481c')
    irisGrad.addColorStop(1, '#3d0a12')
    ctx.fillStyle = irisGrad
    ctx.beginPath()
    ctx.arc(lookX, lookY, irisR, 0, Math.PI * 2)
    ctx.fill()

    const pupilR = irisR * (0.42 + kickEnv * 0.22)
    ctx.fillStyle = '#0d0407'
    ctx.beginPath()
    ctx.arc(lookX, lookY, pupilR, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 240, 200, 0.85)'
    ctx.beginPath()
    ctx.arc(lookX - irisR * 0.24, lookY - irisR * 0.24, irisR * 0.14, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    ctx.restore()
  }

  _renderChapter1Protection(ctx, w, h, isPortrait, t, ct, cycleIdx, kickEnv, pulse, boil, ch1Alpha) {
    if (ch1Alpha <= 0.005) return
    ctx.save()
    ctx.globalAlpha *= ch1Alpha

    const introRise = cycleIdx > 0 ? smoothstep(0.0, 1.8, ct) : smoothstep(0.0, 2.0, ct)
    const feverIn = smoothstep(7.0, 9.0, ct)
    const feverOut = 1.0 - smoothstep(12.8, 14.6, ct)
    const fever = feverIn * feverOut
    const releaseP = smoothstep(12.6, 14.8, ct)

    const figH = Math.min(h * (isPortrait ? 0.50 : 0.58), w * (isPortrait ? 0.80 : 0.42))
    const figW = figH * (540 / 559)
    const figCx = w * 0.5 + Math.sin(t * 0.62) * (isPortrait ? 8 : 16)
    const figBaseY = h * (isPortrait ? 0.55 : 0.54)
    const figStartY = h * 0.86
    const bobY = Math.sin(t * 0.95) * (isPortrait ? 7 : 11) - kickEnv * (4 + fever * 6)
    const figCy = figStartY + (figBaseY - figStartY) * introRise + bobY

    // 1. Melting warm celluloid paint drips oozing from top soffit
    ctx.save()
    const dripIntensity = 0.44 + fever * 0.56
    for (let i = 0; i < this.drips.length; i++) {
      const d = this.drips[i]
      const dx = d.u * w
      const ooze = 0.5 + 0.5 * Math.sin(t * d.speed + d.phase)
      const len = h * d.maxLen * (0.35 + 0.65 * ooze) * dripIntensity * (1 + kickEnv * 0.14)
      const dw = d.width * (isPortrait ? 0.65 : 1.0)

      const grad = ctx.createLinearGradient(dx, 0, dx, len)
      if (d.warmTone === 0) {
        grad.addColorStop(0, 'rgba(34, 6, 10, 0.78)')
        grad.addColorStop(0.75, 'rgba(138, 28, 22, 0.48)')
        grad.addColorStop(1, 'rgba(232, 74, 30, 0.62)')
      } else if (d.warmTone === 1) {
        grad.addColorStop(0, 'rgba(26, 8, 6, 0.72)')
        grad.addColorStop(0.70, 'rgba(168, 68, 20, 0.40)')
        grad.addColorStop(1, 'rgba(236, 148, 46, 0.55)')
      } else {
        grad.addColorStop(0, 'rgba(24, 14, 6, 0.68)')
        grad.addColorStop(0.72, 'rgba(136, 102, 24, 0.34)')
        grad.addColorStop(1, 'rgba(206, 178, 52, 0.48)')
      }

      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(dx - dw * 0.55, -2)
      ctx.quadraticCurveTo(dx - dw * 0.32, len * 0.55, dx - dw * 0.36, len - dw * 0.4)
      ctx.arc(dx, len - dw * 0.4, dw * 0.38, Math.PI, 0, true)
      ctx.quadraticCurveTo(dx + dw * 0.32, len * 0.55, dx + dw * 0.55, -2)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()

    // 2. Surreal dark rubber-hose shadow tendrils swaying upward in outer bays
    ctx.save()
    const activeTendrils = isPortrait
      ? [this.tendrils[0], this.tendrils[1], this.tendrils[3], this.tendrils[4]]
      : this.tendrils
    for (let i = 0; i < activeTendrils.length; i++) {
      this._drawTendril(ctx, w, h, activeTendrils[i], t, fever, kickEnv, boil)
    }
    ctx.restore()

    // 3. Hand-inked boiling psychedelic fever ripples behind figure
    ctx.save()
    const baseRingR = figH * 0.34
    for (let r = 0; r < 4; r++) {
      const rp = (t * 0.22 + r * 0.25) % 1.0
      const rad = baseRingR + rp * Math.min(w, h) * 0.44
      const fade = Math.sin(rp * Math.PI) * (0.20 + pulse * 0.26 + fever * 0.22)
      const col =
        r % 3 === 0
          ? `rgba(234, 72, 32, ${fade.toFixed(3)})`
          : r % 3 === 1
            ? `rgba(240, 152, 52, ${(fade * 0.85).toFixed(3)})`
            : `rgba(198, 174, 48, ${(fade * (0.45 + fever * 0.55)).toFixed(3)})`
      this._drawWobbledRing(
        ctx,
        figCx,
        figCy - figH * 0.06,
        rad,
        (6 + rp * 16) * (0.8 + fever * 0.65),
        t * 1.1 + r * 2.3 + boil * 0.04,
        col,
        1.6 + (1 - rp) * 1.4
      )
    }

    for (let i = this.impactRipples.length - 1; i >= 0; i--) {
      const imp = this.impactRipples[i]
      const p = imp.age / 1.8
      const rad = figH * (0.14 + p * 0.56)
      const a = (1 - p) * (1 - p) * 0.62
      this._drawWobbledRing(
        ctx,
        imp.x,
        imp.y,
        rad,
        8 + p * 14,
        imp.seed + p * 4.0,
        `rgba(242, 78, 34, ${a.toFixed(3)})`,
        2.6 * (1 - p * 0.6)
      )
    }
    ctx.restore()

    // 4. Blinking vintage cartoon dream-eyes in outer shadows
    const eyeList = isPortrait ? [this.dreamEyes[0], this.dreamEyes[1]] : this.dreamEyes
    for (let i = 0; i < eyeList.length; i++) {
      this._drawDreamEye(ctx, w, h, eyeList[i], t, fever, kickEnv, figCx, figCy, boil)
    }

    // 5. Towering phantom shadow-hands swaying behind figure during climax
    if (fever > 0.04 && this.handImgs.left.complete && this.handImgs.right.complete) {
      ctx.save()
      ctx.globalAlpha *= fever * 0.24
      ctx.filter = 'brightness(0.18) sepia(0.8) hue-rotate(-25deg)'
      const shS = figH * 0.58
      ctx.save()
      ctx.translate(figCx - figW * 0.62, figCy - figH * 0.10 + Math.sin(t * 0.85) * 16)
      ctx.rotate(-0.22 + Math.sin(t * 0.72) * 0.14)
      ctx.drawImage(this.handImgs.left, -shS * 0.5, -shS * 0.4, shS, shS * 0.8)
      ctx.restore()

      ctx.save()
      ctx.translate(figCx + figW * 0.62, figCy - figH * 0.08 + Math.cos(t * 0.78) * 16)
      ctx.rotate(0.22 + Math.cos(t * 0.68) * 0.14)
      ctx.drawImage(this.handImgs.right, -shS * 0.5, -shS * 0.4, shS, shS * 0.8)
      ctx.restore()
      ctx.restore()
    }

    // 6. Ghostly pale Protection figure with elastic cel breathing & warm halo
    const squeezePulse = fever * (0.045 * kickEnv + 0.025 * Math.sin(t * 3.1))
    const figScaleX = 1.0 + Math.sin(t * 1.45) * 0.018 - squeezePulse + kickEnv * 0.022
    const figScaleY = 1.0 - Math.sin(t * 1.45) * 0.018 + squeezePulse * 0.8 + kickEnv * 0.016
    const figRot = Math.sin(t * 0.58) * 0.045 + Math.sin(boil) * 0.004

    ctx.save()
    const backHalo = ctx.createRadialGradient(figCx, figCy - figH * 0.05, figH * 0.05, figCx, figCy, figH * 0.68)
    backHalo.addColorStop(0, `rgba(244, 138, 48, ${(0.28 + pulse * 0.22 + fever * 0.16).toFixed(3)})`)
    backHalo.addColorStop(0.45, `rgba(186, 42, 22, ${(0.18 + pulse * 0.14 + fever * 0.12).toFixed(3)})`)
    backHalo.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = backHalo
    ctx.beginPath()
    ctx.arc(figCx, figCy, figH * 0.68, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    if (this.figImg.complete && this.figImg.naturalWidth > 0) {
      ctx.save()
      ctx.translate(figCx, figCy)
      ctx.rotate(figRot)
      ctx.scale(figScaleX, figScaleY)

      if (fever > 0.10) {
        const echoOff = (5 + kickEnv * 9) * fever
        ctx.save()
        ctx.globalAlpha *= 0.24 * fever
        ctx.filter = 'sepia(1) saturate(3.2) hue-rotate(-25deg) brightness(0.85)'
        ctx.drawImage(this.figImg, -figW * 0.5 - echoOff, -figH * 0.5 + echoOff * 0.3, figW, figH)
        ctx.filter = 'sepia(1) saturate(2.4) hue-rotate(18deg) brightness(0.9)'
        ctx.drawImage(this.figImg, -figW * 0.5 + echoOff, -figH * 0.5 - echoOff * 0.25, figW, figH)
        ctx.restore()
      }

      ctx.shadowColor = `rgba(232, 82, 32, ${(0.35 + pulse * 0.35).toFixed(3)})`
      ctx.shadowBlur = 18 + kickEnv * 10
      ctx.drawImage(this.figImg, -figW * 0.5, -figH * 0.5, figW, figH)
      ctx.restore()
    }

    // 7. The 4 distressed vermilion stenciled hands converging into their EXACT pixel-measured Protection positions!
    //    Measured directly from Robert Del Naja's Protection artwork (accounting for 97% tight crop margin):
    //      Top:    (-0.050*figW, -0.495*figH), size 0.192*figW x 0.238*figH
    //      Left:   (-0.180*figW, -0.320*figH), size 0.238*figW x 0.182*figH
    //      Right:  (+0.112*figW, -0.238*figH), size 0.234*figW x 0.185*figH
    //      Bottom: (+0.016*figW, +0.242*figH), size 0.188*figW x 0.228*figH
    const handSpec = [
      {
        key: 'top', arriveAt: 1.6, dur: 1.5,
        tx: figCx - figW * 0.050, ty: figCy - figH * 0.495,
        sx: figCx - figW * 0.14, sy: -figH * 0.22,
        w: figW * 0.192, h: figW * 0.192 * (320 / 253),
        startRot: -0.28, endRot: 0.0, squeezeX: 0, squeezeY: figH * 0.016,
      },
      {
        key: 'left', arriveAt: 3.0, dur: 1.5,
        tx: figCx - figW * 0.180, ty: figCy - figH * 0.320,
        sx: -figW * 0.26, sy: figCy - figH * 0.38,
        w: figW * 0.238, h: figW * 0.238 * (253 / 320),
        startRot: -0.24, endRot: 0.0, squeezeX: figW * 0.016, squeezeY: 0,
      },
      {
        key: 'right', arriveAt: 4.4, dur: 1.5,
        tx: figCx + figW * 0.112, ty: figCy - figH * 0.238,
        sx: w + figW * 0.26, sy: figCy - figH * 0.16,
        w: figW * 0.234, h: figW * 0.234 * (254 / 320),
        startRot: 0.26, endRot: 0.0, squeezeX: -figW * 0.016, squeezeY: 0,
      },
      {
        key: 'bottom', arriveAt: 5.8, dur: 1.5,
        tx: figCx + figW * 0.016, ty: figCy + figH * 0.242,
        sx: figCx + figW * 0.10, sy: h + figH * 0.22,
        w: figW * 0.188, h: figW * 0.188 * (320 / 253),
        startRot: 0.24, endRot: 0.0, squeezeX: 0, squeezeY: -figH * 0.016,
      },
    ]

    handSpec.forEach((hs, idx) => {
      const img = this.handImgs[hs.key]
      if (!img || !img.complete || !img.naturalWidth) return
      const rawIn = clamp01((ct - hs.arriveAt) / hs.dur)
      if (rawIn <= 0.001) return

      if (rawIn >= 0.96 && !this._lockedMask[idx]) {
        this._lockedMask[idx] = true
        this.impactRipples.push({ x: hs.tx, y: hs.ty, age: 0, seed: idx * 3.7 + t })
      }

      const inEase = rawIn < 1 ? easeOutBack(rawIn) : 1.0
      const outEase = smoothstep(idx * 0.08, 0.72 + idx * 0.07, releaseP)
      const travel = clamp01(inEase) * (1 - outEase)

      const arcCurve = Math.sin(travel * Math.PI) * (idx % 2 === 0 ? -18 : 18)
      const clutch = (0.5 + 0.5 * Math.sin(t * 2.4 + idx * 0.7) * 0.4 + kickEnv * 0.85) * fever
      const microWobbleX = Math.sin(t * 1.9 + idx * 1.7) * 2.6
      const microWobbleY = Math.cos(t * 1.6 + idx * 2.1) * 2.4

      const curX = hs.sx + (hs.tx - hs.sx) * travel + arcCurve * (1 - travel) + hs.squeezeX * clutch + microWobbleX
      const curY = hs.sy + (hs.ty - hs.sy) * travel + hs.squeezeY * clutch + microWobbleY
      const curRot = hs.startRot + (hs.endRot - hs.startRot) * travel + Math.sin(t * 1.3 + idx * 1.5) * 0.055 * (0.4 + fever * 0.8)
      const handScale = (0.94 + travel * 0.06) * (1 + kickEnv * 0.045 * (0.5 + fever * 0.7))

      const handAlpha = smoothstep(0.0, 0.16, rawIn) * (1 - smoothstep(0.70, 1.0, outEase))
      if (handAlpha <= 0.01) return

      const motionSpeed = (rawIn < 1 ? 1 - rawIn : 0) + (outEase > 0 && outEase < 1 ? 0.75 : 0) + fever * kickEnv * 0.55
      if (motionSpeed > 0.08) {
        for (let g = 2; g >= 1; g--) {
          const lag = g * (0.055 + motionSpeed * 0.03)
          const gx = hs.sx + (hs.tx - hs.sx) * clamp01(travel - lag * (outEase > 0 ? -1 : 1))
          const gy = hs.sy + (hs.ty - hs.sy) * clamp01(travel - lag * (outEase > 0 ? -1 : 1))
          ctx.save()
          ctx.globalAlpha *= handAlpha * (0.20 / g) * Math.min(1, motionSpeed * 1.4)
          ctx.translate(gx, gy)
          ctx.rotate(curRot)
          ctx.scale(handScale * (1 + g * 0.03), handScale * (1 + g * 0.03))
          ctx.drawImage(img, -hs.w * 0.5, -hs.h * 0.5, hs.w, hs.h)
          ctx.restore()
        }
      }

      ctx.save()
      ctx.globalAlpha *= handAlpha
      ctx.translate(curX, curY)
      ctx.rotate(curRot)
      ctx.scale(handScale, handScale)
      ctx.shadowColor = `rgba(240, 62, 24, ${(0.38 + pulse * 0.42).toFixed(3)})`
      ctx.shadowBlur = 14 + kickEnv * 10
      ctx.drawImage(img, -hs.w * 0.5, -hs.h * 0.5, hs.w, hs.h)
      ctx.restore()
    })

    // 8. Drifting warm opium-amber embers across Chapter 1
    ctx.save()
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i]
      const p = (m.phase + t * m.speed * (0.85 + fever * 0.45)) % 1.0
      const mx = m.u * w + Math.sin(t * m.swayFreq + m.phase * 12.0) * m.swayAmp
      const my = (1.04 - p * 1.12) * h
      const life = Math.sin(p * Math.PI)
      const a = life * (0.28 + pulse * 0.34 + fever * 0.22)
      const mr = m.size * (0.85 + kickEnv * 0.45)

      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.8)
      if (m.kind === 0) {
        mg.addColorStop(0, `rgba(255, 206, 118, ${a.toFixed(3)})`)
        mg.addColorStop(0.5, `rgba(232, 114, 34, ${(a * 0.5).toFixed(3)})`)
        mg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else if (m.kind === 1) {
        mg.addColorStop(0, `rgba(255, 116, 68, ${a.toFixed(3)})`)
        mg.addColorStop(0.5, `rgba(196, 36, 22, ${(a * 0.45).toFixed(3)})`)
        mg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else {
        mg.addColorStop(0, `rgba(234, 212, 88, ${(a * 0.92).toFixed(3)})`)
        mg.addColorStop(0.5, `rgba(176, 146, 32, ${(a * 0.42).toFixed(3)})`)
        mg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = mg
      ctx.beginPath()
      ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    ctx.restore()
  }

  // =========================================================================
  // CHAPTER 2 (20.0s–44.0s): "LIVE WITH ME" — SPLIT-SCREEN TWIN SKULL FIGURES
  //   Left half:  Dark-warm burnt ochre/amber animated with rising concentric
  //               painterly waves & warm embers
  //   Right half: Dark-cool verdigris-teal/cobalt animated with descending
  //               liquid underwater ink streaks & pale cerulean ripples
  //   Center:     Both skull figures glide in from opposite edges & touch
  //               fingertips right at x = 50%, igniting an electric-indigo &
  //               chalk-ivory liquid paint bridge that blends both halves!
  // =========================================================================
  _renderChapter2Twins(ctx, w, h, isPortrait, t, ct, kickEnv, pulse, boil, ch2Alpha) {
    if (ch2Alpha <= 0.005) return
    ctx.save()
    ctx.globalAlpha *= ch2Alpha

    // Approach (14.6s -> 19.0s) -> Fingertip Meet & Blend (19.0s -> 30.8s) -> Parting dissolve (30.8s -> 33.6s)
    const approachRaw = smoothstep(14.6, 19.0, ct)
    const partOut = smoothstep(30.6, 33.6, ct)
    const meetFactor = approachRaw * (1 - partOut)
    const joined = smoothstep(18.5, 20.2, ct) * (1 - smoothstep(30.0, 32.2, ct))

    const twinH = Math.min(h * (isPortrait ? 0.72 : 0.80), w * (isPortrait ? 0.96 : 0.50))
    const leftW = twinH * (298 / 620)
    const rightW = twinH * (302 / 620)
    const twinTopY = h - twinH * 0.94 + Math.sin(t * 0.9) * 5

    // Exact center-meeting X positions so Left's inner outstretched fingertips kiss Right's inner fingertips at x = w * 0.5!
    const meetHalfGap = (leftW + rightW) * 0.238
    const leftStartX = -leftW * 0.65
    const rightStartX = w + rightW * 0.65
    const leftTargetX = w * 0.5 - meetHalfGap
    const rightTargetX = w * 0.5 + meetHalfGap

    const leftX = leftStartX + (leftTargetX - leftStartX) * meetFactor - kickEnv * 4 * (1 - joined * 0.6)
    const rightX = rightStartX + (rightTargetX - rightStartX) * meetFactor + kickEnv * 4 * (1 - joined * 0.6)
    const handTouchY = twinTopY + twinH * 0.74

    // Trigger electric-indigo & ivory impact wave the exact instant their fingertips touch!
    if (joined > 0.35 && !this._touchBurstFired) {
      this._touchBurstFired = true
      this.impactRipples.push({ x: w * 0.5, y: handTouchY, age: 0, seed: 9.4 + t, isJoin: true })
    }

    // -------------------------------------------------------------------------
    // A. LEFT HALF ANIMATION (Clipped softly to left side, warm ochre/burnt-orange!)
    //    Slow breathing molten-amber painterly waves & rising golden embers
    // -------------------------------------------------------------------------
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w * 0.52, h)
    ctx.clip()

    // Warm concentric painterly brush-waves radiating from the left figure's burnt-orange halo
    const leftHaloX = leftX + leftW * 0.02
    const leftHaloY = twinTopY + twinH * 0.20
    for (let r = 0; r < 3; r++) {
      const rp = (t * 0.19 + r * 0.333) % 1.0
      const rad = twinH * (0.16 + rp * 0.44)
      const a = Math.sin(rp * Math.PI) * (0.24 + pulse * 0.28)
      this._drawWobbledRing(
        ctx,
        leftHaloX,
        leftHaloY,
        rad,
        5 + rp * 12,
        t * 0.9 + r * 2.1 + boil * 0.03,
        r % 2 === 0 ? `rgba(238, 124, 34, ${a.toFixed(3)})` : `rgba(222, 184, 72, ${(a * 0.85).toFixed(3)})`,
        1.8
      )
    }

    // Warm rising golden/ochre painterly dust embers on left half
    for (let i = 0; i < 16; i++) {
      const m = this.motes[i]
      const p = (m.phase + t * m.speed) % 1.0
      const mx = (0.04 + (m.u * 0.46)) * w + Math.sin(t * m.swayFreq + m.phase * 10) * 14
      const my = (1.02 - p * 1.08) * h
      const life = Math.sin(p * Math.PI)
      const a = life * (0.30 + pulse * 0.32)
      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.size * 2.6)
      mg.addColorStop(0, `rgba(255, 194, 96, ${a.toFixed(3)})`)
      mg.addColorStop(0.55, `rgba(224, 102, 26, ${(a * 0.45).toFixed(3)})`)
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = mg
      ctx.beginPath()
      ctx.arc(mx, my, m.size * 2.6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // -------------------------------------------------------------------------
    // B. RIGHT HALF ANIMATION (Clipped softly to right side, cool verdigris/indigo!)
    //    Descending liquid underwater verdigris streaks & rotating cerulean lunar arcs
    // -------------------------------------------------------------------------
    ctx.save()
    ctx.beginPath()
    ctx.rect(w * 0.48, 0, w * 0.52, h)
    ctx.clip()

    // Cool rotating cerulean-silver & indigo painterly crescent arcs around right figure's lunar halo
    const rightHaloX = rightX - rightW * 0.02
    const rightHaloY = twinTopY + twinH * 0.20
    for (let aIdx = 0; aIdx < 3; aIdx++) {
      const rad = twinH * (0.20 + aIdx * 0.095) * (1 + kickEnv * 0.04)
      const rot = t * (aIdx % 2 === 0 ? 0.32 : -0.26) + aIdx * 2.1
      const a = 0.22 + pulse * 0.26
      ctx.strokeStyle = aIdx === 2
        ? `rgba(88, 96, 255, ${(a * 0.95).toFixed(3)})`
        : `rgba(82, 212, 216, ${a.toFixed(3)})`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(rightHaloX, rightHaloY, rad, rot, rot + 2.3)
      ctx.stroke()
    }

    // Descending liquid verdigris-teal & electric-indigo painterly ink-streaks on right half
    for (let i = 0; i < this.coolDrops.length; i++) {
      const d = this.coolDrops[i]
      const p = (d.phase + t * d.speed) % 1.0
      const dx = d.u * w + Math.sin(t * 0.7 + d.phase * 9) * 8
      const dy = (p * 1.18 - 0.16) * h
      const life = Math.sin(p * Math.PI)
      const a = life * (0.22 + pulse * 0.28)
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + d.len)
      if (d.kind === 0) {
        dg.addColorStop(0, 'rgba(92, 218, 216, 0)')
        dg.addColorStop(0.6, `rgba(92, 218, 216, ${a.toFixed(3)})`)
        dg.addColorStop(1, 'rgba(92, 218, 216, 0)')
      } else if (d.kind === 1) {
        dg.addColorStop(0, 'rgba(116, 178, 232, 0)')
        dg.addColorStop(0.6, `rgba(116, 178, 232, ${a.toFixed(3)})`)
        dg.addColorStop(1, 'rgba(116, 178, 232, 0)')
      } else {
        dg.addColorStop(0, 'rgba(78, 72, 255, 0)')
        dg.addColorStop(0.6, `rgba(78, 72, 255, ${(a * 1.15).toFixed(3)})`)
        dg.addColorStop(1, 'rgba(78, 72, 255, 0)')
      }
      ctx.fillStyle = dg
      ctx.fillRect(dx, dy, d.size, d.len)
    }
    ctx.restore()

    // -------------------------------------------------------------------------
    // C. ORGANIC LIQUID PAINT SEAM & CROSS-HALF BLEND BRIDGE AT x = 50%!
    //    Electric-indigo & chalk-ivory paint drips fusing the two halves where
    //    the twin figures' fingertips meet — sending warm ochre wisps right &
    //    cool turquoise/indigo tendrils left so the two worlds visibly merge!
    // -------------------------------------------------------------------------
    ctx.save()
    const seamX = w * 0.5
    // Vertical painted electric-indigo & warm-ivory liquid seam running from hands down to horizon
    const bridgeH = h * (0.34 + joined * 0.42)
    const seamGrad = ctx.createLinearGradient(seamX, handTouchY - bridgeH * 0.42, seamX, h)
    seamGrad.addColorStop(0, 'rgba(240, 236, 228, 0)')
    seamGrad.addColorStop(0.28, `rgba(238, 236, 230, ${(0.18 + joined * 0.36 + pulse * 0.14).toFixed(3)})`)
    seamGrad.addColorStop(0.54, `rgba(74, 68, 255, ${(0.28 + joined * 0.46 + kickEnv * 0.20).toFixed(3)})`)
    seamGrad.addColorStop(1, `rgba(52, 46, 210, ${(0.16 + joined * 0.28).toFixed(3)})`)

    ctx.fillStyle = seamGrad
    ctx.beginPath()
    const seamSteps = 22
    const seamHalfW = (isPortrait ? 9 : 16) * (0.45 + joined * 0.85 + kickEnv * 0.25)
    for (let i = 0; i <= seamSteps; i++) {
      const u = i / seamSteps
      const y = (handTouchY - bridgeH * 0.38) + u * (h - (handTouchY - bridgeH * 0.38))
      const wMod = Math.sin(u * 10.0 - t * 2.1) * seamHalfW * 0.42 + Math.sin(boil + i) * 1.2
      const x = seamX - seamHalfW * (0.5 + 0.5 * Math.sin(u * Math.PI)) + wMod
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    for (let i = seamSteps; i >= 0; i--) {
      const u = i / seamSteps
      const y = (handTouchY - bridgeH * 0.38) + u * (h - (handTouchY - bridgeH * 0.38))
      const wMod = Math.cos(u * 9.0 + t * 1.9) * seamHalfW * 0.42
      const x = seamX + seamHalfW * (0.5 + 0.5 * Math.sin(u * Math.PI)) + wMod
      ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()

    // Cross-half liquid paint blend ribbons swirling FROM left into right & FROM right into left on join!
    if (joined > 0.04) {
      for (let wIdx = 0; wIdx < 4; wIdx++) {
        const goRight = wIdx % 2 === 0
        const reach = w * (0.14 + 0.14 * joined + kickEnv * 0.05) * (goRight ? 1 : -1)
        const y0 = handTouchY + (wIdx - 1.5) * (h * 0.075)
        const yEnd = y0 - h * 0.06 + Math.sin(t * 1.4 + wIdx * 1.7) * 26
        const c1x = seamX + reach * 0.45
        const c1y = y0 - 24 * Math.cos(t * 1.2 + wIdx)
        const a = joined * (0.24 + pulse * 0.28)
        ctx.strokeStyle = goRight
          ? `rgba(236, 134, 42, ${a.toFixed(3)})`   // Warm ochre/amber bleeding into cool right half!
          : `rgba(76, 198, 212, ${a.toFixed(3)})`   // Cool verdigris-teal bleeding into warm left half!
        ctx.lineWidth = 2.4 + kickEnv * 1.8
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(seamX, y0)
        ctx.quadraticCurveTo(c1x, c1y, seamX + reach, yEnd)
        ctx.stroke()
      }

      // Luminous fingertip join spark + electric-indigo aura bloom right where their hands meet!
      const joinR = (isPortrait ? 34 : 54) * (0.85 + kickEnv * 0.38) * joined
      const jg = ctx.createRadialGradient(seamX, handTouchY, 2, seamX, handTouchY, joinR)
      jg.addColorStop(0, `rgba(248, 246, 240, ${(0.72 * joined).toFixed(3)})`)
      jg.addColorStop(0.38, `rgba(82, 78, 255, ${(0.52 * joined).toFixed(3)})`)
      jg.addColorStop(0.72, `rgba(234, 132, 44, ${(0.22 * joined).toFixed(3)})`)
      jg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = jg
      ctx.beginPath()
      ctx.arc(seamX, handTouchY, joinR, 0, Math.PI * 2)
      ctx.fill()
    }

    // Any join impact wave
    for (let i = 0; i < this.impactRipples.length; i++) {
      const imp = this.impactRipples[i]
      if (!imp.isJoin) continue
      const p = imp.age / 1.8
      const rad = twinH * (0.08 + p * 0.54)
      const a = (1 - p) * (1 - p) * 0.72
      this._drawWobbledRing(ctx, imp.x, imp.y, rad, 7 + p * 12, imp.seed + p * 3.5, `rgba(92, 90, 255, ${a.toFixed(3)})`, 2.4)
      this._drawWobbledRing(ctx, imp.x, imp.y, rad * 0.86, 5 + p * 10, imp.seed + 2.0, `rgba(244, 240, 232, ${(a * 0.72).toFixed(3)})`, 1.4)
    }
    ctx.restore()

    // -------------------------------------------------------------------------
    // D. THE TWO SKULL-MASKED FIGURES GLIDING IN FROM OPPOSITE SIDES TO MEET!
    // -------------------------------------------------------------------------
    const movingAmt = (approachRaw < 0.99 ? 1 - approachRaw : 0) + (partOut > 0.01 ? partOut : 0)

    if (this.twinLeftImg.complete && this.twinLeftImg.naturalWidth > 0) {
      // Warm painterly motion afterimage while gliding in from left
      if (movingAmt > 0.04) {
        ctx.save()
        ctx.globalAlpha *= 0.24 * Math.min(1, movingAmt * 1.4)
        ctx.filter = 'sepia(0.8) saturate(2.2) brightness(0.9)'
        ctx.drawImage(this.twinLeftImg, leftX - leftW * 0.5 - 24 * movingAmt, twinTopY, leftW, twinH)
        ctx.restore()
      }
      ctx.save()
      const lBreath = 1 + kickEnv * 0.018
      ctx.translate(leftX, twinTopY + twinH * 0.5)
      ctx.rotate(Math.sin(t * 0.72) * 0.018)
      ctx.scale(lBreath, 1 / Math.sqrt(lBreath))
      ctx.shadowColor = `rgba(232, 118, 34, ${(0.34 + pulse * 0.34).toFixed(3)})`
      ctx.shadowBlur = 18 + kickEnv * 8
      ctx.drawImage(this.twinLeftImg, -leftW * 0.5, -twinH * 0.5, leftW, twinH)
      ctx.restore()
    }

    if (this.twinRightImg.complete && this.twinRightImg.naturalWidth > 0) {
      // Cool painterly motion afterimage while gliding in from right
      if (movingAmt > 0.04) {
        ctx.save()
        ctx.globalAlpha *= 0.24 * Math.min(1, movingAmt * 1.4)
        ctx.filter = 'hue-rotate(175deg) saturate(1.8) brightness(0.95)'
        ctx.drawImage(this.twinRightImg, rightX - rightW * 0.5 + 24 * movingAmt, twinTopY, rightW, twinH)
        ctx.restore()
      }
      ctx.save()
      const rBreath = 1 + kickEnv * 0.018
      ctx.translate(rightX, twinTopY + twinH * 0.5)
      ctx.rotate(-Math.sin(t * 0.72 + 0.6) * 0.018)
      ctx.scale(rBreath, 1 / Math.sqrt(rBreath))
      ctx.shadowColor = `rgba(76, 198, 214, ${(0.36 + pulse * 0.36).toFixed(3)})`
      ctx.shadowBlur = 18 + kickEnv * 8
      ctx.drawImage(this.twinRightImg, -rightW * 0.5, -twinH * 0.5, rightW, twinH)
      ctx.restore()
    }

    ctx.restore()
  }

  render({ isActive, songSec, beatEnergy }) {
    if (!this.ctx || !this.width || !this.height) return false
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastMs) / 1000))
    this._lastMs = now

    const targetOp = isActive ? 1 : 0
    this.opacity += (targetOp - this.opacity) * Math.min(1, dt * (isActive ? 2.6 : 7.5))
    if (this.opacity < 0.015 && !isActive) {
      if (this.active) {
        this.active = false
        this.opacity = 0
        this.splitFactor = 0
        this.seqElapsed = 0
        this._lastSongSec = 0
        this.impactRipples = []
        this._lockedMask = [false, false, false, false]
        this._touchBurstFired = false
        this._lastCycleIdx = -1
        this.ctx.clearRect(0, 0, this.width, this.height)
      }
      return false
    }

    if (!this.active && isActive) {
      this.seqElapsed = 0
      this.splitFactor = 0
      this.impactRipples = []
      this._lockedMask = [false, false, false, false]
      this._touchBurstFired = false
      this._lastCycleIdx = -1
    } else if (isActive && songSec < 0.45 && this._lastSongSec > 2.5) {
      this.seqElapsed = 0
      this.splitFactor = 0
      this.impactRipples = []
      this._lockedMask = [false, false, false, false]
      this._touchBurstFired = false
      this._lastCycleIdx = -1
    }
    this._lastSongSec = songSec
    this.active = true
    this.elapsed += dt
    if (isActive) this.seqElapsed += dt

    // Advance active impact ripples cleanly
    for (let i = this.impactRipples.length - 1; i >= 0; i--) {
      this.impactRipples[i].age += dt
      if (this.impactRipples[i].age > 1.8) this.impactRipples.splice(i, 1)
    }

    const t = this.elapsed
    const clock = songSec > 0.05 ? songSec : this.seqElapsed
    const cycleIdx = Math.floor(this.seqElapsed / CYCLE_DUR)
    const ct = this.seqElapsed % CYCLE_DUR
    if (cycleIdx !== this._lastCycleIdx) {
      this._lastCycleIdx = cycleIdx
      this._lockedMask = [false, false, false, false]
      this._touchBurstFired = false
    }

    // 91 BPM Massive Attack heartbeat & snare groove engine
    const beatPos = (clock * 91.0) / 60.0
    const kickEnv = Math.exp(-((beatPos * 0.5) % 1) * 5.2)
    const snareEnv = Math.exp(-((beatPos * 0.5 + 0.5) % 1) * 6.8)
    const pulse = clamp01(Math.max(beatEnergy, kickEnv * 0.78 + snareEnv * 0.45))
    const boil = Math.floor(t * 12.0) * 1.73

    // Clean cross-dissolve between Chapter 1 (0..14.6s) and Chapter 2 (14.6..34.0s) — zero overlap!
    const splitIn = smoothstep(14.0, 16.0, ct)
    const splitOut = 1.0 - smoothstep(31.4, 33.8, ct)
    this.splitFactor = splitIn * splitOut
    const ch1Alpha = 1.0 - smoothstep(13.2, 14.8, ct)
    const ch2Alpha = smoothstep(14.4, 16.0, ct) * splitOut

    const ctx = this.ctx
    const w = this.width
    const h = this.height
    const isPortrait = w / h < 0.85

    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.globalAlpha = this.opacity

    this._renderChapter1Protection(ctx, w, h, isPortrait, t, ct, cycleIdx, kickEnv, pulse, boil, ch1Alpha)
    this._renderChapter2Twins(ctx, w, h, isPortrait, t, ct, kickEnv, pulse, boil, ch2Alpha)

    ctx.restore()
    return true
  }
}
