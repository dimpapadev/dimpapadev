import * as THREE from 'three'
import signImgLeftSrc from './assets/wall-kendrick.webp'
import signImgRightSrc from './assets/wall-jcole.webp'
import nickWaterhousePosterSrc from './assets/wall-nick-waterhouse.webp'
import fontainesDcPosterSrc from './assets/wall-fontaines-dc.webp'
import portisheadImgSrc from './assets/portishead-dummy.webp'
import mezzanineImgSrc from './assets/massive-attack-mezzanine.webp'
import balloonerismImgSrc from './assets/balloonerism.webp'
import tafLathosImgSrc from './assets/taf-lathos-dog.webp'
import activeMemberImgSrc from './assets/active-member-girl.webp'
import portisheadBethImgSrc from './assets/portishead-beth.webp'
import massiveAttackHeliImgSrc from './assets/massive-attack-heligoland.webp'
import kendrickFlameImgSrc from './assets/kendrick-flame.webp'
import jcoleLedgeImgSrc from './assets/jcole-ledge.webp'
import nickWaterhouseGuitarSrc from './assets/nick-waterhouse-guitar.webp'
import fontainesDcBandSrc from './assets/fontaines-dc-band.webp'
import thomYorkeImgSrc from './assets/thom-yorke-jigsaw.webp'
import radioheadFerrymanSrc from './assets/radiohead-ferryman.webp'
import { HumbleScene } from './humbleScene.js'
import { DamnScene } from './damnScene.js'

// ============================================================================
// PixelWorld — Architectural 8-Bit × Photorealistic Aegean Home Studio
// Clean modern Mediterranean studio interior:
//   • Matte architectural walls with museum-framed gallery art (left & right),
//     recessed ceiling cove lighting, and warm minimalist brass wall sconces
//   • Expansive panoramic window overlooking the calm shimmering Aegean Sea,
//     distant Cycladic island silhouettes with tiny warm village lights, and
//     the iconic glowing retro-cut sunset sun
//   • Tailored matte-black curtains with palette-reactive light trim, cove
//     grazing glow, and warm hearth firelight bounce
//   • Warm smoked-walnut perspective hardwood floor & woven area rug catching
//     soft dusk sunbeams and live flickering fireplace light
// ============================================================================

// Serene Aegean golden-hour -> twilight -> moonlit progression across CV levels
const THEMES = [
  {
    skyTop: 0x0b1326,
    skyMid: 0x1e2c4a,
    skyHorizon: 0x7a4b4e,
    sunCore: 0xfff1cc,
    sunEdge: 0xe07a52,
    seaDeep: 0x0c1e36,
    seaLit: 0x264b6e,
    accent: 0xd99b66,
    wallTint: 0x141722,
  }, // 1-1 hero — Golden Aegean dusk
  {
    skyTop: 0x091224,
    skyMid: 0x182b4c,
    skyHorizon: 0x4b5c7a,
    sunCore: 0xf5ecd8,
    sunEdge: 0xb88b70,
    seaDeep: 0x0a1c33,
    seaLit: 0x1f4569,
    accent: 0x7aa8d6,
    wallTint: 0x121622,
  }, // 1-2 about — Calm Aegean blue hour
  {
    skyTop: 0x110f20,
    skyMid: 0x291e38,
    skyHorizon: 0x6e3d4c,
    sunCore: 0xf7dfcf,
    sunEdge: 0xc96b6b,
    seaDeep: 0x12182b,
    seaLit: 0x333554,
    accent: 0xc97b84,
    wallTint: 0x16141f,
  }, // 2-1 career — Warm Cycladic rose dusk
  {
    skyTop: 0x09161d,
    skyMid: 0x142e38,
    skyHorizon: 0x3a6164,
    sunCore: 0xf0f4e1,
    sunEdge: 0x7cb89d,
    seaDeep: 0x091f28,
    seaLit: 0x1d4d57,
    accent: 0x72d6b6,
    wallTint: 0x11181e,
  }, // 2-2 stack — Aegean sea-glass twilight
  {
    skyTop: 0x121117,
    skyMid: 0x292329,
    skyHorizon: 0x6e543f,
    sunCore: 0xfaebd0,
    sunEdge: 0xd19a5a,
    seaDeep: 0x121c29,
    seaLit: 0x2f4354,
    accent: 0xdeb878,
    wallTint: 0x16151c,
  }, // 3-1 quality — Warm amber twilight
  {
    skyTop: 0x081124,
    skyMid: 0x13284d,
    skyHorizon: 0x365985,
    sunCore: 0xeaf2fa,
    sunEdge: 0x7fa9d9,
    seaDeep: 0x081a33,
    seaLit: 0x1c4673,
    accent: 0x7aa8d6,
    wallTint: 0x111622,
  }, // 3-2 cloud — Clear Aegean azure
  {
    skyTop: 0x0c0e21,
    skyMid: 0x1c2042,
    skyHorizon: 0x4b4270,
    sunCore: 0xefe8f7,
    sunEdge: 0x9b8bc4,
    seaDeep: 0x0d152e,
    seaLit: 0x283361,
    accent: 0x9d8ec7,
    wallTint: 0x131422,
  }, // 3-3 azure — Indigo Mediterranean evening
  {
    skyTop: 0x08141c,
    skyMid: 0x122b38,
    skyHorizon: 0x345e6b,
    sunCore: 0xe8f5f2,
    sunEdge: 0x6eb3b5,
    seaDeep: 0x081d26,
    seaLit: 0x1a4a59,
    accent: 0x72d6b6,
    wallTint: 0x10181f,
  }, // 4-1 infra — Deep Aegean night sea
  {
    skyTop: 0x0b101d,
    skyMid: 0x1a2238,
    skyHorizon: 0x4d4352,
    sunCore: 0xf7e8ce,
    sunEdge: 0xd4a05e,
    seaDeep: 0x0a1829,
    seaLit: 0x243b54,
    accent: 0xdeb878,
    wallTint: 0x12151f,
  }, // 4-2 watchdog & remediation — Amber watchtower twilight
  {
    skyTop: 0x090d1a,
    skyMid: 0x192038,
    skyHorizon: 0x5c3e47,
    sunCore: 0xf7e6cf,
    sunEdge: 0xcc8262,
    seaDeep: 0x0b182b,
    seaLit: 0x233b59,
    accent: 0xd49b72,
    wallTint: 0x13151f,
  }, // final contact — Quiet late-evening horizon
]

// Clean architectural room layout constants (world y in [-1, 1])
// Solid architectural knee-wall from FLOOR_Y (-0.60) to SILL_Y (-0.34) houses the flush built-in fireplace!
const FLOOR_Y = -0.60
const SILL_Y = -0.34
const WIN_TOP_Y = 0.86

function makeSoftGlowTex() {
  const size = 128
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,0.75)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.22)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

function makeDropShadowTex() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.fillRect(0, 0, 128, 128)
  ctx.filter = 'blur(10px)'
  ctx.fillStyle = 'rgba(2, 3, 8, 0.72)'
  ctx.fillRect(18, 18, 92, 92)
  return new THREE.CanvasTexture(c)
}

export class PixelWorld {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas
    this.callbacks = callbacks
    this._lastTimeMs = performance.now()
    this._elapsed = 0
    this.progress = 0
    this.scrollVelocity = 0
    this.smoothVelocity = 0
    this.themeIndex = 0
    this.targetTheme = THEMES[0]
    this._targetColors = {
      skyTop: new THREE.Color(THEMES[0].skyTop),
      skyMid: new THREE.Color(THEMES[0].skyMid),
      skyHorizon: new THREE.Color(THEMES[0].skyHorizon),
      sunCore: new THREE.Color(THEMES[0].sunCore),
      sunEdge: new THREE.Color(THEMES[0].sunEdge),
      seaDeep: new THREE.Color(THEMES[0].seaDeep),
      seaLit: new THREE.Color(THEMES[0].seaLit),
      accent: new THREE.Color(THEMES[0].accent),
      wallTint: new THREE.Color(THEMES[0].wallTint),
    }
    this._tmpOverdriveColor = new THREE.Color()
    this.retroMode = false
    this.overdriveTimer = 0
    this.winHalfW = 0.92
    this.curtainOpen = 0
    this.curtainSway = 0
    this.curtainsForcedOpen = false
    this.sceneViewOpen = false
    this.mullionVis = 1.0
    this.jukeboxVisualKey = 'balloonerism'
    this.jukeboxEffectKey = 'none'
    this.jukeboxVisualStart = 0
    this.exitMusicTime = 0
    this.exitSeqElapsed = 0
    this.ferrymanU = 0.28
    this.ferrymanPitch = 0
    this._fxWeights = {
      macmiller: 0,
      taflathos: 0,
      activemember: 0,
      portishead: 0,
      massiveattack: 0,
      kendrick: 0,
      jcole: 0,
      nickwaterhouse: 0,
      fontainesdc: 0,
      radiohead: 0,
      exitmusic: 0,
    }
    this.hoveredWallArt = null
    this.activeWallArt = null
    this._defaultArtWashCol = new THREE.Color(0xf0cfa0)
    this._tmpArtColor = new THREE.Color()
    this.fireStokeBoost = 0
    this.sunBeatTarget = 0
    this.sunBeat = 0
    this._beatRising = false
    this._beatStep = 0
    this._beatColorPhase = 0
    this._beatPaletteColor = new THREE.Color(THEMES[0].sunEdge)
    this._targetBeatColor = new THREE.Color(THEMES[0].sunEdge)
    this._beatPaletteColor2 = new THREE.Color(THEMES[0].accent)
    this._targetBeatColor2 = new THREE.Color(THEMES[0].accent)
    this._tmpBeatHarmonic = new THREE.Color()

    this.pointer = { x: 0, y: 0 }
    this.smoothPointer = { x: 0, y: 0 }

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x0b0e18)

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    this.camera.position.z = 10

    this._buildAegeanVista()
    this._buildJukeboxWindowVisuals()
    this._buildExitFerryman()
    this.humbleScene = new HumbleScene(this.scene)
    this.damnScene = new DamnScene(this.scene)
    this._buildWoodFloor()
    this._buildArchitecturalWalls()
    this._buildWindowCurtains()
    this._buildFramedWallArt()
    this._buildStudioLightingAndDetails()
    this._buildSunbeamMotes()

    this._resize()
    window.addEventListener('resize', () => this._resize())
  }

  setRetroMode(enabled) {
    this.retroMode = !!enabled
    if (this.vistaMat) this.vistaMat.uniforms.uRetro.value = this.retroMode ? 1.0 : 0.0
    if (this.floorMat) this.floorMat.uniforms.uRetro.value = this.retroMode ? 1.0 : 0.0
    if (this.curtainMat) this.curtainMat.uniforms.uRetro.value = this.retroMode ? 1.0 : 0.0
    this._resize()
  }

  setPointer(nx, ny) {
    this.pointer.x = Math.max(-1, Math.min(1, nx))
    this.pointer.y = Math.max(-1, Math.min(1, ny))
  }

  setScrollVelocity(v) {
    this.scrollVelocity = Math.max(-3.0, Math.min(3.0, v))
  }

  triggerOverdrive(duration = 5.5) {
    this.overdriveTimer = Math.max(this.overdriveTimer, duration)
  }

  stokeFireplace(boost = 1.0) {
    this.fireStokeBoost = Math.max(this.fireStokeBoost, boost)
  }

  setSunBeat(energy = 0) {
    this.sunBeatTarget = Math.max(0, Math.min(1, energy))
  }

  forceCurtainsOpen(enabled) {
    this.curtainsForcedOpen = !!enabled
    if (this.curtainsForcedOpen) {
      // Immediately clear active bespoke mini-scene layers so the Red Button sequence starts crisp!
      this._fxWeights.exitmusic = 0
      this._fxWeights.portishead = 0
      this._fxWeights.massiveattack = 0
      this._fxWeights.radiohead = 0
      this._fxWeights.macmiller = 0
      this._fxWeights.taflathos = 0
      this._fxWeights.activemember = 0
      this._fxWeights.kendrick = 0
      if (this.exitMusicMesh) this.exitMusicMesh.visible = false
      if (this.mysteronsMesh) this.mysteronsMesh.visible = false
      if (this.massiveAttackMesh) this.massiveAttackMesh.visible = false
      if (this.jigsawMesh) this.jigsawMesh.visible = false
      if (this.diabloMesh) this.diabloMesh.visible = false
      if (this.tafLathosMesh) this.tafLathosMesh.visible = false
      if (this.activeMemberMesh) this.activeMemberMesh.visible = false
      if (this.humbleScene) this.humbleScene.hideImmediate()
      if (this.damnScene) this.damnScene.hideImmediate()
      if (this.ferrymanMesh) this.ferrymanMesh.visible = false
      if (this.balloonMesh) this.balloonMesh.visible = false
    }
  }

  setSceneViewOpen(enabled) {
    this.sceneViewOpen = !!enabled
  }

  // Switch & restart the twilight window animation + bespoke lyric-inspired sky effect!
  setJukeboxVisual(visualKey, effectKey = null) {
    const valid = visualKey === 'exitmusic'
      ? 'exitmusic'
      : this.jukeboxSpecs?.[visualKey]
        ? visualKey
        : 'balloonerism'
    this.jukeboxVisualKey = valid
    this.jukeboxEffectKey = effectKey || (valid === 'balloonerism' ? 'none' : valid)
    this.jukeboxVisualStart = this._elapsed
    if (this.jukeboxEffectKey === 'exitmusic') {
      this.exitSeqElapsed = 0
      this.ferrymanU = 0.28
      this.ferrymanPitch = 0
    }
    if (valid !== 'exitmusic') {
      this._applyJukeboxVisualSpec(valid)
    }
  }

  setExitMusicTime(sec = 0) {
    this.exitMusicTime = Math.max(0, sec)
  }

  // Mount the bespoke Exit Music lyric-wall & beating-heart 2D canvas strictly BEHIND the window mullions & curtains!
  setExitMusicCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.exitMusicTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.4) // Behind walls/mullions (-2.2) & curtains (-1.92), in front of sky (-4.5)!
    mesh.visible = false
    this.scene.add(mesh)
    this.exitMusicMesh = mesh
    this._layoutRoomAndArt()
  }

  markExitMusicDirty(visible) {
    if (!this.exitMusicMesh || !this.exitMusicTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.exitMusicMesh.visible = show
    if (show) this.exitMusicTex.needsUpdate = true
  }

  // Mount the bespoke Portishead "Mysterons" anaglyph noir glitch 2D canvas strictly BEHIND mullions & curtains!
  setMysteronsCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.mysteronsTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.85) // Strictly BEHIND Beth (-3.6), mullions (-2.2) & curtains (-1.92), right over the spinning sun (-4.5)!
    mesh.visible = false
    this.scene.add(mesh)
    this.mysteronsMesh = mesh
    this._layoutRoomAndArt()
  }

  markMysteronsDirty(visible) {
    if (!this.mysteronsMesh || !this.mysteronsTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.mysteronsMesh.visible = show
    if (show) this.mysteronsTex.needsUpdate = true
  }

  // Mount the bespoke Massive Attack "Protection" dark-warm fever-dream animation BEHIND mullions & curtains!
  setMassiveAttackCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.massiveAttackTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.34) // Behind walls/mullions (-2.2) & curtains (-1.92), in front of sky (-4.5)!
    mesh.visible = false
    this.scene.add(mesh)
    this.massiveAttackMesh = mesh
    this._layoutRoomAndArt()
  }

  markMassiveAttackDirty(visible) {
    if (!this.massiveAttackMesh || !this.massiveAttackTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.massiveAttackMesh.visible = show
    if (show) this.massiveAttackTex.needsUpdate = true
  }

  setMassiveSplit(split = 0) {
    this.massiveSplit = Math.max(0, Math.min(1, split))
  }

  setMysteronsScratch(angle = 0, energy = 0) {
    this.mystScratchAngle = angle
    this.mystScratchEnergy = Math.max(0, Math.min(1, energy))
  }

  // Mount the bespoke Radiohead "Jigsaw Falling Into Place" 4-chapter mini-scene strictly BEHIND mullions & curtains!
  setJigsawCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.jigsawTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.32) // Strictly behind mullions (-2.2) & curtains (-1.92)!
    mesh.visible = false
    this.scene.add(mesh)
    this.jigsawMesh = mesh
    this._layoutRoomAndArt()
  }

  markJigsawDirty(visible) {
    if (!this.jigsawMesh || !this.jigsawTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.jigsawMesh.visible = show
    if (show) this.jigsawTex.needsUpdate = true
  }

  setJigsawChapters(ch2 = 0, ch3 = 0, ch4 = 0) {
    this.jigsawCh2 = Math.max(0, Math.min(1, ch2))
    this.jigsawCh3 = Math.max(0, Math.min(1, ch3))
    this.jigsawCh4 = Math.max(0, Math.min(1, ch4))
  }

  // Mount the bespoke Mac Miller "Diablo" (Balloonerism Doggy Bad-Dream) 2D canvas strictly BEHIND mullions & curtains!
  setDiabloCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.diabloTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.30) // Behind mullions (-2.2) & curtains (-1.92), in front of Balloonerism head (-3.6)!
    mesh.visible = false
    this.scene.add(mesh)
    this.diabloMesh = mesh
    this._layoutRoomAndArt()
  }

  markDiabloDirty(visible) {
    if (!this.diabloMesh || !this.diabloTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.diabloMesh.visible = show
    if (show) this.diabloTex.needsUpdate = true
  }

  setDiabloDream(storm = 0, flash = 0, victory = 0) {
    this.diabloDream = Math.max(0, Math.min(1, storm))
    this.diabloFlash = Math.max(0, Math.min(1, flash))
    this.diabloVictory = Math.max(0, Math.min(1, victory))
  }

  // Mount the bespoke Solti ft. Taf Lathos "Me Lene Zoi" Tree of Life 4-Epoch 2D canvas strictly BEHIND mullions & curtains!
  setTafLathosCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.tafLathosTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.31) // Behind mullions (-2.2) & curtains (-1.92)!
    mesh.visible = false
    this.scene.add(mesh)
    this.tafLathosMesh = mesh
    this._layoutRoomAndArt()
  }

  markTafLathosDirty(visible) {
    if (!this.tafLathosMesh || !this.tafLathosTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.tafLathosMesh.visible = show
    if (show) this.tafLathosTex.needsUpdate = true
  }

  setTafLathosEpoch(seasonCycle = 0, veinPulse = 0, rainWeight = 0) {
    this.tafSeason = seasonCycle
    this.tafPulse = Math.max(0, Math.min(1, veinPulse))
    this.tafRain = Math.max(0, Math.min(1, rainWeight))
  }

  // Mount the bespoke Active Member ("Άστεγη Μπαλάντα" — FIERA -> Μέρες Παράξενες) darkwave 2D canvas strictly BEHIND mullions & curtains!
  setActiveMemberCanvas(canvas) {
    if (!canvas) return
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.activeMemberTex = tex

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -3.305) // Behind mullions (-2.2) & curtains (-1.92)!
    mesh.visible = false
    this.scene.add(mesh)
    this.activeMemberMesh = mesh
    this._layoutRoomAndArt()
  }

  markActiveMemberDirty(visible) {
    if (!this.activeMemberMesh || !this.activeMemberTex) return
    const show = Boolean(visible) && !this.curtainsForcedOpen
    this.activeMemberMesh.visible = show
    if (show) this.activeMemberTex.needsUpdate = true
  }

  setActiveMemberLights(flare = 0, crimson = 0) {
    this.activeFlare = Math.max(0, Math.min(1, flare))
    this.activeCrimson = Math.max(0, Math.min(1, crimson))
  }

  setKendrickState(isActive, songSec = 0, beatEnergy = 0) {
    if (!this.humbleScene) return
    this.humbleScene.update({
      isActive: Boolean(isActive) && !this.curtainsForcedOpen,
      songSec,
      beatEnergy,
    })
  }

  resetKendrick() {
    this.humbleScene?.reset()
  }

  setKendrickDebugTime(sec) {
    this.humbleScene?.setDebugTime(sec)
  }

  setDamnState(isActive, partIndex = 0, songSec = 0, beatEnergy = 0) {
    if (!this.damnScene) return
    this.damnScene.update({
      isActive: Boolean(isActive) && !this.curtainsForcedOpen,
      partIndex,
      songSec,
      beatEnergy,
    })
  }

  resetDamn(partIndex = 0) {
    this.damnScene?.reset(partIndex)
  }

  setHoveredWallArt(id) {
    this.hoveredWallArt = id || null
  }

  setActiveWallArt(id) {
    this.activeWallArt = id || null
  }

  getWallArtScreenRect(id) {
    const group = this.artFrames?.find((g) => g.userData.id === id)
    if (!group || !group.visible || !group.userData.outW || !group.userData.outH) {
      return { left: -9999, top: -9999, width: 0, height: 0, visible: false }
    }
    const cx = group.position.x
    const cy = group.position.y
    const hw = group.userData.outW * 0.52
    const hh = group.userData.outH * 0.52
    const tl = this._projectToScreen(cx - hw, cy + hh)
    const br = this._projectToScreen(cx + hw, cy - hh)
    return {
      left: Math.round(tl.x),
      top: Math.round(tl.y),
      width: Math.max(24, Math.round(br.x - tl.x)),
      height: Math.max(24, Math.round(br.y - tl.y)),
      visible: true,
    }
  }

  _projectToScreen(x, y) {
    const w = window.innerWidth
    const h = window.innerHeight
    const fx = (x - this.camera.left) / (this.camera.right - this.camera.left)
    const fy = 1 - (y - this.camera.bottom) / (this.camera.top - this.camera.bottom)
    return { x: fx * w, y: fy * h }
  }

  getWindowScreenRect() {
    const tl = this._projectToScreen(-this.winHalfW, WIN_TOP_Y)
    const br = this._projectToScreen(this.winHalfW, SILL_Y)
    const horizonWorldY = SILL_Y + (WIN_TOP_Y - SILL_Y) * 0.21
    const horizon = this._projectToScreen(0, horizonWorldY)
    return {
      left: tl.x,
      top: tl.y,
      width: Math.max(120, br.x - tl.x),
      height: Math.max(120, br.y - tl.y),
      horizonY: horizon.y - tl.y,
    }
  }

  // ==========================================================================
  // 1. PANORAMIC AEGEAN VISTA SHADER (Twilight Sky, Retro-Cut Glowing Sun,
  //    Cycladic Island Silhouettes with Village Lights, Calm Rippling Sea)
  // ==========================================================================
  _buildAegeanVista() {
    const geo = new THREE.PlaneGeometry(1, 1)
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAspect: { value: 1.8 },
        uRetro: { value: 0.0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uSkyTop: { value: new THREE.Color(THEMES[0].skyTop) },
        uSkyMid: { value: new THREE.Color(THEMES[0].skyMid) },
        uSkyHorizon: { value: new THREE.Color(THEMES[0].skyHorizon) },
        uSunCore: { value: new THREE.Color(THEMES[0].sunCore) },
        uSunEdge: { value: new THREE.Color(THEMES[0].sunEdge) },
        uSeaDeep: { value: new THREE.Color(THEMES[0].seaDeep) },
        uSeaLit: { value: new THREE.Color(THEMES[0].seaLit) },
        uAccent: { value: new THREE.Color(THEMES[0].accent) },
        uSunBeat: { value: 0.0 },
        uBeatColor: { value: new THREE.Color(THEMES[0].sunEdge) },
        uBeatColor2: { value: new THREE.Color(THEMES[0].accent) },
        uBeatPhase: { value: 0.0 },
        // Bespoke lyric-inspired track atmosphere cross-fade weights:
        // A: (macmiller/Diablo, taflathos/Me Lene Zoi, activemember/Astegi Balanta, portishead/Mysterons)
        // B: (massiveattack/Live With Me, kendrick/HUMBLE., jcole/cLOUDs, nickwaterhouse/Thought & Act)
        // uFxStarburster: Fontaines D.C. — Starburster (Romance Supernova Fever Dream!)
        uFxWeightsA: { value: new THREE.Vector4(0, 0, 0, 0) },
        uFxWeightsB: { value: new THREE.Vector4(0, 0, 0, 0) },
        uFxStarburster: { value: 0.0 },
        uFxRadiohead: { value: 0.0 },
        uFxExitMusic: { value: 0.0 },
        uExitTime: { value: 0.0 },
        uExitChoir: { value: 0.0 },
        uExitClimax: { value: 0.0 },
        uExitWave: { value: 0.0 },
        uExitWavePhase: { value: 0.0 },
        uMassiveSplit: { value: 0.0 },
        uMystScratchAngle: { value: 0.0 },
        uMystScratchEnergy: { value: 0.0 },
        uJigsawCh2: { value: 0.0 },
        uJigsawCh3: { value: 0.0 },
        uJigsawCh4: { value: 0.0 },
        uDiabloDream: { value: 0.0 },
        uDiabloFlash: { value: 0.0 },
        uDiabloVictory: { value: 0.0 },
        uTafSeason: { value: 0.0 },
        uTafPulse: { value: 0.0 },
        uTafRain: { value: 0.0 },
        uActiveFlare: { value: 0.0 },
        uActiveCrimson: { value: 0.0 },
        uHumbleCathedral: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uAspect;
        uniform float uRetro;
        uniform vec2 uMouse;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyMid;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunCore;
        uniform vec3 uSunEdge;
        uniform vec3 uSeaDeep;
        uniform vec3 uSeaLit;
        uniform vec3 uAccent;
        uniform float uSunBeat;
        uniform vec3 uBeatColor;
        uniform float uMullionVis;
        uniform vec3 uBeatColor2;
        uniform float uBeatPhase;
        uniform vec4 uFxWeightsA;
        uniform vec4 uFxWeightsB;
        uniform float uFxStarburster;
        uniform float uFxRadiohead;
        uniform float uFxExitMusic;
        uniform float uExitTime;
        uniform float uExitChoir;
        uniform float uExitClimax;
        uniform float uExitWave;
        uniform float uExitWavePhase;
        uniform float uMassiveSplit;
        uniform float uMystScratchAngle;
        uniform float uMystScratchEnergy;
        uniform float uJigsawCh2;
        uniform float uJigsawCh3;
        uniform float uJigsawCh4;
        uniform float uDiabloDream;
        uniform float uDiabloFlash;
        uniform float uDiabloVictory;
        uniform float uTafSeason;
        uniform float uTafPulse;
        uniform float uTafRain;
        uniform float uActiveFlare;
        uniform float uActiveCrimson;
        uniform float uHumbleCathedral;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = p * 2.05 + vec2(13.2, 7.7);
            a *= 0.5;
          }
          return v;
        }

        // Layered Cycladic Aegean island ridge profile
        float islandHeight(float x) {
          // Left island massif (like Milos/Sifnos silhouette)
          float left = exp(-pow((x - 0.14) / 0.17, 2.0)) * 0.085
                     + exp(-pow((x - 0.03) / 0.10, 2.0)) * 0.065;
          // Right gentle Cycladic island ridge
          float right = exp(-pow((x - 0.86) / 0.18, 2.0)) * 0.095
                      + exp(-pow((x - 0.74) / 0.09, 2.0)) * 0.042;
          // Distant subtle low islet near left-mid
          float far = exp(-pow((x - 0.32) / 0.07, 2.0)) * 0.022;
          float ridge = max(max(left, right), far);
          // Subtle natural rocky ridgeline detail
          ridge += (noise(vec2(x * 26.0, 2.0)) - 0.5) * 0.014 * smoothstep(0.005, 0.03, ridge);
          return max(0.0, ridge);
        }

        void main() {
          // Smooth high-DPI vista by default; clean 8-bit pixel grid only when CRT mode is enabled
          vec2 res = vec2(220.0, 130.0);
          vec2 uv = uRetro > 0.5 ? (floor(vUv * res) + 0.5) / res : vUv;

          // Strictly scoped to Portishead "Mysterons" mini-scene: subtle analog VHS horizontal slip on snares!
          float fxMyst = uFxWeightsA.w;
          float mystShear = 0.0;
          if (fxMyst > 0.005) {
            float mSnare = smoothstep(0.54, 0.92, uSunBeat);
            float mTick = floor(uTime * 10.0);
            float mRow = floor(uv.y * 30.0);
            float mRowHash = hash(vec2(mRow, mTick));
            float mSlice = step(0.88 - mSnare * 0.12, mRowHash) * (hash(vec2(mRow + 17.3, mTick)) - 0.5) * (0.014 + mSnare * 0.026);
            mystShear = mSlice * fxMyst;
            uv.x = clamp(uv.x + mystShear, 0.001, 0.999);
          }

          // Subtle calm vista horizon (no jittery discrete grid shifting on mouse move)
          float px = uMouse.x * 0.008;
          float py = uMouse.y * 0.004;
          float horizon = 0.21;

          // Position glowing retro-cut sunset sun cleanly over the Aegean horizon so it shines clearly below the hero card!
          vec2 sunPos = vec2(0.5 + px * 0.5, horizon + 0.105 + py * 0.4);
          vec2 sunDelta = (uv - sunPos) * vec2(uAspect, 1.0);
          float sunDist = length(sunDelta);

          vec3 col;

          if (uv.y >= horizon) {
            // === SERENE COSMIC AEGEAN TWILIGHT SKY ===
            float h = clamp((uv.y - horizon) / (1.0 - horizon), 0.0, 1.0);
            float breath = 0.16 + uSunBeat * 0.84; // smooth organic sky-breathing floor + strong beat swell
            float fxMassSky = uFxWeightsB.x;
            float fxDiabloSky = uFxWeightsA.x;
            float fxTafSky = uFxWeightsA.y;
            float fxActiveSky = uFxWeightsA.z;
            float noMyst = (1.0 - fxMyst * 0.96) * (1.0 - fxMassSky * 0.92) * (1.0 - uFxRadiohead * 0.92) * (1.0 - fxDiabloSky * 0.94) * (1.0 - fxTafSky * 0.94) * (1.0 - fxActiveSky * 0.94); // Suppress generic nebulas ONLY during bespoke scenes!

            col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.45, h));
            col = mix(col, uSkyTop, smoothstep(0.40, 1.0, h));

            // 1. FLOWING BEAT-REACTIVE COSMIC NEBULA & AURORA RIBBONS (palette-connected, breathing in & out!)
            vec2 aUv = vec2(uv.x * uAspect, h);
            float warp1 = fbm(vec2(aUv.x * 1.45 + uTime * 0.022 + px * 1.5, h * 2.2 - uBeatPhase * 0.12));
            float warp2 = fbm(vec2(aUv.x * 2.35 - uTime * 0.018, h * 3.1 + warp1 * 1.4));

            // Two lush undulating aurora curtains sweeping across the upper twilight sky
            float ribbon1Y = 0.54 + 0.18 * sin(aUv.x * 1.9 + uTime * 0.14 + warp1 * 3.2);
            float ribbon1 = exp(-pow((h - ribbon1Y) / (0.19 + uSunBeat * 0.07), 2.0)) * (0.45 + 0.55 * warp2);
            float ribbon2Y = 0.72 + 0.14 * cos(aUv.x * 2.5 - uTime * 0.11 + warp2 * 2.8);
            float ribbon2 = exp(-pow((h - ribbon2Y) / (0.16 + uSunBeat * 0.06), 2.0)) * (0.42 + 0.58 * warp1);

            // Soft vertical aurora shimmer striations pulsing rhythmically with the beat
            float curtainRays = 0.58 + 0.42 * sin(aUv.x * 11.0 + warp1 * 5.0 - uBeatPhase * 2.2);
            float skyFade = smoothstep(0.08, 0.36, h) * smoothstep(1.04, 0.72, h);

            // Rich harmonious palette blends shifting gracefully on every beat
            vec3 auroraColA = mix(uBeatColor, uSunEdge, 0.32);
            vec3 auroraColB = mix(uBeatColor2, uAccent, 0.38);
            float pulseA = 0.24 + uSunBeat * 0.48 * (0.65 + 0.35 * sin(uBeatPhase * 3.14159));
            float pulseB = 0.20 + uSunBeat * 0.44 * (0.65 + 0.35 * cos(uBeatPhase * 3.14159));

            col += auroraColA * ribbon1 * curtainRays * skyFade * pulseA * noMyst;
            col += auroraColB * ribbon2 * (1.15 - curtainRays * 0.45) * skyFade * pulseB * noMyst;

            // Subtle deep cosmic stardust nebula wash behind the stars
            float neb = smoothstep(0.32, 0.82, fbm(vec2(aUv.x * 2.1 - uTime * 0.01, h * 2.8 + 3.4)));
            col += mix(auroraColB, uSkyHorizon, 0.45) * neb * smoothstep(0.18, 0.78, h) * (0.10 + uSunBeat * 0.18) * noMyst;

            // 2. VOLUMETRIC BEAT-PULSING SOLAR GOD-RAYS fanning upward from the glowing sunset sun
            float rayAng = atan(sunDelta.y, sunDelta.x);
            float rayPattern = pow(0.5 + 0.5 * sin(rayAng * 9.0 + uTime * 0.18 + warp1 * 1.4), 2.4) * 0.65
                             + pow(0.5 + 0.5 * sin(rayAng * 15.0 - uTime * 0.12), 3.0) * 0.35;
            float rayAtten = exp(-sunDist * 1.65) * smoothstep(-0.08, 0.18, sunDelta.y);
            col += mix(uSunCore, uBeatColor, 0.48) * rayPattern * rayAtten * (0.09 + uSunBeat * 0.24) * noMyst;

            // Warm solar atmospheric glow (breathes & shifts gently across palette-connected harmonics on each beat!)
            // Smoothly cracks (3.0s..11.5s) & splits apart (11.5s..23.5s) in exact sync with Exit Music's acoustic intro
            // so the heart rises into center stage right on "WAKE FROM YOUR SLEEP" (0:23.5)!
            float emActiveSun = smoothstep(0.01, 0.25, uFxExitMusic);
            float emCrackP = smoothstep(3.0, 11.5, uExitTime) * emActiveSun;
            float emSplitRaw = smoothstep(11.5, 23.5, uExitTime) * emActiveSun;
            float emSplitP = emSplitRaw * emSplitRaw * (3.0 - 2.0 * emSplitRaw);

            float beatHalo = 1.0 + uSunBeat * 0.62;
            float mie = (exp(-sunDist * (2.4 - uSunBeat * 0.45)) * 0.44 + exp(-sunDist * 6.8) * 0.36) * beatHalo;
            mie *= (1.0 - emSplitP * 0.68);
            vec3 beatTint = mix(mix(uSunEdge, uSunCore, 0.35), uBeatColor, 0.30 + uSunBeat * 0.28);
            col += beatTint * mie * (1.0 - fxMyst * 0.90) * (1.0 - fxDiabloSky * 0.97) * (1.0 - fxTafSky * 0.95) * (1.0 - fxActiveSky * 0.95);

            // Radiant arterial-crimson & moonlight breach leaking from inside the cracking sun!
            if (emCrackP > 0.005) {
              float breachCore = exp(-sunDist * (4.6 - emSplitP * 1.4)) * emCrackP * (1.0 - emSplitP * 0.55);
              vec3 breachCol = mix(vec3(0.96, 0.26, 0.32), vec3(0.76, 0.88, 1.0), emSplitP * 0.52);
              col += breachCol * breachCore * (0.42 + uSunBeat * 0.25);
            }

            // Subtle radial atmospheric light wave expanding gracefully outward from the sun on each beat
            float ringWave = exp(-pow((sunDist - (0.21 + fract(uBeatPhase) * 0.58)) / 0.105, 2.0));
            col += mix(uBeatColor, uSunCore, 0.35) * ringWave * uSunBeat * 0.18 * smoothstep(0.0, 0.16, h) * noMyst;

            // Gentle drifting Mediterranean dusk clouds catching harmonic sky & aurora glow
            vec2 cuv = vec2(uv.x * 3.8 + uTime * 0.008 + px, uv.y * 5.2);
            float cl = fbm(cuv);
            float cloudBand = smoothstep(0.46, 0.78, cl) * smoothstep(0.04, 0.25, h) * smoothstep(0.92, 0.45, h);
            vec3 cloudCol = mix(uSkyHorizon * 1.15, mix(uSunCore, uBeatColor, 0.42), exp(-sunDist * 2.1) * (0.62 + uSunBeat * 0.36));
            col = mix(col, cloudCol, cloudBand * 0.26 * noMyst);

            // =========================================================================
            // 2B. BESPOKE LYRIC-INSPIRED TRACK ATMOSPHERES (smooth cross-fade on BPM!)
            // =========================================================================
            float fxDiablo       = uFxWeightsA.x;
            float fxTafLathos    = uFxWeightsA.y;
            float fxActiveMember = uFxWeightsA.z;
            float fxPortishead   = uFxWeightsA.w;
            float fxMassive      = uFxWeightsB.x;
            float fxKendrick     = uFxWeightsB.y;
            float fxJCole        = uFxWeightsB.z;
            float fxWaterhouse   = uFxWeightsB.w;

            // [1] MAC MILLER — "DIABLO" (BLINKINK STOP-MOTION PITCH-BLACK STARRY COSMOS!):
            //     Deep velvet-black miniature studio night sky with crisp silver stars, subtle smoky
            //     chiaroscuro clouds lit by storm lightning / heroic bark flashes -> warm victory dawn!
            if (fxDiablo > 0.005) {
              vec2 dUv = vec2(uv.x * 2.5 + uTime * 0.022, h * 2.4 - uTime * 0.010);
              float dn1 = fbm(dUv);
              float dn2 = fbm(dUv * 2.1 + vec2(dn1 * 1.5, -dn1 * 1.1) - vec2(uTime * 0.018, 0.0));
              float stormBillow = smoothstep(0.32, 0.84, dn1 * 0.52 + dn2 * 0.48);
              // Pitch-black stop-motion velvet cosmos (exact Blinkink GIF contrast!)
              vec3 cosmosBase = mix(vec3(0.014, 0.016, 0.026), vec3(0.032, 0.024, 0.038), uDiabloVictory * 0.65);
              vec3 smokeTone  = mix(vec3(0.065, 0.088, 0.118), vec3(0.24, 0.16, 0.11), uDiabloVictory * 0.78);
              vec3 dreamSky = mix(cosmosBase, smokeTone, stormBillow * (0.28 + uDiabloDream * 0.48 + uDiabloVictory * 0.30));
              // Warm amber-gold victory glow rising gently along the lower horizon after the monsters collapse!
              float winGlow = exp(-pow((h - 0.14) / 0.28, 2.0)) * (0.45 + 0.55 * dn2);
              dreamSky += vec3(0.86, 0.52, 0.20) * winGlow * (0.14 + uSunBeat * 0.18 + uDiabloVictory * 0.58);
              // Blinding storm lightning / golden sonic bark flash illuminating the dark smoke!
              dreamSky += mix(vec3(0.68, 0.84, 1.0), vec3(1.0, 0.84, 0.48), 0.55) * stormBillow * uDiabloFlash * 0.85;
              col = mix(col, dreamSky, fxDiablo * 0.96);
            }

            // [2] SOLTI ft. TAF LATHOS & ASARKOS — "ME LENE ZOI" (TREE OF LIFE 4-EPOCH LIVING SKY!):
            //     Smoothly cycles across Winter Frost -> Spring Dawn -> Summer Golden Hour -> Autumn Rain Storm
            //     in exact sync with TafLathosScene's Tree of Life foliage & 88 BPM arterial vein heartbeat!
            if (fxTafLathos > 0.005) {
              float tPh = mod(uTafSeason, 4.0);
              float seg = floor(tPh);
              float sf = smoothstep(0.0, 1.0, fract(tPh));
              // 4 cohesive 35mm cinema epoch sky gradients (top -> horizon):
              // 0: Winter silver-indigo twilight | 1: Spring dawn cerulean-rose | 2: Summer golden Mediterranean | 3: Autumn copper storm dusk
              vec3 top0 = vec3(0.042, 0.068, 0.125); vec3 hor0 = vec3(0.24, 0.34, 0.48);
              vec3 top1 = vec3(0.14, 0.26, 0.44);    vec3 hor1 = vec3(0.68, 0.48, 0.46);
              vec3 top2 = vec3(0.10, 0.22, 0.38);    vec3 hor2 = vec3(0.84, 0.56, 0.28);
              vec3 top3 = vec3(0.075, 0.078, 0.115); vec3 hor3 = vec3(0.46, 0.24, 0.16);
              vec3 tTop = seg < 0.5 ? mix(top0, top1, sf) : seg < 1.5 ? mix(top1, top2, sf) : seg < 2.5 ? mix(top2, top3, sf) : mix(top3, top0, sf);
              vec3 tHor = seg < 0.5 ? mix(hor0, hor1, sf) : seg < 1.5 ? mix(hor1, hor2, sf) : seg < 2.5 ? mix(hor2, hor3, sf) : mix(hor3, hor0, sf);
              vec3 tafSky = mix(tHor, tTop, smoothstep(0.0, 0.88, h));

              // Layered drifting epoch clouds catching seasonal sun/moonlight
              vec2 tcUv = vec2(uv.x * 2.4 + uTime * (0.015 + uTafRain * 0.025), h * 2.5);
              float tcn = fbm(tcUv + vec2(fbm(tcUv * 1.8) * 0.8, 0.0));
              float tCloud = smoothstep(0.38, 0.80, tcn) * smoothstep(0.06, 0.35, h);
              vec3 cloudTint = mix(tHor * 1.25, vec3(0.22, 0.24, 0.30), uTafRain * 0.65);
              tafSky = mix(tafSky, cloudTint, tCloud * (0.28 + uTafRain * 0.32));

              // Soft warm arterial Tree-of-Life heartbeat glow pulsing behind the canopy on 88 BPM!
              float treeCoreDist = length((uv - vec2(0.47, horizon + 0.34)) * vec2(uAspect * 0.72, 1.0));
              tafSky += mix(tHor, vec3(1.0, 0.86, 0.56), 0.55) * exp(-treeCoreDist * 2.4) * (0.12 + uTafPulse * 0.24);
              col = mix(col, tafSky, fxTafLathos * 0.96);
            }

            // [3] ACTIVE MEMBER — "ΑΣΤΕΓΗ ΜΠΑΛΑΝΤΑ" (DARKWAVE LOW-BAP STAGE: FIERA -> ΜΕΡΕΣ ΠΑΡΑΞΕΝΕΣ):
            //     Brooding velvet obsidian-black & arterial blood-crimson billowing stage smoke lit by
            //     molten firelight & diagonal 78 BPM darkwave pulses (strictly isolated, zero disco!)
            if (fxActiveMember > 0.005) {
              vec3 amTop = vec3(0.022, 0.008, 0.012);
              vec3 amMid = vec3(0.078, 0.015, 0.020);
              vec3 amHor = vec3(0.165, 0.028, 0.026);
              vec3 amSky = mix(amHor, amMid, smoothstep(0.0, 0.45, h));
              amSky = mix(amSky, amTop, smoothstep(0.42, 0.96, h));

              // Billowing darkwave theater haze drifting upward in warm firelight
              vec2 amUv = vec2(uv.x * 2.6 + sin(uTime * 0.14) * 0.12, h * 2.2 - uTime * 0.085);
              float amN1 = fbm(amUv);
              float amN2 = fbm(amUv * 1.9 + vec2(amN1 * 1.1, -uTime * 0.05));
              float amSmoke = smoothstep(0.28, 0.84, amN2) * smoothstep(0.0, 0.28, h);
              vec3 amCrimson = mix(vec3(0.56, 0.05, 0.06), vec3(0.88, 0.42, 0.12), uActiveFlare * 0.55);
              amSky += amCrimson * amSmoke * (0.20 + uActiveCrimson * 0.24 + uSunBeat * 0.12);

              // Subtle golden-ember & crimson ambient glow aligned cleanly with the 3-pane triptych:
              //   Left pane (0.18): warm amber behind Μέρες Παράξενες skeleton
              //   Center pane (0.50): molten solar gold behind Flaming Barbed-Wire Sun & Sadahzinia
              //   Right pane (0.84): deep blood-crimson behind FIERA poster & glowing orb
              float leftSkelD = length((uv - vec2(0.18, horizon + 0.42)) * vec2(uAspect * 0.78, 1.0));
              amSky += vec3(0.76, 0.34, 0.12) * exp(-leftSkelD * 2.5) * (0.12 + uActiveFlare * 0.18);
              float sunStageD = length((uv - vec2(0.50, horizon + 0.58)) * vec2(uAspect * 0.82, 1.0));
              amSky += vec3(0.92, 0.46, 0.14) * exp(-sunStageD * 2.8) * (0.16 + uActiveFlare * 0.24);
              float postStageD = length((uv - vec2(0.84, horizon + 0.42)) * vec2(uAspect * 0.78, 1.0));
              amSky += vec3(0.62, 0.05, 0.07) * exp(-postStageD * 2.4) * (0.16 + uActiveCrimson * 0.22);

              col = mix(col, amSky, fxActiveMember * 0.96);
            }

            // [4] PORTISHEAD — "MYSTERONS" (EDITORIAL ANAGLYPH NOIR GLITCH MINI-SCENE):
            //     Smoky high-fashion steel-slate & charcoal noir backdrop, subtle diagonal
            //     chiaroscuro studio mist, fine vertical pixel-sort comb veil, and electric
            //     acid-cyan / crimson-red anaglyph glitch lighting (ZERO nebulas, ZERO HUD!)
            if (fxPortishead > 0.005) {
              vec3 noirTop = vec3(0.032, 0.042, 0.056);
              vec3 noirMid = vec3(0.088, 0.112, 0.132);
              vec3 noirHor = vec3(0.145, 0.182, 0.200);
              vec3 noirSky = mix(noirHor, noirMid, smoothstep(0.0, 0.52, h));
              noirSky = mix(noirSky, noirTop, smoothstep(0.44, 0.98, h));

              // Soft diagonal misty silver-slate studio light shafts (35mm projector beams sweeping gently on 82 BPM!)
              float diagLight = exp(-pow((uv.x - 0.56 + (h - 0.4) * 0.32) / 0.34, 2.0)) * smoothstep(0.02, 0.55, h);
              vec2 beamL = uv - vec2(0.18, 1.06);
              float bAngL = atan(beamL.y, beamL.x);
              float projL = exp(-pow((bAngL + 1.24 + sin(uTime * 0.26) * 0.14) / 0.16, 2.0)) * smoothstep(0.04, 0.52, h);
              vec2 beamR = uv - vec2(0.84, 1.06);
              float bAngR = atan(beamR.y, beamR.x);
              float projR = exp(-pow((bAngR + 1.92 - cos(uTime * 0.22) * 0.14) / 0.16, 2.0)) * smoothstep(0.04, 0.52, h);
              noirSky += vec3(0.14, 0.18, 0.20) * diagLight * (0.65 + uSunBeat * 0.35);
              noirSky += vec3(0.14, 0.86, 0.84) * projL * (0.09 + uSunBeat * 0.10);
              noirSky += vec3(0.92, 0.16, 0.26) * projR * (0.09 + uSunBeat * 0.10);

              // Expanding glitching anaglyph interference shock-rings rippling outward from the eclipsed sun on every beat!
              float mWaveP = fract(uBeatPhase * 0.5);
              float mRingR = 0.21 + mWaveP * 0.64;
              float ringCyan = exp(-pow((length(sunDelta + vec2(0.010, 0.0)) - mRingR) / 0.008, 2.0)) * (1.0 - mWaveP);
              float ringRed  = exp(-pow((length(sunDelta - vec2(0.010, 0.0)) - mRingR) / 0.008, 2.0)) * (1.0 - mWaveP);
              float ringComb = 0.55 + 0.45 * sin(vUv.x * 320.0);
              noirSky += vec3(0.14, 0.94, 0.90) * ringCyan * ringComb * (0.22 + uSunBeat * 0.34);
              noirSky += vec3(1.00, 0.14, 0.22) * ringRed  * ringComb * (0.24 + uSunBeat * 0.36);

              // Subtle fine vertical pixel-sort comb veil streaking smoothly through the dark mist
              float colId = floor(vUv.x * 165.0);
              float colRnd = hash(vec2(colId, 7.3));
              float combStripe = smoothstep(0.52, 0.96, sin(vUv.x * 420.0 + colRnd * 6.28)) * (0.048 + uSunBeat * 0.048);
              vec3 combCol = mix(vec3(0.76, 0.84, 0.88), mix(vec3(0.14, 0.94, 0.90), vec3(0.98, 0.14, 0.22), step(0.5, colRnd)), 0.42);
              noirSky += combCol * combStripe * smoothstep(0.04, 0.35, h);

              // Subtle split cyan/crimson atmospheric glow flanking the dark noir eclipse
              float leftAura = exp(-length((uv - (sunPos - vec2(0.055, -0.02))) * vec2(uAspect, 1.0)) * 3.8);
              float rightAura = exp(-length((uv - (sunPos + vec2(0.055, -0.02))) * vec2(uAspect, 1.0)) * 3.8);
              noirSky += vec3(0.12, 0.88, 0.86) * leftAura * (0.14 + uSunBeat * 0.16);
              noirSky += vec3(0.96, 0.14, 0.22) * rightAura * (0.14 + uSunBeat * 0.16);

              // Brief anaglyph chromatic flash along horizontal VHS slip lines
              float shearMag = clamp(abs(mystShear) * 48.0, 0.0, 1.0);
              noirSky += mix(vec3(0.14, 0.94, 0.90), vec3(0.98, 0.14, 0.22), step(0.0, mystShear)) * shearMag * 0.30;

              // Fine 35mm silver-halide noir film grain
              float nGrain = (hash(floor(vUv * vec2(340.0, 220.0)) + floor(uTime * 24.0) * 17.1) - 0.5) * 0.052;
              noirSky += vec3(nGrain);

              // Classic cinema outer vignette
              float nVig = smoothstep(0.42, 1.08, length((vUv - vec2(0.5, 0.5)) * vec2(1.14, 1.04)));
              noirSky *= (1.0 - nVig * 0.42);

              col = mix(col, noirSky, fxPortishead * 0.95);
            }

            // [5] MASSIVE ATTACK — "LIVE WITH ME" / "PROTECTION" (DARK-WARM FEVER-DREAM PSYCHEDELIC SKY!):
            //     Slow melting darkroom liquid-oil / warm oxblood-amber bad-dream folds,
            //     molten burnt-sienna & subtle sulfurous acid-ochre fever veins breathing on 91 BPM!
            //     (ZERO tacky rainbow mandalas, ZERO glitch — pure warm dark surreal cinema!)
            if (fxMassive > 0.005) {
              vec2 mP = vec2((uv.x - 0.5) * uAspect, h - 0.35);
              // Slow liquid-gel domain warping (molten oil-lamp / surreal cartoon fever sky!)
              float wA = fbm(mP * 2.1 + vec2(uTime * 0.055, -uTime * 0.042));
              float wB = fbm(mP * 3.0 + vec2(wA * 2.15 - uTime * 0.038, -wA * 1.75 + uTime * 0.048));
              float wC = fbm(mP * 4.4 + vec2(wB * 1.85, wA * 1.45 - uTime * 0.055));

              // Rich dark-warm palette: charred plum-black -> velvet oxblood -> molten burnt-amber -> acidic ochre-gold vein
              vec3 feverAbyss = vec3(0.055, 0.018, 0.028);
              vec3 feverBlood = vec3(0.28, 0.055, 0.068);
              vec3 feverAmber = vec3(0.78, 0.30, 0.10);
              vec3 feverAcid  = vec3(0.84, 0.68, 0.18);

              float fold1 = smoothstep(0.22, 0.82, wB);
              float fold2 = smoothstep(0.36, 0.86, wC);
              vec3 feverSky = mix(feverAbyss, feverBlood, smoothstep(0.0, 0.68, 1.0 - h * 0.65) * (0.45 + 0.55 * fold1));
              feverSky = mix(feverSky, feverAmber, fold2 * (0.34 + 0.36 * exp(-sunDist * 1.4)) * (0.78 + uSunBeat * 0.38));

              // Luminous molten acid-ochre & vermilion liquid fever veins snaking smoothly through the dark warm clouds!
              float vein = exp(-abs(wB - 0.54) * 18.0) * smoothstep(0.06, 0.45, h);
              float vein2 = exp(-abs(wC - 0.60) * 22.0) * smoothstep(0.10, 0.55, h);
              feverSky += mix(vec3(0.92, 0.28, 0.12), feverAcid, 0.48 + 0.52 * sin(wA * 6.0 + uTime * 0.45)) * vein * (0.36 + uSunBeat * 0.42);
              feverSky += feverAcid * vein2 * (0.20 + uSunBeat * 0.28);

              // Deep warm glowing hearth-fever bloom radiating behind the Protection figure & melting sun
              float warmCore = exp(-sunDist * (2.1 - uSunBeat * 0.38)) * 0.52;
              feverSky += mix(vec3(0.86, 0.24, 0.12), vec3(0.96, 0.58, 0.22), 0.5 + 0.5 * sin(uTime * 0.5)) * warmCore;

              // Vintage warm 16mm celluloid grain & moody dark-room edge vignette
              float fGrain = (hash(floor(vUv * vec2(280.0, 190.0)) + floor(uTime * 18.0) * 13.7) - 0.5) * 0.048;
              feverSky += vec3(fGrain * 1.15, fGrain * 0.85, fGrain * 0.65);
              float fVig = smoothstep(0.40, 1.08, length((vUv - vec2(0.5, 0.46)) * vec2(1.12, 1.02)));
              feverSky *= (1.0 - fVig * 0.48);

              // CHAPTER 2 SPLIT-SCREEN TRANSITION ("Live With Me" Twin Figures):
              // Organic painted vertical split down x = 0.5 -> Dark Warm Ochre/Amber (Left) vs Deep Verdigris-Teal/Cobalt (Right)!
              if (uMassiveSplit > 0.005) {
                float seamWave = (fbm(vec2(h * 5.2 - uTime * 0.14, 3.7)) - 0.5) * 0.065;
                float rightSide = smoothstep(0.47 + seamWave, 0.53 + seamWave, uv.x);

                // Left half: warm smoky raw-umber / charred ivory / glowing burnt-ochre painterly wash
                vec3 splitLeft = mix(vec3(0.08, 0.042, 0.026), vec3(0.46, 0.24, 0.095), smoothstep(0.18, 0.82, wB));
                splitLeft += vec3(0.86, 0.42, 0.12) * exp(-length((uv - vec2(0.32, 0.62)) * vec2(uAspect, 1.0)) * 2.5) * (0.34 + uSunBeat * 0.26);

                // Right half: dark hypnotic verdigris-teal / midnight-cerulean / bruised electric-indigo wash
                float wCool = fbm(vec2(uv.x * 3.2 - uTime * 0.05, h * 3.6 + uTime * 0.06));
                vec3 splitRight = mix(vec3(0.025, 0.078, 0.095), vec3(0.14, 0.40, 0.44), smoothstep(0.18, 0.85, wCool));
                splitRight += vec3(0.24, 0.56, 0.72) * exp(-length((uv - vec2(0.68, 0.62)) * vec2(uAspect, 1.0)) * 2.5) * (0.32 + uSunBeat * 0.26);

                vec3 splitCol = mix(splitLeft, splitRight, rightSide);
                // Luminous electric-indigo & warm-ivory liquid paint bleed right down the center seam!
                float seamDist = abs(uv.x - (0.5 + seamWave));
                float seamGlow = exp(-seamDist * 26.0);
                splitCol += mix(vec3(0.28, 0.26, 0.98), vec3(0.92, 0.90, 0.86), exp(-seamDist * 65.0)) * seamGlow * (0.45 + uSunBeat * 0.35);
                splitCol += vec3(fGrain);
                splitCol *= (1.0 - fVig * 0.36);

                feverSky = mix(feverSky, splitCol, uMassiveSplit);
              }

              col = mix(col, feverSky, fxMassive * 0.94);
            }

            // [6] KENDRICK LAMAR — "HUMBLE.":
            //     Seismic 808 bass shockwave rings slamming outward on every 75 BPM downbeat
            //     + blazing ascending firestorm sparks & golden solar heat-corona flares!
            if (fxKendrick > 0.005) {
              // Double seismic bass shockwave slamming outward from behind Kendrick's flaming crown
              float sw1 = exp(-pow((sunDist - (0.19 + fract(uBeatPhase) * 0.72)) / (0.028 + uSunBeat * 0.022), 2.0));
              float sw2 = exp(-pow((sunDist - (0.19 + fract(uBeatPhase + 0.5) * 0.72)) / 0.022, 2.0)) * 0.55;
              vec3 fireGold = mix(vec3(1.0, 0.48, 0.14), uSunCore, 0.52);
              col += mix(fireGold, uBeatColor, 0.35) * (sw1 + sw2) * fxKendrick * (0.28 + uSunBeat * 0.65) * smoothstep(0.0, 0.14, h);

              // Fierce solar corona flare rays intensifying on every piano/808 hit
              float kAng = atan(sunDelta.y, sunDelta.x);
              float kFlare = pow(0.5 + 0.5 * sin(kAng * 14.0 - uTime * 0.9 + fbm(sunDelta * 4.0) * 2.5), 3.0);
              col += fireGold * kFlare * exp(-sunDist * 2.2) * fxKendrick * (0.18 + uSunBeat * 0.52);

              // Rising firestorm sparks swirling swiftly upward from the horizon
              for (int s = 0; s < 12; s++) {
                float fs = float(s);
                float sp = fract(uTime * (0.18 + 0.07 * fract(fs * 0.618)) + fs * 0.091);
                float sCyc = floor(uTime * (0.18 + 0.07 * fract(fs * 0.618)) + fs * 0.091);
                float sx = 0.14 + 0.72 * hash(vec2(fs * 19.7, sCyc * 29.3)) + sin(sp * 8.5 + fs * 2.2) * 0.032;
                float sy = horizon + 0.01 + sp * 0.80;
                float sd = length((uv - vec2(sx, sy)) * vec2(uAspect, 1.0));
                float spark = exp(-sd * 135.0) * 1.55 + exp(-sd * 36.0) * 0.28;
                float sFade = smoothstep(0.0, 0.09, sp) * smoothstep(1.0, 0.55, sp);
                col += mix(vec3(1.0, 0.42, 0.12), uSunCore, fract(fs * 0.41)) * spark * sFade * fxKendrick * (0.65 + uSunBeat * 0.55) * (1.0 - uHumbleCathedral);
              }
              if (uHumbleCathedral > 0.005) {
                col = mix(col, vec3(0.015, 0.022, 0.026), uHumbleCathedral * 0.96);
              }
            }

            // [7] J. COLE — "cLOUDs":
            //     SWARMING COSMIC CLOUD-NEBULA VORTEX AROUND THE SUN & SCENE!
            //     Billowing volumetric clouds orbiting the sun & surrounding the panoramic window,
            //     pulsing on the 85 BPM beat & shifting harmoniously across the scene's twilight palette!
            float cloudSwarmVeil = 0.0;
            vec3 cloudSwarmVeilCol = uSunCore;
            if (fxJCole > 0.005) {
              float cAng = atan(sunDelta.y, sunDelta.x);
              float cRad = sunDist;

              // Dual counter-swirling vortex UV fields orbiting smoothly around the sun
              float swA = -uTime * 0.22 - cRad * 2.25;
              mat2 rotA = mat2(cos(swA), -sin(swA), sin(swA), cos(swA));
              vec2 pA = rotA * sunDelta;
              float nA = fbm(pA * 3.1 + vec2(uTime * 0.08, -uTime * 0.05));

              float swB = uTime * 0.13 - cRad * 1.45;
              mat2 rotB = mat2(cos(swB), -sin(swB), sin(swB), cos(swB));
              vec2 pB = rotB * sunDelta;
              float nB = fbm(pB * 4.6 + vec2(nA * 1.9, -nA * 1.4) + vec2(-uTime * 0.06, uTime * 0.07));

              // Layered billowing volumetric cloud density (swarming core around sun + surrounding sky banks)
              float puff = smoothstep(0.30, 0.78, nA * 0.52 + nB * 0.48);
              float fineWisp = smoothstep(0.42, 0.85, nB);
              float solarRing = exp(-pow((cRad - (0.31 + uSunBeat * 0.06)) / 0.28, 2.0));
              float surroundMask = smoothstep(0.16, 0.78, length((uv - vec2(0.5, 0.44)) * vec2(1.12, 0.95)));
              float cloudMask = clamp(solarRing * (0.68 + 0.52 * puff) + surroundMask * puff * 0.72 + fineWisp * 0.26, 0.0, 1.0);
              cloudMask *= smoothstep(0.0, 0.14, h);

              // Flowing BPM-synced palette color waves cycling across the swirling cloud arms!
              float colWave1 = 0.5 + 0.5 * sin(cAng * 2.0 - uTime * 0.42 + cRad * 4.2 - uBeatPhase * 3.14159 + nA * 2.4);
              float colWave2 = 0.5 + 0.5 * cos(cAng * 3.0 + uTime * 0.31 - cRad * 3.1 + uBeatPhase * 3.14159 + nB * 2.2);
              vec3 nebPalA = mix(uBeatColor, uSunEdge, 0.36);
              vec3 nebPalB = mix(uBeatColor2, uAccent, 0.44);
              vec3 nebPalC = mix(uSkyHorizon, uSunCore, 0.58);
              vec3 nebCloudCol = mix(nebPalA, nebPalB, colWave1);
              nebCloudCol = mix(nebCloudCol, nebPalC, colWave2 * 0.52);

              // Deep sculpted twilight cloud under-shadow + luminous backlit golden/palette rim on beat!
              vec3 deepCloud = mix(uSkyTop * 0.85, nebPalB * 0.55, 0.45);
              float rimLit = smoothstep(0.32, 0.82, nB) * (0.45 + 0.55 * exp(-cRad * 1.45));
              vec3 litCloud = mix(deepCloud, nebCloudCol * (0.92 + uSunBeat * 0.55), smoothstep(0.18, 0.78, puff));
              litCloud += mix(uSunCore, uBeatColor, 0.45) * rimLit * (0.38 + uSunBeat * 0.52);

              // Blend billowing nebula clouds richly into the sky + additive cosmic nebula glow
              float strength = fxJCole * (0.58 + uSunBeat * 0.26);
              col = mix(col, litCloud, clamp(cloudMask * strength * 0.82, 0.0, 0.84));
              col += nebCloudCol * solarRing * fineWisp * fxJCole * (0.28 + uSunBeat * 0.44);

              // Save translucent swirling wisp to drape softly over the sun's outer rim
              cloudSwarmVeil = smoothstep(0.46, 0.82, nB) * smoothstep(0.06, 0.22, cRad) * fxJCole;
              cloudSwarmVeilCol = mix(uSunCore, nebCloudCol, 0.55);
            }

            // [8] NICK WATERHOUSE — "THOUGHT & ACT" (Vintage 45-RPM Vinyl Grooves & Plucked Archtop Strings):
            //     Concentric spinning 45-RPM vinyl record grooves with a rotating specular amber sheen
            //     framing the glowing sun + 6 delicate luminous guitar strings vibrating on the 96 BPM pocket
            //     + warm vintage jazz-club spotlight cone!
            if (fxWaterhouse > 0.005) {
              // Spinning vintage 45-RPM vinyl groove ring around the sun with rotating specular sheen
              float vRad = sunDist;
              float vAng = atan(sunDelta.y, sunDelta.x);
              float vinylBand = smoothstep(0.20, 0.25, vRad) * smoothstep(0.58, 0.44, vRad);
              float grooves = pow(0.5 + 0.5 * sin(vRad * 215.0 - uTime * 2.2), 3.0);
              float specSheen = pow(abs(cos(vAng * 2.0 - uTime * 0.42)), 4.0) * 0.85 + 0.15;
              vec3 vinylGold = mix(uSunEdge, uSunCore, 0.55 + uSunBeat * 0.30);
              col += vinylGold * grooves * vinylBand * specSheen * fxWaterhouse * (0.34 + uSunBeat * 0.36);

              // 6 delicate plucked archtop guitar strings vibrating across the twilight horizon on 96 BPM!
              for (int gs = 0; gs < 6; gs++) {
                float fgs = float(gs);
                float strY = 0.29 + fgs * 0.036;
                float pluckPhase = fract(uBeatPhase + fgs * 0.165);
                float pluckDecay = exp(-pluckPhase * 5.2);
                float vib = sin(uv.x * (18.0 + fgs * 4.5) + uTime * (16.0 + fgs * 3.0))
                          * sin(uv.x * 3.14159) * 0.0065 * pluckDecay * (0.65 + uSunBeat * 0.65);
                float sLine = exp(-abs(uv.y - (strY + vib)) * 310.0)
                            * smoothstep(0.05, 0.22, uv.x) * smoothstep(0.95, 0.78, uv.x);
                vec3 sCol = mix(uSunCore, uBeatColor, 0.32 + fgs * 0.06);
                col += sCol * sLine * fxWaterhouse * (0.28 + pluckDecay * 0.55);
              }

              // Warm 1950s tube-amp amber jazz-club spotlight sweeping softly from top-right
              vec2 nwSp = uv - vec2(0.76, 1.06);
              float nwAng = atan(nwSp.y, nwSp.x);
              float nwBeam = exp(-pow((nwAng + 1.88 + sin(uTime * 0.28) * 0.12) / 0.19, 2.0)) * smoothstep(0.0, 0.42, h);
              col += mix(vec3(1.0, 0.72, 0.38), uSunCore, 0.45) * nwBeam * fxWaterhouse * (0.16 + uSunBeat * 0.14);
            }

            // [9] FONTAINES D.C. — "STARBURSTER" (Dark, Brooding Post-Punk Night — ZERO Disco!):
            //     Deep obsidian dusk darkening, sparse razor-thin distant silver-white star-glints,
            //     and a dark restrained crimson-amber heartbeat rim along the horizon on 100 BPM.
            if (uFxStarburster > 0.005) {
              // Deepen & brood the outer twilight sky into dark Dublin night obsidian
              float darkEdge = smoothstep(0.16, 0.85, sunDist);
              col *= (1.0 - uFxStarburster * (0.20 + darkEdge * 0.34));

              // Subtle dark brooding crimson-amber panic-breath pulse tightly hugging the sun rim
              float darkPulse = exp(-pow((sunDist - (0.215 + uSunBeat * 0.025)) / 0.075, 2.0));
              col += vec3(0.72, 0.16, 0.22) * darkPulse * uFxStarburster * (0.18 + uSunBeat * 0.34);

              // 4 sparse, razor-thin distant silver-white pinhole star-glints flickering cleanly in the dark sky
              for (int sb = 0; sb < 4; sb++) {
                float fsb = float(sb);
                float spSpd = 0.22 + 0.06 * fract(fsb * 0.618);
                float sp = fract(uTime * spSpd + fsb * 0.257);
                float sCyc = floor(uTime * spSpd + fsb * 0.257);
                float bx = 0.14 + 0.72 * hash(vec2(fsb * 17.3, sCyc * 31.1));
                float by = 0.46 + 0.44 * hash(vec2(fsb * 41.7, sCyc * 13.9));
                vec2 bRel = (uv - vec2(bx, by)) * vec2(uAspect, 1.0);
                float bDist = length(bRel);
                float bAng = atan(bRel.y, bRel.x) + fsb * 0.4;
                float flashEnv = smoothstep(0.0, 0.05, sp) * exp(-sp * 4.2);
                // Crisp slender 4-point silver pinhole starburst (restrained, zero bloated neon rings!)
                float needle = pow(abs(cos(bAng * 2.0)), 38.0) * exp(-bDist / (0.025 + sp * 0.09));
                float core = exp(-bDist * 140.0) * 1.1;
                vec3 glintCol = mix(vec3(0.92, 0.88, 0.90), uSunCore, 0.45);
                col += glintCol * (core + needle * 0.72) * flashEnv * uFxStarburster * (0.55 + uSunBeat * 0.45);
              }
            }

            // [10] RADIOHEAD — "JIGSAW FALLING INTO PLACE" (4-CHAPTER CINEMATIC EVOLUTION):
            //      Ch1: Dark Stanley Donwood charcoal/ochre/vermilion handshake atmosphere
            //      Ch2: Dark painterly "In Rainbows" molten wax-pigment folds (same rich restraint as Massive Attack!)
            //      Ch3: Stark 16mm monochrome B&W noir rehearsal-room darkroom void
            //      Ch4: Archival Stanley Donwood pen-and-ink etched crosshatched sky
            if (uFxRadiohead > 0.005) {
              vec2 jP = vec2((uv.x - 0.5) * uAspect, h - 0.36);
              float jw1 = fbm(jP * 2.2 + vec2(uTime * 0.05, -uTime * 0.038));
              float jw2 = fbm(jP * 3.3 + vec2(jw1 * 2.0 - uTime * 0.04, -jw1 * 1.6 + uTime * 0.045));

              // Chapter 1: Deep Stanley Donwood charcoal split (subtle warm ochre left / muted vermilion right)
              vec3 ch1Base = mix(vec3(0.055, 0.052, 0.058), vec3(0.115, 0.105, 0.102), smoothstep(0.0, 0.72, 1.0 - h));
              float splitSide = smoothstep(0.32, 0.68, uv.x);
              vec3 ch1Tint = mix(vec3(0.24, 0.17, 0.07), vec3(0.24, 0.06, 0.05), splitSide);
              vec3 jigSky = ch1Base + ch1Tint * (0.28 + 0.32 * jw2) * (0.75 + uSunBeat * 0.35);

              // Chapter 2: Dark painterly In Rainbows wax-oil domain folds (obsidian + vermilion/saffron/emerald/cerulean!)
              if (uJigsawCh2 > 0.005) {
                vec3 irDark = vec3(0.038, 0.030, 0.042);
                vec3 irVerm = vec3(0.68, 0.16, 0.11);
                vec3 irGold = vec3(0.76, 0.46, 0.11);
                vec3 irEmer = vec3(0.12, 0.42, 0.31);
                vec3 irBlue = vec3(0.14, 0.27, 0.52);
                float band = fract(jw2 * 1.35 + uv.x * 0.45 - uTime * 0.035);
                vec3 irCol = mix(irVerm, irGold, smoothstep(0.05, 0.32, band));
                irCol = mix(irCol, irEmer, smoothstep(0.32, 0.62, band));
                irCol = mix(irCol, irBlue, smoothstep(0.62, 0.90, band));
                vec3 ch2Sky = mix(irDark, irCol, smoothstep(0.26, 0.84, jw1 * 0.55 + jw2 * 0.45) * (0.48 + uSunBeat * 0.24));
                // Luminous molten pigment vein snaking smoothly across the dark canvas
                float irVein = exp(-abs(jw2 - 0.52) * 18.0) * smoothstep(0.05, 0.45, h);
                ch2Sky += irCol * irVein * (0.38 + uSunBeat * 0.36);
                jigSky = mix(jigSky, ch2Sky, uJigsawCh2);
              }

              // Chapter 3: Stark 16mm B&W noir rehearsal-room shadow
              if (uJigsawCh3 > 0.005) {
                float mono = dot(jigSky, vec3(0.299, 0.587, 0.114));
                vec3 ch3Sky = vec3(0.035 + mono * 0.18);
                jigSky = mix(jigSky, ch3Sky, uJigsawCh3);
              }

              // Chapter 4: High-contrast etched archival monochrome sky
              if (uJigsawCh4 > 0.005) {
                float hatch = sin((uv.x * uAspect * 145.0 + uv.y * 190.0) + jw1 * 4.0);
                vec3 ch4Sky = mix(vec3(0.14), vec3(0.78, 0.76, 0.72), smoothstep(-0.35, 0.55, hatch) * (0.65 + 0.35 * (1.0 - h * 0.4)));
                jigSky = mix(jigSky, ch4Sky, uJigsawCh4);
              }

              // Fine 16mm film grain & cohesive cinema vignette
              float jGrain = (hash(floor(vUv * vec2(320.0, 210.0)) + floor(uTime * 20.0) * 19.3) - 0.5) * 0.055;
              jigSky += vec3(jGrain);
              float jVig = smoothstep(0.42, 1.10, length((vUv - vec2(0.5, 0.48)) * vec2(1.12, 1.02)));
              jigSky *= (1.0 - jVig * 0.42);

              col = mix(col, jigSky, uFxRadiohead * 0.94);
            }

            // [11] RADIOHEAD — "EXIT MUSIC (FOR A FILM)" (GRAND 35MM ANTHEMIC CINEMA SKY!!):
            //      Immediately grand & breathtaking from 0:01, swelling across 3 monumental acts:
            //      • Sweeping glacial-silver & warm-candlelight cathedral god-rays fanning across all 3 bays
            //      • Towering billowing moonlit celestial clouds framing the luminous eclipsed moon
            //      • Wide 35mm anamorphic moonlight horizon flare + drifting winter chill snow & rising embers
            //      • Act II (1:10+): Rising Mellotron choir light-columns & darkening majestic storm fronts
            //      • Act III (2:46+): Cathartic IMAX thunderstorm crescendo + branching silver sky lightning!
            if (uFxExitMusic > 0.005) {
              // 0. DARK ANTHEMIC CINEMA STORM NEBULA PALETTE (NO rainbow colors — strictly deep nocturnal OKC/Kid A cinema!)
              //    0: Abyssal Midnight Indigo -> 1: Storm-Bruised Slate Steel -> 2: Nocturnal Glacier Teal -> 3: Dark Oxblood Storm
              float nPh = fract(uTime * 0.018);
              vec3 palA0 = vec3(0.025, 0.065, 0.145); vec3 palB0 = vec3(0.16, 0.34, 0.54); // Abyssal Midnight Indigo
              vec3 palA1 = vec3(0.045, 0.055, 0.115); vec3 palB1 = vec3(0.24, 0.30, 0.44); // Storm-Bruised Slate Steel
              vec3 palA2 = vec3(0.020, 0.085, 0.125); vec3 palB2 = vec3(0.14, 0.36, 0.46); // Nocturnal Glacier Teal
              vec3 palA3 = vec3(0.095, 0.024, 0.052); vec3 palB3 = vec3(0.38, 0.11, 0.18); // Dark Oxblood Storm
              float seg = nPh * 4.0;
              float sf = smoothstep(0.0, 1.0, fract(seg));
              vec3 nebDark = seg < 1.0 ? mix(palA0, palA1, sf) : seg < 2.0 ? mix(palA1, palA2, sf) : seg < 3.0 ? mix(palA2, palA3, sf) : mix(palA3, palA0, sf);
              vec3 nebLit  = seg < 1.0 ? mix(palB0, palB1, sf) : seg < 2.0 ? mix(palB1, palB2, sf) : seg < 3.0 ? mix(palB2, palB3, sf) : mix(palB3, palB0, sf);
              // During Act III full-rage climax (2:50+), darken into tempestuous obsidian-indigo & silver-crimson storm clouds!
              nebDark = mix(nebDark, vec3(0.014, 0.024, 0.055), uExitClimax * 0.72);
              nebLit  = mix(nebLit,  vec3(0.34, 0.46, 0.62), uExitClimax * 0.58);

              // 1. Rich velvet midnight cinema sky grade — stays DARK & dramatic even at full storm peak!
              float lumaSky = dot(col, vec3(0.299, 0.587, 0.114));
              vec3 moonDark = mix(vec3(0.012, 0.020, 0.048), nebDark * 0.50, 0.60);
              vec3 moonMid  = mix(vec3(0.12, 0.22, 0.36), nebLit * 0.62, 0.48);
              vec3 moonHi   = mix(vec3(0.76, 0.86, 0.96), mix(uSunCore, nebLit, 0.35), 0.30);
              vec3 cinemaSky = mix(moonDark, moonMid, smoothstep(0.05, 0.55, lumaSky));
              cinemaSky = mix(cinemaSky, moonHi, smoothstep(0.50, 0.96, lumaSky));
              col = mix(col, cinemaSky, uFxExitMusic * (0.80 + uExitClimax * 0.14));

              // 2. TOWERING CHURNING STORM-CLOUD ANVIL BANKS (accelerates & darkens dynamically into a raging tempest!)
              float stormDrift = uExitWavePhase * (0.018 + uExitClimax * 0.028);
              vec2 emUv1 = vec2(uv.x * 2.35 - stormDrift, h * 2.25 + uTime * (0.009 + uExitClimax * 0.014));
              float emN1 = fbm(emUv1);
              float emN2 = fbm(emUv1 * 2.15 + vec2(emN1 * 1.75, -emN1 * 1.20) - vec2(uTime * (0.015 + uExitClimax * 0.032), 0.0));
              float emN3 = fbm(emUv1 * 3.4 - vec2(emN2 * 1.40, emN1 * 1.30) + vec2(0.0, uTime * 0.016));
              float emPuff = smoothstep(0.22, 0.78, emN1 * 0.48 + emN2 * 0.52);
              // Brooding storm clouds close in slightly more tightly during the raging climax while framing Thom cleanly!
              float emFrame = smoothstep(0.14 - uExitClimax * 0.05, 0.60, sunDist) * smoothstep(0.01, 0.22, h);
              vec3 emCloudShadow = mix(vec3(0.008, 0.013, 0.030), nebDark * 0.48, 0.65);
              vec3 emCloudSilver = mix(nebLit * 0.88, vec3(0.78, 0.86, 0.96), exp(-sunDist * 1.65) * 0.55);
              float emRim = smoothstep(0.42, 0.88, emN2) * (0.42 + 0.58 * exp(-sunDist * 1.30));
              float nebVein = exp(-abs(emN3 - 0.52) * 15.0) * emFrame;
              vec3 emCloudCol = mix(emCloudShadow, emCloudSilver * (0.72 + uSunBeat * 0.34 + uExitChoir * 0.16), emPuff);
              emCloudCol += mix(nebLit * 1.15, vec3(0.84, 0.92, 1.0), 0.55) * emRim * (0.28 + uSunBeat * 0.38 + uExitClimax * 0.42);
              emCloudCol += mix(nebLit, vec3(0.74, 0.18, 0.24), 0.22 + uExitClimax * 0.32) * nebVein * (0.20 + uSunBeat * 0.26 + uExitChoir * 0.14);
              col = mix(col, emCloudCol, clamp(emPuff * emFrame * uFxExitMusic * (0.72 + uExitChoir * 0.12 + uExitClimax * 0.16), 0.0, 0.92));

              // 3. SWEEPING CATHEDRAL MOONLIGHT GOD-RAYS + TWIN PIVOTING STORM SEARCH-BEAMS!
              float emAng = atan(sunDelta.y, sunDelta.x);
              float cathRay1 = pow(0.5 + 0.5 * sin(emAng * 7.0 + uTime * 0.10 + emN1 * 1.2), 3.6);
              float cathRay2 = pow(0.5 + 0.5 * cos(emAng * 13.0 - uTime * 0.07), 4.4);
              float cathEnv = exp(-sunDist * 1.15) * smoothstep(-0.08, 0.22, sunDelta.y);
              vec3 cathCol = mix(nebLit * 1.05, vec3(0.86, 0.92, 0.98), 0.48);
              col += cathCol * (cathRay1 * 0.65 + cathRay2 * 0.42) * cathEnv * uFxExitMusic * (0.30 + uSunBeat * 0.32 + uExitChoir * 0.20 + uExitClimax * 0.22);

              vec2 emSpL = uv - vec2(0.16, 1.08);
              float spAngL = atan(emSpL.y, emSpL.x);
              float emBeamL = exp(-pow((spAngL + 1.22 + sin(uTime * 0.22) * 0.16) / 0.18, 2.0)) * smoothstep(0.02, 0.48, h);
              vec2 emSpR = uv - vec2(0.84, 1.08);
              float spAngR = atan(emSpR.y, emSpR.x);
              float emBeamR = exp(-pow((spAngR + 1.92 - cos(uTime * 0.19) * 0.16) / 0.18, 2.0)) * smoothstep(0.02, 0.48, h);
              col += mix(nebLit, vec3(0.76, 0.88, 1.0), 0.52) * (emBeamL + emBeamR) * uFxExitMusic * (0.14 + uSunBeat * 0.16 + uExitChoir * 0.12 + uExitClimax * 0.16);

              // 4. RISING VERTICAL MELLOTRON CHOIR LIGHT-PILLARS ascending slowly out of the Aegean Sea!
              float choirPillars = pow(0.5 + 0.5 * sin(uv.x * uAspect * 5.2 + emN1 * 2.2 - uTime * 0.08), 3.8);
              float pillarFade = smoothstep(0.0, 0.32, h) * smoothstep(1.02, 0.48, h);
              col += mix(nebLit * 1.05, vec3(0.86, 0.94, 1.0), 0.42 + uSunBeat * 0.25)
                   * choirPillars * pillarFade * uFxExitMusic * (0.16 + uExitChoir * 0.26 + uExitClimax * 0.18 + uSunBeat * 0.16);

              // 5. WIDE 35MM ANAMORPHIC CINEMA LENS FLARE + LUMINOUS MOON HALO RING (crisp & dark-framed, ZERO milky blowout!)
              float anamY = exp(-abs(uv.y - sunPos.y) * (50.0 - uExitClimax * 12.0));
              float anamX = exp(-abs(uv.x - sunPos.x) * (2.05 - uExitClimax * 0.55));
              vec3 flareCol = mix(vec3(0.68, 0.86, 1.0), vec3(0.94, 0.96, 1.0), 0.35 + uExitClimax * 0.35);
              col += flareCol * anamY * anamX * uFxExitMusic * (0.38 + uExitChoir * 0.22 + uExitClimax * 0.34 + uSunBeat * 0.30);
              float moonHalo = exp(-pow((sunDist - (0.245 + uSunBeat * 0.02)) / 0.052, 2.0));
              col += vec3(0.70, 0.88, 1.0) * moonHalo * uFxExitMusic * (0.26 + uSunBeat * 0.28);

              // 6. DRIFTING WINTER SNOW (Act I/II) -> WIND-WHIPPED TORRENTIAL STORM RAIN (Act III Full Rage!)
              for (int ch = 0; ch < 14; ch++) {
                float fch = float(ch);
                float isWarm = step(11.0, fch); // 11 icy winter flakes + 3 faint warm candle embers
                float cSpd = 0.032 + 0.022 * fract(fch * 0.618);
                float cp = fract(uTime * cSpd + fch * 0.117);
                float cCyc = floor(uTime * cSpd + fch * 0.117);
                float cx = 0.06 + 0.88 * hash(vec2(fch * 19.1, cCyc * 23.7)) + sin(uTime * 0.48 + fch * 2.1) * 0.028;
                float cy = mix(0.99 - cp * 0.84, horizon + 0.03 + cp * 0.78, isWarm);
                float cd = length((uv - vec2(cx, cy)) * vec2(uAspect, 1.0));
                float mote = exp(-cd * 165.0) * 1.35 + exp(-cd * 42.0) * 0.24;
                float cFade = smoothstep(0.0, 0.12, cp) * smoothstep(1.0, 0.70, cp);
                vec3 mCol = mix(vec3(0.76, 0.90, 1.0), vec3(0.96, 0.72, 0.48), isWarm);
                col += mCol * mote * cFade * uFxExitMusic * (0.55 + uSunBeat * 0.28) * (1.0 - uExitClimax * 0.45);
              }
              // Wind-slashed diagonal storm rain curtains ripping across the night sky in Act II/III!
              float stormRainAmt = clamp(uExitChoir * 0.28 + uExitClimax * 0.95, 0.0, 1.0);
              if (stormRainAmt > 0.02) {
                vec2 rUv = vec2(uv.x * uAspect * 1.0 + uv.y * 0.42, uv.y);
                float rLane1 = pow(0.5 + 0.5 * sin(rUv.x * 78.0 + emN1 * 2.5), 10.0);
                float rDrop1 = smoothstep(0.35, 0.95, sin(rUv.y * 22.0 + uTime * (14.0 + uExitClimax * 10.0) + rUv.x * 11.0));
                float rLane2 = pow(0.5 + 0.5 * sin(rUv.x * 132.0 - emN2 * 3.0), 12.0);
                float rDrop2 = smoothstep(0.45, 0.96, sin(rUv.y * 34.0 + uTime * (20.0 + uExitClimax * 12.0) + rUv.x * 17.0));
                float rainVal = (rLane1 * rDrop1 * 0.75 + rLane2 * rDrop2 * 0.55) * smoothstep(0.02, 0.22, h);
                col += vec3(0.72, 0.86, 1.0) * rainVal * stormRainAmt * uFxExitMusic * (0.28 + uSunBeat * 0.36);
              }

              // 7. ACT II DISTANT SHEET RUMBLE + ACT III FULL-RAGE MULTI-BOLT SKY LIGHTNING & ILLUMINATED CLOUD UNDERBELLIES!
              float stormLit = clamp(uExitChoir * 0.22 + uExitClimax * 1.0, 0.0, 1.0);
              if (stormLit > 0.02) {
                // 2 Staggered Jagged Branching Lightning Lanes striking left & right storm clouds in sequence with drum/bass peaks!
                for (int lb = 0; lb < 2; lb++) {
                  float flb = float(lb);
                  float bRate = lb == 0 ? 1.45 : 1.92;
                  float boltCycle = floor(uTime * bRate + flb * 3.7);
                  float boltFrac = fract(uTime * bRate + flb * 3.7);
                  float boltDecay = exp(-boltFrac * 5.8);
                  float gate = smoothstep(0.38 - uExitClimax * 0.24, 0.76, hash(vec2(boltCycle, 7.13 + flb * 13.1)));
                  float boltTrig = gate * boltDecay * (0.45 + pow(uSunBeat, 1.15) * 0.85) * (lb == 0 ? uExitClimax : stormLit);
                  if (boltTrig > 0.015) {
                    float bx = lb == 0
                      ? (0.12 + 0.30 * hash(vec2(boltCycle * 11.7, 3.3)))
                      : (0.58 + 0.30 * hash(vec2(boltCycle * 17.3, 9.1)));
                    float zig = (fbm(vec2(uv.y * 16.0 + flb * 5.0, boltCycle * 4.7)) - 0.5) * 0.16
                              + sin(uv.y * 42.0 + boltCycle * 9.0) * 0.014;
                    float boltDist = abs(uv.x - (bx + zig));
                    float bolt = exp(-boltDist * 260.0) * 1.95 + exp(-boltDist * 42.0) * 0.48;
                    // Secondary jagged branch forking downward at mid-sky!
                    float forkY = smoothstep(0.68, 0.42, uv.y);
                    float forkDist = abs(uv.x - (bx + zig + (lb == 0 ? 0.075 : -0.075) * forkY));
                    float forkBolt = exp(-forkDist * 290.0) * 1.15 * smoothstep(0.72, 0.58, uv.y) * smoothstep(0.24, 0.46, uv.y);
                    float vMask = smoothstep(0.06, 0.34, h) * smoothstep(1.0, 0.84, h);
                    // Sheet-lightning cloud-core explosion lighting the dark anvil clouds from INSIDE!
                    float cFlash = exp(-length((uv - vec2(bx, 0.74)) * vec2(uAspect * 0.85, 1.0)) * 2.2) * (0.45 + emPuff * 1.15);
                    vec3 lCol = mix(vec3(0.72, 0.88, 1.0), vec3(0.96, 0.98, 1.0), smoothstep(0.2, 0.9, bolt + forkBolt));
                    col += lCol * ((bolt + forkBolt) * vMask * (lb == 0 ? 1.0 : uExitClimax) + cFlash * 0.85) * boltTrig * uFxExitMusic;
                  }
                }
              }

              // Deep dramatic 35mm storm cinema vignette framing the tempest!
              float cVig = smoothstep(0.44, 1.08, length((uv - vec2(0.5, 0.5)) * vec2(1.10, 1.04)));
              col *= (1.0 - cVig * uFxExitMusic * (0.34 + uExitClimax * 0.14));
            }

            // 3. TRUE CIRCULAR MULTI-LAYER TWINKLING STARFIELD (ZERO blocky square rectangles!)
            if (h > 0.20) {
              float starSkyMask = smoothstep(0.20, 0.62, h) * (1.0 - fxMyst * 0.88) * (1.0 - fxMassSky * 0.86) * (1.0 - uFxRadiohead * 0.88);

              // Layer A: Crisp bright hero stars with soft radial halo + subtle 4-point star glint
              vec2 g1 = vec2(uv.x * uAspect * 18.0, uv.y * 18.0);
              vec2 id1 = floor(g1);
              vec2 f1 = fract(g1) - 0.5;
              float r1 = hash(id1);
              if (r1 > 0.78) {
                vec2 off1 = (vec2(hash(id1 + 13.7), hash(id1 + 41.3)) - 0.5) * 0.62;
                vec2 d1 = f1 - off1;
                float dist1 = length(d1);
                float core1 = exp(-dist1 * dist1 * 185.0);
                float halo1 = exp(-dist1 * 11.0) * 0.26;
                // Delicate 4-point diffraction cross on the brightest stars
                float cross1 = (exp(-abs(d1.x) * 44.0) * exp(-abs(d1.y) * 9.0) + exp(-abs(d1.y) * 44.0) * exp(-abs(d1.x) * 9.0)) * 0.24 * smoothstep(0.88, 0.99, r1);
                float tw1 = 0.52 + 0.48 * sin(uTime * (1.4 + fract(r1 * 43.0) * 2.2) + r1 * 62.0);
                float beatSpark = 0.78 + breath * 0.55 * (0.5 + 0.5 * sin(uBeatPhase * 6.283 + r1 * 18.0));
                vec3 sCol1 = mix(vec3(0.96, 0.97, 1.0), mix(uSunCore, uBeatColor2, fract(r1 * 17.0)), 0.42);
                col += sCol1 * (core1 + halo1 + cross1) * tw1 * beatSpark * starSkyMask * 0.92;
              }

              // Layer B: Fine distant pinprick stardust breathing gently in the deep night sky
              vec2 g2 = vec2(uv.x * uAspect * 36.0, uv.y * 36.0);
              vec2 id2 = floor(g2);
              vec2 f2 = fract(g2) - 0.5;
              float r2 = hash(id2 + 97.1);
              if (r2 > 0.74) {
                vec2 off2 = (vec2(hash(id2 + 29.4), hash(id2 + 73.8)) - 0.5) * 0.66;
                float dist2 = length(f2 - off2);
                float dot2 = exp(-dist2 * dist2 * 260.0);
                float tw2 = 0.45 + 0.55 * sin(uTime * (1.8 + fract(r2 * 57.0) * 2.5) + r2 * 90.0);
                vec3 sCol2 = mix(vec3(0.90, 0.94, 1.0), uBeatColor, 0.35);
                col += sCol2 * dot2 * tw2 * (0.55 + uSunBeat * 0.45) * starSkyMask * 0.52;
              }

              // 4. DREAMLIKE SLOW-MO RAINING STARS gliding gracefully down through the Aegean twilight sky!
              // 6 staggered sparse streams with pinpoint luminous star heads + soft fading stardust tails
              vec2 rainDir = normalize(vec2(-0.24, -0.97)); // gentle slow-mo diagonal celestial drift
              vec2 rainPerp = vec2(-rainDir.y, rainDir.x);
              for (int k = 0; k < 6; k++) {
                float fk = float(k);
                float speed = 0.055 + 0.016 * fract(fk * 0.618 + 0.2); // silky slow-to-mid motion!
                float prog = fract(uTime * speed + fk * 0.173 + 0.09);
                float cycleId = floor(uTime * speed + fk * 0.173 + 0.09);
                // Fresh horizontal lane per cycle across the panoramic sky
                float startX = 0.10 + 0.82 * hash(vec2(fk * 17.3, cycleId * 31.7));
                float startY = 0.99;
                vec2 head = vec2(startX, startY) + rainDir * (prog * 0.88);
                vec2 rel = (uv - head) * vec2(uAspect, 1.0);
                float along = dot(rel, -rainDir);
                float perp = abs(dot(rel, rainPerp));
                // Slender fading stardust tail + crisp round star head
                float tailLen = 0.075 + uSunBeat * 0.045;
                float tail = smoothstep(0.0, 0.005, along) * exp(-along / tailLen);
                float headGlow = exp(-length(rel) * 165.0) * 1.35 + exp(-length(rel) * 48.0) * 0.25;
                float streak = exp(-perp * 320.0) * tail * 0.68 + headGlow;
                // Soft entry/exit fade so stars melt seamlessly into horizon mist
                float lifeFade = smoothstep(0.0, 0.10, prog) * smoothstep(0.95, 0.58, prog);
                vec3 rCol = mix(uSunCore, mix(uBeatColor, uBeatColor2, fract(fk * 0.5)), 0.36);
                col += rCol * streak * lifeFade * (0.48 + uSunBeat * 0.42) * starSkyMask;
              }
            }

            // === GLOWING RETRO-CUT SUN (beat-reactive radiance; cracks & splits cleanly in half for Exit Music!) ===
            float sunR = 0.195 + uSunBeat * 0.008;
            if (emActiveSun > 0.005) {
              // Phase 1 (0.15s..2.3s): Organic jagged glowing fissure cracks vertically straight down the sun!
              // Phase 2 (2.2s..6.6s): Left & right fractured solar halves split apart, tilt, & dissolve into twilight stardust
              //                       as the beating anatomical heart floats up from inside to take its place!
              float halfFade = 1.0 - smoothstep(0.32, 1.0, emSplitP);
              if (halfFade > 0.002) {
                float sepX = emSplitP * 0.30;
                float dropY = -emSplitP * 0.032;
                float tiltA = emSplitP * 0.24;
                float cT = cos(tiltA);
                float sT = sin(tiltA);

                // Left fractured half (shifts left, tilts counter-clockwise)
                vec2 pL = sunDelta - vec2(-sepX, dropY);
                vec2 dL = vec2(pL.x * cT + pL.y * sT, -pL.x * sT + pL.y * cT);
                float crackL = (fbm(vec2(dL.y * 12.0 + 3.1, 4.7)) - 0.5) * 0.048 + sin(dL.y * 23.0) * 0.006;
                float distL = length(dL);
                float discL = (1.0 - smoothstep(sunR - 0.006, sunR + 0.004, distL))
                            * (1.0 - smoothstep(crackL - 0.004, crackL + 0.004, dL.x));

                // Right fractured half (shifts right, tilts clockwise)
                vec2 pR = sunDelta - vec2(sepX, dropY);
                vec2 dR = vec2(pR.x * cT - pR.y * sT, pR.x * sT + pR.y * cT);
                float crackR = (fbm(vec2(dR.y * 12.0 + 3.1, 4.7)) - 0.5) * 0.048 + sin(dR.y * 23.0) * 0.006;
                float distR = length(dR);
                float discR = (1.0 - smoothstep(sunR - 0.006, sunR + 0.004, distR))
                            * smoothstep(crackR - 0.004, crackR + 0.004, dR.x);

                // Subtle organic ember erosion as the split solar halves dissolve into twilight
                float erodeL = smoothstep(emSplitP * 0.95 - 0.25, emSplitP * 0.95 + 0.15, fbm(dL * 14.0 + 1.3));
                float erodeR = smoothstep(emSplitP * 0.95 - 0.25, emSplitP * 0.95 + 0.15, fbm(dR * 14.0 + 5.9));
                float maskL = discL * mix(1.0, erodeL, smoothstep(0.28, 0.95, emSplitP)) * halfFade;
                float maskR = discR * mix(1.0, erodeR, smoothstep(0.28, 0.95, emSplitP)) * halfFade;

                // Render Left Half with retro cuts + blazing molten fissure rim
                if (maskL > 0.001) {
                  float gTL = clamp((dL.y + sunR) / (sunR * 2.0), 0.0, 1.0);
                  vec3 sColL = mix(uSunEdge, uSunCore, pow(gTL, 0.7)) + uSunCore * uSunBeat * 0.18;
                  float cutL = 1.0;
                  if (dL.y < 0.015) {
                    float depL = clamp((0.015 - dL.y) / sunR, 0.0, 1.0);
                    float phL = fract(depL * 7.5 - uTime * 0.035);
                    float gapL = mix(0.08, 0.42, pow(depL, 1.3));
                    cutL = smoothstep(gapL - 0.03, gapL + 0.03, phL);
                  }
                  // Glowing molten crimson-white crack edge + tributary hairline fracture
                  float seamL = abs(dL.x - crackL);
                  float reachL = smoothstep(mix(sunR, -sunR * 1.15, emCrackP), mix(sunR + 0.08, -sunR * 0.85, emCrackP), dL.y);
                  float moltenL = (exp(-seamL * 85.0) * 1.35 + exp(-seamL * 24.0) * 0.45) * reachL * emCrackP;
                  float branchL = exp(-abs((dL.y - 0.03) - (dL.x + 0.01) * 0.85) * 140.0) * smoothstep(-0.11, -0.01, dL.x) * emCrackP;
                  sColL += mix(vec3(1.0, 0.26, 0.30), vec3(1.0, 0.96, 0.90), exp(-seamL * 140.0)) * (moltenL + branchL * 0.75);
                  col = mix(col, sColL, maskL * cutL);
                }

                // Render Right Half with retro cuts + blazing molten fissure rim
                if (maskR > 0.001) {
                  float gTR = clamp((dR.y + sunR) / (sunR * 2.0), 0.0, 1.0);
                  vec3 sColR = mix(uSunEdge, uSunCore, pow(gTR, 0.7)) + uSunCore * uSunBeat * 0.18;
                  float cutR = 1.0;
                  if (dR.y < 0.015) {
                    float depR = clamp((0.015 - dR.y) / sunR, 0.0, 1.0);
                    float phR = fract(depR * 7.5 - uTime * 0.035);
                    float gapR = mix(0.08, 0.42, pow(depR, 1.3));
                    cutR = smoothstep(gapR - 0.03, gapR + 0.03, phR);
                  }
                  float seamR = abs(dR.x - crackR);
                  float reachR = smoothstep(mix(sunR, -sunR * 1.15, emCrackP), mix(sunR + 0.08, -sunR * 0.85, emCrackP), dR.y);
                  float moltenR = (exp(-seamR * 85.0) * 1.35 + exp(-seamR * 24.0) * 0.45) * reachR * emCrackP;
                  float branchR = exp(-abs((dR.y + 0.02) + (dR.x - 0.01) * 0.92) * 140.0) * smoothstep(0.12, 0.01, dR.x) * emCrackP;
                  sColR += mix(vec3(1.0, 0.26, 0.30), vec3(1.0, 0.96, 0.90), exp(-seamR * 140.0)) * (moltenR + branchR * 0.75);
                  col = mix(col, sColR, maskR * cutR);
                }
              }

              // Blazing vertical incandescent fissure light-beam pouring out between the two separating halves!
              float gapX = abs(sunDelta.x);
              float gapBeam = exp(-gapX / (0.012 + emSplitP * 0.055))
                            * exp(-pow(sunDelta.y / (sunR * (0.95 + emSplitP * 0.85)), 2.0));
              float beamEnv = emCrackP * (1.0 - smoothstep(0.45, 1.0, emSplitP));
              vec3 beamCol = mix(vec3(1.0, 0.30, 0.36), vec3(1.0, 0.94, 0.86), exp(-gapX * 65.0));
              col += beamCol * gapBeam * beamEnv * (0.85 + uSunBeat * 0.35);
            } else {
              float disc = 1.0 - smoothstep(sunR - 0.006, sunR + 0.004, sunDist);
              if (disc > 0.001) {
                float gradT = clamp((uv.y - (sunPos.y - sunR)) / (sunR * 2.0), 0.0, 1.0);
                vec3 sunCol = mix(uSunEdge, uSunCore, pow(gradT, 0.7));
                sunCol += uSunCore * uSunBeat * (0.22 + 0.14 * gradT);
                // Clean subtle retro horizontal cuts on lower half of sun
                float cutMask = 1.0;
                if (uv.y < sunPos.y + 0.015) {
                  float depth = clamp((sunPos.y + 0.015 - uv.y) / sunR, 0.0, 1.0);
                  float phase = fract(depth * 7.5 - uTime * 0.035);
                  float gap = mix(0.08, 0.42, pow(depth, 1.3));
                  cutMask = smoothstep(gap - 0.03, gap + 0.03, phase);
                }
                // Portishead "Mysterons": spinning smoky silver-noir vinyl sun with DJ-scratched grooves & specular sheen!
                if (fxMyst > 0.005) {
                  vec3 noirOrb = mix(vec3(0.055, 0.082, 0.110), vec3(0.76, 0.84, 0.88), pow(gradT, 0.85) * 0.72);
                  float vAng = atan(sunDelta.y, sunDelta.x) - uMystScratchAngle;
                  float vGrooves = 0.82 + 0.18 * sin(sunDist * 210.0 + sin(vAng * 2.0) * 1.4);
                  float vSheen = pow(abs(cos(vAng * 2.0)), 3.2) * (0.28 + uMystScratchEnergy * 0.36);
                  float comb = 0.86 + 0.14 * sin(vUv.x * 360.0 + uTime * 2.5);
                  float rimRing = smoothstep(sunR * 0.76, sunR, sunDist);
                  noirOrb = noirOrb * comb * vGrooves + vec3(0.88, 0.95, 0.98) * (rimRing * (0.35 + uSunBeat * 0.35) + vSheen * smoothstep(0.03, sunR * 0.88, sunDist));
                  // Subtle cyan/red rotational sheen glint when the noir DJ hand scratches the sun!
                  if (uMystScratchEnergy > 0.05) {
                    vec3 scrTint = mix(vec3(0.14, 0.94, 0.90), vec3(1.00, 0.14, 0.22), 0.5 + 0.5 * sin(vAng * 3.0));
                    noirOrb += scrTint * vSheen * uMystScratchEnergy * 0.48;
                  }
                  sunCol = mix(sunCol, noirOrb, fxMyst);
                }
                // Massive Attack "Protection" fever-dream: softly warping molten wax-amber sun (fades softly during Chapter 2 split!)
                if (fxMassSky > 0.005) {
                  float meltAng = atan(sunDelta.y, sunDelta.x);
                  float meltWob = sin(meltAng * 3.0 + uTime * 0.9) * 0.012 + cos(meltAng * 5.0 - uTime * 1.2) * 0.007;
                  float meltDisc = 1.0 - smoothstep(sunR + meltWob - 0.008, sunR + meltWob + 0.012, sunDist);
                  vec3 waxCol = mix(vec3(0.76, 0.16, 0.09), vec3(0.96, 0.64, 0.22), pow(gradT, 0.75));
                  waxCol += vec3(0.88, 0.74, 0.22) * smoothstep(0.55, 0.98, fbm(sunDelta * 9.0 + vec2(0.0, uTime * 0.35))) * (0.28 + uSunBeat * 0.30);
                  sunCol = mix(sunCol, waxCol, fxMassSky);
                  disc = mix(disc, meltDisc * (1.0 - uMassiveSplit * 0.82), fxMassSky);
                }
                // Radiohead "Jigsaw Falling Into Place": sun evolves cleanly across all 4 chapters
                // (Ch1 dark charcoal-gold -> Ch2 molten dark wax prism -> Ch3/4 recedes behind noir room & etched bears!)
                if (uFxRadiohead > 0.005) {
                  float jigSunHide = clamp(uJigsawCh3 * 0.96 + uJigsawCh4 * 0.94, 0.0, 1.0);
                  vec3 jSunCol = mix(vec3(0.42, 0.16, 0.12), vec3(0.88, 0.68, 0.34), pow(gradT, 0.8));
                  if (uJigsawCh2 > 0.01) {
                    vec3 jPrism = mix(vec3(0.84, 0.24, 0.18), vec3(0.24, 0.62, 0.56), 0.5 + 0.5 * sin(sunDelta.x * 12.0 + uTime * 1.2));
                    jSunCol = mix(jSunCol, jPrism, uJigsawCh2 * 0.65);
                  }
                  sunCol = mix(sunCol, jSunCol, uFxRadiohead);
                  disc = mix(disc, disc * (1.0 - jigSunHide), uFxRadiohead);
                }
                // Mac Miller "Diablo", Taf Lathos "Me Lene Zoi", & Active Member: hide retro sunset disc 100% cleanly!
                if (fxDiabloSky > 0.005) {
                  disc *= (1.0 - smoothstep(0.0, 0.55, fxDiabloSky));
                }
                if (fxTafSky > 0.005) {
                  disc *= (1.0 - smoothstep(0.0, 0.55, fxTafSky));
                }
                if (fxActiveSky > 0.005) {
                  disc *= (1.0 - smoothstep(0.0, 0.55, fxActiveSky));
                }
                col = mix(col, sunCol, disc * cutMask);
                // Crisp electric cyan-left & crimson-red-right anaglyph glitch rim around the eclipsed sun!
                if (fxMyst > 0.01) {
                  float anagOff = (0.011 + uSunBeat * 0.018) * fxMyst;
                  float discCyan = 1.0 - smoothstep(sunR - 0.005, sunR + 0.004, length(sunDelta + vec2(anagOff, 0.0)));
                  float discRed  = 1.0 - smoothstep(sunR - 0.005, sunR + 0.004, length(sunDelta - vec2(anagOff, 0.0)));
                  col += vec3(0.14, 0.94, 0.90) * max(0.0, discCyan - disc) * fxMyst * (0.68 + uSunBeat * 0.52);
                  col += vec3(1.00, 0.14, 0.22) * max(0.0, discRed  - disc) * fxMyst * (0.74 + uSunBeat * 0.56);
                }
                // When J. Cole "cLOUDs" is active, let translucent backlit cloud tendrils swarm gently across the sun rim!
                if (cloudSwarmVeil > 0.005) {
                  col = mix(col, cloudSwarmVeilCol * (1.05 + uSunBeat * 0.28), cloudSwarmVeil * disc * 0.44);
                }
              }
            }

            // === DISTANT AEGEAN / CYCLADIC ISLANDS ===
            float islH = islandHeight(uv.x);
            if (uv.y < horizon + islH) {
              float islFade = clamp((uv.y - horizon) / max(0.001, islH), 0.0, 1.0);
              vec3 islCol = mix(uSkyMid * 0.42, uSkyHorizon * 0.36, 1.0 - islFade);
              // Subtle sunlit rim along island ridge facing the sun (switches to glitching anaglyph cyan/red edge in Mysterons!)
              float rim = smoothstep(islH - 0.006, islH, uv.y - horizon) * exp(-abs(uv.x - 0.5) * 2.2);
              islCol += uSunEdge * rim * 0.35 * (1.0 - fxMyst);
              if (fxMyst > 0.005) {
                vec3 darkIsl = vec3(0.025, 0.034, 0.044);
                float edgeRim = smoothstep(islH - 0.005, islH, uv.y - horizon);
                vec3 islAnag = mix(vec3(0.14, 0.94, 0.90), vec3(1.00, 0.14, 0.22), step(0.5, uv.x));
                darkIsl += islAnag * edgeRim * (0.34 + uSunBeat * 0.48);
                islCol = mix(islCol, darkIsl, fxMyst * 0.94);
              }

              // Tiny warm whitewashed Aegean village lights (rock-steady, never buzzes on mouse move!)
              vec2 vCell = floor(vec2(uv.x * 180.0, (uv.y - horizon) * 240.0));
              float vRnd = hash(vCell);
              if (vRnd > 0.968 && islFade < 0.42 && islFade > 0.06) {
                float twinkle = 0.75 + 0.25 * sin(uTime * 1.4 + vRnd * 40.0);
                islCol += vec3(1.0, 0.86, 0.58) * twinkle * 0.7 * (1.0 - max(max(fxDiabloSky, fxTafSky), fxActiveSky));
              }
              col = mix(col, islCol, 1.0 - smoothstep(0.0, 0.65, max(max(fxDiabloSky, fxTafSky), fxActiveSky)));
            }

            // Dramatic Act II/III crashing storm-wave crests & coastal salt spray rising cleanly above the horizon seam!
            if (uFxExitMusic > 0.005 && uv.y < horizon + 0.095) {
              float stormWaveLift = (uExitWave * 0.022 + uExitClimax * (0.036 + uSunBeat * 0.014)) * uFxExitMusic;
              if (stormWaveLift > 0.002) {
                float crestS1 = sin(uv.x * 6.4 * uAspect + uExitWavePhase * 1.15);
                float crestS2 = sin(uv.x * 11.2 * uAspect - uExitWavePhase * 1.38 + 1.7) * 0.42;
                float crestH = horizon + (pow(clamp(0.5 + 0.5 * crestS1, 0.0, 1.0), 1.85) * 0.72 + (0.5 + 0.5 * crestS2) * 0.28) * stormWaveLift;
                float aboveWave = smoothstep(crestH + 0.004, crestH - 0.004, uv.y);
                if (aboveWave > 0.001) {
                  float distC = max(0.0, crestH - uv.y);
                  vec3 crestBody = vec3(0.020, 0.038, 0.078);
                  float cRim = exp(-distC / 0.0055);
                  float cFoam = smoothstep(0.45 - uExitClimax * 0.16, 0.84, fbm(vec2(uv.x * 26.0 - uTime * 1.4, uv.y * 45.0))) * cRim;
                  vec3 cCol = crestBody + vec3(0.76, 0.88, 0.98) * (cRim * (0.32 + uExitClimax * 0.35) + cFoam * (0.35 + uExitClimax * 0.55));
                  col = mix(col, cCol, aboveWave * uFxExitMusic * 0.92);
                }
                // Soft luminous sea-spray haze drifting upward off the storm surf into the night sky
                float mistH = clamp((uv.y - horizon) / 0.085, 0.0, 1.0);
                float sprayCloud = smoothstep(0.32, 0.82, fbm(vec2(uv.x * 4.8 - uTime * 0.24, mistH * 2.6 - uTime * 0.18)));
                float sprayAmt = sprayCloud * (1.0 - mistH) * (1.0 - mistH) * (uExitChoir * 0.14 + uExitClimax * 0.32) * uFxExitMusic;
                col += vec3(0.56, 0.74, 0.92) * sprayAmt * (0.65 + uSunBeat * 0.35);
              }
            }
          } else {
            // === CLEAN SHIMMERING AEGEAN SEA ===
            float seaDepth = clamp((horizon - uv.y) / horizon, 0.0, 1.0);
            float z = 1.0 / max(0.035, seaDepth);

            // Base Mediterranean sea gradient (deep azure near foreground, twilight mist at horizon)
            vec3 water = mix(uSeaLit, uSeaDeep, smoothstep(0.0, 0.85, seaDepth));
            water = mix(water, uSkyHorizon * 0.58, exp(-seaDepth * 9.0) * 0.65);

            // Calm, unhurried horizontal Aegean wave bands (clean & classy, slight 8-bit shimmer)
            float wave1 = sin(z * 1.45 - uTime * 1.35 + sin(uv.x * 16.0 + uTime * 0.4) * 0.6);
            float wave2 = sin(z * 2.9 - uTime * 0.9 - uv.x * 22.0);
            float ripple = wave1 * 0.6 + wave2 * 0.4;

            // Gentle moonlight/skyline highlight on wave crests
            water += uSeaLit * smoothstep(0.35, 0.95, ripple) * 0.16 * (1.0 - seaDepth * 0.4);

            // Shimmering golden sunset path + subtle cosmic aurora mirror across the calm Aegean water!
            float spread = mix(0.055, 0.24, pow(seaDepth, 0.75)) * (1.0 + uSunBeat * 0.18);
            float reflCenter = 0.5 + px * 0.6 + ripple * 0.012 * seaDepth;
            float sunPath = exp(-pow((uv.x - reflCenter) / spread, 2.0));
            float sparkle = smoothstep(-0.1, 0.72, ripple + 0.18 * (1.0 - seaDepth));
            vec3 reflCol = mix(mix(uSunEdge, uSunCore, 0.45 + 0.35 * (1.0 - seaDepth)), uBeatColor, 0.25 + uSunBeat * 0.24);
            water += reflCol * sunPath * (0.28 + sparkle * 0.68) * (1.0 + uSunBeat * 0.48) * smoothstep(0.0, 0.04, seaDepth);
            // Soft broad night-aurora & track-specific sea reflections shimmering on the Aegean water
            float fxSeaTaf   = uFxWeightsA.y;
            float fxSeaMass  = uFxWeightsB.x;
            float fxSeaKend  = uFxWeightsB.y;
            float fxSeaJCole = uFxWeightsB.z;
            float auroraWater = (0.5 + 0.5 * sin(uv.x * 5.0 + uTime * 0.3 + ripple * 0.6)) * (1.0 - seaDepth * 0.55);
            water += uBeatColor2 * auroraWater * (0.04 + uSunBeat * 0.09 + fxSeaJCole * (0.08 + uSunBeat * 0.14)) * smoothstep(0.0, 0.18, seaDepth);
            if (fxSeaJCole > 0.005) {
              float cloudSea = 0.5 + 0.5 * sin(uv.x * 8.5 - uTime * 0.55 + ripple * 1.1);
              water += mix(uBeatColor, uSunCore, 0.35) * cloudSea * fxSeaJCole * (0.07 + uSunBeat * 0.12) * (1.0 - seaDepth * 0.5) * smoothstep(0.0, 0.12, seaDepth);
            }
            if (fxSeaTaf > 0.005) {
              // Concentric nocturnal raindrop ripples expanding across the Aegean water under Taf Lathos & dog!
              for (int rr = 0; rr < 4; rr++) {
                float frr = float(rr);
                float rp = fract(uTime * 0.55 + frr * 0.27);
                float rCyc = floor(uTime * 0.55 + frr * 0.27);
                vec2 rCenter = vec2(0.18 + 0.64 * hash(vec2(frr * 13.7, rCyc * 19.3)), horizon * (0.28 + 0.58 * hash(vec2(frr * 29.1, rCyc * 7.3))));
                vec2 rD = (uv - rCenter) * vec2(uAspect, 3.6);
                float rRing = exp(-pow((length(rD) - rp * 0.22) / 0.012, 2.0)) * (1.0 - rp);
                water += mix(uSunCore, uBeatColor2, 0.4) * rRing * fxSeaTaf * 0.38;
              }
            }
            if (fxSeaMass > 0.005) {
              // Massive Attack: Chapter 1 molten ink-amber sea -> Chapter 2 warm-left / cool-teal-right split sea with indigo center seam!
              vec3 inkSea = mix(vec3(0.14, 0.032, 0.028), vec3(0.035, 0.010, 0.015), smoothstep(0.0, 0.85, seaDepth));
              float oilWarp = fbm(vec2(uv.x * 5.5 + uTime * 0.14, seaDepth * 4.5 - uTime * 0.22));
              float moltenCrest = smoothstep(0.32, 0.84, oilWarp + ripple * 0.24);
              vec3 moltenTint = mix(vec3(0.86, 0.22, 0.10), vec3(0.92, 0.64, 0.20), smoothstep(0.35, 0.85, oilWarp));
              inkSea += moltenTint * moltenCrest * (0.26 + sunPath * 0.52) * (0.72 + uSunBeat * 0.45) * smoothstep(0.0, 0.05, seaDepth);
              inkSea += vec3(0.84, 0.70, 0.20) * exp(-abs(oilWarp - 0.56) * 20.0) * sunPath * (0.25 + uSunBeat * 0.35);
              if (uMassiveSplit > 0.005) {
                float sRight = smoothstep(0.46, 0.54, uv.x);
                vec3 seaL = mix(vec3(0.18, 0.085, 0.035), vec3(0.045, 0.022, 0.014), seaDepth) + vec3(0.84, 0.44, 0.14) * moltenCrest * 0.28;
                vec3 seaR = mix(vec3(0.045, 0.17, 0.20), vec3(0.014, 0.045, 0.068), seaDepth) + vec3(0.24, 0.68, 0.74) * moltenCrest * 0.28;
                vec3 splitSea = mix(seaL, seaR, sRight);
                splitSea += vec3(0.30, 0.28, 1.0) * exp(-abs(uv.x - 0.5) * 24.0) * (0.42 + uSunBeat * 0.35);
                inkSea = mix(inkSea, splitSea, uMassiveSplit);
              }
              water = mix(water, inkSea, fxSeaMass * 0.92);
            }
            if (fxSeaKend > 0.005) {
              // Fiery golden-amber reflection pulsing on the Aegean waves beneath Kendrick's flaming head
              water += vec3(1.0, 0.48, 0.16) * sunPath * fxSeaKend * (0.16 + uSunBeat * 0.34) * smoothstep(0.0, 0.08, seaDepth);
            }
            if (uFxWeightsB.w > 0.005) {
              // Warm amber 1950s vinyl-club shimmer gliding across the Aegean water for Nick Waterhouse
              float nwShim = pow(0.5 + 0.5 * sin(uv.x * 24.0 - uTime * 1.1 + ripple * 2.4), 3.0);
              water += mix(vec3(1.0, 0.72, 0.38), uSunCore, 0.45) * nwShim * uFxWeightsB.w * (0.09 + uSunBeat * 0.16) * (1.0 - seaDepth * 0.48);
            }
            if (uFxStarburster > 0.005) {
              // Dark restrained crimson-ember shadow ripples on the night Aegean Sea (zero disco!)
              water *= (1.0 - uFxStarburster * 0.22);
              float sbSea = pow(0.5 + 0.5 * sin(uv.x * 18.0 - uTime * 1.5 + ripple * 2.2), 3.0);
              water += vec3(0.68, 0.16, 0.22) * sbSea * uFxStarburster * (0.06 + uSunBeat * 0.12) * (1.0 - seaDepth * 0.5);
            }
            if (uFxRadiohead > 0.005) {
              // Acts 1–3: cohesive dark charcoal/ochre (Act 1) -> dark oil-prism In Rainbows (Act 2) -> stark 16mm monochrome (Act 3)
              vec3 jSea = mix(vec3(0.065, 0.055, 0.058), vec3(0.022, 0.020, 0.025), smoothstep(0.0, 0.85, seaDepth));
              float jSplit = smoothstep(0.32, 0.68, uv.x);
              jSea += mix(vec3(0.58, 0.38, 0.14), vec3(0.56, 0.16, 0.14), jSplit) * sunPath * (0.20 + sparkle * 0.32) * (1.0 + uSunBeat * 0.35);
              if (uJigsawCh2 > 0.01) {
                float rhW = 0.5 + 0.5 * sin(uv.x * 8.5 - uTime * 0.85 + ripple * 1.8);
                vec3 irOil = mix(vec3(0.76, 0.24, 0.16), vec3(0.18, 0.52, 0.54), rhW);
                vec3 ch2Sea = mix(vec3(0.028, 0.022, 0.034), irOil * (0.28 + sunPath * 0.52), smoothstep(0.04, 0.65, sparkle * 0.65 + 0.35));
                jSea = mix(jSea, ch2Sea, uJigsawCh2);
              }
              if (uJigsawCh3 > 0.01) {
                float mL = dot(jSea, vec3(0.299, 0.587, 0.114));
                jSea = mix(jSea, vec3(0.04 + mL * 0.25), uJigsawCh3);
              }
              // Act 4 ONLY ("Jigsaw falling into place" finale): Stanley Donwood "The Eraser" linocut woodblock sea!
              if (uJigsawCh4 > 0.005) {
                float linoPhase = seaDepth * 42.0 + sin(uv.x * 9.5 + uTime * 1.35 + seaDepth * 3.0) * 3.4 + sin(uv.x * 19.0 - uTime * 1.9) * 1.15;
                float linoStripe = smoothstep(-0.18, 0.22, sin(linoPhase));
                vec3 eraserSea = mix(vec3(0.04, 0.04, 0.048), vec3(0.92, 0.90, 0.86) * (0.78 + uSunBeat * 0.28), linoStripe);
                jSea = mix(jSea, eraserSea, uJigsawCh4);
              }
              water = mix(water, jSea, uFxRadiohead * 0.92);
            }
            if (uFxWeightsA.x > 0.005) {
              // Mac Miller "Diablo" (Blinkink Stop-Motion): pitch-dark nocturnal water with silver moonlight & warm victory sheen!
              vec3 blinkSea = mix(vec3(0.025, 0.032, 0.048), vec3(0.008, 0.009, 0.014), smoothstep(0.0, 0.85, seaDepth));
              float moonRefl = exp(-pow((uv.x - 0.78) / mix(0.04, 0.14, seaDepth), 2.0));
              blinkSea += vec3(0.76, 0.86, 0.96) * moonRefl * (0.28 + sparkle * 0.45) * (1.0 + uDiabloFlash * 0.6);
              blinkSea += vec3(0.82, 0.48, 0.20) * sunPath * uDiabloVictory * (0.24 + sparkle * 0.35);
              water = mix(water, blinkSea, uFxWeightsA.x * 0.94);
            }
            if (uFxWeightsA.y > 0.005) {
              // Solti ft. Taf Lathos "Me Lene Zoi": seamlessly hide blue Aegean ocean bar behind the animated rolling Grass Sea!
              float tPhS = mod(uTafSeason, 4.0);
              float sSeg = floor(tPhS);
              float sSf = smoothstep(0.0, 1.0, fract(tPhS));
              vec3 mHor0 = vec3(0.14, 0.20, 0.28);
              vec3 mHor1 = vec3(0.32, 0.28, 0.26);
              vec3 mHor2 = vec3(0.36, 0.28, 0.16);
              vec3 mHor3 = vec3(0.24, 0.14, 0.11);
              vec3 mMist = sSeg < 0.5 ? mix(mHor0, mHor1, sSf) : sSeg < 1.5 ? mix(mHor1, mHor2, sSf) : sSeg < 2.5 ? mix(mHor2, mHor3, sSf) : mix(mHor3, mHor0, sSf);
              vec3 meadowUnder = mix(mMist, vec3(0.04, 0.06, 0.05), smoothstep(0.0, 0.55, seaDepth));
              water = mix(water, meadowUnder, uFxWeightsA.y * 0.98);
            }
            if (uFxWeightsA.z > 0.005) {
              // Active Member "Άστεγη Μπαλάντα": obsidian-crimson darkwave stage floor sheen (zero bright blue Aegean seam!)
              vec3 amFloor = mix(vec3(0.11, 0.018, 0.020), vec3(0.018, 0.007, 0.010), smoothstep(0.0, 0.75, seaDepth));
              float amRefl = exp(-pow((uv.x - 0.66) / mix(0.12, 0.34, seaDepth), 2.0));
              amFloor += mix(vec3(0.66, 0.07, 0.08), vec3(0.95, 0.48, 0.14), uActiveFlare * 0.55) * amRefl * (0.20 + sparkle * 0.28 + uActiveCrimson * 0.22) * smoothstep(0.0, 0.08, seaDepth);
              water = mix(water, amFloor, uFxWeightsA.z * 0.97);
            }
            if (uFxWeightsA.w > 0.005) {
              // Portishead "Mysterons": smoky liquid-slate noir sea with glitching cyan & crimson anaglyph reflections!
              float mSea = uFxWeightsA.w;
              vec3 noirSea = mix(vec3(0.055, 0.072, 0.088), vec3(0.016, 0.022, 0.030), smoothstep(0.0, 0.85, seaDepth));
              float qRow = floor(seaDepth * 44.0);
              float qJit = (hash(vec2(qRow, floor(uTime * 8.0))) - 0.5) * 0.024 * (0.35 + uSunBeat * 0.85);
              float sWidth = mix(0.06, 0.24, seaDepth);
              float refCyan = exp(-pow((uv.x - (0.485 + qJit)) / sWidth, 2.0));
              float refRed  = exp(-pow((uv.x - (0.515 - qJit)) / sWidth, 2.0));
              float mWave = smoothstep(0.15, 0.88, sin(qRow * 1.8 - uTime * 2.8 + ripple * 2.0));
              float vComb = 0.80 + 0.20 * sin(vUv.x * 360.0);
              noirSea += vec3(0.14, 0.94, 0.90) * refCyan * mWave * (0.20 + uSunBeat * 0.36) * smoothstep(0.0, 0.04, seaDepth);
              noirSea += vec3(1.00, 0.14, 0.22) * refRed  * mWave * (0.22 + uSunBeat * 0.38) * smoothstep(0.0, 0.04, seaDepth);
              noirSea += vec3(0.76, 0.84, 0.88) * sunPath * sparkle * 0.18;
              noirSea *= vComb;
              water = mix(water, noirSea, mSea * 0.94);
            }
            if (uFxExitMusic > 0.005) {
              // =========================================================================
              // CINEMATIC 4-ACT AEGEAN SEA FOR RADIOHEAD — "EXIT MUSIC (FOR A FILM)"
              //   Act I  (0:00–0:18): Glassy midnight stillness, slow silver & crimson heart reflections
              //   Verse  (0:18–1:05): Rising nocturnal rolling swells with moonlit silver crest lines
              //   Act II (1:05–2:44): Mellotron choir build — steeper layered swells, foam lace & coastal mist
              //   Act III(2:44–3:52): 2:46 crescendo — towering 35mm IMAX storm waves, crashing whitecaps,
              //                       crimson heart-glow & lightning flashes across churning wave faces!
              //   Act IV (3:52–4:24): Quiet whispered outro — storm exhales back to breathless midnight water
              // =========================================================================
              float wLum = dot(water, vec3(0.299, 0.587, 0.114));
              // Mirror the sky's dark color-shifting nebula palette softly onto the rolling midnight Aegean swells!
              float sPh = fract(uTime * 0.022) * 4.0;
              float sSf = smoothstep(0.0, 1.0, fract(sPh));
              vec3 sNeb = sPh < 1.0 ? mix(vec3(0.28, 0.56, 0.80), vec3(0.48, 0.28, 0.62), sSf)
                        : sPh < 2.0 ? mix(vec3(0.48, 0.28, 0.62), vec3(0.20, 0.54, 0.62), sSf)
                        : sPh < 3.0 ? mix(vec3(0.20, 0.54, 0.62), vec3(0.68, 0.20, 0.30), sSf)
                        :             mix(vec3(0.68, 0.20, 0.30), vec3(0.28, 0.56, 0.80), sSf);
              vec3 abyssCol  = vec3(0.014, 0.026, 0.062);
              vec3 midSeaCol = mix(vec3(0.065, 0.118, 0.205), sNeb * 0.32, 0.45);
              vec3 moonCrest = mix(vec3(0.76, 0.88, 0.98), sNeb * 1.15, 0.32);
              vec3 heartGlow = mix(vec3(0.92, 0.24, 0.30), sNeb * 1.1, 0.32 + 0.25 * sin(uTime * 0.25));

              // Base cold moonlit water grading
              vec3 emWater = mix(abyssCol, midSeaCol, smoothstep(0.04, 0.72, wLum) * (1.0 - seaDepth * 0.42));
              emWater += moonCrest * smoothstep(0.50, 0.96, wLum) * (0.22 + uSunBeat * 0.16) * (1.0 - seaDepth * 0.5);

              // Subtle arterial-crimson & silver moonlight reflection pillar directly beneath the beating heart
              float heartReflSpread = mix(0.08, 0.28, pow(seaDepth, 0.72)) * (1.0 + uExitWave * 0.35);
              float heartRefl = exp(-pow((uv.x - (0.5 + ripple * 0.018 * (0.6 + uExitWave))) / heartReflSpread, 2.0));
              emWater += mix(moonCrest, heartGlow, 0.38 + uExitClimax * 0.28)
                       * heartRefl * (0.14 + uSunBeat * 0.20 + uExitWave * 0.12) * smoothstep(0.0, 0.06, seaDepth);

              // Synced Act III lightning water-surface flash
              float seaBoltCyc = floor(uTime * 1.15);
              float seaBolt = smoothstep(0.58, 0.95, hash(vec2(seaBoltCyc, 7.13))) * pow(uSunBeat, 1.3) * uExitClimax;

              // 5 SCULPTED DEPTH-LAYERED PERSPECTIVE OCEAN SWELLS (horizon -> foreground)
              // Driven by smoothly integrated uExitWavePhase so speed transitions NEVER fast-forward or rewind!
              float swellAmp   = 0.008 + uExitWave * 0.026 + uExitClimax * (0.024 + uSunBeat * 0.012);

              for (int wv = 0; wv < 5; wv++) {
                float fw = float(wv);
                float layerT = fw / 4.0; // 0 = distant horizon swell, 1 = dramatic foreground wave
                float baseY = horizon * (0.86 - layerT * 0.68);
                float depthAmp = swellAmp * (0.42 + layerT * 1.15);
                float freq = 5.2 - layerT * 1.85;
                float dir = mod(fw, 2.0) < 0.5 ? 1.0 : -0.78;
                float ph = uExitWavePhase * (0.65 + layerT * 0.55) * dir + fw * 2.17;

                // Asymmetric Gerstner-style steep ocean crest profile (broad troughs, sculpted sharp peaks)
                float s1 = sin(uv.x * freq * uAspect + ph + sin(uv.x * 3.1 - uTime * 0.45 + fw) * 0.65);
                float s2 = sin(uv.x * (freq * 1.85) * uAspect - ph * 1.28 + fw * 1.4) * (0.35 + uExitWave * 0.25);
                float sharpPeak = pow(clamp(0.5 + 0.5 * s1, 0.0, 1.0), 1.45 + uExitWave * 0.85) * 2.0 - 1.0;
                float chop = (fbm(vec2(uv.x * (7.0 + fw * 2.0) + uTime * 0.42 * dir, fw * 3.7 + uTime * 0.18)) - 0.5) * (0.22 + uExitClimax * 0.55);
                float crestY = baseY + (sharpPeak * 0.72 + s2 * 0.28 + chop * 0.35) * depthAmp;

                // Soft anti-aliased wave silhouette mask (everything below crestY belongs to this wave or nearer)
                float edgeSoft = 0.0045 + (1.0 - layerT) * 0.003;
                float inWave = smoothstep(crestY + edgeSoft, crestY - edgeSoft, uv.y);

                if (inWave > 0.001) {
                  float distBelow = max(0.0, crestY - uv.y);
                  // Deep shadowed ocean body (darker toward foreground for rich 3D cinematic depth)
                  vec3 bodyDark = mix(vec3(0.024, 0.046, 0.092), vec3(0.009, 0.016, 0.038), layerT);
                  vec3 bodyLit  = mix(vec3(0.11, 0.20, 0.32), vec3(0.055, 0.11, 0.19), layerT);
                  float subsurface = exp(-distBelow / (0.018 + depthAmp * 0.75)) * (0.45 + 0.55 * heartRefl);
                  vec3 waveBody = mix(bodyDark, bodyLit, subsurface * (0.55 + uExitWave * 0.45));

                  // Luminous moonlit silver + subtle heart-crimson rim light along the sculpted wave crest!
                  float crestRim = exp(-distBelow / (0.0042 + uExitWave * 0.0045));
                  float foamNoise = fbm(vec2(uv.x * (22.0 + fw * 6.0) - uExitWavePhase * 0.72 * dir, uv.y * 42.0 + fw * 5.3));
                  float whitecap = smoothstep(0.56 - uExitWave * 0.14 - uExitClimax * 0.18, 0.88, foamNoise + sharpPeak * 0.28)
                                 * exp(-distBelow / (0.009 + uExitClimax * 0.018))
                                 * (0.14 + uExitWave * 0.58 + uExitClimax * (0.48 + uSunBeat * 0.35));

                  // Heart & lightning specular highlights glancing off the steep wave face
                  vec3 rimTint = mix(moonCrest, heartGlow, heartRefl * (0.35 + uExitClimax * 0.30));
                  waveBody += rimTint * crestRim * (0.28 + uExitWave * 0.34 + uSunBeat * 0.22 + seaBolt * 0.65) * (0.55 + 0.45 * heartRefl + 0.35 * uExitClimax);
                  waveBody += mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.94, 0.94), heartRefl * 0.35) * whitecap;

                  // Subtle wet trough reflection sheen just under the crest curl
                  float wetFace = exp(-abs(distBelow - (0.014 + depthAmp * 0.35)) / 0.012) * heartRefl;
                  waveBody += mix(moonCrest, heartGlow, 0.45) * wetFace * (0.12 + uExitWave * 0.16 + uSunBeat * 0.14 + seaBolt * 0.40);

                  emWater = mix(emWater, waveBody, inWave * (0.76 + layerT * 0.22));
                }
              }

              // Rising sea-spray storm mist drifting across the churning surf during Act II & Act III!
              float sprayN = fbm(vec2(uv.x * 5.5 - uExitWavePhase * 0.22, seaDepth * 4.5 + uTime * 0.22));
              float sprayMask = smoothstep(0.32, 0.82, sprayN) * exp(-seaDepth * 3.8) * (uExitChoir * 0.22 + uExitClimax * 0.42);
              emWater += mix(vec3(0.58, 0.74, 0.90), heartGlow, heartRefl * 0.28) * sprayMask * (0.45 + uSunBeat * 0.32 + seaBolt * 0.55);

              water = mix(water, emWater, uFxExitMusic);
            }

            // Subtle island reflection darkening near left/right edges
            float islH = islandHeight(uv.x);
            if (seaDepth < islH * 0.85) {
              water *= 0.76;
            }

            // Soft crisp Aegean horizon seam
            float seam = exp(-seaDepth * 48.0);
            water = mix(water, mix(uSkyHorizon, uSunEdge, 0.4), seam * 0.55);

            col = water;
          }

          // Subtle window glass micro-reflection diagonal sheen
          float glassSheen = smoothstep(0.55, 0.95, uv.x * 0.45 + uv.y * 0.55) * 0.032;
          col += vec3(0.85, 0.92, 1.0) * glassSheen;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthWrite: false,
    })

    this.vistaMat = mat
    this.vistaMesh = new THREE.Mesh(geo, mat)
    this.vistaMesh.position.set(0, (SILL_Y + WIN_TOP_Y) / 2, -4.5)
    this.scene.add(this.vistaMesh)
  }

  // ==========================================================================
  // 1B. INTERACTIVE JUKEBOX TWILIGHT WINDOW VISUALS
  //     Each vinyl jukebox record pairs its YouTube track + BPM with a bespoke
  //     palette-lit twilight animation outside the panoramic Aegean window:
  //       • 'balloonerism' — Mac Miller Balloonerism rising slowly from the Aegean Sea
  //                          straight up past the sun into a serene sky hover
  //       • 'taflathos'    — Taf Lathos & shepherd dog strolling slowly across the
  //                          shimmering Aegean horizon in front of the glowing sun
  //       • 'activemember' — Active Member vocalist ascending softly out of the
  //                          golden sunset mist into an ethereal twilight hover
  // ==========================================================================
  _buildJukeboxWindowVisuals() {
    const loader = new THREE.TextureLoader()
    this.jukeboxTextures = {}
    this.jukeboxSpecs = {
      balloonerism:   { src: balloonerismImgSrc,      aspect: 363 / 520, h: 0.37, mode: 0, bottomMist: 0.0 },
      taflathos:      { src: tafLathosImgSrc,         aspect: 384 / 540, h: 0.47, mode: 1, bottomMist: 0.14 },
      activemember:   { src: activeMemberImgSrc,      aspect: 388 / 540, h: 0.44, mode: 2, bottomMist: 0.28 },
      portishead:     { src: portisheadBethImgSrc,    aspect: 318 / 560, h: 0.56, mode: 3, bottomMist: 0.22 },
      massiveattack:  { src: massiveAttackHeliImgSrc, aspect: 445 / 540, h: 0.50, mode: 4, bottomMist: 0.12 },
      kendrick:       { src: kendrickFlameImgSrc,     aspect: 255 / 580, h: 0.58, mode: 5, bottomMist: 0.22 },
      jcole:          { src: jcoleLedgeImgSrc,        aspect: 357 / 560, h: 0.56, mode: 6, bottomMist: 0.0 },
      nickwaterhouse: { src: nickWaterhouseGuitarSrc, aspect: 326 / 560, h: 0.56, mode: 7, bottomMist: 0.20 },
      fontainesdc:    { src: fontainesDcBandSrc,      aspect: 418 / 475, h: 0.56, mode: 8,  bottomMist: 0.20 },
      radiohead:      { src: thomYorkeImgSrc,         aspect: 1.0,       h: 0.50, mode: 9,  bottomMist: 0.22 },
    }

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uTexel: { value: new THREE.Vector2(1 / 363, 1 / 520) },
        uTime: { value: 0 },
        uVisualMode: { value: 0 },
        uWalkFactor: { value: 0 },
        uBottomMist: { value: 0 },
        uSkyTop: { value: new THREE.Color(THEMES[0].skyTop) },
        uSkyHorizon: { value: new THREE.Color(THEMES[0].skyHorizon) },
        uSunEdge: { value: new THREE.Color(THEMES[0].sunEdge) },
        uSunCore: { value: new THREE.Color(THEMES[0].sunCore) },
        uBeatColor: { value: new THREE.Color(THEMES[0].sunEdge) },
        uSunBeat: { value: 0.0 },
        uSunProximity: { value: 0.0 },
        uFade: { value: 1.0 },
        uSeaClipY: { value: SILL_Y + 0.03 },
        uTopClipY: { value: WIN_TOP_Y - 0.01 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vWorldY;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldY = wp.y;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec2 uTexel;
        uniform float uTime;
        uniform int uVisualMode;
        uniform float uWalkFactor;
        uniform float uBottomMist;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunEdge;
        uniform vec3 uSunCore;
        uniform vec3 uBeatColor;
        uniform float uSunBeat;
        uniform float uSunProximity;
        uniform float uFade;
        uniform float uSeaClipY;
        uniform float uTopClipY;
        varying vec2 vUv;
        varying float vWorldY;

        void main() {
          // Softly emerge straight out of the Aegean Sea surface & vanish cleanly into upper window frame
          float seaMask = smoothstep(uSeaClipY - 0.015, uSeaClipY + 0.085, vWorldY);
          float topMask = smoothstep(uTopClipY + 0.01, uTopClipY - 0.075, vWorldY);
          float boundsAlpha = seaMask * topMask;
          if (boundsAlpha < 0.005) discard;

          // Subtle organic per-subject twilight living motion
          vec2 uv = vUv;
          float flameZone = 0.0;
          if (uVisualMode == 1) {
            // Taf Lathos & shepherd dog: gentle leg stride pendulum & fluffy dog tail wag!
            float legZone = smoothstep(0.42, 0.06, uv.y);
            uv.x += sin(uTime * 3.1 + uv.y * 5.0) * 0.0085 * legZone * uWalkFactor;
            float tailZone = smoothstep(0.58, 0.78, uv.x) * smoothstep(0.42, 0.20, uv.y);
            uv.y += sin(uTime * 5.2) * 0.009 * tailZone;
          } else if (uVisualMode == 2) {
            // Active Member vocalist: delicate Aegean night-breeze hair shimmer & slow breathing
            float hairZone = smoothstep(0.52, 0.88, uv.y);
            uv.x += sin(uTime * 1.45 + uv.y * 8.0) * 0.0045 * hairZone;
            uv.y -= sin(uTime * 1.15) * 0.003 * (1.0 - hairZone * 0.4);
          } else if (uVisualMode == 3) {
            // Portishead "Mysterons" — Beth Gibbons intimate noir sway + delicate vertical pixel-comb & snare slip!
            float upperZone = smoothstep(0.28, 0.85, uv.y);
            uv.x += sin(uTime * 0.85 + uv.y * 2.2) * 0.0045 * upperZone;
            uv.y += sin(uTime * 1.4) * 0.0022 * upperZone;
            // Subtle vertical pixel-comb feathering along lower sleeves & outer silhouette edges on beat
            float combCol = floor(uv.x * 95.0);
            float combRnd = fract(sin(dot(vec2(combCol, floor(uTime * 6.0)), vec2(127.1, 311.7))) * 43758.5453);
            float edgeZone = smoothstep(0.16, 0.44, abs(uv.x - 0.5));
            uv.y += (combRnd - 0.5) * 0.012 * edgeZone * (0.35 + uSunBeat * 0.85);
            // Crisp brief horizontal tape slip on sharp 84 BPM snare hits
            float bSnare = smoothstep(0.56, 0.92, uSunBeat);
            float bRow = floor(uv.y * 24.0);
            float bRnd = fract(sin(dot(vec2(bRow, floor(uTime * 10.0)), vec2(127.1, 311.7))) * 43758.5453);
            if (bRnd > 0.87 - bSnare * 0.10) {
              uv.x += (fract(bRnd * 31.7) - 0.5) * (0.018 + bSnare * 0.032);
            }
          } else if (uVisualMode == 4) {
            // Massive Attack — Heligoland eerie rhythmic rainbow & stencil micro-shimmer
            float dripZone = smoothstep(0.62, 0.12, uv.y);
            uv.y += sin(uTime * 2.1 + uv.x * 18.0) * 0.0032 * dripZone * (0.4 + uSunBeat * 0.9);
          } else if (uVisualMode == 5) {
            // Kendrick Lamar — live roaring flame crown licking upward on the 75 BPM beat!
            flameZone = smoothstep(0.65, 0.78, uv.y);
            float f1 = sin(uv.y * 24.0 - uTime * 8.6 + uv.x * 9.0);
            float f2 = sin(uv.y * 41.0 - uTime * 13.4 - uv.x * 14.0);
            uv.x += (f1 * 0.011 + f2 * 0.005) * flameZone * (0.85 + uSunBeat * 0.65);
            uv.y -= abs(f1) * 0.006 * flameZone * (0.7 + uSunBeat * 0.6);
          } else if (uVisualMode == 6) {
            // J. Cole — cLOUDs: relaxed dangling sneakers swaying to the 85 BPM beat + dreadlock breeze
            float legZone = smoothstep(0.45, 0.06, uv.y);
            uv.x += sin(uTime * 2.65 + uv.y * 3.0) * 0.010 * legZone;
            uv.y += cos(uTime * 2.65) * 0.004 * legZone;
            float locZone = smoothstep(0.68, 0.92, uv.y);
            uv.x += sin(uTime * 1.35 + uv.y * 9.0) * 0.0038 * locZone;
          } else if (uVisualMode == 7) {
            // Nick Waterhouse — subtle 96 BPM vintage soul guitar-plucking rhythm & upper groove lean!
            float pluckZone = smoothstep(0.42, 0.68, uv.x) * smoothstep(0.16, 0.48, uv.y) * smoothstep(0.60, 0.36, uv.y);
            uv.y += sin(uTime * 10.05) * 0.0065 * pluckZone * (0.55 + uSunBeat * 0.75);
            float bodyLean = smoothstep(0.15, 0.85, uv.y);
            uv.x += sin(uTime * 2.5) * 0.004 * bodyLean;
          } else if (uVisualMode == 8) {
            // Fontaines D.C. — tense subtle vocal stance breath on 100 BPM
            float upper = smoothstep(0.22, 0.88, uv.y);
            uv.x += sin(uTime * 2.1) * 0.0028 * upper;
            uv.y += sin(uTime * 3.14) * 0.0022 * uSunBeat * upper;
          } else if (uVisualMode == 9) {
            // Radiohead (Jigsaw Falling Into Place) — authentic subtle helmet-cam handheld rhythm & acoustic pulse
            uv.x += sin(uTime * 5.2 + uv.y * 3.0) * 0.0026 * (0.5 + uSunBeat * 0.7);
            uv.y += cos(uTime * 4.4) * 0.0032 * (0.4 + uSunBeat * 0.8);
          } else if (uVisualMode == 10) {
            // Radiohead (Exit Music For a Film) — haunting 35mm cinema gate float & slow spiral breath
            uv.y += sin(uTime * 0.75) * 0.0035;
            uv.x += sin(uTime * 0.55 + uv.y * 2.5) * 0.0022;
          }
          uv = clamp(uv, 0.002, 0.998);

          vec4 tex = texture2D(uMap, uv);

          // Procedural translucent wisps (Portishead rising cigarette smoke / J. Cole drifting cLOUDs)
          // rendered smoothly even outside the sprite's opaque silhouette!
          float extraFxAlpha = 0.0;
          vec3 extraFxCol = vec3(0.0);
          if (uVisualMode == 3) {
            // Double-exposure ghosted anaglyph neon contours blooming subtly outward on 82 BPM beats!
            float gShift = 0.016 + uSunBeat * 0.028;
            float gCyanA = texture2D(uMap, clamp(uv + vec2(gShift, 0.0), 0.0, 1.0)).a;
            float gRedA  = texture2D(uMap, clamp(uv - vec2(gShift, 0.0), 0.0, 1.0)).a;
            float gCyanEdge = clamp(gCyanA - texture2D(uMap, clamp(uv + vec2(gShift + uTexel.x * 4.5, 0.0), 0.0, 1.0)).a, 0.0, 1.0);
            float gRedEdge  = clamp(gRedA  - texture2D(uMap, clamp(uv - vec2(gShift + uTexel.x * 4.5, 0.0), 0.0, 1.0)).a, 0.0, 1.0);
            float ghostFade = (0.28 + uSunBeat * 0.52) * (1.0 - tex.a);
            float gComb = 0.65 + 0.35 * sin(vUv.x * 240.0);
            float gC = gCyanEdge * ghostFade * gComb;
            float gR = gRedEdge  * ghostFade * gComb;
            if (gC + gR > 0.01) {
              extraFxAlpha = clamp(gC + gR, 0.0, 0.72);
              extraFxCol = (vec3(0.14, 0.96, 0.92) * gC + vec3(1.00, 0.14, 0.24) * gR) / max(0.001, gC + gR);
            }
            // Delicate curling silver-cyan noir smoke ribbon drifting upward from Beth's cigarette tip (~0.84, 0.83)
            vec2 cigOrigin = vec2(0.84, 0.83);
            if (vUv.y > cigOrigin.y - 0.02) {
              float h = (vUv.y - cigOrigin.y) / 0.22;
              float curl = sin(h * 7.5 - uTime * 2.4) * 0.032 * h + sin(h * 14.0 - uTime * 3.8) * 0.012 * h;
              float dx = abs(vUv.x - (cigOrigin.x + curl));
              float ribbon = exp(-pow(dx / (0.014 + h * 0.048), 2.0)) * smoothstep(-0.04, 0.14, h) * smoothstep(1.05, 0.25, h);
              float smokeA = ribbon * 0.36;
              if (smokeA > extraFxAlpha) {
                extraFxAlpha = smokeA;
                extraFxCol = mix(vec3(0.80, 0.88, 0.90), vec3(0.18, 0.92, 0.90), 0.24 + uSunBeat * 0.18);
              }
            }
          } else if (uVisualMode == 6) {
            // Soft dreamy cLOUDs mist wisps gliding peacefully behind J. Cole on the horizon
            float band1 = exp(-pow((vUv.y - 0.45) / 0.11, 2.0));
            float wisp1 = 0.5 + 0.5 * sin(vUv.x * 7.5 - uTime * 0.55 + sin(vUv.y * 9.0));
            float wisp2 = 0.5 + 0.5 * sin(vUv.x * 13.0 - uTime * 0.95 + 1.8);
            float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
            float cloudA = band1 * smoothstep(0.35, 0.95, wisp1 * 0.65 + wisp2 * 0.35) * edgeFade * 0.18;
            extraFxAlpha = cloudA;
            extraFxCol = mix(uSkyHorizon, uSunCore, 0.48 + uSunBeat * 0.22);
          }

          if (tex.a < 0.04 && extraFxAlpha < 0.01) discard;

          // Pure tonal luminance + crisp local relief clarity (keeps every likeness, hair strand,
          // hoodie fold & dog fur razor-sharp while harmonizing 100% with the twilight studio palette!)
          float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          float lumL = dot(texture2D(uMap, clamp(uv - vec2(uTexel.x * 1.6, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
          float lumR = dot(texture2D(uMap, clamp(uv + vec2(uTexel.x * 1.6, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
          float lumU = dot(texture2D(uMap, clamp(uv + vec2(0.0, uTexel.y * 1.6), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
          float relief = clamp((lum - (lumL + lumR + lumU) / 3.0) * 1.5, -0.18, 0.26);
          float tone = clamp(pow(lum, 0.88) + relief, 0.0, 1.0);
          // Subtle warm portrait face/eye lift on vocal portraits so expressions glow poetically
          if (uVisualMode == 2 || uVisualMode == 3) {
            float faceLift = smoothstep(0.56, 0.72, uv.y) * smoothstep(0.92, 0.76, uv.y) * smoothstep(0.05, 0.35, lum);
            tone = clamp(tone + faceLift * 0.14, 0.0, 1.0);
          } else if (uVisualMode == 4) {
            // Crisp high-contrast stencil punch on Heligoland monochrome artwork
            tone = clamp(smoothstep(0.06, 0.92, tone) * 1.06, 0.0, 1.0);
          } else if (uVisualMode == 5) {
            // Warm portrait clarity lift on Kendrick's face so features & braids read crisply under the flames
            float faceLift = smoothstep(0.52, 0.62, uv.y) * smoothstep(0.75, 0.65, uv.y) * smoothstep(0.02, 0.34, lum);
            tone = clamp(tone + faceLift * 0.24, 0.0, 1.0);
          } else if (uVisualMode == 6) {
            // Warm portrait clarity lift on seated J. Cole's face & locs against the glowing sunset
            float faceLift = smoothstep(0.68, 0.77, uv.y) * smoothstep(0.92, 0.82, uv.y) * smoothstep(0.02, 0.36, lum);
            tone = clamp(tone + faceLift * 0.26, 0.0, 1.0);
          } else if (uVisualMode == 7) {
            // Crisp vintage film contrast + warm glasses & profile highlight for Nick Waterhouse
            float profLift = smoothstep(0.56, 0.76, uv.y) * smoothstep(0.88, 0.72, uv.y) * smoothstep(0.04, 0.42, lum);
            tone = clamp(tone + profLift * 0.14, 0.0, 1.0);
          } else if (uVisualMode == 8) {
            // Crisp dark post-punk contrast on the balaclava & jumpsuit
            float maskLift = smoothstep(0.55, 0.78, uv.y) * smoothstep(0.95, 0.76, uv.y) * smoothstep(0.05, 0.45, lum);
            tone = clamp(tone + maskLift * 0.10, 0.0, 1.0);
          } else if (uVisualMode == 9) {
            // Authentic high-contrast monochrome helmet-cam film punch for Thom Yorke
            tone = clamp(smoothstep(0.08, 0.94, tone) * 1.04, 0.0, 1.0);
          } else if (uVisualMode == 10) {
            // Crisp 35mm cinema double-exposure clarity on the Exit Music spiral & faces
            tone = clamp(smoothstep(0.06, 0.95, tone) * 1.06, 0.0, 1.0);
          }

          // 3-stop twilight studio palette grade (deep indigo shadows -> warm dusk midtones -> solar ivory highlights)
          vec3 shadowCol = mix(uSkyTop * 0.65, vec3(0.04, 0.05, 0.09), 0.45);
          vec3 midCol    = mix(uSkyHorizon, mix(uSunEdge, uBeatColor, 0.35), 0.54);
          vec3 hiCol     = mix(uSunCore, uBeatColor, 0.24);

          vec3 col = mix(shadowCol, midCol, smoothstep(0.05, 0.56, tone));
          col = mix(col, hiCol, smoothstep(0.48, 0.94, tone) * (0.84 + uSunProximity * 0.22));

          // Per-poster bespoke glowing accents harmonized strictly with the studio palette
          if (uVisualMode == 3) {
            // Portishead "Mysterons": high-fashion smoky silver-noir monochrome portrait
            // + electric acid-cyan (left) & crimson-red (right) anaglyph neon split + chromatic glints!
            vec3 bethNoir = mix(vec3(0.026, 0.032, 0.042), vec3(0.24, 0.30, 0.34), smoothstep(0.05, 0.54, tone));
            bethNoir = mix(bethNoir, vec3(0.88, 0.92, 0.93), smoothstep(0.46, 0.94, tone));
            // Fine 35mm noir silver grain & subtle vertical comb weave
            float bComb = 0.92 + 0.08 * sin(vUv.x * 260.0);
            float bGrain = (fract(sin(dot(floor(uv * 260.0) + floor(uTime * 24.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.048;
            bethNoir = bethNoir * bComb + vec3(bGrain);
            // Crisp anaglyph chromatic dispersion across internal high-contrast edges (hands, cheek, hair!)
            float cOff = 0.0042 + uSunBeat * 0.0068;
            float lumLeft  = dot(texture2D(uMap, clamp(uv - vec2(cOff, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
            float lumRight = dot(texture2D(uMap, clamp(uv + vec2(cOff, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
            bethNoir += vec3(0.14, 0.94, 0.90) * max(0.0, lumRight - lum) * (0.72 + uSunBeat * 0.68);
            bethNoir += vec3(1.00, 0.14, 0.22) * max(0.0, lumLeft  - lum) * (0.78 + uSunBeat * 0.74);
            // Delicate sparkling chromatic micro-glints along Beth's dark sleeves & dress (like reference sequins!)
            vec2 gCell = floor(uv * vec2(78.0, 110.0));
            float gSeed = fract(sin(dot(gCell, vec2(127.1, 311.7))) * 43758.5453);
            if (gSeed > 0.968 && tone < 0.36 && uv.y < 0.62) {
              float gTw = pow(0.5 + 0.5 * sin(uTime * (2.6 + fract(gSeed * 19.0) * 3.0) + gSeed * 40.0), 3.0);
              vec3 gCol = gSeed > 0.986 ? vec3(1.0, 0.18, 0.26) : gSeed > 0.976 ? vec3(0.18, 0.94, 0.90) : vec3(0.95, 0.98, 1.0);
              bethNoir += gCol * gTw * (0.55 + uSunBeat * 0.65);
            }
            col = mix(col, bethNoir, 0.95);
            // Warm glowing cigarette ember pulsing gently near Beth's fingers
            float ember = exp(-length((vUv - vec2(0.84, 0.825)) * vec2(1.0, 1.5)) * 28.0);
            col += vec3(1.0, 0.36, 0.20) * ember * (1.05 + 0.45 * sin(uTime * 4.2) + uSunBeat * 0.65);
          } else if (uVisualMode == 4) {
            // Luminous eclipse halo surging across the Heligoland striped arch on the 91 BPM beat
            float archZone = smoothstep(0.50, 0.66, uv.y);
            col += mix(uSunEdge, uSunCore, 0.58) * archZone * smoothstep(0.32, 0.95, tone) * (0.14 + uSunBeat * 0.34);
          } else if (uVisualMode == 5) {
            // Incandescent solar fire glow on Kendrick's head flames + pale eyes pulse
            vec3 fireHot = mix(vec3(1.0, 0.54, 0.18), uSunCore, smoothstep(0.45, 0.95, tone));
            col = mix(col, fireHot * (1.08 + uSunBeat * 0.42), flameZone * smoothstep(0.18, 0.72, tone));
            float eyeRegion = smoothstep(0.57, 0.63, uv.y) * smoothstep(0.68, 0.63, uv.y) * smoothstep(0.75, 0.95, lum);
            col += uSunCore * eyeRegion * (0.35 + uSunBeat * 0.45);
          } else if (uVisualMode == 8) {
            // Whisper-subtle dark crimson edge highlight on beat (moody, zero disco!)
            float splitAmt = (0.0012 + uSunBeat * 0.0022);
            float lumRShift = dot(texture2D(uMap, clamp(uv + vec2(splitAmt, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
            col += vec3(0.75, 0.18, 0.22) * max(0.0, lumRShift - lum) * (0.45 + uSunBeat * 0.55);
          } else if (uVisualMode == 9) {
            // Delicate vintage helmet-cam silver-grain shimmer & soft muted prism edge on Thom Yorke
            float camGrain = (fract(sin(dot(floor(uv * 220.0) + floor(uTime * 18.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.055;
            col += vec3(camGrain);
          } else if (uVisualMode == 10) {
            // Ethereal cold OK Computer moonlight-cyan tint blended gracefully with the twilight studio gold!
            vec3 moonGrade = mix(vec3(0.04, 0.07, 0.13), vec3(0.74, 0.86, 0.95), smoothstep(0.08, 0.92, tone));
            col = mix(col, moonGrade, 0.56);
            float filmGrain = (fract(sin(dot(floor(uv * 260.0) + floor(uTime * 16.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.04;
            col += vec3(filmGrain);
          }

          // Luminous backlit rim-light hugging the outer silhouette!
          // For Mysterons (Mode 3): signature directional ANAGLYPH NEON CONTOUR (acid-cyan left, electric crimson-red right!)
          float aL = texture2D(uMap, clamp(uv - vec2(uTexel.x * 3.5, 0.0), 0.0, 1.0)).a;
          float aR = texture2D(uMap, clamp(uv + vec2(uTexel.x * 3.5, 0.0), 0.0, 1.0)).a;
          float aD = texture2D(uMap, clamp(uv - vec2(0.0, uTexel.y * 3.5), 0.0, 1.0)).a;
          float aU = texture2D(uMap, clamp(uv + vec2(0.0, uTexel.y * 3.5), 0.0, 1.0)).a;
          float rim = clamp(tex.a - min(min(aL, aR), min(aD, aU)), 0.0, 1.0);
          if (uVisualMode == 3) {
            float rimLeft  = clamp(tex.a - aL, 0.0, 1.0);
            float rimRight = clamp(tex.a - aR, 0.0, 1.0);
            float rimTop   = clamp(tex.a - aU, 0.0, 1.0);
            float rimGain = 0.85 + uSunBeat * 0.72;
            col += vec3(0.14, 0.96, 0.92) * (rimLeft * 1.15 + rimTop * 0.45) * rimGain;
            col += vec3(1.00, 0.14, 0.24) * (rimRight * 1.20 + rimTop * 0.45) * rimGain;
            // Subtle crisp silver-white highlight core on the brightest contour peaks
            col += vec3(0.92, 0.96, 0.98) * rim * 0.26 * (0.6 + uSunBeat * 0.5);
          } else {
            vec3 rimCol = mix(uSunEdge, uSunCore, 0.55 + uSunBeat * 0.28);
            col += rimCol * rim * (0.52 + uSunProximity * 0.54 + uSunBeat * 0.38);
          }

          // Warm solar atmospheric wash syncing softly with the active BPM beat
          float sunWash = (0.10 + uSunProximity * 0.16 + uSunBeat * 0.10) * smoothstep(0.14, 0.86, tone);
          vec3 washCol = uVisualMode == 3
            ? mix(vec3(0.14, 0.72, 0.76), vec3(0.86, 0.18, 0.26), smoothstep(0.32, 0.68, uv.x)) * 0.45
            : mix(uSunEdge, uSunCore, 0.42);
          col += washCol * sunWash;

          // Optional bottom mist dissolve (dissolves jacket waist or shoes smoothly into twilight haze!)
          float mistFade = uBottomMist > 0.01 ? smoothstep(0.0, uBottomMist, vUv.y) : 1.0;

          // For Exit Music (Mode 10): ethereal 35mm cinema double-exposure blend so glowing moonlight,
          // stars & cathedral shafts breathe RIGHT THROUGH the dark areas of the spiral artwork (zero solid sticker!)
          float doubleExpAlpha = uVisualMode == 10
            ? smoothstep(0.08, 0.76, tone) * 0.86 * smoothstep(0.54, 0.22, length((vUv - vec2(0.5, 0.5)) * vec2(1.08, 1.02)))
            : 0.88;
          float spriteAlpha = tex.a * mistFade * doubleExpAlpha;
          float combinedAlpha = clamp(spriteAlpha + extraFxAlpha * (1.0 - spriteAlpha), 0.0, 1.0);
          vec3 finalCol = mix(extraFxCol, col, spriteAlpha / max(0.001, combinedAlpha));
          gl_FragColor = vec4(finalCol, combinedAlpha * boundsAlpha * uFade);
        }
      `,
      transparent: true,
      depthWrite: false,
    })

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(0, SILL_Y, -3.6)
    mesh.visible = false
    this.scene.add(mesh)

    this.balloonMat = mat
    this.balloonMesh = mesh

    Object.entries(this.jukeboxSpecs).forEach(([key, spec]) => {
      loader.load(spec.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearMipmapLinearFilter
        tex.magFilter = THREE.LinearFilter
        this.jukeboxTextures[key] = tex
        spec.aspect = tex.image.width / tex.image.height
        if (this.jukeboxVisualKey === key) {
          this._applyJukeboxVisualSpec(key)
        }
      })
    })
  }

  _applyJukeboxVisualSpec(key) {
    const spec = this.jukeboxSpecs?.[key]
    const tex = this.jukeboxTextures?.[key]
    if (!spec || !this.balloonMat || !this.balloonMesh) return
    const w = spec.h * spec.aspect
    this.balloonMesh.scale.set(w, spec.h, 1)
    this.balloonMat.uniforms.uVisualMode.value = spec.mode
    this.balloonMat.uniforms.uBottomMist.value = spec.bottomMist
    if (tex) {
      this.balloonMat.uniforms.uMap.value = tex
      this.balloonMat.uniforms.uTexel.value.set(1 / tex.image.width, 1 / tex.image.height)
      this.balloonMesh.visible = !this.curtainsForcedOpen
    }
  }

  // ==========================================================================
  // 1C. RADIOHEAD MODIFIED BEAR FERRYMAN RIDING THE 4-ACT AEGEAN WAVES
  //     Sails across the nocturnal sea strictly BEHIND the window mullions
  //     and curtains (z = -3.32), pitching & heaving in lockstep with the
  //     growing ocean swells, graded into moonlit slate-indigo with glowing
  //     arterial crimson eyes & churning waterline sea-foam wake!
  // ==========================================================================
  _buildExitFerryman() {
    const loader = new THREE.TextureLoader()
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uTexel: { value: new THREE.Vector2(1 / 540, 1 / 460) },
        uTime: { value: 0 },
        uWavePhase: { value: 0 },
        uOpacity: { value: 0 },
        uWaveEnergy: { value: 0.2 },
        uClimax: { value: 0 },
        uSunBeat: { value: 0 },
        uWinHalfW: { value: 0.92 },
        uSillY: { value: SILL_Y },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec2 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xy;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec2 uTexel;
        uniform float uTime;
        uniform float uWavePhase;
        uniform float uOpacity;
        uniform float uWaveEnergy;
        uniform float uClimax;
        uniform float uSunBeat;
        uniform float uWinHalfW;
        uniform float uSillY;
        varying vec2 vUv;
        varying vec2 vWorldPos;

        void main() {
          // Clip smoothly inside the architectural window aperture & above the walnut sill
          float edgeX = smoothstep(uWinHalfW + 0.01, uWinHalfW - 0.14, abs(vWorldPos.x));
          float aboveSill = smoothstep(uSillY - 0.005, uSillY + 0.035, vWorldPos.y);
          float winMask = edgeX * aboveSill;
          if (winMask < 0.005 || uOpacity < 0.005) discard;

          // Subtle scythe/oar sway in storm wind (integrated phase -> zero fast-forward jump!)
          vec2 uv = vUv;
          float upperSway = smoothstep(0.32, 0.92, uv.y);
          uv.x += sin(uWavePhase * 1.45 + uv.y * 3.0) * (0.004 + uClimax * 0.007) * upperSway;
          uv = clamp(uv, 0.002, 0.998);

          vec4 tex = texture2D(uMap, uv);
          if (tex.a < 0.05) discard;

          // Dynamic waterline lap along the bottom of the boat hull so it sits PHYSICALLY IN the waves!
          float waterLap = 0.065 + uWaveEnergy * 0.055 + sin(uv.x * 13.0 - uWavePhase * 2.15) * (0.016 + uWaveEnergy * 0.018);
          float aboveWater = smoothstep(waterLap - 0.035, waterLap + 0.055, uv.y);
          if (aboveWater < 0.01) discard;

          vec3 col = tex.rgb;
          float isRedEye = smoothstep(0.45, 0.72, col.r) * smoothstep(0.35, 0.14, col.g) * smoothstep(0.35, 0.14, col.b) * smoothstep(0.42, 0.55, uv.y);
          float isBoatBlue = smoothstep(0.48, 0.72, col.b) * smoothstep(0.30, 0.10, col.r) * smoothstep(0.36, 0.18, uv.y);
          float isWhiteInk = smoothstep(0.70, 0.92, min(col.r, min(col.g, col.b)));

          // Grade bright flat graphic into cohesive 35mm moonlit nocturnal Aegean cinema palette!
          vec3 moonBoat = vec3(0.11, 0.24, 0.36) + vec3(0.08, 0.15, 0.22) * smoothstep(0.10, 0.24, uv.y);
          vec3 moonWhite = vec3(0.76, 0.84, 0.93);
          vec3 velvetCloak = vec3(0.025, 0.034, 0.062);

          vec3 graded = mix(velvetCloak, col * 0.55, smoothstep(0.06, 0.35, dot(col, vec3(0.333))));
          graded = mix(graded, moonBoat, isBoatBlue * 0.92);
          graded = mix(graded, moonWhite, isWhiteInk * 0.88);

          // Living glowing arterial crimson eyes synced to the beating heart & 60 BPM pulse!
          vec3 eyeGlow = vec3(0.96, 0.18, 0.22) * (1.05 + uSunBeat * 0.55 + uClimax * 0.45);
          graded = mix(graded, eyeGlow, isRedEye);

          // Soft moonlit silver rim-light along the top edges of ears, scythe & bow
          float aUp = texture2D(uMap, clamp(uv + vec2(0.0, uTexel.y * 3.0), 0.0, 1.0)).a;
          float rimTop = clamp(tex.a - aUp, 0.0, 1.0);
          graded += vec3(0.72, 0.86, 0.98) * rimTop * (0.48 + uSunBeat * 0.26 + uClimax * 0.28);

          // Subtle crimson heart-light reflection grazing the scythe blade & upper hull
          graded += vec3(0.85, 0.26, 0.32) * (isWhiteInk * 0.14 + isBoatBlue * 0.10) * (0.45 + uSunBeat * 0.45);

          // Churning white sea-foam wake & dark water contact blend right at the moving waterline!
          float foamBand = exp(-pow((uv.y - (waterLap + 0.022)) / (0.024 + uWaveEnergy * 0.018), 2.0));
          float foamWave = 0.5 + 0.5 * sin(uv.x * 26.0 - uWavePhase * 2.95);
          vec3 foamCol = mix(vec3(0.68, 0.82, 0.96), vec3(0.96, 0.98, 1.0), foamWave);
          graded = mix(graded, foamCol, foamBand * (0.28 + uWaveEnergy * 0.48 + uClimax * 0.24) * smoothstep(0.02, 0.14, uv.x) * smoothstep(0.98, 0.86, uv.x));

          // Blend softly into dark wet water shadow just below the foam line
          graded = mix(vec3(0.018, 0.036, 0.075), graded, smoothstep(waterLap - 0.01, waterLap + 0.08, uv.y));

          float outA = tex.a * aboveWater * winMask * uOpacity * 0.92;
          gl_FragColor = vec4(graded, outA);
        }
      `,
      transparent: true,
      depthWrite: false,
    })

    loader.load(radioheadFerrymanSrc, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.anisotropy = 4
      mat.uniforms.uMap.value = tex
      if (tex.image?.width && tex.image?.height) {
        mat.uniforms.uTexel.value.set(1 / tex.image.width, 1 / tex.image.height)
      }
    })

    this.ferrymanMat = mat
    this.ferrymanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    this.ferrymanMesh.position.set(0, SILL_Y + 0.18, -3.32)
    this.ferrymanMesh.visible = false
    this.scene.add(this.ferrymanMesh)
  }

  // Exact JS twin of vistaMat's mid-sea Gerstner wave crest (layerT = 0.50) so the Ferryman rides the live waves 1:1!
  _evalExitWaveUvY(uX, wavePhase, t, waveEnergy, climax, sunBeat, vistaAspect) {
    const horizon = 0.21
    const layerT = 0.50
    const baseY = horizon * (0.86 - layerT * 0.68) // ~0.1092
    const swellAmp = 0.008 + waveEnergy * 0.026 + climax * (0.024 + sunBeat * 0.012)
    const depthAmp = swellAmp * (0.42 + layerT * 1.15)
    const freq = 5.2 - layerT * 1.85
    const ph = wavePhase * (0.65 + layerT * 0.55) + 2.0 * 2.17
    const s1 = Math.sin(uX * freq * vistaAspect + ph + Math.sin(uX * 3.1 - t * 0.45 + 2.0) * 0.65)
    const s2 = Math.sin(uX * (freq * 1.85) * vistaAspect - ph * 1.28 + 2.8) * (0.35 + waveEnergy * 0.25)
    const sharpPeak = Math.pow(Math.max(0, Math.min(1, 0.5 + 0.5 * s1)), 1.45 + waveEnergy * 0.85) * 2.0 - 1.0
    return baseY + (sharpPeak * 0.72 + s2 * 0.28) * depthAmp
  }

  // ==========================================================================
  // 2. CLEAN WARM HARDWOOD STUDIO FLOOR (with Sunset Window Light Pool)
  // ==========================================================================
  _buildWoodFloor() {
    const floorH = FLOOR_Y + 1.0
    const geo = new THREE.PlaneGeometry(16, floorH)
    geo.translate(0, -floorH / 2, 0)

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRetro: { value: 0.0 },
        uAccent: { value: new THREE.Color(THEMES[0].accent) },
        uSunEdge: { value: new THREE.Color(THEMES[0].sunEdge) },
        uWinHalfRatio: { value: 0.56 },
        uCurtainOpen: { value: 0.0 },
        uFireFlicker: { value: 1.0 },
        uFireScreenU: { value: 0.5 },
        uSunBeat: { value: 0.0 },
        uBeatColor: { value: new THREE.Color(THEMES[0].accent) },
        uMullionVis: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uRetro;
        uniform vec3 uAccent;
        uniform vec3 uSunEdge;
        uniform float uWinHalfRatio;
        uniform float uCurtainOpen;
        uniform float uFireFlicker;
        uniform float uFireScreenU;
        uniform float uSunBeat;
        uniform vec3 uBeatColor;
        uniform float uMullionVis;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          // Smooth hardwood by default; subtle 8-bit wood snap only when CRT mode is enabled
          vec2 res = vec2(260.0, 88.0);
          vec2 uv = uRetro > 0.5 ? (floor(vUv * res) + 0.5) / res : vUv;

          // Perspective coordinates receding gently toward the studio baseboard
          float depth = max(0.06, 1.0 - uv.y * 0.72);
          float px = (uv.x - 0.5) * 14.0 / depth;
          float pz = 1.0 / depth;

          // Architectural smoked-walnut / oak hardwood planks
          float plankIdx = floor(px * 1.15);
          float plankEdge = abs(fract(px * 1.15) - 0.5);
          float seamX = 1.0 - smoothstep(0.465, 0.495, plankEdge);

          float stagger = fract(sin(plankIdx * 17.3) * 437.5);
          float rowCoord = pz * 1.4 + stagger * 2.0;
          float seamZ = 1.0 - smoothstep(0.475, 0.498, abs(fract(rowCoord) - 0.5));

          // Subtle natural plank-to-plank warmth variation + fine wood grain
          float toneVar = 0.88 + 0.24 * hash(vec2(plankIdx, floor(rowCoord)));
          float grain = sin(px * 38.0 + sin(pz * 9.0 + plankIdx) * 1.6) * 0.035;

          vec3 woodDark = vec3(0.062, 0.046, 0.044);
          vec3 woodMid  = vec3(0.115, 0.082, 0.068);
          vec3 col = mix(woodDark, woodMid, toneVar * 0.65 + grain);

          // Crisp architectural plank bevel seams
          col *= (0.76 + 0.24 * seamX * seamZ);

          // Tasteful woven Mediterranean charcoal-oatmeal flatweave area rug centered cleanly in front of the built-in hearth
          float rugCx = 0.0;
          float rugCz = 2.02;
          float rugRx = 3.10;
          float rugRz = 0.62;
          float rdx = abs(px - rugCx) - rugRx;
          float rdz = abs(pz - rugCz) - rugRz;
          float rugSdf = max(rdx, rdz);

          // Subtle soft contact shadow where rug meets hardwood planks
          float rugShadow = smoothstep(0.24, 0.0, rugSdf) * (1.0 - smoothstep(0.02, -0.02, rugSdf));
          col *= (1.0 - rugShadow * 0.34);

          float rugMask = smoothstep(0.045, -0.035, rugSdf);
          if (rugMask > 0.001) {
            // Fine woven bouclé / flatweave linen texture
            float weaveA = sin(px * 46.0 + floor(pz * 34.0) * 1.57) * 0.5 + 0.5;
            float weaveB = sin(pz * 54.0) * 0.5 + 0.5;
            float fabric = (weaveA * 0.62 + weaveB * 0.38) * 0.024;

            vec3 rugBase = vec3(0.072, 0.068, 0.078) + fabric;
            // Subtle warm-oatmeal architectural double border stripe inset from rug edge
            float insetDist = -rugSdf;
            float borderLine = smoothstep(0.035, 0.0, abs(insetDist - 0.14))
                             + smoothstep(0.022, 0.0, abs(insetDist - 0.22)) * 0.65;
            vec3 rugCol = mix(rugBase, vec3(0.20, 0.175, 0.155), clamp(borderLine, 0.0, 1.0) * 0.42);
            // Subtle woven darker outer binding hem
            float hem = smoothstep(0.065, 0.0, insetDist);
            rugCol *= (1.0 - hem * 0.22);

            col = mix(col, rugCol, rugMask);
          }

          // Soft warm sunset light streaming through the parted curtains onto the hardwood & rug!
          float distFromCenter = abs(uv.x - 0.5) * 2.0;
          float apertureFactor = mix(0.28, 1.0, uCurtainOpen);
          float effectiveWin = uWinHalfRatio * apertureFactor;
          float beamSpread = mix(effectiveWin * 0.72, effectiveWin * 1.12, 1.0 - uv.y);
          float windowPool = smoothstep(beamSpread + 0.16, beamSpread - 0.14, distFromCenter)
                           * smoothstep(0.0, 0.82, uv.y);
          // Subtle satin specular sheen on the oiled wood planks (pulses softly with sunset beat & harmonic color!)
          float satin = (0.7 + 0.3 * sin(px * 2.5)) * smoothstep(0.12, 0.95, uv.y);
          vec3 poolCol = mix(mix(uSunEdge, uAccent, 0.5), uBeatColor, 0.32);
          col += poolCol * windowPool * satin * mix(0.18, 0.25, uCurtainOpen) * (1.0 + uSunBeat * 0.38);

          // Live warm flickering firelight radiating forward from the centered built-in wall fireplace across planks & rug!
          vec2 fireDelta = vec2((uv.x - uFireScreenU) * 2.5, (uv.y - 0.92) * 1.35);
          float fireDist = length(fireDelta);
          float firePool = exp(-fireDist * fireDist * 1.85) * smoothstep(0.05, 0.85, uv.y);
          float fireCore = exp(-fireDist * fireDist * 6.0) * smoothstep(0.40, 0.94, uv.y);
          vec3 hearthWarm = vec3(1.0, 0.52, 0.18);
          vec3 hearthGold = vec3(1.0, 0.78, 0.38);
          col += (hearthWarm * firePool * 0.30 + hearthGold * fireCore * 0.18) * uFireFlicker * (0.72 + 0.28 * satin);

          // Subtle soft mullion shadow lines cast gently across the floor (fade out with mullions in Scene Mode!)
          float m1 = exp(-pow((abs(uv.x - 0.5) - uWinHalfRatio * 0.17) * 55.0, 2.0));
          col *= (1.0 - m1 * windowPool * 0.14 * uMullionVis);

          // Gentle ambient occlusion darkening right under the baseboard wall seam
          float wallAO = smoothstep(1.0, 0.86, uv.y);
          col *= (0.55 + 0.45 * wallAO);

          // Subtle edge vignette toward room corners
          col *= smoothstep(1.35, 0.38, distFromCenter);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthWrite: false,
    })

    this.floorMat = mat
    this.floorMesh = new THREE.Mesh(geo, mat)
    this.floorMesh.position.set(0, FLOOR_Y, -2.5)
    this.scene.add(this.floorMesh)
  }

  // ==========================================================================
  // 3. CLEAN ARCHITECTURAL STUDIO WALLS, WINDOW MULLIONS & WOOD WINDOWSILL
  // ==========================================================================
  _buildArchitecturalWalls() {
    this.wallGroup = new THREE.Group()
    this.wallGroup.position.z = -2.2
    this.scene.add(this.wallGroup)

    // Subtle Venetian matte-plaster studio walls with warm dusk light falloff & beat-reactive ambient bounce
    this.wallMat = new THREE.ShaderMaterial({
      uniforms: {
        uWallColor: { value: new THREE.Color(THEMES[0].wallTint) },
        uSunEdge: { value: new THREE.Color(THEMES[0].sunEdge) },
        uBeatColor: { value: new THREE.Color(THEMES[0].accent) },
        uSunBeat: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uWallColor;
        uniform vec3 uSunEdge;
        uniform vec3 uBeatColor;
        uniform float uSunBeat;
        void main() {
          // Subtle soft matte plaster vertical gradient (richer near ceiling, gently warmed mid-wall)
          float topShade = smoothstep(1.0, 0.62, vUv.y);
          float botShade = smoothstep(0.0, 0.28, vUv.y);
          vec3 col = uWallColor * (0.78 + 0.28 * topShade * (0.72 + 0.28 * botShade));
          // Whisper-thin warm ambient bounce from the Aegean window & harmonic beat light wash
          float midGlow = exp(-pow((vUv.y - 0.56) / 0.34, 2.0));
          vec3 bounceCol = mix(uSunEdge, uBeatColor, 0.42);
          col += bounceCol * midGlow * (0.028 + uSunBeat * 0.026);
          // Ultra-fine matte architectural plaster grain
          float grain = fract(sin(dot(floor(vUv * 420.0), vec2(12.9898, 78.233))) * 43758.5453) * 0.01;
          col += grain - 0.005;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
    const trimMat = new THREE.MeshBasicMaterial({ color: 0x0b0d14 })
    const sillWoodMat = new THREE.MeshBasicMaterial({ color: 0x3b271c })
    const sillHiMat = new THREE.MeshBasicMaterial({ color: 0x6b4b38, transparent: true, opacity: 0.65 })
    const baseboardMat = new THREE.MeshBasicMaterial({ color: 0x0d1018 })
    const revealGlowMat = new THREE.MeshBasicMaterial({
      color: THEMES[0].accent,
      transparent: true,
      opacity: 0.14,
    })
    this.revealGlowMat = revealGlowMat

    // Wall segments around the panoramic window aperture
    this.wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), this.wallMat)
    this.wallRight = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), this.wallMat)
    this.wallTop = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), this.wallMat)
    this.wallLower = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), this.wallMat)

    // Sleek dark architectural window frame + 2 slim vertical mullions (clean 3-pane villa window)
    this.frameTop = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.022), trimMat)
    this.frameBottom = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.024), trimMat)
    this.frameLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 1), trimMat)
    this.frameRight = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 1), trimMat)
    this.mullionMat = new THREE.MeshBasicMaterial({ color: 0x0b0d14, transparent: true, opacity: 1.0 })
    this.mullionL = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 1), this.mullionMat)
    this.mullionR = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 1), this.mullionMat)

    // Warm sunset light catching the inner vertical window jambs
    this.jambGlowL = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 1), revealGlowMat)
    this.jambGlowR = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 1), revealGlowMat)

    // Warm walnut windowsill ledge + subtle sunlit top highlight + architectural baseboard
    this.windowSill = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.036), sillWoodMat)
    this.windowSillHi = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.008), sillHiMat)
    this.baseboard = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.032), baseboardMat)

    ;[
      this.wallLeft,
      this.wallRight,
      this.wallTop,
      this.wallLower,
      this.jambGlowL,
      this.jambGlowR,
      this.frameTop,
      this.frameBottom,
      this.frameLeft,
      this.frameRight,
      this.mullionL,
      this.mullionR,
      this.windowSill,
      this.windowSillHi,
      this.baseboard,
    ].forEach((m) => this.wallGroup.add(m))

    // Depth layering inside wallGroup
    this.jambGlowL.position.z = 0.01
    this.jambGlowR.position.z = 0.01
    ;[this.frameTop, this.frameBottom, this.frameLeft, this.frameRight, this.mullionL, this.mullionR].forEach(
      (m) => (m.position.z = 0.02)
    )
    this.windowSill.position.z = 0.03
    this.windowSillHi.position.z = 0.035
    this.baseboard.position.z = 0.025
  }

  // ==========================================================================
  // 3B. TAILORED MATTE-BLACK ARCHITECTURAL WINDOW CURTAINS
  //     Slightly parted at the top of the page, gliding smoothly open as you
  //     scroll down to reveal the full panoramic Aegean view & sunset light!
  // ==========================================================================
  _buildWindowCurtains() {
    this.curtainGroup = new THREE.Group()
    this.curtainGroup.position.z = -1.92
    this.scene.add(this.curtainGroup)

    // Sleek architectural matte-black ceiling/wall curtain track + subtle brushed highlight + end caps
    const rodMat = new THREE.MeshBasicMaterial({ color: 0x090b10 })
    const rodHiMat = new THREE.MeshBasicMaterial({ color: 0x2a3040, transparent: true, opacity: 0.75 })
    const capMat = new THREE.MeshBasicMaterial({ color: 0x171b24 })

    this.curtainRod = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.015), rodMat)
    this.curtainRodHi = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.003), rodHiMat)
    this.curtainCapL = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.022), capMat)
    this.curtainCapR = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.022), capMat)
    this.curtainRod.position.z = 0.02
    this.curtainRodHi.position.z = 0.025
    this.curtainCapL.position.z = 0.026
    this.curtainCapR.position.z = 0.026
    this.curtainGroup.add(this.curtainRod, this.curtainRodHi, this.curtainCapL, this.curtainCapR)

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpen: { value: 0.0 },
        uSway: { value: 0.0 },
        uRetro: { value: 0.0 },
        uSunEdge: { value: new THREE.Color(THEMES[0].sunEdge) },
        uSunCore: { value: new THREE.Color(THEMES[0].sunCore) },
        uAccent: { value: new THREE.Color(THEMES[0].accent) },
        uFireFlicker: { value: 1.0 },
        uSunBeat: { value: 0.0 },
        uBeatColor: { value: new THREE.Color(THEMES[0].sunEdge) },
        uBeatPhase: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uOpen;
        uniform float uSway;
        uniform float uRetro;
        uniform vec3 uSunEdge;
        uniform vec3 uSunCore;
        uniform vec3 uAccent;
        uniform float uFireFlicker;
        uniform float uSunBeat;
        uniform vec3 uBeatColor;
        uniform float uMullionVis;
        uniform float uBeatPhase;

        vec4 renderPanel(vec2 uv, float edge, float sideSign) {
          // sideSign: +1.0 for left panel (fabric covers uv.x <= edge), -1.0 for right panel (uv.x >= edge)
          float y = uv.y;
          float drop = 1.0 - y;

          // Subtle natural linen hang curve + soft Aegean breeze + smooth scroll inertia
          float breeze = sin(uTime * 0.85 + y * 2.4 + sideSign * 1.1) * 0.0028 * drop;
          float inertia = uSway * 0.036 * sideSign * pow(drop, 1.45);
          float drapeCurve = -sin(y * 3.14159) * 0.0065 * sideSign * (1.0 - uOpen * 0.45);
          float dynEdge = edge + breeze + inertia + drapeCurve;

          // Positive inside the curtain panel, negative outside (open window gap)
          float signedDist = (dynEdge - uv.x) * sideSign;
          float panelWidth = max(0.035, sideSign > 0.0 ? dynEdge : (1.0 - dynEdge));

          // Soft cast shadow falling onto the glass & sill just outside the curtain edge
          if (signedDist < 0.0) {
            float outside = -signedDist;
            float sh = exp(-outside * 68.0) * 0.46;
            // Subtle shadow feather near top rod
            sh *= smoothstep(1.0, 0.96, y);
            return vec4(vec3(0.015, 0.018, 0.028), sh);
          }

          // Smooth anti-aliased inner fabric hem
          float edgeAlpha = smoothstep(0.0, 0.0022, signedDist);

          // Normalized fabric coordinate p in [0, 1] from outer edge (0) to inner edge (1):
          // Keeps the same tailored pleats attached to the cloth and compresses them naturally as it opens!
          float p = clamp((panelWidth - signedDist) / panelWidth, 0.0, 1.0);

          // Tailored ripple-fold vertical pleats (7.5 primary deep folds per panel)
          float pleatPhase = p * 7.5 * 6.283185 + 0.85 + sin(y * 2.1 + uTime * 0.45) * 0.14 * drop;
          float fold = sin(pleatPhase);
          float foldNormal = cos(pleatPhase); // +1 facing center window, -1 facing outer wall
          float subFold = sin(p * 15.0 * 6.283185 + y * 1.8) * 0.16;

          // Deep matte-black tailored linen / heavy blackout velvet palette
          vec3 blackDeep  = vec3(0.016, 0.018, 0.024);
          vec3 blackMid   = vec3(0.044, 0.048, 0.060);
          vec3 blackCrest = vec3(0.088, 0.094, 0.112);

          float crest = clamp(0.5 + 0.5 * (fold * 0.86 + subFold), 0.0, 1.0);
          vec3 col = mix(blackDeep, blackMid, smoothstep(0.08, 0.68, crest));
          col = mix(col, blackCrest, smoothstep(0.62, 1.0, crest) * 0.62);

          // Directional Aegean dusk light grazing the center-facing side of each fold (harmonic beat tint!)
          float facingSun = clamp(-foldNormal, 0.0, 1.0);
          float nearWindowGap = smoothstep(0.08, 1.0, p);
          float sunHeightBand = exp(-pow((y - 0.36) / 0.44, 2.0));
          vec3 paletteLight = mix(mix(uSunEdge, uAccent, 0.42), uBeatColor, 0.35 + uSunBeat * 0.28);
          col += mix(paletteLight, uSunCore, 0.25) * facingSun * nearWindowGap * (0.065 + 0.095 * sunHeightBand) * (1.0 + uSunBeat * 0.32);

          // Crisp palette-reactive rim-light & delicate sunlit translucency along the inner vertical drape edge
          float innerRim = exp(-signedDist * 74.0);
          float innerBleed = exp(-signedDist * 22.0) * sunHeightBand;
          float beatLift = 1.0 + uSunBeat * 0.46;
          col += mix(uBeatColor, uSunCore, 0.42) * innerRim * (0.20 + 0.28 * sunHeightBand) * beatLift;
          col += paletteLight * innerBleed * (0.045 + 0.055 * crest) * beatLift;

          // Subtle architectural palette-sheen woven trim bands with a traveling rhythmic wave shimmer!
          float hemBandA = exp(-pow((y - 0.092) / 0.0055, 2.0));
          float hemBandB = exp(-pow((y - 0.072) / 0.0028, 2.0)) * 0.65;
          float topBand  = exp(-pow((y - 0.918) / 0.0042, 2.0)) * 0.72;
          float trimMask = clamp(hemBandA + hemBandB + topBand, 0.0, 1.0);
          float pleatWave = 0.55 + 0.45 * sin(p * 10.0 - uBeatPhase * 6.28318);
          float trimSheen = (0.32 + 0.68 * smoothstep(0.25, 0.92, crest) + 0.45 * facingSun) * (0.85 + uSunBeat * 0.48 * pleatWave);
          col += mix(uAccent, uBeatColor, 0.52) * trimMask * trimSheen * 0.26;

          // Warm recessed ceiling-cove grazing downlight shifting subtly with each beat's harmonic pattern
          float coveWash = exp(-pow((1.0 - y) / 0.22, 1.65)) * (0.45 + 0.55 * smoothstep(0.2, 0.95, crest));
          col += mix(uSunCore, uBeatColor, 0.45) * coveWash * (0.105 + uSunBeat * 0.055);

          // Subtle live warm amber firelight bounce grazing the lower inner curtain folds
          float fireBounce = exp(-pow(y / 0.28, 1.7)) * smoothstep(0.18, 1.0, p) * (0.45 + 0.55 * facingSun);
          col += vec3(1.0, 0.54, 0.20) * fireBounce * 0.078 * uFireFlicker;

          // Subtle fine matte woven textile micro-grain
          float weave = sin(uv.x * 780.0) * sin(uv.y * 520.0) * 0.0055;
          col += weave * (0.5 + 0.5 * crest);

          // Subtle pinch-pleat heading folds & top track shadow
          float topShade = 0.62 + 0.38 * smoothstep(1.0, 0.93, y);
          float topPinch = 1.0 + sin(pleatPhase) * 0.14 * smoothstep(0.88, 0.99, y);
          col *= topShade * topPinch;

          // Soft ambient occlusion at the bottom hem kissing the walnut floor/baseboard
          col *= (0.72 + 0.28 * smoothstep(0.0, 0.075, y));

          return vec4(col, edgeAlpha);
        }

        void main() {
          vec2 res = vec2(260.0, 160.0);
          vec2 uv = uRetro > 0.5 ? (floor(vUv * res) + 0.5) / res : vUv;

          // Slightly parted at top (37% each side => 26% center sunset gap);
          // smoothly glides open as you scroll down (6.8% slim tailored side stacks => 86.4% full panorama!)
          float leftEdge = mix(0.37, 0.068, uOpen);
          float rightEdge = 1.0 - leftEdge;

          vec4 L = renderPanel(uv, leftEdge, 1.0);
          vec4 R = renderPanel(uv, rightEdge, -1.0);

          // Composite left and right panels (they never overlap, only shadows can softly meet)
          float outA = max(L.a, R.a);
          if (outA < 0.004) discard;
          vec3 outCol = L.a >= R.a ? L.rgb : R.rgb;

          gl_FragColor = vec4(outCol, outA);
        }
      `,
      transparent: true,
      depthWrite: false,
    })

    this.curtainMat = mat
    this.curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    this.curtainMesh.position.z = 0.0
    this.curtainGroup.add(this.curtainMesh)
  }

  // ==========================================================================
  // 4. MUSEUM-FRAMED GALLERY ART PRINTS MOUNTED ON LEFT & RIGHT STUDIO WALLS
  //    (Replaces clunky floating banners with classy architectural gallery frames!)
  // ==========================================================================
  _buildFramedWallArt() {
    this.artFrames = []
    const loader = new THREE.TextureLoader()
    const shadowTex = makeDropShadowTex()
    const lampTex = makeSoftGlowTex()

    const configs = [
      { id: 'poster-kendrick',       side: 'left',  row: 'top',    imgSrc: signImgLeftSrc },
      { id: 'poster-nickwaterhouse', side: 'left',  row: 'middle', imgSrc: nickWaterhousePosterSrc },
      { id: 'poster-portishead',     side: 'left',  row: 'bottom', imgSrc: portisheadImgSrc },
      { id: 'poster-jcole',          side: 'right', row: 'top',    imgSrc: signImgRightSrc },
      { id: 'poster-fontainesdc',    side: 'right', row: 'middle', imgSrc: fontainesDcPosterSrc },
      { id: 'poster-massiveattack',  side: 'right', row: 'bottom', imgSrc: mezzanineImgSrc },
    ]

    configs.forEach(({ id, side, row, imgSrc }) => {
      const group = new THREE.Group()
      const initY = row === 'top' ? 0.62 : row === 'middle' ? 0.26 : -0.10
      group.position.set(0, initY, -2.05)
      group.userData = { id, side, row, artAspect: 1, outW: 0.28, outH: 0.28 }
      this.scene.add(group)
      this.artFrames.push(group)

      // Soft warm picture-light spot wash on the studio wall above each frame
      const wallWash = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: lampTex,
          color: 0xf0cfa0,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      wallWash.position.set(0, 0.14, -0.04)
      group.add(wallWash)
      group.userData.wallWash = wallWash

      // Soft architectural wall drop shadow
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.4),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.82, depthWrite: false })
      )
      shadow.position.set(side === 'left' ? -0.01 : 0.01, -0.014, -0.03)
      group.add(shadow)
      group.userData.shadow = shadow

      // Dark matte walnut / espresso gallery frame
      const outerFrame = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.36),
        new THREE.MeshBasicMaterial({ color: 0x1b1614 })
      )
      outerFrame.position.z = -0.015
      group.add(outerFrame)
      group.userData.outerFrame = outerFrame

      // Fine warm-bronze inner bevel hairline
      const innerBevel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.34),
        new THREE.MeshBasicMaterial({ color: 0x3b312a })
      )
      innerBevel.position.z = -0.01
      group.add(innerBevel)
      group.userData.innerBevel = innerBevel

      // Subtle museum off-white / warm-linen matboard
      const matBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(0.33, 0.33),
        new THREE.MeshBasicMaterial({ color: 0xe7e1d5 })
      )
      matBoard.position.z = -0.005
      group.add(matBoard)
      group.userData.matBoard = matBoard

      // Artwork print
      const imgMat = new THREE.MeshBasicMaterial({ transparent: true })
      const imgPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), imgMat)
      imgPlane.position.z = 0
      group.add(imgPlane)
      group.userData.imgPlane = imgPlane

      // Subtle sleek brass picture light bar mounted just above the frame
      const lightBar = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, 0.009),
        new THREE.MeshBasicMaterial({ color: 0x8f7454 })
      )
      lightBar.position.z = 0.01
      group.add(lightBar)
      group.userData.lightBar = lightBar

      loader.load(imgSrc, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        imgMat.map = tex
        imgMat.needsUpdate = true
        group.userData.artAspect = tex.image.width / tex.image.height
        this._layoutRoomAndArt()
      })
    })
  }

  _layoutRoomAndArt() {
    const aspect = this.aspect || window.innerWidth / Math.max(1, window.innerHeight)
    const isPortrait = aspect < 0.92

    // Keep identical architectural proportion on BOTH desktop and portrait mobile:
    // Left & right museum gallery walls flank the panoramic Aegean window so all 6 clickable wall posters show cleanly!
    let wallWidth
    if (isPortrait) {
      wallWidth = Math.max(0.115, aspect * 0.27)
      this.winHalfW = Math.max(0.24, aspect - wallWidth)
    } else {
      wallWidth = Math.max(0.28, Math.min(0.46, aspect * 0.255))
      this.winHalfW = Math.max(0.55, aspect - wallWidth)
    }
    const winW = this.winHalfW * 2
    const winH = WIN_TOP_Y - SILL_Y
    const winCenterY = (SILL_Y + WIN_TOP_Y) / 2

    // Scale Aegean vista cleanly behind window aperture (slight bleed for parallax)
    this.vistaMesh.scale.set(winW + 0.08, winH + 0.06, 1)
    this.vistaMesh.position.set(0, winCenterY, -4.5)
    this.vistaMat.uniforms.uAspect.value = winW / winH

    // Keep bespoke mini-scenes pinned strictly behind the window mullions & curtains!
    if (this.exitMusicMesh) {
      this.exitMusicMesh.scale.set(winW, winH, 1)
      this.exitMusicMesh.position.set(0, winCenterY, -3.4)
    }
    if (this.mysteronsMesh) {
      this.mysteronsMesh.scale.set(winW, winH, 1)
      this.mysteronsMesh.position.set(0, winCenterY, -3.85)
    }
    if (this.massiveAttackMesh) {
      this.massiveAttackMesh.scale.set(winW, winH, 1)
      this.massiveAttackMesh.position.set(0, winCenterY, -3.34)
    }
    if (this.jigsawMesh) {
      this.jigsawMesh.scale.set(winW, winH, 1)
      this.jigsawMesh.position.set(0, winCenterY, -3.32)
    }
    if (this.diabloMesh) {
      this.diabloMesh.scale.set(winW, winH, 1)
      this.diabloMesh.position.set(0, winCenterY, -3.30)
    }
    if (this.tafLathosMesh) {
      this.tafLathosMesh.scale.set(winW, winH, 1)
      this.tafLathosMesh.position.set(0, winCenterY, -3.31)
    }
    if (this.activeMemberMesh) {
      this.activeMemberMesh.scale.set(winW, winH, 1)
      this.activeMemberMesh.position.set(0, winCenterY, -3.305)
    }
    if (this.humbleScene) {
      this.humbleScene.layout(winW, winH, SILL_Y, WIN_TOP_Y, this.winHalfW)
    }
    if (this.damnScene) {
      this.damnScene.layout(winW, winH, SILL_Y, WIN_TOP_Y, this.winHalfW)
    }

    // Floor window sunlight pool ratio
    if (this.floorMat) {
      this.floorMat.uniforms.uWinHalfRatio.value = this.winHalfW / aspect
    }

    // Left & right studio walls
    const sideWallW = aspect - this.winHalfW + 0.2
    const sideWallH = 1.0 - FLOOR_Y
    const sideWallCenterY = (1.0 + FLOOR_Y) / 2
    this.wallLeft.scale.set(sideWallW, sideWallH / 2, 1)
    this.wallLeft.position.set(-this.winHalfW - sideWallW / 2, sideWallCenterY, 0)
    this.wallRight.scale.set(sideWallW, sideWallH / 2, 1)
    this.wallRight.position.set(this.winHalfW + sideWallW / 2, sideWallCenterY, 0)

    // Top soffit wall above window
    const topH = Math.max(0.05, 1.0 - WIN_TOP_Y + 0.05)
    this.wallTop.scale.set(aspect * 2.2, topH, 1)
    this.wallTop.position.set(0, WIN_TOP_Y + topH / 2, 0)

    // Lower knee wall between floor and windowsill
    const lowH = Math.max(0.02, SILL_Y - FLOOR_Y)
    this.wallLower.scale.set(winW + 0.04, lowH, 1)
    this.wallLower.position.set(0, FLOOR_Y + lowH / 2, 0)

    // Window trim + 2 slender mullions (classic 3-bay Aegean panorama)
    this.frameTop.scale.set(winW + 0.04, 1, 1)
    this.frameTop.position.set(0, WIN_TOP_Y, 0.02)
    this.frameBottom.scale.set(winW + 0.04, 1, 1)
    this.frameBottom.position.set(0, SILL_Y, 0.02)
    this.frameLeft.scale.set(1, winH + 0.02, 1)
    this.frameLeft.position.set(-this.winHalfW, winCenterY, 0.02)
    this.frameRight.scale.set(1, winH + 0.02, 1)
    this.frameRight.position.set(this.winHalfW, winCenterY, 0.02)

    this.mullionL.scale.set(1, winH, 1)
    this.mullionL.position.set(-this.winHalfW * 0.36, winCenterY, 0.02)
    this.mullionR.scale.set(1, winH, 1)
    this.mullionR.position.set(this.winHalfW * 0.36, winCenterY, 0.02)

    this.jambGlowL.scale.set(1, winH, 1)
    this.jambGlowL.position.set(-this.winHalfW - 0.016, winCenterY, 0.01)
    this.jambGlowR.scale.set(1, winH, 1)
    this.jambGlowR.position.set(this.winHalfW + 0.016, winCenterY, 0.01)

    // Warm walnut windowsill + highlight + floor baseboard
    this.windowSill.scale.set(winW + 0.09, 1, 1)
    this.windowSill.position.set(0, SILL_Y - 0.012, 0.03)
    this.windowSillHi.scale.set(winW + 0.08, 1, 1)
    this.windowSillHi.position.set(0, SILL_Y + 0.004, 0.035)
    this.baseboard.scale.set(aspect * 2.2, 1, 1)
    this.baseboard.position.set(0, FLOOR_Y + 0.015, 0.025)

    // Tailored matte-black architectural window curtains resting cleanly right at the walnut windowsill (never hanging over the hearth!)
    if (this.curtainMesh) {
      const curtainW = winW + 0.08
      const curtainTopY = WIN_TOP_Y + 0.028
      const curtainBottomY = SILL_Y + 0.008
      const curtainH = curtainTopY - curtainBottomY
      const curtainCenterY = (curtainTopY + curtainBottomY) / 2

      this.curtainMesh.scale.set(curtainW, curtainH, 1)
      this.curtainMesh.position.set(0, curtainCenterY, 0)

      const rodW = curtainW + 0.04
      this.curtainRod.scale.set(rodW, 1, 1)
      this.curtainRod.position.set(0, curtainTopY + 0.004, 0.02)
      this.curtainRodHi.scale.set(rodW, 1, 1)
      this.curtainRodHi.position.set(0, curtainTopY + 0.008, 0.025)
      this.curtainCapL.position.set(-rodW / 2 - 0.006, curtainTopY + 0.004, 0.026)
      this.curtainCapR.position.set(rodW / 2 + 0.006, curtainTopY + 0.004, 0.026)
    }

    // Symmetric 3x3 museum gallery columns on left & right studio walls — visible & selectable on BOTH web and mobile!
    // Left wall:  Kendrick Lamar (top) · Nick Waterhouse Never Twice (middle) · Portishead Dummy (bottom)
    // Right wall: J. Cole (top)        · Fontaines D.C. Romance (middle)      · Massive Attack Mezzanine (bottom)
    const maxFrameW = isPortrait ? wallWidth * 0.80 : Math.max(0.14, wallWidth * 0.64)
    const maxFrameH = isPortrait ? 0.165 : 0.26
    this.artFrames.forEach((group) => {
      const { side, row, artAspect, imgPlane, matBoard, innerBevel, outerFrame, shadow, wallWash, lightBar } =
        group.userData
      const wallCenterX = side === 'left' ? -(this.winHalfW + wallWidth / 2) : this.winHalfW + wallWidth / 2
      const frameY = isPortrait
        ? (row === 'top' ? 0.56 : row === 'middle' ? 0.24 : -0.08)
        : (row === 'top' ? 0.62 : row === 'middle' ? 0.26 : -0.10)
      group.position.set(wallCenterX, frameY, -2.05)

      const matPad = isPortrait ? 0.007 : 0.018
      const framePad = isPortrait ? 0.006 : 0.014
      const padTotal = (matPad + framePad) * 2
      let artW = Math.max(0.04, Math.min(maxFrameW, 0.27) - padTotal)
      let artH = artW / Math.max(0.4, artAspect)
      if (artH > maxFrameH - padTotal) {
        artH = Math.max(0.04, maxFrameH - padTotal)
        artW = artH * artAspect
      }

      const matW = artW + matPad * 2
      const matH = artH + matPad * 2
      const outW = matW + framePad * 2
      const outH = matH + framePad * 2

      imgPlane.scale.set(artW / 0.28, artH / 0.28, 1)
      matBoard.scale.set(matW / 0.33, matH / 0.33, 1)
      innerBevel.scale.set((matW + 0.004) / 0.34, (matH + 0.004) / 0.34, 1)
      outerFrame.scale.set(outW / 0.36, outH / 0.36, 1)
      shadow.scale.set((outW * 1.18) / 0.4, (outH * 1.18) / 0.4, 1)
      wallWash.scale.set(outW * 2.0, outH * 1.7, 1)
      wallWash.position.set(0, outH * 0.42, -0.04)
      lightBar.position.set(0, outH / 2 + (isPortrait ? 0.012 : 0.022), 0.01)
      lightBar.scale.set(Math.min(1.1, outW / 0.26), 1, 1)

      group.userData.outW = outW
      group.userData.outH = outH
      group.visible = wallWidth > 0.09
    })

    // Sync recessed ceiling cove light, minimalist brass wall sconces & windowsill vignettes!
    this._layoutStudioLightingAndDetails(winW, wallWidth)
    if (this.callbacks?.onLayout) this.callbacks.onLayout()
  }

  // ==========================================================================
  // 4B. ARCHITECTURAL STUDIO LIGHTING & MINIMAL WINDOWSILL VIGNETTES
  //     • Recessed ceiling cove light softly washing the upper soffit & curtain rod
  //     • Minimalist matte-brass architectural wall sconces below each gallery pair
  //     • Quiet Mediterranean terracotta vessel + stacked monograph on walnut sill
  // ==========================================================================
  _buildStudioLightingAndDetails() {
    const glowTex = makeSoftGlowTex()

    // 1. Recessed ceiling cove light strip tucked cleanly above the curtain pelmet track
    this.coveGroup = new THREE.Group()
    this.coveGroup.position.z = -1.96
    this.scene.add(this.coveGroup)

    this.coveWashMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: THEMES[0].sunCore,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.coveWash = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.26), this.coveWashMat)
    this.coveStripMat = new THREE.MeshBasicMaterial({
      color: THEMES[0].sunCore,
      transparent: true,
      opacity: 0.42,
    })
    this.coveStrip = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0045), this.coveStripMat)
    this.coveGroup.add(this.coveWash, this.coveStrip)

    // 2. Minimalist Matte-Brass Architectural Wall Sconces (bi-directional up/down plaster wash)
    this.sconces = []
    ;['left', 'right'].forEach((side) => {
      const g = new THREE.Group()
      g.position.z = -2.02
      g.userData = { side }
      this.scene.add(g)

      const upWashMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xf4c78a,
        transparent: true,
        opacity: 0.17,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const upWash = new THREE.Sprite(upWashMat)
      upWash.position.set(0, 0.11, -0.02)
      upWash.scale.set(0.28, 0.26, 1)

      const downWashMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xeeb572,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const downWash = new THREE.Sprite(downWashMat)
      downWash.position.set(0, -0.10, -0.02)
      downWash.scale.set(0.24, 0.24, 1)

      // Sleek vertical cylinder sconce body (matte obsidian + warm brushed-brass accents)
      const body = new THREE.Mesh(
        new THREE.PlaneGeometry(0.022, 0.088),
        new THREE.MeshBasicMaterial({ color: 0x161418 })
      )
      const capTop = new THREE.Mesh(
        new THREE.PlaneGeometry(0.024, 0.008),
        new THREE.MeshBasicMaterial({ color: 0xb69162 })
      )
      capTop.position.y = 0.044
      const capBot = new THREE.Mesh(
        new THREE.PlaneGeometry(0.024, 0.008),
        new THREE.MeshBasicMaterial({ color: 0xb69162 })
      )
      capBot.position.y = -0.044
      const slitGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.016, 0.006),
        new THREE.MeshBasicMaterial({ color: 0xffdfad, transparent: true, opacity: 0.78 })
      )
      slitGlow.position.set(0, 0.049, 0.005)
      const slitGlowBot = new THREE.Mesh(
        new THREE.PlaneGeometry(0.016, 0.005),
        new THREE.MeshBasicMaterial({ color: 0xffcf94, transparent: true, opacity: 0.62 })
      )
      slitGlowBot.position.set(0, -0.049, 0.005)

      g.add(upWash, downWash, body, capTop, capBot, slitGlow, slitGlowBot)
      g.userData.upWashMat = upWashMat
      g.userData.downWashMat = downWashMat
      this.sconces.push(g)
    })

    // 3. Minimal Mediterranean Windowsill Vignettes (quietly perched on walnut sill SILL_Y)
    this.sillGroup = new THREE.Group()
    this.sillGroup.position.z = -2.08
    this.scene.add(this.sillGroup)

    // Left sill: small stacked art books + warm matte-terracotta architectural vase
    this.sillLeftVignette = new THREE.Group()
    const book1 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.085, 0.014),
      new THREE.MeshBasicMaterial({ color: 0x2a262c })
    )
    book1.position.set(0, 0.007, 0)
    const book2 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.068, 0.012),
      new THREE.MeshBasicMaterial({ color: 0x5c4a3e })
    )
    book2.position.set(-0.004, 0.020, 0.002)
    const vaseBody = new THREE.Mesh(
      new THREE.PlaneGeometry(0.036, 0.064),
      new THREE.MeshBasicMaterial({ color: 0x7c4a36 })
    )
    vaseBody.position.set(0.072, 0.032, 0)
    const vaseRim = new THREE.Mesh(
      new THREE.PlaneGeometry(0.024, 0.012),
      new THREE.MeshBasicMaterial({ color: 0x9c6148 })
    )
    vaseRim.position.set(0.072, 0.066, 0.002)
    this.sillLeftVignette.add(book1, book2, vaseBody, vaseRim)

    // Right sill: minimalist matte-brass votive candle cup + live flickering warm candlelight aura
    this.sillRightVignette = new THREE.Group()
    const candleCup = new THREE.Mesh(
      new THREE.PlaneGeometry(0.028, 0.034),
      new THREE.MeshBasicMaterial({ color: 0x8f7149 })
    )
    candleCup.position.set(0, 0.017, 0)
    const candleCupRim = new THREE.Mesh(
      new THREE.PlaneGeometry(0.028, 0.005),
      new THREE.MeshBasicMaterial({ color: 0xd4b27c })
    )
    candleCupRim.position.set(0, 0.034, 0.002)
    const candleFlame = new THREE.Mesh(
      new THREE.PlaneGeometry(0.009, 0.018),
      new THREE.MeshBasicMaterial({ color: 0xffdf99, transparent: true, opacity: 0.92 })
    )
    candleFlame.position.set(0, 0.045, 0.004)
    this.candleGlowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffb866,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const candleGlow = new THREE.Sprite(this.candleGlowMat)
    candleGlow.position.set(0, 0.048, -0.005)
    candleGlow.scale.set(0.16, 0.16, 1)
    this.candleFlame = candleFlame
    this.sillRightVignette.add(candleCup, candleCupRim, candleFlame, candleGlow)

    this.sillGroup.add(this.sillLeftVignette, this.sillRightVignette)
  }

  _layoutStudioLightingAndDetails(winW, wallWidth) {
    if (this.coveGroup) {
      const coveW = winW + 0.18
      this.coveWash.scale.set(coveW, 1, 1)
      this.coveWash.position.set(0, WIN_TOP_Y + 0.045, 0)
      this.coveStrip.scale.set(coveW * 0.94, 1, 1)
      this.coveStrip.position.set(0, WIN_TOP_Y + 0.038, 0.01)
    }

    if (this.sconces) {
      this.sconces.forEach((g) => {
        const wallCenterX = g.userData.side === 'left'
          ? -(this.winHalfW + wallWidth / 2)
          : this.winHalfW + wallWidth / 2
        g.position.set(wallCenterX, -0.34, -2.02)
        const sScale = wallWidth < 0.22 ? 0.65 : 1.0
        g.scale.set(sScale, sScale, 1)
        g.visible = wallWidth > 0.09
      })
    }

    if (this.sillLeftVignette && this.sillRightVignette) {
      this.sillLeftVignette.position.set(-this.winHalfW * 0.80, SILL_Y + 0.005, 0)
      this.sillRightVignette.position.set(this.winHalfW * 0.82, SILL_Y + 0.005, 0)
      this.sillGroup.visible = winW > 0.58
    }
  }

  // ==========================================================================
  // 5. PEACEFUL FLOATING SUNBEAM DUST MOTES INSIDE THE STUDIO
  // ==========================================================================
  _buildSunbeamMotes() {
    const count = 26
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    this.motesVel = []

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2.2
      positions[i * 3 + 1] = -0.65 + Math.random() * 1.35
      positions[i * 3 + 2] = -1.5
      sizes[i] = 5 + Math.random() * 9
      this.motesVel.push({
        vx: (Math.random() - 0.5) * 0.014,
        vy: 0.006 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
      })
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: makeSoftGlowTex() },
        color: { value: new THREE.Color(0xf6dec0) },
        pixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute float aSize;
        uniform float pixelRatio;
        varying float vAlpha;
        void main() {
          vAlpha = 0.28 * smoothstep(-0.8, 0.2, position.y);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * pixelRatio;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 color;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(color, tex.a * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    this.motesMat = mat
    this.motes = new THREE.Points(geo, mat)
    this.scene.add(this.motes)
  }

  _resize() {
    const w = window.innerWidth
    const h = window.innerHeight

    if (this.retroMode) {
      const scale = 0.44
      const pw = Math.max(240, Math.floor(w * scale))
      const ph = Math.max(150, Math.floor(h * scale))
      this.renderer.setPixelRatio(1)
      this.renderer.setSize(pw, ph, false)
      this.canvas.style.imageRendering = 'pixelated'
    } else {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      this.renderer.setPixelRatio(dpr)
      this.renderer.setSize(w, h, false)
      this.canvas.style.imageRendering = 'auto'
    }

    this.canvas.style.width = '100%'
    this.canvas.style.height = '100%'

    const aspect = w / Math.max(1, h)
    this.aspect = aspect
    this.camera.left = -aspect
    this.camera.right = aspect
    this.camera.top = 1
    this.camera.bottom = -1
    this.camera.updateProjectionMatrix()

    this._layoutRoomAndArt()
  }

  setProgress(progress, themeIndex) {
    this.progress = progress
    const idx = Math.min(THEMES.length - 1, Math.max(0, themeIndex))
    if (idx !== this.themeIndex) {
      this.themeIndex = idx
      const th = THEMES[idx]
      this.targetTheme = th
      this._targetColors.skyTop.setHex(th.skyTop)
      this._targetColors.skyMid.setHex(th.skyMid)
      this._targetColors.skyHorizon.setHex(th.skyHorizon)
      this._targetColors.sunCore.setHex(th.sunCore)
      this._targetColors.sunEdge.setHex(th.sunEdge)
      this._targetColors.seaDeep.setHex(th.seaDeep)
      this._targetColors.seaLit.setHex(th.seaLit)
      this._targetColors.accent.setHex(th.accent)
      this._targetColors.wallTint.setHex(th.wallTint)
    }
  }

  resetTimer() {
    this._lastTimeMs = performance.now()
  }

  getCurrentAccentHex() {
    return this._curAccent ? `#${this._curAccent.getHexString()}` : '#d99b66'
  }

  update() {
    const nowMs = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastTimeMs) / 1000))
    this._lastTimeMs = nowMs
    this._elapsed += dt
    const t = this._elapsed

    this.smoothPointer.x += (this.pointer.x - this.smoothPointer.x) * Math.min(1, dt * 3.8)
    this.smoothPointer.y += (this.pointer.y - this.smoothPointer.y) * Math.min(1, dt * 3.8)

    if (!this._curSkyTop) {
      this._curSkyTop = new THREE.Color(this.targetTheme.skyTop)
      this._curSkyMid = new THREE.Color(this.targetTheme.skyMid)
      this._curSkyHor = new THREE.Color(this.targetTheme.skyHorizon)
      this._curSunCore = new THREE.Color(this.targetTheme.sunCore)
      this._curSunEdge = new THREE.Color(this.targetTheme.sunEdge)
      this._curSeaDeep = new THREE.Color(this.targetTheme.seaDeep)
      this._curSeaLit = new THREE.Color(this.targetTheme.seaLit)
      this._curAccent = new THREE.Color(this.targetTheme.accent)
      this._curWall = new THREE.Color(this.targetTheme.wallTint)
    }

    const lerpAmt = Math.min(1, dt * 1.8)
    if (this.overdriveTimer > 0) {
      this.overdriveTimer -= dt
      const hue = (t * 0.22) % 1
      this._tmpOverdriveColor.setHSL(hue, 0.65, 0.62)
      this._curAccent.lerp(this._tmpOverdriveColor, Math.min(1, dt * 6))
      this._curSunEdge.lerp(this._tmpOverdriveColor, Math.min(1, dt * 6))
    } else {
      const tc = this._targetColors
      this._curSkyTop.lerp(tc.skyTop, lerpAmt)
      this._curSkyMid.lerp(tc.skyMid, lerpAmt)
      this._curSkyHor.lerp(tc.skyHorizon, lerpAmt)
      this._curSunCore.lerp(tc.sunCore, lerpAmt)
      this._curSunEdge.lerp(tc.sunEdge, lerpAmt)
      this._curSeaDeep.lerp(tc.seaDeep, lerpAmt)
      this._curSeaLit.lerp(tc.seaLit, lerpAmt)
      this._curAccent.lerp(tc.accent, lerpAmt)
      this._curWall.lerp(tc.wallTint, lerpAmt)
    }

    // Smooth beat-reactive Aegean sunset radiance + 4-step palette-connected ambient color pattern cycling on each beat!
    const beatRate = this.sunBeatTarget > this.sunBeat ? 11.0 : 4.2
    this.sunBeat += (this.sunBeatTarget - this.sunBeat) * Math.min(1, dt * beatRate)
    if (this.sunBeatTarget > 0.54 && !this._beatRising) {
      this._beatRising = true
      this._beatStep = (this._beatStep + 1) % 4
    } else if (this.sunBeatTarget < 0.32) {
      this._beatRising = false
    }
    this._beatColorPhase += dt * (0.22 + this.sunBeat * 0.95)

    // Derive 4 restrained, cohesive dual-harmonic ambient lighting pairs directly from the active CV level's palette!
    const pat = this._beatStep
    if (pat === 0) {
      // Solar warm amber-gold + Aegean sea-glass dusk
      this._targetBeatColor.copy(this._curSunEdge).lerp(this._curSunCore, 0.28)
      this._targetBeatColor2.copy(this._curAccent).lerp(this._curSeaLit, 0.35)
    } else if (pat === 1) {
      // Cycladic horizon rose-terracotta + deep twilight indigo
      this._targetBeatColor.copy(this._curSkyHor).lerp(this._curSunEdge, 0.55)
      this._targetBeatColor2.copy(this._curSkyMid).lerp(this._curAccent, 0.52)
    } else if (pat === 2) {
      // Aegean palette accent shimmer + warm golden horizon
      this._targetBeatColor.copy(this._curAccent).lerp(this._curSunCore, 0.22)
      this._targetBeatColor2.copy(this._curSunEdge).lerp(this._curSkyHor, 0.42)
    } else {
      // Velvet twilight amber-accent blend + luminous horizon mist
      this._targetBeatColor.copy(this._curSunEdge).lerp(this._curAccent, 0.52)
      this._targetBeatColor2.copy(this._curSkyHor).lerp(this._curSunCore, 0.3)
    }
    this._beatPaletteColor.lerp(this._targetBeatColor, Math.min(1, dt * 2.5))
    this._beatPaletteColor2.lerp(this._targetBeatColor2, Math.min(1, dt * 2.1))

    // Smoothly cross-fade all bespoke track atmosphere weights (snappier fade-out so track switches never overlap!)
    const fxInRate = Math.min(1, dt * 2.2)
    const fxOutRate = Math.min(1, dt * 4.8)
    const activeFx = this.curtainsForcedOpen ? 'none' : this.jukeboxEffectKey
    Object.keys(this._fxWeights).forEach((k) => {
      const target = activeFx === k ? 1.0 : 0.0
      const rate = target > this._fxWeights[k] ? fxInRate : fxOutRate
      this._fxWeights[k] += (target - this._fxWeights[k]) * rate
      if (this._fxWeights[k] < 0.004 && target === 0) this._fxWeights[k] = 0
    })

    // Strictly scoped to Mysterons: subtle cool silver-cyan & smoky noir crimson bounce (curtains stay sleek charcoal!)
    if (this._fxWeights.portishead > 0.005) {
      const mw = this._fxWeights.portishead
      this._tmpBeatHarmonic.setHex(0x3a8c94) // Muted noir acid-cyan
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, mw * 0.62)
      this._tmpArtColor.setHex(0x7c2230) // Moody noir crimson
      this._beatPaletteColor2.lerp(this._tmpArtColor, mw * 0.58)
    }
    // Strictly scoped to Massive Attack: rich dark-warm molten amber & deep oxblood-vermilion studio bounce!
    if (this._fxWeights.massiveattack > 0.005) {
      const aw = this._fxWeights.massiveattack
      this._tmpBeatHarmonic.setHex(0xd65c24) // Molten burnt-amber vermilion
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, aw * 0.72)
      this._tmpArtColor.setHex(0x881c22) // Deep velvet oxblood
      this._beatPaletteColor2.lerp(this._tmpArtColor, aw * 0.72)
    }

    // Strictly scoped to Radiohead Jigsaw: cohesive chapter-driven studio bounce (charcoal/ochre -> In Rainbows -> monochrome noir!)
    if (this._fxWeights.radiohead > 0.005) {
      const rw = this._fxWeights.radiohead
      const mono = Math.min(1, (this.jigsawCh3 || 0) + (this.jigsawCh4 || 0))
      this._tmpBeatHarmonic.setHex(mono > 0.45 ? 0x9aa0a8 : (this.jigsawCh2 || 0) > 0.35 ? 0xd0582c : 0xc88c42)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, rw * 0.68)
      this._tmpArtColor.setHex(mono > 0.45 ? 0x4a4e56 : (this.jigsawCh2 || 0) > 0.35 ? 0x2a6c66 : 0x7c2824)
      this._beatPaletteColor2.lerp(this._tmpArtColor, rw * 0.68)
    }

    // Strictly scoped to Radiohead Exit Music: cohesive dark color-shifting nebula room bounce (indigo -> amethyst -> teal -> crimson)!
    if (this._fxWeights.exitmusic > 0.005) {
      const ew = this._fxWeights.exitmusic
      const ePh = ((t * 0.022) % 1) * 4
      const eHexA = ePh < 1 ? 0x488ecc : ePh < 2 ? 0x7c489e : ePh < 3 ? 0x348a9e : 0xb0344c
      const eHexB = ePh < 1 ? 0x1a3868 : ePh < 2 ? 0x3a1c52 : ePh < 3 ? 0x124250 : 0x521628
      this._tmpBeatHarmonic.setHex(eHexA)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, ew * 0.68)
      this._tmpArtColor.setHex(eHexB)
      this._beatPaletteColor2.lerp(this._tmpArtColor, ew * 0.68)
    }

    // Strictly scoped to Mac Miller Diablo: dynamic studio lighting reacting to storm -> bark flash -> golden victory dawn!
    if (this._fxWeights.macmiller > 0.005) {
      const dw = this._fxWeights.macmiller
      const dVic = this.diabloVictory || 0
      const dFl = this.diabloFlash || 0
      this._tmpBeatHarmonic.setHex(dFl > 0.25 ? 0xf6d486 : dVic > 0.35 ? 0xe8a448 : 0xd47d34)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, dw * (0.62 + dFl * 0.28))
      this._tmpArtColor.setHex(dVic > 0.35 ? 0x6b4628 : 0x2d546b)
      this._beatPaletteColor2.lerp(this._tmpArtColor, dw * 0.65)
    }

    // Strictly scoped to Solti ft. Taf Lathos "Me Lene Zoi": 4-epoch Tree of Life room light bounce!
    if (this._fxWeights.taflathos > 0.005) {
      const tw = this._fxWeights.taflathos
      const tPh = (this.tafSeason || 0) % 4
      const tHexA = tPh < 1 ? 0x9ab8d8 : tPh < 2 ? 0xdca08c : tPh < 3 ? 0xe8b454 : 0xc46c38
      const tHexB = tPh < 1 ? 0x2a4466 : tPh < 2 ? 0x5c8a5c : tPh < 3 ? 0x5c7238 : 0x483844
      this._tmpBeatHarmonic.setHex(tHexA)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, tw * 0.65)
      this._tmpArtColor.setHex(tHexB)
      this._beatPaletteColor2.lerp(this._tmpArtColor, tw * 0.65)
    }

    // Strictly scoped to Active Member "Άστεγη Μπαλάντα": darkwave crimson & molten-gold firelight room bounce (curtains stay charcoal!)
    if (this._fxWeights.activemember > 0.005) {
      const amw = this._fxWeights.activemember
      const fl = this.activeFlare || 0
      this._tmpBeatHarmonic.setHex(fl > 0.42 ? 0xe89034 : 0xb82224)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, amw * (0.64 + fl * 0.24))
      this._tmpArtColor.setHex(0x6b1218)
      this._beatPaletteColor2.lerp(this._tmpArtColor, amw * 0.68)
    }

    // Strictly scoped to Kendrick Lamar "HUMBLE.": Act 1 fiery molten-gold bounce -> Act 2 cool 35mm cathedral spotlight bounce!
    if (this._fxWeights.kendrick > 0.005) {
      const kw = this._fxWeights.kendrick
      const cath = this.humbleScene?.cathedralMix || 0
      const bGlow = this.humbleScene?.beamGlow || 0
      this._tmpBeatHarmonic.setHex(cath > 0.45 ? (bGlow > 0.4 ? 0xbec6c0 : 0x5c7276) : 0xe88a32)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, kw * 0.66)
      this._tmpArtColor.setHex(cath > 0.45 ? 0x1e2c32 : 0x7c2a12)
      this._beatPaletteColor2.lerp(this._tmpArtColor, kw * 0.68)
    }

    // Strictly scoped to Kendrick Lamar "DAMN." Trilogy: brooding crimson/obsidian (BLOOD/LUST) -> cold steel noir (FEAR)!
    if (this.damnScene?.active) {
      const dw = this.damnScene.fade
      const isFear = this.damnScene.partIndex === 2
      this._tmpBeatHarmonic.setHex(isFear ? 0x8ea4b2 : 0xc82422)
      this._beatPaletteColor.lerp(this._tmpBeatHarmonic, dw * 0.72)
      this._tmpArtColor.setHex(isFear ? 0x18242c : 0x4e0d10)
      this._beatPaletteColor2.lerp(this._tmpArtColor, dw * 0.72)
    }

    // Update Aegean panoramic window shader
    const vu = this.vistaMat.uniforms
    vu.uTime.value = t
    vu.uMouse.value.set(this.smoothPointer.x, this.smoothPointer.y)
    vu.uSkyTop.value.copy(this._curSkyTop)
    vu.uSkyMid.value.copy(this._curSkyMid)
    vu.uSkyHorizon.value.copy(this._curSkyHor)
    vu.uSunCore.value.copy(this._curSunCore)
    vu.uSunEdge.value.copy(this._curSunEdge)
    vu.uSeaDeep.value.copy(this._curSeaDeep)
    vu.uSeaLit.value.copy(this._curSeaLit)
    vu.uAccent.value.copy(this._curAccent)
    vu.uSunBeat.value = this.sunBeat
    vu.uBeatColor.value.copy(this._beatPaletteColor)
    vu.uBeatColor2.value.copy(this._beatPaletteColor2)
    vu.uBeatPhase.value = this._beatColorPhase
    vu.uFxWeightsA.value.set(
      this._fxWeights.macmiller,
      this._fxWeights.taflathos,
      this._fxWeights.activemember,
      this._fxWeights.portishead
    )
    vu.uFxWeightsB.value.set(
      this._fxWeights.massiveattack,
      this._fxWeights.kendrick,
      this._fxWeights.jcole,
      this._fxWeights.nickwaterhouse
    )
    vu.uFxStarburster.value = this._fxWeights.fontainesdc
    vu.uFxRadiohead.value = this._fxWeights.radiohead
    vu.uFxExitMusic.value = this._fxWeights.exitmusic
    vu.uMassiveSplit.value = this._fxWeights.massiveattack > 0.01 ? (this.massiveSplit || 0) : 0
    vu.uMystScratchAngle.value = this._fxWeights.portishead > 0.01 ? (this.mystScratchAngle || 0) : 0
    vu.uMystScratchEnergy.value = this._fxWeights.portishead > 0.01 ? (this.mystScratchEnergy || 0) : 0
    vu.uJigsawCh2.value = this._fxWeights.radiohead > 0.01 ? (this.jigsawCh2 || 0) : 0
    vu.uJigsawCh3.value = this._fxWeights.radiohead > 0.01 ? (this.jigsawCh3 || 0) : 0
    vu.uJigsawCh4.value = this._fxWeights.radiohead > 0.01 ? (this.jigsawCh4 || 0) : 0
    vu.uDiabloDream.value = this._fxWeights.macmiller > 0.01 ? (this.diabloDream || 0) : 0
    vu.uDiabloFlash.value = this._fxWeights.macmiller > 0.01 ? (this.diabloFlash || 0) : 0
    vu.uDiabloVictory.value = this._fxWeights.macmiller > 0.01 ? (this.diabloVictory || 0) : 0
    vu.uTafSeason.value = this._fxWeights.taflathos > 0.01 ? (this.tafSeason || 0) : 0
    vu.uTafPulse.value = this._fxWeights.taflathos > 0.01 ? (this.tafPulse || 0) : 0
    vu.uTafRain.value = this._fxWeights.taflathos > 0.01 ? (this.tafRain || 0) : 0
    vu.uActiveFlare.value = this._fxWeights.activemember > 0.01 ? (this.activeFlare || 0) : 0
    vu.uActiveCrimson.value = this._fxWeights.activemember > 0.01 ? (this.activeCrimson || 0) : 0
    vu.uHumbleCathedral.value = this._fxWeights.kendrick > 0.01 ? (this.humbleScene?.cathedralMix || 0) : 0
    // Progressive sun-crack/split timer & 4-Act ocean/cinema envelope STRICTLY locked to YouTube's real playback time!
    //   0:00–0:23.5 (Intro):   Sun cracks (3–11.5s) & splits (11.5–23.5s) -> Heart arrives right on "Wake from your sleep"!
    //   0:39–1:26.5 (Verse):   Calm midnight sea gradually deepens (wave 0.16 -> 0.38)
    //   1:26.5–2:49.8 (Act II): Mellotron choir enters at 1:26.5 -> rolling swells & mist build (wave 0.38 -> 0.68)
    //   2:50.0–3:51.5 (Act III): EXACT 2:50 drum & fuzz-bass liftoff -> storm waves, whitecaps & lightning erupt (wave -> 1.0)!
    //   3:51.5–4:24 (Act IV):  Drums drop out -> storm exhales cleanly back to breathless midnight water!
    if (this.jukeboxEffectKey === 'exitmusic' && !this.curtainsForcedOpen) {
      this.exitSeqElapsed = this.exitMusicTime
    } else if (this._fxWeights.exitmusic < 0.01) {
      this.exitSeqElapsed = 0
    }
    const emSec = this.jukeboxEffectKey === 'exitmusic' ? this.exitMusicTime : 0
    vu.uExitTime.value = emSec
    const outroCalm = 1.0 - Math.max(0, Math.min(1, (emSec - 231.5) / 11.0))
    const verseBuild = Math.max(0, Math.min(1, (emSec - 38.0) / 48.0))
    const choirTarget = Math.max(0, Math.min(1, (emSec - 86.0) / 68.0)) * (0.20 + 0.80 * outroCalm)
    const climaxTarget = Math.max(0, Math.min(1, (emSec - 169.8) / 4.2)) * outroCalm
    const waveTarget = this.jukeboxEffectKey === 'exitmusic'
      ? Math.min(1, (0.16 + verseBuild * 0.22 + choirTarget * 0.30 + climaxTarget * 0.38) * (0.20 + 0.80 * outroCalm))
      : 0
    vu.uExitChoir.value += (choirTarget - vu.uExitChoir.value) * Math.min(1, dt * 1.1)
    vu.uExitClimax.value += (climaxTarget - vu.uExitClimax.value) * Math.min(1, dt * 1.6)
    vu.uExitWave.value += (waveTarget - vu.uExitWave.value) * Math.min(1, dt * 1.2)
    // Continuously integrate Exit Music ocean phase so accelerating at 2:50 & calming at 3:52 NEVER fast-forwards or rewinds!
    const exitWaveSpeed = 0.76 + vu.uExitWave.value * 0.92 + vu.uExitClimax.value * 0.68
    this.exitWavePhase = (this.exitWavePhase || 0) + dt * exitWaveSpeed
    vu.uExitWavePhase.value = this.exitWavePhase

    // Update Radiohead Modified Bear Ferryman sailing & riding the growing 4-act Aegean Sea swells!
    if (this.ferrymanMesh && this.ferrymanMat) {
      const fAlpha = this.curtainsForcedOpen ? 0 : this._fxWeights.exitmusic
      const showFerry = fAlpha > 0.01 && Boolean(this.ferrymanMat.uniforms.uMap.value)
      this.ferrymanMesh.visible = showFerry
      if (showFerry) {
        const waveE = vu.uExitWave.value
        const climE = vu.uExitClimax.value
        const winH = WIN_TOP_Y - SILL_Y
        const winW = this.winHalfW * 2
        const vistaAspect = winW / winH

        // Unhurried haunting drift from left bay across the dark Aegean waves (accelerates slightly in storm!)
        this.ferrymanU += dt * (0.016 + waveE * 0.014 + climE * 0.018)
        if (this.ferrymanU > 1.08) this.ferrymanU = -0.08

        const uX = this.ferrymanU
        const eps = 0.018
        const wp = this.exitWavePhase || 0
        const wyC = this._evalExitWaveUvY(uX, wp, t, waveE, climE, this.sunBeat, vistaAspect)
        const wyL = this._evalExitWaveUvY(uX - eps, wp, t, waveE, climE, this.sunBeat, vistaAspect)
        const wyR = this._evalExitWaveUvY(uX + eps, wp, t, waveE, climE, this.sunBeat, vistaAspect)

        // Coupled wave heave + buoyant bow pitch locked to real wave slope!
        const slopeWorld = ((wyR - wyL) * winH) / (2 * eps * winW)
        const targetPitch = Math.max(-0.34, Math.min(0.34, Math.atan(slopeWorld) * (1.15 + waveE * 0.45 + climE * 0.35)))
        this.ferrymanPitch += (targetPitch - this.ferrymanPitch) * Math.min(1, dt * 5.2)

        const boatH = Math.min(0.24, Math.max(0.135, winW * 0.145))
        const boatW = boatH * (540 / 460)
        const worldX = -this.winHalfW + uX * winW
        const worldY = SILL_Y + wyC * winH + boatH * 0.36

        this.ferrymanMesh.scale.set(boatW, boatH, 1)
        this.ferrymanMesh.position.set(worldX, worldY, -3.32)
        this.ferrymanMesh.rotation.z = this.ferrymanPitch

        const fu = this.ferrymanMat.uniforms
        fu.uTime.value = t
        fu.uWavePhase.value = wp
        fu.uOpacity.value = fAlpha * Math.min(1, this.exitSeqElapsed / 1.4)
        fu.uWaveEnergy.value = waveE
        fu.uClimax.value = climE
        fu.uSunBeat.value = this.sunBeat
        fu.uWinHalfW.value = this.winHalfW
      }
    }

    // Smoothly open matte-black window curtains as user scrolls down (or wide open in Scene Mode / Nuke Easter egg!)
    const openForced = this.curtainsForcedOpen || this.sceneViewOpen
    const rawOpen = openForced ? 1 : Math.min(1, Math.max(0, this.progress / 0.28))
    const targetOpen = rawOpen * rawOpen * (3 - 2 * rawOpen)
    const prevOpen = this.curtainOpen
    const openRate = this.curtainsForcedOpen ? 6.5 : this.sceneViewOpen ? 3.8 : 4.5
    this.curtainOpen += (targetOpen - this.curtainOpen) * Math.min(1, dt * openRate)
    const openVel = (this.curtainOpen - prevOpen) / Math.max(0.008, dt)
    this.curtainSway += (Math.max(-1, Math.min(1, openVel * 0.45)) - this.curtainSway) * Math.min(1, dt * 6.0)

    // Smoothly remove the 2 interior vertical window mullions whenever Scene Mode is active
    // (including clicking SCENE, any wall poster, floor vinyl, turntable jukebox, or Red Button!)
    const targetMullion = openForced ? 0.0 : 1.0
    this.mullionVis += (targetMullion - this.mullionVis) * Math.min(1, dt * 7.0)
    if (Math.abs(this.mullionVis - targetMullion) < 0.005) this.mullionVis = targetMullion
    if (this.mullionMat && this.mullionL && this.mullionR) {
      this.mullionMat.opacity = this.mullionVis
      const showMullions = this.mullionVis > 0.01
      this.mullionL.visible = showMullions
      this.mullionR.visible = showMullions
    }

    // Live organic hearth firelight flicker (flares warmly when user stokes the fireplace!)
    if (this.fireStokeBoost > 0) {
      this.fireStokeBoost = Math.max(0, this.fireStokeBoost - dt * 0.55)
    }
    const fireFlicker =
      0.88 +
      0.11 * Math.sin(t * 7.2) +
      0.06 * Math.sin(t * 13.7 + 1.4) +
      0.04 * Math.sin(t * 21.3) +
      this.fireStokeBoost * 0.42

    if (this.curtainMat) {
      this.curtainMat.uniforms.uTime.value = t
      this.curtainMat.uniforms.uOpen.value = this.curtainOpen
      this.curtainMat.uniforms.uSway.value = this.curtainSway
      this.curtainMat.uniforms.uSunEdge.value.copy(this._curSunEdge)
      this.curtainMat.uniforms.uSunCore.value.copy(this._curSunCore)
      this.curtainMat.uniforms.uAccent.value.copy(this._curAccent)
      this.curtainMat.uniforms.uFireFlicker.value = fireFlicker
      this.curtainMat.uniforms.uSunBeat.value = this.sunBeat
      this.curtainMat.uniforms.uBeatColor.value.copy(this._beatPaletteColor)
      this.curtainMat.uniforms.uBeatPhase.value = this._beatColorPhase
    }

    // Update hardwood studio floor sunlight & live hearth firelight pool
    this.floorMat.uniforms.uTime.value = t
    this.floorMat.uniforms.uAccent.value.copy(this._curAccent)
    this.floorMat.uniforms.uSunEdge.value.copy(this._curSunEdge)
    this.floorMat.uniforms.uCurtainOpen.value = this.curtainOpen
    this.floorMat.uniforms.uFireFlicker.value = fireFlicker
    this.floorMat.uniforms.uSunBeat.value = this.sunBeat
    this.floorMat.uniforms.uBeatColor.value.copy(this._beatPaletteColor)
    this.floorMat.uniforms.uMullionVis.value = this.mullionVis

    // Update recessed ceiling cove light & warm architectural wall sconces harmoniously with active beat pattern
    if (this.coveWashMat && this.coveStripMat) {
      this.coveWashMat.color.copy(this._curSunCore).lerp(this._beatPaletteColor, 0.55)
      this.coveStripMat.color.copy(this._curSunCore).lerp(this._beatPaletteColor, 0.42)
      this.coveWashMat.opacity = 0.14 + 0.03 * Math.sin(t * 0.9) + this.sunBeat * 0.08
    }
    if (this.sconces) {
      this.sconces.forEach((g, idx) => {
        const altWave = 0.5 + 0.5 * Math.sin(this._beatColorPhase * Math.PI + idx * Math.PI)
        g.userData.upWashMat.color.copy(this._tmpBeatHarmonic.setHex(0xf4c78a).lerp(this._beatPaletteColor, 0.25 + this.sunBeat * 0.2))
        g.userData.upWashMat.opacity = 0.16 + this.sunBeat * 0.06 * altWave
        g.userData.downWashMat.opacity = 0.13 + this.sunBeat * 0.05 * (1 - altWave)
      })
    }
    if (this.candleGlowMat && this.candleFlame) {
      const cFlick = 0.88 + 0.12 * Math.sin(t * 8.4 + 0.6) + 0.06 * Math.sin(t * 15.1)
      this.candleGlowMat.opacity = 0.24 * cFlick
      this.candleFlame.scale.set(0.92 + 0.14 * cFlick, 0.9 + 0.18 * cFlick, 1)
    }

    // Subtle ambient plaster wall color & window reveal bounce
    this.wallMat.uniforms.uWallColor.value.copy(this._curWall)
    this.wallMat.uniforms.uSunEdge.value.copy(this._curSunEdge)
    this.wallMat.uniforms.uBeatColor.value.copy(this._beatPaletteColor)
    this.wallMat.uniforms.uSunBeat.value = this.sunBeat
    this.revealGlowMat.color.copy(this._beatPaletteColor)
    this.revealGlowMat.opacity = 0.14 + this.sunBeat * 0.10

    // Subtle gallery picture-light illumination on hovered or currently playing wall poster!
    if (this.artFrames) {
      this.artFrames.forEach((group) => {
        const isActive = group.userData.id === this.activeWallArt
        const isHovered = group.userData.id === this.hoveredWallArt
        const targetOp = isActive ? 0.30 + this.sunBeat * 0.22 : isHovered ? 0.32 : 0.14
        const wash = group.userData.wallWash
        if (wash) {
          wash.material.opacity += (targetOp - wash.material.opacity) * Math.min(1, dt * 8)
          wash.material.color.lerp(
            isActive ? this._beatPaletteColor : this._defaultArtWashCol,
            Math.min(1, dt * 6)
          )
        }
        const bevel = group.userData.innerBevel
        if (bevel) {
          this._tmpArtColor.setHex(isActive ? 0xe0aa6e : isHovered ? 0xa1835e : 0x3b312a)
          bevel.material.color.lerp(this._tmpArtColor, Math.min(1, dt * 8))
        }
      })
    }

    // Update active Interactive Vinyl Jukebox / Wall Poster Twilight Window Visual (restarts cleanly on every click!)
    if (this.balloonMesh && this.balloonMat && this.balloonMat.uniforms.uMap.value) {
      if (this.curtainsForcedOpen || this.jukeboxVisualKey === 'exitmusic' || this.jukeboxVisualKey === 'massiveattack' || this.jukeboxVisualKey === 'radiohead' || this.jukeboxEffectKey === 'macmiller' || this.jukeboxEffectKey === 'taflathos' || this.jukeboxEffectKey === 'activemember' || this.jukeboxEffectKey === 'kendrick' || this.jukeboxEffectKey === 'damn') {
        this.balloonMesh.visible = false
      } else {
        this.balloonMesh.visible = true
        const vt = Math.max(0, t - this.jukeboxVisualStart)
        const sunWorldY = SILL_Y + (WIN_TOP_Y - SILL_Y) * 0.315
        const spec = this.jukeboxSpecs?.[this.jukeboxVisualKey]
        let curX = 0
        let curY = sunWorldY
        let tiltZ = 0
        let fade = 1
        let walkFactor = 0
        let scalePulse = 1.0

        if (this.jukeboxVisualKey === 'balloonerism') {
          // Entry (Moby) & Jukebox Track 1/3 (Mac Miller — Diablo): Balloonerism rising slowly from the Aegean Sea up to upper-sky hover
          const riseDur = 30.0
          const rawP = Math.min(1.0, (vt + 3.0) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 1.75)
          const yStart = SILL_Y - 0.10
          const yHover = WIN_TOP_Y - 0.28
          const hoverBob = rawP >= 0.85 ? Math.sin(t * 0.72) * 0.022 * Math.min(1, (rawP - 0.85) / 0.15) : 0
          curY = yStart + (yHover - yStart) * easeP + hoverBob
          curX = Math.sin(t * 0.48) * 0.042 + Math.sin(t * 0.21) * 0.016
          tiltZ = Math.sin(t * 0.48 + 0.5) * 0.044
          fade = Math.min(1, vt / 0.65)
        } else if (this.jukeboxVisualKey === 'taflathos') {
          // Jukebox Track 2/3 (Solti ft. Taf Lathos): Singer & shepherd dog strolling slowly across the Aegean sunset horizon!
          const walkDur = 24.0
          const rawP = Math.min(1.0, vt / walkDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 1.85)
          const xStart = Math.min(0.68, this.winHalfW * 0.62)
          const xEnd = -0.02
          walkFactor = 1.0 - Math.min(1, Math.max(0, (rawP - 0.82) / 0.18))
          curX = xStart + (xEnd - xStart) * easeP
          const strideBob = Math.abs(Math.sin(vt * 3.1)) * 0.012 * walkFactor
          const idleBreath = Math.sin(t * 1.35) * 0.004 * (1 - walkFactor)
          curY = SILL_Y + 0.31 + strideBob + idleBreath
          tiltZ = Math.sin(vt * 3.1) * 0.012 * walkFactor
          fade = Math.min(1, vt / 1.1)
        } else if (this.jukeboxVisualKey === 'activemember') {
          // Jukebox Track 3/3 (Active Member — Άστεγη Μπαλάντα): Ethereal vocalist ascending softly out of sunset mist!
          const riseDur = 24.0
          const rawP = Math.min(1.0, (vt + 1.5) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 1.9)
          const yStart = SILL_Y + 0.08
          const yHover = WIN_TOP_Y - 0.34
          const hoverBob = Math.sin(t * 0.68) * 0.018 * Math.min(1, rawP * 1.4)
          curY = yStart + (yHover - yStart) * easeP + hoverBob
          curX = Math.sin(t * 0.38) * 0.028
          tiltZ = Math.sin(t * 0.38 + 0.6) * 0.018
          fade = Math.min(1, vt / 1.1)
        } else if (this.jukeboxVisualKey === 'portishead') {
          // Wall Poster: Portishead — Mysterons (Roseland NYC) — Beth Gibbons materializing in intimate live sway + cigarette smoke
          const riseDur = 14.0
          const rawP = Math.min(1.0, (vt + 1.2) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.2)
          const yStart = SILL_Y + 0.16
          const ySettle = SILL_Y + 0.42
          curY = yStart + (ySettle - yStart) * easeP + Math.sin(t * 0.78) * 0.012
          curX = Math.sin(t * 0.52) * 0.024
          tiltZ = Math.sin(t * 0.52 + 0.4) * 0.016
          scalePulse = 1.0 + this.sunBeat * 0.016
          fade = Math.min(1, vt / 1.15)
        } else if (this.jukeboxVisualKey === 'massiveattack') {
          // Wall Poster: Massive Attack — Live With Me — Heligoland stencil & striped rainbow crowning the Aegean sun like an eclipse!
          const riseDur = 18.0
          const rawP = Math.min(1.0, (vt + 1.5) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.0)
          const yStart = SILL_Y + 0.08
          const yCrown = sunWorldY + 0.20
          curY = yStart + (yCrown - yStart) * easeP + Math.sin(t * 0.62) * 0.016
          curX = Math.sin(t * 0.34) * 0.018
          tiltZ = Math.sin(t * 0.42) * 0.014
          scalePulse = 1.0 + this.sunBeat * 0.032
          fade = Math.min(1, vt / 1.1)
        } else if (this.jukeboxVisualKey === 'kendrick') {
          // Wall Poster: Kendrick Lamar — HUMBLE. — Flaming head crown rising boldly into the sunset with beat-locked flame surge!
          const riseDur = 12.0
          const rawP = Math.min(1.0, (vt + 1.0) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.3)
          const yStart = SILL_Y + 0.14
          const ySettle = SILL_Y + 0.46
          curY = yStart + (ySettle - yStart) * easeP + this.sunBeat * 0.012 + Math.sin(t * 0.9) * 0.008
          curX = Math.sin(t * 0.45) * 0.015
          tiltZ = Math.sin(t * 0.6) * 0.010
          scalePulse = 1.0 + this.sunBeat * 0.026
          fade = Math.min(1, vt / 0.85)
        } else if (this.jukeboxVisualKey === 'jcole') {
          // Wall Poster: J. Cole — cLOUDs — Gliding smoothly down to sit casually right on the glowing Aegean horizon ledge!
          const settleDur = 9.0
          const rawP = Math.min(1.0, (vt + 0.6) / settleDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.4)
          const yStart = WIN_TOP_Y - 0.30
          const yPerch = 0.048 // Seated hips align right on the Aegean horizon seam while sneakers dangle over the waves!
          curY = yStart + (yPerch - yStart) * easeP + Math.sin(t * 1.4) * 0.005
          curX = 0.04 + Math.sin(t * 0.4) * 0.012
          tiltZ = Math.sin(t * 0.85) * 0.012
          scalePulse = 1.0 + this.sunBeat * 0.014
          fade = Math.min(1, vt / 1.0)
        } else if (this.jukeboxVisualKey === 'nickwaterhouse') {
          // Wall Poster: Nick Waterhouse — Thought & Act — Gliding in from left into the golden sunset groove strumming his archtop!
          const enterDur = 12.0
          const rawP = Math.min(1.0, (vt + 1.0) / enterDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.2)
          const xStart = -0.34
          const xSettle = -0.02
          curX = xStart + (xSettle - xStart) * easeP + Math.sin(t * 0.72) * 0.016
          curY = SILL_Y + 0.42 + Math.sin(t * 1.6) * 0.009 + this.sunBeat * 0.008
          tiltZ = Math.sin(t * 1.6 + 0.5) * 0.015
          scalePulse = 1.0 + this.sunBeat * 0.018
          fade = Math.min(1, vt / 1.05)
        } else if (this.jukeboxVisualKey === 'fontainesdc') {
          // Wall Poster: Fontaines D.C. — Starburster — Dark brooding silhouette rising in front of the eclipsed sun!
          const riseDur = 11.0
          const rawP = Math.min(1.0, (vt + 0.9) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.3)
          const yStart = SILL_Y + 0.14
          const ySettle = SILL_Y + 0.42
          curY = yStart + (ySettle - yStart) * easeP + this.sunBeat * 0.010 + Math.sin(t * 1.1) * 0.006
          curX = Math.sin(t * 0.55) * 0.012
          tiltZ = Math.sin(t * 0.95) * 0.010
          scalePulse = 1.0 + this.sunBeat * 0.018
          fade = Math.min(1, vt / 0.9)
        } else if (this.jukeboxVisualKey === 'radiohead') {
          // Floor Vinyl [1/2]: Radiohead — Jigsaw Falling Into Place — Thom Yorke helmet-cam portrait rising cleanly into the prism glow!
          const riseDur = 12.0
          const rawP = Math.min(1.0, (vt + 1.0) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.2)
          const yStart = SILL_Y + 0.14
          const ySettle = SILL_Y + 0.44
          curY = yStart + (ySettle - yStart) * easeP + Math.sin(t * 1.8) * 0.010 + this.sunBeat * 0.010
          curX = Math.sin(t * 0.82) * 0.018
          tiltZ = Math.sin(t * 1.4) * 0.022
          scalePulse = 1.0 + this.sunBeat * 0.020
          fade = Math.min(1, vt / 0.95)
        } else if (this.jukeboxVisualKey === 'exitmusic') {
          // Floor Vinyl (OK Computer): Radiohead — Exit Music (For a Film) — Grand 35mm ethereal double-exposure projection
          // Rising slowly out of the moonlit Aegean sea right behind the cathedral light shafts while glowing lyrics soar above!
          const riseDur = 20.0
          const rawP = Math.min(1.0, (vt + 1.8) / riseDur)
          const easeP = 1.0 - Math.pow(1.0 - rawP, 2.0)
          const climaxGrow = Math.max(0, Math.min(1, (this.exitMusicTime - 164) / 14))
          const yStart = SILL_Y + 0.14
          const ySettle = SILL_Y + 0.44
          curY = yStart + (ySettle - yStart) * easeP + Math.sin(t * 0.52) * 0.016
          curX = Math.sin(t * 0.30) * 0.018
          tiltZ = Math.sin(t * 0.30 + 0.5) * 0.012
          scalePulse = 1.0 + climaxGrow * 0.10 + this.sunBeat * (0.018 + climaxGrow * 0.028)
          fade = Math.min(1, vt / 1.4)
        }

        if (spec) {
          this.balloonMesh.scale.set(spec.h * spec.aspect * scalePulse, spec.h * scalePulse, 1)
        }
        this.balloonMesh.position.set(curX, curY, -3.6)
        this.balloonMesh.rotation.z = tiltZ

        const sunProx = Math.exp(-Math.pow((curY - sunWorldY) / 0.36, 2.0)) * Math.exp(-Math.pow(curX / 0.55, 2.0))

        const bu = this.balloonMat.uniforms
        bu.uTime.value = t
        bu.uWalkFactor.value = walkFactor
        bu.uSkyTop.value.copy(this._curSkyTop)
        bu.uSkyHorizon.value.copy(this._curSkyHor)
        bu.uSunEdge.value.copy(this._curSunEdge)
        bu.uSunCore.value.copy(this._curSunCore)
        bu.uBeatColor.value.copy(this._beatPaletteColor)
        bu.uSunBeat.value = this.sunBeat
        bu.uSunProximity.value = sunProx
        bu.uFade.value = fade
      }
    }

    // Peaceful drifting sunbeam dust motes
    this.motesMat.uniforms.color.value.copy(this._curSunCore)
    const mPos = this.motes.geometry.attributes.position
    for (let i = 0; i < this.motesVel.length; i++) {
      const v = this.motesVel[i]
      let x = mPos.getX(i) + (v.vx + Math.sin(t * 0.45 + v.phase) * 0.005) * dt
      let y = mPos.getY(i) + v.vy * dt
      if (y > 0.78) {
        y = -0.68
        x = (Math.random() - 0.5) * this.winHalfW * 1.8
      }
      mPos.setXY(i, x, y)
    }
    mPos.needsUpdate = true

    this.renderer.render(this.scene, this.camera)
  }
}
