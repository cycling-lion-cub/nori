// 복주머니 캐릭터를 픽셀마다 계산해 입체로 그리는 셰이더.
// 모양은 거리 함수(SDF)를 이어 붙여 만든다. 방법의 출처는 docs/05_enhancement/CHARACTER.md에 있다.

export const VERTEX = `
attribute vec2 a;
varying vec2 v;
void main() {
  v = a;
  gl_Position = vec4(a, 0.0, 1.0);
}`;

export const FRAGMENT = `
precision highp float;
varying vec2 v;

uniform float uPixel;    // 픽셀 하나의 크기
uniform mat3 uTurn;      // 몸이 기운 방향
uniform float uTall;     // 세로로 늘어난 배율. 부피는 그대로다.
uniform float uLift;     // 뜬 높이
uniform vec2 uSwing;     // 노리개 술이 흔들린 각도
uniform vec3 uHandL;
uniform vec3 uHandR;
uniform float uGlass;    // 돋보기 0~1
uniform vec2 uLook;
uniform float uOpen;     // 눈을 뜬 정도
uniform float uArc;      // 감은 눈의 모양. 1은 웃는 눈, -1은 자는 눈
uniform float uSmile;
uniform float uMouth;    // 입을 벌린 정도
uniform float uBrow;
uniform float uWorry;    // 눈썹이 처진 정도

const float HALF_VIEW = 1.8;
const float CENTER = 0.35;
const float FLOOR = -1.02;
// 손에서 본 돋보기 알의 가운데
const vec3 GLASS = vec3(-0.27, 0.26, 0.2);

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}
float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float torus(vec3 p, float big, float small) {
  return length(vec2(length(p.xz) - big, p.y)) - small;
}
vec2 near(vec2 a, vec2 b) {
  return a.x < b.x ? a : b;
}

// 화면의 점을 늘어나기 전, 뛰기 전의 자리로 되돌린다.
vec3 unsquash(vec3 p) {
  p.y -= uLift;
  p.y = (p.y - FLOOR) / uTall + FLOOR;
  p.xz *= sqrt(uTall);
  return p;
}
vec3 toBody(vec3 p) {
  vec3 pivot = vec3(0.0, -0.85, 0.0);
  return uTurn * (p - pivot) + pivot;
}

vec3 swing(vec3 p, vec3 at) {
  p -= at;
  float c = cos(uSwing.x);
  float s = sin(uSwing.x);
  p.xy = mat2(c, -s, s, c) * p.xy;
  c = cos(uSwing.y);
  s = sin(uSwing.y);
  p.yz = mat2(c, -s, s, c) * p.yz;
  return p;
}

vec2 tassel(vec3 p, float size) {
  p /= size;
  float cord = capsule(p, vec3(0.0), vec3(0.0, -0.2, 0.0), 0.034);
  float bead = length(p - vec3(0.0, -0.27, 0.0)) - 0.085;
  float grow = clamp((-0.34 - p.y) / 0.42, 0.0, 1.0);
  float a = atan(p.x, p.z);
  float skirt = length(p.xz) - mix(0.07, 0.125, grow) - 0.009 * sin(a * 11.0);
  skirt = max(skirt, max(p.y + 0.33, -0.76 - p.y)) * 0.75;
  vec2 d = near(vec2(cord, 3.0), vec2(bead, 4.0));
  d = near(d, vec2(skirt, 5.0));
  return vec2(d.x * size, d.y);
}

// x는 거리, y는 재질의 번호다.
// 1 몸, 2 주머니 입구, 3 끈, 4 구슬, 5 술, 6 발, 7 돋보기 테, 8 돋보기 손잡이
vec2 scene(vec3 world) {
  vec3 p = unsquash(world);
  vec3 q = toBody(p);
  float a = atan(q.x, q.z);

  // 몸: 아래가 묵직하고 위로 갈수록 끈에 모인다.
  vec3 b = q;
  b.xz *= 1.0 + 0.13 * smoothstep(-0.6, 0.9, b.y);
  float body = ellipsoid(b - vec3(0.0, -0.08, 0.0), vec3(1.04, 0.92, 0.94));
  float pleat = smoothstep(0.38, 0.92, q.y);
  float neck = capsule(q, vec3(0.0, 0.5, 0.0), vec3(0.0, 0.95, 0.0), 0.3);
  body = smin(body, neck, 0.3) + 0.03 * pleat * sin(a * 13.0);

  body = smin(body, capsule(q, vec3(-0.8, -0.16, 0.24), uHandL, 0.155), 0.1);
  body = smin(body, capsule(q, vec3(0.8, -0.16, 0.24), uHandR, 0.155), 0.1);
  vec2 d = vec2(body, 1.0);

  // 몸이 더 가까우면 위쪽 장식은 계산하지 않는다.
  if (0.75 - q.y < d.x) {
    // 입구: 끈 위로 벌어진 주름
    float up = clamp((q.y - 0.88) / 0.56, 0.0, 1.0);
    float wave = sin(a * 7.0);
    float flare = mix(0.29, 0.62, up * up * (1.6 - 0.6 * up)) + wave * 0.075 * up;
    float frill = abs(length(q.xz) - flare) - 0.05;
    float rim = 1.38 + wave * 0.04;
    frill = max(frill, max(q.y - rim, 0.84 - q.y)) - 0.025;
    d = near(d, vec2(frill * 0.72, 2.0));

    // 끈 두 줄과 앞의 매듭
    float cord = min(torus(q - vec3(0.0, 0.86, 0.0), 0.35, 0.062),
                     torus(q - vec3(0.0, 0.97, 0.0), 0.35, 0.062));
    vec3 k = q - vec3(0.27, 0.9, 0.33);
    cord = smin(cord, length(k) - 0.105, 0.04);
    vec3 loop = k - vec3(0.13, 0.05, 0.05);
    loop.xy = mat2(0.88, 0.47, -0.47, 0.88) * loop.xy;
    cord = min(cord, length(vec2(length(loop.xy * vec2(0.75, 1.2)) - 0.09, loop.z)) - 0.036);
    d = near(d, vec2(cord, 3.0));
  }

  // 노리개 술: 몸의 앞쪽 옆으로 늘어진다.
  vec3 hang = vec3(0.43, 0.9, 0.48);
  if (length(q - vec3(0.72, 0.5, 0.75)) < 1.0) {
    vec3 s = swing(q, hang);
    s.xy = mat2(0.72, 0.69, -0.69, 0.72) * s.xy;
    s.yz = mat2(0.86, 0.5, -0.5, 0.86) * s.yz;
    d = near(d, tassel(s, 0.92));
  }

  float feet = min(ellipsoid(p - vec3(-0.4, -0.93, 0.2), vec3(0.25, 0.14, 0.32)),
                   ellipsoid(p - vec3(0.4, -0.93, 0.2), vec3(0.25, 0.14, 0.32)));
  d = near(d, vec2(feet, 6.0));

  if (uGlass > 0.02) {
    vec3 g = q - uHandR - GLASS;
    float ring = length(vec2(length(g.xy) - 0.3 * uGlass, g.z)) - 0.05 * uGlass;
    float grip = capsule(q, uHandR + vec3(0.12, -0.13, 0.12), uHandR + vec3(-0.06, 0.05, 0.2), 0.055 * uGlass);
    d = near(d, vec2(ring, 7.0));
    d = near(d, vec2(grip, 8.0));
  }

  d.x *= 0.86 * min(uTall, 1.0 / sqrt(uTall));
  return d;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0035, -0.0035);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x +
                   e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}

float fill(float d, float soft) {
  return 1.0 - smoothstep(-soft, soft, d);
}

// 얼굴은 몸의 앞면에 그린다. 그래서 고개를 돌리면 얼굴도 함께 돈다.
vec4 face(vec3 q, inout vec3 color) {
  float soft = uPixel * 1.3;
  vec2 p = q.xy;
  float shine = 0.0; // 눈에는 반짝임을 따로 그렸으므로 빛을 더 비추지 않는다
  if (q.z < 0.1) return vec4(0.0);
  // 돋보기를 대면 그 안의 얼굴이 크게 보인다.
  vec2 lens = p - (uHandR + GLASS).xy;
  float inLens = fill(length(lens) - 0.27 * uGlass, soft) * step(0.02, uGlass);
  if (inLens > 0.5) {
    p -= lens * 0.36;
    color = mix(color, vec3(1.0, 0.8, 0.6), 0.16);
  }

  float cheek = length((vec2(abs(p.x), p.y) - vec2(0.6, -0.17)) * vec2(1.0, 1.45));
  color = mix(color, vec3(0.93, 0.13, 0.08), 0.5 * (1.0 - smoothstep(0.05, 0.19, cheek)));

  vec3 ink = vec3(0.035, 0.014, 0.01);
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0;
    vec2 e = p - vec2(side * 0.33, 0.1);
    float open = clamp(uOpen, 0.0, 1.15);
    float show = smoothstep(0.1, 0.24, open);
    vec2 r = vec2(0.185, max(0.205 * open, 0.02));
    float white = (length(e / r) - 1.0) * min(r.x, r.y);
    float inside = fill(white, soft) * show;
    color = mix(color, vec3(0.96, 0.94, 0.9), inside);
    vec2 iris = e - uLook * vec2(0.062, 0.066);
    float pupil = fill(length(iris) - 0.132, soft) * inside;
    color = mix(color, ink, pupil);
    float glint = fill(length(iris - vec2(-0.045, 0.055)) - 0.04, soft);
    glint += 0.7 * fill(length(iris - vec2(0.05, -0.05)) - 0.018, soft);
    color = mix(color, vec3(1.0), clamp(glint, 0.0, 1.0) * inside);
    shine = max(shine, inside);

    // 감은 눈: 웃으면 위로, 자면 아래로 휜다.
    float bow = e.y - uArc * (0.055 - 3.4 * e.x * e.x);
    float lid = max(abs(bow) * 0.8 - 0.026, abs(e.x) - 0.165);
    color = mix(color, ink, fill(lid, soft) * (1.0 - show));

    vec2 w = e - vec2(-side * 0.01, 0.29 + uBrow * 0.07 - uWorry * 0.02);
    float slope = w.y + side * w.x * uWorry * 0.55 + 1.6 * w.x * w.x;
    float brow = max(abs(slope) - 0.02, abs(w.x) - 0.1);
    color = mix(color, ink, fill(brow, soft) * clamp(max(uBrow, uWorry) * 1.6, 0.0, 1.0));
  }

  vec2 m = p - vec2(0.0, -0.2);
  float curve = m.y + uSmile * (0.035 - 2.6 * m.x * m.x);
  float line = max(abs(curve) - 0.021, abs(m.x) - 0.125);
  color = mix(color, ink, fill(line, soft));
  if (uMouth > 0.03) {
    vec2 o = m + vec2(0.0, 0.05 * uMouth);
    vec2 r = vec2(0.08 + 0.075 * max(uSmile, 0.0), 0.15 * uMouth);
    float hole = (length(o / r) - 1.0) * min(r.x, r.y);
    hole = max(hole, curve * step(0.2, uSmile));
    float gap = fill(hole, soft);
    vec3 inner = mix(vec3(0.22, 0.015, 0.02), vec3(0.86, 0.16, 0.14),
                     fill(length(o + vec2(0.0, r.y * 1.05)) - 0.075, soft * 2.0));
    color = mix(color, inner, gap);
  }
  return vec4(shine);
}

vec3 albedo(vec3 world, float id, out float gloss) {
  vec3 q = toBody(unsquash(world));
  gloss = 0.34;
  if (id < 1.5) {
    vec3 c = mix(vec3(0.93, 0.2, 0.025), vec3(1.0, 0.43, 0.07), smoothstep(-0.9, 0.7, q.y));
    gloss *= 1.0 - face(q, c).x;
    return c;
  }
  if (id < 2.5) {
    // 입구에는 색동 띠를 두른다.
    float band = smoothstep(1.16, 1.18, q.y);
    float n = floor((atan(q.x, q.z) / 6.28318 + 0.5) * 14.0);
    float m = mod(n, 5.0);
    vec3 s = m < 0.5 ? vec3(0.8, 0.05, 0.06) : m < 1.5 ? vec3(0.98, 0.62, 0.06)
           : m < 2.5 ? vec3(0.02, 0.36, 0.29) : m < 3.5 ? vec3(0.93, 0.88, 0.76)
           : vec3(0.05, 0.16, 0.5);
    return mix(vec3(1.0, 0.42, 0.07), s, band);
  }
  if (id < 3.5) { gloss = 0.5; return vec3(0.015, 0.3, 0.25); }
  if (id < 4.5) { gloss = 0.95; return vec3(0.42, 0.74, 0.58); }
  if (id < 5.5) { gloss = 0.2; return vec3(0.012, 0.27, 0.23); }
  if (id < 6.5) return vec3(0.72, 0.13, 0.015);
  if (id < 7.5) { gloss = 0.9; return vec3(0.95, 0.6, 0.14); }
  return vec3(0.22, 0.07, 0.025);
}

vec3 shade(vec3 p, vec3 ray, float id) {
  vec3 n = normalAt(p);
  float gloss;
  vec3 base = albedo(p, id, gloss);
  vec3 key = normalize(vec3(-0.5, 0.78, 0.66));
  vec3 half1 = normalize(key - ray);

  float occ = 0.0;
  float scale = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.055 * float(i);
    occ += max(h - scene(p + n * h).x, 0.0) * scale;
    scale *= 0.72;
  }
  float ao = clamp(1.0 - 2.1 * occ, 0.0, 1.0);

  float lit = dot(n, key);
  float shadow = 1.0;
  float t = 0.06;
  for (int i = 0; i < 9; i++) {
    float h = scene(p + key * t).x;
    shadow = min(shadow, 9.0 * h / t);
    t += clamp(h, 0.05, 0.24);
    if (shadow < 0.02 || t > 1.7) break;
  }
  shadow = clamp(shadow, 0.0, 1.0);

  // 빛이 살짝 스며드는 말랑한 느낌: 어두운 쪽도 붉고 따뜻하게 남긴다.
  float wrap = smoothstep(-0.45, 1.0, lit) * mix(0.55, 1.0, shadow);
  float rim = pow(clamp(1.0 + dot(n, ray), 0.0, 1.0), 2.6);
  vec3 sky = mix(vec3(0.5, 0.34, 0.3), vec3(0.62, 0.72, 0.95), 0.5 + 0.5 * n.y);
  vec3 color = base * (vec3(1.28, 1.2, 1.08) * wrap + sky * 0.42 * ao);
  color += base * base * 0.22 * (1.0 - wrap);
  color *= mix(0.62, 1.0, ao);

  float spec = pow(max(dot(n, half1), 0.0), mix(14.0, 90.0, gloss));
  color += vec3(1.0, 0.95, 0.88) * spec * gloss * 0.8 * shadow;
  // 창문처럼 부드럽게 비친 하늘빛
  float window = smoothstep(0.66, 0.9, dot(reflect(ray, n), normalize(vec3(-0.35, 0.85, 0.4))));
  color += vec3(0.9, 0.95, 1.0) * window * 0.16 * gloss;
  color += mix(vec3(1.0, 0.62, 0.36), vec3(0.7, 0.82, 1.0), 0.45) * rim * 0.3 * ao;
  return color;
}

void main() {
  vec2 at = v * HALF_VIEW;
  vec3 eye = vec3(0.0, CENTER + 0.35, 9.0);
  vec3 ray = normalize(vec3(at.x, at.y + CENTER, 0.0) - eye);

  // 캐릭터가 없는 곳은 바로 넘긴다.
  vec3 mid = vec3(0.0, 0.2 + uLift, 0.0) - eye;
  float along = dot(mid, ray);
  float off = length(mid - ray * along);
  if (off > 1.75) { gl_FragColor = vec4(0.0); return; }

  // 캐릭터를 감싼 공 안에서만 찾는다. 빈 곳을 지나는 계산이 줄어든다.
  float half2 = sqrt(1.75 * 1.75 - off * off);
  float t = along - half2;
  float far = along + half2;
  float best = 1000.0;
  float bestT = t;
  vec2 hit = vec2(1.0, 0.0);
  float id = 0.0;
  for (int i = 0; i < 64; i++) {
    hit = scene(eye + ray * t);
    if (hit.x < best) { best = hit.x; bestT = t; id = hit.y; }
    if (hit.x < 0.0016 || t > far) break;
    t += hit.x;
  }
  // 가장자리는 가장 가까이 스친 거리로 부드럽게 한다.
  float cover = 1.0 - smoothstep(0.0, uPixel * 1.4, best - 0.0016);
  vec3 color = vec3(0.0);
  if (cover > 0.003) color = shade(eye + ray * bestT, ray, id);

  color = color / (1.0 + 0.18 * color);
  color = pow(clamp(color, 0.0, 1.0), vec3(0.4545));
  gl_FragColor = vec4(color * cover, cover);
}`;
