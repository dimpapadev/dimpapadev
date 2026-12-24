// ============================================================================
// KENDRICK LAMAR — "HUMBLE." (PURE THREE.JS TWO-ACT CINEMATIC MINI-SCENE)
//   Mounted directly inside PixelWorld's Three.js scene strictly behind the
//   matte-black curtains (z = -3.72 .. -2.96), clipped cleanly to the window.
//
//   • ACT 1 (0:00 – 1:18): THE SEA OF BOWED HEADS + SEQUENCED BACKLIGHTING
//       - Deep dark obsidian-charcoal studio backdrop blending seamlessly into
//         the room, driven by a live 5-beam rear theatrical lighting rig
//         sequencing from BEHIND the crowd on every 75/150 BPM kick & snare,
//         illuminating drifting volumetric stage haze & carving crisp backlit
//         rim-light across every curved bald skull!
//       - Center Hero DEAD IN THE MIDDLE: Existing `kendrick-flame.webp` at
//         exact 1:1 human scale with the 44 tightly packed high-angle bowed
//         bald men surrounding him on ALL 4 SIDES (foreground V-pocket in front
//         of his lower hoodie, flanking sides, and receding rows behind him).
//       - 100% NATURAL WEIGHTED MOTION (ZERO rubber vertex-warping or wobbly
//         bobblehead shear!): Every figure pivots rigidly from the lower torso
//         with authentic gravity-weighted 75 BPM hip-hop head-nods, subtle
//         micro-leans, radial domino ripples, and unison "Sit down, be humble"
//         bows — with Kendrick in the center actively joining every sequence!
//
//   • ACT 2 (1:18 – END): THE CATHEDRAL GOD-RAY LIGHT SEQUENCE
//       - Bowed papal-cloak figure of Kendrick (`humble-pope-kendrick.webp`) on
//         the vast shadowed lower-left cathedral floor under a sweeping 35mm
//         diagonal god-ray beam & optical `H U M B L E` serif title!
// ============================================================================

import * as THREE from 'three'
import kendrickBodySrc from './assets/humble-kendrick-body.webp'
import kendrickHeadSrc from './assets/humble-kendrick-head.webp'
import kendrickFlameSrc from './assets/humble-kendrick-flame.webp'
import bust0Src from './assets/humble-bust-0.webp'
import bust1Src from './assets/humble-bust-1.webp'
import bust2Src from './assets/humble-bust-2.webp'
import bust3Src from './assets/humble-bust-3.webp'
import bust4Src from './assets/humble-bust-4.webp'
import bust5Src from './assets/humble-bust-5.webp'
import bust6Src from './assets/humble-bust-6.webp'
import bust7Src from './assets/humble-bust-7.webp'
import bustUp0Src from './assets/humble-bust-up-0.webp'
import bustUp1Src from './assets/humble-bust-up-1.webp'
import bustUp2Src from './assets/humble-bust-up-2.webp'
import moneyGunBaseSrc from './assets/humble-moneygun-base.webp'
import bill0Src from './assets/humble-bill-0.webp'
import bill1Src from './assets/humble-bill-1.webp'
import popeKendrickSrc from './assets/humble-pope-kendrick.webp'

const BPM = 75
const BEAT_SEC = 60 / BPM // 0.80s per 75 BPM half-time 808 hit (150 BPM double-time = 0.40s)
const ACT2_MONEY_START_SEC = 54.0 // Act 1 (Sea of Heads 0:00-0:54) -> Act 2 (Money Gun 0:54-1:46)
const ACT2_MONEY_FADE_DUR = 3.5
const ACT3_CATH_START_SEC = 106.0 // Act 2 (Money Gun) -> Act 3 (Cathedral Finale 1:46-END)
const ACT3_CATH_FADE_DUR = 4.5

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Natural gravity-weighted hip-hop nod envelope (crisp weighted drop on downbeat, smooth relaxed lift!)
function hipHopNodPulse(phase01) {
  const p = ((phase01 % 1.0) + 1.0) % 1.0
  // Fast weighted attack (0..0.18), natural relaxed recovery (0.18..0.82), calm pocket hold (0.82..1.0)
  if (p < 0.18) {
    const a = p / 0.18
    return a * a * (3 - 2 * a)
  }
  const r = clamp((p - 0.18) / 0.64, 0, 1)
  return Math.pow(1.0 - r, 1.85)
}

function createHumbleTitleTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 132px Georgia, "Times New Roman", "Playfair Display", serif'
  const letters = ['H', 'U', 'M', 'B', 'L', 'E']
  const spacing = 128
  const startX = c.width * 0.5 - ((letters.length - 1) * spacing) * 0.5
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, startX + idx * spacing, c.height * 0.52)
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  return tex
}

function createEmberTexture() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, 'rgba(255,248,225,1)')
  g.addColorStop(0.35, 'rgba(255,148,48,0.72)')
  g.addColorStop(1, 'rgba(255,75,15,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(c)
}

// ============================================================================
// RIGID NATURAL BUST GEOMETRY (Anchored cleanly at lower-chest pivot y = 0!)
//   Zero rubber distortion — subtle 3D curvature ONLY for real lighting normals!
// ============================================================================
function createRigidBustGeometry() {
  const geo = new THREE.PlaneGeometry(1.0, 1.0, 10, 10)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const hx = x / 0.28
    const hy = (y - 0.12) / 0.34
    const rHead = Math.hypot(hx, hy)
    const zCurve = rHead < 1.0 ? Math.cos(rHead * Math.PI * 0.5) * 0.08 : 0.0
    pos.setZ(i, zCurve)
  }
  geo.computeVertexNormals()
  // Shift geometry UP so pivot (0,0,0) sits naturally at the base of the shoulders/torso!
  geo.translate(0, 0.42, 0)
  return geo
}

const COMMON_VERT = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const BUST_VERT = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  void main() {
    vUv = uv;
    vNormalDir = normalize(normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

// ============================================================================
// ACT 1 — DARK OBSIDIAN STUDIO BACKDROP + SEQUENCED REAR LIGHTING SHOW!
//   • Deep dark charcoal-obsidian background so the chiaroscuro crowd blends
//     100% seamlessly like Dave Meyers' actual HUMBLE. film set!
//   • 5 Sequenced Volumetric Backlight Beams + Center Rear Halo + Billowing
//     Stage Smoke lit FROM BEHIND reacting live to every 75/150 BPM phrase!
// ============================================================================
function makeDarkBacklitStageMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uOpacity: { value: 0.0 },
      uAspect: { value: 1.8 },
      uSunBeat: { value: 0.0 },
      uLight0: { value: 0.0 }, // Far-left rear beam intensity
      uLight1: { value: 0.0 }, // Mid-left rear beam intensity
      uLight2: { value: 0.0 }, // Center behind-Kendrick pillar intensity
      uLight3: { value: 0.0 }, // Mid-right rear beam intensity
      uLight4: { value: 0.0 }, // Far-right rear beam intensity
      uWarmth: { value: 0.5 }, // Shifts smoothly between stark silver-ivory chiaroscuro & warm molten gold-crimson!
      uBeamTilt: { value: 0.0 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uAspect;
      uniform float uSunBeat;
      uniform float uLight0;
      uniform float uLight1;
      uniform float uLight2;
      uniform float uLight3;
      uniform float uLight4;
      uniform float uWarmth;
      uniform float uBeamTilt;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.04 + vec2(9.1, 5.7); a *= 0.5; }
        return v;
      }

      // Dramatic volumetric rear stage beam fanning downward from behind the upper silhouette line
      float rearBeam(vec2 uv, float asp, float ox, float aimX, float width) {
        vec2 orig = vec2(ox, 1.12);
        vec2 target = vec2(aimX, 0.05);
        vec2 dir = normalize((target - orig) * vec2(asp, 1.0));
        vec2 perpDir = vec2(-dir.y, dir.x);
        vec2 rel = (uv - orig) * vec2(asp, 1.0);
        float along = max(0.0, dot(rel, dir));
        float perp = abs(dot(rel, perpDir));
        float cone = mix(width * 0.42, width * 1.65, clamp(along / 1.25, 0.0, 1.0));
        float core = exp(-pow(perp / max(0.02, cone), 2.0));
        float halo = exp(-pow(perp / max(0.05, cone * 2.3), 2.0)) * 0.35;
        return (core + halo) * smoothstep(0.0, 0.14, along) * exp(-along * 0.45);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;

        // 1. DEEP VELVET OBSIDIAN CROWD BED (Lower 70% stays rich deep black so black crewnecks fuse into ONE continuous sea!)
        float crowdBed = smoothstep(0.76, 0.24, uv.y);
        vec3 bgBase = mix(vec3(0.016, 0.015, 0.018), vec3(0.005, 0.005, 0.007), crowdBed);

        // 2. BILLOWING STAGE SMOKE / HAZE DRIFTING SLOWLY BEHIND THE UPPER CROWD & RAFTERS
        float n1 = fbm(vec2(uv.x * 2.6 + uTime * 0.032, uv.y * 2.2 - uTime * 0.055));
        float n2 = fbm(vec2(uv.x * 4.2 - uTime * 0.028, uv.y * 3.4 - uTime * 0.075 + n1 * 1.25));
        float smoke = 0.40 + 0.72 * smoothstep(0.24, 0.84, n2);
        // Keep the sequenced rear lights strongest behind the upper silhouettes & overhead rafters so lower black crewnecks stay deep & unified!
        float upperStage = smoothstep(0.08, 0.62, uv.y);

        // 3. FIVE SEQUENCED REAR STAGE BEAMS FIRING FROM BEHIND THE CROWD!
        float tilt = uBeamTilt;
        float b0 = rearBeam(uv, uAspect, 0.12, 0.22 + tilt * 0.10, 0.13) * uLight0;
        float b1 = rearBeam(uv, uAspect, 0.31, 0.36 + tilt * 0.08, 0.14) * uLight1;
        float b2 = rearBeam(uv, uAspect, 0.50, 0.50,               0.18) * uLight2;
        float b3 = rearBeam(uv, uAspect, 0.69, 0.64 - tilt * 0.08, 0.14) * uLight3;
        float b4 = rearBeam(uv, uAspect, 0.88, 0.78 - tilt * 0.10, 0.13) * uLight4;

        // Soft glowing rear blinders / light sources along the upper dark rafters
        float blinder =
            exp(-length((uv - vec2(0.12, 0.96)) * vec2(uAspect, 1.0)) * 5.2) * uLight0
          + exp(-length((uv - vec2(0.31, 0.97)) * vec2(uAspect, 1.0)) * 5.2) * uLight1
          + exp(-length((uv - vec2(0.50, 0.98)) * vec2(uAspect, 1.0)) * 4.4) * uLight2
          + exp(-length((uv - vec2(0.69, 0.97)) * vec2(uAspect, 1.0)) * 5.2) * uLight3
          + exp(-length((uv - vec2(0.88, 0.96)) * vec2(uAspect, 1.0)) * 5.2) * uLight4;

        // Backlit molten-gold & stark bone-white stage light palette shifting smoothly with musical acts!
        vec3 coldSilver = vec3(0.76, 0.80, 0.84);
        vec3 warmAmber  = vec3(1.00, 0.58, 0.22);
        vec3 deepRed    = vec3(0.82, 0.18, 0.10);
        vec3 beamCol = mix(coldSilver, warmAmber, uWarmth);
        vec3 centerCol = mix(vec3(0.95, 0.88, 0.78), vec3(1.0, 0.54, 0.18), 0.52 + uWarmth * 0.35);

        vec3 col = bgBase;
        col += beamCol * (b0 + b1 + b3 + b4) * smoke * (0.28 + upperStage * 0.38) * (0.78 + uSunBeat * 0.22);
        col += centerCol * b2 * smoke * (0.36 + upperStage * 0.44) * (0.82 + uSunBeat * 0.26);
        col += mix(beamCol, vec3(1.0, 0.94, 0.86), 0.5) * blinder * 0.45;

        // 4. RADIANT REAR HALO BEHIND KENDRICK'S FLAMING CROWN (pulses on 75 BPM 808 hits!)
        float centerDist = length((uv - vec2(0.50, 0.54)) * vec2(uAspect * 0.76, 1.0));
        float crownHalo = exp(-centerDist * 2.7) * (0.35 + uLight2 * 0.65) * smoothstep(0.18, 0.58, uv.y);
        col += mix(deepRed, warmAmber, exp(-centerDist * 2.8)) * crownHalo * smoke * (0.45 + uSunBeat * 0.36);

        // Subtle 35mm cinema grain + deep perimeter chiaroscuro vignette
        float grain = (hash(floor(uv * vec2(360.0, 230.0)) + floor(uTime * 20.0) * 19.3) - 0.5) * 0.042;
        col += vec3(grain);
        float vig = smoothstep(0.40, 1.12, length((uv - vec2(0.5, 0.48)) * vec2(1.08, 1.04)));
        col *= (1.0 - vig * 0.62);

        // 96% opaque dark obsidian base over lower crowd so ZERO bright gaps appear between shoulders!
        float baseAlpha = mix(0.97, 0.82, exp(-centerDist * 2.2) * smoothstep(0.45, 0.86, uv.y));
        gl_FragColor = vec4(col, clamp(baseAlpha * uOpacity, 0.0, 0.98));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 1 — CHIAROSCURO BACKLIT BOWED BUST SHADER (ZERO WARPING, REAL RIM LIGHT!)
// ============================================================================
function makeBowedBustMaterial(tex, texUp, { baseOpacity = 0.96, depthShadow = 0.08, fireDirX = 0, fireDirY = 0, radialDist = 0.4 }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uMapUp: { value: texUp },
      uLookUp: { value: 0.0 },     // 0.0 = head bowed down -> 1.0 = head lifted staring directly at the user!
      uOpacity: { value: 0.0 },
      uBaseOpacity: { value: baseOpacity },
      uDepthShadow: { value: depthShadow },
      uFireDir: { value: new THREE.Vector2(fireDirX, fireDirY) },
      uRadialDist: { value: radialDist },
      uSunBeat: { value: 0.0 },
      uBacklight: { value: 0.0 },  // Live intensity of the sequenced rear light directly behind THIS bust!
      uWarmth: { value: 0.5 },
      uDimmer: { value: 1.0 },     // Darkens outer crowd gently during "Sit down, be humble" spotlight hold!
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: BUST_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormalDir;

      uniform sampler2D uMap;
      uniform sampler2D uMapUp;
      uniform float uLookUp;
      uniform float uOpacity;
      uniform float uBaseOpacity;
      uniform float uDepthShadow;
      uniform vec2 uFireDir;
      uniform float uRadialDist;
      uniform float uSunBeat;
      uniform float uBacklight;
      uniform float uWarmth;
      uniform float uDimmer;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.045, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.035, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.045, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 texDown = texture2D(uMap, vUv);
        vec4 texUp = texture2D(uMapUp, vUv);
        vec4 tex = mix(texDown, texUp, clamp(uLookUp, 0.0, 1.0));
        if (tex.a < 0.03) discard;

        vec3 N = normalize(vNormalDir);
        vec3 col = tex.rgb;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));

        // 1. Deep dark chiaroscuro HUMBLE. studio lighting (matches humble_ref.png rich blacks & warm skin tones!)
        vec3 darkGraded = mix(col * vec3(0.46, 0.42, 0.41), col * vec3(0.96, 0.86, 0.78), smoothstep(0.14, 0.66, lum));
        // Catch subtle chiaroscuro key-light across eyes & brow whenever this man lifts his head to lock eyes with the user!
        float faceCatch = smoothstep(0.36, 0.78, vUv.y) * smoothstep(0.08, 0.52, lum);
        darkGraded += vec3(0.24, 0.19, 0.15) * faceCatch * uLookUp * (0.75 + uSunBeat * 0.35);
        // Darken lower shoulders & outer temples softly into chiaroscuro shadow so ZERO cardboard outline reads!
        float shoulderShadow = smoothstep(0.10, 0.52, vUv.y);
        float templeWrap = smoothstep(0.52, 0.24, abs(vUv.x - 0.5));
        darkGraded *= (0.48 + 0.52 * shoulderShadow) * (0.68 + 0.32 * templeWrap);
        // Receding rows sink naturally into dark charcoal studio shadow + atmospheric rear haze!
        darkGraded *= (1.0 - uDepthShadow * 0.56) * uDimmer;

        // 2. SEQUENCED BACKLIGHT RIM LIGHT + SOFT ATMOSPHERIC LIGHT-WRAP carving the bald skull & shoulders!
        float rimCurve = pow(clamp(1.0 - N.z, 0.0, 1.0), 1.45) * smoothstep(0.34, 0.92, vUv.y);
        float topCrown = smoothstep(0.56, 0.94, vUv.y) * smoothstep(0.12, 0.60, lum);
        vec3 backCol = mix(vec3(0.84, 0.88, 0.92), vec3(1.0, 0.62, 0.26), uWarmth);
        darkGraded += backCol * (rimCurve * 0.92 + topCrown * 0.30) * uBacklight * (0.55 + uSunBeat * 0.45);
        // Atmospheric haze wrap matching the smoky backlit stage behind each row!
        vec3 stageHaze = mix(vec3(0.05, 0.04, 0.04), backCol * 0.32, uBacklight * 0.65);
        darkGraded = mix(darkGraded, stageHaze, uDepthShadow * 0.46);

        // 3. Warm firelight cast onto the inner side of skulls closest to Kendrick's blazing crown!
        vec3 fireL = normalize(vec3(-uFireDir.x, -uFireDir.y + 0.22, 0.48));
        float fireFacing = max(0.0, dot(N, fireL));
        float prox = exp(-uRadialDist * 1.25);
        darkGraded += vec3(1.0, 0.50, 0.16) * pow(fireFacing, 2.0) * topCrown * prox * (0.28 + uSunBeat * 0.40);

        // Silky perimeter & lower-shoulder alpha dissolve (eliminates hard cardboard cutout silhouette edges!)
        float botFeather = smoothstep(0.06, 0.30, vUv.y);
        float sideFeather = smoothstep(0.03, 0.16, vUv.x) * smoothstep(0.97, 0.84, vUv.x);
        float alpha = tex.a * botFeather * mix(sideFeather, 1.0, smoothstep(0.42, 0.72, vUv.y)) * uOpacity * uBaseOpacity * winMask;
        gl_FragColor = vec4(darkGraded, clamp(alpha, 0.0, 0.97));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 1 — CENTER HERO KENDRICK SHADER (Body, Head & Whipping Flame!)
// ============================================================================
function makeKendrickPartMaterial(tex, isFlame = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0.0 },
      uTime: { value: 0.0 },
      uSunBeat: { value: 0.0 },
      uBacklight: { value: 0.5 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
      uIsFlame: { value: isFlame ? 1.0 : 0.0 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uSunBeat;
      uniform float uBacklight;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;
      uniform float uIsFlame;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.04, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.045, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.04, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec2 uv = vUv;
        if (uIsFlame > 0.5) {
          float h = smoothstep(0.60, 0.98, uv.y);
          float sway = sin(uv.y * 15.0 - uTime * 9.0) * 0.018 + sin(uv.y * 27.0 - uTime * 14.0) * 0.008;
          uv.x += sway * (0.4 + h * 1.15) * (0.85 + uSunBeat * 0.50);
          uv.y -= (0.008 + uSunBeat * 0.020) * h * (0.5 + 0.5 * sin(uTime * 11.5 + uv.x * 12.0));
          uv = clamp(uv, 0.002, 0.998);
        }

        vec4 tex = texture2D(uMap, uv);
        if (tex.a < 0.03) discard;

        vec3 col = tex.rgb;
        if (uIsFlame > 0.5) {
          float boost = 1.14 + uSunBeat * 0.45 + 0.08 * sin(uTime * 15.0);
          col *= vec3(1.10, 0.96, 0.82) * boost;
          gl_FragColor = vec4(col, clamp(tex.a * uOpacity * winMask, 0.0, 1.0));
        } else {
          // Dramatic chiaroscuro contrast matching the dark backlit studio & surrounding crowd!
          float topLit = smoothstep(0.32, 0.88, vUv.y);
          col *= mix(vec3(0.55, 0.52, 0.52), vec3(1.06, 0.98, 0.90), topLit);
          col += vec3(1.0, 0.62, 0.28) * topLit * (0.06 + uSunBeat * 0.14 + uBacklight * 0.12);
          // Match the exact upper-chest/shoulders bust crop of the surrounding crowd (no lower half-body belly!)
          float botSoft = smoothstep(0.29, 0.42, vUv.y);
          gl_FragColor = vec4(col, clamp(tex.a * botSoft * uOpacity * 0.98 * winMask, 0.0, 0.99));
        }
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 2 — OVERHEAD MONEY-GUN CASH CANNON + BEAT-BOUNCING 35MM CHIAROSCURO
//   Curved 3D paper-bill geometry + dynamic overhead spotlight bounce +
//   150 BPM cash-cannon muzzle flash strictly locked to the 75/150 BPM beat!
// ============================================================================
function createCurvedBillGeometry() {
  const geo = new THREE.PlaneGeometry(1.0, 0.44, 6, 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) // -0.5 .. +0.5
    const y = pos.getY(i) // -0.22 .. +0.22
    // Natural wind-flutter S-curve across the banknote length as it flies out of the cannon!
    const z = Math.sin(x * Math.PI * 1.45) * 0.085 + Math.cos(y * Math.PI * 2.2) * 0.025
    pos.setZ(i, z)
  }
  geo.computeVertexNormals()
  return geo
}

function makeMoneyGunBaseMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0.0 },
      uTime: { value: 0.0 },
      uBeatPhase: { value: 0.0 },
      uKick: { value: 0.0 },
      uSnare: { value: 0.0 },
      uMuzzleFlash: { value: 0.0 },
      uLightL: { value: 0.4 },
      uLightC: { value: 0.9 },
      uLightR: { value: 0.4 },
      // 4-Corner Perimeter Crimson-Neon Light Show (TL, TR, BR, BL) synced strictly to 75/150 BPM!
      uCornerTL: { value: 0.0 },
      uCornerTR: { value: 0.0 },
      uCornerBR: { value: 0.0 },
      uCornerBL: { value: 0.0 },
      uSweepAng: { value: 0.0 },
      uNeonWave: { value: 0.0 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uBeatPhase;
      uniform float uKick;
      uniform float uSnare;
      uniform float uMuzzleFlash;
      uniform float uLightL;
      uniform float uLightC;
      uniform float uLightR;
      uniform float uCornerTL;
      uniform float uCornerTR;
      uniform float uCornerBR;
      uniform float uCornerBL;
      uniform float uSweepAng;
      uniform float uNeonWave;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

      // Sleek volumetric corner light shaft projecting inward from the outer perimeter toward the cash bed!
      float cornerBeam(vec2 uv, vec2 orig, vec2 target, float width) {
        vec2 dir = normalize(target - orig);
        vec2 perpDir = vec2(-dir.y, dir.x);
        vec2 rel = uv - orig;
        float along = max(0.0, dot(rel, dir));
        float perp = abs(dot(rel, perpDir));
        float cone = mix(width * 0.45, width * 1.85, clamp(along / 0.85, 0.0, 1.0));
        float core = exp(-pow(perp / max(0.018, cone), 2.0));
        float halo = exp(-pow(perp / max(0.045, cone * 2.3), 2.0)) * 0.38;
        return (core + halo) * smoothstep(0.0, 0.06, along) * exp(-along * 1.15);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.02, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.02, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.02, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 tex = texture2D(uMap, vUv);
        vec3 col = tex.rgb;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));

        // 1. Deep 35mm cinema chiaroscuro grade matching our HUMBLE. world!
        col = mix(col * vec3(0.76, 0.80, 0.84), col * vec3(1.06, 1.00, 0.90), smoothstep(0.16, 0.72, lum));

        // 2. BEAT-BOUNCING OVERHEAD STUDIO LIGHTING POOLS (Strictly locked to 75 BPM kick & snare!)
        float poolL = exp(-length((vUv - vec2(0.27, 0.58)) * vec2(2.6, 2.2)) * 1.85);
        float poolC = exp(-length((vUv - vec2(0.49, 0.52)) * vec2(2.3, 2.0)) * 1.65);
        float poolR = exp(-length((vUv - vec2(0.69, 0.62)) * vec2(2.6, 2.2)) * 1.85);

        float bounceLight = 0.60 + poolC * (0.42 + uLightC * 0.42 + uKick * 0.28)
                          + poolL * (uLightL * 0.44)
                          + poolR * (uLightR * 0.44);
        col *= bounceLight;

        vec3 warmCinema = vec3(1.00, 0.86, 0.64);
        col += warmCinema * smoothstep(0.25, 0.82, lum) * (poolC * uKick * 0.22 + (poolL * uLightL + poolR * uLightR) * uSnare * 0.16);

        // 3. SEQUENCED RED-NEON HIGHLIGHTS ON FLOOR $100 BILLS + 4-CORNER PERIMETER LIGHT SHOW!
        //    Detects pale paper banknotes surrounding Kendrick (keeping his central face/black hoodie clean!)
        vec2 fromCenter = vUv - vec2(0.48, 0.48);
        float rC = length(fromCenter * vec2(1.15, 1.0));
        float angC = atan(fromCenter.y, fromCenter.x);
        float outerBills = smoothstep(0.18, 0.34, rC);
        float isBillPaper = smoothstep(0.32, 0.70, lum) * smoothstep(0.34, 0.08, sat) * outerBills;

        // Expanding radial red-neon wave rippling outward across the floor bills on every 75 BPM beat!
        float ringDist = abs(rC - (0.16 + fract(uBeatPhase * 0.5) * 0.58));
        float billWave = exp(-ringDist * 14.0) * (0.45 + uKick * 0.75 + uSnare * 0.45);
        // Directional perimeter angular sweep catching bill edges in sequence around the room!
        float angDiff = abs(sin((angC - uSweepAng) * 0.5));
        float sweepMask = exp(-angDiff * angDiff * 7.5);
        vec3 redNeon = vec3(1.0, 0.09, 0.16);
        vec3 rubyGlow = vec3(0.86, 0.04, 0.10);
        col += redNeon * isBillPaper * (billWave * 0.58 + sweepMask * uNeonWave * 0.52);

        // 4 Volumetric Perimeter Corner Beams firing inward in beat-locked choreography!
        float bTL = cornerBeam(vUv, vec2(0.00, 1.00), vec2(0.44, 0.52), 0.11) * uCornerTL;
        float bTR = cornerBeam(vUv, vec2(1.00, 1.00), vec2(0.56, 0.52), 0.11) * uCornerTR;
        float bBR = cornerBeam(vUv, vec2(1.00, 0.00), vec2(0.56, 0.46), 0.11) * uCornerBR;
        float bBL = cornerBeam(vUv, vec2(0.00, 0.00), vec2(0.44, 0.46), 0.11) * uCornerBL;
        float cornerGlow =
            exp(-length((vUv - vec2(0.02, 0.98)) * vec2(1.6, 1.2)) * 3.8) * uCornerTL
          + exp(-length((vUv - vec2(0.98, 0.98)) * vec2(1.6, 1.2)) * 3.8) * uCornerTR
          + exp(-length((vUv - vec2(0.98, 0.02)) * vec2(1.6, 1.2)) * 3.8) * uCornerBR
          + exp(-length((vUv - vec2(0.02, 0.02)) * vec2(1.6, 1.2)) * 3.8) * uCornerBL;

        col += mix(rubyGlow, redNeon, 0.65) * (bTL + bTR + bBR + bBL) * (0.34 + isBillPaper * 0.52 + uKick * 0.16);
        col += redNeon * cornerGlow * 0.36;

        // 4. CRISP CASH-CANNON MUZZLE FLASH (warm cinema gold + subtle crimson-neon kick rim!)
        float mDist = length((vUv - vec2(0.495, 0.505)) * vec2(3.6, 2.4));
        float mGlow = exp(-mDist * 3.8) * uMuzzleFlash;
        col += mix(vec3(1.00, 0.88, 0.70), redNeon, 0.24 + uSnare * 0.22) * mGlow * 0.46;

        // Subtle red counter-machine LED blink on the left cash counter (uv ≈ 0.225, 0.61)
        float ledDist = length((vUv - vec2(0.224, 0.605)) * vec2(18.0, 12.0));
        col += vec3(1.0, 0.16, 0.12) * exp(-ledDist * 3.2) * (0.45 + uSnare * 0.90);

        // 5. AUTHENTIC 35MM SILVER-HALIDE GRAIN + DEEP OVERHEAD CHIAROSCURO VIGNETTE!
        float grain = (hash(floor(vUv * vec2(360.0, 220.0)) + floor(uTime * 20.0) * 17.3) - 0.5) * 0.046;
        col += vec3(grain);
        float vig = smoothstep(0.38, 1.08, length((vUv - vec2(0.50, 0.50)) * vec2(1.08, 1.08)));
        col *= (1.0 - vig * (0.58 - uKick * 0.10));

        gl_FragColor = vec4(col, clamp(uOpacity * winMask, 0.0, 0.99));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 2 — FOREGROUND PERIMETER RED-NEON & WARM-AMBER ATMOSPHERIC LIGHT WASH
//   Frames the outer edges of the window softly behind the curtains with
//   beat-synced volumetric crimson-neon edge spill & sweeping light shafts!
// ============================================================================
function makeMoneyPerimeterLightsMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 0.0 },
      uAspect: { value: 1.8 },
      uKick: { value: 0.0 },
      uSnare: { value: 0.0 },
      uCornerTL: { value: 0.0 },
      uCornerTR: { value: 0.0 },
      uCornerBR: { value: 0.0 },
      uCornerBL: { value: 0.0 },
      uSideScanY: { value: 0.5 },
      uSidePower: { value: 0.0 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uOpacity;
      uniform float uAspect;
      uniform float uKick;
      uniform float uSnare;
      uniform float uCornerTL;
      uniform float uCornerTR;
      uniform float uCornerBR;
      uniform float uCornerBL;
      uniform float uSideScanY;
      uniform float uSidePower;

      float rimBeam(vec2 uv, float asp, vec2 orig, vec2 target, float width) {
        vec2 dir = normalize((target - orig) * vec2(asp, 1.0));
        vec2 perpDir = vec2(-dir.y, dir.x);
        vec2 rel = (uv - orig) * vec2(asp, 1.0);
        float along = max(0.0, dot(rel, dir));
        float perp = abs(dot(rel, perpDir));
        float cone = mix(width * 0.35, width * 1.75, clamp(along / 1.1, 0.0, 1.0));
        return exp(-pow(perp / max(0.015, cone), 2.0)) * smoothstep(0.0, 0.08, along) * exp(-along * 1.45);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;

        // 4 Sleek Volumetric Corner Rim Shafts slicing cleanly across the outer dark vignette!
        float sTL = rimBeam(uv, uAspect, vec2(0.00, 1.00), vec2(0.38, 0.52), 0.11) * uCornerTL;
        float sTR = rimBeam(uv, uAspect, vec2(1.00, 1.00), vec2(0.62, 0.52), 0.11) * uCornerTR;
        float sBR = rimBeam(uv, uAspect, vec2(1.00, 0.00), vec2(0.62, 0.48), 0.11) * uCornerBR;
        float sBL = rimBeam(uv, uAspect, vec2(0.00, 0.00), vec2(0.38, 0.48), 0.11) * uCornerBL;

        // Feathered vertical crimson-neon side light tubes breathing along left & right outer edges!
        float leftEdge = exp(-uv.x * 16.0) * exp(-pow((uv.y - uSideScanY) / 0.34, 2.0));
        float rightEdge = exp(-(1.0 - uv.x) * 16.0) * exp(-pow((uv.y - (1.0 - uSideScanY)) / 0.34, 2.0));
        float topEdge = exp(-(1.0 - uv.y) * 18.0) * exp(-pow((uv.x - 0.5) / 0.36, 2.0)) * (0.35 + uKick * 0.65);

        vec3 redNeon = vec3(1.00, 0.08, 0.16);
        vec3 warmRim = vec3(1.00, 0.52, 0.24);

        vec3 col = redNeon * (sTL + sTR + sBR + sBL) * 0.34;
        col += mix(redNeon, warmRim, uSnare * 0.35) * (leftEdge + rightEdge) * uSidePower * 0.52;
        col += mix(redNeon, warmRim, 0.45) * topEdge * 0.28;

        float a = clamp(max(max(col.r, col.g), col.b) * uOpacity, 0.0, 0.72);
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

function makeFlyingBillMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0.0 },
      uKick: { value: 0.0 },
      uLightC: { value: 0.9 },
      uNeonPulse: { value: 0.0 }, // Sequenced per-bill red-neon highlight intensity (0..1) locked to 75/150 BPM!
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uKick;
      uniform float uLightC;
      uniform float uNeonPulse;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.025, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.025, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.025, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.04) discard;

        // Real 3D overhead cinema light catching the tumbling curved paper currency!
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 keyDir = normalize(vec3(0.08, 0.28, 0.95));
        float facing = abs(dot(N, keyDir));
        float spec = pow(facing, 4.0);
        float fresnel = pow(clamp(1.0 - facing, 0.0, 1.0), 1.8);

        // Crisp red-neon banknote border outline + fine engraved ink highlight catching the sequenced neon pulse!
        float edgeX = 1.0 - smoothstep(0.03, 0.11, min(vUv.x, 1.0 - vUv.x));
        float edgeY = 1.0 - smoothstep(0.05, 0.16, min(vUv.y, 1.0 - vUv.y));
        float billRim = clamp(max(edgeX, edgeY), 0.0, 1.0);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        // Subtle neon ink-engraving catch on the $100 numerals & Ben Franklin portrait lines
        float inkDetail = smoothstep(0.18, 0.48, lum) * (1.0 - smoothstep(0.56, 0.84, lum));

        vec3 col = tex.rgb * (0.48 + facing * 0.72) * (0.88 + uLightC * 0.24 + uKick * 0.22);
        col += vec3(1.0, 0.92, 0.76) * spec * (0.14 + uKick * 0.26);

        // Sleek electric crimson-red neon border, Fresnel edge & engraved highlight strictly synced to the beat!
        vec3 redNeon = vec3(1.00, 0.08, 0.16);
        vec3 hotCore = vec3(1.00, 0.42, 0.42);
        col += redNeon * (billRim * 0.88 + fresnel * 0.65 + inkDetail * 0.34) * uNeonPulse;
        col += hotCore * billRim * billRim * uNeonPulse * 0.48;

        gl_FragColor = vec4(col, clamp(tex.a * uOpacity * winMask, 0.0, 0.99));
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 3 — GRAND BEAT-LOCKED BRUTALIST CATHEDRAL & MULTI-SHAFT LIGHT SEQUENCE
//   Incorporates architectural details directly from the provided HUMBLE. photo:
//   vaulted ceiling ribs, recessed brutalist double doors & bronze mullions,
//   6 sequential upper clerestory window slits chasing on beats 1-4, twin
//   volumetric diagonal god-rays, and polished dark-slate floor reflections!
// ============================================================================
function makeCathedralHallMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uOpacity: { value: 0.0 },
      uAspect: { value: 1.8 },
      uSunBeat: { value: 0.0 },
      uBeamTargetU: { value: 0.24 },
      uBeamWidth: { value: 0.13 },
      uBeamPower: { value: 0.0 },
      uCrossPower: { value: 0.0 },    // Secondary cathedral cross-beam firing strictly on snare / Bar 2!
      uArchReveal: { value: 0.0 },    // Beat-driven reveal of brutalist double doors, pilasters & ceiling vaults!
      uClerestoryStep: { value: 0.0 }, // 0..5 active clerestory window slit chasing on beats 1-4!
      uClerestoryAll: { value: 0.0 },  // All 6 clerestory slits flaring together on turnaround drop!
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uAspect;
      uniform float uSunBeat;
      uniform float uBeamTargetU;
      uniform float uBeamWidth;
      uniform float uBeamPower;
      uniform float uCrossPower;
      uniform float uArchReveal;
      uniform float uClerestoryStep;
      uniform float uClerestoryAll;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.04 + vec2(11.7, 6.3); a *= 0.5; }
        return v;
      }

      float diagShaft(vec2 uv, float asp, vec2 startP, vec2 endP, float width, float softBoost) {
        vec2 dir = normalize((endP - startP) * vec2(asp, 1.0));
        vec2 perpDir = vec2(-dir.y, dir.x);
        vec2 rel = (uv - startP) * vec2(asp, 1.0);
        float beamLen = length((endP - startP) * vec2(asp, 1.0));
        float tAlong = clamp(dot(rel, dir) / max(0.001, beamLen), 0.0, 1.32);
        float perp = abs(dot(rel, perpDir));
        float cone = mix(width * 0.62, width * 1.62, tAlong);
        float core = exp(-pow(perp / max(0.014, cone), 2.0));
        float halo = exp(-pow(perp / max(0.032, cone * 2.35), 2.0)) * softBoost;
        float mask = smoothstep(-0.04, 0.08, tAlong) * (1.0 - smoothstep(0.98, 1.28, tAlong));
        return (core + halo) * mask;
      }

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;

        // 1. CAVERN-DARK BRUTALIST CATHEDRAL INTERIOR (exact dark charcoal-slate & teal palette from photo!)
        vec3 ceilDark = vec3(0.010, 0.015, 0.019);
        vec3 wallMid  = vec3(0.034, 0.054, 0.062);
        vec3 floorCol = vec3(0.016, 0.025, 0.030);

        float floorY = 0.215;
        vec3 col = mix(wallMid, ceilDark, smoothstep(floorY, 0.90, uv.y));
        if (uv.y < floorY) {
          float fDepth = clamp((floorY - uv.y) / floorY, 0.0, 1.0);
          col = mix(wallMid * 0.68, floorCol, smoothstep(0.0, 0.85, fDepth));
        }

        // 2. MONUMENTAL CATHEDRAL ARCHITECTURE FROM THE PROVIDED PHOTO:
        //    (a) Recessed brutalist double-doors, tall stone pilasters & bronze transoms on lower-right wall
        float wallBand = smoothstep(floorY, floorY + 0.025, uv.y) * smoothstep(0.56, 0.45, uv.y);
        float rightDoors = smoothstep(0.50, 0.60, uv.x) * smoothstep(0.98, 0.92, uv.x) * wallBand;
        float pilaster = exp(-pow(abs(fract((uv.x - 0.54) * 7.5) - 0.5) / 0.14, 2.0));
        float transom = exp(-abs(uv.y - 0.44) * 75.0) * smoothstep(0.52, 0.58, uv.x);
        float doorRecess = smoothstep(0.30, 0.85, sin((uv.x - 0.54) * 47.0));
        float archLight = 0.35 + uArchReveal * 0.85 + uBeamPower * 0.40;
        col += vec3(0.075, 0.088, 0.084) * rightDoors * (pilaster * 0.95 + (1.0 - doorRecess * 0.55) * 0.35) * archLight;
        col += vec3(0.14, 0.16, 0.15) * transom * archLight;

        //    (b) Monumental vertical concrete nave columns on far-left & mid-left revealed softly on beat
        float leftCol = exp(-pow((uv.x - 0.12) / 0.035, 2.0)) + exp(-pow((uv.x - 0.32) / 0.028, 2.0)) * 0.65;
        col += vec3(0.048, 0.068, 0.074) * leftCol * smoothstep(floorY, floorY + 0.08, uv.y) * (0.25 + uArchReveal * 0.75);

        //    (c) Vaulted high ceiling ribs arcing subtly across upper nave darkness
        float vault = pow(0.5 + 0.5 * sin(uv.x * uAspect * 6.5 - uv.y * 4.0), 4.0) * smoothstep(0.60, 0.94, uv.y);
        col += vec3(0.055, 0.075, 0.082) * vault * (0.20 + uArchReveal * 0.65 + uCrossPower * 0.45);

        // 3. SIX SEQUENTIAL UPPER CLERESTORY CATHEDRAL WINDOW SLITS CHASING STRICTLY ON BEATS 1-4!
        float clFingers = 0.0;
        for (int cs = 0; cs < 6; cs++) {
          float fcs = float(cs);
          float sx = 0.60 + fcs * 0.068;
          // Active beat-chase highlight on this slit (plus all-on flare on Bar 3 turnaround!)
          float distStep = abs(fcs - uClerestoryStep);
          float slitHit = exp(-distStep * distStep * 1.65) + uClerestoryAll * 0.95;
          float slitWin = exp(-pow((uv.x - sx) / 0.011, 2.0))
                        * smoothstep(0.60, 0.66, uv.y) * smoothstep(0.95, 0.88, uv.y);
          col += vec3(0.76, 0.84, 0.84) * slitWin * (0.14 + slitHit * 0.88) * uBeamPower;
          // Slender crisp diagonal god-ray finger slicing down from each lit clerestory window!
          if (slitHit > 0.12) {
            float finger = diagShaft(uv, uAspect, vec2(sx, 0.88), vec2(sx - 0.44, floorY * 0.42), 0.026, 0.22);
            clFingers += finger * slitHit * 0.28;
          }
        }

        // 4. BILLOWING 35MM VOLUMETRIC INCENSE SMOKE CLOUDS DRIFTING THROUGH THE CATHEDRAL AIR
        vec2 smokeUv1 = vec2(uv.x * 2.5 - uTime * 0.038, uv.y * 2.7 - uTime * 0.048);
        float s1 = fbm(smokeUv1);
        float s2 = fbm(smokeUv1 * 1.90 + vec2(s1 * 1.35 + uTime * 0.022, -s1 * 1.15));
        float incense = 0.52 + 0.74 * smoothstep(0.22, 0.82, s2);

        // 5. PRIMARY MONUMENTAL DIAGONAL GOD-RAY TRACKING POPE KENDRICK ON THE 75 BPM BEAT!
        vec2 beamStart = vec2(1.06, 0.88);
        vec2 beamEnd   = vec2(uBeamTargetU - 0.012, floorY * 0.46);
        float mainShaft = diagShaft(uv, uAspect, beamStart, beamEnd, uBeamWidth, 0.40);
        // Subtle fine Tyndall dust-ray striations aligned along the shaft
        vec2 bDir = normalize((beamEnd - beamStart) * vec2(uAspect, 1.0));
        vec2 bPerp = vec2(-bDir.y, bDir.x);
        float rayRibs = 0.86 + 0.14 * sin(dot((uv - beamStart) * vec2(uAspect, 1.0), bPerp) * 34.0 + s1 * 3.5);
        float mainVal = mainShaft * rayRibs * incense * uBeamPower;

        // 6. SECONDARY COUNTER-DIAGONAL CATHEDRAL CROSS-BEAM FIRING STRICTLY ON SNARE & BAR 2!
        vec2 crossStart = vec2(0.08, 0.98);
        vec2 crossEnd   = vec2(clamp(uBeamTargetU + 0.26, 0.30, 0.90), floorY * 0.48);
        float crossShaft = diagShaft(uv, uAspect, crossStart, crossEnd, uBeamWidth * 0.82, 0.32);
        float crossVal = crossShaft * incense * uCrossPower;

        // Authentic 35mm Kodak stock palette: misty sage-silver edges -> luminous ivory-gold core!
        vec3 rayCol = mix(vec3(0.46, 0.59, 0.62), vec3(0.92, 0.92, 0.86), smoothstep(0.18, 0.85, mainShaft));
        vec3 crossCol = vec3(0.58, 0.68, 0.72);
        col += rayCol * mainVal * (0.54 + uSunBeat * 0.22);
        col += crossCol * (crossVal * 0.42 + clFingers * incense * 0.55);

        // 7. POLISHED DARK-SLATE CATHEDRAL FLOOR SPECULAR POOL & DRAMATIC CAST SHADOW!
        if (uv.y < floorY) {
          float fD = length(vec2((uv.x - uBeamTargetU) * uAspect * 0.82, (uv.y - floorY * 0.46) * 3.5));
          float floorPool = exp(-fD * fD * 4.2) * uBeamPower;
          // Secondary sheen pool where the cross-beam strikes the stone floor
          float fD2 = length(vec2((uv.x - clamp(uBeamTargetU + 0.26, 0.30, 0.90)) * uAspect * 0.9, (uv.y - floorY * 0.48) * 3.8));
          float floorPool2 = exp(-fD2 * fD2 * 5.0) * uCrossPower;
          // Long dramatic soft shadow cast leftward from Pope Kendrick's cloak
          float cloakShadow = smoothstep(uBeamTargetU - 0.01, uBeamTargetU - 0.16, uv.x)
                            * exp(-pow((uv.y - floorY * 0.42) / 0.065, 2.0));
          // Subtle polished stone tile micro-glint
          float stoneTex = 0.88 + 0.12 * noise(vec2(uv.x * 48.0, uv.y * 90.0));
          col += vec3(0.62, 0.65, 0.60) * floorPool * stoneTex * (0.40 + uSunBeat * 0.16) * (1.0 - cloakShadow * 0.74);
          col += vec3(0.42, 0.52, 0.56) * floorPool2 * stoneTex * 0.32;
        }

        // 8. 35MM SILVER-HALIDE FILM GRAIN + CATHEDRAL VIGNETTE
        float grain = (hash(floor(uv * vec2(360.0, 240.0)) + floor(uTime * 20.0) * 19.3) - 0.5) * 0.052;
        col += vec3(grain * (0.65 + mainVal * 0.95));
        float vig = smoothstep(0.40, 1.14, length((uv - vec2(0.5, 0.46)) * vec2(1.10, 1.04)));
        col *= (1.0 - vig * 0.56);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makePopeKendrickMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0.0 },
      uLit: { value: 0.08 },
      uRimLit: { value: 0.15 },
      uSunBeat: { value: 0.0 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uLit;
      uniform float uRimLit;
      uniform float uSunBeat;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.025, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.03) discard;

        float dirLight = clamp(vUv.x * 0.65 + vUv.y * 0.55 - 0.15, 0.0, 1.0);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        vec3 darkSilhouette = tex.rgb * vec3(0.14, 0.19, 0.21);
        vec3 litCloak = tex.rgb * vec3(1.14, 1.10, 1.00) * (0.90 + dirLight * 0.42 + uSunBeat * 0.10);
        vec3 col = mix(darkSilhouette, litCloak, clamp(uLit, 0.0, 1.20));

        float rimBand = smoothstep(0.40, 0.94, vUv.x * 0.50 + vUv.y * 0.72) * smoothstep(0.18, 0.76, lum);
        float crownCap = smoothstep(0.76, 0.96, vUv.y) * smoothstep(0.16, 0.65, lum);
        col += vec3(0.96, 0.94, 0.88) * (rimBand * 0.32 + crownCap * 0.36) * uRimLit * (1.0 + uSunBeat * 0.18);

        float hemBlend = smoothstep(0.0, 0.05, vUv.y);
        gl_FragColor = vec4(col, clamp(tex.a * uOpacity * winMask * mix(0.65, 1.0, hemBlend), 0.0, 0.98));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makeTitleMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0.0 },
      uBeamPower: { value: 0.0 },
      uBeamTargetU: { value: 0.24 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uBeamPower;
      uniform float uBeamTargetU;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.02) discard;
        float uScreen = (vWorldPos.x + uWinHalfW) / max(0.001, uWinHalfW * 2.0);
        float beamKiss = 0.68 + 0.42 * exp(-pow((uScreen - (uBeamTargetU + 0.36)) / 0.32, 2.0));
        vec3 col = vec3(0.95, 0.96, 0.95) * beamKiss * (0.75 + uBeamPower * 0.35);
        gl_FragColor = vec4(col, clamp(tex.a * uOpacity * 0.92, 0.0, 0.95));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

export class HumbleScene {
  constructor(parentScene) {
    this.parentScene = parentScene
    this.root = new THREE.Group()
    this.root.visible = false
    this.parentScene.add(this.root)

    this.act1Group = new THREE.Group()
    this.actMoneyGroup = new THREE.Group()
    this.act2Group = new THREE.Group()
    this.root.add(this.act1Group, this.actMoneyGroup, this.act2Group)

    this.winW = 1.84
    this.winH = 1.24
    this.sillY = -0.34
    this.winTopY = 0.90
    this.winHalfW = 0.92

    this.active = false
    this.fade = 0
    this.moneyWeight = 0
    this.act2Weight = 0
    this.seqElapsed = 0
    const urlT = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('humbleTime') : null
    this.urlDebugTime = urlT !== null && urlT !== '' && !Number.isNaN(Number(urlT)) ? Number(urlT) : null
    this.debugTimeOverride = this.urlDebugTime
    this.lastMs = performance.now()
    this.smoothBeat = 0

    this.cathedralMix = 0
    this.beamGlow = 0

    this.crowdRigs = []
    this.allWindowMats = []

    const loader = new THREE.TextureLoader()
    const loadTex = (src) => {
      const t = loader.load(src)
      t.colorSpace = THREE.SRGBColorSpace
      t.minFilter = THREE.LinearMipmapLinearFilter
      t.magFilter = THREE.LinearFilter
      t.anisotropy = 4
      return t
    }

    this.tex = {
      kBody: loadTex(kendrickBodySrc),
      kHead: loadTex(kendrickHeadSrc),
      kFlame: loadTex(kendrickFlameSrc),
      busts: [
        loadTex(bust0Src),
        loadTex(bust1Src),
        loadTex(bust2Src),
        loadTex(bust3Src),
        loadTex(bust4Src),
        loadTex(bust5Src),
        loadTex(bust6Src),
        loadTex(bust7Src),
      ],
      bustsUp: [
        loadTex(bustUp0Src),
        loadTex(bustUp1Src),
        loadTex(bustUp2Src),
      ],
      moneyBase: loadTex(moneyGunBaseSrc),
      bills: [loadTex(bill0Src), loadTex(bill1Src)],
      pope: loadTex(popeKendrickSrc),
      title: createHumbleTitleTexture(),
      ember: createEmberTexture(),
    }

    this._buildAct1CrowdAndKendrick()
    this._buildActMoneyGunSequence()
    this._buildAct2CathedralSequence()
  }

  _buildAct1CrowdAndKendrick() {
    // 0. Deep Dark Studio Backdrop + 5-Beam Sequenced Rear Lighting Show!
    this.act1AtmoMat = makeDarkBacklitStageMaterial()
    this.act1AtmoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.act1AtmoMat)
    this.act1AtmoMesh.position.set(0, 0, -3.60)
    this.act1Group.add(this.act1AtmoMesh)

    // 0b. Subtle Foreground Atmospheric Stage-Haze Veil drifting IN FRONT of the crowd so heads sit INSIDE the smoky space!
    this.act1FrontVeilMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSunBeat: { value: 0 },
        uWarmth: { value: 0.5 },
      },
      vertexShader: COMMON_VERT,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uSunBeat;
        uniform float uWarmth;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
          float v = 0.0; float a = 0.5;
          for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.04 + vec2(7.1, 4.3); a *= 0.5; }
          return v;
        }
        void main() {
          if (uOpacity < 0.004) discard;
          vec2 uv = vUv;
          float n = fbm(vec2(uv.x * 2.8 - uTime * 0.06, uv.y * 2.2 - uTime * 0.04));
          // Soft dark vignette framing lower sill & outer sides + faint backlit smoke wisps drifting across the crowd!
          float sideEdge = smoothstep(0.24, 0.52, abs(uv.x - 0.5));
          float lowEdge = smoothstep(0.26, 0.0, uv.y);
          float wisp = smoothstep(0.42, 0.85, n) * (0.25 + sideEdge * 0.55 + lowEdge * 0.55);
          vec3 hazeCol = mix(vec3(0.18, 0.19, 0.22), vec3(0.48, 0.26, 0.14), uWarmth);
          vec3 col = mix(vec3(0.012, 0.010, 0.012), hazeCol, smoothstep(0.35, 0.85, n) * (0.55 + uSunBeat * 0.25));
          float alpha = clamp(sideEdge * 0.36 + lowEdge * 0.42 + wisp * 0.16, 0.0, 0.54) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    })
    this.act1FrontVeilMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.act1FrontVeilMat)
    this.act1FrontVeilMesh.position.set(0, 0, -2.93)
    this.act1Group.add(this.act1FrontVeilMesh)

    // 1. CENTER HERO KENDRICK DEAD IN THE MIDDLE (pivoting naturally from lower torso!)
    this.kendrickGroup = new THREE.Group()
    this.act1Group.add(this.kendrickGroup)

    this.kBodyMat = makeKendrickPartMaterial(this.tex.kBody, false)
    this.kHeadMat = makeKendrickPartMaterial(this.tex.kHead, false)
    this.kFlameMat = makeKendrickPartMaterial(this.tex.kFlame, true)
    this.allWindowMats.push(this.kBodyMat, this.kHeadMat, this.kFlameMat)

    const kBodyGeo = new THREE.PlaneGeometry(1, 1)
    kBodyGeo.translate(0, 0.35, 0)
    this.kBodyMesh = new THREE.Mesh(kBodyGeo, this.kBodyMat)
    this.kendrickGroup.add(this.kBodyMesh)

    const pivotY = 0.43
    this.kHeadPivot = new THREE.Group()
    this.kHeadPivot.position.set(0, pivotY, 0.012)
    this.kendrickGroup.add(this.kHeadPivot)

    const kHeadGeo = new THREE.PlaneGeometry(1, 1)
    kHeadGeo.translate(0, 0.35 - pivotY, 0)
    this.kHeadMesh = new THREE.Mesh(kHeadGeo, this.kHeadMat)
    this.kHeadPivot.add(this.kHeadMesh)

    const kFlameGeo = new THREE.PlaneGeometry(1, 1)
    kFlameGeo.translate(0, 0.35 - pivotY, 0)
    this.kFlameMesh = new THREE.Mesh(kFlameGeo, this.kFlameMat)
    this.kFlameMesh.position.z = 0.008
    this.kHeadPivot.add(this.kFlameMesh)

    // 2. 44 SURROUNDING BOWED BALD MEN PACKED SHOULDER-TO-SHOULDER AROUND KENDRICK!
    //    Rigid natural busts pivoting from lower shoulders (ZERO jelly warping!)
    const sharedBustGeo = createRigidBustGeometry()

    const rowSpecs = [
      // Row -1: CLOSEST BOTTOM EDGE — grounds the sea of heads flush into the dark windowsill!
      { row: 0, z: -2.97, yNorm: -0.02, scale: 1.15, opacity: 0.99, shadow: 0.01, delay: 0.15, xs: [-0.90, -0.58, -0.27, 0.0, 0.27, 0.58, 0.90] },
      // Row 0: FOREGROUND V-POCKET — tucked directly beneath Kendrick's collarbone (exact HUMBLE. composition!)
      { row: 1, z: -3.04, yNorm: 0.12, scale: 1.09, opacity: 0.98, shadow: 0.04, delay: 0.35, xs: [-0.82, -0.49, -0.17, 0.17, 0.49, 0.82] },
      // Row 1: LOWER-MID — flanking tightly around Kendrick's hoodie shoulders
      { row: 2, z: -3.11, yNorm: 0.25, scale: 1.03, opacity: 0.96, shadow: 0.10, delay: 0.55, xs: [-0.92, -0.63, -0.34, 0.34, 0.63, 0.92] },
      // Row 2: CENTER ROW — Kendrick's exact plane (x = 0), packed shoulder-to-shoulder on both sides!
      { row: 3, z: -3.18, yNorm: 0.37, scale: 0.96, opacity: 0.94, shadow: 0.18, delay: 0.80, xs: [-0.88, -0.57, -0.26, 0.26, 0.57, 0.88] },
      // Row 3: DIRECTLY BEHIND KENDRICK'S SHOULDERS & NECK
      { row: 4, z: -3.28, yNorm: 0.49, scale: 0.89, opacity: 0.88, shadow: 0.30, delay: 1.05, xs: [-0.92, -0.67, -0.42, -0.16, 0.16, 0.42, 0.67, 0.92] },
      // Row 4: UPPER-MID CROWD silhouettes catching the sequenced rear beams!
      { row: 5, z: -3.38, yNorm: 0.61, scale: 0.80, opacity: 0.76, shadow: 0.46, delay: 1.35, xs: [-0.94, -0.71, -0.48, -0.24, 0.0, 0.24, 0.48, 0.71, 0.94] },
      // Row 5: DISTANT BACK ROW backlit by the 5 rear stage spotlights!
      { row: 6, z: -3.48, yNorm: 0.73, scale: 0.71, opacity: 0.56, shadow: 0.64, delay: 1.65, xs: [-0.88, -0.66, -0.44, -0.22, 0.0, 0.22, 0.44, 0.66, 0.88] },
    ]

    let idx = 0
    for (const rs of rowSpecs) {
      for (const uX of rs.xs) {
        const variant = (idx * 3 + rs.row * 5) % this.tex.busts.length
        const jitterX = Math.sin(idx * 2.71 + rs.row) * 0.020
        const jitterY = Math.cos(idx * 3.17 - rs.row) * 0.012
        const uxFinal = uX + jitterX
        const yNormFinal = rs.yNorm + jitterY

        const dxCenter = uxFinal
        const dyCenter = (yNormFinal - 0.36) * 1.15
        const radialDist = Math.hypot(dxCenter, dyCenter)
        const dirLen = Math.max(0.001, radialDist)

        const upVariant = (idx + rs.row) % this.tex.bustsUp.length
        const mat = makeBowedBustMaterial(this.tex.busts[variant], this.tex.bustsUp[upVariant], {
          baseOpacity: rs.opacity,
          depthShadow: rs.shadow,
          fireDirX: dxCenter / dirLen,
          fireDirY: dyCenter / dirLen,
          radialDist,
        })
        this.allWindowMats.push(mat)

        const mesh = new THREE.Mesh(sharedBustGeo, mat)
        this.act1Group.add(mesh)

        const flipX = (idx % 3 === 1) ? -1 : 1
        this.crowdRigs.push({
          idx,
          mesh,
          mat,
          lookUp: 0,
          row: rs.row,
          z: rs.z + (idx % 3) * 0.005,
          uX: uxFinal,
          yNorm: yNormFinal,
          scale: rs.scale * (0.95 + (idx % 5) * 0.025),
          delay: rs.delay + radialDist * 0.35,
          radialDist,
          microLag: (Math.sin(idx * 4.31) * 0.5 + 0.5) * 0.032,
          leanSign: (idx % 2 === 0) ? 1 : -1,
          flipX,
        })
        idx++
      }
    }

    this._buildAct1Embers()
  }

  _buildAct1Embers() {
    const count = 44
    const pos = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    this.emberData = []
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.6
      pos[i * 3 + 1] = -0.30 + Math.random() * 1.15
      pos[i * 3 + 2] = -3.45 + Math.random() * 0.48
      sizes[i] = 4.0 + Math.random() * 7.5
      this.emberData.push({
        x0: (Math.random() - 0.5) * 1.4,
        phase: Math.random(),
        speed: 0.07 + Math.random() * 0.09,
        wob: Math.random() * Math.PI * 2,
        spread: 0.25 + Math.random() * 0.72,
        z: -3.45 + Math.random() * 0.48,
      })
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    this.emberMat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: this.tex.ember },
        uOpacity: { value: 0 },
        pixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute float aSize;
        uniform float pixelRatio;
        void main() {
          gl_PointSize = aSize * pixelRatio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform float uOpacity;
        void main() {
          vec4 t = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(t.rgb, t.a * uOpacity * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.emberPoints = new THREE.Points(geo, this.emberMat)
    this.act1Group.add(this.emberPoints)
  }

  // ===========================================================================
  // BUILD ACT 2: OVERHEAD MONEY-GUN CASH CANNON (44 TRUE 3D TUMBLING $100 BILLS!)
  // ===========================================================================
  _buildActMoneyGunSequence() {
    const mgAspect = 1024 / 540
    this.moneyBaseMat = makeMoneyGunBaseMaterial(this.tex.moneyBase)
    this.allWindowMats.push(this.moneyBaseMat)
    this.moneyBaseMesh = new THREE.Mesh(new THREE.PlaneGeometry(mgAspect, 1), this.moneyBaseMat)
    this.moneyBaseMesh.position.set(0, 0, -3.62)
    this.actMoneyGroup.add(this.moneyBaseMesh)

    // Atmospheric Perimeter Red-Neon Light Show framing the outer window behind the curtains!
    this.moneyPerimeterMat = makeMoneyPerimeterLightsMaterial()
    this.moneyPerimeterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.moneyPerimeterMat)
    this.moneyPerimeterMesh.position.set(0, 0, -2.94)
    this.actMoneyGroup.add(this.moneyPerimeterMesh)

    // 44 True 3D Curved Banknote Meshes launching continuously out of Kendrick's cash-cannon muzzle!
    const sharedBillGeo = createCurvedBillGeometry()
    this.billMats = [
      makeFlyingBillMaterial(this.tex.bills[0]),
      makeFlyingBillMaterial(this.tex.bills[1]),
    ]
    this.allWindowMats.push(this.billMats[0], this.billMats[1])

    this.moneyBills = []
    const billCount = 44
    for (let i = 0; i < billCount; i++) {
      // Dedicated per-bill material clone so each bill fades cleanly on spawn & lens-pass without batch artifacts!
      const mat = makeFlyingBillMaterial(this.tex.bills[i % 2])
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(sharedBillGeo, mat)
      this.actMoneyGroup.add(mesh)

      // Deterministic pseudo-random fan angles & flutter dynamics shooting downward/outward toward camera!
      const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453
      const r1 = h1 - Math.floor(h1)
      const h2 = Math.sin(i * 78.233 + 4.56) * 23421.631
      const r2 = h2 - Math.floor(h2)
      const h3 = Math.sin(i * 39.425 + 7.89) * 19381.412
      const r3 = h3 - Math.floor(h3)

      // Primary fan aims slightly downward-left/center/right over Kendrick's black sweatshirt (just like the photo!)
      // with ~30% wide high-arc bills fanning across the whole overhead frame!
      const isWide = (i % 3 === 0)
      const spreadAng = isWide
        ? (-Math.PI * 0.5 + (r1 - 0.5) * 2.55)
        : (-Math.PI * 0.53 + (r1 - 0.5) * 1.28)
      const speed = isWide ? (0.72 + r2 * 0.52) : (0.58 + r2 * 0.44)

      this.moneyBills.push({
        mesh,
        mat,
        slotOffset: i / billCount,
        dirX: Math.cos(spreadAng),
        dirY: Math.sin(spreadAng),
        speed,
        spinX: (r1 > 0.5 ? 1 : -1) * (3.2 + r2 * 4.5),
        spinY: (r2 > 0.5 ? 1 : -1) * (2.6 + r3 * 4.0),
        spinZ: (r3 > 0.5 ? 1 : -1) * (2.2 + r1 * 3.8),
        flutterFreq: 5.5 + r2 * 4.5,
        flutterPhase: r3 * Math.PI * 2,
        scaleVar: 0.86 + r1 * 0.34,
        initRotZ: (r2 - 0.5) * 1.1,
      })
    }
  }

  _buildAct2CathedralSequence() {
    this.hallMat = makeCathedralHallMaterial()
    this.hallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.hallMat)
    this.hallMesh.position.set(0, 0, -3.66)
    this.act2Group.add(this.hallMesh)

    this.popeMat = makePopeKendrickMaterial(this.tex.pope)
    this.allWindowMats.push(this.popeMat)
    const popeGeo = new THREE.PlaneGeometry(320 / 441, 1)
    this.popeMesh = new THREE.Mesh(popeGeo, this.popeMat)
    this.popeMesh.position.set(0, 0, -3.18)
    this.act2Group.add(this.popeMesh)

    // Polished cathedral dark-slate floor reflection gliding live beneath Pope Kendrick's golden hem!
    this.popeRefMat = makePopeKendrickMaterial(this.tex.pope)
    this.allWindowMats.push(this.popeRefMat)
    this.popeRefMesh = new THREE.Mesh(popeGeo, this.popeRefMat)
    this.popeRefMesh.position.set(0, 0, -3.22)
    this.act2Group.add(this.popeRefMesh)

    this.titleMat = makeTitleMaterial(this.tex.title)
    this.allWindowMats.push(this.titleMat)
    this.titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), this.titleMat)
    this.titleMesh.position.set(0, 0, -3.10)
    this.act2Group.add(this.titleMesh)

    // Floating sunlit incense dust motes shimmering inside the sweeping cathedral god-ray!
    const dustCount = 56
    const dPos = new Float32Array(dustCount * 3)
    const dSize = new Float32Array(dustCount)
    this.act2DustData = []
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 1.8
      dPos[i * 3 + 1] = -0.32 + Math.random() * 1.20
      dPos[i * 3 + 2] = -3.14 + (i % 3) * 0.015
      dSize[i] = 2.8 + Math.random() * 5.2
      this.act2DustData.push({
        x0: (Math.random() - 0.5) * 1.85,
        y0: Math.random(),
        vx: -0.018 - Math.random() * 0.022,
        vy: -0.022 - Math.random() * 0.026,
        wob: Math.random() * Math.PI * 2,
        z: -3.14 + (i % 3) * 0.015,
      })
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1))
    this.act2DustMat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: this.tex.ember },
        uOpacity: { value: 0 },
        uBeamX: { value: -0.3 },
        uWinHalfW: { value: 0.92 },
        pixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute float aSize;
        uniform float pixelRatio;
        varying vec3 vWp;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWp = wp.xyz;
          gl_PointSize = aSize * pixelRatio;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform float uOpacity;
        uniform float uBeamX;
        uniform float uWinHalfW;
        varying vec3 vWp;
        void main() {
          vec4 t = texture2D(map, gl_PointCoord);
          // Dust motes catch bright silver-ivory gleam inside the diagonal beam and dim softly in shadow!
          float beamCenterAtY = mix(uBeamX, uWinHalfW * 0.95, clamp((vWp.y + 0.34) / 1.24, 0.0, 1.0));
          float inBeam = 0.22 + 0.88 * exp(-pow((vWp.x - beamCenterAtY) / 0.34, 2.0));
          gl_FragColor = vec4(vec3(0.86, 0.90, 0.88), t.a * inBeam * uOpacity * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.allWindowMats.push(this.act2DustMat)
    this.act2DustPoints = new THREE.Points(dustGeo, this.act2DustMat)
    this.act2Group.add(this.act2DustPoints)
  }

  layout(winW, winH, sillY, winTopY, winHalfW) {
    this.winW = winW
    this.winH = winH
    this.sillY = sillY
    this.winTopY = winTopY
    this.winHalfW = winHalfW

    const winCenterY = (sillY + winTopY) * 0.5
    const aspect = winW / Math.max(0.01, winH)
    const isPortrait = aspect < 0.92

    for (const m of this.allWindowMats) {
      if (m.uniforms.uWinHalfW) m.uniforms.uWinHalfW.value = winHalfW
      if (m.uniforms.uSillY) m.uniforms.uSillY.value = sillY
      if (m.uniforms.uWinTopY) m.uniforms.uWinTopY.value = winTopY
    }

    this.act1AtmoMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.act1AtmoMesh.position.set(0, winCenterY, -3.60)
    this.act1AtmoMat.uniforms.uAspect.value = aspect

    this.act1FrontVeilMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.act1FrontVeilMesh.position.set(0, winCenterY, -2.93)

    // Exact 1:1 human head proportion between Kendrick & the surrounding bowed men!
    // Fuller shoulder packing on Desktop so black crewnecks overlap tightly just like HUMBLE.!
    const bustUnit = isPortrait
      ? Math.min(winW * 0.34, winH * 0.215)
      : Math.min(winW * 0.194, winH * 0.264)
    this.bustUnit = bustUnit

    const kAspect = 255 / 580
    const kH = bustUnit * 2.86
    const kW = kH * kAspect
    this.kBaseW = kW
    this.kBaseH = kH
    // Pivot sits at lower chest so Kendrick's face sits DEAD CENTER of the window!
    this.kendrickBaseY = sillY + winH * (isPortrait ? 0.22 : 0.23)
    this.kendrickGroup.scale.set(kW, kH, 1)
    this.kendrickGroup.position.set(0, this.kendrickBaseY, -3.17)

    const spreadX = isPortrait ? winHalfW * 1.18 : winHalfW * 0.96
    for (const r of this.crowdRigs) {
      const s = bustUnit * r.scale
      r.baseScale = s
      r.baseX = r.uX * spreadX
      // Geometry pivot is at bottom of bust (y = 0 -> spans 0..0.92s)
      r.baseY = sillY + r.yNorm * winH * (isPortrait ? 0.78 : 0.88)
      r.mesh.position.set(r.baseX, r.baseY, r.z)
      r.mesh.scale.set(s * r.flipX, s, s)
    }

    // Layout Act 2 Money Gun Overhead Plate (cover full window cleanly on both Desktop & Mobile!)
    const mgAspect = 1024 / 540
    const mgH = isPortrait ? Math.max(winH * 1.04, (winW * 1.48) / mgAspect) : Math.max(winH * 1.04, (winW * 1.03) / mgAspect)
    this.moneyBaseH = mgH
    this.moneyBaseW = mgH * mgAspect
    this.moneyCenterY = winCenterY
    this.moneyBaseMesh.scale.set(mgH, mgH, 1)
    this.moneyBaseMesh.position.set(0, winCenterY, -3.62)
    this.moneyPerimeterMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.moneyPerimeterMesh.position.set(0, winCenterY, -2.94)
    this.moneyPerimeterMat.uniforms.uAspect.value = aspect
    // Exact world-space position of the black cash-cannon muzzle slot (u = 0.495, v = 0.505 in plate coords!)
    this.muzzleX = (0.495 - 0.5) * this.moneyBaseW
    this.muzzleY = winCenterY + (0.505 - 0.5) * this.moneyBaseH

    // Layout Act 3 Cathedral Hall, Bowed Pope Kendrick, & Title
    this.hallMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.hallMesh.position.set(0, winCenterY, -3.66)
    this.hallMat.uniforms.uAspect.value = aspect

    const popeH = isPortrait ? Math.min(winH * 0.34, winW * 0.56) : winH * 0.43
    this.popeH = popeH
    this.popeBaseX = -winHalfW * (isPortrait ? 0.42 : 0.50)
    this.popeBaseY = sillY + popeH * 0.56
    this.popeMesh.scale.set(popeH, popeH, 1)
    this.popeMesh.position.set(this.popeBaseX, this.popeBaseY, -3.18)
    this.popeRefMesh.scale.set(popeH, -popeH * 0.34, 1)
    this.popeRefMesh.position.set(this.popeBaseX, this.popeBaseY - popeH * 0.65, -3.22)

    const titleH = isPortrait ? winW * 0.165 : Math.min(winH * 0.145, winW * 0.095)
    this.titleMesh.scale.set(titleH, titleH, 1)
    this.titleMesh.position.set(0, sillY + winH * (isPortrait ? 0.55 : 0.53), -3.10)
  }

  reset() {
    this.seqElapsed = 0
    this.debugTimeOverride = this.urlDebugTime
    this.moneyWeight = 0
    this.act2Weight = 0
    this.cathedralMix = 0
    this.beamGlow = 0
  }

  setDebugTime(sec) {
    this.debugTimeOverride = sec === null || sec === undefined ? null : Number(sec)
  }

  hideImmediate() {
    this.fade = 0
    this.active = false
    this.moneyWeight = 0
    this.act2Weight = 0
    this.cathedralMix = 0
    this.beamGlow = 0
    this.root.visible = false
  }

  update({ isActive = false, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 2.1)
      this.seqElapsed += dt
    } else {
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.debugTimeOverride = null
        this.moneyWeight = 0
        this.act2Weight = 0
        this.cathedralMix = 0
        this.beamGlow = 0
      }
    }

    this.active = this.fade > 0.004
    this.root.visible = this.active
    if (!this.active) return

    // Lock strictly to real YouTube audio time when playing (zero local timer drift while YouTube buffers!)
    const tStory = this.debugTimeOverride !== null
      ? Math.max(0, this.debugTimeOverride + this.seqElapsed)
      : (songSec > 0.05 ? songSec : this.seqElapsed)
    const t = this.seqElapsed

    const totalBeats = tStory / BEAT_SEC
    const beatFrac = totalBeats % 1.0
    const phaseIdx = Math.floor(totalBeats / 8) % 4 // 4 distinct 2-bar (6.4s) choreography + light-show acts!
    const phaseFrac = (totalBeats % 8) / 8

    const kick75 = Math.exp(-beatFrac * 4.4)
    const snare75 = Math.exp(-(((totalBeats + 0.5) % 1.0)) * 5.2)
    const targetBeat = clamp(kick75 * 0.62 + Math.min(1, beatEnergy) * 0.45, 0, 1)
    this.smoothBeat += (targetBeat - this.smoothBeat) * Math.min(1, dt * 8.5)
    const sb = this.smoothBeat

    // 3-ACT TIMELINE: Act 1 (Sea of Heads 0:00-0:54) -> Act 2 (Money Gun 0:54-1:46) -> Act 3 (Cathedral Finale 1:46-END)
    const enterMoney = smoothstep(ACT2_MONEY_START_SEC, ACT2_MONEY_START_SEC + ACT2_MONEY_FADE_DUR, tStory)
    const enterCath = smoothstep(ACT3_CATH_START_SEC, ACT3_CATH_START_SEC + ACT3_CATH_FADE_DUR, tStory)
    const targetMoney = enterMoney * (1.0 - enterCath)
    const targetCath = enterCath

    this.moneyWeight += (targetMoney - this.moneyWeight) * Math.min(1, dt * 4.5)
    this.act2Weight += (targetCath - this.act2Weight) * Math.min(1, dt * 4.2)
    const aMoney = this.moneyWeight
    const a2 = this.act2Weight
    const a1 = clamp(1.0 - aMoney - a2, 0, 1)

    this.cathedralMix = clamp(aMoney + a2, 0, 1) * this.fade

    // =========================================================================
    // ACT 1 UPDATE — NATURAL WEIGHTED HIP-HOP NOD + 5-BEAM REAR LIGHT SHOW!
    // =========================================================================
    this.act1Group.visible = a1 > 0.005
    if (this.act1Group.visible) {
      const act1Alpha = this.fade * a1
      const bowOut = smoothstep(ACT2_MONEY_START_SEC - 3.0, ACT2_MONEY_START_SEC + 1.2, tStory)
      const uScale = this.bustUnit || 0.28

      // --- A. SEQUENCED 5-BEAM REAR STAGE LIGHT SHOW (Reacting live to the 75 BPM song!) ---
      const lights = [0.14, 0.16, 0.45, 0.16, 0.14]
      let warmth = 0.55
      let beamTilt = Math.sin(t * 0.45) * 0.4
      let crowdDimmer = 1.0

      if (phaseIdx === 0) {
        // ACT I: Symmetrical Expanding Rear Halo — center blazes on kick, twin side beams fan out on snare!
        lights[2] = 0.65 + kick75 * 0.65
        lights[1] = 0.22 + snare75 * 0.68
        lights[3] = 0.22 + snare75 * 0.68
        lights[0] = 0.12 + kick75 * 0.42
        lights[4] = 0.12 + kick75 * 0.42
        warmth = 0.68
      } else if (phaseIdx === 1) {
        // ACT II: Theatrical Left-to-Right Rear Chase sweeping cleanly across all 5 beams on every beat!
        const chasePos = ((totalBeats * 1.0) % 5.0)
        for (let b = 0; b < 5; b++) {
          const d = Math.min(Math.abs(b - chasePos), 5.0 - Math.abs(b - chasePos))
          lights[b] = 0.14 + Math.exp(-d * d * 1.4) * (0.72 + kick75 * 0.42)
        }
        lights[2] = Math.max(lights[2], 0.45 + sb * 0.35)
        warmth = 0.35 // Crisp chiaroscuro bone-silver sweeping chase!
        beamTilt = Math.sin(totalBeats * Math.PI * 0.5) * 0.85
      } else if (phaseIdx === 2) {
        // ACT III: Alternating Crisp Blinders (Left-outer + Right-inner vs Right-outer + Left-inner on 75 BPM!)
        const alt = Math.floor(totalBeats) % 2 === 0
        lights[0] = alt ? (0.30 + kick75 * 0.85) : 0.12
        lights[3] = alt ? (0.28 + kick75 * 0.78) : 0.14
        lights[1] = !alt ? (0.28 + kick75 * 0.78) : 0.14
        lights[4] = !alt ? (0.30 + kick75 * 0.85) : 0.12
        lights[2] = 0.55 + snare75 * 0.60
        warmth = 0.82 // Hot golden-amber firelight blinders!
      } else {
        // ACT IV: "Sit Down, Be Humble" Blackout Hold -> Searing Center Pillar -> Full Panoramic Flare on Drop!
        const hold = smoothstep(0.06, 0.28, phaseFrac) * (1.0 - smoothstep(0.76, 0.90, phaseFrac))
        const dropFlare = smoothstep(0.84, 0.98, phaseFrac)
        lights[0] = (0.10 * (1.0 - hold)) + dropFlare * 1.05
        lights[1] = (0.14 * (1.0 - hold)) + dropFlare * 1.10
        lights[2] = 0.65 + hold * 0.75 + dropFlare * 0.65
        lights[3] = (0.14 * (1.0 - hold)) + dropFlare * 1.10
        lights[4] = (0.10 * (1.0 - hold)) + dropFlare * 1.05
        warmth = 0.25 + dropFlare * 0.65
        crowdDimmer = 1.0 - hold * 0.42
      }

      this.act1AtmoMat.uniforms.uTime.value = t
      this.act1AtmoMat.uniforms.uOpacity.value = act1Alpha
      this.act1AtmoMat.uniforms.uSunBeat.value = sb
      this.act1AtmoMat.uniforms.uLight0.value = lights[0]
      this.act1AtmoMat.uniforms.uLight1.value = lights[1]
      this.act1AtmoMat.uniforms.uLight2.value = lights[2]
      this.act1AtmoMat.uniforms.uLight3.value = lights[3]
      this.act1AtmoMat.uniforms.uLight4.value = lights[4]
      this.act1AtmoMat.uniforms.uWarmth.value = warmth
      this.act1AtmoMat.uniforms.uBeamTilt.value = beamTilt

      this.act1FrontVeilMat.uniforms.uTime.value = t
      this.act1FrontVeilMat.uniforms.uOpacity.value = act1Alpha
      this.act1FrontVeilMat.uniforms.uSunBeat.value = sb
      this.act1FrontVeilMat.uniforms.uWarmth.value = warmth

      // Helper to sample the live rear-light intensity directly behind any horizontal uX (-1..+1)!
      const sampleBacklight = (uX) => {
        const slot = clamp((uX + 1.0) * 2.0, 0, 4) // maps -1..+1 -> 0..4
        const i0 = Math.floor(slot)
        const i1 = Math.min(4, i0 + 1)
        const f = slot - i0
        return lights[i0] * (1 - f) + lights[i1] * f
      }

      // --- B. CENTER HERO KENDRICK — NATURAL WEIGHTED HIP-HOP NOD JOINING THE CROWD! ---
      const kEnter = smoothstep(0.0, 1.2, tStory)
      const kNod = hipHopNodPulse(totalBeats)
      const kSubNod = hipHopNodPulse(totalBeats * 2.0) * 0.28
      const bowHold = phaseIdx === 3
        ? smoothstep(0.06, 0.28, phaseFrac) * (1.0 - smoothstep(0.76, 0.90, phaseFrac))
        : 0.0
      const kDropAmt = clamp(kNod * 0.82 + kSubNod, 0, 1) * (1.0 - bowHold * 0.45)

      // Subtle, commanding weighted vertical drop + tiny 1.5° natural hip-hop pocket lean!
      const kLean = Math.sin(totalBeats * Math.PI * 0.5) * 0.026 * (1.0 - bowHold * 0.7)
      const kY = this.kendrickBaseY - kDropAmt * uScale * 0.085 - (1.0 - kEnter) * 0.05 - bowOut * 0.08
      const kForwardBreath = 1.0 + kDropAmt * 0.018

      this.kendrickGroup.position.set(0, kY, -3.17)
      this.kendrickGroup.scale.set((this.kBaseW || 0.35) * kForwardBreath, (this.kBaseH || 0.75) * kForwardBreath, 1)
      this.kendrickGroup.rotation.z = kLean
      // Crisp, subtle head nod on neck pivot (strictly restrained so zero distortion!)
      this.kHeadPivot.rotation.z = kLean * 0.55
      this.kHeadPivot.position.y = 0.43 - kDropAmt * 0.016

      this.kBodyMat.uniforms.uOpacity.value = act1Alpha * kEnter
      this.kBodyMat.uniforms.uTime.value = t
      this.kBodyMat.uniforms.uSunBeat.value = sb
      this.kBodyMat.uniforms.uBacklight.value = lights[2]

      this.kHeadMat.uniforms.uOpacity.value = act1Alpha * kEnter
      this.kHeadMat.uniforms.uTime.value = t
      this.kHeadMat.uniforms.uSunBeat.value = sb
      this.kHeadMat.uniforms.uBacklight.value = lights[2]

      const flameFade = act1Alpha * kEnter * (1.0 - smoothstep(ACT2_MONEY_START_SEC - 2.0, ACT2_MONEY_START_SEC + 2.0, tStory))
      this.kFlameMat.uniforms.uOpacity.value = flameFade
      this.kFlameMat.uniforms.uTime.value = t
      this.kFlameMat.uniforms.uSunBeat.value = sb
      this.kFlameMat.uniforms.uBacklight.value = lights[2]

      // --- C. SURROUNDING BOWED BALD MEN — NATURAL RIGID-BODY NOD + STAGGERED LOOK-AT-USER SEQUENCING! ---
      // Every 2 beats (1.60s), a DIFFERENT subset of men lifts their heads to lock eyes straight at the user
      // as they bounce, then bows back down while a new pocket snaps up (iconic HUMBLE. music video rhythm!).
      const cueStep = Math.floor(totalBeats / 2)
      const cueFrac = (totalBeats % 2) / 2
      const gazePattern = cueStep % 6
      // Crisp snap UP (0.04..0.20) -> hold direct eye contact through the bounce (0.20..0.72) -> bow back DOWN (0.72..0.94)
      const gazeEnv = smoothstep(0.04, 0.20, cueFrac) * (1.0 - smoothstep(0.72, 0.94, cueFrac)) * (1.0 - bowHold)

      for (let i = 0; i < this.crowdRigs.length; i++) {
        const r = this.crowdRigs[i]
        const rIn = smoothstep(r.delay, r.delay + 1.3, tStory)
        const vis = act1Alpha * rIn
        r.mesh.visible = vis > 0.004
        if (!r.mesh.visible) continue

        // Determine if THIS man is part of the active subset looking straight up at the user on this 2-beat cue!
        let inGazeSubset = false
        if (r.row <= 4) {
          if (gazePattern === 0) {
            // Pocket 0: Tight inner ring framing Kendrick
            inGazeSubset = r.radialDist < 0.50
          } else if (gazePattern === 1) {
            // Pocket 1: Left wing locks eyes while right stays bowed
            inGazeSubset = r.uX < -0.14 && ((r.idx + r.row) % 2 === 0 || r.row <= 1)
          } else if (gazePattern === 2) {
            // Pocket 2: Right wing locks eyes while left bows back down
            inGazeSubset = r.uX > 0.14 && ((r.idx + r.row) % 2 === 1 || r.row <= 1)
          } else if (gazePattern === 3) {
            // Pocket 3: Foreground V-pocket + rising diagonal wave
            inGazeSubset = (r.row <= 2) && Math.abs(r.uX - (r.row - 1) * 0.28) < 0.44
          } else if (gazePattern === 4) {
            // Pocket 4: Organic staggered scatter across front & mid rows (~35% of men)
            inGazeSubset = ((r.idx * 7 + cueStep * 13) % 11) < 4
          } else {
            // Pocket 5: Outer framing halo alternating men
            inGazeSubset = r.radialDist >= 0.46 && r.radialDist < 0.94 && ((r.idx + cueStep) % 2 === 0)
          }
        }
        const targetLook = inGazeSubset ? gazeEnv : 0.0
        r.lookUp += (targetLook - r.lookUp) * Math.min(1, dt * 9.5)

        // Compute natural gravity-weighted nod phase per musical act (ZERO jelly shear!)
        let nodAmt = 0
        let leanZ = 0
        if (phaseIdx === 0) {
          nodAmt = hipHopNodPulse(totalBeats - r.microLag)
          leanZ = Math.sin(totalBeats * Math.PI * 0.5) * 0.024
        } else if (phaseIdx === 1) {
          nodAmt = hipHopNodPulse(totalBeats - r.radialDist * 0.24 - r.microLag)
          leanZ = (r.uX >= 0 ? -1 : 1) * nodAmt * 0.028
        } else if (phaseIdx === 2) {
          const rowShift = (r.row % 2 === 0) ? 0.0 : 0.5
          nodAmt = hipHopNodPulse(totalBeats - rowShift - r.microLag)
          leanZ = Math.sin(totalBeats * Math.PI * 0.5 + r.row * 0.8) * 0.022
        } else {
          const snapUp = smoothstep(0.84, 0.96, phaseFrac)
          nodAmt = bowHold * 1.15 - snapUp * 0.25 + (1.0 - bowHold) * hipHopNodPulse(totalBeats - r.microLag) * 0.75
          leanZ = (r.uX >= 0 ? -1 : 1) * bowHold * 0.020
        }

        const entrySink = (1.0 - rIn) * 0.055 + bowOut * 0.10
        const dropY = nodAmt * uScale * 0.115
        // Natural chin/head lift when raising gaze up to stare at the user!
        const gazeLiftY = r.lookUp * uScale * 0.036
        const forwardScale = 1.0 + Math.max(0, nodAmt) * 0.022 + r.lookUp * 0.016
        const s = (r.baseScale || 0.24) * forwardScale

        // Clean rigid-body pivot from the base of the shoulders (100% natural human weight!)
        r.mesh.position.set(r.baseX, r.baseY - dropY + gazeLiftY - entrySink, r.z)
        r.mesh.scale.set(s * r.flipX, s * (1.0 - Math.max(0, nodAmt) * 0.025 + r.lookUp * 0.015), s)
        r.mesh.rotation.z = leanZ

        // Sync live rear-spotlight rim illumination & gaze state directly to this bust!
        const localBack = sampleBacklight(r.uX)
        r.mat.uniforms.uOpacity.value = vis
        r.mat.uniforms.uLookUp.value = r.lookUp
        r.mat.uniforms.uSunBeat.value = sb
        r.mat.uniforms.uBacklight.value = localBack
        r.mat.uniforms.uWarmth.value = warmth
        r.mat.uniforms.uDimmer.value = crowdDimmer
      }

      // --- D. Subtle Rising Fire Embers swirling upward behind & around Kendrick's crown ---
      const ePos = this.emberPoints.geometry.attributes.position.array
      for (let i = 0; i < this.emberData.length; i++) {
        const d = this.emberData[i]
        const prog = (d.phase + t * d.speed) % 1.0
        const y = this.sillY + this.winH * (0.28 + prog * 0.72)
        const x = d.x0 * this.winHalfW * (0.35 + prog * d.spread) + Math.sin(t * 1.8 + d.wob + prog * 4.5) * 0.045
        ePos[i * 3] = clamp(x, -this.winHalfW * 0.96, this.winHalfW * 0.96)
        ePos[i * 3 + 1] = y
        ePos[i * 3 + 2] = d.z
      }
      this.emberPoints.geometry.attributes.position.needsUpdate = true
      this.emberMat.uniforms.uOpacity.value = act1Alpha * (0.48 + sb * 0.42) * (1.0 - bowOut)
    }

    // =========================================================================
    // ACT 2 UPDATE — OVERHEAD MONEY-GUN CASH CANNON + SYNCED RED-NEON LIGHT SHOW!
    // =========================================================================
    this.actMoneyGroup.visible = aMoney > 0.005
    if (this.actMoneyGroup.visible) {
      const mgAlpha = this.fade * aMoney
      const beatInBarM = Math.floor(totalBeats) % 4
      const barIdxM = Math.floor(totalBeats / 4) % 4
      const barFracM = (totalBeats % 4) / 4
      const hit150 = Math.exp(-(((totalBeats * 2.0) % 1.0)) * 5.6)

      // 4-Beat Overhead Chiaroscuro Lighting Bounce (strictly locked to 75 BPM kick & snare!)
      const mLightL = (beatInBarM === 0 ? 1.15 : beatInBarM === 3 ? 0.92 : 0.24) * (0.65 + kick75 * 0.45)
      const mLightC = (beatInBarM === 1 ? 1.25 : beatInBarM === 3 ? 1.10 : 0.72) * (0.72 + kick75 * 0.40)
      const mLightR = (beatInBarM === 2 ? 1.15 : beatInBarM === 3 ? 0.92 : 0.24) * (0.65 + kick75 * 0.45)
      const muzzleFlash = clamp(hit150 * 0.75 + kick75 * 0.45, 0, 1.2)

      // 4-BAR PERIMETER RED-NEON LIGHT SHOW CHOREOGRAPHY (strictly synced to 75/150 BPM!)
      //   Bar 0: Clockwise 4-corner chase (TL -> TR -> BR -> BL on beats 1, 2, 3, 4!)
      //   Bar 1: Diagonal cross-fire (TL+BR on kicks 1&3 vs TR+BL on snares 2&4!)
      //   Bar 2: Sweeping twin edge-bars + smooth 360° crimson light sweep around the bills!
      //   Bar 3: Crisp tension pinch -> full 4-corner crimson-neon turnaround flare on beat 4!
      let cTL = 0.16
      let cTR = 0.16
      let cBR = 0.16
      let cBL = 0.16
      let sidePower = 0.35 + snare75 * 0.45
      let sideScanY = 0.5 + Math.sin(totalBeats * Math.PI * 0.5) * 0.36
      const sweepAng = (totalBeats * Math.PI * 0.5) % (Math.PI * 2.0)
      let neonWave = 0.55 + kick75 * 0.45

      if (barIdxM === 0) {
        cTL = (beatInBarM === 0 ? 1.15 : 0.14) * (0.65 + kick75 * 0.55)
        cTR = (beatInBarM === 1 ? 1.15 : 0.14) * (0.65 + snare75 * 0.55)
        cBR = (beatInBarM === 2 ? 1.15 : 0.14) * (0.65 + kick75 * 0.55)
        cBL = (beatInBarM === 3 ? 1.15 : 0.14) * (0.65 + snare75 * 0.55)
        sidePower = 0.45 + kick75 * 0.45
      } else if (barIdxM === 1) {
        const diagA = (beatInBarM === 0 || beatInBarM === 2)
        cTL = diagA ? (0.45 + kick75 * 0.85) : 0.14
        cBR = diagA ? (0.45 + kick75 * 0.85) : 0.14
        cTR = !diagA ? (0.45 + snare75 * 0.90) : 0.14
        cBL = !diagA ? (0.45 + snare75 * 0.90) : 0.14
        sidePower = 0.55 + snare75 * 0.55
      } else if (barIdxM === 2) {
        cTL = 0.32 + Math.max(0, Math.cos(sweepAng - 2.35)) * (0.65 + hit150 * 0.45)
        cTR = 0.32 + Math.max(0, Math.cos(sweepAng - 0.78)) * (0.65 + hit150 * 0.45)
        cBR = 0.32 + Math.max(0, Math.cos(sweepAng + 0.78)) * (0.65 + hit150 * 0.45)
        cBL = 0.32 + Math.max(0, Math.cos(sweepAng + 2.35)) * (0.65 + hit150 * 0.45)
        sidePower = 0.82 + hit150 * 0.45
        neonWave = 0.85 + hit150 * 0.35
      } else {
        const pinch = smoothstep(0.05, 0.25, barFracM) * (1.0 - smoothstep(0.70, 0.86, barFracM))
        const flare = smoothstep(0.78, 0.96, barFracM)
        const baseLvl = (0.12 * (1.0 - pinch)) + flare * 1.15 + hit150 * 0.30
        cTL = baseLvl; cTR = baseLvl; cBR = baseLvl; cBL = baseLvl
        sidePower = 0.28 + flare * 0.95 + hit150 * 0.35
        neonWave = 0.35 + flare * 0.95 + hit150 * 0.35
      }

      // Subtle Bolt motion-control camera punch zoom + crisp mechanical snap on every 75 BPM 808 kick!
      const camZoom = 1.0 + kick75 * 0.022 + Math.sin(totalBeats * Math.PI * 0.25) * 0.010
      const camTilt = Math.sin(totalBeats * Math.PI * 0.5) * 0.009
      const mgH = (this.moneyBaseH || 1.28) * camZoom
      this.moneyBaseMesh.scale.set(mgH, mgH, 1)
      this.moneyBaseMesh.position.set(0, this.moneyCenterY || 0.28, -3.62)
      this.moneyBaseMesh.rotation.z = camTilt

      this.moneyBaseMat.uniforms.uOpacity.value = mgAlpha
      this.moneyBaseMat.uniforms.uTime.value = t
      this.moneyBaseMat.uniforms.uBeatPhase.value = totalBeats
      this.moneyBaseMat.uniforms.uKick.value = kick75
      this.moneyBaseMat.uniforms.uSnare.value = snare75
      this.moneyBaseMat.uniforms.uMuzzleFlash.value = muzzleFlash
      this.moneyBaseMat.uniforms.uLightL.value = mLightL
      this.moneyBaseMat.uniforms.uLightC.value = mLightC
      this.moneyBaseMat.uniforms.uLightR.value = mLightR
      this.moneyBaseMat.uniforms.uCornerTL.value = cTL
      this.moneyBaseMat.uniforms.uCornerTR.value = cTR
      this.moneyBaseMat.uniforms.uCornerBR.value = cBR
      this.moneyBaseMat.uniforms.uCornerBL.value = cBL
      this.moneyBaseMat.uniforms.uSweepAng.value = sweepAng
      this.moneyBaseMat.uniforms.uNeonWave.value = neonWave

      this.moneyPerimeterMat.uniforms.uOpacity.value = mgAlpha
      this.moneyPerimeterMat.uniforms.uKick.value = kick75
      this.moneyPerimeterMat.uniforms.uSnare.value = snare75
      this.moneyPerimeterMat.uniforms.uCornerTL.value = cTL
      this.moneyPerimeterMat.uniforms.uCornerTR.value = cTR
      this.moneyPerimeterMat.uniforms.uCornerBR.value = cBR
      this.moneyPerimeterMat.uniforms.uCornerBL.value = cBL
      this.moneyPerimeterMat.uniforms.uSideScanY.value = sideScanY
      this.moneyPerimeterMat.uniforms.uSidePower.value = sidePower

      // 44 TRUE 3D CURVED $100 BILLS SHOOTING CONTINUOUSLY OUT OF THE CASH-CANNON MUZZLE
      // WITH BEAT-SEQUENCED RED-NEON EDGE & ENGRAVING HIGHLIGHTS!
      const streamClock = totalBeats * 0.34
      const billUnit = Math.min(this.winW, this.winH) * 0.145
      const mzX = this.muzzleX || 0
      const mzY = this.muzzleY || 0.28
      const beatParity = Math.floor(totalBeats * 2.0) % 2 // 150 BPM double-time pocket parity

      for (let i = 0; i < this.moneyBills.length; i++) {
        const b = this.moneyBills[i]
        const age = ((streamClock + b.slotOffset) % 1.0 + 1.0) % 1.0
        const travel = 1.0 - Math.pow(1.0 - age, 2.25)
        const dist = travel * b.speed * this.winH * (0.95 + kick75 * 0.06)

        const flutter = Math.sin(age * b.flutterFreq * Math.PI + b.flutterPhase) * 0.065 * travel
        const px = mzX + b.dirX * dist - b.dirY * flutter
        const py = mzY + b.dirY * dist + b.dirX * flutter
        const pz = -3.26 + Math.pow(age, 0.85) * 0.30
        const scale = billUnit * b.scaleVar * (0.48 + Math.pow(age, 0.92) * 1.48)

        b.mesh.position.set(px, py, pz)
        b.mesh.scale.set(scale, scale, scale)
        b.mesh.rotation.set(
          age * b.spinX + Math.sin(age * 6.0 + b.flutterPhase) * 0.45,
          age * b.spinY + Math.cos(age * 5.0 + b.flutterPhase) * 0.40,
          b.initRotZ + age * b.spinZ
        )

        // Sequenced red-neon highlight per bill matching the active 4-bar light-show choreography!
        let billNeon = 0.22
        if (barIdxM === 0) {
          // Traveling red-neon shockwave racing outward along the cash stream from the gun muzzle on each beat!
          const waveAge = (totalBeats % 1.0)
          const waveDist = Math.abs(age - waveAge)
          billNeon = 0.18 + Math.exp(-waveDist * waveDist * 28.0) * (0.72 + kick75 * 0.45)
        } else if (barIdxM === 1) {
          // Alternating pockets of flying bills snapping electric red neon on 150 BPM hits!
          const activeSlot = (i % 2) === beatParity
          billNeon = activeSlot ? (0.42 + hit150 * 0.72) : 0.14
        } else if (barIdxM === 2) {
          // Bills ignite fiery red-neon as the clockwise perimeter beam sweeps across their flight angle!
          const bAng = Math.atan2(b.dirY, b.dirX)
          const align = Math.pow(Math.max(0, Math.cos(bAng - sweepAng)), 2.5)
          billNeon = 0.20 + align * (0.75 + hit150 * 0.42)
        } else {
          // Unison crimson-neon shimmer pulsing hard on every 150 BPM cash-cannon burst!
          billNeon = 0.34 + hit150 * 0.65 + kick75 * 0.32
        }

        const billAlpha = mgAlpha * smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.76, 1.0, age))
        b.mat.uniforms.uOpacity.value = billAlpha
        b.mat.uniforms.uKick.value = kick75
        b.mat.uniforms.uLightC.value = mLightC
        b.mat.uniforms.uNeonPulse.value = clamp(billNeon, 0, 1.2)
      }
    }

    // =========================================================================
    // ACT 3 UPDATE — CATHEDRAL VOLUMETRIC GOD-RAY LIGHT SEQUENCE ON POPE KENDRICK
    // =========================================================================
    this.act2Group.visible = a2 > 0.005
    if (this.act2Group.visible) {
      const act2Alpha = this.fade * a2
      const t2 = Math.max(0, tStory - ACT3_CATH_START_SEC)
      const isPortrait = (this.winW / Math.max(0.01, this.winH)) < 0.92

      // STRICTLY 75 BPM BEAT-LOCKED CATHEDRAL PROCESSION & 4-BAR ARCHITECTURAL LIGHT SEQUENCE!
      //   ZERO arbitrary time-sine drift — every stride, clerestory slit, cross-beam & flare
      //   is quantized cleanly to the exact 75 BPM / 150 BPM musical bars!
      const barIdx = Math.floor(totalBeats / 4) % 4
      const beatInBar = Math.floor(totalBeats) % 4
      const barFrac = (totalBeats % 4) / 4

      // 16-beat (4-bar = 12.8s) stately horizontal procession across the cathedral stone floor,
      // advancing smoothly with crisp gravity-weighted step momentum strictly on beats 1 & 3!
      const phraseAngle = ((totalBeats % 16) / 16) * Math.PI * 2.0 - 1.15
      const beatPush = Math.sin(totalBeats * Math.PI) * 0.055
      const travelNorm = Math.sin(phraseAngle + beatPush)
      const maxSpanX = this.winHalfW * (isPortrait ? 0.42 : 0.54)
      const popeX = travelNorm * maxSpanX
      const popeU = clamp(0.5 + popeX / Math.max(0.01, this.winHalfW * 2.0), 0.16, 0.84)
      const strideLift = hipHopNodPulse(totalBeats * 0.5) * 0.013
      const moveVel = Math.cos(phraseAngle)
      const cloakTilt = -moveVel * 0.024

      // Diagonal god-ray locks onto Pope Kendrick cleanly and tracks his exact beat-locked procession!
      const lockIn = smoothstep(0.4, 3.8, t2)
      const sweepEase = 1.0 - Math.pow(1.0 - lockIn, 3.0)
      const beamU = 0.78 * (1.0 - sweepEase) + popeU * sweepEase

      // 4-BAR 75 BPM GRAND CATHEDRAL LIGHT CHOREOGRAPHY:
      //   Bar 0: Sequential clerestory window chase (slits 0->5 on every beat!) + primary beam kick pulse
      //   Bar 1: Monumental wide god-ray breathing dramatically on 75 BPM kicks + floor pool flare
      //   Bar 2: Twin cross-cathedral shafts + recessed brutalist double-doors & vaulted ceiling reveal on snares!
      //   Bar 3: Reverent chiaroscuro dip (beats 1-3) -> explosive all-slits + full cathedral turnaround flare on beat 4!
      let dimmer = 0.90 + kick75 * 0.22
      let crossPower = snare75 * 0.35
      let archReveal = 0.25 + kick75 * 0.28
      let clerestoryStep = (beatInBar * 1.5 + beatFrac * 1.5) % 6.0
      let clerestoryAll = 0.0

      if (barIdx === 0) {
        dimmer = 0.88 + kick75 * 0.28
        crossPower = snare75 * 0.42
        archReveal = 0.30 + snare75 * 0.35
        clerestoryStep = (totalBeats % 4) * 1.5
      } else if (barIdx === 1) {
        dimmer = 1.00 + kick75 * 0.32
        crossPower = 0.25 + snare75 * 0.58
        archReveal = 0.50 + kick75 * 0.42
        clerestoryStep = 5.0 - (totalBeats % 4) * 1.35
      } else if (barIdx === 2) {
        dimmer = 1.06 + kick75 * 0.30
        crossPower = 0.55 + snare75 * 0.72
        archReveal = 0.72 + snare75 * 0.45
        clerestoryAll = 0.45 + snare75 * 0.55
      } else {
        const dip = smoothstep(0.05, 0.28, barFrac) * (1.0 - smoothstep(0.68, 0.86, barFrac))
        const dropFlare = smoothstep(0.80, 0.98, barFrac)
        dimmer = (0.94 - dip * 0.54) + dropFlare * 0.45 + kick75 * 0.14
        crossPower = dropFlare * 0.95 + (1.0 - dip) * snare75 * 0.32
        archReveal = (0.20 * (1.0 - dip)) + dropFlare * 0.95
        clerestoryAll = dropFlare * 1.10
      }

      const beamStartup = smoothstep(0.15, 2.2, t2)
      const beamPower = clamp(beamStartup * dimmer, 0.0, 1.38)
      const beamWidth = (isPortrait ? 0.158 : 0.136) * (0.78 + sweepEase * 0.34 + (barIdx === 2 ? 0.16 : 0) + kick75 * 0.09)

      const beamDistToPope = Math.abs(beamU - popeU)
      const beamHit = Math.exp(-Math.pow(beamDistToPope / 0.20, 2.0))
      const popeLit = clamp(0.10 + beamHit * beamPower * 1.02, 0.08, 1.24)
      const popeRim = clamp(0.18 + beamHit * beamPower * 0.96 + kick75 * 0.26, 0.15, 1.32)

      this.beamGlow = clamp(beamHit * beamPower * a2 * this.fade, 0, 1)

      this.hallMat.uniforms.uTime.value = t
      this.hallMat.uniforms.uOpacity.value = act2Alpha
      this.hallMat.uniforms.uSunBeat.value = sb
      this.hallMat.uniforms.uBeamTargetU.value = beamU
      this.hallMat.uniforms.uBeamWidth.value = beamWidth
      this.hallMat.uniforms.uBeamPower.value = beamPower
      this.hallMat.uniforms.uCrossPower.value = clamp(beamStartup * crossPower, 0, 1.2)
      this.hallMat.uniforms.uArchReveal.value = clamp(beamStartup * archReveal, 0, 1.2)
      this.hallMat.uniforms.uClerestoryStep.value = clerestoryStep
      this.hallMat.uniforms.uClerestoryAll.value = clamp(beamStartup * clerestoryAll, 0, 1.2)

      // Update Pope Kendrick & his mirrored cathedral stone floor reflection gliding strictly on the 75 BPM beat!
      const pH = this.popeH || 0.45
      this.popeMesh.position.set(popeX, this.popeBaseY + strideLift, -3.18)
      this.popeMesh.rotation.z = cloakTilt
      this.popeMat.uniforms.uOpacity.value = act2Alpha
      this.popeMat.uniforms.uLit.value = popeLit
      this.popeMat.uniforms.uRimLit.value = popeRim
      this.popeMat.uniforms.uSunBeat.value = sb

      this.popeRefMesh.position.set(popeX, this.popeBaseY - pH * 0.65 - strideLift * 0.5, -3.22)
      this.popeRefMesh.rotation.z = -cloakTilt * 0.5
      this.popeRefMat.uniforms.uOpacity.value = act2Alpha * 0.24 * beamHit
      this.popeRefMat.uniforms.uLit.value = popeLit * 0.85
      this.popeRefMat.uniforms.uRimLit.value = popeRim * 0.65
      this.popeRefMat.uniforms.uSunBeat.value = sb

      // Stark editorial "H U M B L E" serif title flaring optically on the beat as the beam tracks past!
      const titleFade = smoothstep(2.0, 5.0, t2) * (0.50 + beamPower * 0.50)
      this.titleMesh.position.x = -popeX * 0.08
      this.titleMat.uniforms.uOpacity.value = act2Alpha * titleFade
      this.titleMat.uniforms.uBeamPower.value = beamPower
      this.titleMat.uniforms.uBeamTargetU.value = beamU

      // Update 56 Floating Sunlit Cathedral Incense Dust Motes drifting through the tracking beam!
      const dArr = this.act2DustPoints.geometry.attributes.position.array
      for (let i = 0; i < this.act2DustData.length; i++) {
        const d = this.act2DustData[i]
        const px = (((d.x0 + t * d.vx * 2.2) % 2.0) + 3.0) % 2.0 - 1.0
        const py = (((d.y0 + t * d.vy) % 1.0) + 1.0) % 1.0
        dArr[i * 3] = px * this.winHalfW + Math.sin(t * 0.9 + d.wob) * 0.035
        dArr[i * 3 + 1] = this.sillY + py * this.winH
        dArr[i * 3 + 2] = d.z
      }
      this.act2DustPoints.geometry.attributes.position.needsUpdate = true
      this.act2DustMat.uniforms.uOpacity.value = act2Alpha * beamPower
      this.act2DustMat.uniforms.uBeamX.value = (beamU - 0.5) * this.winHalfW * 2.0
    } else {
      this.beamGlow = 0
    }
  }
}
