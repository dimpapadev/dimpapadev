// ============================================================================
// AmbientTrack — Interactive Vinyl Jukebox (Real YouTube Tracks + Live BPM Engine)
//   • Cycles cleanly across curated YouTube tracks each time the user clicks
//     the vinyl turntable credenza, restarting both track and window animation:
//       [0] Moby — A Dark Cloud Is Coming (Quiet Remix)  (70 BPM · Balloonerism)
//       [1] Solti ft. Taf Lathos & Asarkos — Me Lene Zoi (88 BPM · Taf Lathos & Dog)
//       [2] Active Member — Άστεγη Μπαλάντα              (78 BPM · Active Member)
//   • Plays at the user's HUD volume slider level (18% headphone-friendly default)
//   • Automatically ducks/pauses on interactive studio SFX (Dre vinyl synth,
//     MPC chops, fireplace stoke, Galvanize hover, Nuke sequence)
//   • Drives a phase-locked beat energy envelope from YouTube getCurrentTime()
//     so the glowing sun, cosmic aurora, raining stars & window visual breathe on BPM
// ============================================================================

export const JUKEBOX_TRACKS = [
  {
    id: 'moby',
    visualKey: 'balloonerism',
    videoId: 'phvfF0AOlhY',
    bpm: 70,
    title: 'Moby — A Dark Cloud Is Coming (Quiet Remix)',
    shortLabel: 'MOBY',
    vibe: '70 BPM · Balloonerism',
  },
  {
    id: 'taflathos',
    visualKey: 'taflathos',
    videoId: 'lFofA1cu1xE',
    bpm: 88,
    title: 'Solti ft. Taf Lathos & Asarkos — Me Lene Zoi',
    shortLabel: 'TAF LATHOS',
    vibe: '88 BPM · Me Lene Zoi',
  },
  {
    id: 'activemember',
    visualKey: 'activemember',
    videoId: '9kFVCa1OQhk',
    bpm: 78,
    title: 'Active Member — Άστεγη Μπαλάντα',
    shortLabel: 'ACTIVE MEMBER',
    vibe: '78 BPM · Άστεγη Μπαλάντα',
  },
]

const DEFAULT_VOLUME = 18

export class AmbientTrack {
  constructor({ initialVolume = DEFAULT_VOLUME, onStateChange } = {}) {
    this.onStateChange = onStateChange
    this.trackIndex = 0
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
    this._localFallbackStartMs = performance.now()

    this._loadYouTubeApi()
    this._bindUnlockGesture()
  }

  getCurrentTrack() {
    return JUKEBOX_TRACKS[this.trackIndex] || JUKEBOX_TRACKS[0]
  }

  getTrackCount() {
    return JUKEBOX_TRACKS.length
  }

  getTrackIndex() {
    return this.trackIndex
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

    const initialTrack = this.getCurrentTrack()
    this.player = new window.YT.Player(host, {
      width: '240',
      height: '135',
      videoId: initialTrack.videoId,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        modestbranding: 1,
        playlist: initialTrack.videoId,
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
            // Seamless infinite loop on the active jukebox record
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

  // Advance to the next record in the vinyl jukebox and restart playback from 0:00!
  nextTrack() {
    return this.selectTrack((this.trackIndex + 1) % JUKEBOX_TRACKS.length)
  }

  selectTrack(index) {
    this.trackIndex = ((index % JUKEBOX_TRACKS.length) + JUKEBOX_TRACKS.length) % JUKEBOX_TRACKS.length
    const track = this.getCurrentTrack()

    if (this.briefDuckTimer) {
      clearTimeout(this.briefDuckTimer)
      this.briefDuckTimer = null
    }
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }

    this.userMuted = false
    this.ducked = false
    this.hasInteracted = true
    this._lastYtTime = 0
    this._lastYtPollMs = performance.now()
    this._localFallbackStartMs = performance.now()

    if (this.ready && this.player && this.targetVolume > 0) {
      try {
        this.player.unMute()
        this.player.setVolume(this.targetVolume)
        this.currentVolume = this.targetVolume
        this.player.loadVideoById({ videoId: track.videoId, startSeconds: 0 })
      } catch {}
    }

    this._notify()
    return track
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

  // Smoothly duck/pause while Dr. Dre synth beat, Galvanize, or Nuke sequence takes over audio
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

  // Briefly pause background jukebox when the user triggers a short interactive studio sound (MPC chop, fireplace stoke)
  duckBriefly(durationMs = 900) {
    if (this.userMuted || !this.ready || !this.player) return
    if (this.ducked && !this.briefDuckTimer) return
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
        track: this.getCurrentTrack(),
        trackIndex: this.trackIndex,
      })
    }
  }

  // Returns a smooth 0..1 musical beat energy envelope locked to the active jukebox track's BPM!
  getBeatEnergy() {
    if (this.userMuted || this.ducked || this.targetVolume <= 0) return 0

    const track = this.getCurrentTrack()
    const nowMs = performance.now()
    let playTimeSec = 0

    if (this.playing && this.player) {
      if (nowMs - this._lastYtPollMs > 180) {
        try {
          const polled = this.player.getCurrentTime()
          if (typeof polled === 'number' && !Number.isNaN(polled)) {
            playTimeSec = polled
            this._lastYtTime = polled
            this._lastYtPollMs = nowMs
          } else {
            playTimeSec = this._lastYtTime + (nowMs - this._lastYtPollMs) / 1000
          }
        } catch {
          playTimeSec = this._lastYtTime + (nowMs - this._lastYtPollMs) / 1000
        }
      } else {
        playTimeSec = this._lastYtTime + (nowMs - this._lastYtPollMs) / 1000
      }
    } else if (this.hasInteracted) {
      // Gentle BPM fallback pulse while YouTube buffers or when embedded offline
      playTimeSec = (nowMs - this._localFallbackStartMs) / 1000
    } else {
      return 0
    }

    const beatPos = (playTimeSec * track.bpm) / 60
    const beatFrac = beatPos - Math.floor(beatPos)

    const kickPulse = Math.exp(-beatFrac * 4.2) * (0.65 + 0.35 * Math.sin(beatFrac * Math.PI))
    const halfBeat = Math.exp(-((beatFrac + 0.5) % 1) * 6.5) * 0.28
    const phraseSwell = 0.5 + 0.5 * Math.sin((beatPos * Math.PI) / 4)

    const volScale = this.playing
      ? Math.min(1, 0.48 + (this.currentVolume / 35) * 0.52)
      : 0.42
    return Math.min(1, (kickPulse * 0.72 + halfBeat + phraseSwell * 0.22) * volScale)
  }
}
