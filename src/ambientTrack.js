// ============================================================================
// AmbientTrack — Background Ambient + Interactive Vinyl Jukebox (YouTube + BPM)
//   • Entry default (before clicking the vinyl turntable):
//       Moby — A Dark Cloud Is Coming (Quiet Remix)      (70 BPM · Balloonerism)
//   • Clicking the vinyl turntable credenza activates the Jukebox & cycles:
//       [1/3] Mac Miller — Diablo                        (80 BPM · Balloonerism)
//       [2/3] Solti ft. Taf Lathos & Asarkos — Me Lene Zoi (88 BPM · Taf Lathos & Dog)
//       [3/3] Active Member — Άστεγη Μπαλάντα            (78 BPM · Active Member)
//   • Clicking any of the 6 framed wall posters launches its dedicated record:
//       • Portishead      — Mysterons (Roseland NYC)     (84 BPM)
//       • Nick Waterhouse — Thought & Act                (96 BPM)
//       • Fontaines D.C.  — Starburster                  (100 BPM)
//       • Massive Attack  — Live With Me                 (91 BPM)
//       • Kendrick Lamar  — HUMBLE.                      (75 BPM half-time)
//       • J. Cole         — cLOUDs                       (85 BPM)
//   • Plays at the user's HUD volume slider level (18% headphone-friendly default)
//   • Automatically ducks/pauses on interactive studio SFX (Dre vinyl synth,
//     MPC chops, fireplace stoke, Galvanize hover, Nuke sequence)
//   • Drives a phase-locked beat energy envelope from YouTube getCurrentTime()
//     so the glowing sun, cosmic aurora, raining stars & window visual breathe on BPM
// ============================================================================

export const DEFAULT_AMBIENT_TRACK = {
  id: 'moby',
  visualKey: 'balloonerism',
  videoId: 'phvfF0AOlhY',
  bpm: 70,
  title: 'Moby — A Dark Cloud Is Coming (Quiet Remix)',
  shortLabel: 'MOBY',
  vibe: '70 BPM · Ambient',
  isJukebox: false,
}

export const JUKEBOX_TRACKS = [
  {
    id: 'macmiller',
    visualKey: 'balloonerism',
    videoId: 'KlQESTshOPw',
    bpm: 80,
    title: 'Mac Miller — Diablo',
    shortLabel: 'MAC MILLER',
    vibe: '80 BPM · Diablo',
    isJukebox: true,
  },
  {
    id: 'taflathos',
    visualKey: 'taflathos',
    videoId: 'lFofA1cu1xE',
    bpm: 88,
    title: 'Solti ft. Taf Lathos & Asarkos — Me Lene Zoi',
    shortLabel: 'TAF LATHOS',
    vibe: '88 BPM · Me Lene Zoi',
    isJukebox: true,
  },
  {
    id: 'activemember',
    visualKey: 'activemember',
    videoId: '9kFVCa1OQhk',
    bpm: 78,
    title: 'Active Member — Άστεγη Μπαλάντα',
    shortLabel: 'ACTIVE MEMBER',
    vibe: '78 BPM · Άστεγη Μπαλάντα',
    isJukebox: true,
  },
]

export const RADIOHEAD_TRACKS = [
  {
    id: 'radiohead',
    posterId: null,
    visualKey: 'radiohead',
    videoId: 'TR2HPSjcJ7I',
    bpm: 83,
    title: 'Radiohead — Jigsaw Falling Into Place',
    shortLabel: 'JIGSAW',
    vibe: '83 BPM · Jigsaw Falling Into Place',
    isJukebox: false,
    isPoster: true,
    isRadiohead: true,
  },
  {
    id: 'exitmusic',
    posterId: null,
    visualKey: 'exitmusic',
    videoId: 'eVUHlIato6o',
    bpm: 60,
    title: 'Radiohead — Exit Music (For a Film)',
    shortLabel: 'EXIT MUSIC',
    vibe: '60 BPM · Exit Music (For a Film)',
    isJukebox: false,
    isPoster: true,
    isRadiohead: true,
  },
]

export const POSTER_TRACKS = {
  'poster-nickwaterhouse': {
    id: 'nickwaterhouse',
    posterId: 'poster-nickwaterhouse',
    visualKey: 'nickwaterhouse',
    videoId: '5uUZyRTKP6Y',
    bpm: 96,
    title: 'Nick Waterhouse — Thought & Act',
    shortLabel: 'NICK WATERHOUSE',
    vibe: '96 BPM · Thought & Act',
    isJukebox: false,
    isPoster: true,
  },
  'poster-portishead': {
    id: 'portishead',
    posterId: 'poster-portishead',
    visualKey: 'portishead',
    videoId: 'l77slEARpLQ',
    bpm: 81,
    title: 'Portishead — Mysterons (Dummy)',
    shortLabel: 'PORTISHEAD',
    vibe: '81 BPM · Mysterons',
    isJukebox: false,
    isPoster: true,
  },
  'poster-fontainesdc': {
    id: 'fontainesdc',
    posterId: 'poster-fontainesdc',
    visualKey: 'fontainesdc',
    videoId: 'KHocVRUlvkk',
    bpm: 100,
    title: 'Fontaines D.C. — Starburster',
    shortLabel: 'FONTAINES D.C.',
    vibe: '100 BPM · Starburster',
    isJukebox: false,
    isPoster: true,
  },
  'poster-massiveattack': {
    id: 'massiveattack',
    posterId: 'poster-massiveattack',
    visualKey: 'massiveattack',
    videoId: 'AIIovpUQiro',
    bpm: 91,
    title: 'Massive Attack — Live With Me',
    shortLabel: 'MASSIVE ATTACK',
    vibe: '91 BPM · Live With Me',
    isJukebox: false,
    isPoster: true,
  },
  'poster-kendrick': {
    id: 'kendrick',
    posterId: 'poster-kendrick',
    visualKey: 'kendrick',
    videoId: 'tvTRZJ-4EyI',
    bpm: 75,
    title: 'Kendrick Lamar — HUMBLE.',
    shortLabel: 'KENDRICK LAMAR',
    vibe: '75 BPM · HUMBLE.',
    isJukebox: false,
    isPoster: true,
  },
  'poster-jcole': {
    id: 'jcole',
    posterId: 'poster-jcole',
    visualKey: 'jcole',
    videoId: 'UulIrOUBOPY',
    bpm: 85,
    title: 'J. Cole — cLOUDs',
    shortLabel: 'J. COLE',
    vibe: '85 BPM · cLOUDs',
    isJukebox: false,
    isPoster: true,
  },
  radiohead: {
    id: 'radiohead',
    posterId: null,
    visualKey: 'radiohead',
    videoId: 'TR2HPSjcJ7I',
    bpm: 83,
    title: 'Radiohead — Jigsaw Falling Into Place',
    shortLabel: 'IN RAINBOWS',
    vibe: '83 BPM · Jigsaw Falling Into Place',
    isJukebox: false,
    isPoster: true,
  },
  okcomputer: {
    id: 'exitmusic',
    posterId: null,
    visualKey: 'exitmusic',
    videoId: 'eVUHlIato6o',
    bpm: 60,
    title: 'Radiohead — Exit Music (For a Film)',
    shortLabel: 'OK COMPUTER',
    vibe: '60 BPM · Exit Music (For a Film)',
    isJukebox: false,
    isPoster: true,
  },
}

// Kendrick Lamar — DAMN. Floor Vinyl 3-Part Full-Song Trilogy (BLOOD. -> LUST. -> FEAR.)
export const DAMN_MEDLEY_PARTS = [
  {
    id: 'damn',
    partIndex: 0,
    posterId: null,
    visualKey: 'damn',
    videoId: 'hcnNvy_svTE',
    startSeconds: 0,
    fullDurationSec: 118,
    bpm: 78.5,
    title: 'Kendrick Lamar — BLOOD. (DAMN. I/III)',
    shortLabel: 'DAMN. [I/III · BLOOD.]',
    vibe: '78 BPM · BLOOD.',
    isJukebox: false,
    isPoster: true,
  },
  {
    id: 'damn',
    partIndex: 1,
    posterId: null,
    visualKey: 'damn',
    videoId: 'qUx8EwR0Otg',
    startSeconds: 0,
    fullDurationSec: 308,
    bpm: 94,
    title: 'Kendrick Lamar — LUST. (DAMN. II/III)',
    shortLabel: 'DAMN. [II/III · LUST.]',
    vibe: '94 BPM · LUST.',
    isJukebox: false,
    isPoster: true,
  },
  {
    id: 'damn',
    partIndex: 2,
    posterId: null,
    visualKey: 'damn',
    videoId: 'jdbQYDkNjfk',
    startSeconds: 0,
    fullDurationSec: 460,
    bpm: 75,
    title: 'Kendrick Lamar — FEAR. (DAMN. III/III)',
    shortLabel: 'DAMN. [III/III · FEAR.]',
    vibe: '75 BPM · FEAR.',
    isJukebox: false,
    isPoster: true,
  },
]

const DEFAULT_VOLUME = 18

export class AmbientTrack {
  constructor({ initialVolume = DEFAULT_VOLUME, onStateChange, onDamnPartChange } = {}) {
    this.onStateChange = onStateChange
    this.onDamnPartChange = onDamnPartChange
    // -1 = initial entry ambient (Moby); 0..N-1 = vinyl jukebox tracks
    this.trackIndex = -1
    this.radioheadIndex = -1
    this.damnPartIndex = 0
    this._damnSeqTimer = null
    this.customTrack = null
    this.tempTrack = null
    this._preTempCustomTrack = null
    this._preTempUserMuted = false
    this._loadedVideoId = null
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
    if (this.tempTrack) return this.tempTrack
    if (this.customTrack) return this.customTrack
    if (this.trackIndex < 0) return DEFAULT_AMBIENT_TRACK
    return JUKEBOX_TRACKS[this.trackIndex] || JUKEBOX_TRACKS[0]
  }

  isJukeboxActive() {
    return this.trackIndex >= 0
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
    let host = document.getElementById('yt-ambient-host')
    if (!host) return
    // If Vite HMR or a prior mount left a stale <iframe> in #yt-ambient-host, replace it cleanly with a fresh div!
    if (host.tagName === 'IFRAME' && host.parentElement) {
      const fresh = document.createElement('div')
      fresh.id = 'yt-ambient-host'
      host.parentElement.replaceChild(fresh, host)
      host = fresh
    }

    const initialTrack = this.getCurrentTrack()
    this._loadedVideoId = initialTrack.videoId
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
          const desired = this.getCurrentTrack()
          if (desired.videoId !== this._loadedVideoId && !this.userMuted && !this.ducked && this.targetVolume > 0) {
            this._loadedVideoId = desired.videoId
            try {
              this.player.unMute()
              this.player.setVolume(this.targetVolume)
              this.player.loadVideoById({ videoId: desired.videoId, startSeconds: 0 })
            } catch {}
          } else if (!this.userMuted && !this.ducked && this.targetVolume > 0) {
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
            // If playing the DAMN. 3-song vinyl trilogy, automatically advance to the next full song!
            const cur = this.getCurrentTrack()
            if (cur?.id === 'damn' && !this.tempTrack) {
              this.nextDamnPart()
              return
            }
            // Seamless infinite loop on all other jukebox / poster records
            try {
              this.player.seekTo(0, true)
              if (!this.userMuted && !this.ducked) this.player.playVideo()
            } catch {}
          } else if (e.data === YTState.CUED) {
            this.playing = false
            if (this.hasInteracted && !this.userMuted && !this.ducked && this.targetVolume > 0) {
              try {
                this.player.unMute()
                this.player.setVolume(this.targetVolume)
                this.player.playVideo()
              } catch {}
            }
            this._notify()
          } else if (e.data === YTState.PAUSED) {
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

  // First click enters the vinyl jukebox at [0] (Mac Miller — Diablo);
  // subsequent clicks cycle [0] -> [1] -> [2] -> [0] and restart from 0:00!
  nextTrack() {
    if (this.trackIndex < 0) return this.selectTrack(0)
    return this.selectTrack((this.trackIndex + 1) % JUKEBOX_TRACKS.length)
  }

  _clearDamnTimer() {
    if (this._damnSeqTimer) {
      clearTimeout(this._damnSeqTimer)
      this._damnSeqTimer = null
    }
  }

  _scheduleNextDamnPart(part) {
    this._clearDamnTimer()
    const durMs = Math.max(12, part?.durationSec || 30) * 1000
    this._damnSeqTimer = setTimeout(() => {
      this._damnSeqTimer = null
      const cur = this.getCurrentTrack()
      if (cur?.id !== 'damn' || this.tempTrack) return
      const nextIdx = (this.damnPartIndex + 1) % DAMN_MEDLEY_PARTS.length
      this.startDamnMedley(nextIdx)
    }, durMs)
  }

  startDamnMedley(partIndex = 0) {
    this._clearDamnTimer()
    const idx = ((partIndex % DAMN_MEDLEY_PARTS.length) + DAMN_MEDLEY_PARTS.length) % DAMN_MEDLEY_PARTS.length
    this.damnPartIndex = idx
    const part = DAMN_MEDLEY_PARTS[idx]
    this.tempTrack = null
    this.customTrack = part
    this._startTrack(part)
    if (typeof this.onDamnPartChange === 'function') this.onDamnPartChange(part)
    return part
  }

  nextDamnPart() {
    return this.startDamnMedley((this.damnPartIndex + 1) % DAMN_MEDLEY_PARTS.length)
  }

  getDamnPartIndex() {
    return this.damnPartIndex
  }

  selectTrack(index) {
    this._clearDamnTimer()
    this.tempTrack = null
    this.customTrack = null
    this.trackIndex = ((index % JUKEBOX_TRACKS.length) + JUKEBOX_TRACKS.length) % JUKEBOX_TRACKS.length
    const track = this.getCurrentTrack()
    return this._startTrack(track)
  }

  // Play & restart a dedicated framed wall-poster track from 0:00!
  playPosterTrack(posterId) {
    this._clearDamnTimer()
    const track = POSTER_TRACKS[posterId]
    if (!track) return null
    this.tempTrack = null
    this.customTrack = track
    return this._startTrack(track)
  }

  // Cycle the open Radiohead floor vinyl: Click 1 = Jigsaw Falling Into Place, Click 2 = Exit Music (For a Film)!
  nextRadioheadTrack() {
    this.radioheadIndex = (this.radioheadIndex + 1) % RADIOHEAD_TRACKS.length
    const track = RADIOHEAD_TRACKS[this.radioheadIndex]
    this.tempTrack = null
    this.customTrack = track
    return this._startTrack(track)
  }

  getRadioheadIndex() {
    return this.radioheadIndex
  }

  getRadioheadCount() {
    return RADIOHEAD_TRACKS.length
  }

  // Smooth real-time playback timestamp (seconds) strictly locked to YouTube player for exact lyric & 2:50 liftoff sync
  getPlaybackTimeSec() {
    const nowMs = performance.now()
    if (this.playing && this.player) {
      if (nowMs - this._lastYtPollMs > 90) {
        try {
          const polled = this.player.getCurrentTime()
          if (typeof polled === 'number' && !Number.isNaN(polled)) {
            this._lastYtTime = polled
            this._lastYtPollMs = nowMs
            return polled
          }
        } catch {}
      }
      return this._lastYtTime + (nowMs - this._lastYtPollMs) / 1000
    }
    // While YouTube player is ready & buffering a newly loaded video (or paused), hold cleanly at last real YT time
    // instead of rushing ahead of the audio! Only fall back to local timer if YouTube iframe API never became ready (offline).
    if (this.ready && this.player) {
      return Math.max(0, this._lastYtTime)
    }
    return Math.max(0, (nowMs - this._localFallbackStartMs) / 1000)
  }

  // Play a temporary Easter-egg track (e.g. Rick Roll) and remember prior studio audio state
  playTemporaryTrack(track) {
    if (!track) return null
    if (!this.tempTrack) {
      this._preTempCustomTrack = this.customTrack
      this._preTempUserMuted = this.userMuted
    }
    this.tempTrack = track
    return this._startTrack(track)
  }

  restoreFromTemporaryTrack() {
    if (!this.tempTrack) return
    this.tempTrack = null
    this.customTrack = this._preTempCustomTrack
    this.userMuted = this._preTempUserMuted
    this.playing = false
    this._lastYtTime = 0
    this._lastYtPollMs = performance.now()
    this._localFallbackStartMs = performance.now()
    const prev = this.getCurrentTrack()

    if (this.ready && this.player) {
      this._loadedVideoId = prev.videoId
      try {
        if (this.userMuted || this.targetVolume <= 0) {
          this.player.cueVideoById({ videoId: prev.videoId, startSeconds: 0 })
          this.player.pauseVideo()
        } else {
          this.player.unMute()
          this.player.setVolume(this.targetVolume)
          this.currentVolume = this.targetVolume
          this.player.loadVideoById({ videoId: prev.videoId, startSeconds: 0 })
        }
      } catch {}
    }
    this._notify()
  }

  _startTrack(track) {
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
    this.playing = false
    this._lastYtTime = 0
    this._lastYtPollMs = performance.now()
    this._localFallbackStartMs = performance.now()

    if (!this.player && window.YT && window.YT.Player) {
      this._initPlayer()
    }

    if (this.ready && this.player && this.targetVolume > 0) {
      this._loadedVideoId = track.videoId
      try {
        this.player.unMute()
        this.player.setVolume(this.targetVolume)
        this.currentVolume = this.targetVolume
        this.player.loadVideoById({ videoId: track.videoId, startSeconds: track.startSeconds || 0 })
        this.player.playVideo()
      } catch {}
    } else if (!this.ready && !document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      this._loadYouTubeApi()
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
