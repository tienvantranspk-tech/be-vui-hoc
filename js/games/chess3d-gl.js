/* Đảo Cờ Vua 3D – phần 2: bộ dựng hình bằng WebGL2 (tự viết, không dùng thư viện ngoài nên app vẫn nhẹ và chạy không cần mạng).
   Một khung vẽ (canvas) duy nhất dùng chung cho mọi câu hỏi, vì tạo khung vẽ 3D mới cho từng câu thì chậm và tốn bộ nhớ.
   render(scene, cam) vẽ một khung hình theo thứ tự:
     1. bản đồ bóng đổ (chỉ vẽ lại khi có quân cờ chuyển động)
     2. biển và hòn đảo                3. hình quân cờ phản chiếu trên mặt gỗ bóng
     4. bàn cờ và màu từng ô           5. bóng dưới chân, chấm đi được
     6. cây cối, quân cờ, sao          7. chấm bị quân khác che (vẽ mờ xuyên qua để bé vẫn thấy)      8. tia lửa, pháo giấy, bọt nước
   Đảo Lập Trình 3D dùng chung bộ này với nền trời mây (scene.sky), xem js/games/code3d.js. Mỗi đảo một nhóm hình khối (E.group), chỉ dựng khi cần.
   Máy yếu: tự giảm chất lượng theo E.level (0 đẹp nhất → 3 nhẹ nhất). Không có WebGL2 thì app dùng bàn cờ 2D như cũ. */
(function (App) {
  'use strict';
  const M3 = App.Chess3DMesh;
  const BOARD = 4.66;          // nửa cạnh bàn cờ kể cả khung
  const GROUND = -0.62;        // độ cao mặt cỏ
  const SEA = -0.86;

  // ===== Ma trận 4 × 4 (xếp theo cột) =====
  const mat = {
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), d = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + f) * d, -1, 0, 0, 2 * n * f * d, 0]); },
    ortho(w, h, n, f) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); },
    // right, up, fwd: ba hướng của máy quay · eye: vị trí
    view(r, u, f, e) {
      const d = (v) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
      return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]);
    },
    inv(m) {
      const o = new Float32Array(16), s = [];
      for (let i = 0; i < 6; i++) { const [a, b] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]][i]; s.push(m[a] * m[4 + b] - m[b] * m[4 + a], m[8 + a] * m[12 + b] - m[8 + b] * m[12 + a]); }
      const [s0, c0, s1, c1, s2, c2, s3, c3, s4, c4, s5, c5] = s;
      const k = 1 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
      o[0] = (m[5] * c5 - m[6] * c4 + m[7] * c3) * k; o[1] = (-m[1] * c5 + m[2] * c4 - m[3] * c3) * k; o[2] = (m[13] * s5 - m[14] * s4 + m[15] * s3) * k; o[3] = (-m[9] * s5 + m[10] * s4 - m[11] * s3) * k;
      o[4] = (-m[4] * c5 + m[6] * c2 - m[7] * c1) * k; o[5] = (m[0] * c5 - m[2] * c2 + m[3] * c1) * k; o[6] = (-m[12] * s5 + m[14] * s2 - m[15] * s1) * k; o[7] = (m[8] * s5 - m[10] * s2 + m[11] * s1) * k;
      o[8] = (m[4] * c4 - m[5] * c2 + m[7] * c0) * k; o[9] = (-m[0] * c4 + m[1] * c2 - m[3] * c0) * k; o[10] = (m[12] * s4 - m[13] * s2 + m[15] * s0) * k; o[11] = (-m[8] * s4 + m[9] * s2 - m[11] * s0) * k;
      o[12] = (-m[4] * c3 + m[5] * c1 - m[6] * c0) * k; o[13] = (m[0] * c3 - m[1] * c1 + m[2] * c0) * k; o[14] = (-m[12] * s3 + m[13] * s1 - m[14] * s0) * k; o[15] = (m[8] * s3 - m[9] * s1 + m[10] * s0) * k;
      return o;
    },
    // Vị trí quân cờ: nghiêng quanh điểm cao pv, xoay yaw, ngửa pt (theo hướng mặt), co giãn s
    model({ x = 0, y = 0, z = 0, yaw = 0, rx = 0, rz = 0, pt = 0, pv = 0, sx = 1, sy = 1, sz = 1 }) {
      const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pt), d = Math.sin(pt);
      // Ry(yaw) · Rz(pt)
      let m = [a * c, d, -b * c, -a * d, c, b * d, b, 0, a];
      if (rx || rz) {
        const e = Math.cos(rx), f = Math.sin(rx), g = Math.cos(rz), h = Math.sin(rz);
        const R = [g, h, 0, -h * e, g * e, f, h * f, -g * f, e]; // Rz(rz) · Rx(rx)
        const q = m;
        m = new Array(9);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] = R[j] * q[i * 3] + R[3 + j] * q[i * 3 + 1] + R[6 + j] * q[i * 3 + 2];
      }
      return new Float32Array([m[0] * sx, m[1] * sx, m[2] * sx, 0, m[3] * sy, m[4] * sy, m[5] * sy, 0, m[6] * sz, m[7] * sz, m[8] * sz, 0,
        x - m[3] * pv, y + pv - m[4] * pv, z - m[5] * pv, 1]);
    },
  };

  // ===== Chương trình tô màu (GLSL) =====
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;
  // Ánh nắng, bầu trời phản chiếu, bóng đổ: dùng chung cho mọi vật
  const LIGHT = `
uniform vec3 uEye; uniform float uTime;
uniform highp sampler2DShadow uShadow; uniform mat4 uSM; uniform float uTexel;
const vec3 L = vec3(-.4436, .7985, .4071);
const vec3 SUN = vec3(1.0, .92, .78) * 2.35;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
// Bầu trời nhìn theo hướng d; r: độ nhám (0 = gương). Có "cửa sổ" sáng để quân cờ có vệt bóng loáng
vec3 env(vec3 d, float r) {
  vec3 c = mix(vec3(.30, .19, .10), vec3(.62, .80, 1.0), smoothstep(-.18 - r * .7, .25 + r * .6, d.y));
  c = mix(c, vec3(.95, .97, 1.), smoothstep(.2, 1., d.y) * .55);
  float w = .02 + r * .5;
  vec3 k = vec3(dot(d, vec3(-.62, .55, .56)), dot(d, vec3(.78, .46, .42)), dot(d, vec3(.1, .6, -.79)));
  c += vec3(1., .95, .86) * 2.6 * (1. - r * .75) * smoothstep(.90 - w, .95 + w * .3, k.x);
  c += vec3(.72, .86, 1.) * 1.1 * (1. - r * .75) * smoothstep(.93 - w, .97 + w * .3, k.y);
  c += vec3(1., .9, .8) * .9 * (1. - r * .75) * smoothstep(.90 - w, .95 + w * .3, k.z);
  return c;
}
vec3 envDiff(vec3 n) {
  return mix(vec3(.30, .21, .14), vec3(.60, .74, .95), n.y * .5 + .5) + vec3(.16, .13, .10) * max(0., dot(n, vec3(-.3, .3, .9)));
}
float shadow(vec3 p, vec3 n) {
  vec4 q = uSM * vec4(p + n * .035, 1.);
  vec3 c = q.xyz * .5 + .5;
  if (c.x < .01 || c.y < .01 || c.x > .99 || c.y > .99) return 1.;
  c.z -= .0012;
  float s = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uShadow, vec3(c.xy + vec2(x, y) * uTexel * 1.35, c.z));
  return s / 9.;
}
// Làm dịu vùng quá sáng rồi đổi sang màu màn hình
vec3 tone(vec3 c) { c *= .74; c = (c * (2.2 * c + .06)) / (c * (2.05 * c + .62) + .10); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;

  const VS_MESH = HEAD + `
layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec4 aM;
uniform mat4 uVP, uM; uniform vec3 uIS;
out vec3 vP, vN, vO; out vec4 vM;
void main() { vec4 w = uM * vec4(aP, 1.); vP = w.xyz; vO = aP; vN = mat3(uM) * (aN * uIS); vM = aM; gl_Position = uVP * w; }`;

  const FS_PIECE = HEAD + LIGHT + `
in vec3 vP, vN, vO; in vec4 vM; out vec4 o;
uniform vec3 uC0, uC1, uC2, uC3; uniform vec4 uGlow; uniform vec3 uMat; uniform float uClip; // uMat: độ nhám · phần vàng có phải kim loại không · vân gỗ · uClip: phần thấp hơn mức này chìm dưới nước
void main() {
  if (vP.y < uClip) discard;
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  float g = vM.x, e = vM.y, ao = vM.w * vM.w;
  vec3 base = mix(uC0, uC3, vM.z);
  if (uMat.z < -1.5) { // mặt nước hồ: gợn sóng và ánh lấp lánh
    vec2 w = vP.xz * 2.6 + .25 * vec2(sin(vP.z * 5. + uTime), cos(vP.x * 4. - uTime * .8));
    N = normalize(N + vec3(noise(w * 1.7 + uTime * .5) - .5, 0., noise(w * 1.7 + 7. - uTime * .45) - .5) * .5);
    base += vec3(.30, .45, .42) * pow(1. - abs(sin(w.x * 1.6 + sin(w.y * 1.3 + uTime * .7)) * sin(w.y * 1.5 + sin(w.x * 1.1 - uTime * .6))), 5.) * .55;
  } else if (uMat.z < 0.) { // cỏ, đá: loang lổ nhẹ
    base *= 1. + uMat.z * ((noise(vP.xz * 2.1 + vP.y) * .6 + noise(vP.xz * 11. + vP.y * 5.) * .4) - .5) * 2.;
  }
  if (uMat.z > 0.) { // vân gỗ rất nhẹ chạy dọc thân
    float w = noise(vec2(atan(vO.z, vO.x) * 3. + vO.x * 7., vO.y * 2.2 + vO.z * 3.) * 2.2);
    base *= 1. - uMat.z * (w - .35);
  }
  base = mix(mix(base, uC1, g), uC2, e);
  float metal = g * uMat.y, rough = mix(mix(uMat.x, .24, metal), .06, e);
  float nv = max(dot(N, V), .001), nl = dot(N, L);
  float sh = shadow(vP, N);
  vec3 F0 = mix(vec3(.05), base, metal);
  vec3 F = F0 + (max(vec3(1. - rough), F0) - F0) * pow(1. - nv, 5.);
  vec3 H = normalize(V + L);
  float nh = max(dot(N, H), 0.), a2 = rough * rough * rough * rough + .0004, dd = nh * nh * (a2 - 1.) + 1.;
  float D = min(a2 / (3.1416 * dd * dd), 14.);
  float wrap = max(0., (nl + .22) / 1.22);
  vec3 col = base * (1. - metal) * (envDiff(N) * ao * .74 + SUN * wrap * mix(sh, 1., .05) * .56);
  col += env(reflect(-V, N), rough) * F * mix(ao, 1., .3) * (metal > .5 ? 1.05 : 1.);
  col += SUN * F * D * max(nl, 0.) * sh * .25;
  col += uGlow.rgb * uGlow.a * (pow(1. - nv, 2.2) * 1.5 + .10);
  o = vec4(tone(col), 1.);
}`;

  const FS_DEPTH = HEAD + 'void main() {}';
  const VS_DEPTH = HEAD + 'layout(location = 0) in vec3 aP; uniform mat4 uVP, uM; void main() { gl_Position = uVP * uM * vec4(aP, 1.); }';

  const VS_FULL = HEAD + 'out vec2 vU; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vU = p; gl_Position = vec4(p, 0., 1.); }';

  // Vẽ sẵn mặt gỗ một lần vào ảnh (ô sáng, ô tối, khung, chỉ vàng, chữ a–h và 1–8)
  const FS_BAKE = HEAD + LIGHT + `
in vec2 vU; out vec4 o; uniform sampler2D uText;
vec3 wood(vec2 p, vec3 a, vec3 b, float seed) { // thớ gỗ chạy theo trục y
  p += vec2(seed * 13.7, seed * 7.3);
  float warp = fbm(p * vec2(1.1, .32)) * 2.2;
  float ring = .5 + .5 * sin((p.x * 5. + warp * 5.5) * 2.4);
  float fine = fbm(p * vec2(38., 1.7)), pore = smoothstep(.62, .80, noise(p * vec2(70., 3.2)));
  return mix(a, b, clamp(ring * .42 + fine * .62 - .1, 0., 1.)) * (1. - pore * .13);
}
void main() {
  vec2 p = vU * ${BOARD.toFixed(2)}, a = abs(p);
  float m = max(a.x, a.y);
  vec3 c;
  if (m < 4.) {
    vec2 s = floor(p + 4.), f = fract(p + 4.) - .5;
    float id = hash(s + 3.7), dark = mod(s.x + s.y, 2.);
    vec2 g = id > .5 ? f : f * vec2(-1, 1);
    c = dark > .5 ? wood(g, vec3(.36, .150, .052), vec3(.205, .075, .024), id * 9.) : wood(g, vec3(.84, .56, .255), vec3(.66, .385, .145), id * 9.);
    c *= .93 + .14 * hash(s + 9.1);
    float e = max(abs(f.x), abs(f.y));
    c *= 1. - .42 * smoothstep(.476, .497, e); // khe nhỏ giữa các ô
  } else {
    vec2 q = a.y > a.x ? p.yx : p;
    c = wood(q * vec2(1., .55), vec3(.200, .072, .026), vec3(.098, .032, .012), a.y > a.x ? 2.3 : 5.1);
    c *= 1. - .35 * (1. - smoothstep(.0, .035, abs(a.x - a.y)));  // đường ghép góc
    float g1 = 1. - smoothstep(.018, .03, abs(m - 4.075));
    c = mix(c, vec3(.92, .60, .20), g1 * .9);
    c *= 1. - .6 * (1. - smoothstep(0., .035, m - 4.));
    float t = texture(uText, vU * .5 + .5).a;
    c = mix(c, vec3(.98, .72, .34), t);
  }
  o = vec4(sqrt(c), 1.); // cất dạng căn bậc hai cho đỡ mất màu ở vùng tối
}`;

  // Bàn cờ: gỗ bóng + màu trạng thái từng ô (uState: 8 × 24, gồm màu nền ô, màu viền, kiểu vẽ)
  const FS_BOARD = HEAD + LIGHT + `
in vec3 vP, vN, vO; in vec4 vM; out vec4 o;
uniform sampler2D uWood; uniform sampler2D uState; uniform float uRefl; uniform int uMode;
void main() {
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  float nv = max(dot(N, V), .001);
  if (uMode == 1) { o = vec4(tone(env(reflect(-V, vec3(0, 1, 0)), .05) * .8), 1.); return; }
  vec2 u = vP.xz / ${BOARD.toFixed(2)} * .5 + .5;
  vec3 w = texture(uWood, u).rgb; w *= w;
  if (N.y < .9) { // cạnh bàn
    float a = abs(vP.x) > abs(vP.z) ? vP.z : vP.x;
    w = mix(mix(vec3(.20, .072, .026), vec3(.098, .032, .012), fbm(vec2(vP.y * 30., a * 1.3))), w, smoothstep(.5, .9, N.y));
  }
  vec3 glow = vec3(0.);
  vec2 q = vP.xz + 4.;
  float dim = 0.;
  if (N.y > .9 && q.x > 0. && q.y > 0. && q.x < 8. && q.y < 8.) {
    ivec2 s = ivec2(q); vec2 f = fract(q) - .5;
    vec4 fill = texelFetch(uState, s, 0), brd = texelFetch(uState, s + ivec2(0, 8), 0), prm = texelFetch(uState, s + ivec2(0, 16), 0);
    float px = fwidth(q.x) + fwidth(q.y);
    float d = length(max(abs(f) - .37, 0.)) - .105;                       // ô vuông bo góc
    float in1 = 1. - smoothstep(-px * .6, px * .6, d);
    float r = length(f);
    float pulse = 1. + prm.z * .45 * sin(uTime * 6.5);
    float shape = mix(in1, (1. - smoothstep(.10, .56, r)) * 1.25, prm.x); // prm.x: loang từ giữa ra
    fill.rgb *= fill.rgb; brd.rgb *= brd.rgb;
    float fa = clamp(fill.a * shape * pulse, 0., 1.);
    w = mix(w, fill.rgb * (.82 + .36 * dot(w, vec3(.5))), fa);
    glow += fill.rgb * fa * (.05 + prm.z * .35 * max(0., sin(uTime * 6.5)));
    float ring = smoothstep(-.085 - px * .5, -.085 + px * .5, d) * in1;
    float along = abs(f.x) > abs(f.y) ? f.y * sign(f.x) : -f.x * sign(f.y);
    ring *= mix(1., smoothstep(.42, .5, abs(fract(along * 4.2 - uTime * .55) - .5) * 2.), prm.y); // nét đứt chạy quanh ô
    w = mix(w, brd.rgb, ring * brd.a);
    glow += brd.rgb * ring * brd.a * .18;
    dim = prm.w;
  }
  w = mix(w, vec3(dot(w, vec3(.3, .6, .1))) * .42, dim * .75);
  float sh = shadow(vP, N), edge = vM.w;
  vec3 col = w * (envDiff(N) * .92 * edge + SUN * max(dot(N, L), 0.) * sh * .56) + glow;
  float F = .035 + .5 * pow(1. - nv, 4.);
  vec3 H = normalize(V + L);
  float sp = pow(max(dot(N, H), 0.), 90.) * 1.1 * sh;
  if (N.y > .98 && uRefl > 0.) { // nhìn thấy hình phản chiếu bên dưới qua lớp sơn bóng
    o = vec4(tone(col + SUN * sp * .12), 1.);
    float k = clamp(F * 1.9 + .025, 0., .5) * uRefl;
    o *= 1. - k; o.a = 1. - k;
  } else o = vec4(tone(col + env(reflect(-V, N), .22) * F * edge + SUN * sp * .12), 1.);
}`;

  // Biển, cát, cỏ: tính thẳng theo tia nhìn, không cần khối
  const FS_SEA = HEAD + LIGHT + `
in vec2 vU; out vec4 o; uniform mat4 uInv; uniform float uAnim;
float far(vec2 p) { p = abs(p); return pow(pow(p.x, 2.7) + pow(p.y, 2.7), 1. / 2.7); }
float coast(float a) { return 6.95 + .34 * sin(a * 3. + 1.2) + .22 * sin(a * 5. + .4) + .12 * sin(a * 9. + 2.); }
void main() {
  vec4 f = uInv * vec4(vU, 1., 1.);
  vec3 d = normalize(f.xyz / f.w - uEye);
  vec3 sky = mix(vec3(.80, .93, 1.), vec3(.36, .68, .98), smoothstep(0., .5, d.y));
  if (d.y > -.015) { o = vec4(tone(sky), 1.); return; }
  float T = uTime;
  vec2 p = uEye.xz + d.xz * ((${GROUND.toFixed(2)} - uEye.y) / d.y);
  float R = coast(atan(p.y, p.x)), e = far(p) - R;
  vec3 col; vec3 N = vec3(0, 1, 0);
  float cloud = .86 + .14 * smoothstep(.35, .62, fbm(p * .13 + vec2(T * .022, T * .012))); // bóng mây trôi
  if (e < .85) {
    float n = fbm(p * 1.5), n2 = noise(p * 16.), n3 = fbm(p * 5.);
    vec3 grass = mix(vec3(.115, .36, .050), vec3(.30, .56, .095), n * 1.25);
    grass *= .84 + .32 * n2 * n3 * 2.;
    vec3 sand = mix(vec3(.86, .66, .37), vec3(.95, .79, .50), n3) * (.92 + .12 * n2);
    float g = smoothstep(.10, -.14, e + (n3 - .5) * .5);
    col = mix(sand, grass, g);
    float wet = smoothstep(.45 + .16 * sin(T * 1.1 + atan(p.y, p.x) * 4.), .85, e);
    col = mix(col, vec3(.52, .40, .24), wet * .7);
    // Bóng của bàn cờ đổ trên cỏ
    vec2 b = abs(p - vec2(.30, -.28)) - ${BOARD.toFixed(2)};
    float bs = length(max(b, 0.)) + min(max(b.x, b.y), 0.);
    float sh = smoothstep(-.35, .42, bs);
    vec2 c = abs(p) - ${BOARD.toFixed(2)};
    float ct = smoothstep(-.1, .9, length(max(c, 0.)) + min(max(c.x, c.y), 0.));
    col *= envDiff(N) * .78 * mix(.45, 1., ct) + SUN * L.y * .50 * sh * cloud;
  } else {
    vec2 w = p + .06 * vec2(sin(p.y * 2.2 + T * .9), cos(p.x * 1.9 + T * .8));
    float wv = noise(w * 1.6 + T * .25) + noise(w * 3.1 - T * .3) * .5;
    vec3 sh = vec3(.16, .80, .78), dp = vec3(.012, .22, .52);
    col = mix(sh, vec3(.04, .50, .74), smoothstep(.85, 2.6, e));
    col = mix(col, dp, smoothstep(2.2, 7.5, e));
    float caus = pow(1. - abs(sin(w.x * 3.1 + sin(w.y * 2.3 + T * .7)) * sin(w.y * 2.9 + sin(w.x * 2.1 - T * .6))), 5.); // ánh nước lấp lánh
    col += vec3(.30, .42, .36) * caus * exp(-(e - .85) * .42) * .6;
    col *= (.62 + .20 * wv) * 1.25 * cloud;
    float a = atan(p.y, p.x);
    float foam = 0.;
    for (int i = 0; i < 3; i++) { // sóng vỗ bờ
      float k = fract(T * .13 + float(i) / 3.), at = .85 + (1. - k) * 1.35 + .10 * sin(a * 11. + float(i) * 2. + T * .4);
      foam += smoothstep(.10, .0, abs(e - at)) * smoothstep(0., .25, k) * smoothstep(1., .8, k) * (.55 + .6 * noise(p * 5. + T * .2));
    }
    foam += smoothstep(1.0, .84, e) * .8;
    col = mix(col, vec3(1.02), clamp(foam, 0., 1.) * .85);
    vec3 n = normalize(vec3(.10 * (noise(w * 2.4 + T * .35) - .5), 1., .10 * (noise(w * 2.4 + 9. - T * .35) - .5)));
    col += SUN * pow(max(dot(n, normalize(L - d)), 0.), 320.) * 1.6;
    col = mix(col, sky, smoothstep(16., 60., length(p)) * .85);
  }
  o = vec4(tone(col), 1.);
}`;

  // Trời mây nhìn từ trên cao (Đảo Lập Trình): hai lớp mây trôi phía dưới hòn đảo bay
  const FS_SKY = HEAD + LIGHT + `
in vec2 vU; out vec4 o; uniform mat4 uInv;
vec4 clouds(vec3 d, float y, float k, float sp) {
  vec2 p = (uEye.xz + d.xz * ((y - uEye.y) / d.y)) * k + vec2(uTime * sp, uTime * sp * .35);
  float n = fbm(p), l = fbm(p + vec2(-.22, .20));
  return vec4(mix(vec3(.80, .92, 1.10), vec3(1.5, 1.48, 1.42), clamp(.62 + (n - l) * 3., 0., 1.)), smoothstep(.44, .68, n));
}
void main() {
  vec4 f = uInv * vec4(vU, 1., 1.);
  vec3 d = normalize(f.xyz / f.w - uEye);
  vec3 col = mix(vec3(.62, .88, 1.05), vec3(.10, .46, .98), clamp(-d.y * 1.1, 0., 1.));
  if (d.y < -.03) {
    float far = smoothstep(-.03, -.35, d.y);
    vec4 a = clouds(d, -15., .085, .012), b = clouds(d, -7.5, .13, .03);
    col = mix(col, a.rgb * vec3(.86, .93, 1.), a.a * .75 * far);
    col = mix(col, b.rgb, b.a * .9 * far);
  }
  o = vec4(tone(col * 1.18), 1.);
}`;

  // Hình phẳng nằm trên mặt bàn / mặt nước
  const VS_DECAL = HEAD + `
uniform mat4 uVP; uniform vec4 uAt; out vec2 vU; // uAt: x, y, z, nửa cạnh
void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vU = p; gl_Position = uVP * vec4(uAt.x + p.x * uAt.w, uAt.y, uAt.z + p.y * uAt.w, 1.); }`;
  const FS_DECAL = HEAD + `
in vec2 vU; out vec4 o; uniform vec4 uC; uniform int uKind; uniform float uT;
void main() {
  float r = length(vU), a = 0., w = fwidth(r) * 1.2; vec3 c = uC.rgb;
  if (uKind == 0) a = exp(-r * r * 3.6) * smoothstep(1., .72, r);                                             // bóng dưới chân
  else if (uKind == 1) { a = 1. - smoothstep(.9 - w, .9, r);                                                  // chấm đi được: như viên kẹo
    c = mix(c, vec3(1.), .55 * smoothstep(.55, .0, length(vU - vec2(-.25, -.3)))); c = mix(c, vec3(1.), smoothstep(.74, .79, r)); }
  else if (uKind == 2) a = smoothstep(.70 - w, .70, r) * (1. - smoothstep(.94 - w, .94, r));                  // vòng ăn quân
  else if (uKind == 3) a = smoothstep(uT - .22, uT, r) * (1. - smoothstep(uT, uT + .05, r)) * (1. - uT);      // gợn sóng lan ra
  else if (uKind == 5 || uKind == 6) {                                                                        // ô vuông bo góc: tô nền · chỉ viền (nét đứt chạy quanh)
    float d = length(max(abs(vU) - .74, 0.)) - .20, q = fwidth(d) * 1.2; a = 1. - smoothstep(-q, q, d);
    if (uKind == 6) { float l = abs(vU.x) > abs(vU.y) ? vU.y * sign(vU.x) : -vU.x * sign(vU.y); a *= smoothstep(-.16 - q, -.16 + q, d) * (uT > 0. ? smoothstep(.42, .5, abs(fract(l * 2.1 - uT) - .5) * 2.) : 1.); } }
  else a = pow(max(0., 1. - r), 1.6);                                                                         // quầng sáng
  a *= uC.a;
  o = uKind == 4 ? vec4(c * a, 0.) : vec4(c * a, a);
}`;

  // Hạt nhỏ: tia sáng, pháo giấy, sao, bọt nước, trái tim, bụi
  const VS_DOTS = HEAD + `
layout(location = 0) in vec4 aP; layout(location = 1) in vec4 aC; layout(location = 2) in vec2 aK; // x y z cỡ · màu · loại, góc xoay
uniform mat4 uVP; uniform float uPx; out vec4 vC; flat out int vK; out float vR;
void main() { gl_Position = uVP * vec4(aP.xyz, 1.); gl_PointSize = clamp(aP.w * uPx / gl_Position.w, 1., 200.); vC = aC; vK = int(aK.x + .5); vR = aK.y; }`;
  const FS_DOTS = HEAD + `
in vec4 vC; flat in int vK; in float vR; out vec4 o;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; float c = cos(vR), s = sin(vR); p = mat2(c, s, -s, c) * p;
  float r = length(p), a;
  if (vK == 0) { a = pow(max(0., 1. - r), 2.) ; o = vec4(vC.rgb * a * vC.a * 1.5, a * vC.a * .25); return; }           // tia sáng
  if (vK == 1) { a = step(abs(p.x), .85) * step(abs(p.y) , .55 * abs(cos(vR * 1.7)) + .08); }                           // pháo giấy
  else if (vK == 2) { float t = atan(p.x, -p.y), k = cos(floor(.5 + t / 1.2566) * 1.2566 - t) * r; a = 1. - smoothstep(.36, .44, k * (1. + .35 * 0.)); // sao năm cánh
    float q = abs(fract(t / 1.2566) - .5) * 2.; a = 1. - smoothstep(-.06, .06, r - mix(.92, .40, 1. - q)); }
  else if (vK == 3) { a = 1. - smoothstep(.75, .95, r); a *= .55 + .45 * smoothstep(.2, .9, r); }                        // giọt nước
  else if (vK == 4) { vec2 q = vec2(abs(p.x), -p.y + .18) * 1.12; float d = q.y + q.x > 1. ? length(q - vec2(.25, .75)) - .3536 : min(length(q - vec2(0., 1.)), length(q - .5 * max(q.x + q.y, 0.))) * sign(q.x - q.y);
    a = 1. - smoothstep(-.03, .05, d); }                                                                                // trái tim
  else a = pow(max(0., 1. - r), 1.3) * .8;                                                                              // bụi
  a *= vC.a; o = vec4(vC.rgb * a, a);
}`;

  // ===== Bộ máy =====
  const E = { ok: null, level: 0, canvas: null, has: (g) => loaded.has(g), get ready() { return loaded.has('chess'); } };
  const loaded = new Set(); // nhóm hình khối đã dựng xong
  let gl = null, P = {}, meshes = {}, tex = {}, shadowFbo = null, shadowSize = 0, aniso = null, dotsVao = null, dotsBuf = null, emptyVao = null;
  let width = 1, height = 1, dpr = 1;
  const cpu = {};    // hình khối đã tính (giữ lại để dựng lại khi máy thu hồi bộ nhớ đồ họa)
  const thumbs = {}; // ảnh chụp sẵn từng quân cờ
  const NPART = 420;
  const partData = new Float32Array(NPART * 10);

  const lin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
  // Màu các bộ quân và đồ vật: thân, phần vàng, mắt, màu phụ · [độ nhám, kim loại, vân gỗ]
  const SKIN = {
    w: { c: [[0.86, 0.74, 0.55], [1.0, 0.66, 0.20], [0.02, 0.012, 0.01], [0.82, 0.42, 0.14]], m: [0.30, 1, 0.16] },
    b: { c: [[0.030, 0.021, 0.060], [1.0, 0.62, 0.18], [0.95, 0.88, 0.7], [0.30, 0.06, 0.36]], m: [0.22, 1, 0.25] },
    star: { c: [[1, 0.6, 0.05], [1.0, 0.62, 0.04], [0, 0, 0], [1, 0.6, 0.05]], m: [0.25, 0, 0] },
    pine: { c: [lin('#2f8f4a'), [0, 0, 0], [0, 0, 0], lin('#7a4a24')], m: [0.75, 0, 0] },
    pine2: { c: [lin('#3fa655'), [0, 0, 0], [0, 0, 0], lin('#7a4a24')], m: [0.75, 0, 0] },
    tree: { c: [lin('#58b947'), [0, 0, 0], [0, 0, 0], lin('#8a5a2e')], m: [0.75, 0, 0] },
    bush: { c: [lin('#4aa843'), [0, 0, 0], [0, 0, 0], lin('#8a5a2e')], m: [0.75, 0, 0] },
    rock: { c: [lin('#a7adb8'), [0, 0, 0], [0, 0, 0], lin('#8a5a2e')], m: [0.7, 0, 0] },
    mushroom: { c: [lin('#ee4b46'), [0, 0, 0], [0, 0, 0], lin('#fff2dc')], m: [0.4, 0, 0] },
    flowerA: { c: [lin('#ff8fc4'), [0, 0, 0], lin('#3f9b3c'), lin('#ffd23e')], m: [0.6, 0, 0] },
    flowerB: { c: [lin('#ffffff'), [0, 0, 0], lin('#3f9b3c'), lin('#ffc531')], m: [0.6, 0, 0] },
    boat: { c: [lin('#ffffff'), [0, 0, 0], [0, 0, 0], lin('#d4552b')], m: [0.6, 0, 0] },
    fish: { c: [lin('#ff8a2b'), [0, 0, 0], [0.01, 0.01, 0.01], lin('#ffe08a')], m: [0.2, 0, 0] },
    wingA: { c: [lin('#ff6fae'), [0, 0, 0], [0, 0, 0], lin('#5c2a68')], m: [0.6, 0, 0] },
    wingB: { c: [lin('#5db8ff'), [0, 0, 0], [0, 0, 0], lin('#23407a')], m: [0.6, 0, 0] },
  };

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      p[type] = s;
    }
    gl.linkProgram(p);
    return p;
  }
  function locate(p) { // chờ biên dịch xong rồi lấy địa chỉ các biến
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('GLSL: ' + (gl.getProgramInfoLog(p) || '') + (gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || '') + (gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || ''));
    }
    const u = { p };
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    gl.useProgram(p);
    if (u.uShadow) gl.uniform1i(u.uShadow, 0);
    if (u.uWood) gl.uniform1i(u.uWood, 1);
    if (u.uState) gl.uniform1i(u.uState, 2);
    if (u.uText) gl.uniform1i(u.uText, 3);
    return u;
  }
  function upload(m) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, n: m.indices.length, type: m.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  const mesh = (id) => meshes[id];

  // Danh sách hình khối cần tạo: [tên, hàm tạo], chia nhóm theo đảo
  const GROUPS = { chess: [
    ...M3.PIECES.flatMap((t) => [[t, () => M3.piece(t)], [t + '-', () => M3.piece(t, true)]]),
    ['board', () => M3.board(BOARD, 0.5)], ['star', () => M3.star()],
    ...M3.PROPS.map((n) => [n, () => M3.prop(n)]),
  ] };
  E.group = (name, jobs) => { GROUPS[name] = jobs; };
  E.skins = (list) => Object.assign(SKIN, list);
  // Tạo ngay một hình khối nhỏ khi đang chơi (hòn đảo theo cỡ từng màn)
  E.need = (id, make) => { if (meshes[id] || gl.isContextLost()) return; if (!cpu[id]) cpu[id] = make(); meshes[id] = upload(cpu[id]); };
  E.height = (id) => (cpu[id] ? cpu[id].height : 0);

  function shadowMap(size) {
    if (shadowSize === size) return;
    shadowSize = size;
    if (tex.shadow) { gl.deleteTexture(tex.shadow); gl.deleteFramebuffer(shadowFbo); }
    gl.activeTexture(gl.TEXTURE0);
    tex.shadow = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex.shadow);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.shadow, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    E.shadowDirty = true;
  }

  function bakeWood() {
    // Chữ a–h, 1–8 trên khung
    const S = 1024, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d'), at = (v) => ((v / BOARD) * 0.5 + 0.5) * S;
    g.font = `800 ${S * 0.034}px "Baloo 2", "Andika", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      g.fillText('abcdefgh'[i], at(i - 3.5), at(4.36));
      g.fillText(String(8 - i), at(-4.36), at(i - 3.5) + S * 0.003);
    }
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    const W = E.level >= 2 ? 1024 : 2048;
    tex.wood = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex.wood);
    gl.texStorage2D(gl.TEXTURE_2D, Math.log2(W) + 1, gl.RGBA8, W, W);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.wood, 0);
    gl.viewport(0, 0, W, W);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    // Không để ảnh đang vẽ vào nằm trong danh sách ảnh đang đọc
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.useProgram(P.bake.p);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D, tex.wood);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.deleteTexture(t);
  }

  // Tạo khung vẽ; trả về false nếu máy không hỗ trợ
  function open() {
    if (E.ok !== null) return E.ok;
    const canvas = document.createElement('canvas');
    canvas.className = 'ch-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    try { gl = canvas.getContext('webgl2', { antialias: true, stencil: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); } catch (e) { gl = null; }
    if (!gl) { E.ok = false; return false; }
    E.canvas = canvas;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      lost = [...loaded];
      loaded.clear(); making = {}; base = null;
      turn++;
      if (E.onLost) E.onLost();
    });
    // Máy trả lại quyền vẽ (hay gặp khi bé rời app rồi quay lại): dựng lại tất cả từ đầu
    canvas.addEventListener('webglcontextrestored', () => {
      P = {}; meshes = {}; tex = {}; shadowSize = 0; making = {}; base = null; turn++; E.ok = true;
      Promise.all((lost.length ? lost : ['chess']).map((g) => E.prepare(g))).then(() => { waiting.splice(0).forEach((f) => f()); if (E.onRestored) E.onRestored(); }).catch(() => {});
    });
    E.ok = true;
    return true;
  }

  // Chuẩn bị mọi thứ, làm từng phần nhỏ để màn hình không bị khựng
  let making = {}, base = null, lost = [], turn = 0;
  const waiting = []; // các nơi đang chờ máy trả lại quyền vẽ
  E.supported = () => open();
  // Phần chung cho mọi đảo
  const SRC = {
    base: { piece: [VS_MESH, FS_PIECE], depth: [VS_DEPTH, FS_DEPTH], decal: [VS_DECAL, FS_DECAL], dots: [VS_DOTS, FS_DOTS] },
    chess: { bake: [VS_FULL, FS_BAKE], sea: [VS_FULL, FS_SEA], board: [VS_MESH, FS_BOARD] },
    code: { sky: [VS_FULL, FS_SKY] },
  };
  const compile = (list) => Object.entries(list || {}).map(([k, v]) => [k, program(...v)]); // gửi tất cả cho máy biên dịch song song
  async function link(raw, pause) { for (const [k, p] of raw) { P[k] = locate(p); await pause(); } }
  async function setup(raw, pause) {
    await link(raw, pause);
    dotsVao = gl.createVertexArray();
    gl.bindVertexArray(dotsVao);
    dotsBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dotsBuf);
    gl.bufferData(gl.ARRAY_BUFFER, partData.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.bindVertexArray(null);
  }
  E.prepare = function (name = 'chess') {
    if (loaded.has(name)) return Promise.resolve();
    if (!open()) return Promise.reject(new Error('Máy không hỗ trợ 3D'));
    if (making[name]) return making[name];
    if (gl.isContextLost()) return new Promise((ok, no) => { waiting.push(ok); setTimeout(() => no(new Error('Mất khung vẽ 3D')), 5000); });
    const my = turn;
    const pause = async () => { await new Promise((r) => setTimeout(r, 0)); if (my !== turn) throw new Error('Mất khung vẽ 3D'); };
    const job = making[name] = (async () => {
      if (!base) {
        aniso = gl.getExtension('EXT_texture_filter_anisotropic');
        emptyVao = gl.createVertexArray();
        base = compile(SRC.base);
        base = setup(base, pause);
      }
      const shared = base, raw = compile(SRC[name]);
      let t = performance.now();
      for (const [id, make] of GROUPS[name]) {
        if (meshes[id]) continue;
        if (!cpu[id]) cpu[id] = make();
        meshes[id] = upload(cpu[id]);
        if (performance.now() - t > 12) { await pause(); t = performance.now(); }
      }
      await shared;
      await link(raw, pause);
      if (name === 'chess') await chessBoard();
      if (gl.isContextLost()) throw new Error('Mất khung vẽ 3D');
      loaded.add(name);
      E.shadowDirty = true;
    })();
    job.catch(() => { if (making[name] === job) { delete making[name]; if (!loaded.size) base = null; } });
    return job;
  };
  // Mặt gỗ bàn cờ và bảng màu 64 ô
  async function chessBoard() {
    if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('800 30px "Baloo 2"').catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    if (gl.isContextLost()) throw new Error('Mất khung vẽ 3D');
    bakeWood();
    tex.state = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, tex.state);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 8, 24);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  E.resize = function (cssW, cssH) {
    const cap = [2, 1.5, 1.15, 1][E.level];
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    if ((window.devicePixelRatio || 1) === 1 && E.level === 0) dpr = 1.5; // màn hình thường: vẽ dư một chút cho nét hơn
    const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(cssH * dpr));
    if (w === width && h === height && E.canvas.width === w && E.canvas.height === h) return;
    width = w; height = h;
    E.canvas.width = w; E.canvas.height = h;
  };

  // Ánh nắng chiếu nghiêng từ trái trước; khung nhìn của nắng vừa đủ ôm bàn cờ
  const SUN_DIR = [-0.4436, 0.7985, 0.4071];
  const sunVP = (() => {
    const f = SUN_DIR.map((v) => -v), r0 = [f[2], 0, -f[0]], l = Math.hypot(...r0), r = r0.map((v) => -v / l);
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    return mat.mul(mat.ortho(6.4, 5.9, 4, 26), mat.view(r, u, f, SUN_DIR.map((v) => v * 14)));
  })();

  const I4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  function common(u, cam, time) {
    gl.useProgram(u.p);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, cam.vp);
    if (u.uEye) gl.uniform3fv(u.uEye, cam.eye);
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uSM) gl.uniformMatrix4fv(u.uSM, false, sunVP);
    if (u.uTexel) gl.uniform1f(u.uTexel, 1 / shadowSize);
  }
  let skinNow = null;
  // it: { mesh, skin, m (ma trận), is (nghịch đảo bình phương tỉ lệ), glow }
  function drawItem(u, it, suffix = '') {
    const g = mesh(it.mesh + suffix) || mesh(it.mesh);
    if (!g) return;
    if (it.skin !== skinNow) {
      const s = SKIN[it.skin];
      skinNow = it.skin;
      gl.uniform3fv(u.uC0, s.c[0]); gl.uniform3fv(u.uC1, s.c[1]); gl.uniform3fv(u.uC2, s.c[2]); gl.uniform3fv(u.uC3, s.c[3]); gl.uniform3fv(u.uMat, s.m);
    }
    gl.uniformMatrix4fv(u.uM, false, it.m);
    gl.uniform3fv(u.uIS, it.is || [1, 1, 1]);
    gl.uniform4fv(u.uGlow, it.glow || [0, 0, 0, 0]);
    gl.bindVertexArray(g.vao);
    gl.drawElements(gl.TRIANGLES, g.n, g.type, 0);
  }
  function decal(u, kind, x, y, z, size, c, a, t = 0) {
    gl.uniform1i(u.uKind, kind);
    gl.uniform4f(u.uAt, x, y, z, size);
    gl.uniform4f(u.uC, c[0], c[1], c[2], a);
    gl.uniform1f(u.uT, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* scene: { time, items: quân cờ & sao, props: cây cối, decals: hình phẳng, dots: chấm đi được, parts: hạt nhỏ, state: màu 64 ô, stateDirty }
     cam: { vp, eye, pxScale } */
  E.render = function (scene, cam) {
    if (!loaded.has(scene.sky ? 'code' : 'chess') || gl.isContextLost()) return;
    const time = scene.time;
    shadowMap(E.level >= 2 ? 1024 : 2048);
    if (!scene.sky) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.wood); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.state); }
    if (!scene.sky && scene.stateDirty !== false) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 8, 24, gl.RGBA, gl.UNSIGNED_BYTE, scene.state);
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);

    // 1. Bóng đổ
    if (E.shadowDirty) {
      E.shadowDirty = false;
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, shadowSize, shadowSize);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      gl.useProgram(P.depth.p);
      gl.uniformMatrix4fv(P.depth.uVP, false, sunVP);
      for (const it of scene.items) {
        if (it.noShadow) continue;
        const g = mesh(it.mesh + '-') || mesh(it.mesh);
        gl.uniformMatrix4fv(P.depth.uM, false, it.m);
        gl.bindVertexArray(g.vao);
        gl.drawElements(gl.TRIANGLES, g.n, g.type, 0);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.bindTexture(gl.TEXTURE_2D, tex.shadow);

    gl.viewport(0, 0, width, height);
    gl.depthMask(true); gl.stencilMask(255);
    gl.clearColor(0, 0, 0, 0); gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);

    // 2. Biển và đảo
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const back = scene.sky ? P.sky : P.sea;
    common(back, cam, time);
    gl.uniformMatrix4fv(back.uInv, false, mat.inv(cam.vp));
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 3. Hình phản chiếu trên mặt gỗ bóng
    const refl = E.level === 0;
    const bu = P.board, pu = P.piece, boardMesh = mesh('board');
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    if (scene.sky) { // hòn đảo bay và các ô đường đi là khối thật, không có mặt gỗ phản chiếu
      common(pu, cam, time);
      gl.uniform1f(pu.uClip, -99);
      skinNow = null;
      for (const it of scene.ground) drawItem(pu, it);
    }
    if (refl && !scene.sky) {
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.depthMask(false);
      common(bu, cam, time);
      gl.uniformMatrix4fv(bu.uM, false, I4); gl.uniform3f(bu.uIS, 1, 1, 1);
      gl.uniform1i(bu.uMode, 1); gl.uniform1f(bu.uRefl, 1);
      gl.bindVertexArray(boardMesh.vao);
      gl.drawElements(gl.TRIANGLES, boardMesh.n, boardMesh.type, 0);
      gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.depthMask(true);
      gl.frontFace(gl.CW);
      common(pu, cam, time);
      gl.uniform1f(pu.uClip, -99);
      skinNow = null;
      for (const it of scene.items) {
        if (it.noRefl) continue;
        const m = it.m.slice();
        m[1] = -m[1]; m[5] = -m[5]; m[9] = -m[9]; m[13] = -m[13];
        drawItem(pu, { ...it, m }, '-');
      }
      gl.frontFace(gl.CCW);
      gl.disable(gl.STENCIL_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }

    // 4. Bàn cờ
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!scene.sky) {
      common(bu, cam, time);
      gl.uniformMatrix4fv(bu.uM, false, I4); gl.uniform3f(bu.uIS, 1, 1, 1);
      gl.uniform1i(bu.uMode, 0); gl.uniform1f(bu.uRefl, refl ? 1 : 0);
      gl.bindVertexArray(boardMesh.vao);
      gl.drawElements(gl.TRIANGLES, boardMesh.n, boardMesh.type, 0);
    }

    // 5. Bóng dưới chân, vòng sáng, chấm đi được
    const du = P.decal;
    gl.depthMask(false); gl.disable(gl.CULL_FACE);
    common(du, cam, time);
    gl.bindVertexArray(emptyVao);
    for (const d of scene.decals) decal(du, d.kind, d.x, d.y, d.z, d.size, d.c, d.a, d.t);
    for (const d of scene.dots) decal(du, d.ring ? 2 : 1, d.x, 0.012, d.z, d.size, d.c, d.a);
    gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);

    // 6. Cây cối, quân cờ, sao
    common(pu, cam, time);
    gl.uniform1f(pu.uClip, scene.sky ? -99 : GROUND - 0.005);
    skinNow = null;
    for (const it of scene.props) drawItem(pu, it);
    for (const it of scene.items) drawItem(pu, it);

    // 7. Chấm bị che thì vẽ mờ xuyên qua
    gl.enable(gl.BLEND); gl.depthMask(false);
    if (scene.dots.length) {
      gl.disable(gl.CULL_FACE); gl.depthFunc(gl.GREATER);
      common(du, cam, time);
      gl.bindVertexArray(emptyVao);
      for (const d of scene.dots) decal(du, d.ring ? 2 : 1, d.x, 0.012, d.z, d.size, d.c, d.a * 0.45);
      gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
    }

    // 8. Hạt nhỏ
    const n = Math.min(scene.parts.length, NPART);
    if (n) {
      for (let i = 0; i < n; i++) {
        const p = scene.parts[i], o = i * 10, k = Math.min(1, p.life / p.fade);
        partData[o] = p.x; partData[o + 1] = p.y; partData[o + 2] = p.z; partData[o + 3] = p.size * (p.grow ? 1 + (1 - p.life / p.max) * p.grow : 1);
        partData[o + 4] = p.c[0]; partData[o + 5] = p.c[1]; partData[o + 6] = p.c[2]; partData[o + 7] = p.a * k;
        partData[o + 8] = p.kind; partData[o + 9] = p.rot;
      }
      common(P.dots, cam, time);
      gl.uniform1f(P.dots.uPx, cam.px * height);
      gl.bindVertexArray(dotsVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, dotsBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, partData, 0, n * 10);
      gl.drawArrays(gl.POINTS, 0, n);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };

  // ===== Vẽ riêng một quân cờ (thẻ giới thiệu, nút đáp án) =====
  // Vẽ vào góc khung chung rồi chép sang khung 2D "out"; sau đó bàn cờ đang hiện phải được vẽ lại (E.onStolen)
  E.portrait = function (out, piece, yaw = 0, pose = {}) {
    if (!loaded.has('chess')) return false;
    const S = out.width;
    const c = E.canvas, grow = c.width < S || c.height < S;
    if (grow) { c.width = Math.max(c.width, S); c.height = Math.max(c.height, S); width = c.width; height = c.height; }
    const t = piece.toLowerCase(), side = piece === t ? 'b' : 'w';
    const H = cpu[t].height, el = 0.36, fov = 0.36, D = 5.1;
    const f = [0, -Math.sin(el), -Math.cos(el)], r = [1, 0, 0], u = [0, Math.cos(el), -Math.sin(el)];
    const look = [0, 0.62, 0], eye = look.map((v, i) => v - f[i] * D);
    const cam = { vp: mat.mul(mat.persp(fov, 1, 1, 12), mat.view(r, u, f, eye)), eye };
    shadowMap(E.level >= 2 ? 1024 : 2048);
    // Không có bóng của quân khác: xóa trắng bản đồ bóng
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    E.shadowDirty = true;
    gl.bindTexture(gl.TEXTURE_2D, tex.shadow);
    gl.viewport(0, height - S, S, S);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.depthMask(false);
    common(P.decal, cam, 0);
    gl.bindVertexArray(emptyVao);
    decal(P.decal, 0, 0.06, 0, 0, 0.62, [0.25, 0.14, 0.05], 0.55 * Math.max(0, 1 - (pose.y || 0) * 1.6));
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW);
    common(P.piece, cam, 0);
    gl.uniform1f(P.piece.uClip, -99);
    skinNow = null;
    const sy = pose.sy || 1, sx = 1 / Math.sqrt(sy), k = 1.02 + (1.15 - Math.min(1.15, H)) * 0.32; // quân thấp thì phóng to một chút
    drawItem(P.piece, { mesh: t, skin: side, m: mat.model({ y: pose.y || 0, yaw: E.faceYaw(t) + yaw, rz: pose.rz || 0, sx: sx * k, sy: sy * k, sz: sx * k }), is: [1 / (sx * sx), 1 / (sy * sy), 1 / (sx * sx)] });
    const g = out.getContext('2d');
    g.clearRect(0, 0, S, S);
    g.drawImage(c, 0, 0, S, S, 0, 0, S, S);
    if (E.onStolen) E.onStolen();
    return true;
  };
  // Ảnh quân cờ đứng yên, chụp một lần rồi dùng lại
  E.thumb = function (out, piece) {
    if (!thumbs[piece]) {
      const c = document.createElement('canvas');
      c.width = c.height = out.width;
      if (!E.portrait(c, piece)) return false;
      thumbs[piece] = c;
    }
    const g = out.getContext('2d');
    g.clearRect(0, 0, out.width, out.height);
    g.drawImage(thumbs[piece], 0, 0, out.width, out.height);
    return true;
  };
  // Hướng đứng của quân: Mã quay nghiêng mặt để bé nhận ra đầu ngựa, Tượng quay rãnh mũ về phía bé
  E.faceYaw = (t) => ({ n: Math.PI + 0.5, b: -2.1, k: 0.22, r: 0.26, q: 0.2 }[t] || 0);

  // Bán kính của quân theo độ cao (20 mức): để biết bé chạm trúng thân quân cờ nào
  const profiles = {};
  E.profile = function (t) {
    if (profiles[t]) return profiles[t];
    const m = cpu[t];
    if (!m) return null;
    const f = new Float32Array(m.vertices), N = 20, r = new Array(N).fill(0);
    for (let i = 0; i < m.verts; i++) {
      const k = Math.min(N - 1, Math.floor((f[i * 5 + 1] / m.height) * N));
      r[k] = Math.max(r[k], Math.hypot(f[i * 5], f[i * 5 + 2]));
    }
    return (profiles[t] = { h: m.height, r, N });
  };

  E.mat = mat;
  E.BOARD = BOARD; E.GROUND = GROUND; E.SEA = SEA; E.NPART = NPART;
  E.size = () => ({ width, height, dpr });
  E.lin = lin;
  E.finish = () => gl && gl.finish(); // dùng khi đo tốc độ
  App.Chess3DGL = E;
})(window.App);
