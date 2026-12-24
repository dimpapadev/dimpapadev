// ============================================================================
// KENDRICK LAMAR — "DAMN." TRILOGY (FULL-SONG 5-ACT MIXED-MEDIA NOIR CINEMA)
//   Mounted directly inside PixelWorld's Three.js scene strictly behind the
//   matte-black curtains (z = -3.66 .. -3.02), clipped cleanly to the window.
//   Every chapter locks strictly to real YouTube playback time (`songSec`) and
//   evolves through distinct musical & visual acts (ZERO repetitive monotony!):
//
//   • PART 0 — "BLOOD." (hcnNvy_svTE, Full ~1:58, 78.5 BPM):
//       Orchestral darkroom ink-bleed noir — slow bowed-string crimson swells,
//       14 branching electric arcs, ghostly ink echoes, and the ~1:14 gunshot
//       arterial shockwave climax!
//
//   • PART 1 — "LUST." (qUx8EwR0Otg, Full ~5:08, 94 BPM) — MIXED-MEDIA 5-ACT CINEMA:
//       Alternates & layers Sin-City crimson velvet levitation with torn-paper
//       editorial zine collage chapters (denim/gold-grillz/Grammys/chains),
//       spinning pale-ivory `TDE / DAMN.` vinyl moon, 8 individually articulated
//       monochrome reaching hands, ghostly `DAMN.`-eyes collage echoes, diagonal
//       Venetian-blind shadows, 3D triptych orbit, and reverse-rising silver rain!
//       - Act I  (0:00-0:29): "I need some water" — slow scanning beam, rising
//         silver rain, gently swaying reaching hands, spinning `DAMN.` vinyl.
//       - Act II (0:29-1:12): Reversed 94 BPM boom-bap drops — inward-sucking
//         crimson swells + first dramatic Torn-Paper Collage cross-cut (0:36-0:54)
//         with live metallic gold grillz/Grammy glints & diamond-chain sparkles!
//       - Act III (1:12-2:38): Hook 1 Torn-Paper Collage showcase (1:12-1:54)
//         cutting smoothly into Verse 2 Sin-City Venetian blinds + wide 3D
//         triptych orbit (1:54-2:38) & Panavision horizontal crimson flares!
//       - Act IV (2:38-3:50): Bridge Torn-Paper Collage peak (2:38-3:30) rising
//         into vertical alley shaft & swirling hands vortex!
//       - Act V  (3:50-5:08): Outro Strings — serene narrowing silver halo &
//         weightless descent back into the monochrome hands.
//
//   • PART 2 — "FEAR." (jdbQYDkNjfk, Full ~7:40, 75 BPM) — 5-ACT NOIR COLLAGE DRAMA:
//       Backlit hunched silhouette + live opposite-swinging optical wall shadow +
//       writhing stop-motion tangled ink-scribble anxiety cloud hovering directly
//       over Kendrick's head + story-paced 5 spine arrows + creeping shadowed
//       monochrome reaching hands + ghostly spinning `DAMN.` vinyl moon & `DAMN.`-
//       eyes mist echoes!
//       - Act I  (0:00-0:54): Silent reversed intro (NO drum strobes!) — lone
//         cold spotlight, rolling floor dry-ice fog, breathing scribble cloud,
//         live moving wall shadow, Arrows #1 & #2 piercing his spine!
//       - Act II (0:54-2:45): Verse 1 (Age 7, Alchemist 75 BPM drops) — Arrow #3
//         strikes; orbiting overhead spot swings giant opposite wall shadow while
//         anxious scribble cloud stop-motion shivers on every 75 BPM snare!
//       - Act III (2:45-4:15): Verse 2 (Age 17, Street Paranoia) — Arrow #4
//         strikes; scribble cloud doubles into twin counter-swirling storm layers,
//         shadowed monochrome reaching hands creep up from the foggy stage floor,
//         dual patrol beams sweep the scrim, ghostly `DAMN.`-eyes echo drifts!
//       - Act IV (4:15-6:10): Verse 3 (Age 27, Monumental Reckoning) — Arrow #5
//         completes the 5-arrow silhouette; arterial-crimson cyclorama bleed &
//         vertical cathedral-stage columns rise behind the translucent spinning
//         `DAMN.` vinyl lunar halo & crimson-rimmed scribble storm!
//       - Act V  (6:10-7:40): Cousin Carl Outro — elements extinguish gently
//         leaving the complete 5-arrow silhouette under one serene lone beam!
// ============================================================================

import * as THREE from 'three'
import p1BaseSrc from './assets/damn-p1-base.webp'
import p1BoltsSrc from './assets/damn-p1-bolts.webp'
import p1TextSrc from './assets/damn-p1-text.webp'
import p2FullSrc from './assets/damn-p2-full.webp'
import p3BaseSrc from './assets/damn-p3-base.webp'
import p3Arrow0Src from './assets/damn-p3-arrow-0.webp'
import p3Arrow1Src from './assets/damn-p3-arrow-1.webp'
import p3Arrow2Src from './assets/damn-p3-arrow-2.webp'
import p3Arrow3Src from './assets/damn-p3-arrow-3.webp'
import p3Arrow4Src from './assets/damn-p3-arrow-4.webp'
// Mixed-media zine collage elements for LUST. & FEAR.
import collageScribbleSrc from './assets/damn-collage-scribble.webp'
import collageHeadSrc from './assets/damn-collage-head.webp'
import hand0Src from './assets/damn-hand-0.webp'
import hand1Src from './assets/damn-hand-1.webp'
import hand2Src from './assets/damn-hand-2.webp'
import hand3Src from './assets/damn-hand-3.webp'

const PART_DURATIONS = [118, 308, 460]

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Smooth time-window envelope (ramps in over `fadeIn`s, holds, ramps out over `fadeOut`s)
function windowEnv(t, start, end, fadeIn = 2.2, fadeOut = 2.4) {
  return smoothstep(start, start + fadeIn, t) * (1.0 - smoothstep(end - fadeOut, end, t))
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

// ============================================================================
// 1. FULL-PANORAMIC 5-ACT NOIR WORLD BACKDROP
// ============================================================================
function makePanoramicNoirWorldMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uW0: { value: 1 },
      uW1: { value: 0 },
      uW2: { value: 0 },
      uProg0: { value: 0 },
      uProg1: { value: 0 },
      uProg2: { value: 0 },
      uSunBeat: { value: 0 },
      uRevSwell: { value: 0 },
      uSnare: { value: 0 },
      uBeatPhase: { value: 0 },
      // LUST. 5-act architectural & mixed-media collage weights
      uLustBlinds: { value: 0 },
      uLustShaft: { value: 0 },
      uLustFlare: { value: 0 },
      uLustFlash: { value: 0 },
      uLustCollage: { value: 0 }, // Deep arterial-crimson editorial backdrop flare during torn-paper chapters!
      // FEAR. 5-act theatrical stage weights
      uFearSpotX: { value: 0.50 },
      uFearSpotW: { value: 0.22 },
      uFearSpotP: { value: 0.85 },
      uFearPatrol: { value: 0 },
      uFearCrimson: { value: 0 },
      uGunshotPulse: { value: 0 },
      uStainedGlass: { value: 0 }, // BLOOD. beat-synced cathedral stained-glass mosaic sequence (0..1)!
      uImpactFlash: { value: 0 },
      uAspect: { value: 1.8 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uW0;
      uniform float uW1;
      uniform float uW2;
      uniform float uProg0;
      uniform float uProg1;
      uniform float uProg2;
      uniform float uSunBeat;
      uniform float uRevSwell;
      uniform float uSnare;
      uniform float uBeatPhase;
      uniform float uLustBlinds;
      uniform float uLustShaft;
      uniform float uLustFlare;
      uniform float uLustFlash;
      uniform float uLustCollage;
      uniform float uFearSpotX;
      uniform float uFearSpotW;
      uniform float uFearSpotP;
      uniform float uFearPatrol;
      uniform float uFearCrimson;
      uniform float uGunshotPulse;
      uniform float uStainedGlass;
      uniform float uImpactFlash;
      uniform float uAspect;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      vec2 hash2(vec2 p) {
        return vec2(
          fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453),
          fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453)
        );
      }
      // Exact perpendicular-bisector Voronoi stained-glass solver: returns vec3(edgeDist, cellHash, cellY)
      vec3 stainedVoronoi(vec2 x) {
        vec2 n = floor(x);
        vec2 f = fract(x);
        vec2 mg, mr;
        float md = 8.0;
        vec2 mId = vec2(0.0);
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = 0.14 + 0.72 * hash2(n + g);
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < md) { md = d; mr = r; mg = g; mId = n + g; }
          }
        }
        md = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = mg + vec2(float(i), float(j));
            vec2 o = 0.14 + 0.72 * hash2(n + g);
            vec2 r = g + o - f;
            if (dot(mr - r, mr - r) > 0.0001) {
              md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
            }
          }
        }
        return vec3(md, hash(mId * 1.37), (mId.y + 0.5));
      }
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

      float spotCone(vec2 uv, float asp, vec2 orig, vec2 target, float width) {
        vec2 dir = normalize((target - orig) * vec2(asp, 1.0));
        vec2 perpDir = vec2(-dir.y, dir.x);
        vec2 rel = (uv - orig) * vec2(asp, 1.0);
        float along = max(0.0, dot(rel, dir));
        float perp = abs(dot(rel, perpDir));
        float cone = mix(width * 0.45, width * 1.65, clamp(along / 1.25, 0.0, 1.0));
        float core = exp(-pow(perp / max(0.02, cone), 2.0));
        float halo = exp(-pow(perp / max(0.05, cone * 2.3), 2.0)) * 0.35;
        return (core + halo) * smoothstep(0.0, 0.14, along) * exp(-along * 0.45);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;
        vec2 pC = (uv - vec2(0.5, 0.50)) * vec2(uAspect, 1.0);
        float rC = length(pC);
        float angC = atan(pC.y, pC.x);

        float n1 = fbm(vec2(uv.x * 2.6 + uTime * 0.032, uv.y * 2.4 - uTime * 0.042));
        float n2 = fbm(vec2(uv.x * 4.2 - uTime * 0.028, uv.y * 3.8 + n1 * 1.35));
        float smoke = smoothstep(0.22, 0.84, n2);

        vec3 col = vec3(0.0);

        // =====================================================================
        // CHAPTER I — "BLOOD." (78.5 BPM ORCHESTRAL DARKROOM INK-BLEED NOIR)
        // =====================================================================
        if (uW0 > 0.004) {
          float grow = 0.28 + 0.72 * smoothstep(0.0, 0.88, uProg0);
          float stringSwell = 0.5 + 0.5 * sin(uBeatPhase * 0.3927);

          vec3 deepObs = vec3(0.024, 0.005, 0.007);
          vec3 darkRed = vec3(0.24, 0.022, 0.022);
          vec3 richCrimson = vec3(0.58, 0.068, 0.055);

          float radField = exp(-rC * (1.35 - grow * 0.42 - stringSwell * 0.14));
          vec3 c0 = mix(deepObs, darkRed, smoothstep(0.06, 0.74, radField + smoke * 0.34 * grow));
          c0 = mix(c0, richCrimson, smoothstep(0.36, 0.92, radField * (0.72 + smoke * 0.52) + stringSwell * 0.12));

          float slowRing = exp(-pow((rC - (0.34 + stringSwell * 0.52)) / (0.14 + grow * 0.06), 2.0));
          c0 += vec3(0.76, 0.10, 0.08) * slowRing * (0.18 + grow * 0.28) * (0.65 + uSunBeat * 0.35);

          if (uGunshotPulse > 0.01) {
            float shotRing = exp(-pow((rC - (1.0 - uGunshotPulse) * 1.45) / 0.08, 2.0));
            c0 += vec3(1.0, 0.24, 0.18) * (shotRing * 0.95 + exp(-rC * 1.8) * 0.55) * uGunshotPulse;
          }

          float rayNoise = fbm(vec2(angC * 3.8 + uBeatPhase * 0.04, rC * 3.2 - uTime * 0.32));
          float vein = exp(-abs(rayNoise - 0.50) * (25.0 - grow * 7.0)) * smoothstep(0.20, 0.95, rC) * exp(-rC * 0.72);
          float crackle = pow(vein, 2.2) * (0.42 + 0.58 * sin(rC * 18.0 - uBeatPhase * 3.14159 + angC * 4.0));
          c0 += vec3(0.94, 0.86, 0.80) * crackle * (0.24 + grow * 0.50) * (0.55 + uSunBeat * 0.55);

          float inkRidge = smoothstep(0.54, 0.78, fbm(vec2(uv.x * 5.2, uv.y * 4.2 + n1 * 1.6)));
          c0 *= (1.0 - inkRidge * 0.42 * smoothstep(0.20, 0.78, rC));

          float lowMist = smoothstep(0.34, 0.0, uv.y) * (0.45 + 0.55 * smoke);
          c0 += vec3(0.42, 0.032, 0.032) * lowMist * (0.30 + grow * 0.42);

          col += c0 * uW0;
        }

        // =====================================================================
        // CHAPTER II — "LUST." (5-ACT 94 BPM SIN-CITY + EDITORIAL COLLAGE NOIR)
        // =====================================================================
        if (uW1 > 0.004) {
          vec3 noirDark = mix(vec3(0.018, 0.020, 0.026), vec3(0.08, 0.008, 0.014), uLustCollage);
          vec3 noirSilver = mix(vec3(0.15, 0.16, 0.19), vec3(0.46, 0.035, 0.048), uLustCollage * 0.82);
          vec3 c1 = mix(noirDark, noirSilver, smoke * (0.44 + uProg1 * 0.24 + uLustCollage * 0.22));

          // Deep arterial-crimson editorial studio cyclorama behind the torn-paper collage!
          if (uLustCollage > 0.01) {
            float collageHalo = exp(-length((uv - vec2(0.50, 0.48)) * vec2(uAspect * 0.58, 1.0)) * 1.55);
            float paperTexture = fbm(vec2(uv.x * 16.0, uv.y * 16.0)) * 0.14;
            vec3 artRed = mix(vec3(0.42, 0.018, 0.026), vec3(0.76, 0.045, 0.055), collageHalo + paperTexture);
            c1 = mix(c1, artRed * (0.72 + uRevSwell * 0.28 + uSnare * 0.22), uLustCollage * smoothstep(0.06, 0.88, collageHalo + 0.22));
          }

          // 1. Slow graceful scanning monochrome searchlight (sweeps smoothly over 32 beats)
          float scanX = 0.50 + sin(uBeatPhase * 0.1963) * 0.36;
          float scanBeam = spotCone(uv, uAspect, vec2(0.50 - (scanX - 0.50) * 0.4, 1.15), vec2(scanX, 0.06), 0.22);
          float beam2X = 0.50 - sin(uBeatPhase * 0.1963 + 1.2) * 0.38;
          float beam2 = spotCone(uv, uAspect, vec2(0.86, 1.12), vec2(beam2X, 0.10), 0.16) * smoothstep(0.05, 0.24, uProg1);

          // 2. Act IV Stark Vertical Ascension Shaft
          float vertShaft = exp(-pow((uv.x - 0.50) / (0.14 + uRevSwell * 0.04), 2.0)) * smoothstep(0.0, 0.90, uv.y) * uLustShaft;

          float silverLights = (scanBeam * 0.72 + beam2 * 0.48 + vertShaft * 1.15) * (0.52 + smoke * 0.68);
          vec3 lightTint = mix(vec3(0.82, 0.85, 0.90), vec3(0.96, 0.74, 0.68), uLustCollage * 0.65);
          c1 += lightTint * silverLights * (0.48 + uRevSwell * 0.34);

          // 3. Film-Noir Diagonal Venetian-Blind Chiaroscuro Shadow Bars
          if (uLustBlinds > 0.01) {
            float blindCoord = uv.x * uAspect * 5.2 + uv.y * 7.8 - uTime * 0.22;
            float blinds = smoothstep(-0.15, 0.35, sin(blindCoord));
            c1 *= mix(1.0, 0.42 + 0.68 * blinds, uLustBlinds * 0.78);
          }

          // 4. REVERSED-DRUM INWARD-SUCKING CRIMSON RESONANCE (shrinks INWARD into 94 BPM snares!)
          float invRad = 1.0 - fract(uBeatPhase * 0.25);
          float revRing = exp(-pow((rC - (0.16 + invRad * 1.05)) / (0.09 + uRevSwell * 0.04), 2.0))
                        * smoothstep(0.0, 0.18, invRad) * smoothstep(1.0, 0.78, invRad);
          c1 += vec3(0.88, 0.065, 0.085) * revRing * (0.24 + uRevSwell * 0.52) * smoothstep(0.04, 0.18, uProg1);

          // 5. Panavision Anamorphic Horizontal Crimson Flare slicing across the frame on snares
          float armY = 0.52 + sin(uBeatPhase * 0.3927) * 0.025;
          float anamY = exp(-abs(uv.y - armY) * (24.0 - uSnare * 8.0));
          float anamX = exp(-abs(uv.x - 0.50) * 1.15);
          c1 += vec3(0.94, 0.08, 0.10) * anamY * anamX * (uLustFlare + uLustCollage * 0.55) * (0.26 + uSnare * 0.65);

          // 6. Reverse-Time Rising Water / Silver Rain Streaks ("I need some water...")
          float rainSpeed = 2.6 + uLustShaft * 2.2;
          float rLane = sin(uv.x * uAspect * 44.0 + n1 * 3.8);
          float rDrop = sin(uv.y * 18.0 - uTime * rainSpeed + n2 * 6.0);
          float revRain = smoothstep(0.82, 0.98, rLane) * smoothstep(0.45, 0.92, rDrop);
          c1 += mix(vec3(0.72, 0.76, 0.82), vec3(0.95, 0.20, 0.22), 0.25 + uLustCollage * 0.45) * revRain * (0.22 + uRevSwell * 0.20);

          // 7. Sparse 8-Bar Chiaroscuro Phrase Accent
          c1 += vec3(0.42, 0.44, 0.48) * smoke * uLustFlash * 0.55;

          col += c1 * uW1;
        }

        // =====================================================================
        // CHAPTER III — "FEAR." (5-ACT 75 BPM THEATRICAL NOIR STAGE DRAMA)
        // =====================================================================
        if (uW2 > 0.004) {
          float pleats = 0.88 + 0.12 * sin(uv.x * uAspect * 30.0 + n1 * 0.5);
          vec3 stageDark = vec3(0.012, 0.017, 0.024);
          vec3 scrimCol = mix(vec3(0.10, 0.15, 0.20), vec3(0.36, 0.055, 0.070), uFearCrimson);
          vec3 c2 = stageDark + scrimCol * smoke * pleats * (0.26 + uFearCrimson * 0.42);

          // 1. Primary Orbiting Overhead Stage Spotlight
          float mainBeam = spotCone(uv, uAspect, vec2(uFearSpotX, 1.18), vec2(0.50 + (0.50 - uFearSpotX) * 0.25, 0.06), uFearSpotW) * uFearSpotP;

          // 2. Act III Sweeping Street-Noir Patrol Searchlights
          float patrolVal = 0.0;
          if (uFearPatrol > 0.01) {
            float pAngL = 0.22 + (0.5 + 0.5 * sin(uBeatPhase * 0.1963)) * 0.62;
            float pAngR = 0.78 - (0.5 + 0.5 * cos(uBeatPhase * 0.1963 * 0.85)) * 0.62;
            float pL = spotCone(uv, uAspect, vec2(0.06, 1.14), vec2(pAngL, 0.08), 0.13);
            float pR = spotCone(uv, uAspect, vec2(0.94, 1.14), vec2(pAngR, 0.08), 0.13);
            patrolVal = (pL + pR) * uFearPatrol * (0.55 + smoke * 0.70);
          }

          // 3. Act IV Monumental Vertical Cathedral-Stage Columns & Arterial-Crimson Scrim Bleed
          if (uFearCrimson > 0.01) {
            float pillars = pow(0.5 + 0.5 * sin(uv.x * uAspect * 6.0 + n1 * 0.8), 3.6);
            float colBars = pillars * smoothstep(0.05, 0.55, uv.y) * smoothstep(1.0, 0.72, uv.y) * uFearCrimson;
            float crimHalo = exp(-length((uv - vec2(0.50, 0.46)) * vec2(uAspect * 0.65, 1.0)) * 1.75) * uFearCrimson;
            c2 += vec3(0.72, 0.075, 0.095) * (crimHalo * (0.55 + uSunBeat * 0.32) + colBars * 0.34);
          }

          vec3 beamCol = mix(vec3(0.58, 0.72, 0.80), vec3(0.86, 0.38, 0.36), uFearCrimson * 0.32 + uImpactFlash * 0.45);
          c2 += beamCol * mainBeam * (0.58 + smoke * 0.62) * (0.52 + uSunBeat * 0.18);
          c2 += mix(vec3(0.50, 0.64, 0.74), vec3(0.84, 0.56, 0.34), 0.25) * patrolVal * 0.46;

          // 4. Rolling Low Dry-Ice Stage Fog
          float fog1 = fbm(vec2(uv.x * 3.0 - uTime * 0.10, uv.y * 4.8 + uTime * 0.025));
          float fog2 = fbm(vec2(uv.x * 4.8 - uTime * 0.16, uv.y * 5.6 + fog1 * 1.1));
          float floorFog = smoothstep(0.38, 0.0, uv.y) * smoothstep(0.24, 0.80, fog2);
          c2 += mix(vec3(0.28, 0.38, 0.45), vec3(0.60, 0.12, 0.14), uFearCrimson * 0.55) * floorFog * (0.48 + uFearSpotP * 0.22);

          // 5. Spine arrow impact crimson flash
          c2 += vec3(0.82, 0.10, 0.12) * exp(-rC * 1.35) * uImpactFlash * 0.55;

          col += c2 * uW2;
        }

        // Authentic 35mm silver-halide cinema grain + subtle perimeter framing vignette
        float grain = (hash(floor(uv * vec2(360.0, 230.0)) + floor(uTime * 20.0) * 17.7) - 0.5) * 0.048;
        col += vec3(grain);
        float vig = smoothstep(0.42, 1.14, length((uv - vec2(0.5, 0.48)) * vec2(1.08, 1.02)));
        col *= (1.0 - vig * 0.54);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// PART 0 ("BLOOD.") — INK-DISSOLVED PORTRAIT + ECHO PHANTOMS + ELECTRIC BOLTS
// ============================================================================
function makePart1PortraitMaterial(tex, isEcho = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSunBeat: { value: 0 },
      uBeatPhase: { value: 0 },
      uStainedGlass: { value: 0 }, // Beat-synced cathedral stained-glass mosaic effect over Kendrick's portrait!
      uGrow: { value: 0.3 },
      uIsEcho: { value: isEcho ? 1.0 : 0.0 },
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
      uniform float uSunBeat;
      uniform float uBeatPhase;
      uniform float uStainedGlass;
      uniform float uGrow;
      uniform float uIsEcho;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 hash2(vec2 p) {
        return vec2(
          fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453),
          fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453)
        );
      }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      // Exact Voronoi stained-glass solver returning vec4(edgeDist, cellHash, cellCenterU, cellCenterV)
      vec4 portraitVoronoi(vec2 uv, vec2 scale) {
        vec2 x = uv * scale;
        vec2 n = floor(x);
        vec2 f = fract(x);
        vec2 mg, mr;
        float md = 8.0;
        vec2 mCenter = x;
        vec2 mId = vec2(0.0);
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = 0.14 + 0.72 * hash2(n + g);
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < md) { md = d; mr = r; mg = g; mId = n + g; mCenter = n + g + o; }
          }
        }
        md = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = mg + vec2(float(i), float(j));
            vec2 o = 0.14 + 0.72 * hash2(n + g);
            vec2 r = g + o - f;
            if (dot(mr - r, mr - r) > 0.0001) {
              md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
            }
          }
        }
        return vec4(md, hash(mId * 1.73), mCenter.x / scale.x, mCenter.y / scale.y);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.035, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        float chroma = (0.002 + uSunBeat * 0.005 * (0.5 + uGrow)) * smoothstep(0.25, 0.92, vUv.y);
        float rC = texture2D(uMap, clamp(vUv + vec2(chroma, 0.0), 0.002, 0.998)).r;
        vec4 base = texture2D(uMap, vUv);
        float bC = texture2D(uMap, clamp(vUv - vec2(chroma, 0.0), 0.002, 0.998)).b;
        vec3 col = vec3(rC, base.g, bC);

        float isCoralBg = smoothstep(0.18, 0.36, base.r - base.g) * smoothstep(0.70, 0.92, base.r) * smoothstep(0.18, 0.42, base.g);
        float distHero = length((vUv - vec2(0.50, 0.44)) * vec2(1.38, 1.02));
        float inkNoise = noise(vUv * 9.0 + vec2(uTime * 0.22, -uTime * 0.28));
        float bgCut = smoothstep(0.36, 0.72, distHero + (inkNoise - 0.5) * 0.14) * isCoralBg;

        float isWhiteTee = smoothstep(0.74, 0.94, min(col.r, min(col.g, col.b)));
        float isDarkInk = 1.0 - smoothstep(0.08, 0.32, dot(col, vec3(0.3, 0.6, 0.1)));
        vec3 crimsonGrade = col * vec3(0.84, 0.42, 0.36);
        vec3 teeIvory = col * vec3(0.92, 0.87, 0.83);
        col = mix(crimsonGrade, teeIvory, isWhiteTee);
        col = mix(col, vec3(0.03, 0.01, 0.015), isDarkInk * 0.85);

        float sweep = 0.76 + 0.34 * exp(-pow((vUv.x - (0.50 + sin(uTime * 0.42) * 0.26)) / 0.34, 2.0));
        col *= sweep * (0.94 + uSunBeat * 0.16);

        // SILKY DARKROOM-BLENDED STAINED-GLASS FIGURE GLAZE (strictly on Kendrick's figure!)
        //   Preserves 100% of Kendrick's crisp portrait anatomy while smoothly etching delicate
        //   cathedral lead seams & translucent cobalt/crimson/ivory jewel-glass tones across his
        //   figure in a silky top-down light wave synced to 78.5 BPM (ZERO patchy cell pop-in!).
        if (uStainedGlass > 0.004 && uIsEcho < 0.5) {
          float figureMask = (1.0 - smoothstep(0.06, 0.50, bgCut)) * smoothstep(0.03, 0.16, vUv.y);
          vec4 vor = portraitVoronoi(vUv, vec2(7.5, 9.8));

          // Silky directional light-wave dissolve across Kendrick's silhouette (zero random speckled popping!)
          float wavePos = (1.0 - vUv.y) * 0.65 + abs(vUv.x - 0.52) * 0.35;
          float glassBlend = smoothstep(wavePos - 0.36, wavePos + 0.28, uStainedGlass * 1.32) * figureMask;
          // Soft leading shimmer right along the transition front as glass crystallizes!
          float frontGlow = smoothstep(0.05, 0.45, glassBlend) * (1.0 - smoothstep(0.55, 0.98, glassBlend));

          // Preserve real portrait contours cleanly while blending subtle stained-glass facet tonal shifts!
          float eyeKeep = exp(-length((vUv - vec2(0.60, 0.57)) * vec2(4.5, 6.8)) * 1.65);
          vec3 cellCol = texture2D(uMap, clamp(vor.zw, 0.004, 0.996)).rgb;
          float cellWhite = smoothstep(0.72, 0.94, min(cellCol.r, min(cellCol.g, cellCol.b)));
          float cellDark = 1.0 - smoothstep(0.08, 0.34, dot(cellCol, vec3(0.3, 0.6, 0.1)));

          // Subtle translucent jewel-glass color tint layered gently OVER real portrait detail (never blocky blobs!)
          float paneTintVar = (vor.y - 0.5) * 0.24;
          vec3 jewelFace = col * (0.94 + paneTintVar) + vec3(0.18, 0.04, 0.07) * (0.4 + vor.y * 0.6);
          vec3 jewelBraid = mix(col, vec3(0.14, 0.16, 0.38) * (0.65 + vor.y * 0.55), 0.48 * smoothstep(0.35, 0.88, vor.y));
          vec3 jewelTee = col * vec3(0.97, 0.95, 0.93) * (0.92 + vor.y * 0.12);
          vec3 glassCol = mix(jewelFace, jewelTee, isWhiteTee);
          glassCol = mix(glassCol, jewelBraid, isDarkInk * 0.72);
          // Delicate stained-glass internal bevel & backlit shimmer synced smoothly to 78.5 BPM!
          float shimmer = 0.5 + 0.5 * sin(uBeatPhase * 1.5708 + vor.y * 4.5);
          float innerBevel = smoothstep(0.02, 0.16, vor.x);
          glassCol *= (0.90 + innerBevel * 0.14 + shimmer * 0.14 + uSunBeat * 0.14);
          glassCol += vec3(0.95, 0.42, 0.30) * frontGlow * 0.22;

          // Refined organic dark-ink stained-glass lead seams (feathered smoothly, never harsh thick stripes!)
          float leadW = mix(mix(0.036, 0.048, isWhiteTee), 0.012, eyeKeep);
          float leadLine = 1.0 - smoothstep(leadW * 0.35, leadW * 1.15, vor.x);
          vec3 leadedGlass = mix(glassCol, vec3(0.018, 0.012, 0.020), leadLine * (0.82 - eyeKeep * 0.62));

          col = mix(col, leadedGlass, glassBlend * 0.86);
        }

        if (uIsEcho > 0.5) {
          float lum = dot(base.rgb, vec3(0.3, 0.6, 0.1));
          float inkLine = (1.0 - smoothstep(0.05, 0.38, lum)) + isWhiteTee * 0.25;
          col = mix(vec3(0.85, 0.10, 0.10), vec3(1.0, 0.55, 0.42), isWhiteTee);
          float alphaEcho = inkLine * (1.0 - bgCut) * smoothstep(0.06, 0.22, vUv.y) * uOpacity * winMask;
          gl_FragColor = vec4(col, clamp(alphaEcho, 0.0, 0.65));
          return;
        }

        float edgeX = smoothstep(0.02, 0.22, vUv.x) * smoothstep(0.98, 0.78, vUv.x);
        float edgeY = smoothstep(0.01, 0.12, vUv.y) * smoothstep(0.99, 0.82, vUv.y);
        float alpha = base.a * (1.0 - bgCut * 0.94) * pow(edgeX * edgeY, 0.60) * uOpacity * winMask;

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.99));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makePart1BoltsMaterial(tex, isText = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSunBeat: { value: 0 },
      uBeatPhase: { value: 0 },
      uStainedGlass: { value: 0 }, // Beat-synced cathedral stained-glass mosaic effect over Kendrick's portrait!
      uGrow: { value: 0.3 },
      uIsText: { value: isText ? 1.0 : 0.0 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uSunBeat;
      uniform float uGrow;
      uniform float uIsText;

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;
        if (uIsText < 0.5) {
          uv.x += sin(uv.y * 44.0 + uTime * 16.0) * (0.0016 + uSunBeat * 0.0032 * (0.5 + uGrow));
          uv = clamp(uv, 0.002, 0.998);
        }
        vec4 tex = texture2D(uMap, uv);
        if (tex.a < 0.03) discard;

        if (uIsText > 0.5) {
          vec3 col = vec3(1.0, 0.16, 0.12) * (0.85 + uSunBeat * 1.05);
          gl_FragColor = vec4(col, clamp(tex.a * uOpacity * (0.55 + uSunBeat * 0.45), 0.0, 1.0));
        } else {
          float dist = length((vUv - vec2(0.56, 0.58)) * vec2(1.0, 1.25));
          float wave = 0.5 + 0.5 * sin(dist * 18.0 - uTime * (6.5 + uGrow * 3.5));
          float eyeZone = exp(-length((vUv - vec2(0.62, 0.57)) * vec2(3.8, 5.5)) * 1.6);
          float energy = (0.42 + 0.68 * pow(wave, 2.0)) * (0.60 + uSunBeat * 0.85) * (0.65 + uGrow * 0.55)
                       + eyeZone * (0.55 + uSunBeat * 0.70);
          vec3 boltCol = mix(vec3(1.0, 0.95, 0.90), vec3(1.0, 0.32, 0.20), clamp(dist * 0.82, 0.0, 0.65));
          gl_FragColor = vec4(boltCol * (1.0 + energy * 0.70), clamp(tex.a * uOpacity * clamp(energy, 0.22, 1.0), 0.0, 1.0));
        }
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

function makeLightningWingMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSunBeat: { value: 0 },
      uSeed: { value: 0 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uSunBeat;
      uniform float uSeed;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(float x) { return fract(sin(x * 127.1 + uSeed * 31.7) * 43758.5453); }

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.02, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.02, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.02, uWinTopY + 0.002, vWorldPos.y);
        if (wx * wyBot * wyTop < 0.005) discard;

        float stepT = floor(uTime * 10.0 + uSeed * 7.0);
        float jag = sin(vUv.x * 18.0 - uTime * 8.0 + uSeed * 6.28) * 0.18
                  + sin(vUv.x * 42.0 + stepT * 2.3) * 0.09
                  + (hash(floor(vUv.x * 14.0) + stepT) - 0.5) * 0.14;
        float d = abs((vUv.y - 0.5) - jag * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.72, vUv.x));
        float core = exp(-d * 34.0);
        float glow = exp(-d * 9.0) * 0.45;
        float pulse = 0.5 + 0.5 * sin(vUv.x * 10.0 - uTime * 8.5 + uSeed * 5.0);
        float taper = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.65, vUv.x);

        vec3 col = mix(vec3(1.0, 0.24, 0.16), vec3(1.0, 0.96, 0.92), smoothstep(0.25, 0.85, core));
        float alpha = (core + glow) * taper * (0.45 + 0.55 * pulse) * uOpacity * (0.65 + uSunBeat * 0.60) * wx * wyBot * wyTop;
        gl_FragColor = vec4(col * 1.25, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

// ============================================================================
// PART 0 ("BLOOD.") — SUBTLE PHOTOCHEMICAL DARKROOM CRIMSON DRIPS FROM ABOVE
//   Viscous translucent venous-crimson rivulets & glossy teardrop beads creeping
//   slowly down from the upper window lintel, framing Kendrick's portrait cleanly
//   (never cartoon paint, softly cleared around his face, surging on ~1:14 climax!)
// ============================================================================
function makeBloodDripsMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uGrow: { value: 0.3 },
      uSunBeat: { value: 0 },
      uGunshot: { value: 0 },
      uAspect: { value: 1.5 },
      uWinHalfW: { value: 0.92 },
      uSillY: { value: -0.34 },
      uWinTopY: { value: 0.90 },
    },
    vertexShader: COMMON_VERT,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uGrow;
      uniform float uSunBeat;
      uniform float uGunshot;
      uniform float uAspect;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash1(float n) { return fract(sin(n * 127.1 + 31.7) * 43758.5453123); }

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.02, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.02, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.02, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec2 uv = vUv;
        float fromTop = 1.0 - uv.y;

        // Keep Kendrick's central eyes & face softly unobstructed so drips frame the darkroom glass!
        float faceClear = smoothstep(0.15, 0.36, length((uv - vec2(0.51, 0.56)) * vec2(uAspect * 0.68, 1.0)));

        // Subtle dark venous capillary fringe clinging along the very top lintel edge
        float lintelWave = sin(uv.x * uAspect * 14.0 + uTime * 0.25) * 0.008
                         + sin(uv.x * uAspect * 31.0 - uTime * 0.18) * 0.004;
        float lintelPool = (1.0 - smoothstep(0.0, 0.036 + lintelWave + uGrow * 0.018, fromTop)) * 0.55;

        float dripAlpha = lintelPool;
        float specTotal = 0.0;
        float coreDepth = lintelPool * 0.65;

        // 14 staggered slow viscous darkroom rivulets descending organically from the top lintel!
        for (int i = 0; i < 14; i++) {
          float fi = float(i);
          float h1 = hash1(fi * 3.17 + 1.1);
          float h2 = hash1(fi * 7.31 + 2.7);
          float h3 = hash1(fi * 11.53 + 5.3);

          // Distribute across top width, slightly favoring left/right framing lanes
          float laneX = (fi + 0.32 + h1 * 0.36) / 14.0;
          // Staggered progressive unlock across the song (early subtle drips -> richer climax!)
          float unlock = smoothstep(h2 * 0.42, h2 * 0.42 + 0.28, uGrow + uGunshot * 0.65);
          if (unlock < 0.01) continue;

          // Viscous gravity cycle: slow creep down the glass, pausing slightly before resetting cleanly
          float speed = 0.026 + h3 * 0.034 + uGunshot * 0.04;
          float cyc = fract(uTime * speed + h2 * 1.9);
          // Smooth viscous acceleration curve + subtle beat pull
          float maxReach = (0.24 + h1 * 0.58) * (0.55 + uGrow * 0.52 + uGunshot * 0.35);
          float headY = smoothstep(0.0, 0.84, cyc) * maxReach;
          float fadeOut = 1.0 - smoothstep(0.84, 0.99, cyc);

          // Gentle liquid micro-meander as the rivulet rolls down the pane
          float meander = sin(fromTop * (14.0 + h1 * 10.0) + fi * 2.1) * 0.0038
                        + sin(fromTop * 29.0 - fi * 3.7) * 0.0016;
          float dx = (uv.x - (laneX + meander)) * uAspect;

          // 1. Slender translucent capillary trail from top lintel down to the bead
          float trailW = (0.0042 + h3 * 0.0034) * (1.0 - smoothstep(0.0, max(0.05, headY), fromTop) * 0.42);
          float inTrailY = smoothstep(headY + 0.012, headY - 0.016, fromTop) * smoothstep(-0.01, 0.02, fromTop);
          float trail = exp(-pow(dx / max(0.0015, trailW), 2.0)) * inTrailY * (0.48 + 0.32 * smoothstep(0.0, 0.16, headY - fromTop));

          // 2. Glossy teardrop bead swelling at the leading tip of the rivulet!
          vec2 beadRel = vec2(dx, (fromTop - headY) * 0.82);
          float beadR = 0.0085 + h3 * 0.0055;
          float beadDist = length(beadRel / vec2(beadR, beadR * 1.48));
          float bead = (1.0 - smoothstep(0.55, 1.05, beadDist)) * smoothstep(0.015, 0.06, headY);

          // Tiny glossy specular crescent highlight on the upper-left curve of the wet bead!
          vec2 specRel = beadRel - vec2(-beadR * 0.28, -beadR * 0.36);
          float beadSpec = exp(-dot(specRel, specRel) / max(0.000004, beadR * beadR * 0.16)) * bead;

          float dVal = max(trail * 0.62, bead * 0.95) * unlock * fadeOut;
          dripAlpha = max(dripAlpha, dVal);
          coreDepth = max(coreDepth, bead * unlock * fadeOut);
          specTotal += beadSpec * unlock * fadeOut;
        }

        // Apply subtle central face clearance (keep lintel pool intact, clear central face gently)
        float spatialMask = mix(1.0, 0.28 + 0.72 * faceClear, smoothstep(0.08, 0.24, fromTop));
        dripAlpha *= spatialMask;
        specTotal *= spatialMask;

        if (dripAlpha < 0.012) discard;

        // Deep photochemical venous-crimson liquid (dark oxblood core -> backlit arterial ruby rim -> wet specular glint!)
        vec3 oxblood = vec3(0.18, 0.008, 0.012);
        vec3 venousCrimson = vec3(0.56, 0.032, 0.042);
        vec3 col = mix(venousCrimson, oxblood, clamp(coreDepth * 0.85, 0.0, 0.85));
        col *= (0.84 + uSunBeat * 0.28 + uGunshot * 0.45);
        col += vec3(0.96, 0.46, 0.40) * clamp(specTotal, 0.0, 1.0) * (0.48 + uSunBeat * 0.42);

        // Keep translucent & filmic — never opaque cartoon red paint!
        float finalA = clamp(dripAlpha * 0.74 * uOpacity * winMask, 0.0, 0.78);
        gl_FragColor = vec4(col, finalA);
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// PART 1 ("LUST.") — SIN-CITY MONOCHROME CROWD + FLOATING HERO + TORN-PAPER COLLAGE!
// ============================================================================
function makePart2CrowdMaterial(tex, isSideWing = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uBeatPhase: { value: 0 },
      uRevSwell: { value: 0 },
      uBlinds: { value: 0 },
      uVortex: { value: 0 },
      uFlash: { value: 0 },
      uGrow: { value: 0.3 },
      uIsSideWing: { value: isSideWing ? 1.0 : 0.0 },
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
      uniform float uRevSwell;
      uniform float uBlinds;
      uniform float uVortex;
      uniform float uFlash;
      uniform float uGrow;
      uniform float uIsSideWing;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.03, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec2 cUv = vUv;
        if (uVortex > 0.01) {
          vec2 d = cUv - vec2(0.5, 0.52);
          float r = length(d);
          float sw = uVortex * 0.24 * exp(-r * 2.2) * sin(uBeatPhase * 0.3927);
          float cs = cos(sw); float sn = sin(sw);
          cUv = vec2(0.5, 0.52) + vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
        }
        cUv += vec2(sin(cUv.y * 8.0 + uBeatPhase * 1.57) * 0.006, cos(cUv.x * 6.5 - uBeatPhase * 1.57) * 0.005);
        cUv = clamp(cUv, 0.002, 0.998);
        vec4 s = texture2D(uMap, cUv);

        float isRed = smoothstep(0.08, 0.22, s.r - max(s.g, s.b)) * smoothstep(0.14, 0.34, s.r);
        float lum = dot(s.rgb, vec3(0.299, 0.587, 0.114));
        float contrast = clamp((lum - 0.05) * (1.26 + uFlash * 0.35), 0.0, 1.0);
        vec3 mono = vec3(contrast * 0.86, contrast * 0.88, contrast * 0.94);

        float spotX = 0.50 + sin(uBeatPhase * 0.1963 + uIsSideWing * 1.6) * 0.36;
        float spotY = 0.54 + cos(uBeatPhase * 0.1963) * 0.22;
        float spot = 0.34 + 0.82 * exp(-length((vUv - vec2(spotX, spotY)) * vec2(1.3, 1.0)) * 2.0);
        mono *= spot * (0.82 + uRevSwell * 0.32 + uFlash * 0.45);

        if (uBlinds > 0.01) {
          float bWave = smoothstep(-0.1, 0.35, sin(vUv.x * 11.0 + vUv.y * 14.0 - uTime * 0.35));
          mono *= mix(1.0, 0.38 + 0.72 * bWave, uBlinds * 0.75);
        }

        float centerProx = exp(-length((vUv - vec2(0.50, 0.56)) * vec2(1.4, 1.2)) * 2.1);
        mono += vec3(0.60, 0.04, 0.06) * centerProx * (0.18 + uGrow * 0.24 + uRevSwell * 0.32) * (1.0 - uIsSideWing * 0.75);

        float ex = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);
        float ey = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
        float mask = pow(ex * ey, 0.68);
        if (uIsSideWing > 0.5) {
          mask *= (1.0 - isRed * 0.92) * 0.56;
        } else {
          mono *= (1.0 - isRed * 0.70);
        }

        gl_FragColor = vec4(mono, clamp(mask * uOpacity * winMask, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makePart2FloatingHeroMaterial(tex, isEcho = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uRevSwell: { value: 0 },
      uSnare: { value: 0 },
      uGrow: { value: 0.3 },
      uIsEcho: { value: isEcho ? 1.0 : 0.0 },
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
      uniform float uRevSwell;
      uniform float uSnare;
      uniform float uGrow;
      uniform float uIsEcho;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.03, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 s = texture2D(uMap, vUv);

        float redSuit = smoothstep(0.08, 0.22, s.r - max(s.g, s.b)) * smoothstep(0.12, 0.32, s.r);
        float faceCore = exp(-length((vUv - vec2(0.51, 0.78)) * vec2(4.4, 6.4)) * 1.45);
        float chestFill = exp(-length((vUv - vec2(0.52, 0.56)) * vec2(3.5, 3.0)) * 1.55) * smoothstep(0.03, 0.14, s.r - s.b);
        float heroMask = clamp(max(redSuit, max(faceCore, chestFill)), 0.0, 1.0);
        if (heroMask < 0.04) discard;

        vec3 col = s.rgb * vec3(1.24, 0.84, 0.80);
        col += vec3(0.55, 0.035, 0.055) * redSuit * (0.20 + uRevSwell * 0.42 + uSnare * 0.28 + uGrow * 0.18);
        float crownLit = exp(-length((vUv - vec2(0.51, 0.78)) * vec2(2.6, 3.6)) * 1.35);
        col += vec3(0.98, 0.90, 0.86) * crownLit * (0.18 + uSnare * 0.26);

        if (uIsEcho > 0.5) {
          col = mix(vec3(0.78, 0.04, 0.07), col, 0.42);
          gl_FragColor = vec4(col, clamp(heroMask * uOpacity * 0.52 * winMask, 0.0, 0.58));
          return;
        }

        float edgeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
        gl_FragColor = vec4(col, clamp(heroMask * edgeY * uOpacity * winMask, 0.0, 0.99));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// MIXED-MEDIA COLLAGE ELEMENT 1: ANXIOUS TANGLED INK-SCRIBBLE STORM CLOUD
//   Hovering over Kendrick's hunched head in FEAR. — organic stop-motion
//   hand-drawn turbulence + 75 BPM snare shiver + Age 27 crimson edge glow!
// ============================================================================
function makeScribbleCloudMaterial(tex, isBackLayer = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uAnxiety: { value: 0 },
      uCrimson: { value: 0 },
      uSnare: { value: 0 },
      uIsBack: { value: isBackLayer ? 1.0 : 0.0 },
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
      uniform float uAnxiety;
      uniform float uCrimson;
      uniform float uSnare;
      uniform float uIsBack;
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

        // 10-fps authentic hand-drawn stop-motion ink boil so the scribble feels alive!
        float stepT = floor(uTime * (6.0 + uAnxiety * 6.0));
        float warpAmt = 0.006 + uAnxiety * 0.012 + uSnare * 0.010;
        vec2 uv = vUv;
        uv.x += sin(vUv.y * 22.0 + stepT * 2.1 + uIsBack * 3.1) * warpAmt;
        uv.y += cos(vUv.x * 19.0 - stepT * 1.7 + uIsBack * 2.4) * warpAmt;
        uv = clamp(uv, 0.002, 0.998);

        vec4 s = texture2D(uMap, uv);
        if (s.a < 0.06) discard;

        float isWhiteStroke = smoothstep(0.45, 0.72, s.r);
        vec3 blackInk = vec3(0.012, 0.016, 0.022);
        vec3 whiteChalk = mix(vec3(0.76, 0.84, 0.90), vec3(0.95, 0.34, 0.34), uCrimson * 0.62 + uSnare * 0.25);
        vec3 col = mix(blackInk, whiteChalk, isWhiteStroke);
        if (uIsBack > 0.5) {
          col = mix(vec3(0.02, 0.025, 0.035), vec3(0.68, 0.14, 0.16), isWhiteStroke * (0.25 + uCrimson * 0.65));
        }

        // Soft elliptical outer feather so it dissolves effortlessly into the spotlight cone
        float r = length((vUv - vec2(0.5)) * vec2(1.85, 1.95));
        float edge = 1.0 - smoothstep(0.76, 1.02, r);
        float alpha = s.a * edge * uOpacity * winMask;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// MIXED-MEDIA COLLAGE ELEMENT 3: MONOCHROME REACHING HANDS (INDIVIDUAL 3D ARMS!)
//   Darkroom silver-gelatin halftone hands rising & swaying along the windowsill
//   with arterial-crimson fingertip rim light in LUST. & cold misty dread in FEAR.!
// ============================================================================
function makeReachingHandMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uRimColor: { value: new THREE.Color(0xc41828) },
      uRimStrength: { value: 0.45 },
      uDarkness: { value: 0.78 },
      uBeat: { value: 0 },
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
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform float uDarkness;
      uniform float uBeat;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.02, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.02, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.02, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 s = texture2D(uMap, vUv);
        if (s.a < 0.05) discard;

        float lum = dot(s.rgb, vec3(0.299, 0.587, 0.114));
        // High-contrast 35mm darkroom monochrome grading (darker toward wrist, lit fingertips!)
        float wristShadow = smoothstep(0.0, 0.42, vUv.y);
        float contrast = clamp((lum - 0.08) * 1.22, 0.0, 1.0) * mix(0.24, uDarkness, wristShadow);
        vec3 col = vec3(contrast * 0.90, contrast * 0.92, contrast * 0.96);

        // Top-down dramatic rim light hitting the outstretched fingers!
        float tipZone = smoothstep(0.48, 0.96, vUv.y) * smoothstep(0.18, 0.72, lum);
        col += uRimColor * tipZone * uRimStrength * (0.72 + uBeat * 0.55);

        gl_FragColor = vec4(col, clamp(s.a * uOpacity * winMask, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// MIXED-MEDIA COLLAGE ELEMENT 4: GHOSTLY MONOCHROME "DAMN."-EYES HEAD ECHO
//   Drifts subtly through the outer darkroom mist on 8-bar musical swells!
// ============================================================================
function makeCollageHeadMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uBeat: { value: 0 },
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
      uniform float uBeat;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.03, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        vec4 s = texture2D(uMap, vUv);
        if (s.a < 0.04) discard;

        float isRedEye = smoothstep(0.18, 0.38, s.r - s.b);
        float lum = dot(s.rgb, vec3(0.299, 0.587, 0.114));
        vec3 mono = vec3(lum * 0.68, lum * 0.70, lum * 0.75);
        vec3 redBar = vec3(1.0, 0.12, 0.14) * (0.95 + uBeat * 0.55);
        vec3 col = mix(mono, redBar, isRedEye);

        float alpha = s.a * mix(0.75, 1.0, isRedEye) * uOpacity * winMask;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

// ============================================================================
// PART 2 ("FEAR.") — 5-ACT LUMINOUS SILHOUETTE + OPTICAL MOVING WALL SHADOW
// ============================================================================
function makePart3FearBaseMaterial(tex, isLoomingShadow = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uBeatPhase: { value: 0 },
      uSunBeat: { value: 0 },
      uCrimson: { value: 0 },
      uImpactFlash: { value: 0 },
      uIsShadow: { value: isLoomingShadow ? 1.0 : 0.0 },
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
      uniform float uSunBeat;
      uniform float uCrimson;
      uniform float uImpactFlash;
      uniform float uIsShadow;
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

        vec2 uv = vUv;
        float bodyZone = smoothstep(0.18, 0.88, uv.y) * smoothstep(0.28, 0.42, uv.x) * smoothstep(0.74, 0.58, uv.x);
        uv.x += sin(uBeatPhase * 1.5708) * 0.0045 * bodyZone;
        uv.y += abs(sin(uBeatPhase * 3.14159)) * 0.0030 * bodyZone;
        uv = clamp(uv, 0.002, 0.998);

        vec4 tex = texture2D(uMap, uv);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        float radDist = length((vUv - vec2(0.50, 0.52)) * vec2(1.18, 1.06));
        float radialFade = smoothstep(0.49, 0.23, radDist);
        float inCenterHalo = exp(-length((vUv - vec2(0.50, 0.52)) * vec2(2.3, 1.5)) * 1.45);
        float isFigure = (1.0 - smoothstep(0.055, 0.135, lum))
                       * smoothstep(0.32, 0.42, vUv.x) * smoothstep(0.70, 0.60, vUv.x)
                       * smoothstep(0.08, 0.20, vUv.y) * smoothstep(0.92, 0.80, vUv.y);

        if (uIsShadow > 0.5) {
          float alphaS = isFigure * radialFade * uOpacity * 0.42 * winMask;
          if (alphaS < 0.005) discard;
          gl_FragColor = vec4(vec3(0.008, 0.010, 0.016), alphaS);
          return;
        }

        float isBacklit = smoothstep(0.05, 0.22, lum);
        vec3 backlitCol = mix(vec3(0.46, 0.60, 0.70), vec3(0.84, 0.22, 0.24), uCrimson * 0.55 + uImpactFlash * 0.60);
        vec3 col = tex.rgb * (1.28 + uSunBeat * 0.28) + backlitCol * isBacklit * (0.30 + uCrimson * 0.28 + uSunBeat * 0.18);

        col = mix(col, vec3(0.012, 0.015, 0.020), isFigure * 0.94);
        float spineDist = length((vUv - vec2(0.56, 0.62)) * vec2(1.9, 1.4));
        col += vec3(0.96, 0.16, 0.18) * exp(-spineDist * 5.8) * (uImpactFlash * 0.95 + uCrimson * 0.28 * uSunBeat);

        float alphaHalo = clamp(max(isFigure, smoothstep(0.08, 0.28, lum) * inCenterHalo * 1.25) * radialFade, 0.0, 1.0);
        gl_FragColor = vec4(col, clamp(alphaHalo * uOpacity * winMask, 0.0, 0.98));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makePart3ArrowMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uGlint: { value: 0 },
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
      uniform float uGlint;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.02, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.02, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.02, uWinTopY + 0.002, vWorldPos.y);
        if (wx * wyBot * wyTop < 0.005) discard;

        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.04) discard;
        vec3 col = mix(vec3(0.02, 0.025, 0.032), vec3(0.95, 0.20, 0.22), uGlint * 0.65);
        gl_FragColor = vec4(col, clamp(tex.a * uOpacity * wx * wyBot * wyTop, 0.0, 0.99));
      }
    `,
    transparent: true,
    depthWrite: false,
  })
}

function makeParticleTex() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.42, 'rgba(255,215,205,0.52)')
  g.addColorStop(1, 'rgba(255,215,205,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(c)
}

export class DamnScene {
  constructor(parentScene) {
    this.parentScene = parentScene
    this.root = new THREE.Group()
    this.root.visible = false
    this.parentScene.add(this.root)

    this.winW = 1.84
    this.winH = 1.24
    this.sillY = -0.34
    this.winTopY = 0.90
    this.winHalfW = 0.92
    this.isPortrait = false

    this.active = false
    this.fade = 0
    this.partIndex = 0 // 0=BLOOD, 1=LUST, 2=FEAR
    this.partWeights = [1, 0, 0]
    this.partElapsed = 0
    this.seqElapsed = 0
    const urlT = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('damnTime') : null
    this.urlDebugTime = urlT !== null && urlT !== '' && !Number.isNaN(Number(urlT)) ? Number(urlT) : null
    this.lastMs = performance.now()
    this.smoothBeat = 0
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

    // 1. FULL-PANORAMIC 5-ACT NOIR WORLD BACKDROP
    this.bgMat = makePanoramicNoirWorldMaterial()
    this.bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.bgMat)
    this.bgMesh.position.set(0, 0, -3.65)
    this.root.add(this.bgMesh)

    // =========================================================================
    // PART 0 — "BLOOD."
    // =========================================================================
    this.p1Group = new THREE.Group()
    this.root.add(this.p1Group)
    const p1BaseTex = loadTex(p1BaseSrc)
    this.p1BaseMat = makePart1PortraitMaterial(p1BaseTex, false)
    this.p1EchoLMat = makePart1PortraitMaterial(p1BaseTex, true)
    this.p1EchoRMat = makePart1PortraitMaterial(p1BaseTex, true)
    this.p1BoltsMat = makePart1BoltsMaterial(loadTex(p1BoltsSrc), false)
    this.p1TextMat = makePart1BoltsMaterial(loadTex(p1TextSrc), true)
    this.allWindowMats.push(this.p1BaseMat, this.p1EchoLMat, this.p1EchoRMat)

    const p1Geo = new THREE.PlaneGeometry(720 / 920, 1)
    this.p1EchoL = new THREE.Mesh(p1Geo, this.p1EchoLMat)
    this.p1EchoL.position.z = -0.025
    this.p1EchoR = new THREE.Mesh(p1Geo, this.p1EchoRMat)
    this.p1EchoR.position.z = -0.025
    this.p1BaseMesh = new THREE.Mesh(p1Geo, this.p1BaseMat)
    this.p1BoltsMesh = new THREE.Mesh(p1Geo, this.p1BoltsMat)
    this.p1BoltsMesh.position.z = 0.012
    this.p1TextMesh = new THREE.Mesh(p1Geo, this.p1TextMat)
    this.p1TextMesh.position.z = 0.018
    this.p1Group.add(this.p1EchoL, this.p1EchoR, this.p1BaseMesh, this.p1BoltsMesh, this.p1TextMesh)

    this.p1Arcs = []
    const arcGeo = new THREE.PlaneGeometry(1, 0.24)
    arcGeo.translate(0.5, 0, 0)
    for (let i = 0; i < 14; i++) {
      const mat = makeLightningWingMaterial()
      mat.uniforms.uSeed.value = i * 1.37
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(arcGeo, mat)
      const isRight = i % 2 === 0
      const fanIdx = Math.floor(i / 2)
      const baseAngle = isRight ? (-0.62 + fanIdx * 0.22) : (Math.PI - (-0.62 + fanIdx * 0.22))
      mesh.position.set(0, 0.04, -3.32 + (i % 3) * 0.005)
      mesh.rotation.z = baseAngle
      this.root.add(mesh)
      this.p1Arcs.push({ mesh, mat, baseAngle, unlockProg: fanIdx * 0.11, lenScale: 0.72 + (i % 4) * 0.16 })
    }

    // Subtle photochemical crimson drips descending from the upper window lintel (strictly for BLOOD.!)
    this.p1DripsMat = makeBloodDripsMaterial()
    this.allWindowMats.push(this.p1DripsMat)
    this.p1DripsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.p1DripsMat)
    this.p1DripsMesh.position.set(0, 0, -3.14)
    this.p1DripsMesh.visible = false
    this.root.add(this.p1DripsMesh)

    // Shared Collage Textures for LUST. & FEAR.
    const headTex = loadTex(collageHeadSrc)
    const scribbleTex = loadTex(collageScribbleSrc)
    const handTexs = [loadTex(hand0Src), loadTex(hand1Src), loadTex(hand2Src), loadTex(hand3Src)]
    const handAspects = [271 / 460, 234 / 460, 273 / 460, 250 / 460]

    // =========================================================================
    // PART 1 — "LUST." (5-Act Sin-City Levitation + Triptych Orbit + Reaching Hands!)
    // =========================================================================
    this.p2Group = new THREE.Group()
    this.root.add(this.p2Group)
    const p2Tex = loadTex(p2FullSrc)
    const p2Geo = new THREE.PlaneGeometry(560 / 960, 1)

    this.p2WingLMat = makePart2CrowdMaterial(p2Tex, true)
    this.p2WingRMat = makePart2CrowdMaterial(p2Tex, true)
    this.p2CenterCrowdMat = makePart2CrowdMaterial(p2Tex, false)
    this.p2HeroMat = makePart2FloatingHeroMaterial(p2Tex, false)
    this.p2EchoLMat = makePart2FloatingHeroMaterial(p2Tex, true)
    this.p2EchoRMat = makePart2FloatingHeroMaterial(p2Tex, true)
    this.allWindowMats.push(
      this.p2WingLMat,
      this.p2WingRMat,
      this.p2CenterCrowdMat,
      this.p2HeroMat,
      this.p2EchoLMat,
      this.p2EchoRMat
    )

    this.p2WingL = new THREE.Mesh(p2Geo, this.p2WingLMat)
    this.p2WingL.position.set(-0.52, -0.02, -0.08)
    this.p2WingL.scale.set(-1.18, 1.06, 1)

    this.p2WingR = new THREE.Mesh(p2Geo, this.p2WingRMat)
    this.p2WingR.position.set(0.52, -0.02, -0.08)
    this.p2WingR.scale.set(-1.18, 1.06, 1)

    this.p2CenterCrowd = new THREE.Mesh(p2Geo, this.p2CenterCrowdMat)
    this.p2CenterCrowd.position.set(0, 0, -0.04)

    this.p2EchoL = new THREE.Mesh(p2Geo, this.p2EchoLMat)
    this.p2EchoL.position.z = 0.02
    this.p2EchoR = new THREE.Mesh(p2Geo, this.p2EchoRMat)
    this.p2EchoR.position.z = 0.02
    this.p2HeroMesh = new THREE.Mesh(p2Geo, this.p2HeroMat)
    this.p2HeroMesh.position.z = 0.06

    this.p2Group.add(
      this.p2WingL,
      this.p2WingR,
      this.p2CenterCrowd,
      this.p2EchoL,
      this.p2EchoR,
      this.p2HeroMesh
    )

    // =========================================================================
    // PART 2 — "FEAR." (5-Act Theatrical Noir + Live Optical Wall Shadow +
    //   Writhing Anxious Scribble Cloud + 5 Spine Arrows!)
    // =========================================================================
    this.p3Group = new THREE.Group()
    this.root.add(this.p3Group)
    const p3Tex = loadTex(p3BaseSrc)
    const p3Aspect = 1024 / 540
    const p3Geo = new THREE.PlaneGeometry(p3Aspect, 1)

    this.p3ShadowMainMat = makePart3FearBaseMaterial(p3Tex, true)
    this.p3ShadowTwinMat = makePart3FearBaseMaterial(p3Tex, true)
    this.p3BaseMat = makePart3FearBaseMaterial(p3Tex, false)
    this.p3ScribbleBackMat = makeScribbleCloudMaterial(scribbleTex, true)
    this.p3ScribbleFrontMat = makeScribbleCloudMaterial(scribbleTex, false)
    this.allWindowMats.push(
      this.p3ShadowMainMat,
      this.p3ShadowTwinMat,
      this.p3BaseMat,
      this.p3ScribbleBackMat,
      this.p3ScribbleFrontMat
    )

    this.p3ShadowMain = new THREE.Mesh(p3Geo, this.p3ShadowMainMat)
    this.p3ShadowMain.position.set(0.18, 0.06, -0.06)
    this.p3ShadowTwin = new THREE.Mesh(p3Geo, this.p3ShadowTwinMat)
    this.p3ShadowTwin.position.set(-0.28, 0.07, -0.07)

    this.p3BaseMesh = new THREE.Mesh(p3Geo, this.p3BaseMat)

    // Twin layered anxious ink-scribble storm cloud hovering DIRECTLY over Kendrick's hunched crown!
    const scribbleAspect = 342 / 234
    const scribbleGeo = new THREE.PlaneGeometry(scribbleAspect * 0.25, 0.25)
    this.p3ScribbleBack = new THREE.Mesh(scribbleGeo, this.p3ScribbleBackMat)
    this.p3ScribbleBack.position.set(-0.15, 0.34, -0.014)
    this.p3ScribbleFront = new THREE.Mesh(scribbleGeo, this.p3ScribbleFrontMat)
    this.p3ScribbleFront.position.set(-0.15, 0.34, 0.014)

    this.p3Group.add(
      this.p3ShadowMain,
      this.p3ShadowTwin,
      this.p3BaseMesh,
      this.p3ScribbleBack,
      this.p3ScribbleFront
    )

    // Story-paced 5 real spine arrows:
    const arrowSrcs = [p3Arrow0Src, p3Arrow1Src, p3Arrow2Src, p3Arrow3Src, p3Arrow4Src]
    const arrowMeta = [
      { dx: 0.07, dy: 0.58, arriveAt: 2.2 },
      { dx: 0.18, dy: 0.56, arriveAt: 16.0 },
      { dx: 0.30, dy: 0.52, arriveAt: 54.5 },
      { dx: 0.42, dy: 0.46, arriveAt: 166.0 },
      { dx: 0.54, dy: 0.36, arriveAt: 256.0 },
    ]
    this.p3Arrows = arrowSrcs.map((src, idx) => {
      const mat = makePart3ArrowMaterial(loadTex(src))
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(p3Geo, mat)
      mesh.position.z = 0.018 + idx * 0.002
      this.p3Group.add(mesh)
      return { mesh, mat, ...arrowMeta[idx] }
    })

    // 4 Outer Panoramic Phantom Shadow-Arrows streaking diagonally through the dark fog in Verse 2-3!
    this.p3StreakArrows = []
    const streakMatSrc = loadTex(p3Arrow2Src)
    for (let i = 0; i < 4; i++) {
      const mat = makePart3ArrowMaterial(streakMatSrc)
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(p3Geo, mat)
      mesh.position.z = -0.03
      this.p3Group.add(mesh)
      this.p3StreakArrows.push({
        mesh,
        mat,
        laneX: -0.58 + i * 0.38,
        period: 6.4 + i * 1.6,
        phase: i * 1.8,
      })
    }

    // =========================================================================
    // SHARED MIXED-MEDIA COLLAGE LAYERS (8 Articulated Reaching Hands +
    //   Twin Ghostly Monochrome DAMN.-Eyes Heads across BOTH LUST. & FEAR.!)
    // =========================================================================
    this.collageHands = []
    // 4 left-flank hands + 4 right-flank hands framing the center silhouette cleanly
    const handConfigs = [
      { xFrac: -0.88, texIdx: 0, flip: 1, baseH: 0.34, tilt: 0.10, phase: 0.0 },
      { xFrac: -0.68, texIdx: 1, flip: 1, baseH: 0.40, tilt: 0.05, phase: 1.1 },
      { xFrac: -0.50, texIdx: 2, flip: -1, baseH: 0.32, tilt: -0.04, phase: 2.3 },
      { xFrac: -0.34, texIdx: 3, flip: 1, baseH: 0.27, tilt: -0.08, phase: 3.4 },
      { xFrac: 0.34, texIdx: 0, flip: -1, baseH: 0.27, tilt: 0.08, phase: 0.7 },
      { xFrac: 0.50, texIdx: 3, flip: 1, baseH: 0.33, tilt: 0.04, phase: 1.9 },
      { xFrac: 0.68, texIdx: 2, flip: 1, baseH: 0.40, tilt: -0.05, phase: 3.0 },
      { xFrac: 0.88, texIdx: 1, flip: -1, baseH: 0.34, tilt: -0.10, phase: 4.2 },
    ]
    for (let i = 0; i < handConfigs.length; i++) {
      const cfg = handConfigs[i]
      const geo = new THREE.PlaneGeometry(handAspects[cfg.texIdx], 1)
      // Pivot at wrist/forearm bottom so each hand reaches upward & sways naturally!
      geo.translate(0, 0.5, 0)
      const mat = makeReachingHandMaterial(handTexs[cfg.texIdx])
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.z = -3.14 + (i % 3) * 0.008
      this.root.add(mesh)
      this.collageHands.push({ mesh, mat, ...cfg })
    }

    // Twin ghostly monochrome DAMN.-eyes collage heads drifting in the outer mist on 8-bar swells!
    const headGeo = new THREE.PlaneGeometry(212 / 262, 1)
    this.collageHeads = [-1, 1].map((side) => {
      const mat = makeCollageHeadMaterial(headTex)
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(headGeo, mat)
      mesh.position.z = -3.30
      this.root.add(mesh)
      return { mesh, mat, side }
    })

    this._buildNoirParticles()
  }

  _buildNoirParticles() {
    const count = 72
    const pos = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    this.ashData = []
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.8
      pos[i * 3 + 1] = -0.35 + Math.random() * 1.25
      pos[i * 3 + 2] = -3.10 + (i % 3) * 0.025
      sizes[i] = 3.5 + Math.random() * 8.0
      this.ashData.push({
        x0: (Math.random() - 0.5) * 1.94,
        phase: Math.random(),
        speed: 0.040 + Math.random() * 0.070,
        wob: Math.random() * Math.PI * 2,
        z: -3.10 + (i % 3) * 0.025,
      })
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    this.ashMat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: makeParticleTex() },
        uColor: { value: new THREE.Color(0xe6483e) },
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
        uniform vec3 uColor;
        uniform float uOpacity;
        void main() {
          vec4 t = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(uColor, t.a * 0.65 * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.ashPoints = new THREE.Points(geo, this.ashMat)
    this.root.add(this.ashPoints)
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
    this.isPortrait = isPortrait

    for (const m of this.allWindowMats) {
      if (m.uniforms.uWinHalfW) m.uniforms.uWinHalfW.value = winHalfW
      if (m.uniforms.uSillY) m.uniforms.uSillY.value = sillY
      if (m.uniforms.uWinTopY) m.uniforms.uWinTopY.value = winTopY
    }

    this.bgMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.bgMesh.position.set(0, winCenterY, -3.65)
    this.bgMat.uniforms.uAspect.value = aspect

    this.p1DripsMesh.scale.set(winW + 0.02, winH + 0.02, 1)
    this.p1DripsMesh.position.set(0, winCenterY, -3.14)
    this.p1DripsMat.uniforms.uAspect.value = aspect

    const p1H = isPortrait ? Math.min(winH * 0.92, (winW / (720 / 920)) * 1.06) : winH * 1.05
    this.p1BaseScale = p1H
    this.p1Group.position.set(0, winCenterY - winH * 0.01, -3.26)
    this.p1Group.scale.set(p1H, p1H, 1)

    for (const arc of this.p1Arcs) {
      arc.mesh.position.set(0, winCenterY + winH * 0.06, -3.32)
      arc.baseLen = (isPortrait ? winHalfW * 1.05 : winHalfW * 0.98) * arc.lenScale
      arc.baseThick = winH * 0.52
    }

    const p2H = isPortrait ? Math.min(winH * 0.96, (winW / (560 / 960)) * 1.12) : winH * 1.06
    this.p2BaseScale = p2H
    this.p2Group.position.set(0, winCenterY, -3.24)
    this.p2Group.scale.set(p2H, p2H, 1)

    const p3Aspect = 1024 / 540
    const p3H = isPortrait ? Math.min(winH * 0.88, (winW * 1.44) / p3Aspect) : Math.max(winH * 1.04, winW / p3Aspect)
    this.p3BaseScale = p3H
    this.p3Group.position.set(0, winCenterY - winH * 0.02, -3.22)
    this.p3Group.scale.set(p3H, p3H, 1)
  }

  setPart(partIndex) {
    const next = ((partIndex % 3) + 3) % 3
    if (next !== this.partIndex) {
      this.partIndex = next
      this.partElapsed = 0
    }
  }

  reset(partIndex = 0) {
    this.partIndex = ((partIndex % 3) + 3) % 3
    this.partWeights = [this.partIndex === 0 ? 1 : 0, this.partIndex === 1 ? 1 : 0, this.partIndex === 2 ? 1 : 0]
    this.partElapsed = 0
    this.seqElapsed = 0
  }

  hideImmediate() {
    this.fade = 0
    this.active = false
    this.root.visible = false
  }

  update({ isActive = false, partIndex = 0, songSec = 0, beatEnergy = 0 }) {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000))
    this.lastMs = now

    if (isActive) {
      this.fade = Math.min(1, this.fade + dt * 2.2)
      this.seqElapsed += dt
      this.partElapsed += dt
      this.setPart(partIndex)
    } else {
      this.fade = Math.max(0, this.fade - dt * 7.5)
      if (this.fade <= 0.002) {
        this.seqElapsed = 0
        this.partElapsed = 0
      }
    }

    this.active = this.fade > 0.004
    this.root.visible = this.active
    if (!this.active) return

    const t = this.seqElapsed
    // Lock strictly to real YouTube audio time (`songSec > 0.01`) so every cut & pulse hits on the music!
    const pt = this.urlDebugTime !== null
      ? Math.max(0, this.urlDebugTime + this.partElapsed)
      : (songSec > 0.01 ? songSec : this.partElapsed)

    for (let i = 0; i < 3; i++) {
      const target = i === this.partIndex ? 1 : 0
      const rate = target > this.partWeights[i] ? dt * 2.5 : dt * 4.2
      this.partWeights[i] += (target - this.partWeights[i]) * Math.min(1, rate)
      if (this.partWeights[i] < 0.004 && target === 0) this.partWeights[i] = 0
    }

    // Exact verified BPMs: BLOOD. = 78.5 BPM, LUST. = 94 BPM, FEAR. = 75 BPM
    const bpm = this.partIndex === 0 ? 78.5 : this.partIndex === 1 ? 94 : 75
    const totalBeats = pt / (60 / bpm)
    const beatFrac = totalBeats % 1.0
    const snareFrac = (totalBeats + 0.5) % 1.0
    const bar8Frac = (totalBeats % 32) / 32

    const kick = Math.exp(-beatFrac * 4.8)
    const snare = Math.exp(-snareFrac * 5.2)
    // Reversed-drum inward swell for LUST. (builds smoothly INTO beats/snares!)
    const revSwell = Math.pow(beatFrac, 2.2) * 0.72 + snare * 0.35

    const fullDur = PART_DURATIONS[this.partIndex] || 180
    const rawProg = clamp(pt / fullDur, 0, 1)
    const expandFactor = clamp(0.24 + smoothstep(0, 14, pt) * 0.22 + rawProg * 0.54, 0.24, 1.0)

    // Quiet during ambient intros, full groove once drums actually enter!
    let activeDrumWeight = 1.0
    if (this.partIndex === 0) {
      activeDrumWeight = 0.35
    } else if (this.partIndex === 1) {
      activeDrumWeight = smoothstep(26, 31, pt) * (1.0 - smoothstep(245, 275, pt) * 0.65)
    } else if (this.partIndex === 2) {
      activeDrumWeight = smoothstep(50, 56, pt) * (1.0 - smoothstep(370, 395, pt) * 0.85)
    }

    const rhythmicDrive = this.partIndex === 1 ? revSwell : kick
    const targetBeat = clamp(rhythmicDrive * 0.62 * (0.25 + activeDrumWeight * 0.75) + Math.min(1, beatEnergy) * 0.42, 0, 1)
    this.smoothBeat += (targetBeat - this.smoothBeat) * Math.min(1, dt * 8.5)
    const sb = this.smoothBeat

    const gunshotPulse = this.partIndex === 0 && pt >= 73.5 && pt <= 77.5
      ? Math.exp(-(pt - 73.8) * 1.45) * smoothstep(73.5, 73.85, pt)
      : 0.0

    let maxImpactFlash = 0

    // =========================================================================
    // UPDATE PART 0 — "BLOOD." (78.5 BPM Darkroom Ink-Bleed + Beat-Synced Cathedral Stained-Glass!)
    //   Sequences stained-glass mosaic smoothly IN and OUT on 4-bar / 8-bar musical phrases
    //   (plus an extra beat-reactive surge & full shattered bloom on the ~1:14 gunshot climax!)
    // =========================================================================
    let bloodStainedGlass = 0
    const w0 = this.partWeights[0] * this.fade
    this.p1Group.visible = w0 > 0.005
    if (this.p1Group.visible) {
      const grow0 = expandFactor
      // Silky orchestral breathing stained-glass sequence across 8-bar (24.5s) phrases at 78.5 BPM:
      //   Smooth sine wave easing IN -> luminous stained-glass hold -> silky dissolve OUT (zero abrupt pops!)
      const phraseCycle = Math.max(0, totalBeats - 4.0)
      const smoothWave = 0.5 - 0.5 * Math.cos((phraseCycle / 24.0) * Math.PI * 2.0)
      const easedGlass = smoothWave * smoothWave * (3.0 - 2.0 * smoothWave) * smoothstep(2.5, 6.0, pt)
      bloodStainedGlass = clamp(
        easedGlass * (0.88 + sb * 0.14) + gunshotPulse * 0.95,
        0,
        1
      )

      const pushIn = 1.0 + rawProg * 0.07 + Math.sin(totalBeats * Math.PI * 0.25) * 0.015 + sb * 0.008
      const s = (this.p1BaseScale || 1.2) * pushIn
      this.p1Group.scale.set(s, s, 1)
      this.p1Group.rotation.z = Math.sin(totalBeats * Math.PI * 0.125) * 0.014

      const echoSpread = (0.04 + grow0 * 0.14) * (0.55 + sb * 0.65)
      this.p1EchoL.position.set(-echoSpread, Math.sin(t * 0.7) * 0.010, -0.025)
      this.p1EchoR.position.set(echoSpread, -Math.sin(t * 0.7) * 0.010, -0.025)
      const echoAlpha = w0 * (0.22 + grow0 * 0.40) * (0.65 + sb * 0.50) * (1.0 - bloodStainedGlass * 0.45)

      this.p1BaseMat.uniforms.uOpacity.value = w0
      this.p1BaseMat.uniforms.uTime.value = t
      this.p1BaseMat.uniforms.uSunBeat.value = sb
      this.p1BaseMat.uniforms.uBeatPhase.value = totalBeats
      this.p1BaseMat.uniforms.uStainedGlass.value = bloodStainedGlass
      this.p1BaseMat.uniforms.uGrow.value = grow0
      this.p1EchoLMat.uniforms.uOpacity.value = echoAlpha
      this.p1EchoLMat.uniforms.uTime.value = t
      this.p1EchoLMat.uniforms.uSunBeat.value = sb
      this.p1EchoLMat.uniforms.uGrow.value = grow0
      this.p1EchoRMat.uniforms.uOpacity.value = echoAlpha
      this.p1EchoRMat.uniforms.uTime.value = t
      this.p1EchoRMat.uniforms.uSunBeat.value = sb
      this.p1EchoRMat.uniforms.uGrow.value = grow0
      this.p1BoltsMat.uniforms.uOpacity.value = w0
      this.p1BoltsMat.uniforms.uTime.value = t
      this.p1BoltsMat.uniforms.uSunBeat.value = sb
      this.p1BoltsMat.uniforms.uGrow.value = grow0
      this.p1TextMat.uniforms.uOpacity.value = w0
      this.p1TextMat.uniforms.uTime.value = t
      this.p1TextMat.uniforms.uSunBeat.value = sb
      this.p1TextMat.uniforms.uGrow.value = grow0

      for (let i = 0; i < this.p1Arcs.length; i++) {
        const arc = this.p1Arcs[i]
        const unlock = smoothstep(arc.unlockProg, arc.unlockProg + 0.18, grow0)
        arc.mesh.visible = w0 * unlock > 0.008
        if (!arc.mesh.visible) continue
        const reach = 0.55 + grow0 * 0.55 + sb * 0.10
        arc.mesh.scale.set((arc.baseLen || 0.8) * reach, (arc.baseThick || 0.5) * (0.7 + sb * 0.30), 1)
        arc.mesh.rotation.z = arc.baseAngle + Math.sin(t * 0.65 + i * 1.1) * 0.055
        arc.mat.uniforms.uTime.value = t
        arc.mat.uniforms.uOpacity.value = w0 * unlock * (0.48 + grow0 * 0.40)
        arc.mat.uniforms.uSunBeat.value = sb
      }

      this.p1DripsMesh.visible = w0 > 0.008
      this.p1DripsMat.uniforms.uTime.value = pt
      this.p1DripsMat.uniforms.uOpacity.value = w0
      this.p1DripsMat.uniforms.uGrow.value = grow0
      this.p1DripsMat.uniforms.uSunBeat.value = sb
      this.p1DripsMat.uniforms.uGunshot.value = gunshotPulse
    } else {
      for (const arc of this.p1Arcs) arc.mesh.visible = false
      this.p1DripsMesh.visible = false
    }

    // =========================================================================
    // UPDATE PART 1 — "LUST." (5-ACT 94 BPM MIXED-MEDIA SIN-CITY + COLLAGE!)
    // =========================================================================
    let lustBlinds = 0
    let lustShaft = 0
    let lustFlare = 0
    let lustFlash = 0
    let lustVortex = 0
    let lustCollageW = 0

    const w1 = this.partWeights[1] * this.fade
    this.p2Group.visible = w1 > 0.005
    if (this.p2Group.visible) {
      const act2In = smoothstep(26, 33, pt)
      const act3In = smoothstep(70, 80, pt)
      const act4In = smoothstep(142, 154, pt)
      const act5Out = smoothstep(232, 250, pt)

      // Arterial crimson atmospheric swell during hook/bridge peaks (pure lighting & mood, NO pasted cutout!)
      const crimsonPeak = clamp(
        windowEnv(pt, 68, 114, 3.0, 3.5) * 0.55 + windowEnv(pt, 154, 214, 3.0, 4.0) * 0.85,
        0,
        0.85
      )
      lustCollageW = crimsonPeak
      const sinCityW = 1.0

      lustBlinds = act3In * (1.0 - act4In * 0.55) * (1.0 - act5Out)
      lustShaft = act4In * (1.0 - act5Out * 0.72)
      lustFlare = (act2In * 0.35 + act3In * 0.65 + act4In * 0.45) * (1.0 - act5Out)
      lustVortex = act4In * (1.0 - act5Out)
      lustFlash = act4In * (1.0 - act5Out) * smoothstep(0.92, 0.99, bar8Frac)

      const camScale = 1.0 + act2In * 0.025 + act4In * 0.032 - act5Out * 0.04 + Math.sin(totalBeats * Math.PI * 0.125) * 0.014
      const s = (this.p2BaseScale || 1.2) * camScale
      this.p2Group.scale.set(s, s, 1)
      this.p2Group.rotation.z = Math.sin(totalBeats * Math.PI * 0.0625) * (0.010 + act3In * 0.018) * (1.0 - act5Out * 0.7)

      // Sin-City Levitating Crimson Hero + 3D Triptych Orbit (ALWAYS center-stage!)
      const baseHeight = 0.005 + act2In * 0.032 + act4In * 0.042 - act5Out * 0.055
      const grooveFloat = Math.sin(totalBeats * Math.PI * 0.25) * (0.012 + act2In * 0.016) + revSwell * 0.010 * activeDrumWeight
      const heroY = baseHeight + grooveFloat
      const heroX = Math.sin(totalBeats * Math.PI * 0.125) * (0.010 + act3In * 0.024) * (1.0 - act5Out * 0.6)
      const heroScale = 1.01 + act2In * 0.03 + act4In * 0.04 - act5Out * 0.04 + snare * 0.014 * activeDrumWeight

      this.p2HeroMesh.visible = w1 > 0.01
      this.p2HeroMesh.position.set(heroX, heroY, 0.06)
      this.p2HeroMesh.scale.set(heroScale, heroScale, 1)
      this.p2HeroMesh.rotation.z = -heroX * 0.75 + Math.sin(totalBeats * Math.PI * 0.25) * 0.014

      const triptychPhase = 0.5 - 0.5 * Math.cos(totalBeats * Math.PI * 0.125)
      const echoSpread = (0.08 + act2In * 0.14 + act3In * 0.24 + act4In * 0.12) * (0.30 + 0.70 * triptychPhase) * (1.0 - act5Out)
      const echoLift = heroY - 0.012 + triptychPhase * 0.028 * act3In
      this.p2EchoL.position.set(heroX - echoSpread, echoLift, 0.02)
      this.p2EchoL.scale.set(heroScale * 0.94, heroScale * 0.94, 1)
      this.p2EchoL.rotation.z = this.p2HeroMesh.rotation.z - 0.05 * triptychPhase
      this.p2EchoR.position.set(heroX + echoSpread, echoLift, 0.02)
      this.p2EchoR.scale.set(heroScale * 0.94, heroScale * 0.94, 1)
      this.p2EchoR.rotation.z = this.p2HeroMesh.rotation.z + 0.05 * triptychPhase

      const crowdMats = [this.p2WingLMat, this.p2WingRMat, this.p2CenterCrowdMat]
      for (const m of crowdMats) {
        m.uniforms.uOpacity.value = w1
        m.uniforms.uTime.value = t
        m.uniforms.uBeatPhase.value = totalBeats
        m.uniforms.uRevSwell.value = revSwell * (0.3 + activeDrumWeight * 0.7)
        m.uniforms.uBlinds.value = lustBlinds
        m.uniforms.uVortex.value = lustVortex
        m.uniforms.uFlash.value = lustFlash
        m.uniforms.uGrow.value = expandFactor
      }
      this.p2HeroMat.uniforms.uOpacity.value = w1 * sinCityW
      this.p2HeroMat.uniforms.uRevSwell.value = revSwell * (0.3 + activeDrumWeight * 0.7)
      this.p2HeroMat.uniforms.uSnare.value = snare * activeDrumWeight
      this.p2HeroMat.uniforms.uGrow.value = expandFactor

      const echoW = w1 * sinCityW * clamp(act2In * 0.35 + act3In * 0.65, 0, 1) * (1.0 - act5Out) * (0.45 + triptychPhase * 0.45 + snare * 0.25)
      this.p2EchoLMat.uniforms.uOpacity.value = echoW
      this.p2EchoLMat.uniforms.uRevSwell.value = revSwell
      this.p2EchoLMat.uniforms.uSnare.value = snare
      this.p2EchoLMat.uniforms.uGrow.value = expandFactor
      this.p2EchoRMat.uniforms.uOpacity.value = echoW
      this.p2EchoRMat.uniforms.uRevSwell.value = revSwell
      this.p2EchoRMat.uniforms.uSnare.value = snare
      this.p2EchoRMat.uniforms.uGrow.value = expandFactor
    }

    // =========================================================================
    // UPDATE PART 2 — "FEAR." (5-ACT 75 BPM THEATRICAL NOIR + COLLAGE DRAMA!)
    // =========================================================================
    let fearSpotX = 0.50
    let fearSpotW = 0.22
    let fearSpotP = 0.85
    let fearPatrol = 0
    let fearCrimson = 0
    let fearAct2 = 0
    let fearAct3 = 0
    let fearAct4 = 0
    let fearAct5 = 0

    const w2 = this.partWeights[2] * this.fade
    this.p3Group.visible = w2 > 0.005
    if (this.p3Group.visible) {
      fearAct2 = smoothstep(52, 58, pt)    // Verse 1 — Age 7 (0:54)
      fearAct3 = smoothstep(162, 172, pt)  // Verse 2 — Age 17 (2:45)
      fearAct4 = smoothstep(252, 266, pt)  // Verse 3 — Age 27 (4:15)
      fearAct5 = smoothstep(370, 392, pt)  // Outro stillness (6:10)

      const orbitSpan = (0.06 + fearAct2 * 0.14 + fearAct3 * 0.08) * (1.0 - fearAct5 * 0.85)
      fearSpotX = 0.50 + Math.sin(totalBeats * Math.PI * 0.125) * orbitSpan
      fearSpotW = 0.20 + fearAct2 * 0.05 + fearAct4 * 0.06 - fearAct5 * 0.08 + kick * 0.02 * activeDrumWeight
      fearSpotP = (0.82 + fearAct2 * 0.22 + fearAct4 * 0.20 - fearAct5 * 0.18) * (0.88 + kick * 0.24 * activeDrumWeight)
      fearPatrol = fearAct3 * (1.0 - fearAct5)
      fearCrimson = fearAct4 * (1.0 - fearAct5 * 0.85)

      const pushScale = 1.0 + fearAct2 * 0.03 + fearAct4 * 0.05 - fearAct5 * 0.05 + kick * 0.008 * activeDrumWeight
      const s = (this.p3BaseScale || 1.2) * pushScale
      this.p3Group.scale.set(s, s, 1)

      // 1. LIVE OPTICAL WALL SHADOW PHYSICS (leans OPPOSITE the orbiting spotlight!)
      const lightOffset = fearSpotX - 0.50
      const mainShScale = 1.18 + fearAct2 * 0.18 + fearAct4 * 0.16 - fearAct5 * 0.22
      this.p3ShadowMain.visible = w2 > 0.005
      this.p3ShadowMain.scale.set(mainShScale, mainShScale * (1.0 + Math.abs(lightOffset) * 0.6), 1)
      this.p3ShadowMain.position.set(-lightOffset * 1.65, 0.04 + fearAct2 * 0.03, -0.06)
      this.p3ShadowMain.rotation.z = lightOffset * 0.35
      this.p3ShadowMainMat.uniforms.uOpacity.value = w2 * (0.48 + fearAct2 * 0.34 - fearAct5 * 0.30)
      this.p3ShadowMainMat.uniforms.uTime.value = t
      this.p3ShadowMainMat.uniforms.uBeatPhase.value = totalBeats

      const twinVis = w2 * fearAct3 * (1.0 - fearAct5)
      this.p3ShadowTwin.visible = twinVis > 0.005
      const twinScale = 1.24 + fearAct4 * 0.22
      this.p3ShadowTwin.scale.set(-twinScale, twinScale, 1)
      this.p3ShadowTwin.position.set(lightOffset * 1.4 + (lightOffset >= 0 ? 0.22 : -0.22), 0.06, -0.07)
      this.p3ShadowTwinMat.uniforms.uOpacity.value = twinVis * 0.65
      this.p3ShadowTwinMat.uniforms.uTime.value = t
      this.p3ShadowTwinMat.uniforms.uBeatPhase.value = totalBeats

      // 2. WRITHING ANXIOUS INK-SCRIBBLE STORM CLOUD HOVERING DIRECTLY ABOVE KENDRICK'S HEAD!
      //    Breathing softly in Intro -> stop-motion snare shiver in Age 7 -> twin counter-rotating
      //    anxiety storm in Age 17 & Age 27 -> dissipating peacefully in Outro!
      const anxiety = clamp(0.22 + fearAct2 * 0.34 + fearAct3 * 0.24 + fearAct4 * 0.22, 0.15, 1.0) * (1.0 - fearAct5 * 0.85)
      const headSwayX = Math.sin(totalBeats * Math.PI * 0.5) * 0.008 * activeDrumWeight
      const scBaseScale = (0.86 + anxiety * 0.44 + snare * 0.08 * activeDrumWeight)
      const scFrontRot = Math.sin(t * 0.85) * 0.09 + Math.sin(Math.floor(t * 9.0) * 1.7) * 0.035 * anxiety * activeDrumWeight
      this.p3ScribbleFront.visible = w2 * anxiety > 0.01
      this.p3ScribbleFront.position.set(-0.15 + headSwayX, 0.345 + Math.sin(t * 1.2) * 0.010, 0.014)
      this.p3ScribbleFront.scale.set(scBaseScale, scBaseScale * (0.96 + snare * 0.08 * activeDrumWeight), 1)
      this.p3ScribbleFront.rotation.z = scFrontRot
      this.p3ScribbleFrontMat.uniforms.uOpacity.value = w2 * (0.48 + anxiety * 0.44) * (1.0 - fearAct5 * 0.88)
      this.p3ScribbleFrontMat.uniforms.uTime.value = t
      this.p3ScribbleFrontMat.uniforms.uAnxiety.value = anxiety
      this.p3ScribbleFrontMat.uniforms.uCrimson.value = fearCrimson
      this.p3ScribbleFrontMat.uniforms.uSnare.value = snare * activeDrumWeight

      // Twin counter-swirling dark scribble cloud waking up as anxiety escalates (Age 7 -> Age 27!)
      const backScribbleW = w2 * (0.18 + fearAct2 * 0.30 + fearAct3 * 0.40) * (1.0 - fearAct5)
      this.p3ScribbleBack.visible = backScribbleW > 0.01
      this.p3ScribbleBack.position.set(-0.145 - headSwayX * 1.4, 0.352 + Math.cos(t * 0.9) * 0.014, -0.014)
      this.p3ScribbleBack.scale.set(-scBaseScale * 1.18, scBaseScale * 1.14, 1)
      this.p3ScribbleBack.rotation.z = -t * (0.14 + anxiety * 0.22)
      this.p3ScribbleBackMat.uniforms.uOpacity.value = backScribbleW * 0.72
      this.p3ScribbleBackMat.uniforms.uTime.value = t + 3.7
      this.p3ScribbleBackMat.uniforms.uAnxiety.value = anxiety
      this.p3ScribbleBackMat.uniforms.uCrimson.value = fearCrimson
      this.p3ScribbleBackMat.uniforms.uSnare.value = snare * activeDrumWeight

      // 3. Story-Paced 5 Real Silhouetted Spine Arrows
      for (let i = 0; i < this.p3Arrows.length; i++) {
        const a = this.p3Arrows[i]
        const flyDur = 0.34
        const dtHit = pt - a.arriveAt
        if (dtHit < -flyDur) {
          a.mesh.visible = false
          continue
        }
        a.mesh.visible = true
        const flyP = clamp((dtHit + flyDur) / flyDur, 0, 1)
        const easeFly = 1.0 - Math.pow(1.0 - flyP, 3.0)
        const hitEnv = dtHit >= 0 ? Math.exp(-dtHit * 4.5) : 0
        maxImpactFlash = Math.max(maxImpactFlash, hitEnv)
        const quiver = hitEnv * Math.sin(dtHit * 54.0) * 0.022
        const bassTremble = dtHit > 0.7 ? Math.sin(totalBeats * Math.PI * 4.0 + i * 1.3) * kick * activeDrumWeight * 0.006 : 0

        a.mesh.position.x = (1.0 - easeFly) * a.dx + quiver * 0.4
        a.mesh.position.y = (1.0 - easeFly) * a.dy + quiver * 0.6 + bassTremble
        a.mesh.rotation.z = quiver * 0.65 + bassTremble * 0.55
        a.mat.uniforms.uOpacity.value = w2 * smoothstep(0.0, 0.25, flyP)
        a.mat.uniforms.uGlint.value = hitEnv + bassTremble * 10.0
      }

      // 5. Outer Phantom Shadow-Arrows streaking diagonally through the dark fog in Verse 2-3
      for (let i = 0; i < this.p3StreakArrows.length; i++) {
        const sa = this.p3StreakArrows[i]
        const cyc = ((pt + sa.phase) % sa.period) / sa.period
        const activeStreak = cyc < 0.18 && fearAct3 > 0.2 && fearAct5 < 0.8
        sa.mesh.visible = activeStreak && w2 > 0.02
        if (!sa.mesh.visible) continue
        const p = cyc / 0.18
        sa.mesh.position.set(sa.laneX + (1.0 - p) * 0.55 - p * 0.35, 0.65 - p * 1.25, -0.03)
        sa.mesh.scale.set(0.78, 0.78, 1)
        sa.mat.uniforms.uOpacity.value = w2 * smoothstep(0.0, 0.16, p) * smoothstep(1.0, 0.72, p) * 0.52 * fearAct3 * (1.0 - fearAct5)
        sa.mat.uniforms.uGlint.value = 0.22 + fearCrimson * 0.35
      }

      this.p3BaseMat.uniforms.uOpacity.value = w2
      this.p3BaseMat.uniforms.uTime.value = t
      this.p3BaseMat.uniforms.uBeatPhase.value = totalBeats
      this.p3BaseMat.uniforms.uSunBeat.value = sb
      this.p3BaseMat.uniforms.uCrimson.value = fearCrimson
      this.p3BaseMat.uniforms.uImpactFlash.value = maxImpactFlash
    }

    // =========================================================================
    // UPDATE SHARED MIXED-MEDIA COLLAGE LAYERS (8 Articulated Reaching Hands +
    //   Ghostly Monochrome DAMN.-Eyes Heads across BOTH LUST. & FEAR.!)
    // =========================================================================
    const lustHandsW = w1 * (0.58 + lustCollageW * 0.32) * (1.0 - smoothstep(235, 265, pt) * 0.65)
    const fearHandsW = w2 * (0.24 + fearAct2 * 0.22 + fearAct3 * 0.38 + fearAct4 * 0.16) * (1.0 - fearAct5 * 0.85)
    const totalHandsW = clamp(lustHandsW + fearHandsW, 0, 1)

    for (let i = 0; i < this.collageHands.length; i++) {
      const h = this.collageHands[i]
      // On portrait mobile, keep the 4 outer framing hands crisp and hide the tightest inner pair so they don't crowd the center!
      const portraitCull = this.isPortrait && (Math.abs(h.xFrac) < 0.42) ? 0.0 : 1.0
      const handVis = totalHandsW * portraitCull
      h.mesh.visible = handVis > 0.01
      if (!h.mesh.visible) continue

      const isLustDom = lustHandsW >= fearHandsW
      // Beat-locked organic wave across the 8 reaching hands!
      const wave = Math.sin(totalBeats * Math.PI * 0.5 + h.phase)
      const snareSurge = (isLustDom ? revSwell * 0.55 + snare * 0.45 : kick * 0.65) * activeDrumWeight
      const reachH = this.winH * h.baseH * (this.isPortrait ? 0.78 : 1.0) * (0.86 + 0.16 * (0.5 + 0.5 * wave) + snareSurge * 0.10)

      // Rise smoothly out of the windowsill: higher during LUST. collage peaks & FEAR. paranoia acts!
      const riseLift = isLustDom
        ? (0.04 + lustCollageW * 0.07 + snareSurge * 0.045) * this.winH
        : (-0.06 + fearAct2 * 0.04 + fearAct3 * 0.09 + snareSurge * 0.03) * this.winH

      h.mesh.position.set(
        h.xFrac * this.winHalfW * (this.isPortrait ? 0.94 : 0.96),
        this.sillY - this.winH * 0.08 + riseLift + wave * this.winH * 0.024,
        -3.14 + (i % 3) * 0.008
      )
      h.mesh.scale.set(h.flip * reachH, reachH, 1)
      h.mesh.rotation.z = h.tilt + Math.sin(totalBeats * Math.PI * 0.25 + h.phase) * 0.095 + snareSurge * 0.04 * (h.xFrac < 0 ? 1 : -1)

      h.mat.uniforms.uOpacity.value = handVis * (0.72 + (i % 2) * 0.16)
      h.mat.uniforms.uBeat.value = sb
      if (isLustDom) {
        h.mat.uniforms.uRimColor.value.setRGB(0.86, 0.10, 0.14)
        h.mat.uniforms.uRimStrength.value = 0.52 + lustCollageW * 0.34
        h.mat.uniforms.uDarkness.value = 0.76
      } else {
        h.mat.uniforms.uRimColor.value.setRGB(
          0.42 + fearCrimson * 0.46,
          0.56 - fearCrimson * 0.38,
          0.66 - fearCrimson * 0.48
        )
        h.mat.uniforms.uRimStrength.value = 0.42 + fearCrimson * 0.38
        h.mat.uniforms.uDarkness.value = 0.54 + fearCrimson * 0.16
      }
    }

    // Twin Ghostly Monochrome DAMN.-Eyes Collage Heads (emerge subtly in outer mist on 8-bar swells!)
    const swell8 = Math.pow(0.5 - 0.5 * Math.cos(bar8Frac * Math.PI * 2.0), 1.6)
    const headLustW = w1 * (0.14 + lustCollageW * 0.46) * (0.45 + 0.55 * swell8) * (1.0 - smoothstep(235, 260, pt))
    const headFearW = w2 * (fearAct2 * 0.16 + fearAct3 * 0.34 + fearAct4 * 0.22) * (0.35 + 0.65 * swell8) * (1.0 - fearAct5)
    const headAlpha = clamp(Math.max(headLustW, headFearW), 0, 0.52) * (this.isPortrait ? 0.55 : 1.0)
    const winCenterY = (this.sillY + this.winTopY) * 0.5
    for (let i = 0; i < this.collageHeads.length; i++) {
      const ch = this.collageHeads[i]
      ch.mesh.visible = headAlpha > 0.012
      if (!ch.mesh.visible) continue
      const hScale = this.winH * (this.isPortrait ? 0.30 : 0.38) * (0.94 + sb * 0.06)
      const driftX = ch.side * this.winHalfW * (this.isPortrait ? 0.58 : 0.68) + Math.sin(t * 0.45 + i * 2.4) * 0.04
      const driftY = winCenterY + this.winH * (i === 0 ? 0.14 : -0.04) + Math.cos(t * 0.55 + i * 1.9) * 0.04
      ch.mesh.position.set(driftX, driftY, -3.30)
      ch.mesh.scale.set(hScale, hScale, 1)
      ch.mesh.rotation.z = ch.side * 0.08 + Math.sin(totalBeats * Math.PI * 0.125 + i) * 0.05
      ch.mat.uniforms.uOpacity.value = headAlpha * (i === 0 ? 1.0 : 0.82)
      ch.mat.uniforms.uBeat.value = sb
    }

    // Update Full-Panoramic 5-Act Noir World Backdrop
    this.bgMat.uniforms.uTime.value = t
    this.bgMat.uniforms.uOpacity.value = this.fade
    this.bgMat.uniforms.uW0.value = this.partWeights[0]
    this.bgMat.uniforms.uW1.value = this.partWeights[1]
    this.bgMat.uniforms.uW2.value = this.partWeights[2]
    this.bgMat.uniforms.uProg0.value = this.partIndex === 0 ? expandFactor : 0.4
    this.bgMat.uniforms.uProg1.value = this.partIndex === 1 ? rawProg : 0.4
    this.bgMat.uniforms.uProg2.value = this.partIndex === 2 ? rawProg : 0.4
    this.bgMat.uniforms.uSunBeat.value = sb
    this.bgMat.uniforms.uRevSwell.value = revSwell * (0.3 + activeDrumWeight * 0.7)
    this.bgMat.uniforms.uSnare.value = snare * activeDrumWeight
    this.bgMat.uniforms.uBeatPhase.value = totalBeats
    this.bgMat.uniforms.uLustBlinds.value = lustBlinds
    this.bgMat.uniforms.uLustShaft.value = lustShaft
    this.bgMat.uniforms.uLustFlare.value = lustFlare
    this.bgMat.uniforms.uLustFlash.value = lustFlash
    this.bgMat.uniforms.uLustCollage.value = lustCollageW
    this.bgMat.uniforms.uFearSpotX.value = fearSpotX
    this.bgMat.uniforms.uFearSpotW.value = fearSpotW
    this.bgMat.uniforms.uFearSpotP.value = fearSpotP
    this.bgMat.uniforms.uFearPatrol.value = fearPatrol
    this.bgMat.uniforms.uFearCrimson.value = fearCrimson
    this.bgMat.uniforms.uGunshotPulse.value = gunshotPulse
    this.bgMat.uniforms.uStainedGlass.value = bloodStainedGlass
    this.bgMat.uniforms.uImpactFlash.value = maxImpactFlash

    // Update 72 Atmospheric Noir Particles
    const pArr = this.ashPoints.geometry.attributes.position.array
    const speedMul = this.partIndex === 1 ? (0.95 + lustShaft * 0.75) : (0.65 + expandFactor * 0.45)
    for (let i = 0; i < this.ashData.length; i++) {
      const d = this.ashData[i]
      const prog = (d.phase + t * d.speed * speedMul) % 1.0
      pArr[i * 3] = d.x0 * this.winHalfW + Math.sin(t * 1.05 + d.wob) * 0.045
      pArr[i * 3 + 1] = this.sillY + prog * this.winH
      pArr[i * 3 + 2] = d.z
    }
    this.ashPoints.geometry.attributes.position.needsUpdate = true

    const c0 = new THREE.Color(0xff4228)
    const c1 = new THREE.Color(lustCollageW > 0.35 ? 0xf2ba55 : 0xd85560)
    const c2 = new THREE.Color(fearCrimson > 0.2 ? 0xc8646e : 0x9cb8cc)
    const pw0 = this.partWeights[0]
    const pw1 = this.partWeights[1]
    const pw2 = this.partWeights[2]
    this.ashMat.uniforms.uColor.value.setRGB(
      c0.r * pw0 + c1.r * pw1 + c2.r * pw2,
      c0.g * pw0 + c1.g * pw1 + c2.g * pw2,
      c0.b * pw0 + c1.b * pw1 + c2.b * pw2
    )
    this.ashMat.uniforms.uOpacity.value = this.fade * (0.42 + expandFactor * 0.34 + sb * 0.22)
  }
}
