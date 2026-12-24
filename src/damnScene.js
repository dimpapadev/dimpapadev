// ============================================================================
// KENDRICK LAMAR — "DAMN." TRILOGY (FULL-SONG PANORAMIC 3-CHAPTER NOIR SCENE)
//   Mounted directly inside PixelWorld's Three.js scene strictly behind the
//   matte-black curtains (z = -3.66 .. -3.02), clipped cleanly to the window.
//   Plays ALL THREE FULL SONGS end-to-end with progressively expanding,
//   full-panoramic noir cinematography (ZERO pasted-on black side boxes!):
//
//   • PART 0 — "BLOOD." (hcnNvy_svTE, Full ~1:58, 78 BPM):
//       Seamless ink-bleed panoramic crimson-obsidian darkroom world spanning
//       100% of the window! Portrait edges dissolve organically into animated
//       blood-ink mist, 18 expanding branching 3D electric lightning arcs crackle
//       outward left & right across the full room, ghostly twin ink-echoes peel
//       off Kendrick's shoulders on bass hits, arterial crimson shockwaves expand
//       as the story builds to the gunshot climax!
//
//   • PART 1 — "LUST." (qUx8EwR0Otg, Full ~5:07, 104 BPM):
//       Full-panoramic Sin-City selective-color 35mm noir! The monochrome sea
//       of reaching hands melts seamlessly into a vast endless black-and-white
//       underworld swept by 3 live volumetric overhead searchlights. A dedicated
//       3D floating crimson-velvet Kendrick layer physically ascends higher in
//       cruciform levitation as the song progresses, radiating expanding crimson
//       silk-wave rings, twin crimson-echo phantoms & reverse-rising rain/ash!
//
//   • PART 2 — "FEAR." (jdbQYDkNjfk, Full ~7:40, 72 BPM):
//       Full-panoramic 35mm theatrical noir stage! Luminous swaying cold-silver
//       overhead spotlight cones + rolling floor stage fog + looming wall-shadow
//       double projections that grow across Kendrick's 3 verses (Age 7/17/27).
//       All 5 REAL extracted silhouetted arrows pierce his spine sequentially
//       with damped impact quiver, while outer shadow-arrows streak through the
//       panoramic fog & deep crimson curtain-bleed intensifies at the climax!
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

const PART_DURATIONS = [118, 308, 460] // Real full durations: BLOOD. (~1:58), LUST. (~5:08), FEAR. (~7:40)

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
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
// 1. FULL-PANORAMIC EXPANDING NOIR WORLD BACKDROP (Adapts & Grows Per Chapter!)
//    Eliminates dead-black sidebars completely — fills 100% of the panoramic
//    window with living, chapter-specific darkroom/Sin-City/stage cinematography!
// ============================================================================
function makePanoramicNoirWorldMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uW0: { value: 1 }, // BLOOD. weight
      uW1: { value: 0 }, // LUST. weight
      uW2: { value: 0 }, // FEAR. weight
      uProg0: { value: 0 }, // 0..1 song progression for BLOOD.
      uProg1: { value: 0 }, // 0..1 song progression for LUST.
      uProg2: { value: 0 }, // 0..1 song progression for FEAR.
      uSunBeat: { value: 0 },
      uSnare: { value: 0 },
      uBeatPhase: { value: 0 },
      uLightL: { value: 0.4 },     // Strictly beat-synced left beam/searchlight intensity!
      uLightC: { value: 0.8 },     // Strictly beat-synced center spotlight intensity!
      uLightR: { value: 0.4 },     // Strictly beat-synced right beam/searchlight intensity!
      uGunshotPulse: { value: 0 }, // Dramatic arterial bloom at BLOOD.'s ~1:14 climax!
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
      uniform float uSnare;
      uniform float uBeatPhase;
      uniform float uLightL;
      uniform float uLightC;
      uniform float uLightR;
      uniform float uGunshotPulse;
      uniform float uImpactFlash;
      uniform float uAspect;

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

      // Procedural volumetric spotlight cone from origin (ox, oy) aimed at angle aimAng
      float spotCone(vec2 uv, float asp, vec2 orig, float aimAng, float width) {
        vec2 rel = (uv - orig) * vec2(asp, 1.0);
        float ang = atan(rel.y, rel.x);
        float dAng = abs(ang - aimAng);
        float len = length(rel);
        return exp(-pow(dAng / max(0.03, width), 2.0)) * smoothstep(0.02, 0.25, len) * exp(-len * 0.55);
      }

      void main() {
        if (uOpacity < 0.004) discard;
        vec2 uv = vUv;
        vec2 pC = (uv - vec2(0.5, 0.50)) * vec2(uAspect, 1.0);
        float rC = length(pC);
        float angC = atan(pC.y, pC.x);

        float n1 = fbm(vec2(uv.x * 2.6 + uTime * 0.035, uv.y * 2.4 - uTime * 0.045));
        float n2 = fbm(vec2(uv.x * 4.2 - uTime * 0.03, uv.y * 3.8 + n1 * 1.35));
        float smoke = smoothstep(0.22, 0.84, n2);

        vec3 col = vec3(0.0);

        // =====================================================================
        // CHAPTER I — "BLOOD." (78.5 BPM ORCHESTRAL DARKROOM INK-BLEED NOIR!)
        //   Slow haunting bowed-string darkroom swell (NO pounding club rings!),
        //   filmic charred oxblood-to-scarlet gradation, delicate ink lightning
        //   veins, and dramatic arterial shockwave bloom at the ~1:14 climax!
        // =====================================================================
        if (uW0 > 0.004) {
          float grow = 0.28 + 0.72 * smoothstep(0.0, 0.88, uProg0);
          // Slow majestic 4-bar bowed-string swell synchronized strictly to 78.5 BPM!
          float stringSwell = 0.5 + 0.5 * sin(uBeatPhase * 0.3927); // 16-beat slow cinematic string breath

          // Richer, deeper filmic darkroom oxblood-crimson palette (museum screenprint noir!)
          vec3 deepObs = vec3(0.024, 0.005, 0.007);
          vec3 darkRed = vec3(0.24, 0.022, 0.022);
          vec3 richCrimson = vec3(0.58, 0.068, 0.055);

          float radField = exp(-rC * (1.35 - grow * 0.42 - stringSwell * 0.14));
          vec3 c0 = mix(deepObs, darkRed, smoothstep(0.06, 0.74, radField + smoke * 0.34 * grow));
          c0 = mix(c0, richCrimson, smoothstep(0.36, 0.92, radField * (0.72 + smoke * 0.52) + stringSwell * 0.12));

          // Slow brooding 2-bar orchestral crimson breath halo (replaces rapid club rings!)
          float slowRing = exp(-pow((rC - (0.34 + stringSwell * 0.52)) / (0.14 + grow * 0.06), 2.0));
          c0 += vec3(0.76, 0.10, 0.08) * slowRing * (0.18 + grow * 0.28) * (0.65 + uSunBeat * 0.35);

          // Dramatic single arterial shockwave & flash at BLOOD.'s iconic ~1:14 gunshot climax!
          if (uGunshotPulse > 0.01) {
            float shotRing = exp(-pow((rC - (1.0 - uGunshotPulse) * 1.45) / 0.08, 2.0));
            c0 += vec3(1.0, 0.24, 0.18) * (shotRing * 0.95 + exp(-rC * 1.8) * 0.55) * uGunshotPulse;
          }

          // Graphic ink-woodblock electric veins branching across BOTH left & right wings!
          float rayNoise = fbm(vec2(angC * 3.8 + uBeatPhase * 0.04, rC * 3.2 - uTime * 0.32));
          float vein = exp(-abs(rayNoise - 0.50) * (25.0 - grow * 7.0)) * smoothstep(0.20, 0.95, rC) * exp(-rC * 0.72);
          float crackle = pow(vein, 2.2) * (0.42 + 0.58 * sin(rC * 18.0 - uBeatPhase * 3.14159 + angC * 4.0));
          c0 += vec3(0.94, 0.86, 0.80) * crackle * (0.24 + grow * 0.50) * (0.55 + uSunBeat * 0.55);

          // Dark charred woodblock ink ridges framing the outer wings
          float inkRidge = smoothstep(0.54, 0.78, fbm(vec2(uv.x * 5.2, uv.y * 4.2 + n1 * 1.6)));
          c0 *= (1.0 - inkRidge * 0.42 * smoothstep(0.20, 0.78, rC));

          float lowMist = smoothstep(0.34, 0.0, uv.y) * (0.45 + 0.55 * smoke);
          c0 += vec3(0.42, 0.032, 0.032) * lowMist * (0.30 + grow * 0.42);

          col += c0 * uW0;
        }

        // =====================================================================
        // CHAPTER II — "LUST." (EXACT 94 BPM SIN-CITY SEARCHLIGHT CHOREOGRAPHY!)
        //   3 volumetric monochrome searchlights & crimson ascension aura locked
        //   strictly to the 94 BPM reversed boom-bap pocket!
        // =====================================================================
        if (uW1 > 0.004) {
          float grow = 0.35 + 0.65 * smoothstep(0.0, 0.80, uProg1);

          vec3 noirDark = vec3(0.020, 0.022, 0.028);
          vec3 noirSilver = vec3(0.15, 0.16, 0.19);
          vec3 c1 = mix(noirDark, noirSilver, smoke * (0.45 + grow * 0.28));

          // 3 Volumetric 35mm Overhead Noir Searchlights locked strictly to the 94 BPM 4-beat bar!
          float beatSweep = sin(uBeatPhase * 0.7854); // Smooth 8-beat symmetrical sweep locked to 94 BPM!
          float aL = -1.16 + beatSweep * 0.22;
          float aC = -1.57 + sin(uBeatPhase * 0.3927) * 0.12;
          float aR = -1.98 - beatSweep * 0.22;
          float beamL = spotCone(uv, uAspect, vec2(0.14, 1.12), aL, 0.16 + grow * 0.05) * uLightL;
          float beamC = spotCone(uv, uAspect, vec2(0.50, 1.16), aC, 0.20 + uSunBeat * 0.04) * uLightC;
          float beamR = spotCone(uv, uAspect, vec2(0.86, 1.12), aR, 0.16 + grow * 0.05) * uLightR;
          float beams = (beamL + beamC + beamR) * (0.55 + smoke * 0.68);
          c1 += vec3(0.82, 0.84, 0.88) * beams * (0.46 + uSnare * 0.24);

          // Beat-locked Sin-City ARTERIAL-CRIMSON velvet aura expanding cleanly ONLY on the 94 BPM downbeat!
          float beatPulse = fract(uBeatPhase * 0.5); // 2-beat smooth expansion synced strictly to 94 BPM kick-snare!
          float ringFade = smoothstep(0.0, 0.12, beatPulse) * (1.0 - smoothstep(0.55, 1.0, beatPulse));
          float lustRing = exp(-pow((rC - (0.20 + beatPulse * 1.15)) / (0.065 + uSunBeat * 0.02), 2.0)) * ringFade;
          // Sleek horizontal crimson velvet light-flare behind Kendrick's outstretched cruciform arms!
          float armFlare = exp(-abs(uv.y - (0.52 + sin(uBeatPhase * 0.7854) * 0.02)) * 16.0) * exp(-abs(uv.x - 0.5) * 1.45);
          c1 += vec3(0.82, 0.055, 0.075) * lustRing * (0.34 + grow * 0.48) * (0.55 + uSunBeat * 0.65);
          c1 += vec3(0.68, 0.042, 0.062) * armFlare * (0.24 + grow * 0.32 + uSnare * 0.34);

          // Reverse-time rising silver-crimson haze streaks locked to 94 BPM
          float revRain = smoothstep(0.74, 0.96, sin(uv.x * uAspect * 34.0 + n1 * 4.5))
                        * smoothstep(0.35, 0.85, sin(uv.y * 16.0 - uBeatPhase * 3.14159 + n2 * 4.0));
          c1 += mix(vec3(0.58, 0.60, 0.64), vec3(0.86, 0.12, 0.14), 0.35) * revRain * (0.07 + grow * 0.14);

          col += c1 * uW1;
        }

        // =====================================================================
        // CHAPTER III — "FEAR." (EXACT 75 BPM ALCHEMIST THEATRICAL NOIR STAGE!)
        //   3-beam stage spotlight rig & rolling mist synced strictly to 75 BPM!
        // =====================================================================
        if (uW2 > 0.004) {
          float grow = 0.25 + 0.75 * smoothstep(0.0, 0.85, uProg2);

          float pleats = 0.90 + 0.10 * sin(uv.x * uAspect * 28.0 + n1 * 0.6);
          vec3 stageDark = vec3(0.015, 0.020, 0.028);
          vec3 stageMistCol = mix(vec3(0.11, 0.17, 0.22), vec3(0.28, 0.075, 0.095), grow * 0.42);
          vec3 c2 = stageDark + stageMistCol * smoke * pleats * (0.30 + grow * 0.26);

          // 3 Overhead Stage Spotlights strictly locked to the 75 BPM kick/snare & 4-bar cadence!
          float fearSway = sin(uBeatPhase * 0.3927) * 0.09; // 16-beat slow anxious theatrical pendulum
          float mainBeam  = spotCone(uv, uAspect, vec2(0.49, 1.18), -1.57 + fearSway,       0.24 + grow * 0.05) * uLightC;
          float sideBeamL = spotCone(uv, uAspect, vec2(0.18, 1.14), -1.24 + fearSway * 1.2, 0.16) * uLightL * grow;
          float sideBeamR = spotCone(uv, uAspect, vec2(0.82, 1.14), -1.90 - fearSway * 1.2, 0.16) * uLightR * grow;
          float stageLight = (mainBeam * 1.20 + (sideBeamL + sideBeamR) * 0.72) * (0.58 + smoke * 0.66);

          vec3 beamCol = mix(vec3(0.58, 0.70, 0.78), vec3(0.84, 0.32, 0.30), grow * 0.22 + uImpactFlash * 0.48);
          c2 += beamCol * stageLight * (0.50 + uSunBeat * 0.22);

          float fogWave = fbm(vec2(uv.x * 3.4 - uTime * 0.11, uv.y * 4.5 + uTime * 0.03));
          float floorFog = smoothstep(0.42, 0.0, uv.y) * smoothstep(0.22, 0.78, fogWave);
          c2 += mix(vec3(0.26, 0.35, 0.42), vec3(0.54, 0.14, 0.15), grow * 0.30) * floorFog * (0.42 + uSunBeat * 0.18);

          c2 += vec3(0.68, 0.09, 0.11) * exp(-rC * 1.4) * uImpactFlash * 0.46;

          col += c2 * uW2;
        }

        // Authentic 35mm silver-halide cinema grain + subtle perimeter framing vignette
        float grain = (hash(floor(uv * vec2(360.0, 230.0)) + floor(uTime * 20.0) * 17.7) - 0.5) * 0.048;
        col += vec3(grain);
        float vig = smoothstep(0.42, 1.14, length((uv - vec2(0.5, 0.48)) * vec2(1.08, 1.02)));
        col *= (1.0 - vig * 0.52);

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
      uniform float uGrow;
      uniform float uIsEcho;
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

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.035, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        // Subtle darkroom chromatic tension shift on heavy beats
        float chroma = (0.002 + uSunBeat * 0.0055 * (0.5 + uGrow)) * smoothstep(0.25, 0.92, vUv.y);
        float rC = texture2D(uMap, clamp(vUv + vec2(chroma, 0.0), 0.002, 0.998)).r;
        vec4 base = texture2D(uMap, vUv);
        float bC = texture2D(uMap, clamp(vUv - vec2(chroma, 0.0), 0.002, 0.998)).b;
        vec3 col = vec3(rC, base.g, bC);

        // DETECT FLAT CORAL OUTER BACKDROP vs KENDRICK'S FIGURE (face, braids, black ink, white tee!)
        // Dissolve the flat coral perimeter organically into the panoramic crimson darkroom world so ZERO rectangular edge exists!
        float isCoralBg = smoothstep(0.18, 0.36, base.r - base.g) * smoothstep(0.70, 0.92, base.r) * smoothstep(0.18, 0.42, base.g);
        float distHero = length((vUv - vec2(0.50, 0.44)) * vec2(1.38, 1.02));
        float inkNoise = noise(vUv * 9.0 + vec2(uTime * 0.25, -uTime * 0.32));
        float bgCut = smoothstep(0.36, 0.72, distHero + (inkNoise - 0.5) * 0.14) * isCoralBg;

        // Deepen bright coral into moody cinema arterial-crimson while preserving crisp ivory tee & dark braids!
        float isWhiteTee = smoothstep(0.74, 0.94, min(col.r, min(col.g, col.b)));
        float isDarkInk = 1.0 - smoothstep(0.08, 0.32, dot(col, vec3(0.3, 0.6, 0.1)));
        vec3 crimsonGrade = col * vec3(0.84, 0.42, 0.36);
        vec3 teeIvory = col * vec3(0.92, 0.87, 0.83);
        col = mix(crimsonGrade, teeIvory, isWhiteTee);
        col = mix(col, vec3(0.03, 0.01, 0.015), isDarkInk * 0.85);

        // Sweeping darkroom chiaroscuro light sliding across Kendrick's face & shoulders
        float sweep = 0.76 + 0.34 * exp(-pow((vUv.x - (0.50 + sin(uTime * 0.48) * 0.28)) / 0.34, 2.0));
        col *= sweep * (0.94 + uSunBeat * 0.18);

        if (uIsEcho > 0.5) {
          // Ghostly crimson-ink echo silhouette drifting outward on bass hits!
          float lum = dot(base.rgb, vec3(0.3, 0.6, 0.1));
          float inkLine = (1.0 - smoothstep(0.05, 0.38, lum)) + isWhiteTee * 0.25;
          col = mix(vec3(0.85, 0.10, 0.10), vec3(1.0, 0.55, 0.42), isWhiteTee);
          float alphaEcho = inkLine * (1.0 - bgCut) * smoothstep(0.06, 0.22, vUv.y) * uOpacity * winMask;
          gl_FragColor = vec4(col, clamp(alphaEcho, 0.0, 0.65));
          return;
        }

        // Organic feathered radial mask so portrait blends 100% natively into the panoramic darkroom!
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
          uv.x += sin(uv.y * 44.0 + uTime * 18.0) * (0.0018 + uSunBeat * 0.0038 * (0.5 + uGrow));
          uv = clamp(uv, 0.002, 0.998);
        }
        vec4 tex = texture2D(uMap, uv);
        if (tex.a < 0.03) discard;

        if (uIsText > 0.5) {
          vec3 col = vec3(1.0, 0.16, 0.12) * (0.85 + uSunBeat * 1.15);
          gl_FragColor = vec4(col, clamp(tex.a * uOpacity * (0.55 + uSunBeat * 0.45), 0.0, 1.0));
        } else {
          float dist = length((vUv - vec2(0.56, 0.58)) * vec2(1.0, 1.25));
          float wave = 0.5 + 0.5 * sin(dist * 18.0 - uTime * (7.5 + uGrow * 4.0));
          float eyeZone = exp(-length((vUv - vec2(0.62, 0.57)) * vec2(3.8, 5.5)) * 1.6);
          float energy = (0.42 + 0.68 * pow(wave, 2.0)) * (0.60 + uSunBeat * 0.95) * (0.65 + uGrow * 0.55)
                       + eyeZone * (0.55 + uSunBeat * 0.75);
          vec3 boltCol = mix(vec3(1.0, 0.95, 0.90), vec3(1.0, 0.32, 0.20), clamp(dist * 0.82, 0.0, 0.65));
          gl_FragColor = vec4(boltCol * (1.0 + energy * 0.72), clamp(tex.a * uOpacity * clamp(energy, 0.22, 1.0), 0.0, 1.0));
        }
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

// Procedural 3D branching ink-lightning ribbon expanding across BOTH panoramic wings in BLOOD.!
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

        // Jagged hand-drawn electric bolt centerline traveling outward along vUv.x!
        float stepT = floor(uTime * 11.0 + uSeed * 7.0);
        float jag = sin(vUv.x * 18.0 - uTime * 9.0 + uSeed * 6.28) * 0.18
                  + sin(vUv.x * 42.0 + stepT * 2.3) * 0.09
                  + (hash(floor(vUv.x * 14.0) + stepT) - 0.5) * 0.14;
        float d = abs((vUv.y - 0.5) - jag * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.72, vUv.x));
        float core = exp(-d * 34.0);
        float glow = exp(-d * 9.0) * 0.45;
        float pulse = 0.5 + 0.5 * sin(vUv.x * 10.0 - uTime * 10.0 + uSeed * 5.0);
        float taper = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.65, vUv.x);

        vec3 col = mix(vec3(1.0, 0.24, 0.16), vec3(1.0, 0.96, 0.92), smoothstep(0.25, 0.85, core));
        float alpha = (core + glow) * taper * (0.45 + 0.55 * pulse) * uOpacity * (0.65 + uSunBeat * 0.65) * wx * wyBot * wyTop;
        gl_FragColor = vec4(col * 1.25, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

// ============================================================================
// PART 1 ("LUST.") — PANORAMIC BLENDED MONOCHROME CROWD + 3D FLOATING HERO
//   • Crowd base melts seamlessly into the wide panoramic monochrome searchlights
//     (ZERO hard vertical box edges!).
//   • Separate 3D Floating Hero & Twin Echoes physically levitate higher & higher
//     across the full 5-minute song!
// ============================================================================
function makePart2CrowdMaterial(tex, isSideWing = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSunBeat: { value: 0 },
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
      uniform float uSunBeat;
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

        // Reversed-groove liquid crowd heave
        vec2 cUv = vUv + vec2(sin(vUv.y * 8.5 + uTime * 1.15) * 0.007, cos(vUv.x * 6.5 - uTime * 0.95) * 0.006);
        cUv = clamp(cUv, 0.002, 0.998);
        vec4 s = texture2D(uMap, cUv);

        // Suppress red-suit pixels on the side-wing atmospheric crowd extensions so ONLY center Kendrick is crimson!
        float isRed = smoothstep(0.08, 0.22, s.r - max(s.g, s.b)) * smoothstep(0.14, 0.34, s.r);
        float lum = dot(s.rgb, vec3(0.299, 0.587, 0.114));
        float contrast = clamp((lum - 0.05) * 1.28, 0.0, 1.0);
        vec3 mono = vec3(contrast * 0.86, contrast * 0.88, contrast * 0.93);

        // Sweeping overhead Sin-City chiaroscuro light gliding across the upturned faces & reaching hands!
        float spotX = 0.50 + sin(uTime * 0.45 + uIsSideWing * 1.8) * 0.34;
        float spotY = 0.54 + cos(uTime * 0.34) * 0.24;
        float spot = 0.36 + 0.78 * exp(-length((vUv - vec2(spotX, spotY)) * vec2(1.3, 1.0)) * 2.0);
        mono *= spot * (0.85 + uSunBeat * 0.24);

        // Soft crimson light reflected subtly onto the nearest reaching hands around center
        float centerProx = exp(-length((vUv - vec2(0.50, 0.56)) * vec2(1.4, 1.2)) * 2.1);
        mono += vec3(0.55, 0.04, 0.06) * centerProx * (0.20 + uGrow * 0.26 + uSunBeat * 0.25) * (1.0 - uIsSideWing * 0.75);

        // Silky wide oval feather so center + side crowd extensions stitch seamlessly across 100% of the panoramic window!
        float ex = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);
        float ey = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
        float mask = pow(ex * ey, 0.68);
        if (uIsSideWing > 0.5) {
          // Hide center red figure on side atmospheric crowd mirrors, leaving ONLY the reaching monochrome hands!
          mask *= (1.0 - isRed * 0.92) * 0.54;
        } else {
          // Slightly dim behind where the floating 3D crimson hero lifts away (deep shadow pool under levitation!)
          mono *= (1.0 - isRed * 0.65);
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
      uTime: { value: 0 },
      uSunBeat: { value: 0 },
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

        // Clean GPU isolation of Kendrick's vivid crimson velvet suit + centered head/face (ZERO cutout holes!)
        float redSuit = smoothstep(0.08, 0.22, s.r - max(s.g, s.b)) * smoothstep(0.12, 0.32, s.r);
        float faceCore = exp(-length((vUv - vec2(0.51, 0.78)) * vec2(4.4, 6.4)) * 1.45);
        float chestFill = exp(-length((vUv - vec2(0.52, 0.56)) * vec2(3.5, 3.0)) * 1.55) * smoothstep(0.03, 0.14, s.r - s.b);
        float heroMask = clamp(max(redSuit, max(faceCore, chestFill)), 0.0, 1.0);
        if (heroMask < 0.04) discard;

        // Lush Sin-City arterial crimson velvet + silver-ivory chiaroscuro face highlight!
        vec3 col = s.rgb * vec3(1.22, 0.84, 0.80);
        col += vec3(0.52, 0.035, 0.055) * redSuit * (0.24 + uSunBeat * 0.42 + uGrow * 0.22);
        float crownLit = exp(-length((vUv - vec2(0.51, 0.78)) * vec2(2.6, 3.6)) * 1.35);
        col += vec3(0.96, 0.88, 0.84) * crownLit * (0.18 + uSunBeat * 0.22);

        if (uIsEcho > 0.5) {
          col = mix(vec3(0.75, 0.04, 0.07), col, 0.38);
          gl_FragColor = vec4(col, clamp(heroMask * uOpacity * 0.48 * winMask, 0.0, 0.55));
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
// PART 2 ("FEAR.") — LUMINOUS 35MM NOIR SILHOUETTE + LOOMING SHADOW PROJECTION
// ============================================================================
function makePart3FearBaseMaterial(tex, isLoomingShadow = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSunBeat: { value: 0 },
      uGrow: { value: 0.25 },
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
      uniform float uSunBeat;
      uniform float uGrow;
      uniform float uImpactFlash;
      uniform float uIsShadow;
      uniform float uWinHalfW;
      uniform float uSillY;
      uniform float uWinTopY;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        if (uOpacity < 0.004) discard;
        float wx = 1.0 - smoothstep(uWinHalfW - 0.03, uWinHalfW + 0.002, abs(vWorldPos.x));
        float wyBot = smoothstep(uSillY - 0.002, uSillY + 0.025, vWorldPos.y);
        float wyTop = 1.0 - smoothstep(uWinTopY - 0.03, uWinTopY + 0.002, vWorldPos.y);
        float winMask = wx * wyBot * wyTop;
        if (winMask < 0.005) discard;

        // Subtle living vocal delivery sway on 72 BPM
        vec2 uv = vUv;
        float bodyZone = smoothstep(0.18, 0.88, uv.y) * smoothstep(0.28, 0.42, uv.x) * smoothstep(0.74, 0.58, uv.x);
        uv.x += sin(uTime * 1.15) * 0.004 * bodyZone;
        uv.y += sin(uTime * 2.3) * 0.0025 * bodyZone;
        uv = clamp(uv, 0.002, 0.998);

        vec4 tex = texture2D(uMap, uv);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        // Extract crisp silhouette figure vs backlit stage circle (strictly inside soft central ellipse — ZERO dark rectangular box on Mobile!)
        float radDist = length((vUv - vec2(0.50, 0.52)) * vec2(1.18, 1.06));
        float radialFade = smoothstep(0.49, 0.23, radDist);
        float inCenterHalo = exp(-length((vUv - vec2(0.50, 0.52)) * vec2(2.3, 1.5)) * 1.45);
        float isFigure = (1.0 - smoothstep(0.055, 0.135, lum))
                       * smoothstep(0.32, 0.42, vUv.x) * smoothstep(0.70, 0.60, vUv.x)
                       * smoothstep(0.08, 0.20, vUv.y) * smoothstep(0.92, 0.80, vUv.y);

        if (uIsShadow > 0.5) {
          float alphaS = isFigure * radialFade * uOpacity * 0.34 * winMask;
          if (alphaS < 0.005) discard;
          gl_FragColor = vec4(vec3(0.01, 0.012, 0.018), alphaS);
          return;
        }

        // Luminous backlit cold-silver curtain halo (blends cleanly into the panoramic stage beams!)
        float isBacklit = smoothstep(0.05, 0.22, lum);
        vec3 backlitCol = mix(vec3(0.42, 0.55, 0.64), vec3(0.76, 0.26, 0.28), uGrow * 0.28 + uImpactFlash * 0.55);
        vec3 col = tex.rgb * (1.28 + uSunBeat * 0.32) + backlitCol * isBacklit * (0.28 + uGrow * 0.22 + uSunBeat * 0.20);

        // Crisp dark ink silhouette + glowing silver/crimson edge rim when arrow hits!
        col = mix(col, vec3(0.015, 0.018, 0.024), isFigure * 0.92);
        float spineDist = length((vUv - vec2(0.56, 0.62)) * vec2(1.9, 1.4));
        col += vec3(0.95, 0.16, 0.18) * exp(-spineDist * 6.0) * (uImpactFlash * 0.85 + uGrow * 0.14 * uSunBeat);

        // Pure radial dissolve — ZERO dark rectangular box border on Mobile OR Desktop!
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

    // 1. FULL-PANORAMIC EXPANDING NOIR WORLD BACKDROP
    this.bgMat = makePanoramicNoirWorldMaterial()
    this.bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.bgMat)
    this.bgMesh.position.set(0, 0, -3.65)
    this.root.add(this.bgMesh)

    // =========================================================================
    // PART 0 — "BLOOD." (Ink-Dissolved Portrait + Ghostly Ink Echoes + 14 Branching Wings!)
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

    // 14 Expanding Branching Electric Ink-Lightning Arcs fanning left & right across the ENTIRE panoramic window!
    this.p1Arcs = []
    const arcGeo = new THREE.PlaneGeometry(1, 0.24)
    arcGeo.translate(0.5, 0, 0) // Pivot at center so arcs radiate cleanly outward from Kendrick!
    for (let i = 0; i < 14; i++) {
      const mat = makeLightningWingMaterial()
      mat.uniforms.uSeed.value = i * 1.37
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(arcGeo, mat)
      const isRight = i % 2 === 0
      const fanIdx = Math.floor(i / 2) // 0..6
      const baseAngle = isRight
        ? (-0.62 + fanIdx * 0.22)
        : (Math.PI - (-0.62 + fanIdx * 0.22))
      mesh.position.set(0, 0.04, -3.32 + (i % 3) * 0.005)
      mesh.rotation.z = baseAngle
      this.root.add(mesh)
      this.p1Arcs.push({ mesh, mat, baseAngle, unlockProg: fanIdx * 0.11, lenScale: 0.72 + (i % 4) * 0.16, isRight })
    }

    // =========================================================================
    // PART 1 — "LUST." (Panoramic Monochrome Crowd + Dedicated 3D Floating Crimson Hero + Twin Echoes!)
    // =========================================================================
    this.p2Group = new THREE.Group()
    this.root.add(this.p2Group)
    const p2Tex = loadTex(p2FullSrc)
    const p2Geo = new THREE.PlaneGeometry(560 / 960, 1)

    // Side atmospheric monochrome crowd extensions so the reaching hands span 100% of the panoramic window!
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

    // Dedicated floating crimson hero + twin crimson echoes peeling left/right on 104 BPM!
    this.p2EchoL = new THREE.Mesh(p2Geo, this.p2EchoLMat)
    this.p2EchoL.position.z = 0.02
    this.p2EchoR = new THREE.Mesh(p2Geo, this.p2EchoRMat)
    this.p2EchoR.position.z = 0.02
    this.p2HeroMesh = new THREE.Mesh(p2Geo, this.p2HeroMat)
    this.p2HeroMesh.position.z = 0.06

    this.p2Group.add(this.p2WingL, this.p2WingR, this.p2CenterCrowd, this.p2EchoL, this.p2EchoR, this.p2HeroMesh)

    // =========================================================================
    // PART 2 — "FEAR." (Luminous 35mm Silhouette + Looming Wall Shadows + 5 Spine Arrows + Outer Volley!)
    // =========================================================================
    this.p3Group = new THREE.Group()
    this.root.add(this.p3Group)
    const p3Tex = loadTex(p3BaseSrc)
    const p3Aspect = 1024 / 540
    const p3Geo = new THREE.PlaneGeometry(p3Aspect, 1)

    this.p3ShadowLMat = makePart3FearBaseMaterial(p3Tex, true)
    this.p3ShadowRMat = makePart3FearBaseMaterial(p3Tex, true)
    this.p3BaseMat = makePart3FearBaseMaterial(p3Tex, false)
    this.allWindowMats.push(this.p3ShadowLMat, this.p3ShadowRMat, this.p3BaseMat)

    // Looming wall-shadow doubles that grow slowly behind Kendrick across Verse 1 -> 2 -> 3!
    this.p3ShadowL = new THREE.Mesh(p3Geo, this.p3ShadowLMat)
    this.p3ShadowL.position.set(-0.28, 0.05, -0.06)
    this.p3ShadowR = new THREE.Mesh(p3Geo, this.p3ShadowRMat)
    this.p3ShadowR.position.set(0.32, 0.06, -0.06)

    this.p3BaseMesh = new THREE.Mesh(p3Geo, this.p3BaseMat)
    this.p3Group.add(this.p3ShadowL, this.p3ShadowR, this.p3BaseMesh)

    const arrowSrcs = [p3Arrow0Src, p3Arrow1Src, p3Arrow2Src, p3Arrow3Src, p3Arrow4Src]
    const arrowMeta = [
      { dx: 0.07, dy: 0.58, arriveAt: 1.0 },
      { dx: 0.18, dy: 0.56, arriveAt: 2.2 },
      { dx: 0.30, dy: 0.52, arriveAt: 3.4 },
      { dx: 0.42, dy: 0.46, arriveAt: 4.6 },
      { dx: 0.54, dy: 0.36, arriveAt: 5.8 },
    ]
    this.p3Arrows = arrowSrcs.map((src, idx) => {
      const mat = makePart3ArrowMaterial(loadTex(src))
      this.allWindowMats.push(mat)
      const mesh = new THREE.Mesh(p3Geo, mat)
      mesh.position.z = 0.018 + idx * 0.002
      this.p3Group.add(mesh)
      return { mesh, mat, ...arrowMeta[idx] }
    })

    // 4 Outer Panoramic Shadow-Arrows streaking diagonally across the misty background as FEAR. escalates!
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
        period: 4.2 + i * 1.15,
        phase: i * 1.35,
      })
    }

    // 72 Unified Atmospheric Noir Ash / Reverse-Rain / Stage-Dust Particles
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
      pos[i * 3 + 2] = -3.12 + (i % 3) * 0.03
      sizes[i] = 3.5 + Math.random() * 8.5
      this.ashData.push({
        x0: (Math.random() - 0.5) * 1.94,
        phase: Math.random(),
        speed: 0.045 + Math.random() * 0.075,
        wob: Math.random() * Math.PI * 2,
        z: -3.12 + (i % 3) * 0.03,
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

    for (const m of this.allWindowMats) {
      if (m.uniforms.uWinHalfW) m.uniforms.uWinHalfW.value = winHalfW
      if (m.uniforms.uSillY) m.uniforms.uSillY.value = sillY
      if (m.uniforms.uWinTopY) m.uniforms.uWinTopY.value = winTopY
    }

    this.bgMesh.scale.set(winW + 0.04, winH + 0.04, 1)
    this.bgMesh.position.set(0, winCenterY, -3.65)
    this.bgMat.uniforms.uAspect.value = aspect

    // Part 0 (BLOOD.) — seamlessly dissolved portrait + panoramic lightning wings!
    const p1H = isPortrait ? Math.min(winH * 0.92, (winW / (720 / 920)) * 1.06) : winH * 1.05
    this.p1BaseScale = p1H
    this.p1Group.position.set(0, winCenterY - winH * 0.01, -3.26)
    this.p1Group.scale.set(p1H, p1H, 1)

    for (const arc of this.p1Arcs) {
      arc.mesh.position.set(0, winCenterY + winH * 0.06, -3.32)
      arc.baseLen = (isPortrait ? winHalfW * 1.05 : winHalfW * 0.98) * arc.lenScale
      arc.baseThick = winH * 0.52
    }

    // Part 1 (LUST.) — panoramic reaching crowd + 3D levitating crimson hero!
    const p2H = isPortrait ? Math.min(winH * 0.96, (winW / (560 / 960)) * 1.12) : winH * 1.06
    this.p2BaseScale = p2H
    this.p2Group.position.set(0, winCenterY, -3.24)
    this.p2Group.scale.set(p2H, p2H, 1)

    // Part 2 (FEAR.) — luminous widescreen noir silhouette + looming shadows!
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
    // Lock strictly to real YouTube audio time when playing (zero local timer racing ahead during buffer!)
    const pt = this.urlDebugTime !== null
      ? Math.max(0, this.urlDebugTime + this.partElapsed)
      : (songSec > 0.05 ? songSec : this.partElapsed)

    for (let i = 0; i < 3; i++) {
      const target = i === this.partIndex ? 1 : 0
      const rate = target > this.partWeights[i] ? dt * 2.5 : dt * 4.2
      this.partWeights[i] += (target - this.partWeights[i]) * Math.min(1, rate)
      if (this.partWeights[i] < 0.004 && target === 0) this.partWeights[i] = 0
    }

    // Exact verified track BPMs: BLOOD. = 78.5 BPM, LUST. = 94 BPM, FEAR. = 75 BPM!
    const bpm = this.partIndex === 0 ? 78.5 : this.partIndex === 1 ? 94 : 75
    const totalBeats = pt / (60 / bpm)
    const beatFrac = totalBeats % 1.0
    const beatInBar = Math.floor(totalBeats) % 4
    const barIdx = Math.floor(totalBeats / 4) % 4
    const barFrac = (totalBeats % 4) / 4

    const kick = Math.exp(-beatFrac * 4.8)
    const snare = Math.exp(-(((totalBeats + 0.5) % 1.0)) * 5.2)
    // For BLOOD. (slow cinematic string prelude), keep pulse orchestral & restrained rather than pounding club kicks
    const musicKick = this.partIndex === 0 ? (0.35 + 0.45 * Math.sin(totalBeats * Math.PI * 0.5) * 0.5 + kick * 0.25) : kick
    const targetBeat = clamp(musicKick * 0.62 + Math.min(1, beatEnergy) * 0.48, 0, 1)
    this.smoothBeat += (targetBeat - this.smoothBeat) * Math.min(1, dt * 9.0)
    const sb = this.smoothBeat

    // Exact gunshot climax bloom around 1:14 (74s) of BLOOD.!
    const gunshotPulse = this.partIndex === 0 && pt >= 73.5 && pt <= 77.5
      ? Math.exp(-(pt - 73.8) * 1.45) * smoothstep(73.5, 73.85, pt)
      : 0.0

    // STRICTLY BEAT-LOCKED 3-BEAM LIGHTING CHOREOGRAPHY (ZERO out-of-sync random sweeping!)
    let lightL = 0.35
    let lightC = 0.85
    let lightR = 0.35
    if (this.partIndex === 1) {
      // LUST. (94 BPM): 4-beat Sin-City searchlight chase locked strictly to kick & snare!
      // Beat 0: Left beam -> Beat 1 (snare): Center crimson lock -> Beat 2: Right beam -> Beat 3 (snare): All 3 cross!
      lightL = (beatInBar === 0 ? 0.95 : beatInBar === 3 ? 0.78 : 0.22) * (0.65 + kick * 0.45)
      lightC = (beatInBar === 1 ? 1.15 : beatInBar === 3 ? 0.98 : 0.58) * (0.72 + snare * 0.38)
      lightR = (beatInBar === 2 ? 0.95 : beatInBar === 3 ? 0.78 : 0.22) * (0.65 + kick * 0.45)
    } else if (this.partIndex === 2) {
      // FEAR. (75 BPM): Alchemist slow theatrical spotlight & 4-bar dimmer cadence!
      const dip = barIdx === 3 ? smoothstep(0.08, 0.30, barFrac) * (1.0 - smoothstep(0.72, 0.90, barFrac)) : 0
      const flare = barIdx === 3 ? smoothstep(0.82, 0.98, barFrac) : 0
      lightC = clamp((0.88 + kick * 0.35) * (1.0 - dip * 0.38) + flare * 0.42, 0.35, 1.35)
      lightL = clamp((0.28 + snare * 0.68) * (1.0 - dip * 0.75) + flare * 0.75, 0.08, 1.2)
      lightR = clamp((0.28 + snare * 0.68) * (1.0 - dip * 0.75) + flare * 0.75, 0.08, 1.2)
    }

    // Full-song normalized progression (0.0 -> 1.0) so each chapter genuinely EXPANDS & GROWS across its entire runtime!
    // Plus a gentle quick initial bloom in the first 12s so every chapter feels richly alive right away!
    const fullDur = PART_DURATIONS[this.partIndex] || 180
    const rawProg = clamp(pt / fullDur, 0, 1)
    const expandFactor = clamp(0.26 + smoothstep(0, 12, pt) * 0.24 + rawProg * 0.50, 0.26, 1.0)

    let maxImpactFlash = 0

    // =========================================================================
    // UPDATE PART 0 — "BLOOD." (Expanding Arterial Electric Darkroom!)
    // =========================================================================
    const w0 = this.partWeights[0] * this.fade
    this.p1Group.visible = w0 > 0.005
    if (this.p1Group.visible) {
      const grow0 = expandFactor
      // Subtle slow cinema push-in as BLOOD. builds toward the climax!
      const pushIn = 1.0 + rawProg * 0.07 + Math.sin(t * 0.55) * 0.018 + sb * 0.010
      const s = (this.p1BaseScale || 1.2) * pushIn
      this.p1Group.scale.set(s, s, 1)
      this.p1Group.rotation.z = Math.sin(t * 0.38) * 0.016

      // Twin ghostly ink-echoes pulsing outward left & right from Kendrick's shoulders on 78 BPM!
      const echoSpread = (0.05 + grow0 * 0.14) * (0.55 + sb * 0.75) + Math.sin(t * 0.8) * 0.02
      this.p1EchoL.position.set(-echoSpread, Math.sin(t * 0.9) * 0.012, -0.025)
      this.p1EchoR.position.set(echoSpread, -Math.sin(t * 0.9) * 0.012, -0.025)
      const echoAlpha = w0 * (0.24 + grow0 * 0.42) * (0.65 + sb * 0.55)

      this.p1BaseMat.uniforms.uOpacity.value = w0
      this.p1BaseMat.uniforms.uTime.value = t
      this.p1BaseMat.uniforms.uSunBeat.value = sb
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

      // 14 Expanding Panoramic Electric Arcs fanning left & right across the full window!
      for (let i = 0; i < this.p1Arcs.length; i++) {
        const arc = this.p1Arcs[i]
        const unlock = smoothstep(arc.unlockProg, arc.unlockProg + 0.18, grow0)
        arc.mesh.visible = w0 * unlock > 0.008
        if (!arc.mesh.visible) continue
        const reach = (0.55 + grow0 * 0.55 + sb * 0.12)
        arc.mesh.scale.set((arc.baseLen || 0.8) * reach, (arc.baseThick || 0.5) * (0.7 + sb * 0.35), 1)
        arc.mesh.rotation.z = arc.baseAngle + Math.sin(t * 0.7 + i * 1.1) * 0.06
        arc.mat.uniforms.uTime.value = t
        arc.mat.uniforms.uOpacity.value = w0 * unlock * (0.48 + grow0 * 0.42)
        arc.mat.uniforms.uSunBeat.value = sb
      }
    } else {
      for (const arc of this.p1Arcs) arc.mesh.visible = false
    }

    // =========================================================================
    // UPDATE PART 1 — "LUST." (Panoramic Sin-City Crimson Ascension!)
    // =========================================================================
    const w1 = this.partWeights[1] * this.fade
    this.p2Group.visible = w1 > 0.005
    if (this.p2Group.visible) {
      const grow1 = expandFactor
      const s = (this.p2BaseScale || 1.2) * (1.0 + Math.sin(t * 0.45) * 0.015)
      this.p2Group.scale.set(s, s, 1)

      // Dedicated 3D Floating Crimson Hero ascends steadily higher in cruciform levitation locked to 94 BPM!
      const ascendY = 0.012 + grow1 * 0.055 + Math.sin(totalBeats * Math.PI * 0.5) * 0.022 + sb * 0.010
      const heroSwayX = Math.sin(totalBeats * Math.PI * 0.25) * 0.018
      const heroScale = 1.02 + grow1 * 0.055 + sb * 0.014
      this.p2HeroMesh.position.set(heroSwayX, ascendY, 0.06)
      this.p2HeroMesh.scale.set(heroScale, heroScale, 1)
      this.p2HeroMesh.rotation.z = Math.sin(totalBeats * Math.PI * 0.25) * 0.020

      // Twin crimson-velvet echoes peel cleanly left & right off Kendrick's arms strictly on the 94 BPM snare!
      const echoOff = (0.05 + grow1 * 0.16) * (0.55 + snare * 0.65)
      this.p2EchoL.position.set(heroSwayX - echoOff, ascendY - 0.014, 0.02)
      this.p2EchoL.scale.set(heroScale * 0.97, heroScale * 0.97, 1)
      this.p2EchoL.rotation.z = this.p2HeroMesh.rotation.z - 0.025
      this.p2EchoR.position.set(heroSwayX + echoOff, ascendY - 0.014, 0.02)
      this.p2EchoR.scale.set(heroScale * 0.97, heroScale * 0.97, 1)
      this.p2EchoR.rotation.z = this.p2HeroMesh.rotation.z + 0.025

      const crowdUniforms = [this.p2WingLMat, this.p2WingRMat, this.p2CenterCrowdMat]
      for (const m of crowdUniforms) {
        m.uniforms.uOpacity.value = w1
        m.uniforms.uTime.value = t
        m.uniforms.uSunBeat.value = sb
        m.uniforms.uGrow.value = grow1
      }
      this.p2HeroMat.uniforms.uOpacity.value = w1
      this.p2HeroMat.uniforms.uTime.value = t
      this.p2HeroMat.uniforms.uSunBeat.value = sb
      this.p2HeroMat.uniforms.uGrow.value = grow1

      const echoW = w1 * smoothstep(0.24, 0.72, grow1) * (0.45 + sb * 0.55)
      this.p2EchoLMat.uniforms.uOpacity.value = echoW
      this.p2EchoLMat.uniforms.uTime.value = t
      this.p2EchoLMat.uniforms.uSunBeat.value = sb
      this.p2EchoLMat.uniforms.uGrow.value = grow1
      this.p2EchoRMat.uniforms.uOpacity.value = echoW
      this.p2EchoRMat.uniforms.uTime.value = t
      this.p2EchoRMat.uniforms.uSunBeat.value = sb
      this.p2EchoRMat.uniforms.uGrow.value = grow1
    }

    // =========================================================================
    // UPDATE PART 2 — "FEAR." (Luminous 35mm Stage + Looming Shadows + Arrows!)
    // =========================================================================
    const w2 = this.partWeights[2] * this.fade
    this.p3Group.visible = w2 > 0.005
    if (this.p3Group.visible) {
      const grow2 = expandFactor
      const s = (this.p3BaseScale || 1.2) * (1.0 + Math.sin(t * 0.34) * 0.012 + rawProg * 0.04)
      this.p3Group.scale.set(s, s, 1)

      // Giant looming wall-shadow doubles expand dramatically behind Kendrick across Verse 1 -> 2 -> 3!
      const shadowScale = 1.12 + grow2 * 0.34
      const shadowVis = w2 * smoothstep(0.20, 0.72, grow2)
      this.p3ShadowL.visible = shadowVis > 0.005
      this.p3ShadowR.visible = shadowVis > 0.005
      this.p3ShadowL.scale.set(shadowScale, shadowScale, 1)
      this.p3ShadowL.position.set(-0.22 - grow2 * 0.20 + Math.sin(t * 0.32) * 0.03, 0.05 + grow2 * 0.04, -0.06)
      this.p3ShadowR.scale.set(-shadowScale, shadowScale, 1)
      this.p3ShadowR.position.set(0.24 + grow2 * 0.22 - Math.sin(t * 0.32) * 0.03, 0.06 + grow2 * 0.04, -0.06)

      this.p3ShadowLMat.uniforms.uOpacity.value = shadowVis
      this.p3ShadowLMat.uniforms.uTime.value = t
      this.p3ShadowRMat.uniforms.uOpacity.value = shadowVis
      this.p3ShadowRMat.uniforms.uTime.value = t

      // 5 REAL Silhouetted Arrows piercing his spine with damped quiver + periodic replay recoil on heavy chorus peaks!
      for (let i = 0; i < this.p3Arrows.length; i++) {
        const a = this.p3Arrows[i]
        const flyDur = 0.32
        const dtHit = pt - a.arriveAt
        if (dtHit < -flyDur) {
          a.mesh.visible = false
          continue
        }
        a.mesh.visible = true
        const flyP = clamp((dtHit + flyDur) / flyDur, 0, 1)
        const easeFly = 1.0 - Math.pow(1.0 - flyP, 3.0)
        const hitEnv = dtHit >= 0 ? Math.exp(-dtHit * 5.0) : 0
        maxImpactFlash = Math.max(maxImpactFlash, hitEnv)
        const quiver = hitEnv * Math.sin(dtHit * 56.0) * 0.020
        const bassTremble = dtHit > 0.6 ? Math.sin(t * 28.0 + i * 1.4) * sb * (0.004 + grow2 * 0.005) : 0

        a.mesh.position.x = (1.0 - easeFly) * a.dx + quiver * 0.4
        a.mesh.position.y = (1.0 - easeFly) * a.dy + quiver * 0.6 + bassTremble
        a.mesh.rotation.z = quiver * 0.65 + bassTremble * 0.55
        a.mat.uniforms.uOpacity.value = w2 * smoothstep(0.0, 0.25, flyP)
        a.mat.uniforms.uGlint.value = hitEnv + bassTremble * 12.0
      }

      // 4 Outer Background Shadow-Arrows streaking diagonally through the panoramic stage fog as FEAR. grows!
      for (let i = 0; i < this.p3StreakArrows.length; i++) {
        const sa = this.p3StreakArrows[i]
        const cyc = ((t + sa.phase) % sa.period) / sa.period
        const activeStreak = cyc < 0.22 && grow2 > 0.36
        sa.mesh.visible = activeStreak && w2 > 0.02
        if (!sa.mesh.visible) continue
        const p = cyc / 0.22 // 0 -> 1 fast streak diagonally downward-left across outer fog
        sa.mesh.position.set(sa.laneX + (1.0 - p) * 0.55 - p * 0.35, 0.65 - p * 1.25, -0.03)
        sa.mesh.scale.set(0.75, 0.75, 1)
        sa.mat.uniforms.uOpacity.value = w2 * smoothstep(0.0, 0.15, p) * smoothstep(1.0, 0.72, p) * 0.48 * grow2
        sa.mat.uniforms.uGlint.value = 0.18
      }

      this.p3BaseMat.uniforms.uOpacity.value = w2
      this.p3BaseMat.uniforms.uTime.value = t
      this.p3BaseMat.uniforms.uSunBeat.value = sb
      this.p3BaseMat.uniforms.uGrow.value = grow2
      this.p3BaseMat.uniforms.uImpactFlash.value = maxImpactFlash
    }

    // Update Full-Panoramic Expanding Noir World Backdrop uniforms
    this.bgMat.uniforms.uTime.value = t
    this.bgMat.uniforms.uOpacity.value = this.fade
    this.bgMat.uniforms.uW0.value = this.partWeights[0]
    this.bgMat.uniforms.uW1.value = this.partWeights[1]
    this.bgMat.uniforms.uW2.value = this.partWeights[2]
    this.bgMat.uniforms.uProg0.value = this.partIndex === 0 ? expandFactor : 0.4
    this.bgMat.uniforms.uProg1.value = this.partIndex === 1 ? expandFactor : 0.4
    this.bgMat.uniforms.uProg2.value = this.partIndex === 2 ? expandFactor : 0.4
    this.bgMat.uniforms.uSunBeat.value = sb
    this.bgMat.uniforms.uSnare.value = snare
    this.bgMat.uniforms.uBeatPhase.value = totalBeats
    this.bgMat.uniforms.uLightL.value = lightL
    this.bgMat.uniforms.uLightC.value = lightC
    this.bgMat.uniforms.uLightR.value = lightR
    this.bgMat.uniforms.uGunshotPulse.value = gunshotPulse
    this.bgMat.uniforms.uImpactFlash.value = maxImpactFlash

    // Update 72 Atmospheric Noir Particles (embers in BLOOD., reverse-rising crimson-silver ash in LUST., stage dust in FEAR.)
    const pArr = this.ashPoints.geometry.attributes.position.array
    for (let i = 0; i < this.ashData.length; i++) {
      const d = this.ashData[i]
      const prog = (d.phase + t * d.speed * (0.85 + expandFactor * 0.55)) % 1.0
      pArr[i * 3] = d.x0 * this.winHalfW + Math.sin(t * 1.15 + d.wob) * 0.045
      pArr[i * 3 + 1] = this.sillY + prog * this.winH
      pArr[i * 3 + 2] = d.z
    }
    this.ashPoints.geometry.attributes.position.needsUpdate = true

    const c0 = new THREE.Color(0xff4228) // BLOOD. crimson sparks
    const c1 = new THREE.Color(0xd62230) // LUST. arterial crimson-silver
    const c2 = new THREE.Color(0x9cb8cc) // FEAR. cold silver stage dust
    const pw0 = this.partWeights[0]
    const pw1 = this.partWeights[1]
    const pw2 = this.partWeights[2]
    this.ashMat.uniforms.uColor.value.setRGB(
      c0.r * pw0 + c1.r * pw1 + c2.r * pw2,
      c0.g * pw0 + c1.g * pw1 + c2.g * pw2,
      c0.b * pw0 + c1.b * pw1 + c2.b * pw2
    )
    this.ashMat.uniforms.uOpacity.value = this.fade * (0.45 + expandFactor * 0.35 + sb * 0.25)
  }
}
