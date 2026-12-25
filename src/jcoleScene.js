// ============================================================================
// J. COLE — "cLOUDs" (PURE THREE.JS 3-ACT 85 BPM CINEMATIC MINI-SCENE)
//   Mounted natively inside PixelWorld's Three.js scene strictly behind the
//   matte-black curtains (z = -3.70 .. -2.92), clipped cleanly to the window.
//
//   • DUAL-DEPTH LIVING VOLUMETRIC cLOUDs SYSTEM (ACROSS ALL 3 ACTS):
//       - Lush backlit sculpted volumetric clouds breathe across Act 1, roll
//         atmospherically through Act 2's painted storm sky, drift as hazy
//         skylight mist inside Act 3's 3D wooden chamber, and swell cleanly
//         to bridge Act 1 -> Act 2 -> Act 3.
//   • ACT 1 (0:00 – 1:08): THE CLOUD LEDGE
//       - Iconic perched J. Cole silhouette over the horizon sun framed by
//         sculpted backlit clouds & restrained 4-phase cinema light shafts.
//   • ACT 2 (1:08 – 2:22): LIVING 16:9 OIL-PAINTED KOD MURAL + FLUID KIDS
//       - Full-bleed 1536x864 widescreen KOD oil painting fills the entire
//         window natively (zero sticker edges, zero framing rectangle!).
//       - Curl-advected painted storm clouds, billowing velvet cloak flanks,
//         flickering crown fire, cascading cyan skull luminescence, cinematic
//         volumetric light shafts & color grading.
//       - 4 crisp high-res oil-painted KOD kids tucked naturally inside King
//         Cole's dark-indigo cloak with soft painted cloak shadows, matched
//         oil brushwork/grain, and fluid weighted 85 BPM groove choreography.
//   • ACT 3 (2:22 – END): TRUE 3D RAYCASTED ROTATING WALNUT CHAMBER + REAL COLE
//       - Genuine 3D perspective raycasted architectural wooden chamber
//         rotating 360° behind a 3D beveled vertical-slatted walnut portal!
//       - Glowing recessed ceiling skylight + volumetric 3D god-rays + real
//         3D corner ambient occlusion + subtle architectural cove LED strips.
//       - Real 35mm party crowd projected in true 3D perspective onto the
//         rotating floor, ceiling (upside-down!), left & right walls!
//       - Razor-sharp 35mm-restored real J. Cole grounded in front with live
//         3D directional skylight rim-wrap, soft shifting shadow on the sill,
//         and restrained organic 35mm cinema breathing.
// ============================================================================

import * as THREE from 'three'
import kodMuralSrc from './assets/jcole-kod-mural.webp'
import kodSkullsGhostSrc from './assets/jcole-kod-skulls-ghost.webp'
import kodGirlSrc from './assets/jcole-kod-kid-girl.webp'
import kodCupSrc from './assets/jcole-kod-kid-cup.webp'
import kodPillSrc from './assets/jcole-kod-kid-pill.webp'
import kodCapSrc from './assets/jcole-kod-kid-cap.webp'
import roomHeroSrc from './assets/jcole-room-hero.webp'
import roomCrowdSrc from './assets/jcole-room-crowd.webp'

const BPM = 85
const BEAT_SEC = 60 / BPM // 0.70588s per 85 BPM beat
const ACT2_START_SEC = 68.0
const ACT2_FADE_DUR = 3.6
const ACT3_START_SEC = 142.0
const ACT3_FADE_DUR = 3.8

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

// Fluid weighted hip-hop pocket groove (smooth organic attack & weighted settle — NEVER stiff snapping!)
function soulfulGroove(phase01) {
  const p = ((phase01 % 1.0) + 1.0) % 1.0
  // Smooth asymmetrical breath curve peaking gently at p=0.22 and gliding back smoothly
  const s = Math.sin(p * Math.PI)
  const w = Math.pow(Math.max(0, s), 1.35)
  return w * (0.85 + 0.15 * Math.cos((p - 0.22) * Math.PI * 2.0))
}

const WORLD_CLIP_VERT = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

function createGlowMoteTexture() {
  const c = document.createElement('canvas')
  c.width = 48
  c.height = 48
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(24, 24, 0, 24, 24, 24)
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)')
  g.addColorStop(0.35, 'rgba(220, 240, 255, 0.65)')
  g.addColorStop(0.72, 'rgba(130, 200, 240, 0.15)')
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 48, 48)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createSmokePuffTexture() {
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 96
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 46)
  g.addColorStop(0.0, 'rgba(235, 245, 242, 0.38)')
  g.addColorStop(0.45, 'rgba(175, 220, 210, 0.14)')
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ============================================================================
// UNIFIED CINEMATIC VOLUMETRIC cLOUDs (AIRY, SCULPTED, ZERO MUDDY FOG!)
// ============================================================================
function makeLivingCloudsMaterial({ isForeground = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uAspect: { value: 1.7 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uSwell: { value: 0 },
      uCloudShadow: { value: new THREE.Color(0x160b18) },
      uCloudBody: { value: new THREE.Color(0x52282a) },
      uCloudNeon: { value: new THREE.Color(0x28e5a8) },
      uCloudWarm: { value: new THREE.Color(0xf6b848) },
      uCenterClear: { value: isForeground ? 0.96 : 0.35 },
      uForeground: { value: isForeground ? 1.0 : 0.0 },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uAspect;
      uniform float uKick;
      uniform float uSnare;
      uniform float uSwell;
      uniform vec3 uCloudShadow;
      uniform vec3 uCloudBody;
      uniform vec3 uCloudNeon;
      uniform vec3 uCloudWarm;
      uniform float uCenterClear;
      uniform float uForeground;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.04 + vec2(9.7, 5.3); a *= 0.5; }
        return v;
      }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        vec2 uv = vUv;
        float speedMul = mix(0.75, 1.18, uForeground);
        vec2 cUv = vec2(uv.x * uAspect * 1.10, uv.y * 1.62);

        float wA = fbm(cUv * 1.38 - vec2(uTime * 0.068 * speedMul, -uTime * 0.015));
        float wB = fbm(cUv * 2.42 + vec2(wA * 1.38 - uTime * 0.102 * speedMul, -wA * 0.82 + uTime * 0.022));
        float wC = fbm(cUv * 4.15 - vec2(uTime * 0.145 * speedMul, wB * 0.70));

        // Lush billowing painterly cumulus puffs (inspired by surreal KOD cloud seas!)
        float puff = smoothstep(0.30, 0.78, wA * 0.42 + wB * 0.58);
        float rimCrest = smoothstep(0.52, 0.86, wB) * (1.0 - smoothstep(0.72, 0.96, wA));
        float innerGlow = smoothstep(0.58, 0.92, wA * 0.35 + wB * 0.65);
        float fineWisp = smoothstep(0.48, 0.86, wC) * 0.42;

        float cloudMask = 0.0;
        if (uForeground > 1.5) {
          // ACT 2 MID-DEPTH SURREAL CLOUD SEA (z = -3.30, rolling BETWEEN King Cole's cloak & the floating KOD kids!)
          float midBand = exp(-pow((uv.y - 0.34) / 0.22, 2.0)) * 0.96;
          float lowSea = smoothstep(0.44, 0.02, uv.y) * 0.94;
          float sideSwirl = smoothstep(0.14, 0.48, abs(uv.x - 0.5)) * smoothstep(0.96, 0.24, uv.y) * 0.92;
          // Keep King Cole's face, crown & skulls crisp while lush surreal clouds cradle his shoulders & surround the kids!
          float faceClear = smoothstep(0.16, 0.34, length((uv - vec2(0.50, 0.66)) * vec2(uAspect * 0.78, 1.0)));
          cloudMask = clamp((midBand * 0.85 + lowSea * 0.78 + sideSwirl) * puff * faceClear + fineWisp * 0.34 * faceClear, 0.0, 1.0);
        } else if (uForeground > 0.5) {
          // FOREGROUND CLOUD WISPS: Cradles lower sill, outer flanks & swells smoothly across Act 1->2 & 2->3!
          float farSides = smoothstep(0.28, 0.50, abs(uv.x - 0.5)) * 0.88;
          float lowRim = smoothstep(0.22, 0.0, uv.y) * 0.86;
          float topCorners = smoothstep(0.76, 1.0, uv.y) * smoothstep(0.16, 0.48, abs(uv.x - 0.5)) * 0.78;
          float dHero = length((uv - vec2(0.5, 0.48)) * vec2(1.05, 0.95));
          float keepClear = smoothstep(0.32, 0.55, dHero);
          float steadyMask = (farSides + lowRim * mix(1.0, smoothstep(0.10, 0.42, abs(uv.x - 0.5)), uCenterClear) + topCorners) * puff * mix(1.0, keepClear, uCenterClear);
          float transCloud = puff * uSwell * 1.15;
          cloudMask = clamp(steadyMask * 0.72 + transCloud + fineWisp * 0.24 * (farSides + lowRim + uSwell), 0.0, 1.0);
        } else {
          float upperMid = smoothstep(0.12, 0.52, uv.y) * smoothstep(1.0, 0.60, uv.y) * 0.84;
          float lowBank = smoothstep(0.38, 0.0, uv.y) * 0.90;
          float sideBanks = smoothstep(0.14, 0.48, abs(uv.x - 0.5)) * 0.82;
          cloudMask = clamp((upperMid + lowBank + sideBanks) * puff * 0.84 + fineWisp * 0.34, 0.0, 1.0);
        }

        vec3 col = mix(uCloudShadow, uCloudBody, smoothstep(0.16, 0.72, puff));
        vec3 rimLight = mix(uCloudWarm, uCloudNeon, 0.45 + 0.45 * sin(uTime * 0.52 + uv.x * 3.2));
        col += rimLight * (rimCrest * (0.85 + uKick * 0.40 + uSnare * 0.32) + innerGlow * 0.42);
        col += uCloudNeon * fineWisp * (0.24 + uSnare * 0.28);

        float maxA = uForeground > 1.5 ? 0.78 : (uForeground > 0.5 ? (0.54 + uSwell * 0.46) : 0.68);
        float alpha = clamp(cloudMask * (0.68 + uSwell * 0.38 + uKick * 0.07), 0.0, maxA) * uOpacity;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 1 SHADER — RESTRAINED CINEMATIC TWILIGHT SHAFTS & NEON HORIZON VEILS
// ============================================================================
function makeAct1NeonAtmoMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uAspect: { value: 1.7 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uBeatPos: { value: 0 },
      uPhase: { value: 0 },
      uNeonA: { value: new THREE.Color(0x28e5a8) },
      uNeonB: { value: new THREE.Color(0xf6b848) },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uAspect;
      uniform float uKick;
      uniform float uSnare;
      uniform float uBeatPos;
      uniform float uPhase;
      uniform vec3 uNeonA;
      uniform vec3 uNeonB;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.04 + vec2(11.3, 6.7); a *= 0.5; }
        return v;
      }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        vec2 uv = vUv;
        float c1 = fbm(vec2(uv.x * 2.8 - uTime * 0.048, uv.y * 2.4 + uTime * 0.014));
        float c2 = fbm(vec2(uv.x * 4.6 + uTime * 0.038 + c1 * 1.2, uv.y * 3.6 - uTime * 0.022));
        float cloudRidge = smoothstep(0.42, 0.84, c2) * smoothstep(0.14, 0.46, uv.y);

        vec3 col = vec3(0.0);

        // Crepuscular backlit volumetric light rays radiating softly around the sunset horizon & clouds
        vec2 rayOrig = (uv - vec2(0.5, 0.24)) * vec2(uAspect, 1.0);
        float ang = atan(rayOrig.y, rayOrig.x);
        float rayEnv = smoothstep(0.12, 0.44, uv.y) * smoothstep(1.0, 0.65, uv.y);

        if (uPhase < 0.5) {
          float rays = pow(0.5 + 0.5 * sin(ang * 5.0 + uTime * 0.25 + c1 * 1.4), 3.0) * rayEnv;
          col += mix(uNeonB, uNeonA, 0.38) * rays * (0.16 + uKick * 0.22);
        } else if (uPhase < 1.5) {
          float sweep = exp(-pow((uv.x - (0.5 + sin(uTime * 0.35) * 0.32) - (uv.y - 0.5) * 0.35) / 0.14, 2.0)) * rayEnv;
          col += uNeonA * sweep * (0.18 + uKick * 0.22) * (0.5 + cloudRidge);
        } else if (uPhase < 2.5) {
          float leftWash = smoothstep(0.55, 0.05, uv.x) * (0.45 + cloudRidge * 0.9);
          float rightWash = smoothstep(0.45, 0.95, uv.x) * (0.45 + cloudRidge * 0.9);
          col += uNeonA * leftWash * (0.12 + uKick * 0.18);
          col += uNeonB * rightWash * (0.12 + uSnare * 0.18);
        } else {
          float crest = smoothstep(0.44, 0.86, c2) * smoothstep(0.18, 0.55, uv.y);
          col += mix(uNeonA, uNeonB, 0.5 + 0.5 * sin(uv.x * 4.0 + uTime * 0.5)) * crest * (0.24 + uKick * 0.22);
        }

        col += mix(uNeonA, uNeonB, 0.5 + 0.5 * sin(uTime * 0.4 + c1 * 3.0)) * cloudRidge * (0.14 + uKick * 0.14);
        float horGlow = exp(-abs(uv.y - 0.235) * 115.0) * smoothstep(0.04, 0.28, uv.x) * smoothstep(0.96, 0.72, uv.x);
        col += mix(uNeonB, vec3(1.0, 0.94, 0.82), 0.45) * horGlow * (0.22 + uKick * 0.34);

        float alpha = clamp(length(col) * 0.90, 0.0, 0.72) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

// ============================================================================
// ACT 2 SHADERS — FULL-BLEED 16:9 LIVING OIL-PAINTED KOD MURAL + PAINTED KIDS!
// ============================================================================
function makeKodMuralMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1.7 },
      uTexAspect: { value: 1536 / 864 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uBeatPos: { value: 0 },
      uPhase: { value: 0 },
      uCamOffset: { value: new THREE.Vector2(0, 0) },
      uCamZoom: { value: 1.04 },
      uNeonA: { value: new THREE.Color(0x28e596) },
      uNeonB: { value: new THREE.Color(0x36dcff) },
      uSpotX: { value: 0.5 },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uAspect;
      uniform float uTexAspect;
      uniform float uKick;
      uniform float uSnare;
      uniform float uBeatPos;
      uniform float uPhase;
      uniform vec2 uCamOffset;
      uniform float uCamZoom;
      uniform vec3 uNeonA;
      uniform vec3 uNeonB;
      uniform float uSpotX;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(7.3, 4.1); a *= 0.5; }
        return v;
      }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        // Clean cover-fit mapping of 16:9 widescreen mural into any desktop or mobile window aspect!
        vec2 centered = vUv - 0.5;
        if (uAspect > uTexAspect) {
          centered.y *= uTexAspect / max(0.01, uAspect);
        } else {
          centered.x *= uAspect / max(0.01, uTexAspect);
        }
        // Subtle 35mm cinema breathing dolly & whisper-soft camera pan
        vec2 mUv = centered / max(0.5, uCamZoom) + 0.5 + uCamOffset;

        // Protect King Cole's face, crown, hand & cascading skulls 100% razor-sharp!
        // Animate ONLY the outer painted crimson-violet storm sky & sweeping cloak folds!
        float dKingCore = length((mUv - vec2(0.495, 0.62)) * vec2(2.3, 1.8));
        float dSkullSpine = length((mUv - vec2(0.505, 0.34)) * vec2(4.2, 2.2));
        float heroProtect = clamp(smoothstep(0.54, 0.24, dKingCore) + smoothstep(0.48, 0.22, dSkullSpine), 0.0, 1.0);

        // 1. Living swirling oil-painted storm clouds strictly in the outer sky!
        float skyZone = smoothstep(0.24, 0.52, mUv.y) * (1.0 - heroProtect);
        float cFlow1 = fbm(mUv * vec2(3.8, 2.8) - vec2(uTime * 0.065, uTime * 0.035)) - 0.5;
        float cFlow2 = fbm(mUv * vec2(5.2, 4.0) + vec2(uTime * 0.045, -uTime * 0.055)) - 0.5;
        vec2 advect = vec2(cFlow1, cFlow2) * 0.018 * skyZone;

        // 2. Gentle velvet breeze ripple across the wide sweeping lower-left & lower-right royal cape!
        float capeZone = smoothstep(0.44, 0.06, mUv.y) * smoothstep(0.14, 0.34, abs(mUv.x - 0.50)) * (1.0 - heroProtect);
        advect.y += sin(mUv.x * 16.0 - uTime * 1.45) * 0.0065 * capeZone;
        advect.x += cos(mUv.y * 12.0 + uTime * 1.10) * 0.0040 * capeZone;

        // 3. Flickering painterly crown-flame rise right above Cole's jeweled crown!
        float flameZone = smoothstep(0.76, 0.96, mUv.y) * smoothstep(0.24, 0.02, abs(mUv.x - 0.44));
        advect.x += sin(mUv.y * 28.0 - uTime * 3.8) * 0.0055 * flameZone;

        vec2 sampUv = clamp(mUv + advect, 0.002, 0.998);
        vec3 col = texture2D(uMap, sampUv).rgb;

        // 4. Rich cinema darkroom lighting & bioluminescent painting accents!
        float luma = dot(col, vec3(0.299, 0.587, 0.114));

        // Emerald crown gem glints & velvety fur breathe
        float greenness = smoothstep(0.08, 0.28, col.g - max(col.r, col.b) * 0.90);
        float crownMask = smoothstep(0.66, 0.84, mUv.y) * smoothstep(0.22, 0.04, abs(mUv.x - 0.46));
        float gemGlint = pow(0.5 + 0.5 * sin(mUv.x * 52.0 - uTime * 4.8), 4.0) * crownMask;
        col += vec3(0.14, 0.92, 0.54) * greenness * (0.04 + uKick * 0.14 + gemGlint * 0.65);

        // Cascading bioluminescent electric-cyan wave descending through the painted skulls!
        float cyanMask = smoothstep(0.05, 0.30, col.b + col.g - col.r * 1.15) * smoothstep(0.20, 0.04, abs(mUv.x - 0.505)) * smoothstep(0.55, 0.18, mUv.y);
        float skullWave = 0.5 + 0.5 * sin(mUv.y * 18.0 + uBeatPos * 3.14159);
        col += vec3(0.14, 0.92, 1.00) * cyanMask * (0.16 + skullWave * 0.28 + uSnare * 0.42);

        // Warm ember breathe inside the fiery crown aura
        col += vec3(1.0, 0.48, 0.10) * flameZone * smoothstep(0.40, 0.90, luma) * (0.10 + uKick * 0.22);

        // 5. SUBTLE CINEMATIC VOLUMETRIC LIGHT SHAFTS & COLOR-GRADE SHIFTS (NO CHEESY STRIPES / CIRCLES!)
        vec2 p = vUv;
        float mistTex = fbm(vec2(p.x * 3.2 - uTime * 0.05, p.y * 2.5 + uTime * 0.02));
        if (uPhase < 0.5) {
          // Phase 0: Slanted golden-emerald cathedral light shafts piercing the storm clouds from upper left
          float shaft1 = exp(-pow((p.x - 0.22 - (1.0 - p.y) * 0.34 + sin(uTime * 0.32) * 0.04) / 0.11, 2.0));
          float shaft2 = exp(-pow((p.x - 0.74 + (1.0 - p.y) * 0.28 - cos(uTime * 0.28) * 0.04) / 0.12, 2.0));
          col += mix(vec3(1.0, 0.55, 0.22), uNeonA, 0.38) * shaft1 * (0.10 + uKick * 0.12) * (0.55 + mistTex * 0.7);
          col += uNeonB * shaft2 * (0.09 + uSnare * 0.12) * (0.55 + mistTex * 0.7);
        } else if (uPhase < 1.5) {
          // Phase 1: Dramatic split chiaroscuro side-key sweeping gently across the painted clouds
          float bal = 0.5 + 0.5 * sin(uBeatPos * 0.7854);
          col += uNeonA * smoothstep(0.62, 0.04, p.x) * bal * (0.14 + uKick * 0.14) * (0.4 + mistTex * 0.8);
          col += uNeonB * smoothstep(0.38, 0.96, p.x) * (1.0 - bal) * (0.14 + uSnare * 0.14) * (0.4 + mistTex * 0.8);
        } else if (uPhase < 2.5) {
          // Phase 2: Subtle backlit emerald/cyan nimbus swelling behind King Cole's silhouette
          float halo = exp(-length((mUv - vec2(0.495, 0.64)) * vec2(2.2, 2.0)) * 2.2) * (1.0 - heroProtect * 0.65);
          col += mix(uNeonA, uNeonB, 0.5 + 0.5 * sin(uTime * 0.8)) * halo * (0.20 + uKick * 0.24);
        } else {
          // Phase 3: Slow upward luminous cloud-glow lift syncing to the 85 BPM crescendo
          float liftBand = exp(-pow((p.y - fract(uBeatPos * 0.125)) / 0.18, 2.0)) * (0.45 + mistTex * 0.9);
          col += mix(uNeonA, uNeonB, 0.45) * liftBand * (0.13 + uSnare * 0.14);
        }

        // Soft glowing rim pool behind the currently spotlighted kid at bottom center
        float kidBackGlow = exp(-length((vUv - vec2(uSpotX, 0.18)) * vec2(uAspect * 1.15, 1.65)) * 2.6);
        col += mix(uNeonA, uNeonB, 0.5) * kidBackGlow * (0.14 + uSnare * 0.16);

        // Deep dramatic cinema edge vignette fusing the oil mural smoothly into our dark matte-black curtains!
        float edgeVig = smoothstep(0.38, 1.05, length((vUv - vec2(0.5, 0.48)) * vec2(1.12, 1.06)));
        col *= (1.0 - edgeVig * 0.48);

        // Fine unified 35mm oil-canvas grain
        float grain = (hash(floor(vUv * vec2(340.0, 220.0)) + floor(uTime * 24.0) * 17.1) - 0.5) * 0.026;
        col += vec3(grain);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// Soft grounded oil-painted shadow cast by each animated KOD kid onto King Cole's dark velvet cloak behind them!
function makeKodKidShadowMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        float a = 0.0;
        for (int dx = -1; dx <= 1; dx++) {
          for (int dy = -1; dy <= 1; dy++) {
            a += texture2D(uMap, clamp(vUv + vec2(float(dx) * 0.032, float(dy) * 0.032), 0.0, 1.0)).a;
          }
        }
        a /= 9.0;
        float alpha = a * 0.54 * uOpacity;
        if (alpha < 0.006) discard;
        gl_FragColor = vec4(0.028, 0.008, 0.055, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// Painterly darkroom-matched material for each high-res oil-painted KOD kid!
// Smooth bottom cloak dissolve + matched oil lighting + subtle living internal micro-sway + neon rim-key!
function makeKodKidMaterial(tex, accentHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uSpot: { value: 0 },
      uPhaseSeed: { value: 0 },
      uAccent: { value: new THREE.Color(accentHex) },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uKick;
      uniform float uSnare;
      uniform float uSpot;
      uniform float uPhaseSeed;
      uniform vec3 uAccent;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        // Delicate organic upper-head / hair breathing deformation inside the oil painting (prevents rigid cutout feel!)
        vec2 uv = vUv;
        float topFlex = smoothstep(0.28, 0.92, uv.y);
        uv.x += sin(uTime * 1.9 + uPhaseSeed + uv.y * 2.8) * 0.0065 * topFlex;
        uv.y += cos(uTime * 2.2 + uPhaseSeed) * 0.0045 * topFlex;
        if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998) discard;

        vec4 s = texture2D(uMap, uv);
        if (s.a < 0.02) discard;

        // Match exact darkroom velvet oil-painting tone of the 16:9 KOD mural!
        vec3 col = pow(max(s.rgb, vec3(0.001)), vec3(1.06)) * vec3(0.95, 0.92, 0.94);

        // Warm crimson-indigo cloak bounce from below + subtle darkroom chiaroscuro depth
        float lowerMix = smoothstep(0.36, 0.0, vUv.y);
        col = mix(col, col * vec3(0.76, 0.44, 0.62) + vec3(0.04, 0.006, 0.03), lowerMix * 0.52);

        // Soft backlit edge light-wrap matching the sweeping crimson-neon storm sky!
        float aBlur = (
          texture2D(uMap, clamp(uv + vec2(-0.024, 0.0), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2( 0.024, 0.0), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2(0.0,  0.024), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2(0.0, -0.024), 0.0, 1.0)).a
        ) * 0.25;
        float rimWrap = clamp((1.0 - aBlur) * s.a, 0.0, 1.0);
        vec3 rimCol = mix(vec3(0.92, 0.22, 0.16), uAccent, 0.42 + uSpot * 0.45);
        col += rimCol * rimWrap * (0.28 + uSpot * 0.48 + uSnare * 0.24);

        // Expressive spotlight presence lift when this kid leads a bar/beat
        col *= (0.86 + uSpot * 0.22 + uKick * 0.05);
        col += uAccent * uSpot * smoothstep(0.30, 0.92, dot(col, vec3(0.3, 0.59, 0.11))) * (0.14 + uSnare * 0.14);

        // Unified 35mm oil-canvas grain
        float grain = (hash(floor(vUv * vec2(180.0, 220.0)) + floor(uTime * 24.0) * 17.1) - 0.5) * 0.026;
        col += vec3(grain);

        // Smooth organic bottom shoulder dissolve into Cole's royal-indigo velvet cloak (zero abrupt horizontal cut!)
        float botDissolve = smoothstep(0.0, 0.11, vUv.y);
        gl_FragColor = vec4(col, s.a * botDissolve * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// ACT 3 SHADER — TRUE 3D RAYCASTED PERSPECTIVE ROTATING WALNUT WOODEN CHAMBER!
//   • Real 3D vertical-slatted walnut architectural wall + deep beveled portal!
//   • Real 3D rotating rectangular wooden room (floor, ceiling skylight, left &
//     right slatted walls, recessed back corridor) rotating smoothly 360° in
//     genuine 3D perspective depth!
//   • Real 3D volumetric ceiling-skylight god-rays + drifting interior haze!
//   • Real 35mm party crowd (`jcole-room-crowd.webp`) projected in TRUE 3D
//     perspective onto the rotating floor, ceiling (upside-down zero-G!),
//     left wall, and right wall — rotating physically WITH the 3D architecture!
//   • Subtle luxury architectural LED cove strips tucked into the 3D wood seams!
// ============================================================================
function makeTrue3DRotatingRoomMaterial(crowdTex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCrowdMap: { value: crowdTex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1.7 },
      uAngle: { value: 0 },
      uCamYaw: { value: 0 },
      uCamPitch: { value: 0 },
      uCamPush: { value: 0 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uBeatPos: { value: 0 },
      uPhase: { value: 0 },
      uNeonA: { value: new THREE.Color(0x28e5b8) },
      uNeonB: { value: new THREE.Color(0xf6b048) },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uCrowdMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uAspect;
      uniform float uAngle;
      uniform float uCamYaw;
      uniform float uCamPitch;
      uniform float uCamPush;
      uniform float uKick;
      uniform float uSnare;
      uniform float uBeatPos;
      uniform float uPhase;
      uniform vec3 uNeonA;
      uniform vec3 uNeonB;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.04 + vec2(7.3, 5.1); a *= 0.5; }
        return v;
      }

      // Authentic warm American-walnut vertical-slatted architectural wood paneling!
      vec3 walnutSlats(vec2 p, float plankFreq) {
        float colIdx = floor(p.x * plankFreq);
        float f = fract(p.x * plankFreq);
        // Subtle crisp V-groove shadow between vertical walnut planks + bevel highlight
        float groove = smoothstep(0.0, 0.075, f) * smoothstep(1.0, 0.925, f);
        float bevelLit = smoothstep(0.07, 0.16, f) * smoothstep(0.32, 0.16, f) * 0.10;
        float plankTint = 0.84 + 0.30 * hash(vec2(colIdx, 13.7));
        // Fine elongated vertical wood-grain fibers
        float grain = fbm(vec2(p.x * plankFreq * 1.8 + colIdx * 3.1, p.y * 2.2 + hash(vec2(colIdx, 5.2)) * 8.0));
        float fineFiber = noise(vec2(p.x * plankFreq * 14.0, p.y * 5.0));
        vec3 darkWalnut = vec3(0.24, 0.125, 0.058);
        vec3 warmWalnut = vec3(0.56, 0.325, 0.165);
        vec3 wood = mix(darkWalnut, warmWalnut, clamp(grain * 0.78 + fineFiber * 0.22, 0.0, 1.0));
        wood *= plankTint * (0.28 + 0.72 * groove) + bevelLit;
        return wood;
      }

      // Project a 35mm party crowd card standing on one of the rotating 3D surfaces!
      void compositeCrowdPlane(
        inout vec3 col, inout float hitT,
        vec3 roR, vec3 rdR, float zPlane,
        vec2 origin2D, vec2 rightDir, vec2 upDir,
        float cardW, float cardH, float uStart, float uSpan,
        float vibeShift, vec3 skyPos, vec3 neonCove, float flipX
      ) {
        if (abs(rdR.z) < 0.0001) return;
        float tP = (zPlane - roR.z) / rdR.z;
        if (tP <= 0.12 || tP >= hitT) return;

        vec3 hp = roR + rdR * tP;
        vec2 rel = hp.xy - origin2D;
        float lx = dot(rel, rightDir);
        float ly = dot(rel, upDir);

        // Subtle fluid 85 BPM shoulder/head groove on the partygoers inside the room
        float sway = sin(uBeatPos * 1.5708 + vibeShift) * 0.022 * smoothstep(0.15, 0.85, ly / cardH);
        float uNorm = (lx - sway) / cardW + 0.5;
        float vNorm = ly / cardH;
        if (uNorm < 0.0 || uNorm > 1.0 || vNorm < 0.0 || vNorm > 1.0) return;

        float uSamp = uStart + (flipX > 0.5 ? (1.0 - uNorm) : uNorm) * uSpan;
        vec4 cS = texture2D(uCrowdMap, vec2(clamp(uSamp, 0.002, 0.998), clamp(vNorm, 0.002, 0.998)));
        if (cS.a < 0.05) return;

        // Authentic moody low-key 35mm lighting inside the warm walnut room!
        float dSky = length(hp - skyPos);
        float skyAtt = 1.0 / (0.55 + dSky * dSky * 0.42);
        // Slightly lower key than foreground J. Cole so depth hierarchy is 100% photographic!
        vec3 lit = pow(max(cS.rgb, vec3(0.001)), vec3(1.16)) * vec3(0.68, 0.56, 0.44);
        lit *= (0.48 + 0.88 * skyAtt);

        // Subtle warm skylight + architectural neon rim along their shoulders/heads!
        float headZone = smoothstep(0.45, 0.96, vNorm);
        lit += mix(vec3(1.0, 0.78, 0.48), neonCove, 0.30) * headZone * skyAtt * (0.20 + uKick * 0.16);

        // Soft 3D atmospheric room haze blending deeper figures naturally into the walnut corridor
        float fog = clamp((zPlane - 0.65) / 3.4, 0.0, 0.58);
        vec3 roomFog = vec3(0.16, 0.092, 0.048) + neonCove * 0.04;
        lit = mix(lit, roomFog, fog);

        col = mix(col, lit, cS.a);
        if (cS.a > 0.75) hitT = tP;
      }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        // Screen coordinates normalized cleanly for BOTH desktop widescreen & portrait mobile!
        vec2 sc = (vUv - 0.5) * 2.0;
        vec2 p = vec2(sc.x * uAspect, sc.y);

        // Responsive portal opening proportions matching the iconic reference still
        float isPort = step(uAspect, 0.95);
        float portW = mix(min(uAspect * 0.62, 1.06), uAspect * 0.74, isPort);
        float portH = mix(0.62, 0.60, isPort);
        float portCy = mix(0.02, 0.06, isPort);

        // 3D Camera ray looking cleanly through the wooden portal wall (z = 0) into the rotating 3D room!
        vec3 ro = vec3(uCamYaw * 0.10, portCy + uCamPitch * 0.06, -1.78 + uCamPush * 0.12);
        vec3 rd = normalize(vec3(p.x - uCamYaw * 0.06, p.y - portCy - uCamPitch * 0.04, 1.72));

        // 1. Intersect front outer wooden wall at z = 0.0
        float tFront = (0.0 - ro.z) / rd.z;
        vec3 hitFront = ro + rd * tFront;
        vec2 relF = hitFront.xy - vec2(0.0, portCy);
        bool inAperture = (abs(relF.x) < portW && abs(relF.y) < portH);

        // Architectural indirect cove accent color (tastefully muted cinema warmth/emerald/crimson!)
        vec3 coveCol = mix(uNeonA, uNeonB, 0.42 + 0.32 * sin(uBeatPos * 0.3927));

        vec3 col = vec3(0.0);

        if (!inAperture) {
          // =================================================================
          // OUTER STATIC VERTICAL-SLATTED AMERICAN WALNUT PORTAL WALL!
          // =================================================================
          vec3 wood = walnutSlats(hitFront.xy, 6.4);
          // Overhead warm tungsten wall sconce falloff (just like the reference photo!)
          float topSpot = exp(-length((hitFront.xy - vec2(0.0, portCy + portH + 0.32)) * vec2(0.68, 1.15)) * 1.45);
          // Warm ambient light spilling gently outward from the glowing room aperture onto the wood wall!
          vec2 dBox = max(abs(relF) - vec2(portW, portH), vec2(0.0));
          float sdEdge = length(dBox);
          float rimSpill = exp(-sdEdge * 6.5);
          float hairline = exp(-sdEdge * 95.0);

          col = wood * (0.48 + topSpot * 0.85 + rimSpill * (0.34 + uKick * 0.10));
          // Subtle architectural indirect neon spill kissing the inner chamfer of the wooden opening
          col += coveCol * (hairline * (0.30 + uKick * 0.28) + rimSpill * (0.06 + uSnare * 0.06));
          // Subtle outer edge cinema vignette meeting the matte-black studio curtains seamlessly
          float outVig = smoothstep(0.45, 1.25, length(sc * vec2(0.88, 0.92)));
          col *= (1.0 - outVig * 0.48);
        } else {
          // =================================================================
          // INSIDE THE APERTURE: CHECK 3D BEVELED PORTAL JAMB (z in [0, 0.34])
          // =================================================================
          float jambDepth = 0.34;
          float tJamb = 1e6;
          int jambFace = -1; // 0=L, 1=R, 2=Bot, 3=Top
          if (rd.x < -0.0001) { float t = (-portW - ro.x) / rd.x; float z = ro.z + rd.z * t; if (z > 0.0 && z < jambDepth && t < tJamb) { tJamb = t; jambFace = 0; } }
          if (rd.x >  0.0001) { float t = ( portW - ro.x) / rd.x; float z = ro.z + rd.z * t; if (z > 0.0 && z < jambDepth && t < tJamb) { tJamb = t; jambFace = 1; } }
          if (rd.y < -0.0001) { float t = (portCy - portH - ro.y) / rd.y; float z = ro.z + rd.z * t; if (z > 0.0 && z < jambDepth && t < tJamb) { tJamb = t; jambFace = 2; } }
          if (rd.y >  0.0001) { float t = (portCy + portH - ro.y) / rd.y; float z = ro.z + rd.z * t; if (z > 0.0 && z < jambDepth && t < tJamb) { tJamb = t; jambFace = 3; } }

          if (jambFace >= 0) {
            vec3 hj = ro + rd * tJamb;
            vec2 jUv = (jambFace < 2) ? vec2(hj.z * 1.4, hj.y) : vec2(hj.x, hj.z * 1.4);
            vec3 woodJ = walnutSlats(jUv, 5.2);
            // Bottom sill catches brightest warm overhead skylight from inside the rotating room; top underside is darker!
            float faceShade = (jambFace == 2) ? 1.18 : (jambFace == 3) ? 0.44 : 0.76;
            float depthGlow = smoothstep(0.0, jambDepth, hj.z);
            float innerLip = exp(-abs(hj.z - jambDepth) * 28.0);
            col = woodJ * faceShade * (0.58 + 0.56 * depthGlow);
            // Sleek architectural LED cove strip tucked right along the recessed back seam of the wooden portal!
            col += coveCol * innerLip * (0.34 + uKick * 0.34 + uSnare * 0.20);
          } else {
            // ===============================================================
            // TRUE 3D ROTATING WALNUT WOODEN CHAMBER (z in [0.34, 3.85])!!
            // ===============================================================
            float c = cos(uAngle);
            float s = sin(uAngle);
            mat2 rotZ = mat2(c, -s, s, c);

            vec3 roR = vec3(rotZ * (ro.xy - vec2(0.0, portCy)), ro.z);
            vec3 rdR = vec3(rotZ * rd.xy, rd.z);

            // True 3D room inner dimensions (wide square-ish luxury walnut studio hall)
            float rW = 1.24;
            float rH = 1.06;
            float rBack = 3.75;

            // Analytical ray-box intersection with all 5 interior 3D walls!
            float tHit = 1e6;
            int hitFace = 4; // 0=Left, 1=Right, 2=Floor, 3=Ceiling, 4=BackWall
            vec3 nrm = vec3(0.0, 0.0, -1.0);

            if (rdR.x < -0.0001) { float t = (-rW - roR.x) / rdR.x; if (t > 0.0 && t < tHit) { tHit = t; hitFace = 0; nrm = vec3( 1.0, 0.0, 0.0); } }
            if (rdR.x >  0.0001) { float t = ( rW - roR.x) / rdR.x; if (t > 0.0 && t < tHit) { tHit = t; hitFace = 1; nrm = vec3(-1.0, 0.0, 0.0); } }
            if (rdR.y < -0.0001) { float t = (-rH - roR.y) / rdR.y; if (t > 0.0 && t < tHit) { tHit = t; hitFace = 2; nrm = vec3( 0.0, 1.0, 0.0); } }
            if (rdR.y >  0.0001) { float t = ( rH - roR.y) / rdR.y; if (t > 0.0 && t < tHit) { tHit = t; hitFace = 3; nrm = vec3( 0.0,-1.0, 0.0); } }
            if (rdR.z >  0.0001) { float t = (rBack - roR.z) / rdR.z; if (t > 0.0 && t < tHit) { tHit = t; hitFace = 4; nrm = vec3( 0.0, 0.0,-1.0); } }

            vec3 hp = roR + rdR * tHit;
            vec3 skyPos = vec3(0.0, rH - 0.04, 1.88);
            vec3 toSky = skyPos - hp;
            float skyDist = length(toSky);
            vec3 skyDir = toSky / max(0.001, skyDist);
            float ndl = max(0.18, dot(nrm, skyDir));
            float skyAtt = 1.65 / (0.68 + skyDist * skyDist * 0.34);

            // Real 3D corner ambient occlusion along all room edge intersections!
            float aoX = smoothstep(0.0, 0.28, rW - abs(hp.x));
            float aoY = smoothstep(0.0, 0.28, rH - abs(hp.y));
            float aoZ = smoothstep(0.0, 0.42, rBack - hp.z);
            float cornerAO = 0.42 + 0.58 * (hitFace < 2 ? aoY * aoZ : hitFace < 4 ? aoX * aoZ : aoX * aoY);

            vec3 surfCol = vec3(0.0);
            float emitMask = 0.0;

            if (hitFace == 0 || hitFace == 1) {
              // Left & Right vertical-slatted walnut walls
              surfCol = walnutSlats(vec2(hp.z * 0.92, hp.y), 5.6);
            } else if (hitFace == 2) {
              // Polished warm concrete-oak studio floor (just like the cool-warm floor in the reference photo!)
              vec3 floorPlank = walnutSlats(vec2(hp.x, hp.z * 0.8), 4.2);
              float floorTone = fbm(hp.xz * 2.2);
              surfCol = mix(vec3(0.28, 0.25, 0.23), floorPlank * 0.88, 0.46 + 0.20 * floorTone);
              // Soft glossy reflection of the overhead glowing ceiling skylight on the floor!
              float refl = exp(-length((hp.xz - vec2(0.0, 1.88)) * vec2(1.4, 1.1)) * 1.4);
              surfCol += vec3(0.55, 0.42, 0.26) * refl * (0.35 + uKick * 0.16);
            } else if (hitFace == 3) {
              // Ceiling: warm slatted wood with the ICONIC GLOWING RECESSED SKYLIGHT PANEL!
              surfCol = walnutSlats(vec2(hp.x, hp.z * 0.85), 5.2);
              vec2 skD = abs(hp.xz - vec2(0.0, 1.88)) - vec2(0.32, 0.46);
              float skSdf = max(skD.x, skD.y);
              float skPanel = 1.0 - smoothstep(-0.02, 0.02, skSdf);
              float skHalo = exp(-max(0.0, skSdf) * 5.2);
              vec3 skyLightCol = mix(vec3(1.0, 0.93, 0.78), coveCol, 0.16);
              surfCol = mix(surfCol * 0.72, skyLightCol * (1.28 + uKick * 0.22), skPanel);
              surfCol += skyLightCol * skHalo * (0.35 + uKick * 0.18) * (1.0 - skPanel);
              emitMask = skPanel;
            } else {
              // Recessed Back Walnut Corridor Wall with deeper moody alcove doorway!
              surfCol = walnutSlats(hp.xy, 6.2);
              bool inDoor = (abs(hp.x) < 0.46 && hp.y < 0.56);
              if (inDoor) {
                // Deeper dimly lit walnut corridor behind the party
                vec3 deepWall = walnutSlats(hp.xy * 1.35 + vec2(0.18, 0.0), 6.0) * 0.44;
                float doorRim = exp(-min(0.46 - abs(hp.x), 0.56 - hp.y) * 16.0);
                surfCol = deepWall + coveCol * doorRim * (0.18 + uSnare * 0.18);
              }
            }

            // Physically motivated 3D tungsten skylight + subtle architectural LED cove lighting along ceiling/floor corners!
            vec3 lightCol = vec3(1.0, 0.80, 0.56) * (ndl * skyAtt * 0.82 + 0.20);
            col = mix(surfCol * lightCol * cornerAO, surfCol, emitMask);

            // Recessed architectural LED cove light running cleanly along the 4 longitudinal 3D room corners!
            float cornerStrip = exp(-(rW - abs(hp.x)) * 18.0) * exp(-(rH - abs(hp.y)) * 18.0);
            float backSeam = exp(-(rBack - hp.z) * 14.0) * (exp(-(rW - abs(hp.x)) * 12.0) + exp(-(rH - abs(hp.y)) * 12.0));
            float coveWave = 0.55 + 0.45 * sin(hp.z * 2.4 - uBeatPos * 1.5708);
            col += coveCol * (cornerStrip * (0.48 + uKick * 0.42) * coveWave + backSeam * (0.24 + uSnare * 0.24));

            // 4-Mode subtle evolving architectural interior light accent (zero disco cheese!)
            if (uPhase < 0.5) {
              float wash = exp(-pow((hp.z - (1.8 + sin(uTime * 0.7) * 0.9)) / 0.65, 2.0));
              col += coveCol * wash * (0.08 + uKick * 0.10) * (1.0 - emitMask);
            } else if (uPhase < 1.5) {
              float lr = mix(smoothstep(0.2, -0.9, hp.x), smoothstep(-0.2, 0.9, hp.x), 0.5 + 0.5 * sin(uBeatPos * 0.7854));
              col += coveCol * lr * (0.10 + uSnare * 0.12) * (1.0 - emitMask);
            } else if (uPhase < 2.5) {
              float barStrip = pow(0.5 + 0.5 * sin(hp.z * 6.5 - uBeatPos * 1.5708), 4.0);
              col += mix(uNeonA, uNeonB, 0.5) * barStrip * (0.09 + uKick * 0.10) * (1.0 - emitMask);
            } else {
              col += uNeonB * (0.06 + uKick * 0.12) * skyAtt * (1.0 - emitMask);
            }

            // ===============================================================
            // COMPOSITE REAL 35MM PARTY CROWD IN TRUE 3D PERSPECTIVE ON ALL 4 ROTATING WALLS!
            //   Spaced naturally (2-3 distinct figures per surface) so open walnut walls,
            //   back corridor doorway & glowing skylight breathe cleanly between them!
            // ===============================================================
            float crowdT = tHit;
            // 1. Right Wall sideways duo (z = 2.62, standing perpendicular to Right Wall)
            compositeCrowdPlane(col, crowdT, roR, rdR, 2.62,
              vec2(rW, -0.18), vec2(0.0, 1.0), vec2(-1.0, 0.0),
              0.92, 0.94, 0.66, 0.34, 1.4, skyPos, coveCol, 0.0);
            // 2. Left Wall sideways duo (z = 2.34, standing perpendicular to Left Wall)
            compositeCrowdPlane(col, crowdT, roR, rdR, 2.34,
              vec2(-rW, 0.14), vec2(0.0, -1.0), vec2(1.0, 0.0),
              0.94, 0.96, 0.0, 0.34, 2.8, skyPos, coveCol, 1.0);
            // 3. Floor Left & Right party groups (z = 2.15, leaving center doorway clear behind J. Cole!)
            compositeCrowdPlane(col, crowdT, roR, rdR, 2.15,
              vec2(-0.62, -rH), vec2(1.0, 0.0), vec2(0.0, 1.0),
              0.92, 0.98, 0.0, 0.34, 0.0, skyPos, coveCol, 0.0);
            compositeCrowdPlane(col, crowdT, roR, rdR, 2.24,
              vec2(0.64, -rH), vec2(1.0, 0.0), vec2(0.0, 1.0),
              0.90, 0.96, 0.66, 0.34, 1.9, skyPos, coveCol, 0.0);
            // 4. Ceiling Zero-Gravity Trio (z = 1.80, hanging UPSIDE-DOWN from Ceiling flanking skylight!)
            compositeCrowdPlane(col, crowdT, roR, rdR, 1.80,
              vec2(0.18, rH), vec2(-1.0, 0.0), vec2(0.0, -1.0),
              1.32, 0.96, 0.33, 0.48, 3.14, skyPos, coveCol, 0.0);

            // ===============================================================
            // TRUE 3D VOLUMETRIC SKYLIGHT GOD-RAY & DRIFTING cLOUDs HAZE!
            // ===============================================================
            // Sample 4 points along the ray inside the 3D chamber to integrate real volumetric light shaft + mist!
            vec3 volAcc = vec3(0.0);
            float tMinV = max(0.36, (0.36 - roR.z) / max(0.05, rdR.z));
            float tMaxV = min(crowdT, 3.6);
            if (tMaxV > tMinV) {
              for (int i = 0; i < 4; i++) {
                float fi = (float(i) + 0.5) / 4.0;
                vec3 vp = roR + rdR * mix(tMinV, tMaxV, fi);
                float dropY = clamp(rH - vp.y, 0.0, 2.2);
                float coneR = 0.28 + dropY * 0.42;
                float inCone = exp(-dot(vp.xz - vec2(0.0, 1.88), vp.xz - vec2(0.0, 1.88)) / (coneR * coneR));
                float haze = fbm(vec2(vp.x * 1.4 - uTime * 0.09, vp.y * 1.2 + vp.z * 0.8 + uTime * 0.04));
                float cloudWisp = smoothstep(0.32, 0.84, haze);
                vec3 shaftCol = mix(vec3(1.0, 0.82, 0.54), coveCol, 0.28);
                volAcc += shaftCol * inCone * (0.28 + cloudWisp * 0.95) * (0.062 + uKick * 0.032);
              }
            }
            col += volAcc;

            // Warm moody cinema depth fog inside the rotating chamber
            float chamberVig = smoothstep(0.45, 1.28, length(relF / vec2(portW, portH)));
            col *= (1.0 - chamberVig * 0.22);
          }
        }

        // Authentic 35mm Kodak film grain & subtle warm halation
        float grain = (hash(floor(vUv * vec2(340.0, 220.0)) + floor(uTime * 24.0) * 13.7) - 0.5) * 0.024;
        col += vec3(grain);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// Soft physically grounded 3D contact shadow cast by Real J. Cole onto the static walnut sill behind him!
function makeHeroContactShadowMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        float a = 0.0;
        for (int dx = -1; dx <= 1; dx++) {
          for (int dy = -1; dy <= 1; dy++) {
            a += texture2D(uMap, clamp(vUv + vec2(float(dx) * 0.026, float(dy) * 0.024), 0.0, 1.0)).a;
          }
        }
        a /= 9.0;
        float lowerW = smoothstep(0.84, 0.10, vUv.y);
        float shAlpha = a * (0.28 + lowerW * 0.36) * uOpacity;
        if (shAlpha < 0.005) discard;
        gl_FragColor = vec4(0.020, 0.009, 0.004, shAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// 35mm Cinema-Matched Material for Razor-Crisp Restored Real J. Cole (`jcole-room-hero.webp`)
// Live 3D directional skylight bounce + walnut shadow-floor match + organic breathing micro-flex!
function makeRealHeroMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uKick: { value: 0 },
      uSnare: { value: 0 },
      uRimAngle: { value: 0 },
      uNeonA: { value: new THREE.Color(0x28e5b8) },
      uNeonB: { value: new THREE.Color(0xf6b048) },
      uWinHalfW: { value: 2.0 },
      uSillY: { value: -1.0 },
      uWinTopY: { value: 1.5 },
    },
    vertexShader: WORLD_CLIP_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uKick;
      uniform float uSnare;
      uniform float uRimAngle;
      uniform vec3 uNeonA;
      uniform vec3 uNeonB;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        if (uOpacity < 0.004) discard;
        if (abs(vWorldPos.x) > uWinHalfW || vWorldPos.y < uSillY || vWorldPos.y > uWinTopY) discard;

        // Whisper-subtle organic breathing & head micro-sway so J. Cole feels truly filmed on 35mm!
        vec2 uv = vUv;
        float headFlex = smoothstep(0.54, 0.92, uv.y);
        uv.x += sin(uTime * 1.15) * 0.0028 * headFlex;
        uv.y += sin(uTime * 1.65) * 0.0020 * headFlex;

        vec4 s = texture2D(uMap, clamp(uv, 0.001, 0.999));
        if (s.a < 0.02) discard;

        // 1. Exact 35mm warm tungsten walnut-room cinema grade + crisp expressive facial key-light!
        vec3 col = pow(max(s.rgb, vec3(0.001)), vec3(1.02)) * vec3(1.02, 0.94, 0.84);
        col = max(col, vec3(0.026, 0.015, 0.009));
        // Natural warm overhead cinema key sculpting J. Cole's face, eyes & hands cleanly
        float faceKey = exp(-length((vUv - vec2(0.46, 0.77)) * vec2(2.8, 2.4)) * 2.1);
        float handKey = exp(-length((vUv - vec2(0.49, 0.25)) * vec2(2.6, 2.8)) * 2.2);
        col += vec3(0.11, 0.072, 0.042) * faceKey + vec3(0.05, 0.034, 0.020) * handKey;

        // 2. LIVE 3D ROTATING SKYLIGHT DIRECTIONAL RIM & WARM UPPER-BODY LIGHT-WRAP!
        //    Strictly confined to upper shoulders/locs overlapping the glowing portal (ZERO white outline on lower sleeves!)
        float aBlur = (
          texture2D(uMap, clamp(uv + vec2(-0.016, 0.0), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2( 0.016, 0.0), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2(0.0,  0.014), 0.0, 1.0)).a +
          texture2D(uMap, clamp(uv + vec2(0.0, -0.014), 0.0, 1.0)).a
        ) * 0.25;
        float upperRimMask = smoothstep(0.32, 0.78, vUv.y);
        float lightWrap = clamp((1.0 - aBlur) * s.a, 0.0, 1.0) * upperRimMask;

        // Skylight direction vector in screen space matches makeTrue3DRotatingRoomMaterial's rotZ!
        vec2 skyVec = vec2(sin(uRimAngle), cos(uRimAngle));
        vec2 fromCenter = normalize((vUv - vec2(0.48, 0.44)) + vec2(0.0001));
        float dirMatch = clamp(0.34 + dot(fromCenter, skyVec) * 0.72, 0.10, 1.0);

        vec3 skyRimCol = mix(vec3(0.96, 0.70, 0.40), uNeonA, 0.18);
        col += skyRimCol * lightWrap * dirMatch * (0.36 + uKick * 0.18 + uSnare * 0.14);
        float upperCatch = smoothstep(0.36, 0.96, vUv.y);
        col += mix(vec3(0.98, 0.76, 0.46), uNeonB, 0.18) * dirMatch * upperCatch * (0.065 + uKick * 0.055);

        // Matched 35mm Kodak film grain so J. Cole and the 3D room share ONE physical film strip!
        float grain = (hash(floor(vUv * vec2(260.0, 340.0)) + floor(uTime * 24.0) * 13.7) - 0.5) * 0.022;
        col += vec3(grain);

        float botFade = smoothstep(0.0, 0.018, vUv.y);
        gl_FragColor = vec4(col, s.a * botFade * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// MAIN CLASS: JColeScene
// ============================================================================
export class JColeScene {
  constructor(parentScene) {
    this.root = new THREE.Group()
    this.root.visible = false
    parentScene.add(this.root)

    this.act1Group = new THREE.Group()
    this.act2Group = new THREE.Group()
    this.act3Group = new THREE.Group()
    this.root.add(this.act1Group, this.act2Group, this.act3Group)

    this.active = false
    this.fade = 0
    this.elapsed = 0
    this.seqElapsed = 0
    this._lastMs = performance.now()
    this._debugTime = null
    this._lastSongSec = 0

    this.act1Mix = 1.0
    this.act2Mix = 0.0
    this.act3Mix = 0.0
    this.smoothBeat = 0

    this.winW = 4.0
    this.winH = 2.4
    this.sillY = -1.0
    this.winTopY = 1.4
    this.winHalfW = 2.0
    this.allWindowMats = []

    const loader = new THREE.TextureLoader()
    const loadTex = (src) => {
      const tex = loader.load(src)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.generateMipmaps = false
      return tex
    }

    this.tex = {
      kodMural: loadTex(kodMuralSrc),
      kodSkullsGhost: loadTex(kodSkullsGhostSrc),
      kodGirl: loadTex(kodGirlSrc),
      kodCup: loadTex(kodCupSrc),
      kodPill: loadTex(kodPillSrc),
      kodCap: loadTex(kodCapSrc),
      roomHero: loadTex(roomHeroSrc),
      roomCrowd: loadTex(roomCrowdSrc),
      mote: createGlowMoteTexture(),
      smoke: createSmokePuffTexture(),
    }

    this._buildAct1NeonClouds()
    this._buildAct2LivingKodMural()
    this._buildAct3True3DRotatingRoom()
    this._buildDualDepthClouds()
  }

  _buildDualDepthClouds() {
    this.midCloudsMat = makeLivingCloudsMaterial({ isForeground: false })
    this.allWindowMats.push(this.midCloudsMat)
    this.midCloudsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.midCloudsMat)
    this.midCloudsMesh.position.set(0, 0, -3.50)
    this.root.add(this.midCloudsMesh)

    this.fgCloudsMat = makeLivingCloudsMaterial({ isForeground: true })
    this.allWindowMats.push(this.fgCloudsMat)
    this.fgCloudsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.fgCloudsMat)
    this.fgCloudsMesh.position.set(0, 0, -2.92)
    this.root.add(this.fgCloudsMesh)
  }

  _buildAct1NeonClouds() {
    this.act1AtmoMat = makeAct1NeonAtmoMaterial()
    this.allWindowMats.push(this.act1AtmoMat)
    this.act1AtmoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.act1AtmoMat)
    this.act1AtmoMesh.position.set(0, 0, -3.56)
    this.act1Group.add(this.act1AtmoMesh)

    const moteGeo = new THREE.PlaneGeometry(1, 1)
    this.act1Motes = []
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.mote,
        color: i % 3 === 0 ? 0x28e5a8 : i % 3 === 1 ? 0xf6c25b : 0x62d6ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const mesh = new THREE.Mesh(moteGeo, mat)
      this.act1Group.add(mesh)
      this.act1Motes.push({
        mesh,
        mat,
        uX: ((i * 37.3 + 11) % 100) / 100 - 0.5,
        phase: i / 32,
        speed: 0.052 + (i % 7) * 0.014,
        size: 0.022 + (i % 4) * 0.010,
        z: i % 2 === 0 ? -3.48 : -3.02,
      })
    }
  }

  _buildAct2LivingKodMural() {
    // 1. Full-bleed 16:9 widescreen oil-painted KOD mural filling the panoramic window edge-to-edge!
    this.kodMuralMat = makeKodMuralMaterial(this.tex.kodMural)
    this.allWindowMats.push(this.kodMuralMat)
    this.kodMuralMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.kodMuralMat)
    this.kodMuralMesh.position.set(0, 0, -3.58)
    this.act2Group.add(this.kodMuralMesh)

    // 1b. Surreal Magenta-Violet-Crimson Mid-Depth Cloud Sea drifting BETWEEN King Cole's cloak & the floating kids!
    this.kodMidCloudsMat = makeLivingCloudsMaterial({ isForeground: false })
    this.kodMidCloudsMat.uniforms.uForeground.value = 2.0
    this.allWindowMats.push(this.kodMidCloudsMat)
    this.kodMidCloudsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.kodMidCloudsMat)
    this.kodMidCloudsMesh.position.set(0, 0, -3.30)
    this.act2Group.add(this.kodMidCloudsMesh)

    // 2. Ethereal rising cyan spectral skull vapor drifting lazily up from Cole's cloak on snares!
    this.kodSkullGhostMat = new THREE.MeshBasicMaterial({
      map: this.tex.kodSkullsGhost,
      color: 0x52ecff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.kodSkullGhostMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.kodSkullGhostMat)
    this.kodSkullGhostMesh.position.set(0, 0, -3.38)
    this.act2Group.add(this.kodSkullGhostMesh)

    // 3. The 4 crisp high-res oil-painted KOD kids riding & drifting organically through the surreal cloud sea!
    //    Pill kid lifted cleanly so his iconic wide eyes & tongue are 100% unobstructed above the red-cap boy!
    const kidSpecs = [
      { key: 'pill', tex: this.tex.kodPill, asp: 414 / 460, xFrac: 0.095, yFrac: 0.215, hFrac: 0.245, z: -3.24, accent: 0x3ce4ff, seed: 2.1 },
      { key: 'girl', tex: this.tex.kodGirl, asp: 417 / 460, xFrac: -0.145, yFrac: 0.032, hFrac: 0.285, z: -3.18, accent: 0xff52c8, seed: 0.0 },
      { key: 'cup',  tex: this.tex.kodCup,  asp: 363 / 460, xFrac: -0.008, yFrac: 0.022, hFrac: 0.275, z: -3.14, accent: 0xb65cff, seed: 1.3 },
      { key: 'cap',  tex: this.tex.kodCap,  asp: 397 / 460, xFrac: 0.142, yFrac: 0.018, hFrac: 0.262, z: -3.16, accent: 0xff8438, seed: 3.4 },
    ]

    this.kodKids = kidSpecs.map((sp) => {
      const shMat = makeKodKidShadowMaterial(sp.tex)
      const mat = makeKodKidMaterial(sp.tex, sp.accent)
      mat.uniforms.uPhaseSeed.value = sp.seed
      this.allWindowMats.push(shMat, mat)

      // Pivot at bottom-center neck/shoulders so head tilts feel 100% organic and weighted!
      const geo = new THREE.PlaneGeometry(1, 1)
      geo.translate(0, 0.5, 0)

      const shMesh = new THREE.Mesh(geo, shMat)
      shMesh.position.set(0, 0, sp.z - 0.025)
      this.act2Group.add(shMesh)

      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(0, 0, sp.z)
      this.act2Group.add(mesh)

      return { ...sp, shMat, shMesh, mat, mesh, spotSmooth: 0 }
    })

    // 4. Delicate rising smoke wisps lifting from King Cole's ringed hand
    const smokeGeo = new THREE.PlaneGeometry(1, 1)
    this.kodSmoke = []
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.smoke,
        color: i % 2 === 0 ? 0xbef5dc : 0xd8c8ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const mesh = new THREE.Mesh(smokeGeo, mat)
      this.act2Group.add(mesh)
      this.kodSmoke.push({ mesh, mat, phase: i / 10, speed: 0.14 + (i % 4) * 0.035 })
    }

    // 5. Subtle floating painted ember motes
    const moteGeo = new THREE.PlaneGeometry(1, 1)
    this.act2Motes = []
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.mote,
        color: i % 3 === 0 ? 0x28f098 : i % 3 === 1 ? 0xff545c : 0x42e4ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const mesh = new THREE.Mesh(moteGeo, mat)
      this.act2Group.add(mesh)
      this.act2Motes.push({
        mesh,
        mat,
        uX: ((i * 53.7 + 7) % 100) / 100 - 0.5,
        phase: i / 24,
        speed: 0.062 + (i % 6) * 0.015,
        size: 0.018 + (i % 4) * 0.009,
      })
    }
  }

  _buildAct3True3DRotatingRoom() {
    // 1. Unified True 3D Raycasted Perspective Rotating Walnut Wooden Chamber + 3D Portal + 3D Party Crowd!
    this.room3DMat = makeTrue3DRotatingRoomMaterial(this.tex.roomCrowd)
    this.allWindowMats.push(this.room3DMat)
    this.room3DMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.room3DMat)
    this.room3DMesh.position.set(0, 0, -3.38)
    this.act3Group.add(this.room3DMesh)

    // 2. Soft Grounded 3D Contact Shadow cast by Real J. Cole onto the wooden portal sill behind him
    this.heroShadowMat = makeHeroContactShadowMaterial(this.tex.roomHero)
    this.allWindowMats.push(this.heroShadowMat)
    const shGeo = new THREE.PlaneGeometry(1, 1)
    shGeo.translate(0, 0.5, 0)
    this.heroShadowMesh = new THREE.Mesh(shGeo, this.heroShadowMat)
    this.heroShadowMesh.position.set(0, 0, -3.02)
    this.act3Group.add(this.heroShadowMesh)

    // 3. Subtle suspended cinema dust motes drifting inside the rotating skylight beam
    const moteGeo = new THREE.PlaneGeometry(1, 1)
    this.roomMotes = []
    for (let i = 0; i < 20; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.mote,
        color: i % 2 === 0 ? 0xffe2b4 : 0x52e8ce,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const mesh = new THREE.Mesh(moteGeo, mat)
      this.act3Group.add(mesh)
      this.roomMotes.push({
        mesh,
        mat,
        ang: (i / 20) * Math.PI * 2,
        rad: 0.14 + (i % 5) * 0.11,
        size: 0.012 + (i % 3) * 0.006,
        spd: 0.22 + (i % 4) * 0.09,
      })
    }

    // 4. Razor-sharp 35mm-restored Real J. Cole (`jcole-room-hero.webp`) grounded in foreground
    this.roomHeroMat = makeRealHeroMaterial(this.tex.roomHero)
    this.allWindowMats.push(this.roomHeroMat)
    const heroGeo = new THREE.PlaneGeometry(1, 1)
    heroGeo.translate(0, 0.5, 0)
    this.roomHeroMesh = new THREE.Mesh(heroGeo, this.roomHeroMat)
    this.roomHeroMesh.position.set(0, 0, -2.97)
    this.act3Group.add(this.roomHeroMesh)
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

    this.midCloudsMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.midCloudsMesh.position.set(0, winCenterY, -3.50)
    this.midCloudsMat.uniforms.uAspect.value = aspect

    this.fgCloudsMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.fgCloudsMesh.position.set(0, winCenterY, -2.92)
    this.fgCloudsMat.uniforms.uAspect.value = aspect

    this.act1AtmoMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.act1AtmoMesh.position.set(0, winCenterY, -3.56)
    this.act1AtmoMat.uniforms.uAspect.value = aspect

    // Act 2: Full-bleed 16:9 widescreen KOD mural + surreal mid-depth cloud sea + proportionally locked painted kids!
    this.kodMuralMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.kodMuralMesh.position.set(0, winCenterY, -3.58)
    this.kodMuralMat.uniforms.uAspect.value = aspect

    this.kodMidCloudsMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.kodMidCloudsMesh.position.set(0, winCenterY, -3.30)
    this.kodMidCloudsMat.uniforms.uAspect.value = aspect

    // Reference unit for kids matches the mural's cover-fitted rendered height so kids stay locked to King Cole's cloak!
    const muralCoverH = aspect > (1536 / 864) ? (winW / (1536 / 864)) : winH
    this.kodUnitH = isPortrait ? Math.min(winH * 0.88, winW * 1.38) : muralCoverH
    this.kodUnitW = this.kodUnitH * (1536 / 864)
    this.kodCloakSpread = isPortrait ? Math.min(this.kodUnitW * 0.72, winW * 0.96) : this.kodUnitW

    // Act 3: Full-bleed True 3D Raycasted Rotating Walnut Room + Grounded Real J. Cole!
    this.room3DMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.room3DMesh.position.set(0, winCenterY, -3.38)
    this.room3DMat.uniforms.uAspect.value = aspect

    const heroAsp = 598 / 760
    const heroH = isPortrait ? Math.min(winH * 0.54, winW * 0.92 / heroAsp) : winH * 0.62
    const heroW = heroH * heroAsp
    this.heroBaseW = heroW
    this.heroBaseH = heroH
    this.heroBaseX = 0
    this.heroBaseY = sillY - 0.015
    this.roomHeroMesh.scale.set(heroW, heroH, 1)
    this.roomHeroMesh.position.set(this.heroBaseX, this.heroBaseY, -2.97)
    this.heroShadowMesh.scale.set(heroW * 1.07, heroH * 1.03, 1)
    this.heroShadowMesh.position.set(this.heroBaseX, this.heroBaseY, -3.02)
  }

  reset() {
    this.seqElapsed = 0
    this._lastSongSec = 0
  }

  setDebugTime(sec) {
    this._debugTime = sec === null || sec === undefined ? null : Math.max(0, Number(sec) || 0)
  }

  hideImmediate() {
    this.active = false
    this.fade = 0
    this.act1Mix = 1
    this.act2Mix = 0
    this.act3Mix = 0
    this.root.visible = false
    this.act1Group.visible = false
    this.act2Group.visible = false
    this.act3Group.visible = false
  }

  update({ isActive, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastMs) / 1000))
    this._lastMs = now

    const targetFade = isActive ? 1 : 0
    this.fade += (targetFade - this.fade) * Math.min(1, dt * (isActive ? 4.2 : 7.5))
    if (this.fade < 0.004 && !isActive) {
      if (this.active) this.hideImmediate()
      return
    }
    if (!this.active && isActive) {
      this.seqElapsed = 0
    } else if (isActive && songSec < 0.45 && this._lastSongSec > 2.5) {
      this.seqElapsed = 0
    }
    this._lastSongSec = songSec
    this.active = true
    this.root.visible = true
    this.elapsed += dt
    if (isActive) this.seqElapsed += dt

    const t = this.elapsed
    const tStory = this._debugTime !== null ? (this._debugTime + this.seqElapsed) : Math.max(0, songSec)

    const musicClock = tStory > 0.05 ? tStory : t
    const totalBeats = musicClock / BEAT_SEC
    const beatFrac = ((totalBeats % 1.0) + 1.0) % 1.0
    const beatInBar = Math.floor(totalBeats) % 4
    const barIdx = Math.floor(totalBeats / 4)
    const phaseIdx = barIdx % 4
    const phaseFrac = ((totalBeats / 16) % 1.0 + 1.0) % 1.0

    const kick85 = Math.exp(-beatFrac * 4.5)
    const snare85 = Math.exp(-(((totalBeats + 0.5) % 1.0)) * 5.2)
    const rawBeat = clamp(kick85 * 0.65 + Math.min(1, beatEnergy) * 0.45, 0, 1)
    this.smoothBeat += (rawBeat - this.smoothBeat) * Math.min(1, dt * 8.5)
    const sb = this.smoothBeat

    const enterAct2 = smoothstep(ACT2_START_SEC, ACT2_START_SEC + ACT2_FADE_DUR, tStory)
    const enterAct3 = smoothstep(ACT3_START_SEC, ACT3_START_SEC + ACT3_FADE_DUR, tStory)
    const a2 = enterAct2 * (1.0 - enterAct3)
    const a3 = enterAct3
    const a1 = clamp(1.0 - a2 - a3, 0, 1)

    this.act1Mix = a1
    this.act2Mix = a2 * this.fade
    this.act3Mix = a3 * this.fade

    const transSwell = Math.max(
      4.0 * enterAct2 * (1.0 - enterAct2),
      4.0 * enterAct3 * (1.0 - enterAct3)
    )

    // Tasteful, restrained cinema neon accent pairs evolving every 4 bars
    const neonPalettes = [
      [0x28e5a4, 0xf2b048], // Emerald & Warm Amber
      [0x34d4ff, 0x9c62ff], // Cinema Cyan & Royal Violet
      [0xe83b62, 0x28e5a0], // Velvet Crimson & Mint
      [0xf0a240, 0x38dcd0], // Golden Tungsten & Sea-Glass Teal
    ]
    const pal = neonPalettes[phaseIdx]

    // =========================================================================
    // DUAL-DEPTH LIVING VOLUMETRIC cLOUDs UPDATE
    // =========================================================================
    const cSh1 = new THREE.Color(0x160f20); const cBd1 = new THREE.Color(0x5e342d)
    const cSh2 = new THREE.Color(0x140618); const cBd2 = new THREE.Color(0x5c1222)
    const cSh3 = new THREE.Color(0x120a06); const cBd3 = new THREE.Color(0x4c2e1c)
    const curShadow = cSh1.clone().multiplyScalar(a1).add(cSh2.clone().multiplyScalar(a2)).add(cSh3.clone().multiplyScalar(a3))
    const curBody = cBd1.clone().multiplyScalar(a1).add(cBd2.clone().multiplyScalar(a2)).add(cBd3.clone().multiplyScalar(a3))

    // Midground clouds strictly visible in Act 1 behind perched Cole (Act 2 has its own painted clouds; Act 3 has 3D skylight haze!)
    this.midCloudsMat.uniforms.uTime.value = t
    this.midCloudsMat.uniforms.uOpacity.value = this.fade * clamp(a1 * 0.85, 0, 1)
    this.midCloudsMat.uniforms.uKick.value = kick85
    this.midCloudsMat.uniforms.uSnare.value = snare85
    this.midCloudsMat.uniforms.uSwell.value = transSwell
    this.midCloudsMat.uniforms.uCloudShadow.value.copy(curShadow)
    this.midCloudsMat.uniforms.uCloudBody.value.copy(curBody)
    this.midCloudsMat.uniforms.uCloudNeon.value.setHex(pal[0])
    this.midCloudsMat.uniforms.uCloudWarm.value.setHex(pal[1])

    // Foreground edge-framing clouds (surreal rose-magenta-crimson wisps in Act 2; smooth billowing veil across acts!)
    const fgSh2 = new THREE.Color(0x28082a); const fgBd2 = new THREE.Color(0x9a2068)
    const fgShadow = cSh1.clone().multiplyScalar(a1).add(fgSh2.clone().multiplyScalar(a2)).add(cSh3.clone().multiplyScalar(a3))
    const fgBody = cBd1.clone().multiplyScalar(a1).add(fgBd2.clone().multiplyScalar(a2)).add(cBd3.clone().multiplyScalar(a3))

    this.fgCloudsMat.uniforms.uTime.value = t
    this.fgCloudsMat.uniforms.uOpacity.value = this.fade * (a3 > 0.5 ? (0.34 + transSwell * 0.66) : a2 > 0.5 ? (0.74 + transSwell * 0.26) : (0.56 + transSwell * 0.44))
    this.fgCloudsMat.uniforms.uKick.value = kick85
    this.fgCloudsMat.uniforms.uSnare.value = snare85
    this.fgCloudsMat.uniforms.uSwell.value = transSwell
    this.fgCloudsMat.uniforms.uCloudShadow.value.copy(fgShadow)
    this.fgCloudsMat.uniforms.uCloudBody.value.copy(fgBody)
    this.fgCloudsMat.uniforms.uCloudNeon.value.setHex(a2 > 0.5 ? 0xf24cc2 : pal[0])
    this.fgCloudsMat.uniforms.uCloudWarm.value.setHex(a2 > 0.5 ? 0xff9ad8 : pal[1])
    this.fgCloudsMat.uniforms.uCenterClear.value = a3 > 0.5 ? 1.0 : a2 > 0.5 ? 0.78 : 0.94

    // =========================================================================
    // ACT 1 UPDATE
    // =========================================================================
    this.act1Group.visible = a1 > 0.005
    if (this.act1Group.visible) {
      const op1 = this.fade * a1
      this.act1AtmoMat.uniforms.uTime.value = t
      this.act1AtmoMat.uniforms.uOpacity.value = op1
      this.act1AtmoMat.uniforms.uKick.value = kick85
      this.act1AtmoMat.uniforms.uSnare.value = snare85
      this.act1AtmoMat.uniforms.uBeatPos.value = totalBeats
      this.act1AtmoMat.uniforms.uPhase.value = phaseIdx
      this.act1AtmoMat.uniforms.uNeonA.value.setHex(pal[0])
      this.act1AtmoMat.uniforms.uNeonB.value.setHex(pal[1])

      for (let i = 0; i < this.act1Motes.length; i++) {
        const m = this.act1Motes[i]
        const p = (t * m.speed + m.phase) % 1.0
        const life = Math.sin(p * Math.PI)
        const mx = m.uX * this.winW * 0.90 + Math.sin(t * 0.65 + i * 2.1) * 0.07
        const my = this.sillY + p * this.winH * 0.95
        const sc = m.size * (0.80 + kick85 * 0.42) * (this.winH / 2.2)
        m.mesh.position.set(mx, my, m.z)
        m.mesh.scale.set(sc, sc, 1)
        m.mat.opacity = life * (0.28 + sb * 0.30) * op1
      }
    }

    // =========================================================================
    // ACT 2 UPDATE — LIVING 16:9 KOD PAINTING + FLUID SOULFUL KIDS CHOREOGRAPHY!
    // =========================================================================
    this.act2Group.visible = a2 > 0.005
    if (this.act2Group.visible) {
      const op2 = this.fade * a2
      const solidMural = smoothstep(0.0, 0.48, op2)
      const solidKids = smoothstep(0.05, 0.56, op2)

      // Smooth 35mm cinema breathing dolly & gentle camera pan across the painted world
      const camZoom = 1.045 + Math.sin(totalBeats * Math.PI * 0.125) * 0.022 + kick85 * 0.010
      const camOffX = Math.sin(t * 0.24) * 0.012
      const camOffY = Math.cos(t * 0.19) * 0.007

      const activeKidSlot = barIdx % 4
      const spotXMap = [0.57, 0.38, 0.51, 0.62]
      const spotX = phaseIdx === 1 ? spotXMap[activeKidSlot] : 0.50 + Math.sin(totalBeats * Math.PI * 0.25) * 0.12

      this.kodMuralMat.uniforms.uOpacity.value = solidMural
      this.kodMuralMat.uniforms.uTime.value = t
      this.kodMuralMat.uniforms.uKick.value = kick85
      this.kodMuralMat.uniforms.uSnare.value = snare85
      this.kodMuralMat.uniforms.uBeatPos.value = totalBeats
      this.kodMuralMat.uniforms.uPhase.value = phaseIdx
      this.kodMuralMat.uniforms.uCamZoom.value = camZoom
      this.kodMuralMat.uniforms.uCamOffset.value.set(camOffX, camOffY)
      this.kodMuralMat.uniforms.uNeonA.value.setHex(pal[0])
      this.kodMuralMat.uniforms.uNeonB.value.setHex(pal[1])
      this.kodMuralMat.uniforms.uSpotX.value = spotX

      // Surreal billowing magenta-violet-rose cloud sea rolling between King Cole's cloak & the floating kids!
      this.kodMidCloudsMat.uniforms.uTime.value = t * 1.15
      this.kodMidCloudsMat.uniforms.uOpacity.value = solidMural * 0.94
      this.kodMidCloudsMat.uniforms.uKick.value = kick85
      this.kodMidCloudsMat.uniforms.uSnare.value = snare85
      this.kodMidCloudsMat.uniforms.uSwell.value = transSwell
      this.kodMidCloudsMat.uniforms.uCloudShadow.value.setHex(0x2c0a36)
      this.kodMidCloudsMat.uniforms.uCloudBody.value.setHex(0xa8267c)
      this.kodMidCloudsMat.uniforms.uCloudNeon.value.setHex(0xff62d8)
      this.kodMidCloudsMat.uniforms.uCloudWarm.value.setHex(0xff9ce0)

      // Sync kids' parallax anchor subtly with the mural's breathing camera!
      const uH = this.kodUnitH || this.winH
      const uSpread = this.kodCloakSpread || this.winW
      const parallaxX = -camOffX * uSpread * 1.15
      const parallaxY = -camOffY * uH * 1.10

      for (let k = 0; k < this.kodKids.length; k++) {
        const kid = this.kodKids[k]
        // Fluid weighted musicality (smooth continuous sine/pocket curves — ZERO rigid jerking!)
        let bobY = 0
        let swayX = 0
        let tilt = 0
        let popSc = 1.0
        let spotT = 0

        if (phaseIdx === 0) {
          // PHASE 0: Flowing 4-beat soulful ripple across the painted kids tucked in Cole's cloak
          const g = soulfulGroove(totalBeats * 0.5 - k * 0.25)
          bobY = g * uH * 0.020
          swayX = Math.sin(totalBeats * Math.PI * 0.25 + k * 0.9) * uH * 0.012
          tilt = Math.sin(totalBeats * Math.PI * 0.5 - k * 0.75) * 0.075
          popSc = 1.0 + g * 0.032
          spotT = beatInBar === k ? 0.92 : 0.20
        } else if (phaseIdx === 1) {
          // PHASE 1: Smooth bar-by-bar spotlight lean-in
          const isLead = k === activeKidSlot
          const g = soulfulGroove(totalBeats * (isLead ? 1.0 : 0.5) + k * 0.2)
          bobY = g * uH * (isLead ? 0.024 : 0.010) + (isLead ? uH * 0.012 : 0)
          swayX = Math.sin(totalBeats * Math.PI * 0.5 + k) * uH * (isLead ? 0.015 : 0.006)
          tilt = Math.sin(totalBeats * Math.PI * 0.5 + k * 0.6) * (isLead ? 0.095 : 0.035)
          popSc = isLead ? (1.06 + g * 0.035) : 0.97
          spotT = isLead ? 1.0 : 0.06
        } else if (phaseIdx === 2) {
          // PHASE 2: Deep opposing pocket head-nod on the 85 BPM groove
          const g = soulfulGroove(totalBeats + (k % 2) * 0.5)
          bobY = g * uH * 0.022
          swayX = (k % 2 === 0 ? -1 : 1) * Math.sin(totalBeats * Math.PI * 0.5) * uH * 0.014
          tilt = (k % 2 === 0 ? 1 : -1) * Math.sin(totalBeats * Math.PI * 0.5) * 0.088
          popSc = 1.0 + g * 0.030
          spotT = (k % 2 === 0 ? kick85 : snare85) * 0.85
        } else {
          // PHASE 3: Unified gentle chorus breathe & lean
          const g = soulfulGroove(totalBeats * 0.5 + k * 0.12)
          bobY = g * uH * 0.024
          swayX = Math.sin(totalBeats * Math.PI * 0.25 + k * 0.5) * uH * 0.010
          tilt = Math.sin(totalBeats * Math.PI * 0.5 + k * 0.45) * (0.065 + snare85 * 0.035)
          popSc = 1.02 + g * 0.035
          spotT = 0.55 + kick85 * 0.40
        }

        kid.spotSmooth += (spotT - kid.spotSmooth) * Math.min(1, dt * 6.5)

        const kh = kid.hFrac * uH * popSc * (1.0 + (camZoom - 1.04) * 0.6)
        const kw = kh * kid.asp
        const kx = kid.xFrac * uSpread + parallaxX + swayX
        const ky = this.sillY + kid.yFrac * this.winH + parallaxY + bobY - 0.01

        kid.mesh.position.set(kx, ky, kid.z)
        kid.mesh.scale.set(kw, kh, 1)
        kid.mesh.rotation.z = tilt

        kid.mat.uniforms.uOpacity.value = solidKids
        kid.mat.uniforms.uTime.value = t
        kid.mat.uniforms.uKick.value = kick85
        kid.mat.uniforms.uSnare.value = snare85
        kid.mat.uniforms.uSpot.value = kid.spotSmooth

        // Soft painted cloak shadow shifting subtly behind each kid
        kid.shMesh.position.set(kx + 0.018, ky - 0.015, kid.z - 0.025)
        kid.shMesh.scale.set(kw * 1.08, kh * 1.05, 1)
        kid.shMesh.rotation.z = tilt
        kid.shMat.uniforms.uOpacity.value = solidKids
      }

      // Ethereal rising cyan spectral skull mist lifting gently above the painted skulls
      const ghostP = ((t * 0.34) % 1.0)
      const ghostLife = Math.sin(ghostP * Math.PI)
      this.kodSkullGhostMesh.position.set(
        parallaxX + Math.sin(t * 1.2) * uH * 0.022,
        this.sillY + this.winH * (0.34 + ghostP * 0.16),
        -3.38
      )
      const ghSc = 1.0 + ghostP * 0.22
      this.kodSkullGhostMesh.scale.set(uH * 0.16 * ghSc, uH * 0.26 * ghSc, 1)
      this.kodSkullGhostMesh.rotation.z = Math.sin(t * 0.9) * 0.07
      this.kodSkullGhostMat.opacity = ghostLife * (0.14 + snare85 * 0.28) * op2

      // Delicate curling smoke wisps rising from King Cole's ringed hand
      const handX = parallaxX + uSpread * 0.022
      const handY = this.sillY + this.winH * 0.52
      for (let i = 0; i < this.kodSmoke.length; i++) {
        const sm = this.kodSmoke[i]
        const p = (t * sm.speed + sm.phase) % 1.0
        const life = Math.sin(p * Math.PI)
        sm.mesh.position.set(
          handX + Math.sin(t * 1.1 + i * 1.7) * uH * (0.025 + p * 0.06) + p * uH * 0.04,
          handY + p * this.winH * 0.30,
          -3.36
        )
        const sc = (0.04 + p * 0.13) * uH
        sm.mesh.scale.set(sc, sc, 1)
        sm.mesh.rotation.z = t * 0.32 + i
        sm.mat.opacity = life * (0.18 + kick85 * 0.12) * op2
      }

      for (let i = 0; i < this.act2Motes.length; i++) {
        const m = this.act2Motes[i]
        const p = (t * m.speed + m.phase) % 1.0
        const life = Math.sin(p * Math.PI)
        m.mesh.position.set(
          m.uX * this.winW * 0.88 + Math.sin(t * 0.9 + i * 2.3) * 0.05,
          this.sillY + p * this.winH * 0.96,
          i % 2 === 0 ? -3.44 : -3.02
        )
        const sc = m.size * (0.78 + kick85 * 0.42) * (this.winH / 2.2)
        m.mesh.scale.set(sc, sc, 1)
        m.mat.opacity = life * (0.20 + sb * 0.24) * op2
      }
    }

    // =========================================================================
    // ACT 3 UPDATE — TRUE 3D RAYCASTED ROTATING WOOD CHAMBER + 35MM REAL COLE!
    // =========================================================================
    this.act3Group.visible = a3 > 0.005
    if (this.act3Group.visible) {
      const op3 = this.fade * a3
      const solidRoom = smoothstep(0.0, 0.44, op3)
      const solidHero = smoothstep(0.05, 0.54, op3)

      // Smooth hypnotic 3D zero-gravity room rotation choreographed cleanly to 85 BPM bars!
      let roomAngle = 0
      let camYaw = Math.sin(totalBeats * Math.PI * 0.125) * 0.22
      let camPitch = Math.cos(totalBeats * Math.PI * 0.125) * 0.16
      let camPush = Math.sin(totalBeats * Math.PI * 0.25) * 0.24 + kick85 * 0.12

      if (phaseIdx === 0) {
        // PHASE 0: Smooth hypnotic 90° architectural quarter-turns locked to each 4-beat bar!
        const barFrac = ((totalBeats / 4) % 1.0 + 1.0) % 1.0
        roomAngle = (barIdx + easeInOutCubic(barFrac)) * (Math.PI * 0.5)
      } else if (phaseIdx === 1) {
        // PHASE 1: Continuous graceful zero-gravity drift with gentle beat breath
        roomAngle = totalBeats * 0.28 + Math.sin(totalBeats * Math.PI) * 0.035
        camYaw = Math.sin(totalBeats * Math.PI * 0.25) * 0.32
      } else if (phaseIdx === 2) {
        // PHASE 2: Dramatic weighted pendulum lean -> smooth 180° gravity inversion!
        if (phaseFrac < 0.42) {
          roomAngle = Math.sin((phaseFrac / 0.42) * Math.PI * 2.0) * 0.56
        } else {
          const flipT = easeInOutCubic((phaseFrac - 0.42) / 0.58)
          roomAngle = flipT * Math.PI
        }
      } else {
        // PHASE 3: Full slow majestic counter-rotation 360° zero-G sweep
        roomAngle = -phaseFrac * Math.PI * 2.0
        camPush = Math.sin(phaseFrac * Math.PI * 2.0) * 0.30 + kick85 * 0.14
      }

      this.room3DMat.uniforms.uOpacity.value = solidRoom
      this.room3DMat.uniforms.uTime.value = t
      this.room3DMat.uniforms.uAngle.value = roomAngle
      this.room3DMat.uniforms.uCamYaw.value = camYaw
      this.room3DMat.uniforms.uCamPitch.value = camPitch
      this.room3DMat.uniforms.uCamPush.value = camPush
      this.room3DMat.uniforms.uKick.value = kick85
      this.room3DMat.uniforms.uSnare.value = snare85
      this.room3DMat.uniforms.uBeatPos.value = totalBeats
      this.room3DMat.uniforms.uPhase.value = phaseIdx
      this.room3DMat.uniforms.uNeonA.value.setHex(pal[0])
      this.room3DMat.uniforms.uNeonB.value.setHex(pal[1])

      // Suspended dust motes orbiting slowly inside the rotating skylight shaft
      for (let i = 0; i < this.roomMotes.length; i++) {
        const m = this.roomMotes[i]
        const a = m.ang + t * m.spd - roomAngle * 0.30
        m.mesh.position.set(
          Math.cos(a) * m.rad * this.winW * 0.32,
          (this.sillY + this.winTopY) * 0.5 + Math.sin(a) * m.rad * this.winH * 0.32,
          -3.00
        )
        const sc = m.size * (0.80 + kick85 * 0.36) * (this.winH / 2.2)
        m.mesh.scale.set(sc, sc, 1)
        m.mat.opacity = (0.16 + sb * 0.20) * op3
      }

      // Restrained, authentic 35mm cinema breathing & subtle shoulder pocket on Real J. Cole
      // (ZERO goofy up-and-down bounce! Natural still-camera presence while the 3D room rotates behind him!)
      const breath = soulfulGroove(totalBeats * 0.5)
      const heroScale = 1.0 + breath * 0.008 + kick85 * 0.004
      const heroSwayX = Math.sin(totalBeats * Math.PI * 0.25) * 0.012
      const heroSwayY = -breath * (this.heroBaseH || 1.2) * 0.007
      const heroLean = Math.sin(totalBeats * Math.PI * 0.25) * 0.010

      const heroX = (this.heroBaseX || 0) + heroSwayX
      const heroY = (this.heroBaseY || this.sillY) + heroSwayY

      this.roomHeroMesh.position.set(heroX, heroY, -2.97)
      this.roomHeroMesh.scale.set((this.heroBaseW || 1.0) * heroScale, (this.heroBaseH || 1.2) * heroScale, 1)
      this.roomHeroMesh.rotation.z = heroLean
      this.roomHeroMat.uniforms.uOpacity.value = solidHero
      this.roomHeroMat.uniforms.uTime.value = t
      this.roomHeroMat.uniforms.uKick.value = kick85
      this.roomHeroMat.uniforms.uSnare.value = snare85
      this.roomHeroMat.uniforms.uRimAngle.value = roomAngle
      this.roomHeroMat.uniforms.uNeonA.value.setHex(pal[0])
      this.roomHeroMat.uniforms.uNeonB.value.setHex(pal[1])

      // Soft contact shadow shifts smoothly opposite to the spinning 3D ceiling skylight!
      this.heroShadowMesh.position.set(heroX - Math.sin(roomAngle) * 0.036, heroY - 0.012, -3.02)
      this.heroShadowMesh.scale.set((this.heroBaseW || 1.0) * heroScale * 1.07, (this.heroBaseH || 1.2) * heroScale * 1.03, 1)
      this.heroShadowMesh.rotation.z = heroLean
      this.heroShadowMat.uniforms.uOpacity.value = solidHero
    }
  }
}
