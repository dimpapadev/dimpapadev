// Pure Web Audio API West-Coast Hip-Hop Instrumental ("Forgot About Dre" tribute)
// + warm vinyl crackle + subtle tactile UI micro-SFX.
// Off by default until the user clicks the vinyl turntable or HUD audio toggle.

export class RetroAudio {
  constructor() {
    this.ctx = null
    this.enabled = false
    this.master = null
    this.musicBus = null
    this.sfxBus = null
    this.noiseBuffer = null
    this.schedulerTimer = null
    this.crackleNode = null
    this.step = 0
    this.nextNoteTime = 0
    // 67 BPM half-time (= 134 BPM double-time) -> iconic 16th-note staccato string drive
    this.bpm = 67

    // Hover Easter egg track: The Chemical Brothers - "Galvanize" (105 BPM Moroccan Phrygian Big-Beat)
    this.galvanizeActive = false
    this.galvanizeTimer = null
    this.galvanizeStep = 0
    this.galvanizeNextTime = 0
    this._wasDrePlayingBeforeGalvanize = false
  }

  _ensureContext() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    this.ctx = new AudioCtx()

    // Studio bus compressor to glue the West-Coast drums, staccato strings & Moog bass
    const comp = this.ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 18
    comp.ratio.value = 3.6
    comp.attack.value = 0.004
    comp.release.value = 0.14

    // Warm vinyl output shelf so highs stay silky and classy
    const warmth = this.ctx.createBiquadFilter()
    warmth.type = 'lowpass'
    warmth.frequency.value = 9600
    warmth.Q.value = 0.5

    this.master = this.ctx.createGain()
    this.master.gain.value = 0.0001

    comp.connect(warmth)
    warmth.connect(this.master)
    this.master.connect(this.ctx.destination)

    this.musicBus = this.ctx.createGain()
    this.musicBus.gain.value = 0.52
    this.musicBus.connect(comp)

    this.sfxBus = this.ctx.createGain()
    this.sfxBus.gain.value = 0.28
    this.sfxBus.connect(this.master)

    this._createNoiseBuffer()
  }

  _createNoiseBuffer() {
    if (!this.ctx || this.noiseBuffer) return
    const length = Math.floor(this.ctx.sampleRate * 1.0)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1
    }
    this.noiseBuffer = buffer
  }

  toggle() {
    if (this.enabled) {
      this.stop()
      return false
    }
    this.start()
    return true
  }

  start() {
    this._ensureContext()
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    this.enabled = true

    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
    this.master.gain.exponentialRampToValueAtTime(0.72, now + 0.18)

    this.step = 0
    this.nextNoteTime = now + 0.04
    this._startVinylCrackle()
    this._startDreBeatScheduler()
  }

  stop() {
    this.stopGalvanize(false)
    this.enabled = false
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer)
      this.schedulerTimer = null
    }
    if (this.crackleNode) {
      try {
        this.crackleNode.stop()
      } catch {}
      this.crackleNode.disconnect()
      this.crackleNode = null
    }
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
    }
  }

  _startVinylCrackle() {
    if (!this.ctx || this.crackleNode) return
    const sampleRate = this.ctx.sampleRate
    const length = sampleRate * 2
    const buffer = this.ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      const hiss = (Math.random() * 2 - 1) * 0.0045
      const pop = Math.random() < 0.00028 ? (Math.random() * 2 - 1) * 0.11 : 0
      data[i] = hiss + pop
    }
    const src = this.ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 2600
    filter.Q.value = 0.85

    const gain = this.ctx.createGain()
    gain.gain.value = 0.14

    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.musicBus)
    src.start()
    this.crackleNode = src
  }

  // Sample-accurate Web Audio lookahead scheduler for rock-solid West-Coast pocket
  _startDreBeatScheduler() {
    if (this.schedulerTimer) return
    const lookaheadSec = 0.12
    const stepDur = 60 / this.bpm / 4 // 16th note at 67 BPM (~0.2239s)

    const scheduleStep = (stepIndex, time) => {
      const bar = Math.floor(stepIndex / 16) % 4
      const sub = stepIndex % 16

      // Subtle classic West-Coast swing on odd 16th notes
      const swingOffset = sub % 2 === 1 ? stepDur * 0.065 : 0
      const t = time + swingOffset

      // --- 1. SIGNATURE STACCATO SPICCATO STRINGS (G#m -> E -> D# harmonic minor) ---
      // Iconic 16-step chord rhythm:
      //   Steps 0..7:  G#m  [G#4, B4, D#5]  (+ low G#3 body)
      //   Steps 8..10: E    [G#4, B4, E5]   (signature half-step lift D#5 -> E5!)
      //   Steps 11..15: D#  [G4,  A#4, D#5] (sinister harmonic-minor dominant tension!)
      let chord
      if (sub < 8) {
        chord = [207.65, 415.30, 493.88, 622.25] // G#3, G#4, B4, D#5
      } else if (sub < 11) {
        chord = [164.81, 415.30, 493.88, 659.25] // E3, G#4, B4, E5
      } else {
        chord = [155.56, 392.00, 466.16, 622.25] // D#3, G4(Fx4), A#4, D#5
      }

      // Dynamic phrasing accents (stronger downbeats + chord changes on 0, 4, 8, 11, 12)
      const isChordChange = sub === 0 || sub === 8 || sub === 11
      const isDownbeat = sub % 4 === 0
      const stringVel = isChordChange ? 1.0 : isDownbeat ? 0.88 : sub % 2 === 0 ? 0.72 : 0.56
      this._playStaccatoStrings(chord, t, stepDur * 0.72, stringVel)

      // Subtle plucked orchestral top-octave reinforcement on chord changes
      if (isChordChange) {
        const topNote = chord[3] * 2 // D#6 / E6
        this._playPluckAccent(topNote, t, 0.16, 0.055)
      }

      // --- 2. PUNCHY WEST-COAST DRE KICK PATTERN ---
      // Classic bouncing pocket: beat 1 (0), syncopated 'a'/& pickup (2, 7), beat 3 bounce (10)
      if (sub === 0 || sub === 7 || sub === 10) {
        this._playKick(t, sub === 0 ? 1.0 : 0.86)
      } else if (sub === 2 && bar % 2 === 1) {
        // Subtle ghost double-kick on alternate bars
        this._playKick(t, 0.62)
      } else if (sub === 15 && bar === 3) {
        // Turnaround pickup kick every 4th bar
        this._playKick(t, 0.72)
      }

      // --- 3. CRISP LAYERED DRE SNARE + CLAP ON BEATS 2 & 4 (steps 4 & 12) ---
      if (sub === 4 || sub === 12) {
        this._playSnareClap(t, 1.0)
      }

      // --- 4. TIGHT 16TH HI-HAT GROOVE + OPEN HAT ACCENT ---
      if (sub === 14) {
        this._playHiHat(t, true, 0.34)
      } else {
        const hatVel = sub % 4 === 0 ? 0.34 : sub % 2 === 0 ? 0.24 : 0.14
        this._playHiHat(t, false, hatVel)
      }

      // --- 5. FAT ANALOG MOOG SUB-BASS (G#1 -> E1 -> D#1) ---
      if (sub === 0) {
        this._playMoogBass(51.91, t, stepDur * 2.4, 0.52) // G#1
      } else if (sub === 3) {
        this._playMoogBass(103.83, t, stepDur * 0.9, 0.30) // G#2 octave bounce
      } else if (sub === 6) {
        this._playMoogBass(51.91, t, stepDur * 1.4, 0.42) // G#1
      } else if (sub === 8) {
        this._playMoogBass(41.20, t, stepDur * 2.5, 0.54) // E1
      } else if (sub === 11) {
        this._playMoogBass(38.89, t, stepDur * 2.6, 0.56) // D#1
      } else if (sub === 14) {
        const turnaround = bar % 2 === 1 ? 46.25 : 77.78 // F#1 walkup or D#2 pop
        this._playMoogBass(turnaround, t, stepDur * 1.4, 0.34)
      }

      // --- 6. SUBTLE WEST-COAST HIGH STRING / G-FUNK GLIDE ON BARS 3–4 ---
      if (bar === 2 && sub === 0) {
        this._playGlideLead(1244.51, 1318.51, t, stepDur * 6.5, 0.042) // D#6 -> E6
      } else if (bar === 2 && sub === 8) {
        this._playGlideLead(1318.51, 1244.51, t, stepDur * 5.5, 0.042) // E6 -> D#6
      } else if (bar === 3 && sub === 0) {
        this._playGlideLead(1244.51, 987.77, t, stepDur * 6.0, 0.038) // D#6 -> B5
      } else if (bar === 3 && sub === 8) {
        this._playGlideLead(987.77, 830.61, t, stepDur * 6.5, 0.038) // B5 -> G#5
      }
    }

    this.schedulerTimer = setInterval(() => {
      if (!this.enabled || !this.ctx) return
      while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
        scheduleStep(this.step, this.nextNoteTime)
        this.nextNoteTime += stepDur
        this.step++
      }
    }, 25)
  }

  // Crisp orchestral spiccato string stab (layered detuned saws + woody string body bandpass)
  _playStaccatoStrings(freqs, startTime, duration, velocity) {
    const chordGain = this.ctx.createGain()
    const bodyFilter = this.ctx.createBiquadFilter()
    bodyFilter.type = 'lowpass'
    bodyFilter.frequency.setValueAtTime(3400, startTime)
    bodyFilter.frequency.exponentialRampToValueAtTime(1450, startTime + duration)
    bodyFilter.Q.value = 1.1

    // Subtle wooden string resonance boost around 1.1 kHz
    const formant = this.ctx.createBiquadFilter()
    formant.type = 'peaking'
    formant.frequency.value = 1150
    formant.Q.value = 1.4
    formant.gain.value = 4.5

    const peak = 0.16 * velocity
    chordGain.gain.setValueAtTime(0.0001, startTime)
    chordGain.gain.linearRampToValueAtTime(peak, startTime + 0.007)
    chordGain.gain.exponentialRampToValueAtTime(peak * 0.48, startTime + duration * 0.45)
    chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    bodyFilter.connect(formant)
    formant.connect(chordGain)
    chordGain.connect(this.musicBus)

    freqs.forEach((f, idx) => {
      // Two slightly detuned saws per voice create an authentic ensemble string bite
      const detunes = idx === 0 ? [0] : [-5.5, 5.5]
      detunes.forEach((cents) => {
        const osc = this.ctx.createOscillator()
        const voiceGain = this.ctx.createGain()
        osc.type = idx === 0 ? 'triangle' : 'sawtooth'
        osc.frequency.setValueAtTime(f, startTime)
        osc.detune.setValueAtTime(cents, startTime)
        voiceGain.gain.value = idx === 0 ? 0.34 : 0.24
        osc.connect(voiceGain)
        voiceGain.connect(bodyFilter)
        osc.start(startTime)
        osc.stop(startTime + duration + 0.025)
      })
    })
  }

  // Crisp upper-octave pizzicato / harpsichord-style pluck on chord transitions
  _playPluckAccent(freq, startTime, duration, peakGain) {
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, startTime)

    filter.type = 'bandpass'
    filter.frequency.value = freq * 1.4
    filter.Q.value = 1.2

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.musicBus)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
  }

  // Tight West-Coast MPC / 808-hybrid punchy kick
  _playKick(startTime, velocity) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(148, startTime)
    osc.frequency.exponentialRampToValueAtTime(48, startTime + 0.048)
    osc.frequency.exponentialRampToValueAtTime(34, startTime + 0.22)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(0.76 * velocity, startTime + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.24)

    osc.connect(gain)
    gain.connect(this.musicBus)
    osc.start(startTime)
    osc.stop(startTime + 0.26)

    // Subtle beater click transient so kick cuts cleanly even on laptop speakers
    const click = this.ctx.createOscillator()
    const clickGain = this.ctx.createGain()
    click.type = 'triangle'
    click.frequency.setValueAtTime(920, startTime)
    click.frequency.exponentialRampToValueAtTime(160, startTime + 0.015)
    clickGain.gain.setValueAtTime(0.18 * velocity, startTime)
    clickGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.018)
    click.connect(clickGain)
    clickGain.connect(this.musicBus)
    click.start(startTime)
    click.stop(startTime + 0.022)
  }

  // Signature Dr. Dre crisp layered snare + multi-tap studio handclap
  _playSnareClap(startTime, velocity) {
    if (!this.noiseBuffer) return

    // 1. Snare woody body thump (~195 Hz)
    const body = this.ctx.createOscillator()
    const bodyGain = this.ctx.createGain()
    body.type = 'triangle'
    body.frequency.setValueAtTime(215, startTime)
    body.frequency.exponentialRampToValueAtTime(125, startTime + 0.065)
    bodyGain.gain.setValueAtTime(0.32 * velocity, startTime)
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.09)
    body.connect(bodyGain)
    bodyGain.connect(this.musicBus)
    body.start(startTime)
    body.stop(startTime + 0.1)

    // 2. Crisp snare wire snap
    const snap = this.ctx.createBufferSource()
    snap.buffer = this.noiseBuffer
    const snapFilter = this.ctx.createBiquadFilter()
    snapFilter.type = 'highpass'
    snapFilter.frequency.value = 1450
    const snapGain = this.ctx.createGain()
    snapGain.gain.setValueAtTime(0.36 * velocity, startTime)
    snapGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.135)
    snap.connect(snapFilter)
    snapFilter.connect(snapGain)
    snapGain.connect(this.musicBus)
    snap.start(startTime)
    snap.stop(startTime + 0.15)

    // 3. Tight layered clap flam (subtle 9ms micro-flam gives that unmistakable 2001 crack!)
    ;[0, 0.009, 0.017].forEach((offset, idx) => {
      const clap = this.ctx.createBufferSource()
      clap.buffer = this.noiseBuffer
      const bp = this.ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1300
      bp.Q.value = 1.6
      const cg = this.ctx.createGain()
      const dur = idx === 2 ? 0.12 : 0.025
      cg.gain.setValueAtTime((idx === 2 ? 0.28 : 0.18) * velocity, startTime + offset)
      cg.gain.exponentialRampToValueAtTime(0.0001, startTime + offset + dur)
      clap.connect(bp)
      bp.connect(cg)
      cg.connect(this.musicBus)
      clap.start(startTime + offset)
      clap.stop(startTime + offset + dur + 0.015)
    })
  }

  // Tight crisp 16th-note West-Coast hi-hat
  _playHiHat(startTime, open, velocity) {
    if (!this.noiseBuffer) return
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer

    const hp = this.ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = open ? 6200 : 7600

    const gain = this.ctx.createGain()
    const dur = open ? 0.19 : 0.042
    gain.gain.setValueAtTime(0.24 * velocity, startTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur)

    src.connect(hp)
    hp.connect(gain)
    gain.connect(this.musicBus)
    src.start(startTime)
    src.stop(startTime + dur + 0.015)
  }

  // Fat analog Moog West-Coast bass (sub sine + warm filtered saw harmonic)
  _playMoogBass(freq, startTime, duration, peakGain) {
    const sub = this.ctx.createOscillator()
    const grit = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    sub.type = 'sine'
    sub.frequency.setValueAtTime(freq, startTime)
    grit.type = 'sawtooth'
    grit.frequency.setValueAtTime(freq * 2, startTime)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(420, startTime)
    filter.frequency.exponentialRampToValueAtTime(175, startTime + duration)
    filter.Q.value = 1.8

    const gritMix = this.ctx.createGain()
    gritMix.gain.value = 0.24

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012)
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.55, startTime + duration * 0.65)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    sub.connect(filter)
    grit.connect(gritMix)
    gritMix.connect(filter)
    filter.connect(gain)
    gain.connect(this.musicBus)

    sub.start(startTime)
    grit.start(startTime)
    sub.stop(startTime + duration + 0.03)
    grit.stop(startTime + duration + 0.03)
  }

  // Silky understated G-Funk / West-Coast portamento whistle/string glide
  _playGlideLead(startFreq, endFreq, startTime, duration, peakGain) {
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(startFreq, startTime)
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration * 0.35)

    filter.type = 'lowpass'
    filter.frequency.value = 2600

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.14)
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.6, startTime + duration * 0.72)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.musicBus)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.04)
  }

  _playTone(freq, startTime, duration, type, peakGain, cutoff, dest) {
    if (!this.ctx || !dest) return
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, startTime)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(cutoff, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(dest)

    osc.start(startTime)
    osc.stop(startTime + duration + 0.03)
  }

  // Tactile subtle UI micro-SFX (only plays when audio is enabled)
  playClick() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(622.25, now, 0.055, 'triangle', 0.12, 2200, this.sfxBus) // D#5 (in key!)
    this._playTone(830.61, now + 0.02, 0.055, 'sine', 0.08, 2800, this.sfxBus) // G#5 (in key!)
  }

  playLaser() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(830.61, now)
    osc.frequency.exponentialRampToValueAtTime(207.65, now + 0.11)
    gain.gain.setValueAtTime(0.075, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)
    osc.connect(gain)
    gain.connect(this.sfxBus)
    osc.start(now)
    osc.stop(now + 0.13)
  }

  playZap() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(493.88, now, 0.09, 'square', 0.065, 2000, this.sfxBus) // B4
    this._playTone(830.61, now + 0.06, 0.12, 'triangle', 0.085, 2400, this.sfxBus) // G#5
  }

  playPet() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(622.25, now, 0.08, 'sine', 0.11, 2600, this.sfxBus)
    this._playTone(830.61, now + 0.07, 0.14, 'sine', 0.11, 2800, this.sfxBus)
  }

  playPurr() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(103.83, now, 0.28, 'triangle', 0.14, 400, this.sfxBus)
    this._playTone(155.56, now + 0.06, 0.24, 'sine', 0.08, 600, this.sfxBus)
  }

  playPowerUp() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const notes = [415.30, 493.88, 622.25, 830.61, 987.77] // G#m pentatonic chime!
    notes.forEach((n, idx) => {
      this._playTone(n, now + idx * 0.055, 0.16, 'triangle', 0.09, 3000, this.sfxBus)
    })
  }

  // ---------------- The Chemical Brothers — "Galvanize" Vinyl Hover Loop ----------------
  // 105 BPM Big-Beat breakbeat + iconic Moroccan Chaabi / G Phrygian Dominant string riff
  startGalvanize() {
    if (this.galvanizeActive) return
    this._ensureContext()
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }

    this._wasDrePlayingBeforeGalvanize = this.enabled
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer)
      this.schedulerTimer = null
    }

    this.galvanizeActive = true
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
    this.master.gain.exponentialRampToValueAtTime(0.76, now + 0.14)

    this._startVinylCrackle()
    this.galvanizeStep = 0
    this.galvanizeNextTime = now + 0.03

    const stepDur = 60 / 105 / 4 // 16th note at 105 BPM (~0.1429s)
    const lookaheadSec = 0.11

    // 2-bar (32-step) Moroccan Phrygian Dominant (G-Ab-B-C-D-Eb-F-G) violin hook
    // Frequencies in Hz; null = rest/sustain
    const riff = [
      // Bar 1: iconic soaring descend + exotic augmented-2nd turn
      783.99, 830.61, 783.99, 698.46, // G5, Ab5, G5, F5
      622.25, 587.33, 523.25, 493.88, // Eb5, D5, C5, B4
      392.00, 415.30, 493.88, 523.25, // G4, Ab4, B4, C5
      587.33, 523.25, 493.88, 415.30, // D5, C5, B4, Ab4
      // Bar 2: call-and-response surge + punchy G4 resolve
      392.00, null,   493.88, 523.25, // G4, -, B4, C5
      587.33, null,   622.25, 587.33, // D5, -, Eb5, D5
      523.25, 493.88, 523.25, 415.30, // C5, B4, C5, Ab4
      392.00, null,   392.00, 349.23, // G4, -, G4, F4 pickup
    ]

    const scheduleGalv = (idx, time) => {
      const sub = idx % 16
      const phraseStep = idx % 32
      const swing = sub % 2 === 1 ? stepDur * 0.05 : 0
      const t = time + swing

      // 1. Iconic Moroccan Chaabi String Riff
      const note = riff[phraseStep]
      if (note) {
        const isHeld = riff[(phraseStep + 1) % 32] === null
        const dur = isHeld ? stepDur * 1.85 : stepDur * 0.88
        const accent = sub % 4 === 0 ? 1.0 : 0.82
        this._playMoroccanString(note, t, dur, accent)
      }

      // 2. Slamming Chemical Brothers Big-Beat Kick (syncopated funk breakbeat!)
      if (sub === 0 || sub === 3 || sub === 6 || sub === 10) {
        this._playKick(t, sub === 0 ? 1.08 : 0.92)
      }

      // 3. Huge Crunchy Big-Beat Snare + Clap on beats 2 & 4
      if (sub === 4 || sub === 12) {
        this._playSnareClap(t, 1.08)
      }

      // 4. Driving Breakbeat 16th Hats + Open Hat Lift
      if (sub === 14) {
        this._playHiHat(t, true, 0.42)
      } else {
        const hv = sub % 4 === 0 ? 0.36 : sub % 2 === 0 ? 0.25 : 0.16
        this._playHiHat(t, false, hv)
      }

      // 5. Gritty Big-Beat Phrygian Acid Bass (G1=49.0, Ab1=51.91, F1=43.65)
      if (sub === 0 || sub === 6) {
        this._playMoogBass(49.0, t, stepDur * 2.2, 0.58) // G1
      } else if (sub === 3) {
        this._playMoogBass(98.0, t, stepDur * 1.1, 0.34) // G2 octave punch
      } else if (sub === 10) {
        this._playMoogBass(51.91, t, stepDur * 1.8, 0.56) // Ab1 Phrygian tension!
      } else if (sub === 14) {
        this._playMoogBass(43.65, t, stepDur * 1.3, 0.46) // F1 turnaround
      }
    }

    this.galvanizeTimer = setInterval(() => {
      if (!this.galvanizeActive || !this.ctx) return
      while (this.galvanizeNextTime < this.ctx.currentTime + lookaheadSec) {
        scheduleGalv(this.galvanizeStep, this.galvanizeNextTime)
        this.galvanizeNextTime += stepDur
        this.galvanizeStep++
      }
    }, 22)
  }

  stopGalvanize(restorePrevious = true) {
    if (!this.galvanizeActive) return
    this.galvanizeActive = false
    if (this.galvanizeTimer) {
      clearInterval(this.galvanizeTimer)
      this.galvanizeTimer = null
    }

    if (restorePrevious && this._wasDrePlayingBeforeGalvanize && this.enabled) {
      // Seamlessly resume the Forgot About Dre vinyl loop!
      if (this.ctx) {
        this.nextNoteTime = this.ctx.currentTime + 0.05
        this._startDreBeatScheduler()
      }
      return
    }

    this._wasDrePlayingBeforeGalvanize = false
    if (!this.enabled) {
      if (this.crackleNode) {
        try {
          this.crackleNode.stop()
        } catch {}
        this.crackleNode.disconnect()
        this.crackleNode = null
      }
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime
        this.master.gain.cancelScheduledValues(now)
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
        this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
      }
    }
  }

  // Sharp, expressive Moroccan Chaabi ensemble violin voice for "Galvanize"
  _playMoroccanString(freq, startTime, duration, velocity) {
    const out = this.ctx.createGain()
    // Characteristic nasal North-African fiddle formant peak around 1.9 kHz
    const bp = this.ctx.createBiquadFilter()
    bp.type = 'peaking'
    bp.frequency.value = 1950
    bp.Q.value = 2.2
    bp.gain.value = 7.5

    const lp = this.ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(4200, startTime)
    lp.frequency.exponentialRampToValueAtTime(2200, startTime + duration)

    const peak = 0.165 * velocity
    out.gain.setValueAtTime(0.0001, startTime)
    out.gain.linearRampToValueAtTime(peak, startTime + 0.008)
    out.gain.exponentialRampToValueAtTime(peak * 0.62, startTime + duration * 0.65)
    out.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    bp.connect(lp)
    lp.connect(out)
    out.connect(this.musicBus)

    ;[-8, 0, 8].forEach((cents) => {
      const osc = this.ctx.createOscillator()
      const vg = this.ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, startTime)
      osc.detune.setValueAtTime(cents, startTime)
      vg.gain.value = 0.34
      osc.connect(vg)
      vg.connect(bp)
      osc.start(startTime)
      osc.stop(startTime + duration + 0.025)
    })
  }

  // ---------------- Red-Button Easter Egg Cinematic SFX ----------------
  // Always unlocks a dedicated cinematic bus on user gesture (even when background music is off)
  _ensureCinematicBus() {
    this._ensureContext()
    if (!this.ctx) return null
    if (this.ctx.state === 'suspended') this.ctx.resume()
    if (!this.cineBus) {
      this.cineBus = this.ctx.createGain()
      this.cineBus.gain.value = 0.72
      this.cineBus.connect(this.ctx.destination)
    }
    return this.cineBus
  }

  playRedButton() {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime
    // Heavy tactile emergency button clunk + warning double-beep
    this._playTone(135, now, 0.09, 'triangle', 0.42, 600, bus)
    this._playTone(72, now + 0.015, 0.14, 'sine', 0.48, 280, bus)
    this._playTone(580, now + 0.09, 0.1, 'sawtooth', 0.12, 1800, bus)
    this._playTone(440, now + 0.22, 0.14, 'sawtooth', 0.12, 1600, bus)
  }

  playVibeShout(step = 1) {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime
    if (step === 3) {
      // Dramatic "DEPLOY!!" key-smash + chaotic synth stab
      this._playTone(220, now, 0.18, 'sawtooth', 0.22, 2400, bus)
      this._playTone(330, now + 0.02, 0.22, 'square', 0.16, 2600, bus)
      this._playTone(660, now + 0.05, 0.26, 'triangle', 0.2, 3200, bus)
    } else {
      // Goofy cartoon pop-chirp
      const f = step === 1 ? 480 : 540
      this._playTone(f, now, 0.07, 'triangle', 0.16, 2400, bus)
      this._playTone(f * 1.45, now + 0.04, 0.09, 'sine', 0.14, 3000, bus)
    }
  }

  playNukeWhistle(duration = 1.65) {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1480, now)
    osc.frequency.exponentialRampToValueAtTime(210, now + duration)
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1100, now)
    filter.frequency.exponentialRampToValueAtTime(260, now + duration)
    filter.Q.value = 1.8
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.22, now + 0.22)
    gain.gain.setValueAtTime(0.26, now + duration - 0.12)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(bus)
    osc.start(now)
    osc.stop(now + duration + 0.04)
  }

  playNukeBoom() {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime

    // 1. Massive deep sub-bass shockwave impact
    const sub = this.ctx.createOscillator()
    const subGain = this.ctx.createGain()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(110, now)
    sub.frequency.exponentialRampToValueAtTime(26, now + 1.8)
    subGain.gain.setValueAtTime(0.0001, now)
    subGain.gain.linearRampToValueAtTime(0.88, now + 0.015)
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2)
    sub.connect(subGain)
    subGain.connect(bus)
    sub.start(now)
    sub.stop(now + 3.3)

    // 2. Rolling filtered explosion roar (3.6s filtered noise tail)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource()
      noise.buffer = this.noiseBuffer
      noise.loop = true
      const lp = this.ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(1600, now)
      lp.frequency.exponentialRampToValueAtTime(140, now + 3.4)
      lp.Q.value = 1.1
      const ng = this.ctx.createGain()
      ng.gain.setValueAtTime(0.0001, now)
      ng.gain.linearRampToValueAtTime(0.68, now + 0.025)
      ng.gain.exponentialRampToValueAtTime(0.24, now + 1.1)
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 3.6)
      noise.connect(lp)
      lp.connect(ng)
      ng.connect(bus)
      noise.start(now)
      noise.stop(now + 3.7)
    }

    // 3. Subtle ethereal whiteout flash shimmer (high ringing hush fading out gently)
    const ring = this.ctx.createOscillator()
    const ringGain = this.ctx.createGain()
    ring.type = 'sine'
    ring.frequency.setValueAtTime(2480, now + 0.8)
    ringGain.gain.setValueAtTime(0.0001, now + 0.8)
    ringGain.gain.linearRampToValueAtTime(0.032, now + 2.0)
    ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.4)
    ring.connect(ringGain)
    ringGain.connect(bus)
    ring.start(now + 0.8)
    ring.stop(now + 6.5)
  }

  playFootsteps(count = 5, intervalSec = 0.44) {
    const bus = this._ensureCinematicBus()
    if (!bus || !this.noiseBuffer) return
    const base = this.ctx.currentTime
    for (let i = 0; i < count; i++) {
      const t = base + i * intervalSec
      const vol = 0.12 + (i / Math.max(1, count - 1)) * 0.18
      // Soft slipper/hardwood step thud
      const thud = this.ctx.createOscillator()
      const tg = this.ctx.createGain()
      thud.type = 'sine'
      thud.frequency.setValueAtTime(98 - (i % 2) * 8, t)
      thud.frequency.exponentialRampToValueAtTime(42, t + 0.08)
      tg.gain.setValueAtTime(0.0001, t)
      tg.gain.linearRampToValueAtTime(vol, t + 0.01)
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.1)
      thud.connect(tg)
      tg.connect(bus)
      thud.start(t)
      thud.stop(t + 0.12)

      // Subtle fabric shuffle brush
      const brush = this.ctx.createBufferSource()
      brush.buffer = this.noiseBuffer
      const bp = this.ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 950
      bp.Q.value = 1.4
      const bg = this.ctx.createGain()
      bg.gain.setValueAtTime(vol * 0.22, t)
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
      brush.connect(bp)
      bp.connect(bg)
      bg.connect(bus)
      brush.start(t)
      brush.stop(t + 0.085)
    }
  }

  playCrtPowerOn() {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime
    // Authentic CRT flyback power-on chirp + subtle warm hum
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(140, now)
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.09)
    osc.frequency.exponentialRampToValueAtTime(1650, now + 0.24)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(0.09, now + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
    osc.connect(g)
    g.connect(bus)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  playKeyTick() {
    const bus = this._ensureCinematicBus()
    if (!bus) return
    const now = this.ctx.currentTime
    const f = 780 + Math.random() * 140
    this._playTone(f, now, 0.022, 'square', 0.032, 2200, bus)
  }
}
