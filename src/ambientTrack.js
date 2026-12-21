// ============================================================================
// AmbientTrack — Background YouTube Ambient Audio ("Moby - A Dark Cloud Is Coming (Quiet Remix)")
//   • Plays automatically at a gentle 30% volume on entry (with instant first-gesture
//     unlock whenever the browser's autoplay policy defers unmuted playback)
//   • Automatically ducks/pauses when the vinyl turntable ("Forgot About Dre"),
//     red-button hover ("Galvanize"), or Red Button Nuke sequence plays, then
//     smoothly fades back to 30% afterward
//   • Exposes a phase-locked 70 BPM beat energy envelope driven from live YouTube
//     playback time so the Aegean sunset sun & studio lighting breathe with the beat
// ============================================================================

const VIDEO_ID = 'phvfF0AOlhY' // Moby - A Dark Cloud Is Coming (Quiet Remix)
const DEFAULT_VOLUME = 18      // Gentle headphone-friendly default background presence
const TRACK_BPM = 70           // Authentic 70 BPM downtempo pulse

export class AmbientTrack {
  constructor({ initialVolume = DEFAULT_VOLUME, onStateChange } = {}) {
    this.onStateChange = onStateChange
    this.player = null
    this.ready = false
    this.playing = false
    this.userMuted = false
    this.ducked = false
    this.targetVolume = Math.max(0, Math.min(100, Math.round(initialVolume)))
    this.currentVolume = 0
    this.fadeTimer = null
    this.briefDuckTimer = null
    this.hasInteracted = false
    this._lastYtTime = 0
    this._lastYtPollMs = performance.now()

    this._loadYouTubeApi()
    this._bindUnlockGesture()
  }

  _loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      this._initPlayer()
      return
    }
    const prevCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback()
      this._initPlayer()
    }
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      tag.async = true
      document.head.appendChild(tag)
    }
  }

  _initPlayer() {
    if (this.player) return
    const host = document.getElementById('yt-ambient-host')
    if (!host) return

    this.player = new window.YT.Player(host, {
      width: '240',
      height: '135',
      videoId: VIDEO_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        modestbranding: 1,
        playlist: VIDEO_ID,
        playsinline: 1,
        rel: 0,
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          this.ready = true
          try {
            this.player.setVolume(this.targetVolume)
            this.currentVolume = this.targetVolume
          } catch {}
          if (!this.userMuted && !this.ducked && this.targetVolume > 0) {
            this._tryStartPlayback()
          }
        },
        onStateChange: (e) => {
          const YTState = window.YT?.PlayerState
          if (!YTState) return
          if (e.data === YTState.PLAYING) {
            this.playing = true
            this._lastYtPollMs = performance.now()
            try {
              this._lastYtTime = this.player.getCurrentTime() || 0
            } catch {}
            this._notify()
          } else if (e.data === YTState.ENDED) {
            // Seamless infinite loop
            try {
              this.player.seekTo(0, true)
              if (!this.userMuted && !this.ducked) this.player.playVideo()
            } catch {}
          } else if (e.data === YTState.PAUSED || e.data === YTState.CUED) {
            this.playing = false
            this._notify()
          }
        },
        onError: () => {
          this.playing = false
          this._notify()
        },
      },
    })
  }

  _bindUnlockGesture() {
    const unlock = () => {
      this.hasInteracted = true
      if (this.userMuted || this.ducked) return
      if (this.ready && !this.playing) {
        this._tryStartPlayback()
      }
      if (this.playing) {
        window.removeEventListener('pointerdown', unlock, true)
        window.removeEventListener('click', unlock, true)
        window.removeEventListener('keydown', unlock, true)
        window.removeEventListener('touchstart', unlock, true)
      }
    }
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
    window.addEventListener('click', unlock, { capture: true, passive: true })
    window.addEventListener('keydown', unlock, { capture: true, passive: true })
    window.addEventListener('touchstart', unlock, { capture: true, passive: true })
  }

  _tryStartPlayback() {
    if (!this.ready || !this.player || this.targetVolume <= 0) return
    try {
      this.player.unMute()
      this.player.setVolume(this.targetVolume)
      this.currentVolume = this.targetVolume
      this.player.playVideo()
    } catch {}
  }

  setMasterVolume(pct) {
    const next = Math.max(0, Math.min(100, Math.round(pct)))
    this.targetVolume = next
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }
    if (!this.ready || !this.player) return
    if (next === 0) {
      this.currentVolume = 0
      try {
        this.player.setVolume(0)
        if (this.playing) this.player.pauseVideo()
      } catch {}
      this._notify()
      return
    }
    if (!this.userMuted && !this.ducked) {
      this.currentVolume = next
      try {
        this.player.unMute()
        this.player.setVolume(next)
        if (!this.playing) this.player.playVideo()
      } catch {}
      this._notify()
    }
  }

  _fadeVolumeTo(targetVol, durationMs, onDone = null) {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }
    if (!this.ready || !this.player) {
      this.currentVolume = targetVol
      if (onDone) onDone()
      return
    }
    const startVol = this.currentVolume
    const steps = Math.max(4, Math.round(durationMs / 35))
    let step = 0
    this.fadeTimer = setInterval(() => {
      step++
      const frac = Math.min(1, step / steps)
      const val = Math.round(startVol + (targetVol - startVol) * frac)
      this.currentVolume = val
      try {
        this.player.setVolume(val)
      } catch {}
      if (frac >= 1) {
        clearInterval(this.fadeTimer)
        this.fadeTimer = null
        if (onDone) onDone()
      }
    }, 35)
  }

  // Smoothly duck/pause while vinyl beat, Galvanize, or Nuke sequence takes over audio
  setDucked(shouldDuck) {
    if (this.briefDuckTimer) {
      clearTimeout(this.briefDuckTimer)
      this.briefDuckTimer = null
    }
    const next = !!shouldDuck
    if (next === this.ducked) return
    this.ducked = next
    if (!this.ready || !this.player) return

    if (this.ducked) {
      this._fadeVolumeTo(0, 180, () => {
        if (this.ducked) {
          try {
            this.player.pauseVideo()
          } catch {}
        }
      })
    } else if (!this.userMuted && this.targetVolume > 0) {
      try {
        this.player.unMute()
        this.player.setVolume(0)
        this.currentVolume = 0
        this.player.playVideo()
      } catch {}
      this._fadeVolumeTo(this.targetVolume, 520)
    }
  }

  // Briefly stop/pause Moby when the user triggers a short interactive studio sound (MPC chop, fireplace stoke)
  duckBriefly(durationMs = 900) {
    if (this.userMuted || !this.ready || !this.player) return
    if (this.ducked && !this.briefDuckTimer) return // Already ducked by vinyl/nuke
    if (this.briefDuckTimer) clearTimeout(this.briefDuckTimer)
    this.ducked = true
    try {
      this.player.pauseVideo()
    } catch {}
    this.briefDuckTimer = setTimeout(() => {
      this.briefDuckTimer = null
      this.ducked = false
      if (!this.userMuted && this.targetVolume > 0) {
        try {
          this.player.unMute()
          this.player.setVolume(0)
          this.currentVolume = 0
          this.player.playVideo()
        } catch {}
        this._fadeVolumeTo(this.targetVolume, 450)
      }
    }, durationMs)
  }

  toggleUserMute() {
    this.userMuted = !this.userMuted
    if (!this.ready || !this.player) {
      this._notify()
      return !this.userMuted
    }
    if (this.userMuted) {
      this._fadeVolumeTo(0, 240, () => {
        if (this.userMuted) {
          try {
            this.player.pauseVideo()
          } catch {}
        }
      })
    } else if (!this.ducked && this.targetVolume > 0) {
      try {
        this.player.unMute()
        this.player.setVolume(0)
        this.currentVolume = 0
        this.player.playVideo()
      } catch {}
      this._fadeVolumeTo(this.targetVolume, 420)
    }
    this._notify()
    return !this.userMuted
  }

  isActive() {
    return this.playing && !this.userMuted && !this.ducked && this.targetVolume > 0
  }

  _notify() {
    if (this.onStateChange) {
      this.onStateChange({
        playing: this.isActive(),
        muted: this.userMuted,
        ready: this.ready,
      })
    }
  }

  // Returns a smooth 0..1 musical beat energy envelope locked to YouTube playback time at 70 BPM!
  getBeatEnergy() {
    if (!this.isActive() || !this.player) return 0

    // Interpolate smoothly between YouTube's ~250ms getCurrentTime() updates for buttery 60fps sun pulsing
    const nowMs = performance.now()
    let ytTime = this._lastYtTime
    if (nowMs - this._lastYtPollMs > 180) {
      try {
        const polled = this.player.getCurrentTime()
        if (typeof polled === 'number' && !Number.isNaN(polled)) {
          ytTime = polled
          this._lastYtTime = polled
          this._lastYtPollMs = nowMs
        }
      } catch {}
    } else {
      ytTime = this._lastYtTime + (nowMs - this._lastYtPollMs) / 1000
    }

    const beatPos = (ytTime * TRACK_BPM) / 60 // fractional beat index at 70 BPM
    const beatFrac = beatPos - Math.floor(beatPos) // 0..1 within each 0.857s beat

    // Organic trip-hop pulse: warm rapid swell on beat attack, silky exponential decay
    const kickPulse = Math.exp(-beatFrac * 4.2) * (0.65 + 0.35 * Math.sin(beatFrac * Math.PI))
    // Subtle secondary off-beat & 2-bar atmospheric pad swell
    const halfBeat = Math.exp(-((beatFrac + 0.5) % 1) * 6.5) * 0.28
    const phraseSwell = 0.5 + 0.5 * Math.sin((beatPos * Math.PI) / 4)

    // Keep sun visibly responsive even at quiet headphone volumes (10-25%)
    const volScale = this.currentVolume <= 0 ? 0 : Math.min(1, 0.45 + (this.currentVolume / 35) * 0.55)
    return Math.min(1, (kickPulse * 0.72 + halfBeat + phraseSwell * 0.22) * volScale)
  }
}
