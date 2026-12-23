import thisIsFineSrc from './assets/this-is-fine.webp'
import vibeCoderSrc from './assets/vibe-coder.webp'
import devBathrobeSrc from './assets/dev-bathrobe.webp'
import devBathrobeHandsSrc from './assets/dev-bathrobe-hands.webp'
import nukeMushroomSrc from './assets/nuke-mushroom.webp'
import madnessCrt0Src from './assets/madness-crt-0.webp'
import madnessCrt1Src from './assets/madness-crt-1.webp'
import madnessCrt2Src from './assets/madness-crt-2.webp'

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
  constructor({ world, stage3d, audio, onStart, onEnd, onRickRoll }) {
    this.world = world
    this.stage3d = stage3d
    this.audio = audio
    this.onStart = onStart
    this.onEnd = onEnd
    this.onRickRoll = onRickRoll

    this.active = false
    this.coveringViewport = false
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
    this.ferrisImgHands = document.getElementById('ferris-img-hands')
    this.ferrisCrt = document.getElementById('ferris-crt-screen')
    this.ferrisPhoto = document.getElementById('ferris-crt-photo')
    this.ferrisText = document.getElementById('ferris-terminal-text')
    this.palmLeft = document.getElementById('ferris-palm-left')
    this.palmRight = document.getElementById('ferris-palm-right')
    this.sensesBtn = document.getElementById('ferris-senses-btn')
    this.madnessBtn = document.getElementById('ferris-madness-btn')
    this.pleaShown = false
    this.madnessDodges = 0
    this.madnessCaught = false
    this._lastDodgeMs = 0
    this.handsRevealed = false
    this.handsRevealTime = 0

    this.shakeTargets = [
      document.getElementById('bg'),
      document.getElementById('stage3d'),
      this.windowStage,
    ].filter(Boolean)

    if (this.fineImg) this.fineImg.src = thisIsFineSrc
    if (this.vibeImg) this.vibeImg.src = vibeCoderSrc
    if (this.ferrisImg) this.ferrisImg.src = devBathrobeSrc
    if (this.ferrisImgHands) this.ferrisImgHands.src = devBathrobeHandsSrc

    // Preload photorealistic nuclear mushroom cloud VFX sprite + CRT red-pill Easter egg trilogy
    this.mushroomImg = new Image()
    this.mushroomImg.src = nukeMushroomSrc
    this._preloadMadness0 = new Image()
    this._preloadMadness0.src = madnessCrt0Src
    this._preloadMadness1 = new Image()
    this._preloadMadness1.src = madnessCrt1Src
    this._preloadMadness2 = new Image()
    this._preloadMadness2.src = madnessCrt2Src
  }

  _bindEvents() {
    if (this.sensesBtn) {
      this.sensesBtn.addEventListener('click', () => this.stop())
    }
    if (this.madnessBtn) {
      const dodgeOnApproach = (e) => {
        if (!this.active || this.madnessCaught || !this.palmRight?.classList.contains('visible')) return
        if (this.madnessDodges >= 5 || this.madnessBtn.classList.contains('catchable')) return
        const now = performance.now()
        if (now - this._lastDodgeMs < 200) return
        this._lastDodgeMs = now
        // Dodge playfully for the first 5 hover attempts, then stop dodging so click catches it cleanly on first try!
        e.preventDefault()
        e.stopPropagation()
        this._dodgeMadnessButton(e)
      }
      this.madnessBtn.addEventListener('pointerenter', dodgeOnApproach)
      this.madnessBtn.addEventListener('click', (e) => {
        if (!this.active || this.madnessCaught || !this.palmRight?.classList.contains('visible')) return
        e.preventDefault()
        e.stopPropagation()
        this._triggerMadnessCaught()
      })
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

    // On the first dodge, lift the Red Pill off his right palm into #ferris-finale so viewport-fixed dodge coordinates are 100% exact!
    if (!this.madnessBtn.classList.contains('dodging')) {
      this.palmRight?.classList.add('palm-empty')
      this.ferrisOverlay?.appendChild(this.madnessBtn)
      this.madnessBtn.style.left = `${btnRect.left + btnRect.width / 2}px`
      this.madnessBtn.style.top = `${btnRect.top + btnRect.height / 2}px`
      this.madnessBtn.classList.add('dodging')
      // Force layout before moving to new position
      void this.madnessBtn.offsetWidth
    }

    const cursorX = e?.clientX ?? btnRect.left + btnRect.width / 2
    const cursorY = e?.clientY ?? btnRect.top + btnRect.height / 2

    // Pick a playful far-away corner/edge spot strictly clamped inside the visible viewport!
    const padX = Math.max(128, btnRect.width * 0.65)
    const padY = 68
    const safeH = Math.min(vh, document.documentElement.clientHeight || vh)
    const candidates = [
      { x: padX, y: padY },
      { x: vw - padX, y: padY },
      { x: padX, y: safeH * 0.48 },
      { x: vw - padX, y: safeH * 0.48 },
      { x: padX, y: safeH - padY },
      { x: vw - padX, y: safeH - padY },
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
    if (this.madnessDodges >= 5) {
      this.madnessBtn.classList.add('catchable')
    }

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
    this.ferrisText.classList.add('plea-mode')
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

  _triggerMadnessCaught() {
    if (!this.active || this.madnessCaught) return
    this.madnessCaught = true
    this.typingActive = false
    this.audio.playClick()

    this.madnessBtn?.classList.remove('catchable')
    this.madnessBtn?.classList.add('caught')
    this.palmRight?.classList.add('palm-empty')

    if (this.ferrisCrt && this.ferrisPhoto) {
      const showCrtPhoto = (src, playTick = false) => {
        if (!this.active || !this.madnessCaught || !this.ferrisPhoto || !this.ferrisCrt) return
        this.ferrisPhoto.src = src
        this.ferrisCrt.classList.add('photo-mode')
        if (playTick) this.audio.playKeyTick()
        this.ferrisCrt.classList.remove('crt-snap')
        void this.ferrisCrt.offsetWidth
        this.ferrisCrt.classList.add('crt-snap')
      }

      // 0s: Photo 1 (Melissanidis) static 5s -> 5s: Photo 2 (Vieirinha) static 5s -> 10s: Photo 3 (Savvidis) static 5s -> 15s: Rick Roll!
      showCrtPhoto(madnessCrt0Src, false)
      this._schedule(() => showCrtPhoto(madnessCrt1Src, true), 5000)
      this._schedule(() => showCrtPhoto(madnessCrt2Src, true), 10000)
      this._schedule(() => this._triggerRickRollEnding(), 15000)
    }
  }

  _triggerRickRollEnding() {
    if (!this.active || !this.madnessCaught) return
    if (this.onRickRoll) this.onRickRoll()

    if (this.ferrisPhoto) {
      this.ferrisPhoto.removeAttribute('src')
    }
    if (this.ferrisCrt) {
      this.ferrisCrt.classList.remove('photo-mode', 'crt-snap')
      this.ferrisCrt.classList.add('rickroll-mode')
    }
    if (!this.ferrisText) return

    const lines = [
      'Do you think you are safe little bitch',
      'We are coming for you too!',
    ]
    this.ferrisText.classList.remove('plea-mode')
    this.ferrisText.classList.add('rickroll-mode')

    let lineIdx = 0
    let charIdx = 0
    const done = []

    const render = (partial = '') => {
      if (!this.ferrisText) return
      if (lineIdx < lines.length) {
        const rows = done
          .map((l) => `<div class="crt-line crt-threat"><span class="crt-prompt">&gt;</span> ${l}</div>`)
          .join('')
        const activeRow = `<div class="crt-line crt-threat"><span class="crt-prompt">&gt;</span> ${partial}<span class="crt-cursor"></span></div>`
        this.ferrisText.innerHTML = rows + activeRow
      } else {
        this.ferrisText.innerHTML = done
          .map((l, idx) =>
            idx === done.length - 1
              ? `<div class="crt-line crt-threat"><span class="crt-prompt">&gt;</span> ${l}<span class="crt-cursor"></span></div>`
              : `<div class="crt-line crt-threat"><span class="crt-prompt">&gt;</span> ${l}</div>`
          )
          .join('')
      }
    }

    render('')
    const step = () => {
      if (!this.active || !this.madnessCaught) return
      if (lineIdx >= lines.length) {
        render('')
        return
      }
      const line = lines[lineIdx]
      charIdx++
      render(line.slice(0, charIdx))
      if (charIdx % 2 === 1) this.audio.playKeyTick()
      if (charIdx < line.length) {
        this._schedule(step, 36 + Math.random() * 18)
      } else {
        done.push(line)
        lineIdx++
        charIdx = 0
        this._schedule(step, 620)
      }
    }
    this._schedule(step, 120)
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

    // Anchor "This is fine." alert card cleanly inside the upper-left corner of the Aegean window on every aspect ratio!
    if (this.fineOverlay) {
      const compact = window.innerWidth < 680
      const padX = compact ? 6 : Math.max(14, rect.width * 0.018)
      const padY = compact ? 8 : Math.max(14, rect.height * 0.032)
      this.fineOverlay.style.left = `${Math.round(rect.left + padX)}px`
      this.fineOverlay.style.top = `${Math.round(rect.top + padY)}px`
    }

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

  isCoveringViewport() {
    return this.active && this.coveringViewport
  }

  start() {
    if (this.active) return
    this.active = true
    this.coveringViewport = false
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
      this.ferrisActor.classList.remove('offer-hands')
      this.ferrisActor.style.transform = 'translate3d(0, 14%, 0) scale(0.46)'
      this.ferrisActor.style.opacity = '0'
    }
    this.ferrisCrt?.classList.remove('powered-on', 'photo-mode', 'crt-snap', 'rickroll-mode')
    if (this.ferrisPhoto) {
      this.ferrisPhoto.removeAttribute('src')
    }
    if (this.ferrisText) {
      this.ferrisText.classList.remove('plea-mode', 'rickroll-mode')
      this.ferrisText.innerHTML = ''
    }
    this.pleaShown = false
    this.madnessDodges = 0
    this.madnessCaught = false
    this._lastDodgeMs = 0
    this.handsRevealed = false
    this.handsRevealTime = 0
    this.palmLeft?.classList.remove('visible')
    this.palmRight?.classList.remove('visible', 'palm-empty')
    this.sensesBtn?.classList.remove('herded')
    if (this.madnessBtn) {
      this.madnessBtn.classList.remove('dodging', 'catchable', 'caught')
      this.madnessBtn.style.left = ''
      this.madnessBtn.style.top = ''
      if (this.palmRight && this.madnessBtn.parentElement !== this.palmRight) {
        this.palmRight.appendChild(this.madnessBtn)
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
    this.coveringViewport = false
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
    this.ferrisActor?.classList.remove('offer-hands')
    this.ferrisCrt?.classList.remove('powered-on', 'photo-mode', 'crt-snap', 'rickroll-mode')
    if (this.ferrisPhoto) {
      this.ferrisPhoto.removeAttribute('src')
    }
    this.ferrisText?.classList.remove('plea-mode', 'rickroll-mode')
    this.palmLeft?.classList.remove('visible')
    this.palmRight?.classList.remove('visible', 'palm-empty')
    this.sensesBtn?.classList.remove('herded')
    if (this.madnessBtn) {
      this.madnessBtn.classList.remove('dodging', 'catchable', 'caught')
      this.madnessBtn.style.left = ''
      this.madnessBtn.style.top = ''
      if (this.palmRight && this.madnessBtn.parentElement !== this.palmRight) {
        this.palmRight.appendChild(this.madnessBtn)
      }
    }
    this.pleaShown = false
    this.madnessDodges = 0
    this.madnessCaught = false
    this._lastDodgeMs = 0
    this.handsRevealed = false
    this.handsRevealTime = 0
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
      if (lineIdx < FERRIS_LINES.length) {
        const rows = completedLines
          .map((l) => `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${l}</div>`)
          .join('')
        const activeRow = `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${currentPartial}<span class="crt-cursor"></span></div>`
        this.ferrisText.innerHTML = rows + activeRow
      } else {
        // Keep blinking terminal cursor inline at end of final line for crisp vertical balance
        const rows = completedLines
          .map((l, idx) =>
            idx === completedLines.length - 1
              ? `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${l}<span class="crt-cursor"></span></div>`
              : `<div class="crt-line"><span class="crt-prompt">&gt;</span> ${l}</div>`
          )
          .join('')
        this.ferrisText.innerHTML = rows
      }
    }

    render('')

    const stepChar = () => {
      if (!this.active || !this.typingActive) return
      if (lineIdx >= FERRIS_LINES.length) {
        render('')
        this._schedule(() => {
          this.handsRevealed = true
          this.handsRevealTime = (performance.now() - this.startTime) / 1000
          this.ferrisActor?.classList.add('offer-hands')
          this._schedule(() => {
            this.palmLeft?.classList.add('visible')
            this.palmRight?.classList.add('visible')
          }, 340)
        }, 420)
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
    // Sea impact sits cleanly on the Aegean Sea just below the horizon line inside the window!
    const impactY = Math.min(ch * 0.90, (rect.horizonY + rect.height * 0.11) * dpr)
    const growth = Math.min(1, impactAge / 2.2)
    const ease = 1 - Math.pow(1 - growth, 2.5)

    // 1. Expanding incandescent atmospheric sky illumination backlighting the Aegean sky
    const skyGlowR = cw * (0.28 + ease * 0.85)
    const skyGrad = ctx.createRadialGradient(
      cx,
      impactY - ch * 0.34 * ease,
      0,
      cx,
      impactY - ch * 0.34 * ease,
      skyGlowR
    )
    skyGrad.addColorStop(0, `rgba(255, 242, 206, ${Math.min(0.85, 0.45 + ease * 0.35)})`)
    skyGrad.addColorStop(0.32, `rgba(255, 148, 52, ${0.44 * (0.6 + 0.4 * ease)})`)
    skyGrad.addColorStop(0.68, `rgba(176, 52, 24, ${0.24})`)
    skyGrad.addColorStop(1, 'rgba(18, 8, 6, 0)')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, cw, ch)

    // 2. Fast horizontal shockwave & sea-spray ring skimming across the Aegean Sea
    const ringProgress = Math.min(1, impactAge / 1.55)
    if (ringProgress < 1) {
      const ringAlpha = Math.pow(1 - ringProgress, 1.2) * 0.82
      const rx = cw * (0.05 + ringProgress * 0.64)
      const ry = ch * (0.012 + ringProgress * 0.055)
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx, impactY, rx, ry, 0, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 244, 224, ${ringAlpha})`
      ctx.lineWidth = (3 + (1 - ringProgress) * 9) * dpr
      ctx.stroke()

      // Subtle inner secondary shock ring
      if (ringProgress > 0.15) {
        const r2 = (ringProgress - 0.15) / 0.85
        ctx.beginPath()
        ctx.ellipse(cx, impactY, cw * (0.04 + r2 * 0.44), ch * (0.01 + r2 * 0.036), 0, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(255, 198, 130, ${(1 - r2) * 0.45})`
        ctx.lineWidth = (2 + (1 - r2) * 4) * dpr
        ctx.stroke()
      }
      ctx.restore()
    }

    // 3. Photorealistic Oppenheimer-style mushroom cloud emerging out of the Aegean Sea!
    const img = this.mushroomImg
    if (img && img.complete && img.naturalWidth > 0) {
      const aspect = img.naturalWidth / img.naturalHeight
      const targetH = ch * 0.90
      // Smooth billowing rise + subtle continuous slow expansion
      const slowDrift = Math.max(0, impactAge - 2.2) * 0.035
      const curH = targetH * (0.24 + ease * 0.76 + slowDrift)
      const curW = curH * aspect * (0.94 + ease * 0.08)

      // Sea-surface molten reflection shimmering underneath the base skirt
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, impactY - 2 * dpr, cw, ch - impactY + 4 * dpr)
      ctx.clip()
      ctx.globalAlpha = 0.28 * Math.min(1, impactAge * 1.4)
      ctx.translate(cx, impactY)
      ctx.scale(1.06, -0.26)
      ctx.drawImage(img, -curW * 0.5, -curH, curW, curH)
      ctx.restore()

      // Main photorealistic mushroom cloud rising above the sea plane
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, cw, impactY + ch * 0.025)
      ctx.clip()
      // Subtle upward emergence offset so the skirt stays grounded on the Aegean Sea
      const sinkOffset = (1 - ease) * curH * 0.16
      const drawX = cx - curW * 0.5
      const drawY = impactY - curH + sinkOffset + ch * 0.012
      ctx.globalAlpha = Math.min(1, impactAge / 0.22)
      ctx.drawImage(img, drawX, drawY, curW, curH)

      // Subtle living thermal ember shimmer inside the molten stem & cap
      const emberPulse = 0.16 + 0.07 * Math.sin(impactAge * 9.5)
      const coreGlow = ctx.createRadialGradient(
        cx,
        impactY - curH * 0.62,
        curW * 0.04,
        cx,
        impactY - curH * 0.52,
        curW * 0.42
      )
      coreGlow.addColorStop(0, `rgba(255, 240, 190, ${emberPulse})`)
      coreGlow.addColorStop(0.55, `rgba(255, 140, 42, ${emberPulse * 0.65})`)
      coreGlow.addColorStop(1, 'rgba(255, 90, 20, 0)')
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = coreGlow
      ctx.fillRect(drawX, drawY, curW, curH)
      ctx.restore()
    }

    // 4. Initial white-hot nuclear detonation flash dome at sea impact (0s -> 0.95s)
    if (impactAge < 0.95) {
      const flashA = Math.pow(1 - impactAge / 0.95, 1.7)
      const flashR = cw * (0.12 + (1 - flashA) * 0.34)
      const fg = ctx.createRadialGradient(cx, impactY, 0, cx, impactY, flashR)
      fg.addColorStop(0, `rgba(255, 255, 255, ${flashA})`)
      fg.addColorStop(0.42, `rgba(255, 244, 208, ${flashA * 0.78})`)
      fg.addColorStop(1, 'rgba(255, 185, 85, 0)')
      ctx.fillStyle = fg
      ctx.beginPath()
      ctx.arc(cx, impactY, flashR, 0, Math.PI * 2)
      ctx.fill()
    }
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
      if (rect && t < 17.4) {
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

      // Gradual bloom into PURE BLINDING WHITE LIGHT (14.2s -> 16.6s), then HOLD 4.5s (16.6s -> 21.1s)!
      if (t >= 14.2 && t < 21.1 && this.whiteoutEl) {
        this._once('whiteout-start', () => {
          this.whiteoutEl.classList.add('active')
          this.fineOverlay?.classList.add('fade-out')
        })
        const bloom = Math.min(1, (t - 14.2) / 2.4)
        const easeBloom = bloom * bloom * (3 - 2 * bloom)
        this.whiteoutEl.style.opacity = String(easeBloom)
        // Warm golden-white -> pure blinding #ffffff light filling everything
        const g = Math.round(252 + 3 * easeBloom)
        const b = Math.round(238 + 17 * easeBloom)
        this.whiteoutEl.style.background = `rgb(255, ${g}, ${b})`
      }
    }

    // =========================================================================
    // ACT 3C: FADE FROM PURE LIGHT TO PITCH BLACK (21.1s -> 22.35s)
    // =========================================================================
    if (t >= 21.1 && this.ferrisOverlay) {
      this._once('blackout-start', () => {
        this.ferrisOverlay.classList.add('active')
        // Hide underlying window FX once fully covered
        this.fineOverlay?.classList.remove('visible')
      })
      const blackT = Math.min(1, (t - 21.1) / 1.25)
      const easeBlack = blackT * blackT * (3 - 2 * blackT)
      this.ferrisOverlay.style.opacity = String(easeBlack)
      if (blackT >= 1 && this.whiteoutEl) {
        this.coveringViewport = true
        this.whiteoutEl.style.opacity = '0'
        this.whiteoutEl.classList.remove('active')
      }
    }

    // =========================================================================
    // ACT 4: FERRIS BUELLER RED-BATHROBE CRT-HEAD WALK & TERMINAL MONOLOGUE (22.5s+)
    // =========================================================================
    if (t >= 22.5 && this.ferrisActor) {
      this._once('ferris-walk-start', () => {
        this.audio.playFootsteps(5, 0.46)
      })

      if (t < 24.95) {
        // Walking steadily forward toward the viewer out of the pitch-black darkness!
        const w = Math.min(1, (t - 22.5) / 2.45)
        const easeW = 1 - Math.pow(1 - w, 2.0)
        const scale = 0.46 + easeW * 0.56 // 0.46 -> 1.02
        const yPct = 14 - easeW * 12
        const stepBob = Math.abs(Math.sin(w * Math.PI * 5)) * -7 * (1 - w * 0.25)
        const stepSway = Math.sin(w * Math.PI * 5) * 1.4 * (1 - w * 0.35)
        const op = Math.min(1, w * 2.2)

        this.ferrisActor.style.opacity = String(op)
        this.ferrisActor.style.transform = `translate3d(0, calc(${yPct.toFixed(1)}% + ${stepBob.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${stepSway.toFixed(2)}deg)`
      } else {
        // Stops facing viewer, zooms smoothly into CRT head for monologue, then pulls back cleanly as he extends both Matrix palms!
        const zoomT = Math.min(1, (t - 24.95) / 1.15)
        const easeZoom = zoomT * zoomT * (3 - 2 * zoomT)
        let scale = 1.02 + easeZoom * 0.48 // 1.02 -> 1.50 crisp close-up of CRT head & collar
        let yPct = 2 + easeZoom * 12

        if (this.handsRevealed) {
          const pullT = Math.min(1, Math.max(0, (t - this.handsRevealTime) / 0.95))
          const easePull = pullT * pullT * (3 - 2 * pullT)
          scale = scale + (1.0 - scale) * easePull
          yPct = yPct + (0 - yPct) * easePull
        }

        const idleBreath = Math.sin((t - 24.95) * 1.5) * 1.6

        this.ferrisActor.style.opacity = '1'
        this.ferrisActor.style.transform = `translate3d(0, calc(${yPct.toFixed(2)}% + ${idleBreath.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`

        if (t >= 25.5) {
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
