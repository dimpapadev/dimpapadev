import * as THREE from 'three'
import devImgSrc from './assets/dev-studio.webp'
import devDeskEmptySrc from './assets/dev-desk-empty.webp'
import devWindowGazeSrc from './assets/dev-window-gaze.webp'
import vinylImgSrc from './assets/vinyl-studio.webp'
import dogWalk1Src from './assets/dog-studio.webp'
import dogWalk2Src from './assets/dog-walk2.webp'
import dogSitSrc from './assets/dog-sit.webp'
import dogJumpSrc from './assets/dog-jump.webp'
import catSleepSrc from './assets/cat-studio.webp'
import catAwakeSrc from './assets/cat-awake.webp'
import catStretchSrc from './assets/cat-stretch.webp'
import oliveTreeSrc from './assets/olive-tree.webp'
import akariLampSrc from './assets/akari-lamp.webp'
import fireplaceSrc from './assets/fireplace-studio.webp'
import mpcMonitorSrc from './assets/mpc-monitor-studio.webp'
import inRainbowsVinylSrc from './assets/in-rainbows-vinyl.webp'
import okComputerVinylSrc from './assets/ok-computer-vinyl.webp'
import damnVinylSrc from './assets/damn-vinyl.webp'

// ============================================================================
// ForegroundStage — Photorealistic Multi-Pose Cinemagraph Stage
//   • Radiohead CRT-head architect at desk (phosphor pulse, typing, coffee steam)
//   • Audiophile walnut vinyl turntable (rotating LP sheen, warm strobe, VU bars)
//   • Multi-pose Yorkshire Terrier: real 2-phase stride crossfade + leg pendulum
//     kinematics + trot bounce, sitting paw-raised beg pose, joyful mid-air leap
//   • Multi-pose White-and-Brown Cat in locked wool bed: curled sleep, wide-awake
//     upright sit, blissful chin-scratch stretch, and playful vertical hop
// ============================================================================

function makeSoftShadowTex() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 32, 4, 64, 32, 60)
  g.addColorStop(0, 'rgba(3, 4, 12, 0.78)')
  g.addColorStop(0.5, 'rgba(3, 4, 12, 0.36)')
  g.addColorStop(1, 'rgba(3, 4, 12, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 64)
  return new THREE.CanvasTexture(c)
}

function makeSteamTex() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  g.addColorStop(0, 'rgba(245, 250, 255, 0.5)')
  g.addColorStop(0.45, 'rgba(210, 232, 255, 0.18)')
  g.addColorStop(1, 'rgba(210, 232, 255, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

function makeGlowTex() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,0.85)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.28)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

const CINEMAGRAPH_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CINEMAGRAPH_FRAG = `
  uniform sampler2D uMap;
  uniform sampler2D uMap2;
  uniform float uBlend;       // 0 = uMap, 1 = uMap2 (smooth pose/stride blend)
  uniform vec2 uTexel;
  uniform float uTime;
  uniform float uStridePhase;
  uniform vec3 uAccent;
  uniform int uMode;          // 0=dev, 1=vinyl, 2=dog, 3=cat
  uniform float uActivity;    // engagement / audio / excitement 0..1
  uniform float uWalkSpeed;   // dog walking intensity 0..1
  uniform float uIsSitting;   // dog sitting/begging pose 0..1
  uniform float uHover;
  uniform float uRedBtnHover; // subtle crimson studio glow on photographed desk red button
  uniform float uOpacity;
  uniform float uIsReflection;

  varying vec2 vUv;

  vec2 deformUv(vec2 uv) {
    vec2 p = uv;

    if (uMode == 0) {
      // CRT-HEAD DEV AT DESK: subtle chest breathing, gentle head groove, typing micro-motion
      float torsoMask = smoothstep(0.46, 0.68, uv.x) * smoothstep(0.36, 0.62, uv.y) * smoothstep(0.95, 0.72, uv.y);
      p.y -= sin(uTime * 1.9) * 0.003 * torsoMask;

      float headMask = smoothstep(0.48, 0.62, uv.x) * smoothstep(0.72, 0.86, uv.y);
      float bob = sin(uTime * (2.0 + uActivity * 4.0)) * (0.002 + uActivity * 0.003);
      p.y -= bob * headMask;
      p.x += sin(uTime * 1.1) * 0.0018 * headMask;

      float handMask = smoothstep(0.28, 0.42, uv.x) * smoothstep(0.62, 0.46, uv.x)
                     * smoothstep(0.45, 0.54, uv.y) * smoothstep(0.66, 0.56, uv.y);
      p.y += sin(uTime * 15.0 + uv.x * 26.0) * 0.0022 * handMask;
    } else if (uMode == 2) {
      if (uIsSitting > 0.5) {
        // SITTING & BEGGING YORKIE: gentle cute paw wave & happy head tilt bob!
        float pawMask = smoothstep(0.56, 0.66, uv.x) * smoothstep(0.80, 0.70, uv.x)
                      * smoothstep(0.10, 0.22, uv.y) * smoothstep(0.48, 0.34, uv.y);
        p.y += sin(uTime * 7.5) * 0.016 * pawMask;
        float tailMask = smoothstep(0.32, 0.08, uv.x) * smoothstep(0.38, 0.16, uv.y);
        p.y += sin(uTime * (12.0 + uActivity * 10.0)) * (0.014 + uActivity * 0.014) * tailMask;
        float headMask = smoothstep(0.42, 0.55, uv.x) * smoothstep(0.54, 0.72, uv.y);
        p.x += sin(uTime * 3.2) * 0.005 * headMask;
      } else {
        // WALKING / LEAPING YORKIE: pronounced leg-swing pendulum + lively wagging tail!
        float legMask = smoothstep(0.42, 0.08, uv.y) * smoothstep(0.12, 0.24, uv.x) * smoothstep(0.88, 0.74, uv.x);
        float frontBack = uv.x < 0.48 ? 0.0 : 3.14159;
        float swing = sin(uStridePhase + frontBack) * 0.036 * uWalkSpeed;
        float lift = max(0.0, cos(uStridePhase + frontBack)) * 0.022 * uWalkSpeed;
        p.x += swing * legMask;
        p.y -= lift * legMask;

        // Lively upright Yorkie tail wagging at upper-left rear
        float tailMask = smoothstep(0.28, 0.06, uv.x) * smoothstep(0.46, 0.68, uv.y);
        float wagFreq = 9.5 + uActivity * 12.0;
        p.x += sin(uTime * wagFreq) * (0.016 + uActivity * 0.016) * tailMask;

        // Natural energetic trot head bounce
        float headMask = smoothstep(0.58, 0.74, uv.x) * smoothstep(0.50, 0.68, uv.y);
        p.y += sin(uStridePhase * 2.0) * 0.008 * uWalkSpeed * headMask;
      }
    } else if (uMode == 3) {
      // CAT IN LOCKED WOOL BED: peaceful breathing on cat torso only (bed stays rock solid!)
      float catMask = smoothstep(0.20, 0.36, uv.x) * smoothstep(0.84, 0.68, uv.x)
                    * smoothstep(0.32, 0.54, uv.y) * smoothstep(0.95, 0.72, uv.y);
      p.y -= sin(uTime * 1.6) * 0.006 * catMask;

      // Subtle ear twitch
      float earMask = smoothstep(0.45, 0.65, uv.x) * smoothstep(0.65, 0.85, uv.y);
      float twitch = pow(max(0.0, sin(uTime * 1.7)), 32.0) * 0.008;
      p.x += twitch * earMask;
    } else if (uMode == 4) {
      // ARCHITECTURAL OLIVE TREE: whisper-gentle Aegean breeze on upper foliage only (pot stays rock solid!)
      float crownMask = smoothstep(0.36, 0.86, uv.y);
      float sway = sin(uTime * 0.95 + uv.y * 2.8) * 0.0045 + sin(uTime * 1.7 + uv.x * 5.0) * 0.0018;
      p.x += sway * crownMask;
    } else if (uMode == 6) {
      // MINIMALIST ARCHITECTURAL FIREPLACE: organic rising flame flicker strictly inside recessed firebox!
      float fireZone = smoothstep(0.32, 0.40, uv.x) * smoothstep(0.68, 0.60, uv.x)
                     * smoothstep(0.42, 0.50, uv.y) * smoothstep(0.76, 0.64, uv.y);
      float tongue = sin(uTime * 8.5 + uv.y * 22.0 + uv.x * 14.0) * 0.0055
                   + sin(uTime * 14.2 - uv.y * 34.0) * 0.0028;
      float flare = 1.0 + uActivity * 0.75;
      p.x += tongue * fireZone * flare;
      p.y -= abs(sin(uTime * 6.8 + uv.x * 18.0)) * 0.0045 * fireZone * flare;
    } else if (uMode == 10) {
      // WINDOW-GAZING CRT-HEAD PROGRAMMER (photorealistic Nano Banana rear view):
      // Gentle calm shoulder breathing + subtle upward gaze tilt watching the splitting sun & heart
      float upperBody = smoothstep(0.45, 0.78, uv.y);
      p.y -= sin(uTime * 1.15) * 0.0024 * upperBody;
      float headZone = smoothstep(0.76, 0.90, uv.y);
      p.x += sin(uTime * 0.55) * 0.0018 * headZone;
    }

    return clamp(p, 0.002, 0.998);
  }

  vec4 samplePose(vec2 uv) {
    vec4 a = texture2D(uMap, uv);
    if (uBlend <= 0.001) return a;
    if (uBlend >= 0.999) return texture2D(uMap2, uv);
    vec4 b = texture2D(uMap2, uv);
    // Premultiplied-style alpha blend for crisp zero-ghosting pose transitions
    vec3 premul = mix(a.rgb * a.a, b.rgb * b.a, uBlend);
    float outA = mix(a.a, b.a, uBlend);
    vec3 outRgb = outA > 0.005 ? premul / outA : vec3(0.0);
    return vec4(outRgb, outA);
  }

  void main() {
    vec2 uv = vUv;

    if (uIsReflection > 0.5) {
      vec2 refUv = vec2(uv.x, 1.0 - uv.y);
      vec4 tex = samplePose(deformUv(refUv));
      float fade = smoothstep(0.0, 0.95, uv.y) * smoothstep(0.45, 1.0, uv.y);
      vec3 woodTint = vec3(0.14, 0.10, 0.08);
      vec3 col = mix(tex.rgb * 0.28, woodTint + uAccent * 0.12, 0.48);
      gl_FragColor = vec4(col, tex.a * fade * 0.075);
      return;
    }

    vec2 duv = deformUv(uv);
    vec4 tex = samplePose(duv);
    if (tex.a < 0.015) discard;

    vec3 col = tex.rgb;

    // Subtle warm indoor Aegean-dusk shadow grading
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 studioShadow = vec3(0.06, 0.055, 0.08);
    col = mix(col, col * 0.9 + studioShadow * 0.18, smoothstep(0.42, 0.05, lum) * 0.46);

    // Real-time Silhouette Rim-Light from the Aegean sunset window behind them
    float aUp   = samplePose(clamp(duv + vec2(0.0, uTexel.y * 3.0), 0.0, 1.0)).a;
    float aLeft = samplePose(clamp(duv - vec2(uTexel.x * 3.0, 0.0), 0.0, 1.0)).a;
    float aRight= samplePose(clamp(duv + vec2(uTexel.x * 3.0, 0.0), 0.0, 1.0)).a;
    float rimTop = clamp(tex.a - aUp, 0.0, 1.0);
    float rimSide = clamp(tex.a - min(aLeft, aRight), 0.0, 1.0);
    float rim = clamp(rimTop * 1.15 + rimSide * 0.45, 0.0, 1.0);

    float rimBoost = 0.24 + uHover * 0.32 + uActivity * 0.16;
    col += mix(uAccent, vec3(0.96, 0.88, 0.76), 0.35) * rim * rimBoost;

    if (uMode == 0) {
      float screenZone = smoothstep(0.32, 0.10, uv.x) * smoothstep(0.54, 0.66, uv.y) * smoothstep(0.88, 0.76, uv.y);
      float flicker = 0.88 + 0.12 * sin(uTime * 3.2 + sin(uTime * 9.0) * 0.35);
      col += vec3(0.42, 0.72, 0.88) * screenZone * 0.14 * flicker;

      float crtMask = smoothstep(0.54, 0.62, uv.x) * smoothstep(0.80, 0.72, uv.x)
                    * smoothstep(0.71, 0.77, uv.y) * smoothstep(0.94, 0.88, uv.y);
      float crtScan = 0.92 + 0.08 * sin(uv.y * 180.0 - uTime * 5.0);
      col += vec3(0.45, 0.85, 0.72) * crtMask * (0.08 + uActivity * 0.18 + uHover * 0.12) * crtScan;

      // Subtle living studio glow directly on the photographed physical crimson desk button (u=0.342, v=0.546)
      vec2 btnDelta = (uv - vec2(0.3424, 0.5458)) * vec2(1.0, 1.35);
      float btnDist = length(btnDelta);
      float btnCore = exp(-btnDist * 42.0);
      float btnDeskHalo = exp(-btnDist * 16.0);
      float btnPulse = 0.10 + 0.06 * sin(uTime * 2.2) + uRedBtnHover * 0.34;
      col += vec3(1.0, 0.24, 0.22) * (btnCore * btnPulse + btnDeskHalo * (0.04 + uRedBtnHover * 0.16));
    } else if (uMode == 1) {
      vec2 discCenter = vec2(0.44, 0.67);
      vec2 d = (uv - discCenter) * vec2(1.0, 5.0);
      float r = length(d);
      if (r > 0.045 && r < 0.25) {
        float ang = atan(d.y, d.x) + uTime * (1.0 + uActivity * 3.2);
        float sheen = pow(abs(cos(ang)), 10.0) * smoothstep(0.25, 0.19, r) * smoothstep(0.045, 0.075, r);
        col += vec3(0.95, 0.88, 0.76) * sheen * (0.28 + uActivity * 0.22);
      }
      float strobe = exp(-length((uv - vec2(0.185, 0.62)) * 22.0)) * (0.72 + 0.28 * sin(uTime * 3.8));
      col += vec3(0.95, 0.66, 0.28) * strobe * 0.48;
    } else if (uMode == 3 && uActivity > 0.05) {
      float halo = exp(-length((uv - vec2(0.55, 0.55)) * 3.6)) * uActivity * 0.16;
      col += vec3(0.96, 0.82, 0.58) * halo;
    } else if (uMode == 5) {
      // NOGUCHI AKARI FLOOR LANTERN: subtle breathing warm tungsten candlelit core
      float core = exp(-length((uv - vec2(0.5, 0.54)) * 2.8));
      float breathe = 0.07 + 0.035 * sin(uTime * 1.35);
      col += vec3(1.0, 0.78, 0.44) * core * breathe;
    } else if (uMode == 6) {
      // ARCHITECTURAL FIREPLACE: living golden-amber firelight flicker & ember bed pulse inside firebox
      float fireCore = exp(-length((uv - vec2(0.50, 0.54)) * vec2(4.2, 5.2)));
      float emberBed = exp(-length((uv - vec2(0.50, 0.46)) * vec2(3.6, 10.5)));
      float flicker = 0.14 + 0.07 * sin(uTime * 7.6) + 0.04 * sin(uTime * 14.3 + 1.1) + uActivity * 0.22;
      col += vec3(1.0, 0.58, 0.20) * fireCore * flicker + vec3(1.0, 0.38, 0.10) * emberBed * (0.12 + uActivity * 0.18);
    } else if (uMode == 7) {
      // MPC BEAT MACHINE + STUDIO MONITOR: subtle reactive pad pulse + backlit LCD sheen + monitor power LED
      float padZone = smoothstep(0.20, 0.25, uv.x) * smoothstep(0.46, 0.41, uv.x)
                    * smoothstep(0.18, 0.24, uv.y) * smoothstep(0.52, 0.44, uv.y);
      float beatPulse = 0.05 + 0.05 * sin(uTime * 8.93) + uActivity * 0.24;
      col += mix(vec3(0.95, 0.68, 0.32), uAccent, 0.35) * padZone * beatPulse;
      float lcdGlow = exp(-length((uv - vec2(0.49, 0.46)) * vec2(8.0, 14.0)));
      col += vec3(0.42, 0.86, 0.72) * lcdGlow * (0.08 + uActivity * 0.12);
    } else if (uMode == 8 || uMode == 9) {
      // OPEN FLOOR VINYLS (In Rainbows & OK Computer): delicate specular sheen catching Akari lamp on exposed black LP grooves
      float discMask = uMode == 8 ? smoothstep(0.56, 0.68, uv.x) : smoothstep(0.44, 0.32, uv.x);
      float sheen = exp(-pow((uv.y - (0.50 + 0.16 * sin(uTime * 0.9))) / 0.14, 2.0)) * discMask;
      col += vec3(0.95, 0.80, 0.58) * sheen * (0.06 + uHover * 0.18);
    } else if (uMode == 10) {
      // WINDOW-GAZING CRT-HEAD PROGRAMMER (rear view): soft cinematic moonlight & crimson heart rim glow
      float breathGlow = 0.08 + 0.04 * sin(uTime * 1.15);
      col += mix(vec3(0.56, 0.78, 0.98), uAccent, 0.34) * (rim * 0.65 + breathGlow * smoothstep(0.32, 0.92, uv.y));
    }

    gl_FragColor = vec4(col, tex.a * uOpacity);
  }
`

export class ForegroundStage {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas
    this.callbacks = callbacks
    this._lastTimeMs = performance.now()
    this._elapsed = 0

    this.gesture = false
    this.dogPaused = false
    this.dogMenuOpen = false
    this.catMenuOpen = false
    this.audioPlaying = false
    this.windowGazeMode = false
    this.windowGazeProg = 0
    this.devWaveTimer = 0
    this.dogExcitedTimer = 0
    this.mpcTapTimer = 0
    this.hearthStokeTimer = 0
    this.hoveredProp = null
    this.redBtnHovered = false

    this.accentColor = new THREE.Color(0xd99b66)
    this.targetAccent = new THREE.Color(0xd99b66)
    this._tmpMonitorTint = new THREE.Color(0x7aa8d6)

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
    this.camera.position.z = 5

    this.shadowTex = makeSoftShadowTex()
    this.glowTex = makeGlowTex()
    this.loader = new THREE.TextureLoader()
    this.props = {}
    this.textures = {}

    this._buildProps()
    this._loadExtraPoseTextures()
    this._buildCoffeeSteam()
    this._buildVinylEq()
    this._initDogState()
    this._initCatState()

    this._resize()
    window.addEventListener('resize', () => this._resize())
  }

  _loadTex(key, src, onReady = null) {
    this.loader.load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.anisotropy = 4
      this.textures[key] = tex
      if (onReady) onReady(tex)
    })
  }

  _createCinemagraphProp(id, imgSrc, mode, zIndex, defaultAspect) {
    const group = new THREE.Group()
    group.position.z = zIndex
    this.scene.add(group)

    const uniforms = {
      uMap: { value: null },
      uMap2: { value: null },
      uBlend: { value: 0 },
      uTexel: { value: new THREE.Vector2(1 / 640, 1 / 640) },
      uTime: { value: 0 },
      uStridePhase: { value: 0 },
      uAccent: { value: new THREE.Color(0xd99b66) },
      uMode: { value: mode },
      uActivity: { value: 0 },
      uWalkSpeed: { value: mode === 2 ? 1 : 0 },
      uIsSitting: { value: 0 },
      uHover: { value: 0 },
      uRedBtnHover: { value: 0 },
      uOpacity: { value: 1 },
      uIsReflection: { value: 0 },
    }

    const mainMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CINEMAGRAPH_VERT,
      fragmentShader: CINEMAGRAPH_FRAG,
      transparent: true,
      depthWrite: false,
    })

    const refUniforms = THREE.UniformsUtils.clone(uniforms)
    refUniforms.uIsReflection.value = 1
    const refMat = new THREE.ShaderMaterial({
      uniforms: refUniforms,
      vertexShader: CINEMAGRAPH_VERT,
      fragmentShader: CINEMAGRAPH_FRAG,
      transparent: true,
      depthWrite: false,
    })

    const mainGeo = new THREE.PlaneGeometry(1, 1)
    mainGeo.translate(0, 0.5, 0)
    const mainMesh = new THREE.Mesh(mainGeo, mainMat)
    group.add(mainMesh)

    const refGeo = new THREE.PlaneGeometry(1, 0.42)
    refGeo.translate(0, -0.21, -0.02)
    const refMesh = new THREE.Mesh(refGeo, refMat)
    group.add(refMesh)

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.88,
      })
    )
    shadow.position.set(0, 0.02, -0.03)
    group.add(shadow)

    const prop = {
      id,
      group,
      mainMesh,
      refMesh,
      shadow,
      uniforms,
      refUniforms,
      aspect: defaultAspect,
      w: 0.4,
      h: 0.4,
      baseX: 0,
      baseY: -0.94,
    }
    this.props[id] = prop

    this._loadTex(`${id}_base`, imgSrc, (tex) => {
      uniforms.uMap.value = tex
      uniforms.uMap2.value = tex
      refUniforms.uMap.value = tex
      refUniforms.uMap2.value = tex
      uniforms.uTexel.value.set(1 / tex.image.width, 1 / tex.image.height)
      refUniforms.uTexel.value.set(1 / tex.image.width, 1 / tex.image.height)
      prop.aspect = tex.image.width / tex.image.height
      this._layoutProps()
    })

    return prop
  }

  _buildProps() {
    // True 3-plane depth sorting: Back Wall (0.10..0.16) -> Mid Room (0.20..0.30) -> Foreground (0.36..0.55)
    this._createCinemagraphProp('hearth', fireplaceSrc, 6, 0.11, 740 / 343)
    this._createCinemagraphProp('plant', oliveTreeSrc, 4, 0.13, 242 / 760)
    this._createCinemagraphProp('vinyl', vinylImgSrc, 1, 0.16, 494 / 640)
    this._createCinemagraphProp('lamp', akariLampSrc, 5, 0.21, 369 / 520)
    this._createCinemagraphProp('radiohead', inRainbowsVinylSrc, 8, 0.24, 480 / 223)
    this._createCinemagraphProp('okcomputer', okComputerVinylSrc, 9, 0.24, 422 / 191)
    this._createCinemagraphProp('damn', damnVinylSrc, 11, 0.27, 480 / 252)
    this._createCinemagraphProp('cat', catSleepSrc, 3, 0.28, 640 / 540)
    this._createCinemagraphProp('dev', devImgSrc, 0, 0.36, 769 / 790)
    this._createCinemagraphProp('mpc', mpcMonitorSrc, 7, 0.42, 860 / 428)
    this._createCinemagraphProp('devGaze', devWindowGazeSrc, 10, 0.47, 273 / 820)
    this._createCinemagraphProp('dog', dogWalk1Src, 2, 0.55, 640 / 448)
    this.props.devGaze.group.visible = false

    // Warm living firelight aura radiating gently around the minimalist architectural fireplace
    this.hearthHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xff8a36,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    this.hearthHalo.position.set(0, 0, -0.04)
    this.props.hearth.group.add(this.hearthHalo)

    // Tiny subtle glowing hearth embers drifting quietly upward inside the recessed firebox
    this.hearthSparks = []
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: i % 2 === 0 ? 0xffd27a : 0xff7b2e,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      sp.position.z = 0.04
      this.props.hearth.group.add(sp)
      this.hearthSparks.push({ sprite: sp, phase: i / 6, drift: (i % 3 - 1) * 0.016 })
    }

    // Soft warm tungsten room glow radiating gently behind the Noguchi Akari floor lantern
    this.lampHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xf0b56d,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    this.lampHalo.position.set(0, 0, -0.04)
    this.props.lamp.group.add(this.lampHalo)

    this.devMonitorHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0x7aa8d6,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    this.devMonitorHalo.position.set(0, 0, 0.1)
    this.props.dev.group.add(this.devMonitorHalo)
  }

  _loadExtraPoseTextures() {
    this._loadTex('dev_empty', devDeskEmptySrc)
    this._loadTex('dog_walk2', dogWalk2Src)
    this._loadTex('dog_sit', dogSitSrc)
    this._loadTex('dog_jump', dogJumpSrc)
    this._loadTex('cat_awake', catAwakeSrc)
    this._loadTex('cat_stretch', catStretchSrc)
  }

  _buildCoffeeSteam() {
    const steamTex = makeSteamTex()
    this.steamParticles = []
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
        })
      )
      sp.position.z = 0.05
      this.props.dev.group.add(sp)
      this.steamParticles.push({ sprite: sp, phase: i / 6 })
    }
  }

  _buildVinylEq() {
    this.eqBars = []
    for (let i = 0; i < 5; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xdeb878 : 0x72d6b6,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.007, 0.048), mat)
      bar.position.z = 0.06
      this.props.vinyl.group.add(bar)
      this.eqBars.push(bar)
    }
  }

  _initDogState() {
    this.dogState = 'walk' // 'walk' | 'sit' | 'jump' | 'spin'
    this.dogStateTimer = 0
    this.dogSitDuration = 2.8
    this.dogSpeed = 0.24
    this.dogDir = 1
    this.dogStridePhase = 0
    this.dogWalkDist = 0
    this.dogNextStop = 1.45 + Math.random() * 1.4
    this.dogJumpedThisLap = false
    this.dogJumpTimer = 0
    this.dogJumpDuration = 0.62
    this.dogJumpStartX = 0
    this.dogJumpEndX = 0
    this.dogSpinTimer = 0
    this.dogX = -0.15
    this.dogJumpY = 0
  }

  _initCatState() {
    this.catPose = 'sleep' // 'sleep' | 'awake' | 'stretch'
    this.catPrevPose = 'sleep'
    this.catBlend = 1
    this.catReturnToSleepTimer = 0
    this.catHopTimer = 0
    this.catHopY = 0
  }

  _layoutProps() {
    const aspect = this.aspect || window.innerWidth / Math.max(1, window.innerHeight)
    const compact = window.innerWidth < 760

    // Grounded architectural layout aligned to the solid back knee-wall (FLOOR_Y = -0.60, SILL_Y = -0.34)
    // and the foreground woven carpet (y = -0.78..-0.99):
    //   • Back wall plane (y = -0.606..-0.67):
    //       - Built-in fireplace dead-center flush from baseboard (-0.606) straight up to walnut sill (-0.345)
    //       - Vinyl turntable console grounded along left-back wall with real 4-leg perspective shadow
    //       - Akari floor lantern balancing symmetrically on right-back wall
    //       - Olive tree tucked cleanly in far-right corner below Massive Attack poster
    //   • Carpet & Foreground planes (y = -0.82..-0.95):
    //       - MPC beat machine + records + studio monitor/headphones resting squarely ON the upper-left carpet (y = -0.82)
    //       - Sleeping cat curled cozily ON the upper-right carpet (y = -0.84)
    //       - Dev desk grounded firmly in the left foreground workspace (y = -0.935)
    //       - Yorkshire Terrier patrolling the clear foreground carpet lane (y = -0.948) WELL IN FRONT of MPC & cat!
    const specs = compact
      ? [
          // Full web-parity portrait-mobile studio arrangement — EVERY prop fits cleanly inside 0..100vw with zero clipping!
          { id: 'hearth',     h: 0.145, x: 0.0,               y: -0.606, shW: 1.06, shH: 0.12, shY: 0.005 },
          { id: 'plant',      h: 0.235, x: aspect * 0.89,     y: -0.625, shW: 0.78, shH: 0.14, shY: 0.018 },
          { id: 'vinyl',      h: 0.155, x: -aspect * 0.69,    y: -0.618, shW: 0.94, shH: 0.14, shY: 0.014 },
          { id: 'lamp',       h: 0.114, x: aspect * 0.64,     y: -0.648, shW: 0.88, shH: 0.22, shY: 0.032 },
          { id: 'mpc',        h: 0.064, x: -aspect * 0.27,    y: -0.822, shW: 0.94, shH: 0.20, shY: 0.035 },
          { id: 'radiohead',  h: 0.055, x: -0.102,            y: -0.684, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'okcomputer', h: 0.055, x:  0.102,            y: -0.684, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'damn',       h: 0.058, x:  0.000,            y: -0.744, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'cat',        h: 0.125, x: aspect * 0.66,     y: -0.896, shW: 0.92, shH: 0.22, shY: 0.032 },
          { id: 'dev',        h: 0.272, x: -aspect * 0.70,    y: -0.946, shW: 0.92, shH: 0.16, shY: 0.055 },
          { id: 'devGaze',    h: 0.305, x: 0.02,              y: -0.862, shW: 1.05, shH: 0.14, shY: 0.022 },
          { id: 'dog',        h: 0.114, x: this.dogX,         y: -0.962, shW: 0.82, shH: 0.22, shY: 0.028 },
        ]
      : [
          { id: 'hearth',     h: 0.258, x: 0.0,               y: -0.606, shW: 1.06, shH: 0.12, shY: 0.005 },
          { id: 'plant',      h: 0.485, x: aspect * 0.875,    y: -0.635, shW: 0.78, shH: 0.14, shY: 0.018 },
          { id: 'vinyl',      h: 0.305, x: -aspect * 0.385,   y: -0.628, shW: 0.94, shH: 0.14, shY: 0.014 },
          { id: 'lamp',       h: 0.225, x: aspect * 0.38,     y: -0.675, shW: 0.88, shH: 0.22, shY: 0.032 },
          { id: 'mpc',        h: 0.205, x: -aspect * 0.31,    y: -0.825, shW: 0.94, shH: 0.20, shY: 0.035 },
          { id: 'radiohead',  h: 0.098, x: -0.160,            y: -0.708, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'okcomputer', h: 0.098, x:  0.160,            y: -0.708, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'damn',       h: 0.104, x:  0.000,            y: -0.795, shW: 0.96, shH: 0.42, shY: 0.045 },
          { id: 'cat',        h: 0.235, x: aspect * 0.59,     y: -0.845, shW: 0.92, shH: 0.22, shY: 0.032 },
          { id: 'dev',        h: 0.625, x: -aspect * 0.72,    y: -0.935, shW: 0.92, shH: 0.16, shY: 0.055 },
          { id: 'devGaze',    h: 0.585, x: 0.04,              y: -0.845, shW: 1.05, shH: 0.14, shY: 0.022 },
          { id: 'dog',        h: 0.21,  x: this.dogX,         y: -0.95,  shW: 0.82, shH: 0.22, shY: 0.028 },
        ]

    specs.forEach(({ id, h, x, y, shW, shH, shY }) => {
      const p = this.props[id]
      if (!p) return
      if (id !== 'devGaze') p.group.visible = true
      const w = h * p.aspect
      p.w = w
      p.h = h
      p.baseX = x
      p.baseY = y
      p.mainMesh.scale.set(w, h, 1)
      p.refMesh.visible = false
      p.shadow.scale.set(w * shW, h * shH, 1)
      p.shadow.position.y = h * shY
      p.group.position.x = x
      p.group.position.y = y
    })

    const dev = this.props.dev
    if (dev && this.devMonitorHalo) {
      this.devMonitorHalo.position.set(-dev.w * 0.26, dev.h * 0.68, -0.02)
      this.devMonitorHalo.scale.set(dev.w * 0.8, dev.h * 0.65, 1)
    }

    const v = this.props.vinyl
    if (v && this.eqBars) {
      this.eqBars.forEach((bar, i) => {
        bar.position.set((i - 2) * 0.024, v.h + 0.055, 0.06)
      })
    }

    const lp = this.props.lamp
    if (lp && this.lampHalo) {
      this.lampHalo.position.set(0, lp.h * 0.54, -0.04)
      this.lampHalo.scale.set(lp.w * 2.8, lp.h * 2.3, 1)
    }

    const hp = this.props.hearth
    if (hp && this.hearthHalo) {
      this.hearthHalo.position.set(0, hp.h * 0.54, -0.04)
      this.hearthHalo.scale.set(hp.w * 1.45, hp.h * 1.9, 1)
    }

    if (this.callbacks.onLayout) this.callbacks.onLayout()
  }

  resetTimer() {
    this._lastTimeMs = performance.now()
  }

  _resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, false)

    const aspect = w / Math.max(1, h)
    this.aspect = aspect
    this.camera.left = -aspect
    this.camera.right = aspect
    this.camera.top = 1
    this.camera.bottom = -1
    this.camera.updateProjectionMatrix()

    this._layoutProps()
  }

  _worldToScreen(wx, wy) {
    const w = window.innerWidth
    const h = window.innerHeight
    const fx = (wx - this.camera.left) / (this.camera.right - this.camera.left)
    const fy = 1 - (wy - this.camera.bottom) / (this.camera.top - this.camera.bottom)
    return { x: fx * w, y: fy * h }
  }

  // ---------------- Public Pet & Stage Controls ----------------
  setAccentColor(hexColor) {
    this.targetAccent.set(hexColor)
  }

  setGesture(active) {
    this.gesture = !!active
  }

  setDogPaused(paused) {
    this.dogPaused = !!paused
  }

  setDogMenuOpen(open) {
    this.dogMenuOpen = !!open
    if (open && this.dogState === 'walk') {
      // Politely sit & raise paw looking at the user while the action menu is open!
      this.dogState = 'sit'
      this.dogStateTimer = 0
      this.dogSitDuration = 5.0
    }
  }

  setCatMenuOpen(open) {
    this.catMenuOpen = !!open
  }

  setAudioPlaying(playing) {
    this.audioPlaying = !!playing
  }

  // Exit Music choreography: programmer gets up from desk, walks to the window to stare outside,
  // and the Yorkshire Terrier trots over to sit loyally right behind & next to his feet!
  setWindowGazeMode(enabled) {
    const next = !!enabled
    if (next === this.windowGazeMode) return
    this.windowGazeMode = next
    if (!next && this.dogState === 'sit' && !this.dogMenuOpen) {
      this.dogState = 'walk'
      this.dogWalkDist = 0
    }
  }

  setRedButtonHover(hovered) {
    this.redBtnHovered = !!hovered
  }

  triggerDevWave() {
    this.devWaveTimer = 2.4
  }

  triggerMpcTap() {
    this.mpcTapTimer = 1.6
  }

  triggerFireStoke() {
    this.hearthStokeTimer = 2.8
  }

  // Interactive Yorkie actions: 'pet' | 'jump' | 'turn' | 'treat'
  triggerDogAction(action) {
    const aspect = this.aspect || 1.6
    const minBound = -aspect * 0.46
    const maxBound = aspect * 0.76
    if (action === 'pet') {
      this.dogExcitedTimer = 3.4
      this.dogState = 'sit'
      this.dogStateTimer = 0
      this.dogSitDuration = 3.6
    } else if (action === 'jump') {
      this.dogExcitedTimer = 2.5
      this.dogState = 'jump'
      this.dogJumpTimer = 0
      this.dogJumpDuration = 0.62
      this.dogJumpStartX = this.dogX
      this.dogJumpEndX = Math.max(minBound, Math.min(maxBound, this.dogX + this.dogDir * 0.24))
    } else if (action === 'turn') {
      this.dogState = 'spin'
      this.dogSpinTimer = 0.42
      this.dogDir *= -1
      this.dogJumpedThisLap = false
      this.dogWalkDist = 0
    } else if (action === 'treat') {
      this.dogExcitedTimer = 4.0
      this.dogState = 'jump'
      this.dogJumpTimer = 0
      this.dogJumpDuration = 0.56
      this.dogJumpStartX = this.dogX
      this.dogJumpEndX = this.dogX
      this._afterJumpSit = true
    }
  }

  // Interactive Cat actions: 'wake' | 'stretch' | 'hop' | 'sleep'
  triggerCatAction(action) {
    if (action === 'wake') {
      this._setCatPose('awake', 14)
    } else if (action === 'stretch') {
      this._setCatPose('stretch', 10)
    } else if (action === 'hop') {
      this._setCatPose('awake', 12)
      this.catHopTimer = 0.52
    } else if (action === 'sleep') {
      this._setCatPose('sleep', 0)
    }
  }

  _setCatPose(nextPose, staySeconds) {
    if (nextPose !== this.catPose) {
      this.catPrevPose = this.catPose
      this.catPose = nextPose
      this.catBlend = 0
    }
    this.catReturnToSleepTimer = staySeconds
  }

  isCatSleeping() {
    return this.catPose === 'sleep'
  }

  getDevHeadScreen() {
    if (this.windowGazeMode && this.props.devGaze?.group?.visible) {
      const g = this.props.devGaze
      return this._worldToScreen(g.group.position.x, g.group.position.y + g.h * 0.98)
    }
    const p = this.props.dev
    return this._worldToScreen(p.group.position.x + p.w * 0.08, p.group.position.y + p.h * 0.96)
  }

  getRedButtonScreen() {
    const p = this.props.dev
    if (!p) return null
    // Exact center of the photographed physical crimson desk button box in dev-studio.webp
    return this._worldToScreen(p.group.position.x - p.w * 0.158, p.group.position.y + p.h * 0.536)
  }

  getDogHeadScreen() {
    const p = this.props.dog
    return this._worldToScreen(p.group.position.x + p.w * 0.14 * this.dogDir, p.group.position.y + p.h * 1.05)
  }

  getCatHeadScreen() {
    const p = this.props.cat
    return this._worldToScreen(p.group.position.x, p.group.position.y + p.h * 0.96)
  }

  getPropScreenRect(id) {
    const p = this.props[id]
    if (!p || !p.group.visible) return null
    const gx = p.group.position.x
    const gy = p.group.position.y
    const tl = this._worldToScreen(gx - p.w * 0.5, gy + p.h)
    const br = this._worldToScreen(gx + p.w * 0.5, gy)
    return {
      left: tl.x,
      top: tl.y,
      width: Math.max(28, br.x - tl.x),
      height: Math.max(28, br.y - tl.y),
    }
  }

  _updateDog(dt) {
    const aspect = this.aspect || 1.6
    const compact = window.innerWidth < 760
    const minBound = compact ? -aspect * 0.62 : -aspect * 0.46
    const maxBound = compact ? aspect * 0.66 : aspect * 0.76
    const catX = this.props.cat.baseX
    const jumpTrigger = compact ? 0.18 : 0.28

    // During Exit Music (For a Film), the Yorkie trots over and sits faithfully right behind & next to his owner's feet!
    if (this.windowGazeMode && !this.dogMenuOpen && this.dogState !== 'jump' && this.dogState !== 'spin') {
      const ownerTargetX = this.props.devGaze ? this.props.devGaze.baseX : 0.04
      const loyalSpotX = ownerTargetX - (compact ? 0.14 : 0.20)
      const dx = loyalSpotX - this.dogX
      if (Math.abs(dx) > 0.032) {
        this.dogState = 'walk'
        this.dogDir = Math.sign(dx)
        const step = Math.min(Math.abs(dx), (this.dogSpeed + 0.08) * dt)
        this.dogX += this.dogDir * step
        this.dogStridePhase += step * 36.0
      } else {
        this.dogX = loyalSpotX
        this.dogDir = 1
        this.dogState = 'sit'
        this.dogStateTimer = 0
      }
      return
    }

    if (this.dogState === 'spin') {
      this.dogSpinTimer -= dt
      if (this.dogSpinTimer <= 0) {
        this.dogState = 'walk'
      }
      return
    }

    if (this.dogState === 'walk') {
      this.dogX += this.dogSpeed * this.dogDir * dt
      this.dogWalkDist += this.dogSpeed * dt
      this.dogStridePhase += this.dogSpeed * dt * 36.0

      const approachingCat =
        !this.dogJumpedThisLap &&
        ((this.dogDir > 0 && this.dogX < catX && catX - this.dogX <= jumpTrigger) ||
          (this.dogDir < 0 && this.dogX > catX && this.dogX - catX <= jumpTrigger))

      if (approachingCat) {
        this.dogState = 'jump'
        this.dogJumpedThisLap = true
        this.dogJumpTimer = 0
        this.dogJumpDuration = 0.64
        this.dogJumpStartX = this.dogX
        this.dogJumpEndX = Math.max(-maxBound, Math.min(maxBound, catX + this.dogDir * 0.36))
      }

      if (this.dogX > maxBound) {
        this.dogX = maxBound
        this.dogDir = -1
        this.dogJumpedThisLap = false
      } else if (this.dogX < minBound) {
        this.dogX = minBound
        this.dogDir = 1
        this.dogJumpedThisLap = false
      }

      if (this.dogState === 'walk' && this.dogWalkDist >= this.dogNextStop) {
        this.dogState = 'sit'
        this.dogStateTimer = 0
        this.dogSitDuration = 2.6 + Math.random() * 1.4
      }
    } else if (this.dogState === 'jump') {
      this.dogJumpTimer += dt
      const jt = Math.min(1, this.dogJumpTimer / this.dogJumpDuration)
      this.dogX = this.dogJumpStartX + (this.dogJumpEndX - this.dogJumpStartX) * jt
      this.dogJumpY = Math.sin(jt * Math.PI) * 0.25
      this.props.dog.mainMesh.rotation.z = (0.45 - jt) * 0.22 * this.dogDir
      if (jt >= 1) {
        this.dogJumpY = 0
        this.props.dog.mainMesh.rotation.z = 0
        if (this._afterJumpSit) {
          this._afterJumpSit = false
          this.dogState = 'sit'
          this.dogStateTimer = 0
          this.dogSitDuration = 3.2
        } else {
          this.dogState = 'walk'
        }
      }
    } else if (this.dogState === 'sit') {
      if (!this.dogMenuOpen) {
        this.dogStateTimer += dt
        if (this.dogStateTimer > this.dogSitDuration) {
          this.dogState = 'walk'
          this.dogWalkDist = 0
          this.dogNextStop = 1.6 + Math.random() * 1.6
          this.dogSpeed = 0.22 + Math.random() * 0.06
        }
      }
    }
  }

  _updateCat(dt) {
    if (this.catBlend < 1) {
      this.catBlend = Math.min(1, this.catBlend + dt * 4.5)
    }

    if (this.catHopTimer > 0) {
      this.catHopTimer = Math.max(0, this.catHopTimer - dt)
      const k = 1 - this.catHopTimer / 0.52
      this.catHopY = Math.sin(k * Math.PI) * 0.16
    } else {
      this.catHopY = 0
    }

    if (this.catPose !== 'sleep' && !this.catMenuOpen && this.catReturnToSleepTimer > 0) {
      this.catReturnToSleepTimer -= dt
      if (this.catReturnToSleepTimer <= 0) {
        this._setCatPose('sleep', 0)
      }
    }
  }

  _getCatTex(poseName) {
    if (poseName === 'awake' && this.textures.cat_awake) return this.textures.cat_awake
    if (poseName === 'stretch' && this.textures.cat_stretch) return this.textures.cat_stretch
    return this.textures.cat_base
  }

  update(pointerParallaxX = 0, pointerParallaxY = 0) {
    const nowMs = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastTimeMs) / 1000))
    this._lastTimeMs = nowMs
    this._elapsed += dt
    const t = this._elapsed

    this.accentColor.lerp(this.targetAccent, Math.min(1, dt * 2.5))

    if (this.devWaveTimer > 0) this.devWaveTimer -= dt
    if (this.dogExcitedTimer > 0) this.dogExcitedTimer -= dt
    if (this.mpcTapTimer > 0) this.mpcTapTimer -= dt
    if (this.hearthStokeTimer > 0) this.hearthStokeTimer -= dt

    if (!this.dogPaused) this._updateDog(dt)
    this._updateCat(dt)

    // Keep foreground subjects rock-steady on the wood floor (no mouse-wobble shift!)
    const px = 0
    const py = 0

    Object.values(this.props).forEach((p) => {
      const isHovered = this.hoveredProp === p.id ? 1 : 0
      const curHover = p.uniforms.uHover.value
      p.uniforms.uHover.value = curHover + (isHovered - curHover) * Math.min(1, dt * 8)
      p.uniforms.uTime.value = t
      p.uniforms.uAccent.value.copy(this.accentColor)
      p.refUniforms.uTime.value = t
      p.refUniforms.uAccent.value.copy(this.accentColor)
    })

    // --- Update Dev, Empty Desk & Photorealistic Window-Gazing Programmer Choreography ---
    // Smooth cinematic depth-step into place at the window (zero tacky sideways cardboard sliding!)
    const dev = this.props.dev
    const devGaze = this.props.devGaze
    const gazeTarget = this.windowGazeMode ? 1 : 0
    this.windowGazeProg += (gazeTarget - this.windowGazeProg) * Math.min(1, dt * (this.windowGazeMode ? 0.85 : 1.35))
    if (Math.abs(this.windowGazeProg - gazeTarget) < 0.002) this.windowGazeProg = gazeTarget

    const emptyTex = this.textures.dev_empty
    if (this.textures.dev_base && emptyTex) {
      const standBlend = Math.min(1, this.windowGazeProg / 0.42)
      const smoothStand = standBlend * standBlend * (3 - 2 * standBlend)
      dev.uniforms.uMap.value = this.textures.dev_base
      dev.uniforms.uMap2.value = emptyTex
      dev.uniforms.uBlend.value = smoothStand
      dev.refUniforms.uMap.value = this.textures.dev_base
      dev.refUniforms.uMap2.value = emptyTex
      dev.refUniforms.uBlend.value = smoothStand
    }

    if (devGaze) {
      const fadeRaw = Math.max(0, Math.min(1, (this.windowGazeProg - 0.18) / 0.62))
      const fadeEase = fadeRaw * fadeRaw * (3 - 2 * fadeRaw)
      const showGaze = fadeEase > 0.004
      devGaze.group.visible = showGaze
      if (showGaze) {
        // Natural gentle forward step inward toward the window with realistic perspective scale (1.06 -> 1.00)
        const stepP = Math.max(0, Math.min(1, (this.windowGazeProg - 0.18) / 0.82))
        const easeStep = 1 - Math.pow(1 - stepP, 2.4)
        const depthScale = 1.06 - 0.06 * easeStep
        const gx = devGaze.baseX - (1 - easeStep) * 0.08
        const gy = devGaze.baseY - (1 - easeStep) * 0.065 + Math.sin(t * 1.15) * 0.002 * easeStep
        devGaze.group.position.set(gx, gy, devGaze.group.position.z)
        devGaze.mainMesh.scale.set(devGaze.w * depthScale, devGaze.h * depthScale, 1)
        devGaze.uniforms.uOpacity.value = fadeEase
        devGaze.shadow.material.opacity = 0.84 * fadeEase
        devGaze.shadow.position.y = devGaze.h * 0.022
        devGaze.shadow.scale.set(devGaze.w * 1.05 * depthScale, devGaze.h * 0.14 * depthScale, 1)
      }
    }

    dev.group.position.set(dev.baseX + px, dev.baseY + py, dev.group.position.z)
    const devAct = this.windowGazeMode ? 0 : this.gesture || this.devWaveTimer > 0 ? 1 : this.audioPlaying ? 0.55 : 0
    dev.uniforms.uActivity.value += (devAct - dev.uniforms.uActivity.value) * Math.min(1, dt * 5)
    const targetBtnHover = this.redBtnHovered ? 1 : 0
    dev.uniforms.uRedBtnHover.value += (targetBtnHover - dev.uniforms.uRedBtnHover.value) * Math.min(1, dt * 9)

    if (this.devMonitorHalo) {
      this.devMonitorHalo.material.color.copy(this.accentColor).lerp(this._tmpMonitorTint, 0.55)
      this.devMonitorHalo.material.opacity = 0.16 + Math.sin(t * 3.1) * 0.03 + (devAct > 0.7 ? 0.08 : 0)
    }

    if (this.lampHalo) {
      this.lampHalo.material.opacity = 0.22 + Math.sin(t * 1.35) * 0.03
    }

    // Update Architectural Fireplace live flame flicker, stoke flare & rising firebox embers
    const hearth = this.props.hearth
    if (hearth) {
      const targetFireAct = this.hearthStokeTimer > 0 ? 1.0 : 0.0
      hearth.uniforms.uActivity.value += (targetFireAct - hearth.uniforms.uActivity.value) * Math.min(1, dt * 4.5)
      const flicker = 0.24 + 0.06 * Math.sin(t * 7.4) + 0.035 * Math.sin(t * 14.2) + hearth.uniforms.uActivity.value * 0.16
      if (this.hearthHalo) this.hearthHalo.material.opacity = flicker
      if (this.hearthSparks) {
        this.hearthSparks.forEach((p, idx) => {
          const speed = 0.38 + hearth.uniforms.uActivity.value * 0.25
          const k = (t * speed + p.phase) % 1
          const sx = (idx - 2.5) * hearth.w * 0.05 + Math.sin(k * Math.PI * 2 + p.phase * 5) * p.drift
          const sy = hearth.h * (0.45 + k * 0.26)
          p.sprite.position.set(sx, sy, 0.04)
          const s = (0.011 + (1 - k) * 0.008) * (1 + hearth.uniforms.uActivity.value * 0.45)
          p.sprite.scale.set(s, s, 1)
          p.sprite.material.opacity = Math.sin(k * Math.PI) * (0.58 + hearth.uniforms.uActivity.value * 0.35)
        })
      }
    }

    // Update MPC Beat Machine + Studio Monitor pad glow activity
    const mpc = this.props.mpc
    if (mpc) {
      const targetMpcAct = this.mpcTapTimer > 0 ? 1.0 : this.audioPlaying ? 0.55 : 0.0
      mpc.uniforms.uActivity.value += (targetMpcAct - mpc.uniforms.uActivity.value) * Math.min(1, dt * 6)
    }

    this.steamParticles.forEach((p) => {
      const k = (t * 0.32 + p.phase) % 1
      const sx = -dev.w * 0.13 + Math.sin(k * Math.PI * 2 + p.phase * 6) * 0.014
      const sy = dev.h * 0.58 + k * 0.12
      p.sprite.position.set(sx, sy, 0.05)
      const s = 0.025 + k * 0.045
      p.sprite.scale.set(s, s, 1)
      p.sprite.material.opacity = Math.sin(k * Math.PI) * 0.34
    })

    const vinyl = this.props.vinyl
    vinyl.group.position.set(vinyl.baseX + px, vinyl.baseY + py, vinyl.group.position.z)
    const targetVinylAct = this.audioPlaying ? 1 : 0
    vinyl.uniforms.uActivity.value += (targetVinylAct - vinyl.uniforms.uActivity.value) * Math.min(1, dt * 4)
    this.eqBars.forEach((bar, i) => {
      const targetOp = this.audioPlaying ? 0.56 : 0
      bar.material.opacity += (targetOp - bar.material.opacity) * Math.min(1, dt * 6)
      if (this.audioPlaying) {
        bar.scale.y = 0.28 + Math.abs(Math.sin(t * 4.8 + i * 1.15)) * 0.95
      }
    })

    // --- Update Multi-Pose Yorkshire Terrier (Real 2-Phase Stride + Sit/Beg + Jump + Spin) ---
    const dog = this.props.dog
    const walking = !this.dogPaused && this.dogState === 'walk'
    const isSitting = this.dogState === 'sit' || this.dogPaused
    const isJumping = this.dogState === 'jump'

    const walk1Tex = this.textures.dog_base
    const walk2Tex = this.textures.dog_walk2 || walk1Tex
    const sitTex = this.textures.dog_sit || walk1Tex
    const jumpTex = this.textures.dog_jump || walk1Tex

    const getTexAspect = (tex, fallback) =>
      tex && tex.image && tex.image.width && tex.image.height
        ? tex.image.width / tex.image.height
        : fallback

    let activeAspect = getTexAspect(walk1Tex, 640 / 448)
    let activeH = dog.h
    let trotBob = 0

    if (isJumping && jumpTex) {
      dog.uniforms.uMap.value = jumpTex
      dog.uniforms.uMap2.value = jumpTex
      dog.uniforms.uBlend.value = 0
      dog.refUniforms.uMap.value = jumpTex
      dog.refUniforms.uMap2.value = jumpTex
      dog.refUniforms.uBlend.value = 0
      activeAspect = getTexAspect(jumpTex, 640 / 409)
      activeH = dog.h * 0.96
    } else if (isSitting && sitTex) {
      dog.uniforms.uMap.value = sitTex
      dog.uniforms.uMap2.value = sitTex
      dog.uniforms.uBlend.value = 0
      dog.refUniforms.uMap.value = sitTex
      dog.refUniforms.uMap2.value = sitTex
      dog.refUniforms.uBlend.value = 0
      activeAspect = getTexAspect(sitTex, 583 / 640)
      activeH = dog.h * 1.08
    } else if (walk1Tex && walk2Tex) {
      // Smooth 2-phase real photographic stride cycle locked to floor distance!
      const strideBlend = 0.5 + 0.5 * Math.sin(this.dogStridePhase)
      // Crisp ease so each foot-plant reads clearly while staying fluid
      const crispBlend = strideBlend * strideBlend * (3 - 2 * strideBlend)
      dog.uniforms.uMap.value = walk1Tex
      dog.uniforms.uMap2.value = walk2Tex
      dog.uniforms.uBlend.value = crispBlend
      dog.refUniforms.uMap.value = walk1Tex
      dog.refUniforms.uMap2.value = walk2Tex
      dog.refUniforms.uBlend.value = crispBlend
      trotBob = Math.abs(Math.cos(this.dogStridePhase)) * 0.011 * (walking ? 1 : 0)
    }

    const activeW = activeH * activeAspect
    let spinScale = 1
    if (this.dogState === 'spin') {
      spinScale = Math.cos(((0.42 - this.dogSpinTimer) / 0.42) * Math.PI)
      if (Math.abs(spinScale) < 0.08) spinScale = Math.sign(spinScale || 1) * 0.08
    }
    const faceDir = isSitting ? 1 : this.dogDir * Math.sign(spinScale || 1)
    const widthScale = activeW * Math.abs(spinScale)

    dog.uniforms.uStridePhase.value = this.dogStridePhase
    dog.refUniforms.uStridePhase.value = this.dogStridePhase
    dog.uniforms.uWalkSpeed.value += ((walking ? 1 : 0) - dog.uniforms.uWalkSpeed.value) * Math.min(1, dt * 10)
    dog.refUniforms.uWalkSpeed.value = dog.uniforms.uWalkSpeed.value
    dog.uniforms.uIsSitting.value = isSitting ? 1 : 0
    dog.refUniforms.uIsSitting.value = isSitting ? 1 : 0
    dog.uniforms.uActivity.value = this.dogExcitedTimer > 0 ? 1 : this.dogPaused ? 0.5 : 0

    dog.mainMesh.scale.set(widthScale * faceDir, activeH, 1)
    const loyalY = this.windowGazeMode ? dog.baseY + 0.045 : dog.baseY
    dog.group.position.set(this.dogX + px * 1.35, loyalY + py + this.dogJumpY + trotBob, dog.group.position.z)
    dog.shadow.position.y = activeH * 0.028 - this.dogJumpY - trotBob
    dog.shadow.scale.set(activeW * 0.82 * (1 - this.dogJumpY * 1.1), activeH * 0.22 * (1 - this.dogJumpY), 1)

    // --- Update Multi-Pose Sleeping / Awake / Stretching Cat (Locked Wool Bed!) ---
    const cat = this.props.cat
    const prevTex = this._getCatTex(this.catPrevPose)
    const curTex = this._getCatTex(this.catPose)
    if (prevTex && curTex) {
      cat.uniforms.uMap.value = prevTex
      cat.uniforms.uMap2.value = curTex
      cat.uniforms.uBlend.value = this.catBlend
      cat.refUniforms.uMap.value = prevTex
      cat.refUniforms.uMap2.value = curTex
      cat.refUniforms.uBlend.value = this.catBlend
    }
    const targetCatAct = this.catPose === 'stretch' ? 1 : this.catPose === 'awake' ? 0.45 : 0
    cat.uniforms.uActivity.value += (targetCatAct - cat.uniforms.uActivity.value) * Math.min(1, dt * 5)
    cat.group.position.set(cat.baseX + px, cat.baseY + py + this.catHopY, cat.group.position.z)
    cat.shadow.position.y = cat.h * 0.032 - this.catHopY

    this.renderer.render(this.scene, this.camera)
  }
}
