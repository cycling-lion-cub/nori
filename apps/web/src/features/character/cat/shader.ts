// 검은 고양이를 픽셀마다 계산해 입체로 그리는 셰이더.
// 모양은 features/chat/Cat.tsx의 그림에서 가져왔다. 방법의 출처는 docs/05_enhancement/CHARACTER.md에 있다.

export const CAT_FRAGMENT = `
precision highp float;
varying vec2 v;

uniform float uPixel;    // 픽셀 하나의 크기
uniform mat3 uTurn;      // 몸이 기운 방향
uniform mat3 uHead;      // 몸에 대해 고개가 기운 방향
uniform float uTall;     // 세로로 늘어난 배율. 부피는 그대로다.
uniform float uLift;     // 뜬 높이
uniform float uLean;     // 위로 갈수록 옆으로 밀리는 출렁임
uniform vec2 uSwing;     // 목도리 자락이 흔들린 각도
uniform vec3 uHandL;
uniform vec3 uHandR;
uniform vec3 uTail[9];
uniform vec2 uEarL;      // x는 옆으로 누운 각도, y는 앞뒤로 접힌 각도
uniform vec2 uEarR;
uniform vec3 uPoke;      // 눌린 자리(x, y)와 깊이
uniform float uGlass;    // 돋보기 0~1
uniform vec2 uLook;
uniform float uPupil;    // 눈동자 크기 배율
uniform float uOpen;     // 눈을 뜬 정도
uniform float uArc;      // 감은 눈의 모양. 1은 웃는 눈, -1은 자는 눈
uniform float uSmile;
uniform float uMouth;    // 입을 벌린 정도
uniform float uWorry;    // 눈꼬리가 처진 정도

const float HALF_VIEW = 1.8;
const float CENTER = 0.35;
const float FLOOR = -1.02;
const vec3 NECK = vec3(0.0, -0.2, 0.0);
// 손에서 본 돋보기 알의 가운데
const vec3 GLASS = vec3(-0.22, 0.5, 0.02);

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}
// 양 끝의 굵기가 다른 막대
float cone(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
// 양 끝의 공을 매끈하게 이은 막대. 굵기 차이가 커도 이음매가 없다.
float roundCone(vec3 p, vec3 b, float r1, float r2) {
  float l2 = dot(b, b);
  float rr = r1 - r2;
  float a2 = l2 - rr * rr;
  float il2 = 1.0 / l2;
  float y = dot(p, b);
  float z = y - l2;
  vec3 x = p * l2 - b * y;
  float x2 = dot(x, x);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
float slab(vec3 p, vec3 size, float r) {
  vec3 q = abs(p) - size;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
vec2 near(vec2 a, vec2 b) {
  return a.x < b.x ? a : b;
}
mat2 spin(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// 화면의 점을 늘어나기 전, 뛰기 전의 자리로 되돌린다.
vec3 unsquash(vec3 p) {
  p.y -= uLift;
  p.y = (p.y - FLOOR) / uTall + FLOOR;
  p.xz *= sqrt(uTall);
  float high = max(p.y - FLOOR, 0.0);
  p.x -= uLean * high * high;
  return p;
}
vec3 toBody(vec3 p) {
  vec3 pivot = vec3(0.0, -0.85, 0.0);
  return uTurn * (p - pivot) + pivot;
}
vec3 toHead(vec3 q) {
  return uHead * (q - NECK) + NECK;
}

vec3 toEar(vec3 h, float side, vec2 bend) {
  vec3 e = vec3(h.x * side, h.y, h.z) - vec3(0.42, 0.74, 0.02);
  e.xy = spin(-bend.x) * e.xy;
  e.yz = spin(bend.y) * e.yz;
  return e;
}
float ear(vec3 e) {
  vec3 f = vec3(e.x, e.y, e.z / 0.58);
  float d = roundCone(f, vec3(0.2, 0.55, 0.0), 0.37, 0.15) * 0.62;
  // 앞쪽을 오목하게 판다.
  float dish = ellipsoid(e - vec3(0.1, 0.27, 0.27), vec3(0.19, 0.33, 0.15));
  return -smin(-d, dish, 0.05);
}

// 목도리 자락이 매달린 자리에서 본 점
vec3 toFlap(vec3 q) {
  vec3 s = q - vec3(0.42, -0.3, 0.68);
  s.xy = spin(uSwing.x + 0.1) * s.xy;
  s.yz = spin(uSwing.y - 0.12) * s.yz;
  return s;
}

// x는 거리, y는 재질의 번호다.
// 1 고양이, 2 목도리, 7 돋보기 테, 8 돋보기 손잡이
vec2 scene(vec3 world) {
  vec3 p = unsquash(world);
  vec3 q = toBody(p);
  vec3 h = toHead(q);

  // 앉은 몸: 아래가 묵직하다.
  float body = ellipsoid(q - vec3(0.0, -0.4, 0.0), vec3(0.8, 0.72, 0.64));
  body = smin(body, ellipsoid(q - vec3(0.0, -0.68, -0.02), vec3(0.84, 0.36, 0.66)), 0.2);
  vec3 m = vec3(abs(p.x), p.yz);
  body = smin(body, ellipsoid(m - vec3(0.36, -0.93, 0.42), vec3(0.2, 0.11, 0.24)), 0.08);

  // 꼬리: 멀리 있을 때는 감싼 공까지의 거리만 쓴다.
  float bound = length(q - vec3(-0.75, -0.4, 0.0)) - 1.15;
  if (bound < body) {
    float tail = 100.0;
    for (int i = 0; i < 8; i++) {
      float w = 0.15 - 0.002 * float(i);
      tail = min(tail, cone(q, uTail[i], uTail[i + 1], w, w - 0.002));
    }
    body = smin(body, tail, 0.07);
  }

  // 머리: 둥글넓적한 모양
  float head = ellipsoid(h - vec3(0.0, 0.27, 0.04), vec3(0.9, 0.56, 0.74));
  head = smin(head, ellipsoid(h - vec3(0.0, 0.42, 0.0), vec3(0.8, 0.62, 0.7)), 0.22);
  vec3 g = vec3(abs(h.x), h.yz);
  // 눈알이 살짝 볼록하다.
  head = smin(head, ellipsoid(g - vec3(0.355, 0.44, 0.5), vec3(0.3, 0.33, 0.25)), 0.07);
  if (0.35 - h.y < head) {
    head = smin(head, ear(toEar(h, -1.0, uEarL)), 0.09);
    head = smin(head, ear(toEar(h, 1.0, uEarR)), 0.09);
  }
  body = smin(body, head, 0.05);

  body = smin(body, cone(q, vec3(-0.36, -0.5, 0.36), uHandL, 0.2, 0.175), 0.16);
  body = smin(body, cone(q, vec3(0.36, -0.5, 0.36), uHandR, 0.2, 0.175), 0.16);
  body = smin(body, ellipsoid(q - uHandL - vec3(0.0, 0.0, 0.05), vec3(0.205, 0.17, 0.225)), 0.1);
  body = smin(body, ellipsoid(q - uHandR - vec3(0.0, 0.0, 0.05), vec3(0.205, 0.17, 0.225)), 0.1);

  // 손가락으로 누른 자리가 움푹 들어가고 둘레가 부푼다.
  vec2 away = world.xy - uPoke.xy;
  float r2 = dot(away, away);
  body += uPoke.z * (1.25 * exp(-11.0 * r2) - 0.4 * exp(-3.0 * r2)) * smoothstep(-0.1, 0.4, world.z);
  vec2 d = vec2(body, 1.0);

  // 목도리: 앞이 살짝 처진 도톰한 띠
  if (abs(q.y + 0.3) - 0.8 < d.x) {
    float a = atan(q.x, q.z);
    vec3 s = q - vec3(0.0, -0.22 - 0.1 * cos(a), 0.02);
    s.y += 0.012 * sin(a * 3.0 + 1.0);
    float ring = length(s.xz * vec2(0.93, 1.0)) - 0.635;
    float wrap = slab(vec3(ring, s.y, 0.0), vec3(0.012, 0.035, 0.0), 0.095) + 0.008 * sin(s.y * 34.0 + a * 2.0);
    vec3 f = toFlap(q);
    float flap = slab(f - vec3(0.0, -0.15, 0.02), vec3(0.045, 0.14, 0.004), 0.085);
    d = near(d, vec2(smin(wrap, flap, 0.03) * 0.9, 2.0));
  }

  if (uGlass > 0.02) {
    vec3 at = q - uHandR - GLASS;
    float ring = length(vec2(length(at.xy) - 0.37 * uGlass, at.z)) - 0.05 * uGlass;
    float grip = cone(q, uHandR + vec3(0.09, -0.16, 0.1), uHandR + vec3(-0.09, 0.14, 0.08), 0.06 * uGlass, 0.05 * uGlass);
    d = near(d, vec2(ring, 7.0));
    d = near(d, vec2(grip, 8.0));
  }

  d.x *= 0.84 * min(uTall, 1.0 / sqrt(uTall));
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

// 얼굴은 머리의 앞면에 그린다. x는 스스로 밝은 정도, y는 눈의 반짝임이다.
vec2 face(vec3 q, inout vec3 color) {
  vec3 h = toHead(q);
  if (h.z < 0.15) return vec2(0.0);
  float soft = uPixel * 1.3;
  vec2 p = h.xy;
  vec2 lens = q.xy - (uHandR + GLASS).xy;
  float inLens = fill(length(lens) - 0.34 * uGlass, soft) * step(0.02, uGlass);
  if (inLens > 0.5) {
    p -= lens * 0.26;
    color = mix(color, vec3(0.2, 0.26, 0.34), 0.35);
  }
  float glow = 0.0;
  float glint = 0.0;

  vec3 white = vec3(0.93, 0.93, 0.92);
  vec3 ink = vec3(0.006, 0.006, 0.009);
  float open = clamp(uOpen, 0.0, 1.12);
  float show = smoothstep(0.1, 0.24, open);
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0;
    vec2 e = p - vec2(side * 0.36, 0.45);
    vec2 r = vec2(0.288, max(0.316 * open, 0.02));
    float edge = (length(e / r) - 1.0) * min(r.x, r.y);
    // 시무룩하면 눈꼬리 쪽 눈꺼풀이 내려온다.
    edge = max(edge, (e.y - 0.34 + uWorry * (0.2 + 0.62 * side * e.x)) * 0.8);
    float inside = fill(edge, soft) * show;
    color = mix(color, white, inside);
    glow = max(glow, inside);

    vec2 iris = e - uLook * vec2(0.1, 0.11) + vec2(side * 0.05, 0.0);
    float size = 0.122 * uPupil;
    float pupil = fill(length(iris) - size, soft) * inside;
    color = mix(color, ink, pupil);
    float spark = fill(length(iris - vec2(-0.36, 0.42) * size) - 0.29 * size, soft);
    spark += 0.6 * fill(length(iris - vec2(0.36, -0.4) * size) - 0.13 * size, soft);
    glint = max(glint, clamp(spark, 0.0, 1.0) * inside);

    // 감은 눈: 웃으면 위로, 자면 아래로 휜다. 검은 얼굴이라 흰 선이다.
    float bow = e.y + 0.02 - uArc * (0.085 - 2.9 * e.x * e.x);
    float lid = length(vec2(bow * 0.72, max(abs(e.x) - 0.185, 0.0))) - 0.031;
    float line = fill(lid, soft) * (1.0 - show);
    color = mix(color, white, line);
    glow = max(glow, line);
  }

  // 입: 원래 그림에는 없어서 신나거나 시무룩할 때만 보인다.
  float voice = clamp(max(uMouth * 2.5, uWorry), 0.0, 1.0);
  vec2 m = p - vec2(0.0, 0.1);
  float up = m.y + 0.02 - uSmile * (6.5 * pow(abs(m.x) - 0.062, 2.0) - 0.0);
  float curve = max(abs(up) * 0.85 - 0.011, abs(m.x) - 0.125);
  color = mix(color, vec3(0.24, 0.14, 0.17), fill(curve, soft) * voice);
  if (uMouth > 0.03) {
    vec2 r = vec2(0.07 + 0.05 * uMouth, 0.1 * uMouth);
    vec2 o = m + vec2(0.0, 0.015 + 0.8 * r.y);
    float hole = max((length(o / r) - 1.0) * min(r.x, r.y), up * step(0.5, uSmile));
    float tongue = length(o + vec2(0.0, r.y * 0.95)) - r.x * 0.8;
    vec3 inner = mix(vec3(0.2, 0.012, 0.025), vec3(0.85, 0.2, 0.22), fill(tongue, soft * 2.0));
    color = mix(color, inner, fill(hole, soft));
  }
  return vec2(glow, glint);
}

// 발바닥 젤리: 앞발을 들면 보인다.
float pads(vec3 q, vec3 hand) {
  vec3 at = q - hand;
  if (at.z < 0.05) return 0.0;
  float soft = uPixel * 1.6;
  vec2 p = at.xy;
  float d = length((p + vec2(0.0, 0.045)) * vec2(1.0, 1.25)) - 0.072;
  d = min(d, length(p - vec2(0.0, 0.092)) - 0.032);
  d = min(d, length(vec2(abs(p.x) - 0.083, p.y - 0.05)) - 0.031);
  return fill(d, soft) * smoothstep(-0.72, -0.5, hand.y);
}

vec3 albedo(vec3 world, float id, out float gloss, out float glow, out float glint) {
  vec3 q = toBody(unsquash(world));
  glow = 0.0;
  glint = 0.0;
  gloss = 0.5;
  if (id < 1.5) {
    vec3 c = vec3(0.0105, 0.0105, 0.0145);
    vec3 h = toHead(q);
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? -1.0 : 1.0;
      vec3 e = toEar(h, side, i == 0 ? uEarL : uEarR);
      float inner = ellipsoid(e - vec3(0.1, 0.27, 0.24), vec3(0.165, 0.29, 0.17));
      c = mix(c, vec3(0.055, 0.03, 0.042), (1.0 - smoothstep(-0.035, 0.012, inner)) * step(0.0, e.z));
    }
    float pad = max(pads(q, uHandL), pads(q, uHandR));
    c = mix(c, vec3(0.82, 0.26, 0.3), pad);
    // 얼굴 앞으로 든 앞발에는 얼굴을 그리지 않는다.
    vec3 palm = vec3(0.0, 0.0, 0.05);
    vec2 f = min(length(q - uHandR - palm), length(q - uHandL - palm)) < 0.29 ? vec2(0.0) : face(q, c);
    glow = f.x;
    glint = f.y;
    return c;
  }
  if (id < 2.5) {
    gloss = 0.22;
    vec3 f = toFlap(q);
    vec3 red = vec3(0.7, 0.05, 0.04);
    float flap = step(abs(f.x), 0.15) * step(f.y, 0.07) * step(-0.06, f.z);
    return red * (1.0 - 0.22 * flap);
  }
  if (id < 7.5) { gloss = 0.9; return vec3(0.95, 0.6, 0.14); }
  return vec3(0.22, 0.07, 0.025);
}

vec3 shade(vec3 p, vec3 ray, float id) {
  vec3 n = normalAt(p);
  float gloss;
  float glow;
  float glint;
  vec3 base = albedo(p, id, gloss, glow, glint);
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

  float wrap = smoothstep(-0.45, 1.0, lit) * mix(0.55, 1.0, shadow);
  float graze = clamp(1.0 + dot(n, ray), 0.0, 1.0);
  vec3 sky = mix(vec3(0.5, 0.36, 0.36), vec3(0.62, 0.72, 0.95), 0.5 + 0.5 * n.y);
  vec3 color = base * (vec3(1.28, 1.2, 1.08) * wrap + sky * 0.42 * ao);
  color += base * base * 0.22 * (1.0 - wrap);
  color *= mix(0.62, 1.0, ao);

  float spec = pow(max(dot(n, half1), 0.0), mix(14.0, 90.0, gloss));
  vec3 bounce = reflect(ray, n);
  float skin = (id < 1.5 ? 1.0 : 0.0) * (1.0 - glow);
  float still = 1.0 - glow * 0.75;
  color += vec3(1.0, 0.96, 0.9) * spec * gloss * 0.75 * shadow * still;

  if (skin > 0.0) {
    // 검은색은 받은 빛만으로는 덩어리로 보인다. 넓은 하늘빛과 가장자리 빛으로 둥근 모양을 살린다.
    float dome = smoothstep(-0.1, 1.0, bounce.y) * (0.35 + 0.65 * graze);
    color += vec3(0.16, 0.2, 0.32) * dome * 0.2 * ao * skin;
    float window = smoothstep(0.72, 0.9, dot(bounce, normalize(vec3(-0.45, 0.8, 0.5))));
    color += vec3(0.85, 0.92, 1.0) * window * 0.13 * mix(0.4, 1.0, shadow) * skin;
    // 젤리: 얇은 곳은 안에서 자줏빛이 비친다.
    float thin = clamp(1.0 + scene(p - n * 0.2).x / 0.17, 0.0, 1.0);
    color += vec3(0.085, 0.022, 0.075) * thin * (0.15 + 0.85 * graze) * skin;
    float rimR = pow(graze, 3.0) * smoothstep(-0.3, 0.8, n.x);
    float rimL = pow(graze, 3.0) * smoothstep(-0.2, 0.9, 0.6 * n.y - 0.7 * n.x);
    color += (vec3(0.95, 0.42, 0.46) * rimR * 0.5 + vec3(0.5, 0.68, 1.0) * rimL * 0.75) * mix(0.35, 1.0, ao) * skin;
  } else {
    color += mix(vec3(1.0, 0.6, 0.45), vec3(0.7, 0.82, 1.0), 0.45) * pow(graze, 2.6) * 0.22 * ao * (1.0 - glow);
  }
  return mix(color, vec3(1.15), glint);
}

void main() {
  vec2 at = v * HALF_VIEW;
  vec3 eye = vec3(0.0, CENTER + 0.35, 9.0);
  vec3 ray = normalize(vec3(at.x, at.y + CENTER, 0.0) - eye);

  // 캐릭터가 없는 곳은 바로 넘긴다.
  vec3 mid = vec3(0.0, 0.1 + uLift, 0.0) - eye;
  float along = dot(mid, ray);
  float off = length(mid - ray * along);
  if (off > 2.0) { gl_FragColor = vec4(0.0); return; }

  float half2 = sqrt(2.0 * 2.0 - off * off);
  float t = along - half2;
  float far = along + half2;
  float best = 1000.0;
  float bestT = t;
  vec2 hit = vec2(1.0, 0.0);
  float id = 0.0;
  for (int i = 0; i < 72; i++) {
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
