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
import popeKendrickSrc from './assets/humble-pope-kendrick.webp'

const BPM = 75
const BEAT_SEC = 60 / BPM // 0.80s per 75 BPM half-time 808 hit
const ACT2_START_SEC = 78.0 // Musical midpoint of HUMBLE. (1:18 -> Verse 2 drop)
const ACT2_FADE_DUR = 6.0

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
// ACT 2 — THREE.JS CATHEDRAL HALL & VOLUMETRIC DIAGONAL GOD-RAY LIGHT SEQUENCE
// ============================================================================
function makeCathedralHallMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uOpacity: { value: 0.0 },
      uAspect: { value: 1.8 },
      uSunBeat: { value: 0.0 },
      uBeamTargetU: { value: 0.24 },
      uBeamWidth: { value: 0.11 },
      uBeamPower: { value: 0.0 },
      uClerestory: { value: 0.0 },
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
      uniform float uClerestory;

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

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;

        vec3 ceilDark = vec3(0.012, 0.018, 0.022);
        vec3 wallMid  = vec3(0.036, 0.056, 0.064);
        vec3 floorCol = vec3(0.020, 0.030, 0.034);

        float floorY = 0.21;
        vec3 col = mix(wallMid, ceilDark, smoothstep(floorY, 0.92, uv.y));
        if (uv.y < floorY) {
          float fDepth = clamp((floorY - uv.y) / floorY, 0.0, 1.0);
          col = mix(wallMid * 0.72, floorCol, smoothstep(0.0, 0.85, fDepth));
        }

        float rightHall = smoothstep(0.48, 0.62, uv.x) * smoothstep(floorY, floorY + 0.04, uv.y) * smoothstep(0.56, 0.44, uv.y);
        float doorRibs = smoothstep(0.55, 0.95, abs(sin((uv.x - 0.55) * 42.0)));
        col += vec3(0.042, 0.048, 0.046) * rightHall * (1.0 - doorRibs * 0.65) * (0.45 + uBeamPower * 0.55);

        float clZone = smoothstep(0.68, 0.78, uv.x) * smoothstep(0.58, 0.72, uv.y) * smoothstep(0.95, 0.84, uv.y);
        float clSlit = exp(-pow(fract(uv.x * 18.0) - 0.5, 2.0) * 38.0);
        col += vec3(0.24, 0.30, 0.32) * clZone * clSlit * (0.08 + uClerestory * 0.32);

        vec2 beamStart = vec2(1.06, 0.86);
        vec2 beamEnd   = vec2(uBeamTargetU - 0.015, floorY * 0.48);
        vec2 bDir = normalize((beamEnd - beamStart) * vec2(uAspect, 1.0));
        vec2 bPerp = vec2(-bDir.y, bDir.x);
        vec2 rel = (uv - beamStart) * vec2(uAspect, 1.0);
        float along = dot(rel, bDir);
        float perp = abs(dot(rel, bPerp));
        float beamLen = length((beamEnd - beamStart) * vec2(uAspect, 1.0));
        float tAlong = clamp(along / max(0.001, beamLen), 0.0, 1.28);

        float coneW = mix(uBeamWidth * 0.72, uBeamWidth * 1.56, tAlong);
        float coreBeam = exp(-pow(perp / max(0.015, coneW), 2.0));
        float softHalo = exp(-pow(perp / max(0.03, coneW * 2.25), 2.0)) * 0.36;
        float alongMask = smoothstep(-0.04, 0.08, tAlong) * (1.0 - smoothstep(0.98, 1.24, tAlong));

        vec2 smokeUv1 = vec2(uv.x * 2.6 - uTime * 0.042, uv.y * 2.8 - uTime * 0.055);
        float s1 = fbm(smokeUv1);
        float s2 = fbm(smokeUv1 * 1.85 + vec2(s1 * 1.35 + uTime * 0.025, -s1 * 1.1));
        float incense = 0.54 + 0.68 * smoothstep(0.24, 0.82, s2);

        float rayRibs = 0.86 + 0.14 * sin(dot(rel, bPerp) * 34.0 + s1 * 3.5);
        float beamVal = (coreBeam * rayRibs + softHalo) * alongMask * incense * uBeamPower;

        // Secondary clerestory accent shafts slicing diagonally through the upper dark cathedral on snare beats!
        vec2 secStart = vec2(0.84, 0.96);
        vec2 secEnd   = vec2(clamp(uBeamTargetU + 0.34, 0.25, 0.96), floorY * 0.52);
        vec2 sDir = normalize((secEnd - secStart) * vec2(uAspect, 1.0));
        vec2 sPerp = vec2(-sDir.y, sDir.x);
        vec2 sRel = (uv - secStart) * vec2(uAspect, 1.0);
        float sAlong = clamp(dot(sRel, sDir) / max(0.001, length((secEnd - secStart) * vec2(uAspect, 1.0))), 0.0, 1.2);
        float secBeam = exp(-pow(abs(dot(sRel, sPerp)) / max(0.02, uBeamWidth * 0.85), 2.0))
                      * smoothstep(0.0, 0.14, sAlong) * (1.0 - smoothstep(0.92, 1.2, sAlong));

        vec3 rayCol = mix(vec3(0.46, 0.58, 0.60), vec3(0.86, 0.88, 0.84), smoothstep(0.15, 0.85, coreBeam));
        col += rayCol * beamVal * (0.50 + uSunBeat * 0.16);
        col += vec3(0.50, 0.60, 0.64) * secBeam * incense * uClerestory * uBeamPower * 0.26;

        if (uv.y < floorY) {
          float fD = length(vec2((uv.x - uBeamTargetU) * uAspect * 0.85, (uv.y - floorY * 0.45) * 3.6));
          float floorPool = exp(-fD * fD * 4.5) * uBeamPower;
          float cloakShadow = smoothstep(uBeamTargetU - 0.02, uBeamTargetU - 0.14, uv.x)
                            * exp(-pow((uv.y - floorY * 0.42) / 0.06, 2.0));
          col += vec3(0.56, 0.60, 0.56) * floorPool * (0.34 + uSunBeat * 0.10) * (1.0 - cloakShadow * 0.72);
        }

        float grain = (hash(floor(uv * vec2(360.0, 240.0)) + floor(uTime * 20.0) * 19.3) - 0.5) * 0.055;
        col += vec3(grain * (0.65 + beamVal * 0.9));
        float vig = smoothstep(0.38, 1.12, length((uv - vec2(0.5, 0.46)) * vec2(1.12, 1.05)));
        col *= (1.0 - vig * 0.58);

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
    this.act2Group = new THREE.Group()
    this.root.add(this.act1Group, this.act2Group)

    this.winW = 1.84
    this.winH = 1.24
    this.sillY = -0.34
    this.winTopY = 0.90
    this.winHalfW = 0.92

    this.active = false
    this.fade = 0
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
      pope: loadTex(popeKendrickSrc),
      title: createHumbleTitleTexture(),
      ember: createEmberTexture(),
    }

    this._buildAct1CrowdAndKendrick()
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

  _buildAct2CathedralSequence() {
    this.hallMat = makeCathedralHallMaterial()
    this.hallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.hallMat)
    this.hallMesh.position.set(0, 0, -3.66)
    this.act2Group.add(this.hallMesh)

    this.popeMat = makePopeKendrickMaterial(this.tex.pope)
    this.allWindowMats.push(this.popeMat)
    this.popeMesh = new THREE.Mesh(new THREE.PlaneGeometry(320 / 441, 1), this.popeMat)
    this.popeMesh.position.set(0, 0, -3.18)
    this.act2Group.add(this.popeMesh)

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

    // Layout Act 2 Cathedral Hall, Bowed Pope Kendrick, & Title
    this.hallMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.hallMesh.position.set(0, winCenterY, -3.66)
    this.hallMat.uniforms.uAspect.value = aspect

    const popeH = isPortrait ? Math.min(winH * 0.34, winW * 0.56) : winH * 0.43
    this.popeBaseX = -winHalfW * (isPortrait ? 0.42 : 0.50)
    this.popeBaseY = sillY + popeH * 0.51
    this.popeMesh.scale.set(popeH, popeH, 1)
    this.popeMesh.position.set(this.popeBaseX, this.popeBaseY, -3.18)

    const titleH = isPortrait ? winW * 0.165 : Math.min(winH * 0.145, winW * 0.095)
    this.titleMesh.scale.set(titleH, titleH, 1)
    this.titleMesh.position.set(0, sillY + winH * (isPortrait ? 0.55 : 0.53), -3.10)
  }

  reset() {
    this.seqElapsed = 0
    this.debugTimeOverride = this.urlDebugTime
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
        this.act2Weight = 0
        this.cathedralMix = 0
        this.beamGlow = 0
      }
    }

    this.active = this.fade > 0.004
    this.root.visible = this.active
    if (!this.active) return

    const tStory = this.debugTimeOverride !== null
      ? Math.max(0, this.debugTimeOverride + this.seqElapsed)
      : Math.max(songSec || 0, this.seqElapsed)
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

    const targetAct2 = smoothstep(ACT2_START_SEC, ACT2_START_SEC + ACT2_FADE_DUR, tStory)
    this.act2Weight += (targetAct2 - this.act2Weight) * Math.min(1, dt * 4.0)
    const a2 = this.act2Weight
    const a1 = 1.0 - a2

    this.cathedralMix = a2 * this.fade

    // =========================================================================
    // ACT 1 UPDATE — NATURAL WEIGHTED HIP-HOP NOD + 5-BEAM REAR LIGHT SHOW!
    // =========================================================================
    this.act1Group.visible = a1 > 0.005
    if (this.act1Group.visible) {
      const act1Alpha = this.fade * a1
      const bowOut = smoothstep(ACT2_START_SEC - 3.5, ACT2_START_SEC + 1.5, tStory)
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

      const flameFade = act1Alpha * kEnter * (1.0 - smoothstep(ACT2_START_SEC - 2.0, ACT2_START_SEC + 2.5, tStory))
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
    // ACT 2 UPDATE — CATHEDRAL VOLUMETRIC GOD-RAY LIGHT SEQUENCE ON POPE KENDRICK
    // =========================================================================
    this.act2Group.visible = a2 > 0.005
    if (this.act2Group.visible) {
      const act2Alpha = this.fade * a2
      const t2 = Math.max(0, tStory - ACT2_START_SEC)
      const isPortrait = (this.winW / Math.max(0.01, this.winH)) < 0.92

      // STATELY HORIZONTAL CATHEDRAL PROCESSION ON THE 75 BPM BEAT (NOT TOO FAST, NOT TOO SLOW!)
      //   Pope Kendrick glides smoothly left <-> right across the cathedral stone floor with
      //   subtle beat-synced ceremonial stride pulses, while the diagonal god-ray tracks him!
      const paceBeats = t2 / BEAT_SEC
      // Smooth continuous horizontal glide + gentle beat-accented forward step momentum (~20s full cycle)
      const smoothPace = paceBeats * 0.26 + Math.sin(paceBeats * Math.PI) * 0.08
      const travelNorm = Math.sin(smoothPace - 1.15) // starts near left (-0.9) and glides gracefully right -> left!
      const maxSpanX = this.winHalfW * (isPortrait ? 0.44 : 0.56)
      const popeX = travelNorm * maxSpanX
      const popeU = clamp(0.5 + popeX / Math.max(0.01, this.winHalfW * 2.0), 0.16, 0.84)
      // Subtle ceremonial stride lift & cloak lean synchronized to each 75 BPM beat!
      const strideLift = Math.pow(0.5 - 0.5 * Math.cos(paceBeats * Math.PI), 1.6) * 0.011
      const moveVel = Math.cos(smoothPace - 1.15)
      const cloakTilt = -moveVel * 0.022

      const lockIn = smoothstep(0.6, 5.4, t2)
      const sweepEase = 1.0 - Math.pow(1.0 - lockIn, 3.0)
      // Once locked in, the diagonal god-ray follows Pope Kendrick smoothly across the cathedral hall with slight dramatic lag!
      const beamLead = Math.sin(t2 * 0.55) * 0.028
      const beamU = (0.78 * (1.0 - sweepEase) + popeU * sweepEase) + beamLead * lockIn

      const barIdx = Math.floor(totalBeats / 4) % 4
      const barFrac = (totalBeats % 4) / 4
      let dimmer = 0.90
      if (t2 > 6.5) {
        if (barIdx === 2) {
          dimmer = 1.08 + sb * 0.16
        } else if (barIdx === 3) {
          const dip = smoothstep(0.06, 0.30, barFrac) * (1.0 - smoothstep(0.64, 0.86, barFrac))
          dimmer = 0.94 - dip * 0.52 + smoothstep(0.82, 0.98, barFrac) * 0.26
        } else {
          dimmer = 0.88 + Math.sin(t2 * 0.78) * 0.08 + sb * 0.12
        }
      }

      const beamStartup = smoothstep(0.2, 2.6, t2)
      const beamPower = clamp(beamStartup * dimmer, 0.0, 1.32)
      const beamWidth = (isPortrait ? 0.155 : 0.132) * (0.78 + sweepEase * 0.34 + (barIdx === 2 ? 0.14 : 0) + sb * 0.06)

      const beamDistToPope = Math.abs(beamU - popeU)
      const beamHit = Math.exp(-Math.pow(beamDistToPope / 0.19, 2.0))
      const popeLit = clamp(0.08 + beamHit * beamPower * 1.04, 0.07, 1.20)
      const popeRim = clamp(0.16 + beamHit * beamPower * 0.96 + sb * 0.18, 0.14, 1.28)

      const clerestory = clamp(0.18 + snare75 * 0.58 * beamPower, 0, 1)

      this.beamGlow = clamp(beamHit * beamPower * a2 * this.fade, 0, 1)

      this.hallMat.uniforms.uTime.value = t
      this.hallMat.uniforms.uOpacity.value = act2Alpha
      this.hallMat.uniforms.uSunBeat.value = sb
      this.hallMat.uniforms.uBeamTargetU.value = beamU
      this.hallMat.uniforms.uBeamWidth.value = beamWidth
      this.hallMat.uniforms.uBeamPower.value = beamPower
      this.hallMat.uniforms.uClerestory.value = clerestory

      // Update Pope Kendrick gliding horizontally on the beat across the cathedral floor!
      this.popeMesh.position.set(popeX, this.popeBaseY + strideLift, -3.18)
      this.popeMesh.rotation.z = cloakTilt
      this.popeMat.uniforms.uOpacity.value = act2Alpha
      this.popeMat.uniforms.uLit.value = popeLit
      this.popeMat.uniforms.uRimLit.value = popeRim
      this.popeMat.uniforms.uSunBeat.value = sb

      // Subtle optical parallax on the stark "H U M B L E" serif title as the god-ray sweeps across it!
      const titleFade = smoothstep(2.6, 5.8, t2) * (0.48 + beamPower * 0.52)
      this.titleMesh.position.x = -popeX * 0.09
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
