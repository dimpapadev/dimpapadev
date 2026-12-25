import './style.css'
import { PixelWorld } from './scene.js'
import { ForegroundStage } from './stage3d.js'
import { RetroAudio } from './audio.js'
import { AmbientTrack, POSTER_TRACKS } from './ambientTrack.js'
import { ExitMusicScene } from './exitMusicScene.js'
import { MysteronsScene } from './mysteronsScene.js'
import { MassiveAttackScene } from './massiveAttackScene.js'
import { JigsawScene } from './jigsawScene.js'
import { DiabloScene } from './diabloScene.js'
import { TafLathosScene } from './tafLathosScene.js'
import { ActiveMemberScene } from './activeMemberScene.js'
import {
  RADAR_ATTRIBUTES,
  LIFECYCLE_STAGES,
  SKILL_DOSSIERS,
  CLOUD_CODE_SNIPPETS,
  AZURE_TOPOLOGY,
  REMEDIATION_SCENARIOS,
  SPEECH_LINES,
} from './data.js'

// ---------------- Session Telemetry / Gamification ----------------
const stats = {
  bonusXp: 0,
  scrollXp: 0,
  inspectedSkills: new Set(),
  studioJams: 0,
  dogPets: 0,
}

const DEFAULT_MASTER_VOL = 18
let initialVol = DEFAULT_MASTER_VOL
try {
  const rawSaved = localStorage.getItem('dimpapadev_vol')
  if (rawSaved !== null && rawSaved !== '') {
    const saved = Number(rawSaved)
    if (!Number.isNaN(saved) && saved >= 0 && saved <= 100) initialVol = Math.round(saved)
  }
} catch {}

const audio = new RetroAudio()
audio.setMasterVolume(initialVol / 100)

const toggleAmbientBtn = document.getElementById('toggle-ambient')
const volumeSlider = document.getElementById('hud-volume')
const volumePctEl = document.getElementById('hud-vol-pct')

const ambient = new AmbientTrack({
  initialVolume: initialVol,
  onDamnPartChange: (part) => {
    if (typeof world !== 'undefined' && world) {
      world.setActiveWallArt(null)
      world.setJukeboxVisual('damn', 'damn')
    }
    if (typeof triggerDamnSpeechBubble === 'function') triggerDamnSpeechBubble()
    if (part && typeof showToast === 'function') {
      showToast(`♪ DAMN. TRILOGY — ${part.title}`)
    }
  },
  onStateChange: ({ playing, muted, track }) => {
    if (track && typeof PROP_TOOLTIPS !== 'undefined') {
      PROP_TOOLTIPS.vinyl = track.isJukebox
        ? `♪ Jukebox: ${track.shortLabel} (${track.vibe}) — Click for next record`
        : '♪ Click vinyl jukebox to spin records (Mac Miller · Taf Lathos · Active Member)'
    }
    if (typeof stage3d !== 'undefined' && stage3d) {
      stage3d.setAudioPlaying(playing || audio.enabled)
    }
    if (!toggleAmbientBtn) return
    const active = !muted && ambient.targetVolume > 0
    toggleAmbientBtn.classList.toggle('active', active)
    toggleAmbientBtn.setAttribute('aria-pressed', String(active))
    toggleAmbientBtn.title = muted
      ? 'Background Audio Muted — Click to resume'
      : playing && track
        ? `Now Playing (${ambient.targetVolume}%): ${track.title}`
        : track
          ? `Ambient Ready (${ambient.targetVolume}%) — ${track.title}`
          : 'Background Ambient Audio'
  },
})

function applyMasterVolume(val, persist = true) {
  const v = Math.max(0, Math.min(100, Math.round(val)))
  if (volumeSlider) {
    volumeSlider.value = String(v)
    volumeSlider.style.setProperty('--vol-fill', `${v}%`)
  }
  if (volumePctEl) volumePctEl.textContent = `${v}%`
  ambient.setMasterVolume(v)
  audio.setMasterVolume(v / 100)
  if (persist) {
    try {
      localStorage.setItem('dimpapadev_vol', String(v))
    } catch {}
  }
}
applyMasterVolume(initialVol, false)

if (volumeSlider) {
  volumeSlider.addEventListener('input', (e) => {
    applyMasterVolume(Number(e.target.value), true)
  })
}

if (toggleAmbientBtn) {
  toggleAmbientBtn.addEventListener('click', () => {
    const tr = ambient.getCurrentTrack()
    if (ambient.targetVolume === 0) {
      applyMasterVolume(DEFAULT_MASTER_VOL, true)
      if (ambient.userMuted) ambient.toggleUserMute()
      audio.playClick()
      showToast(`♪ Jukebox ON (${DEFAULT_MASTER_VOL}%) — ${tr.shortLabel}`)
      return
    }
    const on = ambient.toggleUserMute()
    audio.playClick()
    showToast(on ? `♪ Jukebox ON (${ambient.targetVolume}%) — ${tr.shortLabel}` : '♪ Jukebox Ambient Muted')
  })
}

const fxLayer = document.getElementById('fx-layer')
const toastContainer = document.getElementById('toast-container')
const scoreEl = document.getElementById('hud-score')
const hudLevelEl = document.getElementById('hud-level')
const recapXpEl = document.getElementById('recap-xp')
const recapSkillsEl = document.getElementById('recap-skills')
const recapJamsEl = document.getElementById('recap-jams')
const recapPetsEl = document.getElementById('recap-pets')

function updateScoreDisplay() {
  const total = stats.scrollXp + stats.bonusXp
  const formatted = String(Math.min(999999, total)).padStart(6, '0')
  if (scoreEl) scoreEl.textContent = `XP ${formatted}`
  if (recapXpEl) recapXpEl.textContent = formatted
  if (recapSkillsEl) recapSkillsEl.textContent = String(stats.inspectedSkills.size)
  if (recapJamsEl) recapJamsEl.textContent = String(stats.studioJams)
  if (recapPetsEl) recapPetsEl.textContent = String(stats.dogPets)
}

function addBonusXp(amount, screenX = null, screenY = null, label = null) {
  stats.bonusXp += amount
  updateScoreDisplay()
  if (screenX !== null && screenY !== null) {
    spawnFloatPop(screenX, screenY, label || `+${amount} XP`)
  }
}

function spawnFloatPop(x, y, text, extraClass = '') {
  if (!fxLayer) return
  const el = document.createElement('div')
  el.className = `float-pop ${extraClass}`.trim()
  el.textContent = text
  el.style.left = `${x}px`
  el.style.top = `${y}px`
  fxLayer.appendChild(el)
  setTimeout(() => el.remove(), 1200)
}

function showToast(message) {
  if (!toastContainer) return
  const el = document.createElement('div')
  el.className = 'toast'
  el.textContent = message
  toastContainer.appendChild(el)
  setTimeout(() => {
    el.style.opacity = '0'
    el.style.transform = 'translateY(8px)'
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease'
    setTimeout(() => el.remove(), 260)
  }, 2600)
}

// ---------------- Speech Bubbles & 3D Prop Tooltips ----------------
const speechBubble = document.getElementById('avatar-speech')
const dogSpeechBubble = document.getElementById('dog-speech')
const catSpeechBubble = document.getElementById('cat-speech')
const catZzzFloat = document.getElementById('cat-zzz-float')
const stageTooltip = document.getElementById('stage-tooltip')

let propSpeechLockUntil = 0
let lastHoverCount = 0
let avatarQuoteIdx = 0

const PROP_TOOLTIPS = {
  dev: '☕ Click Dimitrios for dev wisdom',
  vinyl: '♪ Click vinyl jukebox to spin records (Mac Miller · Taf Lathos · Active Member)',
  mpc: '▤ Click MPC beat machine to tap a drum chop',
  hearth: '✦ Click fireplace to stoke the embers',
  dog: '♥ Click Yorkie for actions (Pet · Jump · Turn · Treat)',
  cat: '◉ Click cat for actions (Wake · Scratches · Hop · Nap)',
  'poster-nickwaterhouse': '♪ Nick Waterhouse — Thought & Act · Click poster to play',
  'poster-portishead': '♪ Portishead — Mysterons (Roseland NYC) · Click poster to play',
  'poster-massiveattack': '♪ Massive Attack — Live With Me · Click poster to play',
  'poster-kendrick': '♪ Kendrick Lamar — HUMBLE. · Click poster to play',
  'poster-jcole': '♪ J. Cole — cLOUDs · Click poster to play',
  'poster-fontainesdc': '♪ Fontaines D.C. — Starburster · Click poster to play',
  radiohead: '♪ Radiohead — Jigsaw Falling Into Place (In Rainbows LP) · Click vinyl to play',
  okcomputer: '♪ Radiohead — Exit Music (For a Film) (OK Computer LP) · Click vinyl to play',
  damn: '♪ Kendrick Lamar — DAMN. Trilogy (BLOOD. · LUST. · FEAR.) · Click vinyl to play / next part',
}

// ---------------- Background Atmospheric WebGL World ----------------
const bgCanvas = document.getElementById('bg')
const world = new PixelWorld(bgCanvas, {
  onLayout: () => {
    requestAnimationFrame(() => {
      if (typeof syncStaticStageLayout === 'function') syncStaticStageLayout()
    })
  },
})

// ---------------- Foreground High-DPI Photorealistic Cinemagraph Stage ----------------
const stageCanvas = document.getElementById('stage3d')
const dogDock = document.getElementById('dog-action-dock')
const catDock = document.getElementById('cat-action-dock')

let activePetDock = null // 'dog' | 'cat' | null

function closePetDocks() {
  if (!activePetDock) return
  activePetDock = null
  dogDock?.classList.remove('visible')
  catDock?.classList.remove('visible')
  stage3d.setDogMenuOpen(false)
  stage3d.setCatMenuOpen(false)
}

function togglePetDock(which) {
  if (activePetDock === which) {
    closePetDocks()
    return
  }
  closePetDocks()
  activePetDock = which
  stageTooltip?.classList.remove('visible')
  if (which === 'dog') {
    stage3d.setDogMenuOpen(true)
    dogDock?.classList.add('visible')
  } else if (which === 'cat') {
    stage3d.setCatMenuOpen(true)
    catDock?.classList.add('visible')
  }
}

const DOG_ACTION_QUOTES = {
  pet: 'BEST DAY EVER! HIRE HIM SO WE BUY MORE TENNIS BALLS!',
  jump: 'PARKOUR! ZERO LATENCY ON THAT LEAP!',
  turn: 'SPINNING UP A NEW DIRECTION — 100% ZOOMIE UPTIME!',
  treat: 'CRUNCHY! WORTH EVERY MISSED WALK FOR SPRING BOOT!',
}

const CAT_ACTION_QUOTES = {
  wake: 'EXCUSE ME. I WAS ARCHITECTING A 14-HOUR NAP.',
  stretch: 'ACCEPTABLE CHIN SCRATCHES. YOU MAY CONTINUE.',
  hop: 'STILL MORE GRACEFUL THAN A COLD START.',
  sleep: 'INITIATING SLEEP MODE... DO NOT PING ME.',
}

function runDogAction(action, e) {
  const pos = stage3d.getDogHeadScreen()
  const cx = e?.clientX || pos.x
  const cy = e?.clientY || pos.y
  closePetDocks()
  stage3d.triggerDogAction(action)

  propSpeechLockUntil = performance.now() + 2600
  dogSpeechBubble.textContent = DOG_ACTION_QUOTES[action] || DOG_ACTION_QUOTES.pet
  dogSpeechBubble.classList.add('visible')
  setTimeout(() => dogSpeechBubble.classList.remove('visible'), 2500)

  if (action === 'pet') {
    audio.playPet()
    stats.dogPets++
    spawnFloatPop(cx - 12, cy - 16, '♥', 'heart')
    spawnFloatPop(cx + 14, cy - 32, '♥', 'heart')
    addBonusXp(100, cx, cy - 46, '+100 GOOD BOY')
  } else if (action === 'jump') {
    audio.playPowerUp()
    addBonusXp(100, cx, cy - 34, '+100 LEAP!')
  } else if (action === 'turn') {
    audio.playClick()
    addBonusXp(60, cx, cy - 28, '+60 SPIN')
  } else if (action === 'treat') {
    audio.playPowerUp()
    stats.dogPets++
    spawnFloatPop(cx, cy - 22, '★ TREAT!', '')
    addBonusXp(150, cx, cy - 44, '+150 YUM')
  }
}

function runCatAction(action, e) {
  const pos = stage3d.getCatHeadScreen()
  const cx = e?.clientX || pos.x
  const cy = e?.clientY || pos.y
  closePetDocks()
  stage3d.triggerCatAction(action)

  propSpeechLockUntil = performance.now() + 2600
  catSpeechBubble.textContent = CAT_ACTION_QUOTES[action] || CAT_ACTION_QUOTES.wake
  catSpeechBubble.classList.add('visible')
  setTimeout(() => {
    if (!redBtnHoverActive) catSpeechBubble.classList.remove('visible')
  }, 2500)

  if (action === 'wake') {
    audio.playClick()
    addBonusXp(80, cx, cy - 24, 'AWAKE +80')
  } else if (action === 'stretch') {
    audio.playPurr()
    spawnFloatPop(cx - 10, cy - 16, '♥', 'heart')
    addBonusXp(90, cx, cy - 34, 'PURR +90')
  } else if (action === 'hop') {
    audio.playPowerUp()
    addBonusXp(90, cx, cy - 34, '+90 HOP!')
  } else if (action === 'sleep') {
    audio.playPurr()
    spawnFloatPop(cx, cy - 24, 'Zz...')
  }
}

let damnSpeechTimer = null
function triggerDamnSpeechBubble() {
  if (!speechBubble || redBtnHoverActive || nukeSequence?.active) return
  if (damnSpeechTimer) clearTimeout(damnSpeechTimer)
  propSpeechLockUntil = performance.now() + 2800
  speechBubble.textContent = 'DAMN.'
  speechBubble.classList.add('damn-callout', 'visible')
  const head = stage3d.getDevHeadScreen()
  speechBubble.style.left = `${clampX(head.x)}px`
  speechBubble.style.top = `${head.y - 10}px`
  damnSpeechTimer = setTimeout(() => {
    damnSpeechTimer = null
    if (!redBtnHoverActive) {
      speechBubble.classList.remove('visible', 'damn-callout')
    }
  }, 2600)
}

function handlePropClick(propId, e) {
  const cx = e?.clientX || window.innerWidth * 0.5
  const cy = e?.clientY || window.innerHeight * 0.8
  if (propId === 'dev') {
    closePetDocks()
    audio.playClick()
    stage3d.triggerDevWave()
    propSpeechLockUntil = performance.now() + 2800
    speechBubble.classList.remove('damn-callout')
    speechBubble.textContent = SPEECH_LINES.avatarClick[avatarQuoteIdx % SPEECH_LINES.avatarClick.length]
    avatarQuoteIdx++
    speechBubble.classList.add('visible')
    addBonusXp(75, cx, cy - 30, '+75 WISDOM')
    setTimeout(() => {
      if (!redBtnHoverActive) speechBubble.classList.remove('visible')
    }, 2700)
  } else if (propId === 'vinyl') {
    closePetDocks()
    // Stop synth Dre beat if active so the vinyl jukebox YouTube record plays cleanly
    if (audio.enabled) {
      audio.stop()
      document.body.classList.remove('audio-on')
      toggleAudioBtn?.classList.remove('active')
      toggleAudioBtn?.setAttribute('aria-pressed', 'false')
    }
    if (ambient.targetVolume === 0) applyMasterVolume(DEFAULT_MASTER_VOL, true)
    const next = ambient.nextTrack()
    if (next.id === 'macmiller' && typeof diabloScene !== 'undefined') diabloScene.reset()
    world.setActiveWallArt(null)
    world.setJukeboxVisual(next.visualKey, next.id)
    stage3d.setAudioPlaying(true)
    enterSceneModeForSong()
    if (stageTooltip && PROP_TOOLTIPS.vinyl) stageTooltip.textContent = PROP_TOOLTIPS.vinyl
    audio.playClick()
    stats.studioJams++
    addBonusXp(65, cx, cy - 28, `♪ ${next.shortLabel}`)
    showToast(`♪ JUKEBOX [${ambient.getTrackIndex() + 1}/${ambient.getTrackCount()}] — ${next.title}`)
  } else if (POSTER_TRACKS[propId]) {
    closePetDocks()
    if (audio.enabled) {
      audio.toggle()
      document.body.classList.remove('audio-on')
      toggleAudioBtn?.classList.remove('active')
      toggleAudioBtn?.setAttribute('aria-pressed', 'false')
    }
    if (ambient.targetVolume === 0) applyMasterVolume(DEFAULT_MASTER_VOL, true)
    const track = ambient.playPosterTrack(propId)
    if (track) {
      if (track.id === 'radiohead' && typeof jigsawScene !== 'undefined') jigsawScene.reset()
      if (track.id === 'kendrick') world.resetKendrick()
      if (track.id === 'jcole') world.resetJCole()
      world.setActiveWallArt(track.posterId || null)
      world.setJukeboxVisual(track.visualKey, track.id)
      stage3d.setAudioPlaying(true)
      enterSceneModeForSong()
      audio.playClick()
      stats.studioJams++
      addBonusXp(75, cx, cy - 28, `♪ ${track.shortLabel}`)
      showToast(`${track.posterId ? '♪ WALL RECORD' : '♪ FLOOR VINYL'} — ${track.title}`)
    }
  } else if (propId === 'damn') {
    closePetDocks()
    if (audio.enabled) {
      audio.stop()
      document.body.classList.remove('audio-on')
      toggleAudioBtn?.classList.remove('active')
      toggleAudioBtn?.setAttribute('aria-pressed', 'false')
    }
    if (ambient.targetVolume === 0) applyMasterVolume(DEFAULT_MASTER_VOL, true)
    const cur = ambient.getCurrentTrack()
    const urlPartParam = new URLSearchParams(window.location.search).get('damnPart')
    const initialPart = urlPartParam !== null && urlPartParam !== '' && !Number.isNaN(Number(urlPartParam)) ? Number(urlPartParam) : 0
    const part = cur?.id === 'damn' ? ambient.nextDamnPart() : ambient.startDamnMedley(initialPart)
    world.resetDamn(part.partIndex)
    world.setActiveWallArt(null)
    world.setJukeboxVisual('damn', 'damn')
    stage3d.setAudioPlaying(true)
    enterSceneModeForSong()
    audio.playClick()
    stats.studioJams++
    addBonusXp(75, cx, cy - 28, `♪ ${part.shortLabel}`)
  } else if (propId === 'mpc') {
    closePetDocks()
    ambient.duckBriefly(950)
    stage3d.triggerMpcTap()
    audio.playMpcFill()
    stats.studioJams++
    addBonusXp(85, cx, cy - 28, '♪ MPC CHOP +85')
  } else if (propId === 'hearth') {
    closePetDocks()
    ambient.duckBriefly(900)
    stage3d.triggerFireStoke()
    world.stokeFireplace(1.0)
    audio.playFireStoke()
    stats.studioJams++
    addBonusXp(75, cx, cy - 30, '✦ STOKED +75')
  } else if (propId === 'dog') {
    audio.playClick()
    togglePetDock('dog')
  } else if (propId === 'cat') {
    audio.playClick()
    togglePetDock('cat')
  }
}

const stage3d = new ForegroundStage(stageCanvas, {
  onHoverChange: (propId) => {
    if (!stageTooltip || activePetDock) return
    if (propId && PROP_TOOLTIPS[propId]) {
      stageTooltip.textContent = PROP_TOOLTIPS[propId]
      stageTooltip.classList.add('visible')
    } else {
      stageTooltip.classList.remove('visible')
    }
  },
  onLayout: () => {
    requestAnimationFrame(() => {
      if (typeof syncStaticStageLayout === 'function') syncStaticStageLayout()
    })
  },
})

// Wire Pet Action Dock buttons
document.querySelectorAll('[data-dog-action]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    runDogAction(btn.dataset.dogAction, e)
  })
})
document.querySelectorAll('[data-cat-action]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    runCatAction(btn.dataset.catAction, e)
  })
})

// Dismiss open pet docks cleanly on outside click or scroll
window.addEventListener('click', (e) => {
  if (!activePetDock) return
  if (e.target.closest('.pet-dock, .stage-hotspot')) return
  closePetDocks()
})
window.addEventListener('scroll', () => {
  if (activePetDock) closePetDocks()
}, { passive: true })

// Accessible DOM hotspots synced directly over each studio subject
const stageHotspots = Array.from(document.querySelectorAll('.stage-hotspot'))
function positionStageTooltip(x, y) {
  if (!stageTooltip) return
  const halfW = Math.min(260, Math.ceil((stageTooltip.offsetWidth || 220) / 2))
  const clampedX = Math.max(halfW + 14, Math.min(window.innerWidth - halfW - 14, x))
  const clampedY = Math.max(46, Math.min(window.innerHeight - 16, y))
  stageTooltip.style.left = `${clampedX}px`
  stageTooltip.style.top = `${clampedY}px`
}

stageHotspots.forEach((btn) => {
  const id = btn.dataset.prop
  const isWallPoster = id.startsWith('poster-')
  btn.addEventListener('mouseenter', (e) => {
    if (isWallPoster) {
      world.setHoveredWallArt(id)
    } else {
      stage3d.hoveredProp = id
    }
    if (!activePetDock && stageTooltip && PROP_TOOLTIPS[id]) {
      stageTooltip.textContent = PROP_TOOLTIPS[id]
      stageTooltip.classList.add('visible')
      if (e.clientX || e.clientY) positionStageTooltip(e.clientX, e.clientY)
    }
  })
  btn.addEventListener('mouseleave', () => {
    if (isWallPoster) {
      if (world.hoveredWallArt === id) world.setHoveredWallArt(null)
    } else if (stage3d.hoveredProp === id) {
      stage3d.hoveredProp = null
    }
    stageTooltip?.classList.remove('visible')
  })
  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    handlePropClick(id, e)
  })
})

// Glossy Red Emergency Button on the programmer's walnut desk ("DO NOT PRESS")
const deskRedBtn = document.getElementById('desk-red-button')
const GALVANIZE_CHANT =
  'My finger is on the button\n' +
  'My finger is on the button\n' +
  'My finger is on the button\n' +
  'Push the button\n' +
  'The time has come to galvanize'

let redBtnHoverActive = false

function clearRedButtonHover(restoreMusic = true) {
  if (!redBtnHoverActive) return
  redBtnHoverActive = false
  stage3d.setRedButtonHover(false)
  stageTooltip?.classList.remove('visible')
  ;[speechBubble, dogSpeechBubble, catSpeechBubble].forEach((b) => {
    if (!b) return
    b.classList.remove('visible', 'galvanize-chant')
  })
  audio.stopGalvanize(restoreMusic)
  const musicStillOn = restoreMusic && audio.enabled
  document.body.classList.toggle('audio-on', musicStillOn)
  stage3d.setAudioPlaying(musicStillOn)
  stage3d.setGesture(false)
  if (restoreMusic) ambient.setDucked(musicStillOn)
}

// Lazy-loaded Red-Button Easter Egg module (0 KB of Easter egg JS/images fetched until hover/click!)
let nukeSequence = null
let nukeLoadPromise = null

function ensureNukeSequence() {
  if (nukeSequence) return Promise.resolve(nukeSequence)
  if (!nukeLoadPromise) {
    nukeLoadPromise = import('./nukeSequence.js').then(({ NukeSequence }) => {
      nukeSequence = new NukeSequence({
        world,
        stage3d,
        audio,
        onStart: () => {
          clearRedButtonHover(false)
          ambient.setDucked(true)
          closePetDocks()
          stageTooltip?.classList.remove('visible')
          if (audio.enabled) {
            audio.stop()
            document.body.classList.remove('audio-on')
            stage3d.setAudioPlaying(false)
            toggleAudioBtn?.classList.remove('active')
            toggleAudioBtn?.setAttribute('aria-pressed', 'false')
          }
        },
        onRickRoll: () => {
          if (ambient.targetVolume === 0) applyMasterVolume(DEFAULT_MASTER_VOL, true)
          ambient.playTemporaryTrack({
            id: 'rickroll',
            videoId: 'dQw4w9WgXcQ',
            bpm: 113,
            title: 'Rick Astley — Never Gonna Give You Up',
            shortLabel: 'RICKROLL',
            vibe: '113 BPM · Never Gonna Give You Up',
            isJukebox: false,
          })
        },
        onEnd: () => {
          world.resetTimer()
          stage3d.resetTimer()
          syncStaticStageLayout()
          ambient.restoreFromTemporaryTrack()
          ambient.setDucked(false)
        },
      })
      return nukeSequence
    })
  }
  return nukeLoadPromise
}

if (deskRedBtn) {
  deskRedBtn.addEventListener('mouseenter', () => {
    if (nukeSequence?.active) return
    // Silently warm up the lazy Easter egg bundle & textures while Galvanize chants!
    ensureNukeSequence()
    closePetDocks()
    redBtnHoverActive = true
    stage3d.setRedButtonHover(true)
    propSpeechLockUntil = performance.now() + 60000
    if (stageTooltip) {
      stageTooltip.textContent = '♪ GALVANIZE — PUSH THE BUTTON'
      stageTooltip.classList.add('visible')
    }
    ;[speechBubble, dogSpeechBubble, catSpeechBubble].forEach((b) => {
      if (!b) return
      b.textContent = GALVANIZE_CHANT
      b.classList.add('galvanize-chant', 'visible')
    })
    // Spin up Chemical Brothers "Galvanize" directly from the vinyl turntable!
    ambient.setDucked(true)
    audio.startGalvanize()
    document.body.classList.add('audio-on')
    stage3d.setAudioPlaying(true)
    stage3d.setGesture(true)
  })
  deskRedBtn.addEventListener('mouseleave', () => {
    propSpeechLockUntil = 0
    clearRedButtonHover(true)
  })
  deskRedBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    propSpeechLockUntil = 0
    ensureNukeSequence().then((seq) => seq.start())
  })
}

// ---------------- Assets ----------------
const yearEl = document.getElementById('year')
if (yearEl) yearEl.textContent = new Date().getFullYear()

// ---------------- Snappy Boot Screen ----------------
const bootScreen = document.getElementById('boot-screen')
let booted = false
function dismissBoot() {
  if (booted) return
  booted = true
  bootScreen.classList.add('hidden')
  window.removeEventListener('scroll', dismissBoot)
  window.removeEventListener('keydown', dismissBoot)
  window.removeEventListener('click', dismissBoot)
}
setTimeout(dismissBoot, 1550)
window.addEventListener('scroll', dismissBoot, { passive: true })
window.addEventListener('keydown', dismissBoot)
window.addEventListener('click', dismissBoot)

// ---------------- Hero Role Cycler ----------------
const roleEl = document.getElementById('role-cycler')
const ROLES = [
  'SENIOR SOFTWARE ENGINEER // SOFTWARE ARCHITECT',
  'JAVA & C# BACKEND // ANGULAR & REACT FRONTEND',
  'AZURE CLOUD DESIGN // BICEP IaC & DEVOPS',
  'AI AGENTS, n8n & AGENTIC DEV // VERIFIED & SAFE',
  'eGOVERNMENT SYSTEMS // SECURITY-BY-DESIGN',
]
let roleIdx = 0
let roleCharIdx = ROLES[0].length
let roleDeleting = false

function stepRoleCycler() {
  if (!roleEl) return
  const target = ROLES[roleIdx]
  if (!roleDeleting) {
    roleCharIdx++
    roleEl.textContent = target.slice(0, roleCharIdx)
    if (roleCharIdx >= target.length) {
      roleDeleting = true
      setTimeout(stepRoleCycler, 2800)
      return
    }
    setTimeout(stepRoleCycler, 34)
  } else {
    roleCharIdx--
    roleEl.textContent = target.slice(0, roleCharIdx)
    if (roleCharIdx <= 0) {
      roleDeleting = false
      roleIdx = (roleIdx + 1) % ROLES.length
      setTimeout(stepRoleCycler, 280)
      return
    }
    setTimeout(stepRoleCycler, 18)
  }
}
setTimeout(() => {
  roleDeleting = true
  stepRoleCycler()
}, 3200)

// ---------------- HUD Controls & Animated Sliding Nav Pill ----------------
const sections = Array.from(document.querySelectorAll('.stage'))
const navButtons = Array.from(document.querySelectorAll('#hud-nav button'))
const navSlider = document.getElementById('hud-nav-slider')
const progressFill = document.getElementById('progress-fill')

function positionNavSlider(activeBtn) {
  if (!navSlider || !activeBtn) return
  navSlider.style.width = `${activeBtn.offsetWidth}px`
  navSlider.style.transform = `translateX(${activeBtn.offsetLeft}px)`
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.playClick()
    const target = document.getElementById(btn.dataset.target)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
})
window.addEventListener('resize', () => {
  const active = navButtons.find((b) => b.classList.contains('active')) || navButtons[0]
  positionNavSlider(active)
})
requestAnimationFrame(() => positionNavSlider(navButtons[0]))

const toggleAudioBtn = document.getElementById('toggle-audio')
function toggleAudio() {
  const isOn = audio.toggle()
  ambient.setDucked(isOn)
  document.body.classList.toggle('audio-on', isOn)
  stage3d.setAudioPlaying(isOn)
  toggleAudioBtn.classList.toggle('active', isOn)
  toggleAudioBtn.setAttribute('aria-pressed', String(isOn))
  showToast(isOn ? '♪ Vinyl Spinning — Forgot About Dre Beat ON' : '♪ Vinyl Audio OFF')
}
toggleAudioBtn.addEventListener('click', toggleAudio)

const toggleCrtBtn = document.getElementById('toggle-crt')
let crtEnabled = false
function toggleCrt() {
  crtEnabled = !crtEnabled
  document.body.classList.toggle('crt-mode', crtEnabled)
  world.setRetroMode(crtEnabled)
  toggleCrtBtn.classList.toggle('active', crtEnabled)
  toggleCrtBtn.setAttribute('aria-pressed', String(crtEnabled))
  audio.playClick()
  showToast(crtEnabled ? 'CRT 8-Bit Pixel Mode ON' : 'Photorealistic Atmospheric Mode ON')
}
toggleCrtBtn.addEventListener('click', toggleCrt)

const toggleSceneBtn = document.getElementById('toggle-scene')
let sceneOnly = false
function toggleSceneMode(forceState = null, silent = false) {
  sceneOnly = forceState === null ? !sceneOnly : !!forceState
  document.body.classList.toggle('scene-only', sceneOnly)
  world.setSceneViewOpen(sceneOnly)
  if (toggleSceneBtn) {
    toggleSceneBtn.classList.toggle('active', sceneOnly)
    toggleSceneBtn.setAttribute('aria-pressed', String(sceneOnly))
    toggleSceneBtn.textContent = sceneOnly ? 'SHOW CV' : 'SCENE'
    toggleSceneBtn.title = sceneOnly
      ? 'Return to CV panels (H or Esc)'
      : 'Hide CV panels & enjoy the studio scene (H)'
  }
  if (silent) return
  audio.playClick()
  showToast(sceneOnly ? '✦ Scene Mode ON — Enjoy the Studio (Esc or SHOW CV to return)' : '✦ CV View Restored')
}
toggleSceneBtn?.addEventListener('click', () => toggleSceneMode())

// Every song-playing click (jukebox vinyl, wall posters, floor vinyls) auto-enters Scene Mode so the bespoke window scene is front & center!
function enterSceneModeForSong() {
  if (!sceneOnly) toggleSceneMode(true, true)
}

const hudHearts = document.getElementById('hud-hearts')
if (hudHearts) {
  hudHearts.addEventListener('click', (e) => {
    audio.playPowerUp()
    addBonusXp(100, e.clientX, e.clientY + 26, '1-UP! +100')
    showToast('Full Health — Ready for Senior Engineering & Architecture!')
  })
}

// ---------------- Executive Printable CV Modal ----------------
const cvModal = document.getElementById('cv-modal')
const openCvBtns = [
  document.getElementById('open-cv-btn'),
  document.getElementById('hero-cv-btn'),
  document.getElementById('footer-cv-btn'),
].filter(Boolean)
const cvCloseBtn = document.getElementById('cv-modal-close')
const cvPrintBtn = document.getElementById('cv-print-btn')

function openCvModal() {
  audio.playClick()
  cvModal.classList.add('visible')
}
function closeCvModal() {
  cvModal.classList.remove('visible')
}
openCvBtns.forEach((b) => b.addEventListener('click', openCvModal))
cvCloseBtn.addEventListener('click', closeCvModal)
cvModal.addEventListener('click', (e) => {
  if (e.target === cvModal) closeCvModal()
})
cvPrintBtn.addEventListener('click', () => window.print())

// Copy Email helper
const EMAIL_ADDRESS = 'papajim1990@gmail.com'
function copyEmail(e) {
  navigator.clipboard?.writeText(EMAIL_ADDRESS).then(
    () => {
      audio.playPowerUp()
      showToast(`Copied ${EMAIL_ADDRESS} to clipboard!`)
      if (e) addBonusXp(150, e.clientX, e.clientY - 16, 'COPIED!')
    },
    () => showToast(`Email: ${EMAIL_ADDRESS}`)
  )
}
document.getElementById('copy-email-btn')?.addEventListener('click', copyEmail)
document.getElementById('cv-copy-email-btn')?.addEventListener('click', copyEmail)

// ---------------- Scroll Reveal, Active Nav & Velocity ----------------
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view')
      }
    })
  },
  { threshold: 0.14 }
)
sections.forEach((s) => revealObserver.observe(s))

let currentSectionIndex = 0
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
        const id = entry.target.id
        currentSectionIndex = sections.findIndex((s) => s.id === id)
        navButtons.forEach((b) => {
          const isAct = b.dataset.target === id
          b.classList.toggle('active', isAct)
          if (isAct) positionNavSlider(b)
        })
        const lvl = entry.target.dataset.level || '1-1'
        if (hudLevelEl) hudLevelEl.textContent = lvl === 'boss' ? 'FINAL' : `LVL ${lvl}`
      }
    })
  },
  { threshold: [0.35, 0.55] }
)
sections.forEach((s) => sectionObserver.observe(s))

let lastScrollY = window.scrollY
let lastScrollTime = performance.now()

function onScroll() {
  const now = performance.now()
  const scrollTop = window.scrollY
  const dt = Math.max(16, now - lastScrollTime)
  const vel = (scrollTop - lastScrollY) / dt
  lastScrollY = scrollTop
  lastScrollTime = now

  world.setScrollVelocity(vel * 1.4)

  const max = document.documentElement.scrollHeight - window.innerHeight
  const progress = max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0

  progressFill.style.width = `${progress * 100}%`
  stats.scrollXp = Math.floor(progress * 25000)
  updateScoreDisplay()

  world.setProgress(progress, currentSectionIndex)
}
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// ---------------- Pointer Parallax, Cursor Glow & Subtle 3D Card Tilt ----------------
const cursorGlow = document.getElementById('cursor-glow')
let ptrNormX = 0
let ptrNormY = 0

window.addEventListener(
  'mousemove',
  (e) => {
    ptrNormX = (e.clientX / window.innerWidth) * 2 - 1
    ptrNormY = -((e.clientY / window.innerHeight) * 2 - 1)
    world.setPointer(ptrNormX, ptrNormY)

    if (cursorGlow) {
      cursorGlow.style.opacity = '1'
      cursorGlow.style.left = `${e.clientX}px`
      cursorGlow.style.top = `${e.clientY}px`
    }
    if (stageTooltip && stageTooltip.classList.contains('visible')) {
      positionStageTooltip(e.clientX, e.clientY)
    }
  },
  { passive: true }
)

// Glass card cursor spotlight (smooth, zero jitter)
const glassPanels = Array.from(document.querySelectorAll('.glass-panel'))
glassPanels.forEach((panel) => {
  panel.addEventListener('mousemove', (e) => {
    const rect = panel.getBoundingClientRect()
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`)
  })
})

// ---------------- Interactive Tech Stack Architectural Rows, Filters & Synergies ----------------
const invPowerItems = Array.from(document.querySelectorAll('.inv-list li[data-power]'))
invPowerItems.forEach((li) => {
  const power = li.dataset.power
  const title = li.dataset.title || ''
  const nameSpan = li.querySelector('.inv-name')
  const labelText = nameSpan ? nameSpan.textContent : li.textContent.trim()
  const dossier = SKILL_DOSSIERS[title]
  const tierLabel = dossier?.tier || (Number(power) >= 92 ? 'CORE' : 'PRODUCTION')
  li.style.setProperty('--power', `${power}%`)
  li.innerHTML = `
    <div class="inv-row-top">
      <span class="inv-name">${labelText}</span>
      <span class="inv-tier">${tierLabel}</span>
    </div>
    <div class="power-bar-track"><div class="power-bar-fill"></div></div>
  `
})

const stackFilterBtns = Array.from(document.querySelectorAll('#stack-filters .filter-pill'))
const invContainer = document.querySelector('#stack .inventory')
const invColumns = Array.from(document.querySelectorAll('#stack .inv-column'))

stackFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.playClick()
    const filter = btn.dataset.filter
    stackFilterBtns.forEach((b) => b.classList.toggle('active', b === btn))
    invContainer.classList.toggle('filtered-single', filter !== 'all')
    invColumns.forEach((col) => {
      col.classList.toggle('hidden-col', filter !== 'all' && col.dataset.group !== filter)
    })
  })
})

const allInvItems = Array.from(document.querySelectorAll('#stack .inv-list li'))
function highlightSynergies(title) {
  const dossier = SKILL_DOSSIERS[title]
  if (!dossier || !dossier.related) return
  const relatedSet = new Set([title, ...dossier.related])
  allInvItems.forEach((item) => {
    const t = item.dataset.title
    if (relatedSet.has(t)) {
      item.classList.toggle('synergy-match', t !== title)
      item.classList.remove('synergy-dim')
    } else {
      item.classList.add('synergy-dim')
      item.classList.remove('synergy-match')
    }
  })
}
function clearSynergies() {
  allInvItems.forEach((item) => item.classList.remove('synergy-match', 'synergy-dim'))
}

allInvItems.forEach((item) => {
  item.addEventListener('mouseenter', () => highlightSynergies(item.dataset.title))
  item.addEventListener('mouseleave', clearSynergies)
})

// ---------------- Skill Hover -> Clean Editorial Dossier Hint (zero corny cartoon bubbles) ----------------
const skillEls = Array.from(
  document.querySelectorAll('.tag, .inv-list li, .armory-item, .badge, .pipe-node')
)

skillEls.forEach((el) => {
  el.addEventListener('mouseenter', (e) => {
    if (redBtnHoverActive || nukeSequence?.active || !stageTooltip) return
    const title = el.dataset.title || el.textContent.trim()
    const dossier = SKILL_DOSSIERS[title]
    const ctx = dossier ? `${dossier.tier} · ${dossier.context}` : 'Click to inspect dossier'
    stageTooltip.textContent = `${title} — ${ctx}`
    stageTooltip.classList.add('visible')
    if (e.clientX) {
      positionStageTooltip(e.clientX, e.clientY)
    }
  })
  el.addEventListener('mouseleave', () => {
    if (redBtnHoverActive || !stageTooltip) return
    stageTooltip.classList.remove('visible')
  })
})

// Deep Skill Dossier Modal
const skillModal = document.getElementById('skill-modal')
const skillModalTitle = document.getElementById('skill-modal-title')
const skillModalDesc = document.getElementById('skill-modal-desc')
const skillModalTier = document.getElementById('skill-modal-tier')
const skillModalContext = document.getElementById('skill-modal-context')
const skillModalRelatedWrap = document.getElementById('skill-modal-related-wrap')
const skillModalRelated = document.getElementById('skill-modal-related')
const skillModalClose = document.getElementById('skill-modal-close')

const skillRegistry = new Map()
skillEls.forEach((el) => {
  const title = el.dataset.title
  const desc = el.dataset.desc
  if (title && desc) skillRegistry.set(title, { title, desc, cat: el.dataset.cat })
})

function openSkillByTitle(title, fallbackDesc = '') {
  const reg = skillRegistry.get(title)
  const desc = reg ? reg.desc : fallbackDesc
  if (!desc) return

  const dossier = SKILL_DOSSIERS[title] || {
    tier: 'PRODUCTION',
    context: 'Hands-On Engineering',
    related: [],
  }

  skillModalTitle.textContent = title
  skillModalDesc.textContent = desc
  skillModalTier.textContent = dossier.tier
  skillModalContext.textContent = dossier.context

  skillModalRelated.innerHTML = ''
  const validRelated = (dossier.related || []).filter((r) => skillRegistry.has(r))
  if (validRelated.length > 0) {
    skillModalRelatedWrap.classList.remove('hidden')
    validRelated.forEach((relTitle) => {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'related-chip'
      chip.textContent = relTitle
      chip.addEventListener('click', () => {
        audio.playClick()
        openSkillByTitle(relTitle)
      })
      skillModalRelated.appendChild(chip)
    })
  } else {
    skillModalRelatedWrap.classList.add('hidden')
  }

  if (!stats.inspectedSkills.has(title)) {
    stats.inspectedSkills.add(title)
    addBonusXp(120)
  }
  skillModal.classList.add('visible')
}

function closeSkillModal() {
  skillModal.classList.remove('visible')
}

skillEls.forEach((el) => {
  el.addEventListener('click', (e) => {
    audio.playClick()
    const title = el.dataset.title || el.textContent.trim()
    const desc = el.dataset.desc || ''
    openSkillByTitle(title, desc)
    if (e.clientX) spawnFloatPop(e.clientX, e.clientY - 12, '+120 XP')
  })
})

skillModalClose.addEventListener('click', closeSkillModal)
skillModal.addEventListener('click', (e) => {
  if (e.target === skillModal) closeSkillModal()
})

// ---------------- Interactive Capability Radar Chart (Section 1-2) ----------------
const radarCanvas = document.getElementById('radar-canvas')
const radarReadoutTitle = document.querySelector('.radar-readout-title')
const radarReadoutDesc = document.querySelector('.radar-readout-desc')
let radarHoveredIdx = -1
let radarAnimProgress = 0

function drawRadar() {
  if (!radarCanvas) return
  const ctx = radarCanvas.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cssW = 340
  const cssH = 272
  if (radarCanvas.width !== cssW * dpr) {
    radarCanvas.width = cssW * dpr
    radarCanvas.height = cssH * dpr
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, cssW, cssH)

  const cx = cssW / 2
  const cy = cssH / 2 + 4
  const maxR = 74
  const n = RADAR_ATTRIBUTES.length
  const step = (Math.PI * 2) / n

  for (let ring = 1; ring <= 4; ring++) {
    const r = (maxR * ring) / 4
    ctx.beginPath()
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * step
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = ring === 4 ? 'rgba(148, 179, 255, 0.28)' : 'rgba(148, 179, 255, 0.12)'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  const points = []
  for (let i = 0; i < n; i++) {
    const attr = RADAR_ATTRIBUTES[i]
    const a = -Math.PI / 2 + i * step
    const ex = cx + Math.cos(a) * maxR
    const ey = cy + Math.sin(a) * maxR

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(ex, ey)
    ctx.strokeStyle = i === radarHoveredIdx ? 'rgba(57, 255, 157, 0.7)' : 'rgba(148, 179, 255, 0.16)'
    ctx.lineWidth = i === radarHoveredIdx ? 1.6 : 1
    ctx.stroke()

    const valR = maxR * (attr.value / 100) * radarAnimProgress
    const cosA = Math.cos(a)
    const sinA = Math.sin(a)
    const isVertical = Math.abs(cosA) < 0.2
    points.push({
      x: cx + cosA * valR,
      y: cy + sinA * valR,
      lx: cx + cosA * (isVertical ? maxR : maxR + 14),
      ly: cy + sinA * (isVertical ? maxR + 18 : maxR + 14),
      align: isVertical ? 'center' : cosA > 0 ? 'left' : 'right',
      attr,
    })
  }

  ctx.beginPath()
  points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y)
    else ctx.lineTo(p.x, p.y)
  })
  ctx.closePath()
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR)
  grad.addColorStop(0, 'rgba(122, 168, 214, 0.34)')
  grad.addColorStop(0.7, 'rgba(114, 214, 182, 0.2)')
  grad.addColorStop(1, 'rgba(201, 136, 107, 0.16)')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = '#72d6b6'
  ctx.lineWidth = 1.8
  ctx.shadowColor = '#72d6b6'
  ctx.shadowBlur = 9
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.font = '600 9px "JetBrains Mono", monospace'
  ctx.textBaseline = 'middle'

  points.forEach((p, i) => {
    const isHot = i === radarHoveredIdx
    ctx.beginPath()
    ctx.arc(p.x, p.y, isHot ? 5.2 : 3.2, 0, Math.PI * 2)
    ctx.fillStyle = isHot ? '#deb878' : '#72d6b6'
    ctx.shadowColor = isHot ? '#deb878' : '#72d6b6'
    ctx.shadowBlur = isHot ? 11 : 5
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.textAlign = p.align
    ctx.fillStyle = isHot ? '#deb878' : '#aeb7cc'
    ctx.fillText(p.attr.label, p.lx, p.ly)
  })
}

if (radarCanvas) {
  radarCanvas.addEventListener('mousemove', (e) => {
    const rect = radarCanvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 340
    const y = ((e.clientY - rect.top) / rect.height) * 272
    const cx = 170
    const cy = 140
    const angle = Math.atan2(y - cy, x - cx) + Math.PI / 2
    const norm = (angle + Math.PI * 2) % (Math.PI * 2)
    const idx = Math.round(norm / ((Math.PI * 2) / RADAR_ATTRIBUTES.length)) % RADAR_ATTRIBUTES.length
    if (idx !== radarHoveredIdx) {
      radarHoveredIdx = idx
      const attr = RADAR_ATTRIBUTES[idx]
      radarReadoutTitle.textContent = `${attr.label} // ${attr.value}%`
      radarReadoutDesc.textContent = attr.detail
      drawRadar()
    }
  })
  radarCanvas.addEventListener('mouseleave', () => {
    radarHoveredIdx = -1
    radarReadoutTitle.textContent = 'FULL-LIFECYCLE PROFILE'
    radarReadoutDesc.textContent =
      'Hover any vertex to inspect depth across backend, cloud, frontend, DevOps, security & architecture.'
    drawRadar()
  })
}
drawRadar()

// ---------------- System Lifecycle Ownership Stepper (Section 2-1) ----------------
const lifecycleTabsEl = document.getElementById('lifecycle-tabs')
const lifecycleDetailEl = document.getElementById('lifecycle-detail')

function renderLifecycle(activeId) {
  if (!lifecycleTabsEl || !lifecycleDetailEl) return
  const stage = LIFECYCLE_STAGES.find((s) => s.id === activeId) || LIFECYCLE_STAGES[0]

  lifecycleTabsEl.innerHTML = ''
  LIFECYCLE_STAGES.forEach((s) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `lifecycle-tab ${s.id === stage.id ? 'active' : ''}`
    btn.innerHTML = `<span>PHASE ${s.step}</span><strong>${s.title.split(' ')[0]}</strong>`
    btn.addEventListener('click', () => {
      audio.playClick()
      renderLifecycle(s.id)
    })
    lifecycleTabsEl.appendChild(btn)
  })

  lifecycleDetailEl.innerHTML = `
    <p><strong>${stage.step} // ${stage.title}</strong> &mdash; ${stage.summary}</p>
    <ul>${stage.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
  `
}
renderLifecycle(LIFECYCLE_STAGES[0].id)

// ---------------- Quality Gate Simulator (Section 3-1) ----------------
const runQaBtn = document.getElementById('run-qa-sim')
const qaSteps = Array.from(document.querySelectorAll('#qa-sim-strip .qa-step'))
let qaRunning = false

const QA_TIMINGS = ['1.4s · 184 PASS', '2.1s · 0 ISSUES', '3.8s · 42 PASS', '4.2s · ALL GREEN', '0.9s · DEPLOYED']

if (runQaBtn) {
  runQaBtn.addEventListener('click', () => {
    if (qaRunning) return
    qaRunning = true
    audio.playClick()
    runQaBtn.textContent = '⟳ RUNNING PIPELINE...'
    qaSteps.forEach((st) => {
      st.classList.remove('running', 'passed')
      st.querySelector('.qa-metric').textContent = 'QUEUED'
    })

    qaSteps.forEach((st, idx) => {
      setTimeout(() => {
        st.classList.add('running')
        st.querySelector('.qa-metric').textContent = 'RUNNING...'
      }, idx * 420)

      setTimeout(() => {
        st.classList.remove('running')
        st.classList.add('passed')
        st.querySelector('.qa-metric').textContent = QA_TIMINGS[idx]
        if (idx === qaSteps.length - 1) {
          qaRunning = false
          runQaBtn.textContent = '✓ QUALITY GATE PASSED — RE-RUN'
          audio.playPowerUp()
          addBonusXp(250)
          showToast('All 5 Quality Gates Passed — Ready for Production!')
        }
      }, idx * 420 + 380)
    })
  })
}

// ---------------- Cloud Code Blueprint Switcher (Section 3-2) ----------------
const codeTabs = Array.from(document.querySelectorAll('.code-tab'))
const codeFilenameEl = document.getElementById('code-filename')
const codeCaptionEl = document.getElementById('code-caption')
const codeContentEl = document.getElementById('code-content')
const copyCodeBtn = document.getElementById('copy-code-btn')
let activeSnippetKey = 'bicep'

function highlightCode(raw) {
  const esc = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return esc
    .replace(/(^|\s)(\/\/.*|#.*)$/gm, '$1<span class="tok-com">$2</span>')
    .replace(/('[^']*')/g, '<span class="tok-str">$1</span>')
    .replace(
      /\b(resource|var|param|stages|stage|jobs|job|steps|task|script|inputs|dependsOn|condition|properties|scope|parent|name|location)\b/g,
      '<span class="tok-kw">$1</span>'
    )
    .replace(/(@description)/g, '<span class="tok-type">$1</span>')
}

function renderSnippet(key) {
  const snip = CLOUD_CODE_SNIPPETS[key] || CLOUD_CODE_SNIPPETS.bicep
  activeSnippetKey = key
  codeFilenameEl.textContent = snip.filename
  codeCaptionEl.textContent = snip.caption
  codeContentEl.innerHTML = highlightCode(snip.code)
  codeTabs.forEach((t) => t.classList.toggle('active', t.dataset.snippet === key))
}

codeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    audio.playClick()
    renderSnippet(tab.dataset.snippet)
  })
})

copyCodeBtn?.addEventListener('click', () => {
  const snip = CLOUD_CODE_SNIPPETS[activeSnippetKey]
  navigator.clipboard?.writeText(snip.code).then(() => {
    audio.playClick()
    copyCodeBtn.textContent = 'COPIED ✓'
    showToast(`Copied ${snip.filename}`)
    setTimeout(() => (copyCodeBtn.textContent = 'COPY'), 1600)
  })
})
renderSnippet('bicep')

// ---------------- Azure Armory Grid <-> Live Interactive Architecture Map (Section 3-3) ----------------
const azureToggleBtns = Array.from(document.querySelectorAll('[data-azure-view]'))
const azureGridView = document.getElementById('azure-grid-view')
const azureMapView = document.getElementById('azure-map-view')
const topologySvg = document.getElementById('azure-topology-svg')

function buildAzureTopologySvg() {
  if (!topologySvg) return
  const ns = 'http://www.w3.org/2000/svg'
  topologySvg.innerHTML = ''

  const vnetRect = document.createElementNS(ns, 'rect')
  vnetRect.setAttribute('x', '215')
  vnetRect.setAttribute('y', '20')
  vnetRect.setAttribute('width', '540')
  vnetRect.setAttribute('height', '350')
  vnetRect.setAttribute('rx', '14')
  vnetRect.setAttribute('fill', 'rgba(63, 169, 255, 0.04)')
  vnetRect.setAttribute('stroke', 'rgba(63, 169, 255, 0.32)')
  vnetRect.setAttribute('stroke-dasharray', '6 6')
  topologySvg.appendChild(vnetRect)

  const vnetLabel = document.createElementNS(ns, 'text')
  vnetLabel.setAttribute('x', '232')
  vnetLabel.setAttribute('y', '40')
  vnetLabel.setAttribute('fill', '#3fa9ff')
  vnetLabel.setAttribute('font-family', '"JetBrains Mono", monospace')
  vnetLabel.setAttribute('font-size', '10')
  vnetLabel.textContent = 'AZURE VNET // PRIVATE ENDPOINTS & NSG PERIMETER'
  topologySvg.appendChild(vnetLabel)

  const nodeMap = new Map(AZURE_TOPOLOGY.nodes.map((n) => [n.id, n]))

  AZURE_TOPOLOGY.edges.forEach(([fromId, toId]) => {
    const a = nodeMap.get(fromId)
    const b = nodeMap.get(toId)
    if (!a || !b) return
    const mx = (a.x + b.x) / 2
    const d = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`

    const basePath = document.createElementNS(ns, 'path')
    basePath.setAttribute('d', d)
    basePath.setAttribute('class', 'topo-edge')
    topologySvg.appendChild(basePath)

    const flowPath = document.createElementNS(ns, 'path')
    flowPath.setAttribute('d', d)
    flowPath.setAttribute('class', 'topo-edge-flow')
    flowPath.style.stroke = a.color
    topologySvg.appendChild(flowPath)
  })

  AZURE_TOPOLOGY.nodes.forEach((n) => {
    const g = document.createElementNS(ns, 'g')
    g.setAttribute('class', 'topo-node')
    g.setAttribute('transform', `translate(${n.x - 73}, ${n.y - 24})`)

    const rect = document.createElementNS(ns, 'rect')
    rect.setAttribute('width', '146')
    rect.setAttribute('height', '48')
    rect.setAttribute('rx', '8')
    rect.setAttribute('fill', 'rgba(10, 14, 28, 0.92)')
    rect.setAttribute('stroke', n.color)
    rect.setAttribute('stroke-width', '1.6')

    const kicker = document.createElementNS(ns, 'text')
    kicker.setAttribute('x', '10')
    kicker.setAttribute('y', '16')
    kicker.setAttribute('fill', n.color)
    kicker.setAttribute('font-family', '"JetBrains Mono", monospace')
    kicker.setAttribute('font-size', '8.5')
    kicker.textContent = n.layer

    const label = document.createElementNS(ns, 'text')
    label.setAttribute('x', '10')
    label.setAttribute('y', '34')
    label.setAttribute('fill', '#f3f4f8')
    label.setAttribute('font-family', '"Space Grotesk", sans-serif')
    label.setAttribute('font-size', '11.5')
    label.setAttribute('font-weight', '600')
    label.textContent = n.short

    g.append(rect, kicker, label)
    g.addEventListener('click', () => {
      audio.playClick()
      openSkillByTitle(n.title)
    })
    topologySvg.appendChild(g)
  })
}
buildAzureTopologySvg()

azureToggleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.playClick()
    const view = btn.dataset.azureView
    azureToggleBtns.forEach((b) => b.classList.toggle('active', b === btn))
    azureGridView.classList.toggle('hidden', view !== 'grid')
    azureMapView.classList.toggle('hidden', view !== 'map')
  })
})

// ---------------- Engine Room Telemetry & Traffic Spike Simulator (Section 4-1) ----------------
const sparkCanvas = document.getElementById('spark-latency')
const telLatencyEl = document.getElementById('tel-latency')
const telPodsEl = document.getElementById('tel-pods')
const telCbEl = document.getElementById('tel-cb')
const telCbSubEl = document.getElementById('tel-cb-sub')
const podBarsEl = document.getElementById('pod-bars')
const spikeBtn = document.getElementById('spike-sim-btn')

const sparkData = Array.from({ length: 32 }, () => 24 + Math.random() * 10)
let spikeRemaining = 0
let currentPods = 4

if (podBarsEl) {
  for (let i = 0; i < 12; i++) {
    const bar = document.createElement('span')
    bar.className = 'pod-bar'
    podBarsEl.appendChild(bar)
  }
}

function updateTelemetry() {
  if (!sparkCanvas) return
  let targetLat = 26 + Math.sin(performance.now() * 0.002) * 5 + Math.random() * 5
  let targetPods = 4

  if (spikeRemaining > 0) {
    spikeRemaining--
    if (spikeRemaining > 16) {
      targetLat = 88 + Math.random() * 28
      targetPods = 10
      telCbEl.textContent = 'HALF-OPEN'
      telCbEl.className = 'telemetry-val warn'
      telCbSubEl.textContent = 'HPA scaling out pods · rate-limiting burst'
    } else {
      targetLat = 34 + Math.random() * 10
      targetPods = 8
      telCbEl.textContent = 'RECOVERING'
      telCbEl.className = 'telemetry-val'
      telCbSubEl.textContent = 'New AKS replicas absorbing load cleanly'
    }
  } else {
    telCbEl.textContent = 'CLOSED'
    telCbEl.className = 'telemetry-val good'
    telCbSubEl.textContent = 'Retry + exponential backoff nominal'
  }

  currentPods += Math.sign(targetPods - currentPods)
  sparkData.push(targetLat)
  if (sparkData.length > 32) sparkData.shift()

  telLatencyEl.textContent = `${Math.round(targetLat)} ms`
  telLatencyEl.className = `telemetry-val ${targetLat > 70 ? 'warn' : 'good'}`
  telPodsEl.textContent = `${currentPods} / 12`

  if (podBarsEl) {
    const bars = podBarsEl.children
    for (let i = 0; i < bars.length; i++) {
      bars[i].classList.toggle('active', i < currentPods && spikeRemaining <= 16)
      bars[i].classList.toggle('hot', i < currentPods && spikeRemaining > 16)
    }
  }

  const ctx = sparkCanvas.getContext('2d')
  const w = sparkCanvas.width
  const h = sparkCanvas.height
  ctx.clearRect(0, 0, w, h)

  const maxV = 130
  ctx.beginPath()
  sparkData.forEach((v, i) => {
    const x = (i / (sparkData.length - 1)) * w
    const y = h - (v / maxV) * (h - 6) - 3
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  const strokeCol = spikeRemaining > 16 ? '#c97387' : '#72d6b6'
  ctx.strokeStyle = strokeCol
  ctx.lineWidth = 1.8
  ctx.stroke()

  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.closePath()
  const fillGrad = ctx.createLinearGradient(0, 0, 0, h)
  fillGrad.addColorStop(0, spikeRemaining > 16 ? 'rgba(201,115,135,0.28)' : 'rgba(114,214,182,0.24)')
  fillGrad.addColorStop(1, 'rgba(114,214,182,0)')
  ctx.fillStyle = fillGrad
  ctx.fill()
}
setInterval(updateTelemetry, 240)

spikeBtn?.addEventListener('click', (e) => {
  audio.playPowerUp()
  spikeRemaining = 26
  addBonusXp(200, e.clientX, e.clientY - 20, 'AUTOSCALE +200')
  showToast('⚡ Traffic Spike Simulated — Watching AKS Autoscale & Resilience!')
})

// ---------------- Watchdog & Auto-Remediation Simulator (Section 4-2) ----------------
const healScenarioBtns = Array.from(document.querySelectorAll('#heal-scenarios .filter-pill'))
const healKqlEl = document.getElementById('heal-kql')
const healLogListEl = document.getElementById('heal-log-list')
const healStatusEl = document.getElementById('heal-status-label')
const healSteps = Array.from(document.querySelectorAll('#heal-flow .heal-step'))
const runHealBtn = document.getElementById('run-heal-sim')

let activeHealKey = 'http5xx'
let healRunning = false

function selectHealScenario(key) {
  if (healRunning) return
  const sc = REMEDIATION_SCENARIOS[key] || REMEDIATION_SCENARIOS.http5xx
  activeHealKey = key
  healScenarioBtns.forEach((b) => b.classList.toggle('active', b.dataset.scenario === key))
  if (healKqlEl) healKqlEl.textContent = sc.kql
  if (healStatusEl) healStatusEl.textContent = `WATCHDOG ARMED · ${sc.label.toUpperCase()}`
  healSteps.forEach((s) => s.classList.remove('active', 'healed'))
  if (healLogListEl) {
    healLogListEl.innerHTML = `<li><span class="log-tag">ARMED</span> Monitoring rule ready for <strong>${sc.label}</strong>. Click <strong>SIMULATE AUTO-HEAL</strong> to run closed-loop remediation.</li>`
  }
}

healScenarioBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.playClick()
    selectHealScenario(btn.dataset.scenario)
  })
})
selectHealScenario('http5xx')

runHealBtn?.addEventListener('click', () => {
  if (healRunning) return
  healRunning = true
  audio.playClick()
  const sc = REMEDIATION_SCENARIOS[activeHealKey]
  runHealBtn.textContent = '⟳ MITIGATING INCIDENT...'
  if (healStatusEl) healStatusEl.textContent = 'ALERT ACTIVE · AUTO-REMEDIATION RUNNING'
  healSteps.forEach((s) => s.classList.remove('active', 'healed'))
  if (healLogListEl) healLogListEl.innerHTML = ''

  sc.steps.forEach((entry, idx) => {
    setTimeout(() => {
      healSteps.forEach((s, j) => {
        s.classList.toggle('active', j === idx)
        if (j < idx) s.classList.add('healed')
      })

      if (healLogListEl) {
        const li = document.createElement('li')
        const tagCls = idx === 4 ? 'ok' : idx <= 1 ? 'warn' : ''
        li.innerHTML = `<span class="log-tag ${tagCls}">${entry.stage}</span><span>${entry.detail}</span>`
        healLogListEl.appendChild(li)
      }

      if (idx === sc.steps.length - 1) {
        setTimeout(() => {
          healSteps.forEach((s) => {
            s.classList.remove('active')
            s.classList.add('healed')
          })
          healRunning = false
          runHealBtn.textContent = '✓ INCIDENT AUTO-HEALED — RE-RUN'
          if (healStatusEl) healStatusEl.textContent = 'RECOVERED · SLA INTACT'
          audio.playPowerUp()
          addBonusXp(250)
          showToast(`Auto-Remediation Verified (${sc.label}) — Zero Manual Intervention!`)
        }, 380)
      }
    }, idx * 520)
  })
})

// ---------------- Keyboard Shortcuts & Konami Code Overdrive ----------------
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]
let konamiPos = 0

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSkillModal()
    closeCvModal()
    closePetDocks()
    if (sceneOnly) toggleSceneMode(false)
    return
  }

  const expected = KONAMI[konamiPos]
  if (e.key === expected || e.key.toLowerCase() === expected) {
    konamiPos++
    if (konamiPos === KONAMI.length) {
      konamiPos = 0
      world.triggerOverdrive(6.0)
      audio.playPowerUp()
      addBonusXp(9999, window.innerWidth / 2, window.innerHeight * 0.35, 'HYPER-SYNTH +9999!')
      showToast('★ KONAMI OVERDRIVE UNLOCKED! ★')
    }
  } else {
    konamiPos = 0
  }

  if (skillModal.classList.contains('visible') || cvModal.classList.contains('visible')) return
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return

  if (e.key.toLowerCase() === 'm') {
    toggleAudio()
  } else if (e.key.toLowerCase() === 'c') {
    toggleCrt()
  } else if (e.key.toLowerCase() === 'h') {
    toggleSceneMode()
  }
})

// ---------------- Clamp helper so speech bubbles stay gracefully on-screen ----------------
function clampX(x) {
  const pad = 138
  return Math.max(pad, Math.min(window.innerWidth - pad, x))
}

// ---------------- Main Animation Loop (Zero Static DOM Reflows + Visibility Pause) ----------------
const aboutSection = document.getElementById('about')
const dogHotspot = stageHotspots.find((b) => b.dataset.prop === 'dog')
const staticHotspots = stageHotspots.filter((b) => b.dataset.prop !== 'dog')

let cachedDevX = 240
let cachedCatX = 1100
let lastAccentHex = ''
let rafRunning = false

// ---------------- Bespoke Mini-Scenes (Exit Music, Portishead Mysterons & Massive Attack) ----------------
// Rendered to offscreen canvases & mounted as live WebGL planes strictly BEHIND the window mullions & black curtains!
const exitMusicScene = new ExitMusicScene()
world.setExitMusicCanvas(exitMusicScene.canvas)

const mysteronsScene = new MysteronsScene()
world.setMysteronsCanvas(mysteronsScene.canvas)

const massiveAttackScene = new MassiveAttackScene()
world.setMassiveAttackCanvas(massiveAttackScene.canvas)

const jigsawScene = new JigsawScene()
world.setJigsawCanvas(jigsawScene.canvas)

const diabloScene = new DiabloScene()
world.setDiabloCanvas(diabloScene.canvas)

const tafLathosScene = new TafLathosScene()
world.setTafLathosCanvas(tafLathosScene.canvas)

const activeMemberScene = new ActiveMemberScene()
world.setActiveMemberCanvas(activeMemberScene.canvas)

// Optional timing helpers for auditing multi-act song scenes cleanly
window.__setHumbleTime = (sec) => world.setKendrickDebugTime(sec)
window.__setJColeTime = (sec) => world.setJColeDebugTime(sec)
const _exitUrlT = new URLSearchParams(window.location.search).get('exitTime')
const _exitDebugStart = _exitUrlT !== null && _exitUrlT !== '' && !Number.isNaN(Number(_exitUrlT)) ? Number(_exitUrlT) : null
const _jcoleUrlT = new URLSearchParams(window.location.search).get('jcoleTime')
if (_jcoleUrlT !== null && _jcoleUrlT !== '' && !Number.isNaN(Number(_jcoleUrlT))) {
  world.setJColeDebugTime(Number(_jcoleUrlT))
}

function updateSkyLyrics(beatEnergy = 0) {
  const cur = ambient.getCurrentTrack()
  const isExit = cur?.id === 'exitmusic' && !nukeSequence?.active
  const isMysterons = cur?.id === 'portishead' && !nukeSequence?.active
  const isMassive = cur?.id === 'massiveattack' && !nukeSequence?.active
  const isJigsaw = cur?.id === 'radiohead' && !nukeSequence?.active
  const isDiablo = cur?.id === 'macmiller' && !nukeSequence?.active
  const isTafLathos = cur?.id === 'taflathos' && !nukeSequence?.active
  const isActiveMember = cur?.id === 'activemember' && !nukeSequence?.active
  const isKendrick = cur?.id === 'kendrick' && !nukeSequence?.active
  const isDamn = cur?.id === 'damn' && !nukeSequence?.active
  const isJCole = cur?.id === 'jcole' && !nukeSequence?.active
  const tSec = isExit || isMysterons || isMassive || isJigsaw || isDiablo || isTafLathos || isActiveMember || isKendrick || isDamn || isJCole ? ambient.getPlaybackTimeSec() : 0
  const exitSec = isExit ? (_exitDebugStart !== null ? _exitDebugStart + exitMusicScene.seqElapsed : tSec) : 0
  world.setExitMusicTime(exitSec)
  stage3d.setWindowGazeMode(isExit || isMysterons || isMassive || isJigsaw || isDiablo || isTafLathos || isActiveMember || isKendrick || isDamn || isJCole)
  const dirtyExit = exitMusicScene.render({ isActive: isExit, songSec: exitSec, beatEnergy })
  world.markExitMusicDirty(dirtyExit && exitMusicScene.active)
  const dirtyMyst = mysteronsScene.render({ isActive: isMysterons, songSec: isMysterons ? tSec : 0, beatEnergy })
  world.setMysteronsScratch(mysteronsScene.sunScratchAngle, mysteronsScene.sunScratchEnergy)
  world.markMysteronsDirty(dirtyMyst && mysteronsScene.active)
  const dirtyMass = massiveAttackScene.render({ isActive: isMassive, songSec: isMassive ? tSec : 0, beatEnergy })
  world.setMassiveSplit(massiveAttackScene.splitFactor)
  world.markMassiveAttackDirty(dirtyMass && massiveAttackScene.active)
  const dirtyJig = jigsawScene.render({ isActive: isJigsaw, songSec: isJigsaw ? tSec : 0, beatEnergy })
  world.setJigsawChapters(jigsawScene.ch2Rainbows, jigsawScene.ch3Noir, jigsawScene.ch4Sketch)
  world.markJigsawDirty(dirtyJig && jigsawScene.active)
  const dirtyDiablo = diabloScene.render({ isActive: isDiablo, songSec: isDiablo ? tSec : 0, beatEnergy })
  world.setDiabloDream(diabloScene.dreamStorm, diabloScene.dreamFlash, diabloScene.dreamVictory)
  world.markDiabloDirty(dirtyDiablo && diabloScene.active)
  const dirtyTaf = tafLathosScene.render({ isActive: isTafLathos, songSec: isTafLathos ? tSec : 0, beatEnergy })
  world.setTafLathosEpoch(tafLathosScene.seasonCycle, tafLathosScene.veinPulse, tafLathosScene.rainWeight)
  world.markTafLathosDirty(dirtyTaf && tafLathosScene.active)
  const dirtyActive = activeMemberScene.render({ isActive: isActiveMember, songSec: isActiveMember ? tSec : 0, beatEnergy })
  world.setActiveMemberLights(activeMemberScene.lightFlare, activeMemberScene.crimsonEnergy)
  world.markActiveMemberDirty(dirtyActive && activeMemberScene.active)
  world.setKendrickState(isKendrick, isKendrick ? tSec : 0, beatEnergy)
  world.setDamnState(isDamn, isDamn ? ambient.getDamnPartIndex() : 0, isDamn ? tSec : 0, beatEnergy)
  world.setJColeState(isJCole, isJCole ? tSec : 0, beatEnergy)
}

function syncStaticStageLayout() {
  const wr = world.getWindowScreenRect()
  if (wr && wr.width > 0 && wr.height > 0) {
    exitMusicScene.resize(wr.width, wr.height)
    mysteronsScene.resize(wr.width, wr.height)
    massiveAttackScene.resize(wr.width, wr.height)
    jigsawScene.resize(wr.width, wr.height)
    diabloScene.resize(wr.width, wr.height)
    tafLathosScene.resize(wr.width, wr.height)
    activeMemberScene.resize(wr.width, wr.height)
  }
  const devHead = stage3d.getDevHeadScreen()
  const catHead = stage3d.getCatHeadScreen()
  cachedDevX = clampX(devHead.x)
  cachedCatX = clampX(catHead.x)

  speechBubble.style.left = `${cachedDevX}px`
  speechBubble.style.top = `${devHead.y - 10}px`

  catSpeechBubble.style.left = `${cachedCatX}px`
  catSpeechBubble.style.top = `${catHead.y - 10}px`

  if (catZzzFloat) {
    catZzzFloat.style.left = `${catHead.x + 20}px`
    catZzzFloat.style.top = `${catHead.y + 18}px`
  }

  if (catDock) {
    const dockPad = window.innerWidth < 520 ? 115 : 175
    const dockX = Math.max(dockPad, Math.min(window.innerWidth - dockPad, catHead.x))
    catDock.style.left = `${dockX}px`
    catDock.style.top = `${catHead.y}px`
  }

  staticHotspots.forEach((btn) => {
    const propId = btn.dataset.prop
    if (propId.startsWith('poster-')) {
      const rect = world.getWallArtScreenRect(propId)
      if (!rect || !rect.visible) {
        btn.style.display = 'none'
        return
      }
      btn.style.display = 'block'
      btn.style.left = `${rect.left}px`
      btn.style.top = `${rect.top}px`
      btn.style.width = `${rect.width}px`
      btn.style.height = `${rect.height}px`
      return
    }
    const rect = stage3d.getPropScreenRect(propId)
    if (!rect) {
      btn.style.display = 'none'
      return
    }
    btn.style.display = 'block'
    btn.style.left = `${rect.left}px`
    btn.style.top = `${rect.top}px`
    btn.style.width = `${rect.width}px`
    btn.style.height = `${rect.height}px`
  })

  if (deskRedBtn) {
    const rb = stage3d.getRedButtonScreen()
    const devRect = stage3d.getPropScreenRect('dev')
    if (rb) {
      deskRedBtn.style.left = `${rb.x}px`
      deskRedBtn.style.top = `${rb.y}px`
    }
    if (devRect) {
      const btnW = Math.max(36, Math.round(devRect.height * 0.165))
      const btnH = Math.max(28, Math.round(devRect.height * 0.13))
      deskRedBtn.style.width = `${btnW}px`
      deskRedBtn.style.height = `${btnH}px`
    }
  }
}

window.addEventListener('resize', () => {
  syncStaticStageLayout()
  drawRadar()
})
syncStaticStageLayout()

function tick() {
  if (document.hidden) {
    rafRunning = false
    return
  }
  rafRunning = true

  // Pause both WebGL scenes completely while the pitch-black Ferris Bueller finale covers the viewport!
  if (!nukeSequence?.isCoveringViewport()) {
    const beatEnergy = Math.max(ambient.getBeatEnergy(), audio.getBeatEnergy())
    updateSkyLyrics(beatEnergy)
    world.setSunBeat(beatEnergy)
    world.update()

    const accentHex = world.getCurrentAccentHex()
    if (accentHex !== lastAccentHex) {
      lastAccentHex = accentHex
      document.documentElement.style.setProperty('--level-accent', accentHex)
      stage3d.setAccentColor(accentHex)
    }
    stage3d.update(ptrNormX, ptrNormY)

    // Only animate & repaint capability radar while its entry progress is running (0 -> 1)
    if (aboutSection && aboutSection.classList.contains('in-view') && radarAnimProgress < 1) {
      radarAnimProgress = Math.min(1, radarAnimProgress + 0.045)
      drawRadar()
    }

    // Keep programmer speech bubble locked cleanly above his CRT head (whether at desk OR gazing at window!)
    if (speechBubble.classList.contains('visible')) {
      const devHead = stage3d.getDevHeadScreen()
      speechBubble.style.left = `${clampX(devHead.x)}px`
      speechBubble.style.top = `${devHead.y - 10}px`
    }

    // Update only moving elements (dog hotspot, dog bubble/dock, cat sleep state)
    const dogHead = stage3d.getDogHeadScreen()
    const dogX = clampX(dogHead.x)

    if (dogSpeechBubble.classList.contains('visible')) {
      let dogY = dogHead.y - 10
      const bubbleAvoidDist = redBtnHoverActive ? 300 : 240
      const bubbleLift = redBtnHoverActive ? 132 : 72
      if (Math.abs(dogX - cachedCatX) < bubbleAvoidDist || Math.abs(dogX - cachedDevX) < bubbleAvoidDist) {
        dogY -= bubbleLift
      }
      dogSpeechBubble.style.left = `${dogX}px`
      dogSpeechBubble.style.top = `${dogY}px`
    }

    if (catZzzFloat) {
      catZzzFloat.classList.toggle('awake', !stage3d.isCatSleeping())
    }

    if (dogDock && activePetDock === 'dog') {
      const dockPad = window.innerWidth < 520 ? 115 : 165
      const dockX = Math.max(dockPad, Math.min(window.innerWidth - dockPad, dogHead.x))
      dogDock.style.left = `${dockX}px`
      dogDock.style.top = `${dogHead.y}px`
    }

    if (dogHotspot && !nukeSequence?.active) {
      const rect = stage3d.getPropScreenRect('dog')
      if (rect) {
        dogHotspot.style.left = `${rect.left}px`
        dogHotspot.style.top = `${rect.top}px`
        dogHotspot.style.width = `${rect.width}px`
        dogHotspot.style.height = `${rect.height}px`
      }
    }
  }

  requestAnimationFrame(tick)
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !rafRunning) {
    world.resetTimer()
    stage3d.resetTimer()
    requestAnimationFrame(tick)
  }
})

updateScoreDisplay()
tick()
