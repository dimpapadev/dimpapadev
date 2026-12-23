import galvanizeMp3Src from './assets/galvanize.mp3'

// Pure Web Audio API West-Coast Hip-Hop Instrumental ("Forgot About Dre" tribute)
// + real "Galvanize" MP3 vinyl hover track + warm vinyl crackle + tactile UI micro-SFX.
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
    this._beatPulse = 0
    this._lastBeatCheckMs = performance.now()
    // 134 BPM (half-time West-Coast groove: snare on beat 3, relentless 16th-note spiccato string arpeggio)
    this.bpm = 134

    // Hover Easter egg track: real uploaded Chemical Brothers - "Galvanize" MP3 cued right at 03:00.7
    this.galvanizeActive = false
    this.galvanizeEl = null
    this.galvanizeFadeTimer = null
    this._wasDrePlayingBeforeGalvanize = false
    this.masterVolume = 0.18 // Synced with HUD volume slider (0..1)
  }

  setMasterVolume(norm01) {
    this.masterVolume = Math.max(0, Math.min(1, norm01))
    const targetGain = this._scaledMasterGain()
    if (this.ctx && this.master && this.enabled) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.04)
    }
    if (this.cineBus && this.ctx) {
      this.cineBus.gain.setTargetAtTime(Math.max(0.0001, targetGain), this.ctx.currentTime, 0.04)
    }
    if (this.galvanizeEl && this.galvanizeActive) {
      this.galvanizeEl.volume = Math.max(0, Math.min(1, this.masterVolume * 0.92))
    }
  }

  _scaledMasterGain() {
    if (this.masterVolume <= 0.001) return 0.0001
    return Math.min(0.95, Math.pow(this.masterVolume, 0.85) * 0.95)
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
    this.master.gain.exponentialRampToValueAtTime(Math.max(0.0001, this._scaledMasterGain()), now + 0.18)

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

  // Sample-accurate Web Audio lookahead scheduler for authentic 134 BPM "Forgot About Dre" pocket
  _startDreBeatScheduler() {
    if (this.schedulerTimer) return
    const lookaheadSec = 0.12
    const stepDur = 60 / this.bpm / 4 // 16th note at 134 BPM (~0.1119s = ~8.93 plucks/sec!)

    // Iconic 32-step (2-bar at 134 BPM) baroque G# minor spiccato violin / harpsichord ostinato:
    //   Bar 1 (0..15):  G#m  (G#4 - B4 - D#5 - G#5 - D#5 - B4 - G#4 - B4) x2
    //   Bar 2a (16..23): E/G# (G#4 - B4 - E5  - G#5 - E5  - B4 - G#4 - B4) -> iconic D#5 -> E5 tension lift!
    //   Bar 2b (24..31): D#   (G4  - A#4- D#5 - G5  - D#5 - A#4- G4  - A#4) -> harmonic-minor dominant turnaround!
    const N = {
      G4: 392.0,
      Gs4: 415.3,
      As4: 466.16,
      B4: 493.88,
      Ds5: 622.25,
      E5: 659.25,
      G5: 783.99,
      Gs5: 830.61,
    }
    const ARP_RIFF = [
      N.Gs4, N.B4, N.Ds5, N.Gs5, N.Ds5, N.B4, N.Gs4, N.B4,
      N.Gs4, N.B4, N.Ds5, N.Gs5, N.Ds5, N.B4, N.Gs4, N.B4,
      N.Gs4, N.B4, N.E5,  N.Gs5, N.E5,  N.B4, N.Gs4, N.B4,
      N.G4,  N.As4, N.Ds5, N.G5,  N.Ds5, N.As4, N.G4,  N.As4,
    ]

    const scheduleStep = (stepIndex, time) => {
      const cycle = Math.floor(stepIndex / 32) % 4
      const sub = stepIndex % 32 // 0..31 = 2 bars of 134 BPM

      // Tight West-Coast MPC micro-swing on odd 16th notes
      const swingOffset = sub % 2 === 1 ? stepDur * 0.09 : 0
      const t = time + swingOffset

      // --- 1. SIGNATURE 134 BPM 16TH-NOTE SPICCATO VIOLIN / HARPSICHORD OSTINATO ---
      const noteFreq = ARP_RIFF[sub]
      const isCycleAccent = sub === 0 || sub === 8 || sub === 16 || sub === 24
      const isPeak = sub % 4 === 2 || sub % 4 === 3
      const pluckVel = isCycleAccent ? 1.0 : isPeak ? 0.86 : sub % 2 === 0 ? 0.78 : 0.64
      this._playSpiccatoPluck(noteFreq, t, stepDur * 0.88, pluckVel)

      // Subtle low orchestral piano / cello power stab right on chord transitions (0, 16, 24)
      if (sub === 0) {
        this._playBassPianoStab([103.83, 207.65, 311.13], t, stepDur * 3.8, 0.22) // G#2, G#3, D#4
      } else if (sub === 16) {
        this._playBassPianoStab([82.41, 164.81, 246.94], t, stepDur * 3.6, 0.22) // E2, E3, B3
      } else if (sub === 24) {
        this._playBassPianoStab([77.78, 155.56, 233.08], t, stepDur * 3.6, 0.24) // D#2, D#3, A#3
      }

      // --- 2. PUNCHY HALF-TIME WEST-COAST DRE KICK PATTERN (32 steps = 2 bars @ 134 BPM) ---
      // Heavy head-nodding 2001 pocket: 1 (0), syncopated pickups (11, 14), Bar 2 1 (16), bounce (20), turnaround (30)
      if (sub === 0 || sub === 16) {
        this._playKick(t, 1.0)
        this._triggerVisualBeat(0.95)
      } else if (sub === 14 || sub === 20) {
        this._playKick(t, 0.88)
        this._triggerVisualBeat(0.75)
      } else if (sub === 11 && cycle % 2 === 1) {
        this._playKick(t, 0.68)
      } else if (sub === 30) {
        this._playKick(t, cycle === 3 ? 0.86 : 0.72)
      }

      // --- 3. CRISP LAYERED DR. DRE SNARE + STUDIO HANDCLAP ON HALF-TIME BACKBEATS (steps 8 & 24) ---
      if (sub === 8 || sub === 24) {
        this._playSnareClap(t, 1.0)
        this._triggerVisualBeat(0.82)
      }

      // --- 4. TIGHT WEST-COAST HI-HAT GROOVE (crisp 8ths + 16th-note pickups + open hat shimmer) ---
      if (sub === 14 || sub === 30) {
        this._playHiHat(t, true, 0.32)
      } else if (sub % 2 === 0) {
        const hatVel = sub % 8 === 0 ? 0.34 : 0.23
        this._playHiHat(t, false, hatVel)
      } else if (sub === 15 || sub === 23 || sub === 31) {
        this._playHiHat(t, false, 0.16)
      }

      // --- 5. DEEP ANALOG MOOG SUB-BASS LOCKED TO KICK & HARMONY (G#1 -> E1 -> D#1) ---
      if (sub === 0) {
        this._playMoogBass(51.91, t, stepDur * 6.5, 0.54) // G#1
      } else if (sub === 10) {
        this._playMoogBass(103.83, t, stepDur * 2.2, 0.32) // G#2 octave bounce
      } else if (sub === 14) {
        this._playMoogBass(51.91, t, stepDur * 2.0, 0.44) // G#1 pickup
      } else if (sub === 16) {
        this._playMoogBass(41.2, t, stepDur * 3.8, 0.56) // E1
      } else if (sub === 20) {
        this._playMoogBass(41.2, t, stepDur * 3.2, 0.46) // E1 bounce
      } else if (sub === 24) {
        this._playMoogBass(38.89, t, stepDur * 5.2, 0.58) // D#1
      } else if (sub === 30) {
        const walkup = cycle % 2 === 1 ? 46.25 : 77.78 // F#1 walkup or D#2 pop
        this._playMoogBass(walkup, t, stepDur * 1.9, 0.36)
      }

      // --- 6. SUBTLE EERIE HIGH ORCHESTRAL STRING GLIDE ON CYCLES 2 & 4 ---
      if (cycle === 1 && sub === 0) {
        this._playGlideLead(1244.51, 1318.51, t, stepDur * 14, 0.036) // D#6 -> E6
      } else if (cycle === 1 && sub === 16) {
        this._playGlideLead(1318.51, 1244.51, t, stepDur * 14, 0.036) // E6 -> D#6
      } else if (cycle === 3 && sub === 0) {
        this._playGlideLead(1244.51, 987.77, t, stepDur * 14, 0.034) // D#6 -> B5
      } else if (cycle === 3 && sub === 16) {
        this._playGlideLead(987.77, 830.61, t, stepDur * 14, 0.034) // B5 -> G#5
      }
    }

    this.schedulerTimer = setInterval(() => {
      if (!this.enabled || !this.ctx) return
      while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
        scheduleStep(this.step, this.nextNoteTime)
        this.nextNoteTime += stepDur
        this.step++
      }
    }, 20)
  }

  _triggerVisualBeat(strength) {
    this._beatPulse = Math.max(this._beatPulse, strength)
  }

  // Returns live 0..1 beat energy when either the vinyl beat ("Forgot About Dre") or "Galvanize" is playing
  getBeatEnergy() {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastBeatCheckMs) / 1000))
    this._lastBeatCheckMs = now
    this._beatPulse *= Math.exp(-dt * 5.2)

    if (this.galvanizeActive && this.galvanizeEl && !this.galvanizeEl.paused) {
      const t = this.galvanizeEl.currentTime || 0
      const beatFrac = ((t * 104) / 60) % 1
      return Math.min(1, Math.exp(-beatFrac * 4.5) * 0.95)
    }
    return this.enabled ? Math.min(1, this._beatPulse) : 0
  }

  // Razor-sharp spiccato violin + harpsichord/clavinet single-note pluck for the 134 BPM Forgot About Dre ostinato
  _playSpiccatoPluck(freq, startTime, duration, velocity) {
    const outGain = this.ctx.createGain()

    // High-pass cleanly above 280 Hz so rapid 16th-note plucks never muddy the Moog bass
    const hp = this.ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 280

    // Snappy resonant low-pass envelope for authentic harpsichord/bowed-string bite
    const lp = this.ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(5200, startTime)
    lp.frequency.exponentialRampToValueAtTime(1650, startTime + duration)
    lp.Q.value = 1.6

    // Woody violin body resonance
    const body = this.ctx.createBiquadFilter()
    body.type = 'peaking'
    body.frequency.value = 1480
    body.Q.value = 1.8
    body.gain.value = 5.0

    const peak = 0.21 * velocity
    outGain.gain.setValueAtTime(0.0001, startTime)
    outGain.gain.linearRampToValueAtTime(peak, startTime + 0.0035)
    outGain.gain.exponentialRampToValueAtTime(peak * 0.36, startTime + duration * 0.42)
    outGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    hp.connect(lp)
    lp.connect(body)
    body.connect(outGain)
    outGain.connect(this.musicBus)

    // Detuned sawtooth pair + crisp upper-harmonic triangle pluck for unmistakable 2001 string-clav sheen
    const voices = [
      { type: 'sawtooth', mult: 1, detune: -4.5, amp: 0.44 },
      { type: 'sawtooth', mult: 1, detune: 4.5, amp: 0.44 },
      { type: 'triangle', mult: 2, detune: 0, amp: 0.22 },
    ]
    voices.forEach(({ type, mult, detune, amp }) => {
      const osc = this.ctx.createOscillator()
      const vg = this.ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq * mult, startTime)
      osc.detune.setValueAtTime(detune, startTime)
      vg.gain.value = amp
      osc.connect(vg)
      vg.connect(hp)
      osc.start(startTime)
      osc.stop(startTime + duration + 0.015)
    })
  }

  // Deep West-Coast low orchestral piano / cello power stab on chord hits
  _playBassPianoStab(freqs, startTime, duration, peakGain) {
    const lp = this.ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(1500, startTime)
    lp.frequency.exponentialRampToValueAtTime(480, startTime + duration)
    lp.Q.value = 0.8

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.006)
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.45, startTime + duration * 0.4)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    lp.connect(gain)
    gain.connect(this.musicBus)

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator()
      const vg = this.ctx.createGain()
      osc.type = idx === 0 ? 'triangle' : 'sawtooth'
      osc.frequency.setValueAtTime(f, startTime)
      vg.gain.value = idx === 0 ? 0.5 : 0.22
      osc.connect(vg)
      vg.connect(lp)
      osc.start(startTime)
      osc.stop(startTime + duration + 0.02)
    })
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

  // Punchy 3-hit West-Coast MPC drum-pad fill + G#m sample chop when clicking the floor beat machine!
  playMpcFill() {
    this._ensureContext()
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const now = this.ctx.currentTime + 0.01
    // Temporarily lift master gently if vinyl track is paused so the tactile MPC fill is audible
    if (!this.enabled && this.master) {
      const peak = Math.max(0.0001, this._scaledMasterGain())
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.linearRampToValueAtTime(peak, now + 0.02)
      this.master.gain.setTargetAtTime(0.0001, now + 0.55, 0.14)
    }
    this._playKick(now, 0.95)
    this._playSpiccatoPluck(415.3, now, 0.11, 0.95) // G#4 chop
    this._playSnareClap(now + 0.14, 0.92)
    this._playSpiccatoPluck(622.25, now + 0.14, 0.11, 0.9) // D#5 chop
    this._playKick(now + 0.26, 0.85)
    this._playSpiccatoPluck(830.61, now + 0.28, 0.16, 1.0) // G#5 chop
  }

  // Cozy crackling wood-fire stoke burst when clicking the minimalist fireplace
  playFireStoke() {
    this._ensureContext()
    if (!this.ctx || !this.noiseBuffer) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const now = this.ctx.currentTime + 0.01
    if (!this.enabled && this.master) {
      const peak = Math.max(0.0001, this._scaledMasterGain())
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.linearRampToValueAtTime(peak, now + 0.02)
      this.master.gain.setTargetAtTime(0.0001, now + 0.65, 0.18)
    }
    // Warm low whoosh of air catching embers
    const whoosh = this.ctx.createBufferSource()
    whoosh.buffer = this.noiseBuffer
    const lp = this.ctx.createBiquadFilter()
    lp.type = 'bandpass'
    lp.frequency.setValueAtTime(320, now)
    lp.frequency.exponentialRampToValueAtTime(760, now + 0.18)
    lp.frequency.exponentialRampToValueAtTime(240, now + 0.48)
    lp.Q.value = 1.2
    const wg = this.ctx.createGain()
    wg.gain.setValueAtTime(0.0001, now)
    wg.gain.linearRampToValueAtTime(0.22, now + 0.07)
    wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
    whoosh.connect(lp)
    lp.connect(wg)
    wg.connect(this.sfxBus)
    whoosh.start(now)
    whoosh.stop(now + 0.54)

    // 4 tiny crisp wood-ember crackle pops
    ;[0.04, 0.12, 0.23, 0.34].forEach((offset, idx) => {
      const pop = this.ctx.createBufferSource()
      pop.buffer = this.noiseBuffer
      const hp = this.ctx.createBiquadFilter()
      hp.type = 'bandpass'
      hp.frequency.value = 2800 + idx * 650
      hp.Q.value = 3.2
      const pg = this.ctx.createGain()
      pg.gain.setValueAtTime(0.18 - idx * 0.025, now + offset)
      pg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.024)
      pop.connect(hp)
      hp.connect(pg)
      pg.connect(this.sfxBus)
      pop.start(now + offset)
      pop.stop(now + offset + 0.03)
    })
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

  // ---------------- The Chemical Brothers — "Galvanize" Real MP3 Vinyl Hover Track ----------------
  // Cued directly at 03:00.7 ("My finger is on the button... Push the button... The time has come to galvanize!")
  _ensureGalvanizeAudio() {
    if (this.galvanizeEl) return this.galvanizeEl
    const el = new Audio(galvanizeMp3Src)
    el.preload = 'metadata'
    el.loop = true
    el.volume = 0.72
    this.galvanizeEl = el
    return el
  }

  startGalvanize() {
    if (this.galvanizeActive) return
    this.galvanizeActive = true

    if (this.galvanizeFadeTimer) {
      clearInterval(this.galvanizeFadeTimer)
      this.galvanizeFadeTimer = null
    }

    // Pause the Forgot About Dre Web Audio loop cleanly while Galvanize plays
    this._wasDrePlayingBeforeGalvanize = this.enabled
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer)
      this.schedulerTimer = null
    }
    if (this.ctx && this.master && this.enabled) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    }

    const el = this._ensureGalvanizeAudio()
    const CUE_SEC = 180.7 // 03:00.7 -> "My finger is on the button..."
    const playFromCue = () => {
      if (!this.galvanizeActive) return
      try {
        el.currentTime = CUE_SEC
      } catch {}
      const targetVol = Math.max(0, Math.min(1, this.masterVolume * 0.92))
      el.volume = targetVol * 0.12
      const p = el.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
      // Smooth 180ms vinyl fade-in scaled to HUD master volume
      let step = 0
      this.galvanizeFadeTimer = setInterval(() => {
        step++
        if (!this.galvanizeActive || !this.galvanizeEl) {
          clearInterval(this.galvanizeFadeTimer)
          this.galvanizeFadeTimer = null
          return
        }
        const liveTarget = Math.max(0, Math.min(1, this.masterVolume * 0.92))
        el.volume = Math.min(liveTarget, liveTarget * (0.12 + (step / 6) * 0.88))
        if (step >= 6) {
          clearInterval(this.galvanizeFadeTimer)
          this.galvanizeFadeTimer = null
        }
      }, 30)
    }

    if (el.readyState >= 1) {
      playFromCue()
    } else {
      el.addEventListener('loadedmetadata', playFromCue, { once: true })
      if (!el.dataset.loading) {
        el.dataset.loading = '1'
        el.load()
      }
    }
  }

  stopGalvanize(restorePrevious = true) {
    if (!this.galvanizeActive) return
    this.galvanizeActive = false
    if (this.galvanizeFadeTimer) {
      clearInterval(this.galvanizeFadeTimer)
      this.galvanizeFadeTimer = null
    }
    if (this.galvanizeEl) {
      try {
        this.galvanizeEl.pause()
      } catch {}
    }

    if (restorePrevious && this._wasDrePlayingBeforeGalvanize && this.enabled) {
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime
        this.master.gain.cancelScheduledValues(now)
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
        this.master.gain.exponentialRampToValueAtTime(Math.max(0.0001, this._scaledMasterGain()), now + 0.22)
        this.nextNoteTime = now + 0.05
        this._startDreBeatScheduler()
      }
      return
    }
    this._wasDrePlayingBeforeGalvanize = false
  }

  // ---------------- Red-Button Easter Egg Cinematic SFX ----------------
  // Always unlocks a dedicated cinematic bus on user gesture (even when background music is off)
  _ensureCinematicBus() {
    this._ensureContext()
    if (!this.ctx) return null
    if (this.ctx.state === 'suspended') this.ctx.resume()
    if (!this.cineBus) {
      this.cineBus = this.ctx.createGain()
      this.cineBus.gain.value = Math.max(0.0001, this._scaledMasterGain())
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
