import { BACKDROP_SETTINGS as S } from '../../data/backdrop.data';
import { DIE_HEIGHT, DIE_WIDTH } from './i386-die';

/** How many bright corner areas and middle bands the shader has room for */
export const CORNER_COUNT = 11;
export const MIDDLE_COUNT = 5;

/** Writes a number the way GLSL expects a float */
const f = (value: number) => value.toFixed(4);

/** One triangle that covers the whole canvas */
export const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uDie;             // red = transistors, green = metal wiring
uniform vec2 uSize;                 // page size in CSS pixels
uniform float uPixelRatio;
uniform vec3 uView;                 // where the chip's corner is (xy) and its scale (z)
uniform vec2 uTime;                 // drift time, churn time
uniform vec4 uCorners[${CORNER_COUNT}];       // x, y, radius, strength
uniform vec4 uMiddles[${MIDDLE_COUNT}];        // x, y, half width, half length
uniform vec2 uMiddleAxis;           // direction from the lower-left corner to the upper-right one
out vec4 outColor;

const vec3 GREEN = vec3(0.306, 0.796, 0.561);
const vec3 CYAN = vec3(0.388, 0.851, 0.788);
const vec3 PALE = vec3(0.5, 0.88, 0.67);
const mat2 OCTAVE = mat2(1.6, 1.2, -1.2, 1.6);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), t = fract(p);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), t.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), t.x), t.y);
}

float layeredNoise(vec2 p) {
  float sum = 0.0, amplitude = 0.5, total = 0.0;
  for (int i = 0; i < 5; i++) {
    sum += amplitude * noise(p);
    total += amplitude;
    p = OCTAVE * p;
    amplitude *= ${f(S.roughness)};
  }
  return sum / total * 0.96875;
}

/** 1 at the centre, easing to 0 at distance 1 */
float falloff(float d) {
  d = min(d, 1.0);
  return (1.0 - d) * (1.0 - d) * (1.0 + 2.0 * d);
}

float cornerLight(vec2 q) {
  float sum = 0.0;
  for (int i = 0; i < ${CORNER_COUNT}; i++) {
    sum += uCorners[i].w * falloff(distance(q, uCorners[i].xy) / uCorners[i].z);
  }
  return min(sum, 1.0);
}

float middleLight(vec2 q) {
  float sum = 0.0;
  for (int i = 0; i < ${MIDDLE_COUNT}; i++) {
    vec2 g = q - uMiddles[i].xy;
    vec2 along = vec2(dot(g, uMiddleAxis), dot(g, vec2(-uMiddleAxis.y, uMiddleAxis.x)));
    sum += falloff(length(along / uMiddles[i].zw));
  }
  return min(sum, 1.0);
}

void main() {
  vec2 q = vec2(gl_FragCoord.x, uSize.y * uPixelRatio - gl_FragCoord.y) / uPixelRatio;
  vec2 onDie = (q - uView.xy) / uView.z;
  vec2 die = texture(uDie, onDie / vec2(${f(DIE_WIDTH)}, ${f(DIE_HEIGHT)})).rg;

  float corner = cornerLight(q) * ${f(S.corners)};
  float middle = middleLight(q) * ${f(S.middle * S.middle)};
  float light = mix(1.0 - (1.0 - corner) * (1.0 - middle), 1.0, ${f(S.evenSpread)});

  // The aurora: folded noise, bent by more noise. It is measured from the chip's corner,
  // so the two scroll as one.
  vec2 p = (q - uView.xy) / ${f(620 * S.foldSize)};
  float drift = uTime.x, churn = uTime.y;
  vec2 bend = vec2(layeredNoise(p * 1.3 + vec2(churn * 0.03, -churn * 0.02)),
                   layeredNoise(p * 1.3 + vec2(5.2, 1.3) - churn * 0.025));
  vec2 b = p * vec2(${f(1.5 * S.stretch)}, ${f(0.75 / S.stretch)}) + bend * ${f(S.swirl)};
  float folds = layeredNoise(b + vec2(drift * 0.04, drift * 0.015));
  float crest = 1.0 - abs(2.0 * folds - 1.0);
  float ridge = pow(crest, ${f(7 / S.foldWidth)});
  float veil = pow(crest, ${f(4 / S.foldWidth)});
  float strands = layeredNoise(b * 2.6 + bend * 1.5 - churn * 0.03);
  float filament = pow(1.0 - abs(2.0 * strands - 1.0), 12.0);
  float aurora = veil * 0.5 + ridge * 0.75
    + ${f(S.filaments)} * (filament * 0.1 + filament * veil * 0.8);
  aurora *= smoothstep(${f(S.cutoff)}, ${f(S.cutoff + S.edgeSoftness)}, aurora);

  // The chip, fully lit
  vec3 tint = mix(GREEN, CYAN, clamp(bend.x * 1.5 - 0.3 + ${f(S.greenToCyan)}, 0.0, 1.0));
  vec3 chip = (tint * (${f(S.bareSilicon)} + die.r * 1.05)
    + mix(tint, PALE, 0.6) * die.g * 0.95 * ${f(S.wiring)}) * ${f(S.brightness)};

  // The aurora is the chip's opacity; the bleed-through is what remains without it
  float quiet = mix(${f(1 - S.textDimming)}, 1.0,
    smoothstep(0.36, 0.62, q.x / uSize.x) * step(760.0, uSize.x));
  float opacity = mix(${f(S.bleedThrough)}, ${f(Math.max(S.peakOpacity, S.bleedThrough))},
    clamp(aurora * light * ${f(2 * S.strength)}, 0.0, 1.0)) * quiet;
  vec3 glow = (GREEN * veil * 0.25 + tint * ridge * 0.5 + PALE * filament * ridge * 0.7)
    * light * quiet * ${f(S.strength * S.auroraLight)};

  outColor = vec4(min(chip, 1.0) * opacity + glow,
    clamp(max(opacity, max(glow.g, glow.b)), 0.0, 1.0));
}`;
