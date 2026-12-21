import thisIsFineSrc from './assets/this-is-fine.png'
import vibeCoderSrc from './assets/vibe-coder.png'
import devBathrobeSrc from './assets/dev-bathrobe.png'

// ============================================================================
// NukeSequence — "DO NOT PRESS" Desk Red Button Cinematic Easter Egg
//   Act 1: "This is fine." meme + black curtains sweep wide open
//   Act 2: Goofy cartoon kid vibe-coder struts outside the Aegean window,
//          yells "SWARM IT!!" & "ONLY NERDS KNOW WHAT GIT IS!!", then "DEPLOY!!"
//   Act 3: Nuke falls from sky into the Aegean Sea -> volumetric mushroom cloud
//          -> gradual blinding pure light (held 4.5s) -> pitch black
//   Act 4: Ferris Bueller's Day Off post-credits finale — red-bathrobe CRT-head
//          architect walks forward from pitch black & types terminal monologue
//          directly inside his PC monitor head
// ============================================================================

const FERRIS_LINES = [
  { text: 'Are you still here?', pauseAfter: 920 },
  { text: "Didn't you hear? It's over — like, over over.", pauseAfter: 1020 },
  { text: 'A baby can now build you a production enterprise application.', pauseAfter: 1120 },
  { text: "It's over. Go home. Go.", pauseAfter: 900 },
]

export class NukeSequence {
  constructor({ world, stage3d, audio, onStart, onEnd }) {
    this.world = world
    this.stage3d = stage3d
    this.audio = audio
    this.onStart = onStart
    this.onEnd = onEnd

    this.active = false
    this.startTime = 0
    this.rafId = null
    this.timeouts = []
    this.triggeredEvents = new Set()
    this.particles = []
    this.typingActive = false

    this._cacheDom()
    this._bindEvents()
  }

  _cacheDom() {
    this.windowStage = document.getElementById('window-nuke-stage')
    this.fxCanvas = document.getElementById('nuke-fx-canvas')
    this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext('2d') : null

    this.vibeWrap = document.getElementById('vibe-coder-wrap')
    this.vibeImg = document.getElementById('vibe-coder-img')
    this.vibeBubble = document.getElementById('vibe-coder-bubble')

    this.nukeEl = document.getElementById('falling-nuke')
    this.fineOverlay = document.getElementById('fine-meme-overlay')
    this.fineImg = document.getElementById('fine-meme-img')

    this.whiteoutEl = document.getElementById('nuke-whiteout')
    this.ferrisOverlay = document.getElementById('ferris-finale')
    this.ferrisActor = document.getElementById('ferris-actor')
    this.ferrisImg = document.getElementById('ferris-img')
    this.ferrisCrt = document.getElementById('ferris-crt-screen')
    this.ferrisText = document.getElementById('ferris-terminal-text')
    this.actionsWrap = document.getElementById('ferris-actions')
    this.sensesBtn = document.getElementById('ferris-senses-btn')
    this.madnessBtn = document.getElementById('ferris-madness-btn')
    this.pleaShown = false
    this.madnessDodges = 0

    this.shakeTargets = [
      document.getElementById('bg'),
      document.getElementById('stage3d'),
      this.windowStage,
    ].filter(Boolean)

    if (this.fineImg) this.fineImg.src = thisIsFineSrc
    if (this.vibeImg) this.vibeImg.src = vibeCoderSrc
    if (this.ferrisImg) this.ferrisImg.src = devBathrobeSrc
  }

  _bindEvents() {
    if (this.sensesBtn) {
      this.sensesBtn.addEventListener('click', () => this.stop())
    }
    if (this.madnessBtn) {
      const dodgeHandler = (e) => {
        if (!this.active || !this.actionsWrap?.classList.contains('visible')) return
        e.preventDefault()
        e.stopPropagation()
        this._dodgeMadnessButton(e)
      }
      this.madnessBtn.addEventListener('pointerenter', dodgeHandler)
      this.madnessBtn.addEventListener('pointerdown', dodgeHandler)
      this.madnessBtn.addEventListener('click', dodgeHandler)
      this.madnessBtn.addEventListener('focus', dodgeHandler)
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.active) {
        this.stop()
      }
    })
  }

  _dodgeMadnessButton(e) {
    if (!this.madnessBtn) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    const btnRect = this.madnessBtn.getBoundingClientRect()
    const sensesRect = this.sensesBtn?.getBoundingClientRect()

    // On the first dodge, re-parent into #ferris-finale so viewport-fixed coordinates are 100% exact
    // while "Come back to your senses" glides smoothly to dead-center of the bottom bar!
    if (!this.madnessBtn.classList.contains('dodging')) {
      this.ferrisOverlay?.appendChild(this.madnessBtn)
      this.madnessBtn.style.left = `${btnRect.left + btnRect.width / 2}px`
      this.madnessBtn.style.top = `${btnRect.top + btnRect.height / 2}px`
      this.madnessBtn.classList.add('dodging')
      // Force layout before moving to new position
      void this.madnessBtn.offsetWidth
    }

    const cursorX = e?.clientX ?? btnRect.left + btnRect.width / 2
    const cursorY = e?.clientY ?? btnRect.top + btnRect.height / 2

    // Pick a playful far-away corner/edge spot away from cursor AND away from the CRT monitor & senses button
    const padX = Math.max(120, btnRect.width * 0.65)
    const padY = 64
    const candidates = [
      { x: padX, y: padY },
      { x: vw - padX, y: padY },
      { x: padX, y: vh * 0.52 },
      { x: vw - padX, y: vh * 0.52 },
      { x: padX, y: vh - padY * 1.4 },
      { x: vw - padX, y: vh - padY * 1.4 },
    ]

    let best = candidates[this.madnessDodges % candidates.length]
    let bestScore = -1
    candidates.forEach((c) => {
      const distCursor = Math.hypot(c.x - cursorX, c.y - cursorY)
      const distSenses = sensesRect ? Math.hypot(c.x - (sensesRect.left + sensesRect.width / 2), c.y - (sensesRect.top + sensesRect.height / 2)) : 300
      const score = distCursor + Math.min(distSenses, 280) * 0.4 + Math.random() * 60
      if (distCursor > 210 && score > bestScore) {
        bestScore = score
        best = c
      }
    })

    this.madnessDodges++
    this.madnessBtn.style.left = `${best.x}px`
    this.madnessBtn.style.top = `${best.y}px`

    // Herd/nudge the user back toward "Come back to your senses" by pulsing & spotlighting it
    if (this.sensesBtn) {
      this.sensesBtn.classList.add('herded')
      this.sensesBtn.focus({ preventScroll: true })
      this._schedule(() => this.sensesBtn?.classList.remove('herded'), 900)
    }

    // Play a quick panicked key-tick and print the plea directly inside his CRT monitor head!
    this.audio.playKeyTick()
    if (!this.pleaShown) {
      this.pleaShown = true
      this._typePleaOnCrt('please mate i have to eat somehow')
    }
  }

  _typePleaOnCrt(message) {
    if (!this.ferrisText) return
    this.typingActive = false
    let idx = 0
    const renderPlea = (slice) => {
      if (!this.ferrisText) return
      this.ferrisText.innerHTML =
        `<div class="crt-line"><span class="crt-prompt">&gt;</span> It's over. Go home. Go.</div>` +
        `<div class="crt-line crt-plea"><span class="crt-prompt">&gt;</span> ${slice}<span class="crt-cursor"></span></div>`
    }
    renderPlea('')
    const step = () => {
      if (!this.active) return
      idx++
      renderPlea(message.slice(0, idx))
      if (idx % 2 === 1) this.audio.playKeyTick()
      if (idx < message.length) {
        this._schedule(step, 34 + Math.random() * 18)
      }
    }
    this._schedule(step, 60)
  }

  _schedule(fn, delayMs) {
    const id = setTimeout(() => {
      if (this.active) fn()
    }, delayMs)
    this.timeouts.push(id)
    return id
  }

  _clearTimers() {
    this.timeouts.forEach((id) => clearTimeout(id))
    this.timeouts = []
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  _syncWindowBounds() {
    if (!this.windowStage || !this.world) return null
    const rect = this.world.getWindowScreenRect()
    this.windowStage.style.left = `${rect.left}px`
    this.windowStage.style.top = `${rect.top}px`
    this.windowStage.style.width = `${rect.width}px`
    this.windowStage.style.height = `${rect.height}px`

    if (this.fxCanvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cw = Math.max(2, Math.floor(rect.width * dpr))
      const ch = Math.max(2, Math.floor(rect.height * dpr))
      if (this.fxCanvas.width !== cw || this.fxCanvas.height !== ch) {
        this.fxCanvas.width = cw
        this.fxCanvas.height = ch
      }
    }
    return rect
  }

  start() {
    if (this.active) return
    this.active = true
    this.triggeredEvents.clear()
    this.particles = []
    this.typingActive = false
    this.startTime = performance.now()

    if (this.onStart) this.onStart()
    this.audio.playRedButton()
    this.world.forceCurtainsOpen(true)

    document.body.classList.add('nuke-active')
    this._syncWindowBounds()

    // Reset all scene element visuals
    this.windowStage?.classList.add('active')
    this.fineOverlay?.classList.remove('visible', 'fade-out')
    this.vibeWrap?.classList.remove('visible', 'blasted')
    this.vibeBubble?.classList.remove('visible', 'shout')
    this.nukeEl?.classList.remove('visible')
    if (this.whiteoutEl) {
      this.whiteoutEl.classList.remove('active')
      this.whiteoutEl.style.opacity = '0'
      this.whiteoutEl.style.background = ''
    }
    if (this.ferrisOverlay) {
      this.ferrisOverlay.classList.remove('active', 'walking', 'closeup')
      this.ferrisOverlay.style.opacity = '0'
    }
    if (this.ferrisActor) {
      this.ferrisActor.style.transform = 'translateY(14%) scale(0.46)'
      this.ferrisActor.style.opacity = '0'
    }
    this.ferrisCrt?.classList.remove('powered-on')
    if (this.ferrisText) this.ferrisText.innerHTML = ''
    this.pleaShown = false
    this.madnessDodges = 0
    this.actionsWrap?.classList.remove('visible')
    this.sensesBtn?.classList.remove('herded')
    if (this.madnessBtn) {
      this.madnessBtn.classList.remove('dodging')
      this.madnessBtn.style.left = ''
      this.madnessBtn.style.top = ''
      if (this.actionsWrap && this.madnessBtn.parentElement !== this.actionsWrap) {
        this.actionsWrap.appendChild(this.madnessBtn)
      }
    }
    if (this.fxCtx && this.fxCanvas) {
      this.fxCtx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height)
    }

    // Pop in "This is fine." meme right after button press!
    this._schedule(() => {
      this.fineOverlay?.classList.add('visible')
    }, 180)

    this._tick()
  }

  stop() {
    if (!this.active) return
    this.active = false
    this.typingActive = false
    this._clearTimers()

    document.body.classList.remove('nuke-active')
    this.world.forceCurtainsOpen(false)

    this.windowStage?.classList.remove('active')
    this.fineOverlay?.classList.remove('visible', 'fade-out')
    this.vibeWrap?.classList.remove('visible', 'blasted')
    this.vibeBubble?.classList.remove('visible', 'shout')
    this.nukeEl?.classList.remove('visible')

    if (this.whiteoutEl) {
      this.whiteoutEl.classList.remove('active')
      this.whiteoutEl.style.opacity = '0'
    }
    if (this.ferrisOverlay) {
      this.ferrisOverlay.classList.remove('active', 'walking', 'closeup')
      this.ferrisOverlay.style.opacity = '0'
    }
    this.ferrisCrt?.classList.remove('powered-on')
    this.actionsWrap?.classList.remove('visible')
    this.sensesBtn?.classList.remove('herded')
    if (this.madnessBtn) {
      this.madnessBtn.classList.remove('dodging')
      this.madnessBtn.style.left = ''
      this.madnessBtn.style.top = ''
      if (this.actionsWrap && this.madnessBtn.parentElement !== this.actionsWrap) {
        this.actionsWrap.appendChild(this.madnessBtn)
      }
    }
    this.pleaShown = false
    this.madnessDodges = 0
    this._setShake(0, 0)

    if (this.fxCtx && this.fxCanvas) {
      this.fxCtx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height)
    }

    if (this.onEnd) this.onEnd()
  }

  _once(key, fn) {
    if (this.triggeredEvents.has(key)) return
    this.triggeredEvents.add(key)
    fn()
  }

  _setShake(dx, dy) {
    const val = dx === 0 && dy === 0 ? '' : `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
    this.shakeTargets.forEach((el) => {
      el.style.transform = val
    })
  }

  _showBubble(text, isShout = false) {
    if (!this.vibeBubble) return
    this.vibeBubble.textContent = text
    this.vibeBubble.classList.remove('visible', 'shout')
    // Force reflow for crisp comic pop-in
    void this.vibeBubble.offsetWidth
    if (isShout) this.vibeBubble.classList.add('shout')
    this.vibeBubble.classList.add('visible')
  }

  _startFerrisTyping() {
    if (this.typingActive || !this.ferrisText) return
    this.typingActive = true

    let lineIdx = 0
    let charIdx = 0
    const completedLines = []

    const render = (currentPartial = '') => {
      if (!this.ferrisText) return
      const rows = completedLines
        .map((l) => `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${l}</div>`)
        .join('')
      const activeRow =
        lineIdx < FERRIS_LINES.length
          ? `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${currentPartial}<span class="crt-cursor"></span></div>`
          : `<div class="crt-line crt-end-cursor"><span class="crt-prompt">&gt;</span> <span class="crt-cursor"></span></div>`
      this.ferrisText.innerHTML = rows + activeRow
    }

    render('')

    const stepChar = () => {
      if (!this.active || !this.typingActive) return
      if (lineIdx >= FERRIS_LINES.length) {
        render('')
        this._schedule(() => {
          this.actionsWrap?.classList.add('visible')
        }, 650)
        return
      }

      const item = FERRIS_LINES[lineIdx]
      charIdx++
      const slice = item.text.slice(0, charIdx)
      render(slice)

      const ch = item.text[charIdx - 1]
      if (ch && ch !== ' ' && charIdx % 2 === 1) {
        this.audio.playKeyTick()
      }

      if (charIdx < item.text.length) {
        const extraPause = ch === ',' || ch === '?' || ch === '.' || ch === '—' ? 140 : 0
        this._schedule(stepChar, 42 + Math.random() * 24 + extraPause)
      } else {
        completedLines.push(item.text)
        lineIdx++
        charIdx = 0
        this._schedule(stepChar, item.pauseAfter)
      }
    }

    this._schedule(stepChar, 360)
  }

  _drawMushroomCloud(rect, impactAge) {
    if (!this.fxCtx || !this.fxCanvas) return
    const ctx = this.fxCtx
    const cw = this.fxCanvas.width
    const ch = this.fxCanvas.height
    const dpr = cw / Math.max(1, rect.width)

    ctx.clearRect(0, 0, cw, ch)
    if (impactAge <= 0) return

    const cx = cw * 0.5
    // Sea impact sits slightly below the Aegean horizon line inside the window!
    const impactY = Math.min(ch * 0.88, (rect.horizonY + rect.height * 0.08) * dpr)
    const growth = Math.min(1, impactAge / 2.6)
    const ease = 1 - Math.pow(1 - growth, 2.6)

    // 1. Expanding incandescent atmospheric sky illumination
    const skyGlowR = cw * (0.3 + ease * 0.85)
    const skyGrad = ctx.createRadialGradient(cx, impactY - ch * 0.25 * ease, 0, cx, impactY - ch * 0.25 * ease, skyGlowR)
    skyGrad.addColorStop(0, `rgba(255, 248, 224, ${Math.min(0.95, 0.72 + ease * 0.25)})`)
    skyGrad.addColorStop(0.28, `rgba(255, 166, 72, ${0.58 * (1 - Math.max(0, impactAge - 2.4) * 0.15)})`)
    skyGrad.addColorStop(0.62, `rgba(186, 62, 32, ${0.32})`)
    skyGrad.addColorStop(1, 'rgba(20, 8, 6, 0)')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, cw, ch)

    // 2. Fast horizontal shockwave / condensation ring skimming across the Aegean Sea
    const ringProgress = Math.min(1, impactAge / 1.45)
    if (ringProgress < 1) {
      const ringAlpha = (1 - ringProgress) * 0.85
      const rx = cw * (0.06 + ringProgress * 0.62)
      const ry = ch * (0.015 + ringProgress * 0.065)
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx, impactY, rx, ry, 0, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 245, 225, ${ringAlpha})`
      ctx.lineWidth = (4 + (1 - ringProgress) * 10) * dpr
      ctx.stroke()
      ctx.restore()
    }

    // 3. Rising glowing mushroom stem column lifting Aegean sea spray
    const stemH = ch * (0.12 + ease * 0.56)
    const stemBaseW = cw * (0.045 + ease * 0.055)
    const stemTopW = cw * (0.028 + ease * 0.032)
    const capY = impactY - stemH

    const stemGrad = ctx.createLinearGradient(cx - stemBaseW, impactY, cx + stemBaseW, capY)
    stemGrad.addColorStop(0, 'rgba(65, 34, 24, 0.92)')
    stemGrad.addColorStop(0.35, 'rgba(225, 118, 46, 0.94)')
    stemGrad.addColorStop(0.55, 'rgba(255, 228, 168, 0.98)')
    stemGrad.addColorStop(0.75, 'rgba(196, 84, 34, 0.92)')
    stemGrad.addColorStop(1, 'rgba(54, 26, 20, 0.9)')

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(cx - stemBaseW * 1.35, impactY + ch * 0.04)
    ctx.quadraticCurveTo(cx - stemBaseW * 0.55, impactY - stemH * 0.45, cx - stemTopW, capY + ch * 0.04)
    ctx.lineTo(cx + stemTopW, capY + ch * 0.04)
    ctx.quadraticCurveTo(cx + stemBaseW * 0.55, impactY - stemH * 0.45, cx + stemBaseW * 1.35, impactY + ch * 0.04)
    ctx.closePath()
    ctx.fillStyle = stemGrad
    ctx.fill()

    // Base sea-spray skirt collar
    const skirtGrad = ctx.createRadialGradient(cx, impactY, 0, cx, impactY, stemBaseW * 2.6)
    skirtGrad.addColorStop(0, 'rgba(255, 244, 215, 0.92)')
    skirtGrad.addColorStop(0.5, 'rgba(230, 140, 75, 0.65)')
    skirtGrad.addColorStop(1, 'rgba(90, 52, 42, 0)')
    ctx.fillStyle = skirtGrad
    ctx.beginPath()
    ctx.ellipse(cx, impactY, stemBaseW * 2.5, ch * 0.055 * (0.5 + ease * 0.7), 0, 0, Math.PI * 2)
    ctx.fill()

    // Mid-stem condensation collar ring
    if (ease > 0.25) {
      const collarY = impactY - stemH * 0.46
      ctx.beginPath()
      ctx.ellipse(cx, collarY, stemBaseW * (1.2 + ease * 0.7), ch * 0.022, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 238, 214, ${0.42 * ease})`
      ctx.fill()
    }

    // 4. Volumetric billowing multi-puff Mushroom Cap!
    const capW = cw * (0.09 + ease * 0.27)
    const capH = ch * (0.075 + ease * 0.19)
    const puffs = [
      { ox: -0.68, oy: 0.14, r: 0.52, phase: 0.3 },
      { ox: 0.68, oy: 0.14, r: 0.52, phase: 1.7 },
      { ox: -0.42, oy: -0.22, r: 0.62, phase: 2.4 },
      { ox: 0.42, oy: -0.22, r: 0.62, phase: 3.1 },
      { ox: 0.0, oy: -0.36, r: 0.72, phase: 0.9 },
      { ox: -0.22, oy: 0.2, r: 0.48, phase: 4.1 },
      { ox: 0.22, oy: 0.2, r: 0.48, phase: 5.0 },
      { ox: 0.0, oy: 0.02, r: 0.64, phase: 2.0 },
    ]

    puffs.forEach((pf) => {
      const churn = Math.sin(impactAge * 2.4 + pf.phase) * 0.04
      const px = cx + pf.ox * capW * (1 + churn)
      const py = capY + pf.oy * capH
      const pr = capH * pf.r * (1.05 + ease * 0.18)

      const pg = ctx.createRadialGradient(px, py + pr * 0.28, pr * 0.08, px, py, pr)
      // Hot glowing amber/white underside transitioning to deep smoky crimson-charcoal top!
      pg.addColorStop(0, 'rgba(255, 246, 212, 0.95)')
      pg.addColorStop(0.38, 'rgba(248, 134, 48, 0.92)')
      pg.addColorStop(0.72, 'rgba(138, 44, 28, 0.88)')
      pg.addColorStop(1, 'rgba(34, 20, 22, 0)')
      ctx.fillStyle = pg
      ctx.beginPath()
      ctx.arc(px, py, pr, 0, Math.PI * 2)
      ctx.fill()
    })

    // 5. Incandescent initial flash core right at impact (0s -> 1.1s)
    if (impactAge < 1.2) {
      const flashA = Math.pow(1 - impactAge / 1.2, 1.5)
      const flashR = cw * (0.14 + (1 - flashA) * 0.35)
      const fg = ctx.createRadialGradient(cx, impactY, 0, cx, impactY, flashR)
      fg.addColorStop(0, `rgba(255, 255, 255, ${flashA})`)
      fg.addColorStop(0.45, `rgba(255, 244, 204, ${flashA * 0.78})`)
      fg.addColorStop(1, 'rgba(255, 190, 90, 0)')
      ctx.fillStyle = fg
      ctx.beginPath()
      ctx.arc(cx, impactY, flashR, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  _tick() {
    if (!this.active) return
    const t = (performance.now() - this.startTime) / 1000
    const rect = this._syncWindowBounds()

    // =========================================================================
    // ACT 2: WHITE-COLLAR MATCHA VIBE CODER WALKING TO CENTER, THEN SPEAKING
    //   0.55s -> 3.45s : Struts from left edge to dead center (NO bubbles yet!)
    //   3.55s -> 6.00s : "SWARM IT!!" (2.45s clear read)
    //   6.00s -> 8.85s : "ONLY NERDS KNOW WHAT GIT IS!!" (2.85s clear read)
    //   8.85s -> 10.2s : "DEPLOY!!" (1.35s dramatic trigger before nuke drops!)
    // =========================================================================
    if (t >= 0.55 && t < 12.15 && this.vibeWrap) {
      this._once('vibe-enter', () => {
        this.vibeWrap.classList.add('visible')
      })

      if (t < 3.45) {
        // Confident stride to dead-center of the panoramic Aegean window
        const walkProgress = Math.min(1, (t - 0.55) / 2.9)
        const easeWalk = 1 - Math.pow(1 - walkProgress, 1.45)
        const leftPct = -10 + easeWalk * 60 // -10% -> 50% dead-center!
        const bobPx = Math.abs(Math.sin(t * 8.5)) * -7
        const tiltDeg = Math.sin(t * 8.5) * 2.2
        this.vibeWrap.style.left = `${leftPct}%`
        this.vibeWrap.style.transform = `translate(-50%, ${bobPx.toFixed(1)}px) rotate(${tiltDeg.toFixed(1)}deg)`
      } else if (t < 8.85) {
        // Planted smugly at dead-center delivering his pitch with subtle breathing sway
        const idleBob = Math.sin((t - 3.45) * 2.8) * -2.2
        this.vibeWrap.style.left = '50%'
        this.vibeWrap.style.transform = `translate(-50%, ${idleBob.toFixed(1)}px)`
      } else if (t < 11.95) {
        // Excited triumphant hop on "DEPLOY!!"
        const deployAge = t - 8.85
        const hop = deployAge < 0.55 ? Math.sin((deployAge / 0.55) * Math.PI) * -18 : 0
        const jitter = deployAge < 0.75 ? Math.sin(deployAge * 40) * 1.8 : 0
        this.vibeWrap.style.left = '50%'
        this.vibeWrap.style.transform = `translate(-50%, ${hop.toFixed(1)}px) rotate(${jitter.toFixed(1)}deg)`
      }

      if (t >= 3.55) {
        this._once('shout-1', () => {
          this.audio.playVibeShout(1)
          this._showBubble('SWARM IT!!', false)
        })
      }
      if (t >= 6.0) {
        this._once('shout-2', () => {
          this.audio.playVibeShout(2)
          this._showBubble('ONLY NERDS KNOW WHAT GIT IS!!', false)
        })
      }
      if (t >= 8.85) {
        this._once('shout-3', () => {
          this.audio.playVibeShout(3)
          this._showBubble('DEPLOY!!', true)
        })
      }
    }

    // =========================================================================
    // ACT 3A: NUKE FALLING FROM THE SKY INTO THE AEGEAN SEA (10.2s -> 11.95s)
    // =========================================================================
    if (t >= 10.2 && t < 11.97 && this.nukeEl && rect) {
      this._once('nuke-drop', () => {
        this.nukeEl.classList.add('visible')
        this.audio.playNukeWhistle(1.72)
      })
      const fallT = Math.min(1, (t - 10.2) / 1.75)
      const accel = fallT * fallT // realistic gravitational plunge
      const startY = -rect.height * 0.2
      const endY = rect.horizonY + rect.height * 0.07
      const curY = startY + (endY - startY) * accel
      this.nukeEl.style.top = `${curY}px`
    }

    // =========================================================================
    // ACT 3B: SEA IMPACT -> MUSHROOM CLOUD -> GRADUAL PURE WHITE LIGHT (11.95s -> 20.6s)
    // =========================================================================
    if (t >= 11.95) {
      this._once('nuke-impact', () => {
        this.nukeEl?.classList.remove('visible')
        this.vibeWrap?.classList.add('blasted')
        this.vibeBubble?.classList.remove('visible')
        this.audio.playNukeBoom()
      })

      const impactAge = t - 11.95
      if (rect && t < 16.8) {
        this._drawMushroomCloud(rect, impactAge)
      }

      // Camera shockwave rumble decaying smoothly over 1.45s
      if (impactAge < 1.45) {
        const mag = Math.pow(1 - impactAge / 1.45, 1.8) * 14
        const dx = (Math.random() * 2 - 1) * mag
        const dy = (Math.random() * 2 - 1) * mag
        this._setShake(dx, dy)
      } else {
        this._setShake(0, 0)
      }

      // Gradual bloom into PURE BLINDING WHITE LIGHT (13.6s -> 16.1s), then HOLD 4.5s (16.1s -> 20.6s)!
      if (t >= 13.6 && t < 20.6 && this.whiteoutEl) {
        this._once('whiteout-start', () => {
          this.whiteoutEl.classList.add('active')
          this.fineOverlay?.classList.add('fade-out')
        })
        const bloom = Math.min(1, (t - 13.6) / 2.5)
        const easeBloom = bloom * bloom * (3 - 2 * bloom)
        this.whiteoutEl.style.opacity = String(easeBloom)
        // Warm golden-white -> pure blinding #ffffff light filling everything
        const g = Math.round(252 + 3 * easeBloom)
        const b = Math.round(238 + 17 * easeBloom)
        this.whiteoutEl.style.background = `rgb(255, ${g}, ${b})`
      }
    }

    // =========================================================================
    // ACT 3C: FADE FROM PURE LIGHT TO PITCH BLACK (20.6s -> 21.85s)
    // =========================================================================
    if (t >= 20.6 && this.ferrisOverlay) {
      this._once('blackout-start', () => {
        this.ferrisOverlay.classList.add('active')
        // Hide underlying window FX once fully covered
        this.fineOverlay?.classList.remove('visible')
      })
      const blackT = Math.min(1, (t - 20.6) / 1.25)
      const easeBlack = blackT * blackT * (3 - 2 * blackT)
      this.ferrisOverlay.style.opacity = String(easeBlack)
      if (blackT >= 1 && this.whiteoutEl) {
        this.whiteoutEl.style.opacity = '0'
        this.whiteoutEl.classList.remove('active')
      }
    }

    // =========================================================================
    // ACT 4: FERRIS BUELLER RED-BATHROBE CRT-HEAD WALK & TERMINAL MONOLOGUE (22.0s+)
    // =========================================================================
    if (t >= 22.0 && this.ferrisActor) {
      this._once('ferris-walk-start', () => {
        this.audio.playFootsteps(5, 0.46)
      })

      if (t < 24.45) {
        // Walking steadily forward toward the viewer out of the pitch-black darkness!
        const w = Math.min(1, (t - 22.0) / 2.45)
        const easeW = 1 - Math.pow(1 - w, 2.0)
        const scale = 0.46 + easeW * 0.56 // 0.46 -> 1.02
        const yPct = 14 - easeW * 12
        const stepBob = Math.abs(Math.sin(w * Math.PI * 5)) * -7 * (1 - w * 0.25)
        const stepSway = Math.sin(w * Math.PI * 5) * 1.4 * (1 - w * 0.35)
        const op = Math.min(1, w * 2.2)

        this.ferrisActor.style.opacity = String(op)
        this.ferrisActor.style.transform = `translate3d(0, calc(${yPct.toFixed(1)}% + ${stepBob.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${stepSway.toFixed(2)}deg)`
      } else {
        // Stops facing viewer, then smooth cinematic Ferris Bueller close-up focusing on his red robe & PC monitor head!
        const zoomT = Math.min(1, (t - 24.45) / 1.15)
        const easeZoom = zoomT * zoomT * (3 - 2 * zoomT)
        const scale = 1.02 + easeZoom * 0.62 // 1.02 -> 1.64 crisp close-up of CRT head + red bathrobe shoulders!
        const yPct = 2 + easeZoom * 20
        const idleBreath = Math.sin((t - 24.45) * 1.6) * 2.0

        this.ferrisActor.style.opacity = '1'
        this.ferrisActor.style.transform = `translate3d(0, calc(${yPct.toFixed(1)}% + ${idleBreath.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`

        if (t >= 25.0) {
          this._once('ferris-crt-on', () => {
            this.audio.playCrtPowerOn()
            this.ferrisCrt?.classList.add('powered-on')
            this._startFerrisTyping()
          })
        }
      }
    }

    this.rafId = requestAnimationFrame(() => this._tick())
  }
}
