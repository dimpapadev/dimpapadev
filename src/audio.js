// Pure Web Audio API ambient synthwave soundscape + subtle retro micro-SFX.
// Off by default until the user clicks the vinyl turntable or HUD audio toggle.

export class RetroAudio {
  constructor() {
    this.ctx = null
    this.enabled = false
    this.master = null
    this.musicBus = null
    this.sfxBus = null
    this.stepTimer = null
    this.crackleNode = null
    this.step = 0
  }

  _ensureContext() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    this.ctx = new AudioCtx()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.0001
    this.master.connect(this.ctx.destination)

    this.musicBus = this.ctx.createGain()
    this.musicBus.gain.value = 0.22
    this.musicBus.connect(this.master)

    this.sfxBus = this.ctx.createGain()
    this.sfxBus.gain.value = 0.28
    this.sfxBus.connect(this.master)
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
    this.master.gain.exponentialRampToValueAtTime(0.65, now + 0.45)

    this._startVinylCrackle()
    this._startArpeggioLoop()
  }

  stop() {
    this.enabled = false
    if (this.stepTimer) {
      clearInterval(this.stepTimer)
      this.stepTimer = null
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
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)
    }
  }

  _startVinylCrackle() {
    if (!this.ctx || this.crackleNode) return
    const sampleRate = this.ctx.sampleRate
    const length = sampleRate * 2
    const buffer = this.ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      // Gentle warm tape hiss + occasional tiny vinyl dust pops
      const hiss = (Math.random() * 2 - 1) * 0.006
      const pop = Math.random() < 0.00035 ? (Math.random() * 2 - 1) * 0.14 : 0
      data[i] = hiss + pop
    }
    const src = this.ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 2400
    filter.Q.value = 0.8

    const gain = this.ctx.createGain()
    gain.gain.value = 0.25

    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.musicBus)
    src.start()
    this.crackleNode = src
  }

  _startArpeggioLoop() {
    if (this.stepTimer) return
    // Dreamy minor-9th synthwave chord progression (Am9 -> Fmaj7 -> Dm9 -> Em7)
    const chords = [
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 329.63, 440.0],
      [164.81, 246.94, 293.66, 392.0, 493.88],
    ]
    const bassNotes = [55.0, 43.65, 36.71, 41.2]

    this.stepTimer = setInterval(() => {
      if (!this.enabled || !this.ctx) return
      const bar = Math.floor(this.step / 8) % chords.length
      const sub = this.step % 8
      const chord = chords[bar]
      const now = this.ctx.currentTime

      // Soft warm analog sub-pad on beat 0 and 4
      if (sub === 0 || sub === 4) {
        this._playTone(bassNotes[bar] * 2, now, 1.35, 'triangle', 0.17, 290, this.musicBus)
      }

      // Lush, late-night ambient Rhodes/Tape arpeggio (Treefingers / nocturnal lo-fi vibe)
      const note = chord[sub % chord.length] * (sub >= 6 ? 2 : 1)
      this._playTone(note, now, 0.72, 'sine', 0.055, 960, this.musicBus)
      this._playTone(note * 1.002, now, 0.64, 'triangle', 0.02, 760, this.musicBus)

      this.step++
    }, 360)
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
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018)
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
    this._playTone(640, now, 0.06, 'triangle', 0.14, 2400, this.sfxBus)
    this._playTone(960, now + 0.02, 0.06, 'sine', 0.08, 3000, this.sfxBus)
  }

  playLaser() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(920, now)
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.11)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)
    osc.connect(gain)
    gain.connect(this.sfxBus)
    osc.start(now)
    osc.stop(now + 0.13)
  }

  playZap() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(523.25, now, 0.09, 'square', 0.07, 2000, this.sfxBus)
    this._playTone(783.99, now + 0.06, 0.12, 'triangle', 0.09, 2400, this.sfxBus)
  }

  playPet() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(587.33, now, 0.08, 'sine', 0.12, 2600, this.sfxBus)
    this._playTone(880.0, now + 0.07, 0.14, 'sine', 0.12, 2800, this.sfxBus)
  }

  playPurr() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this._playTone(130.81, now, 0.28, 'triangle', 0.14, 400, this.sfxBus)
    this._playTone(196.0, now + 0.06, 0.24, 'sine', 0.08, 600, this.sfxBus)
  }

  playPowerUp() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const notes = [440, 554.37, 659.25, 880, 1108.73]
    notes.forEach((n, idx) => {
      this._playTone(n, now + idx * 0.055, 0.18, 'triangle', 0.1, 3200, this.sfxBus)
    })
  }
}
