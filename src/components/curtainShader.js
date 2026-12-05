/**
 * WebGL fragment shader that paints a theatre curtain in velvet:
 * two floor-length drapes with lit folds and velvet sheen, a swagged pelmet
 * with a gold fringe, a stage spotlight, and an opening motion where the top
 * is drawn first, the bottom lags behind and the fabric bunches at the sides.
 */

export const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uP;     // opening progress 0..1 (eased)
uniform float uFade;  // final fade 0..1
uniform float uLift;  // pelmet lift 0..1

const vec3 VEL = vec3(0.265, 0.03, 0.082);
const float PI = 3.14159265;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

vec3 gold(vec2 fc, float t) {
  vec3 base = vec3(0.80, 0.62, 0.38);
  return base * (0.72 + 0.38 * noise(fc * 0.6)) * (0.88 + 0.22 * sin(t * 24.0));
}

float stageLight(float x, float y) {
  float beam = 0.5 + 0.6 * exp(-pow((x - 0.5) * 1.6, 2.0));
  float spot = 0.32 * exp(-(pow(x - 0.5, 2.0) * 9.0 + pow(y - 0.46, 2.0) * 7.0)) * (1.0 - uP);
  float floorDark = 1.0 - 0.38 * smoothstep(0.72, 1.0, y);
  return (beam + spot) * floorDark;
}

// u: 0 at the outer side -> 1 at the inner edge (fabric space). open: 0 closed -> 1 bunched.
vec3 drape(float u, float y, float open, float N, float seed, vec2 fc) {
  float wob = 0.08 * sin(y * 2.7 + u * 6.0 + seed) + 0.05 * sin(y * 1.1 - u * 9.0 + uTime * 0.35 + seed);
  float ph = (u * N + wob + y * 0.18 * u) * 2.0 * PI;
  float depth = mix(0.62, 1.0, open);
  float c = cos(ph), s = sin(ph);
  float c2 = cos(ph * 2.0 + 1.3 + y * 1.7 + seed);
  float diffuse = mix(1.0, 0.5 + 0.5 * c, depth) * 0.82 + 0.18 * (0.5 + 0.5 * c2);
  float rim = pow(abs(s), 6.0) * (0.6 + 0.4 * c2) * depth;   // velvet glows at grazing angles
  float crest = pow(max(c, 0.0), 30.0);
  vec3 col = VEL * (0.2 + 1.15 * diffuse);
  col += vec3(0.46, 0.09, 0.14) * rim * 0.4;
  col += vec3(0.95, 0.5, 0.5) * crest * 0.08;
  float pile = noise(fc * vec2(0.9, 0.35) + seed * 10.0);
  float fibre = noise(vec2(fc.x * 1.6, fc.y * 0.025) + seed);
  col *= (0.86 + 0.28 * pile) * (0.94 + 0.12 * fibre);
  return col;
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  float x = fc.x / uRes.x;
  float y = 1.0 - fc.y / uRes.y;           // 0 = top
  float N = clamp(uRes.x / 170.0, 4.0, 8.0);  // folds per drape
  float S = clamp(floor(uRes.x / 300.0), 3.0, 6.0); // swags in the pelmet
  float light = stageLight(x, y);

  vec3 pm = vec3(0.0);  // premultiplied colour
  float a = 0.0;

  // ---------- drapes ----------
  float openY = clamp(uP * 1.24 - y * 0.24, 0.0, 1.0);  // top is drawn first, bottom lags
  float moving = sin(PI * openY);
  float swL = 0.011 * sin(uTime * 2.1 + y * 4.0) * moving + 0.0022 * sin(uTime * 0.9 + y * 3.0);
  float swR = 0.011 * sin(uTime * 2.3 + y * 4.4 + 1.3) * moving + 0.0022 * sin(uTime * 0.8 + y * 2.7 + 2.0);
  float closedW = 0.503;
  float edgeL = closedW - 0.5 * openY * 0.9 + swL;
  float edgeR = closedW - 0.5 * openY * 0.9 + swR;
  float xr = 1.0 - x;

  if (x < edgeL || xr < edgeR) {
    bool left = x < edgeL;
    float e = left ? edgeL : edgeR;
    float xx = left ? x : xr;
    float u = xx / e;
    float dpx = (e - xx) * uRes.x;
    vec3 col = drape(u, y, openY, N, left ? 0.0 : 3.7, fc);
    col *= mix(0.55, 1.0, smoothstep(0.0, 8.0, dpx));                // rolled inner hem
    float braid = smoothstep(10.0, 11.0, dpx) * (1.0 - smoothstep(14.0, 15.0, dpx));
    col = mix(col, gold(fc, y), braid * 0.8);
    float hemY = smoothstep(0.985, 0.99, y) * (1.0 - smoothstep(0.994, 0.996, y));
    col = mix(col, gold(fc, x), hemY * 0.7);
    pm = col * light;
    a = 1.0;
  } else {
    float d = min((x - edgeL) * uRes.x, (xr - edgeR) * uRes.x);
    a = (1.0 - smoothstep(0.0, 70.0, d)) * 0.55 * smoothstep(0.0, 0.06, uP);
  }

  // ---------- pelmet with swags ----------
  float yv = y + uLift * 0.4;
  float f = fract(x * S);
  float vb = 0.075 + 0.045 * sin(f * PI);  // bottom edge of each swag
  float fringeLen = 0.032;

  if (a > 0.99) pm *= 0.42 + 0.58 * smoothstep(0.0, 0.1, yv - vb);   // shadow cast by the pelmet

  if (yv < vb) {
    float tt = yv / vb;
    float ph = (tt * 5.0 + 0.25 * sin(f * 2.0 * PI)) * 2.0 * PI;
    float c = cos(ph), s = sin(ph);
    float lit = (0.5 + 0.5 * c) * (0.5 + 0.5 * sin(f * PI));
    vec3 vc = VEL * (0.28 + 1.15 * lit) + vec3(0.5, 0.1, 0.15) * pow(abs(s), 5.0) * 0.32;
    vc *= 0.86 + 0.28 * noise(fc * vec2(0.9, 0.4));
    float edge = smoothstep(vb - 0.013, vb - 0.009, yv);
    vc = mix(vc, gold(fc, tt), edge * 0.9);
    pm = vc * light;
    a = 1.0;
  } else if (yv < vb + fringeLen) {
    float fy = (yv - vb) / fringeLen;
    float col5 = floor(fc.x / 5.0);
    float tx = fract((fc.x + sin(fy * 3.0 + uTime * 1.2 + col5 * 0.3) * 1.4) / 5.0);
    float thread = 1.0 - smoothstep(0.16, 0.42, abs(tx - 0.5));
    float len = 0.72 + 0.28 * hash(vec2(col5, 3.0));
    float fa = thread * (1.0 - smoothstep(len - 0.14, len, fy));
    vec3 g = gold(fc, fy) * (0.6 + 0.55 * (1.0 - fy));
    if (fy < 0.2) { fa = 1.0; g = gold(fc, fy) * (0.75 + 0.35 * sin(fc.x * 0.9 + fy * 30.0)); }
    g *= light;
    pm = g * fa + pm * (1.0 - fa);
    a = fa + a * (1.0 - fa);
  }

  float k = 1.0 - uFade;
  gl_FragColor = vec4(pm * k, a * k);
}
`
