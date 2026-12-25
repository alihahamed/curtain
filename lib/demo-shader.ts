/**
 * The light behind the demo pages, moving. Six shaders from openshaders.com
 * (named beside each below), which turn out to be one shader with different
 * numbers and one of four finishes, so they are kept as that. Pulled back a
 * little from the originals and with a finer finish, since here they are
 * behind a page and not the page.
 */
export type Light = 'violet' | 'copper' | 'teal' | 'iris' | 'amber' | 'blue'
type Finish = 'halftone' | 'dither' | 'ascii' | 'grain'
/** `at` is the second the still in public/demo was taken, and where the moving one starts, so one becomes the other. */
type Look = { at: number; finish: Finish; strength: number; scale: number; seed: number; field: number[] }

const NAMES = ['HUE', 'HUE_SPREAD', 'HUE_TRAVEL', 'CHROMA', 'LIGHTNESS', 'COLOUR_CYCLE', 'THETA', 'SHEAR', 'SHRINK', 'LAYERS', 'WARP_FREQ_X', 'WARP_FREQ_Y', 'WARP_AMP_X', 'WARP_AMP_Y', 'ASPECT_X', 'ASPECT_Y', 'OFFSET_X', 'OFFSET_Y', 'TILT', 'ZOOM', 'CENTRE_X', 'CENTRE_Y', 'GLOW_SIZE', 'FALLOFF', 'VIGNETTE', 'FLOW_SPEED', 'FLOW_DIRECTION', 'BREATH_RATE', 'BREATH_AMOUNT', 'PHASE', 'ECHO', 'ECHO_SHIFT', 'SOFTNESS', 'LIGHT_SWING']

export const looks: Record<Light, Look> = {
  violet: { at: 52, finish: 'halftone', strength: 0.949089, scale: 1.247864, seed: 0.011564, field: [0.576079, 0.46166, 2.101054, 0.168726, 0.627034, 0.130867, 2.144486, 0.963436, 0.951213, 73.0, 0.316949, 2.820314, 0.12238, 0.025811, 1.913737, 0.175783, 0.40216, -0.015946, 2.789927, 0.941682, -0.027168, -0.570053, 0.002323, 0.467977, 0.065814, 0.502959, 1.0, 0.584258, 0.100996, 95.137817, 0.658845, 0.211169, 0.002566, 0.177482] }, // @manvith
  copper: { at: 24, finish: 'dither', strength: 1.16404, scale: 0.845877, seed: 0.684157, field: [0.687098, 0.4764, 2.222088, 0.082905, 0.485564, 0.187503, 2.140511, 0.962638, 0.95007, 72.0, 0.376108, 2.6338, 0.147248, 0.02943, 1.804903, 0.150825, 0.386826, -0.022198, 1.091119, 0.940264, -0.682944, 0.083907, 0.002496, 0.399138, 0.104305, 0.395063, -1.0, 0.458764, 0.07073, 27.654739, 0.0, 0.191708, 0.002383, 0.227591] }, // @saurav
  teal: { at: 6, finish: 'ascii', strength: 1.056452, scale: 1.087935, seed: 0.642293, field: [0.491149, 0.290924, 1.448519, 0.115464, 0.580251, 0.196503, 2.121191, 0.965858, 0.954342, 88.0, 0.473768, 2.705366, 0.104767, 0.02116, 1.95515, 0.161411, 0.375775, 0.01602, -1.265557, 1.039799, 0.286756, 0.541057, 0.001614, 0.491318, 0.077974, 0.479733, -1.0, 0.363177, 0.074611, 32.476562, 0.579842, -0.194251, 0.001629, 0.172708] }, // @lucalodi
  iris: { at: 24, finish: 'grain', strength: 0.791483, scale: 1.132786, seed: 0.468581, field: [0.76693, -0.008966, 1.826454, 0.1431, 0.575476, 0.112528, 2.139397, 0.971312, 0.952549, 85.0, 0.326064, 2.430919, 0.10286, 0.02289, 2.064498, 0.131862, 0.404131, -0.059506, 0.70699, 0.921658, 0.385296, -0.614693, 0.001249, 0.283686, 0.006547, 0.507956, 1.0, 0.370666, 0.114635, 34.757053, 0.621948, -0.21506, 0.00143, 0.329872] }, // @forum
  amber: { at: 52, finish: 'ascii', strength: 1.290727, scale: 0.942061, seed: 0.330133, field: [0.870308, 0.325274, 2.351883, 0.11678, 0.524203, 0.136649, 2.113993, 0.965938, 0.946982, 83.0, 0.508422, 2.237965, 0.120284, 0.029846, 2.01259, 0.156862, 0.419216, 0.056735, 0.305208, 1.062583, 0.115642, -0.554317, 0.002668, 0.331597, 0.030848, 0.559169, -1.0, 0.403968, 0.075864, 96.379379, 0.0, 0.206087, 0.001936, 0.148092] }, // @sachin
  blue: { at: 52, finish: 'halftone', strength: 1.294784, scale: 1.247411, seed: 0.702186, field: [0.543561, 0.276802, 1.983234, 0.163734, 0.561828, 0.15557, 2.117791, 0.956712, 0.947291, 95.0, 0.534137, 2.470873, 0.110749, 0.032404, 2.34761, 0.209074, 0.413343, -0.009824, 2.324369, 0.969286, -0.431996, -0.444443, 0.002208, 0.294746, 0.141232, 0.389593, 1.0, 0.552557, 0.089753, 7.643282, 0.0, 0.218586, 0.002623, 0.225971] }, // @km_sowad
}

const HEAD = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uLightMode;
uniform float uPixelRatio;
out vec4 fragColor;
const vec3 uDarkBackground = vec3(0.0392);
const vec3 uLightBackground = vec3(0.9569, 0.9451, 0.9176);
const float TAU = 6.28318530718;
float blueNoise(vec2 p, float frame) {
  p += 5.588238 * mod(frame, 64.0);
  return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y));
}
`

const FIELD = `
vec3 oklchToLinear(float L, float C, float h) {
  float a = C * cos(h), b = C * sin(h);
  float l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  float m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  float s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  vec3 lms = vec3(l_, m_, s_);
  lms = lms * lms * lms;
  return mat3(4.0767416621, -1.2684380046, -0.0041960863,
              -3.3077115913, 2.6097574011, -0.7034186147,
              0.2309699292, -0.3413193965, 1.7076147010) * lms;
}

void main() {
  vec2 R = iResolution.xy;
  vec2 pos = (gl_FragCoord.xy - 0.5 * R) / R.y * 1.2;
  float t = iTime * FLOW_SPEED * FLOW_DIRECTION + PHASE;
  float breath = (-sin(iTime * BREATH_RATE * 1.5) + sin(iTime * BREATH_RATE + 1.0)) * 0.25 + 0.5;

  vec2 u = (pos - vec2(CENTRE_X, CENTRE_Y)) * (ZOOM - breath * BREATH_AMOUNT);
  float ct = cos(TILT), st = sin(TILT);
  u = mat2(ct, st, -st, ct) * u;

  mat2 fold = mat2(cos(THETA), sin(THETA), -SHEAR, cos(THETA));

  float hue0 = HUE * TAU;
  float hue1 = hue0 + HUE_SPREAD * TAU;
  vec3 color = vec3(0.0);

  for (float i = 1.0; i <= 96.0; i += 1.0) {
    if (i > LAYERS) break;
    u.x += -sin(u.y * WARP_FREQ_X + t + i * 0.007) * WARP_AMP_X;
    u.y += -sin(u.x * WARP_FREQ_Y - t + i * 0.02) * WARP_AMP_Y;
    u = fold * u * SHRINK;

    vec2 q = u - vec2(OFFSET_X + breath * 0.1, OFFSET_Y);
    vec2 s = vec2(q.x * ASPECT_X, q.y * ASPECT_Y);
    float glow = GLOW_SIZE / (dot(s, s) + SOFTNESS);
#ifndef SKIP_ECHO
    vec2 e = vec2((q.x - ECHO_SHIFT) * ASPECT_X, s.y);
    glow += ECHO * GLOW_SIZE / (dot(e, e) + SOFTNESS);
#endif
    glow *= 0.25 + breath * 0.4;

    float r = length(u);
    float k = sin(i * COLOUR_CYCLE + t * 1.2 + r * HUE_TRAVEL) * 0.5 + 0.5;
    vec3 tint = clamp(oklchToLinear(LIGHTNESS + LIGHT_SWING * k, CHROMA * (0.75 + 0.35 * k), mix(hue0, hue1, k)), 0.0, 1.0);
    color += glow * tint * exp2(-r * FALLOFF);
  }

  vec3 x = max(color, 0.0);
  color = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(0.85, 0.92, 0.98));

  float edge = smoothstep(0.5, 1.6, length(pos));
  color *= 1.0 - edge * VIGNETTE;

  vec3 dark = uDarkBackground + color * (1.0 - uDarkBackground);
  float strength = max(color.r, max(color.g, color.b));
  vec3 light = uLightBackground * (1.0 - strength) + color * 0.96;
  color = mix(dark, light, uLightMode);

  color += (blueNoise(gl_FragCoord.xy, floor(iTime * 24.0)) - 0.5) / 255.0;
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`

const FINISHES: Record<Finish, string> = {
  halftone: `vec3 halftone(vec2 frag) {
  float cell = max(3.0, uScale * 3.6 * uPixelRatio);
  float angle = 0.26 + uSeed * 0.3;
  mat2 turn = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 rotated = turn * frag;
  vec2 grid = floor(rotated / cell);
  vec2 centre = (grid + 0.5) * cell;
  vec2 source = transpose(turn) * centre;
  vec3 soft = sceneInk(frag / iResolution);
  vec3 ink = sceneInk(source / iResolution);
  float level = clamp(dot(ink, LUMA), 0.0, 1.0);
  float radius = cell * sqrt(pow(level, 0.9) / 3.14159265);
  float dist = length(rotated - centre);
  float aa = 0.7 * uPixelRatio;
  float dot_ = 1.0 - smoothstep(radius - aa, radius + aa, dist);
  vec3 dots = ink * min(0.8 / max(level, 1e-3), 2.2) * dot_;
  float presence = smoothstep(0.03, 0.16, level) * (0.3 + 0.14 * uStrength);
  return mix(soft, dots, presence);
}`,
  dither: `const mat4 BAYER = mat4(
  0.94118, 0.29412, 0.76471, 0.05882,
  0.47059, 0.70588, 0.23529, 0.52941,
  0.82353, 0.11765, 0.88235, 0.17647,
  0.35294, 0.58824, 0.41176, 0.64706
);

vec3 dither(vec2 frag) {
  float cell = max(2.0, floor(uScale * 2.2 * uPixelRatio + 0.5));
  vec2 grid = floor(frag / cell);
  vec3 soft = sceneInk(frag / iResolution);
  vec3 ink = sceneInk((grid + 0.5) * cell / iResolution);
  float level = dot(ink, LUMA);
  float levels = 8.0;
  ivec2 b = ivec2(mod(grid, 4.0));
  float v = pow(max(level, 0.0), 0.8) * levels + BAYER[b.x][b.y];
  float quantised = pow(floor(v) / levels, 1.25);
  vec3 dithered = ink * (quantised / max(level, 1e-4));
  float presence = smoothstep(0.03, 0.14, level) * (0.38 + 0.2 * uStrength);
  return mix(soft, dithered, presence);
}`,
  ascii: `uniform sampler2D tGlyphs;
const float uGlyphCount = 10.0;
vec3 ascii(vec2 frag) {
  vec2 cellPx = vec2(0.62, 1.0) * floor(uScale * 9.0 * uPixelRatio + 0.5);
  vec2 cell = floor(frag / cellPx);
  vec2 centre = (cell + 0.5) * cellPx;
  vec3 ink = vec3(0.0);
  ink += sceneInk(centre / iResolution) * 2.0;
  ink += sceneInk((centre + cellPx * vec2(0.3, 0.3)) / iResolution);
  ink += sceneInk((centre + cellPx * vec2(-0.3, 0.3)) / iResolution);
  ink += sceneInk((centre + cellPx * vec2(0.3, -0.3)) / iResolution);
  ink += sceneInk((centre + cellPx * vec2(-0.3, -0.3)) / iResolution);
  ink /= 6.0;
  float level = pow(clamp(dot(ink, LUMA) * (0.9 + 0.3 * uStrength), 0.0, 1.0), 0.9);
  float glyph = floor(level * (uGlyphCount - 1.0) + 0.5);
  vec2 local = (frag - cell * cellPx) / cellPx;
  vec2 atlas = vec2((glyph + local.x) / uGlyphCount, local.y);
  float mask = texture(tGlyphs, atlas).r;
  vec3 under = sceneInk(frag / iResolution) * 0.45;
  return under + ink * mask * (1.0 + 0.7 * uLightMode);
}`,
  grain: `uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 hash3(vec3 p) { return vec3(pcg3d(uvec3(ivec3(floor(p)) + 0x4000))) / 4294967295.0; }

vec3 grain(vec2 frag) {
  vec3 ink = sceneInk(frag / iResolution);
  float size = max(1.0, uPixelRatio * 1.6 * uScale);
  vec2 n = hash3(vec3(floor(frag / size), floor(iTime * 24.0))).xy;
  float g = n.x + n.y - 1.0;
  float shade = clamp(dot(ink, LUMA), 0.0, 1.0);
  float response = 4.0 * shade * (1.0 - shade);
  return ink + g * (0.035 + 0.1 * response) * uStrength;
}`,
}

const INK = `
uniform sampler2D tScene;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
vec3 toInk(vec3 c) { return mix(c - uDarkBackground, uLightBackground - c, uLightMode); }
vec3 fromInk(vec3 ink) { return mix(uDarkBackground + ink, uLightBackground - ink, uLightMode); }
vec3 sceneInk(vec2 uv) { return toInk(texture(tScene, clamp(uv, 0.0, 1.0)).rgb); }
`

const float = (n: number) => (Number.isInteger(n) ? `${n}.0` : `${n}`)
const constants = (pairs: [string, number][]) => pairs.map(([name, n]) => `const float ${name} = ${float(n)};`).join('\n')

/** The ten marks the ascii finish is set in, faintest first, with smaller copies for when they are drawn small. */
function glyphs(gl: WebGL2RenderingContext) {
  const marks = ' .:;+*oO8@'
  const canvas = document.createElement('canvas')
  canvas.width = 48 * marks.length
  canvas.height = 80
  const pen = canvas.getContext('2d')!
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.fillStyle = '#fff'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.font = '500 62px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  ;[...marks].forEach((mark, i) => pen.fillText(mark, i * 48 + 24, 43))
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 4)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
}

export type Rig = {
  canvas: HTMLCanvasElement
  draw: (seconds: number, dark: boolean) => void
  /** Browsers allow only so many contexts at once, so one that is off screen is given back. */
  release: () => void
}

/** Pixels drawn at most, whatever the screen. The field itself is drawn at half of that. */
const MOST = 1_200_000

export function createRig(light: Light): Rig | null {
  const look = looks[light]
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null

  const program = (fragment: string) => {
    const p = gl.createProgram()!
    const vertex = '#version 300 es\nvoid main() { gl_Position = vec4(vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2.0 - 1.0, 0.0, 1.0); }'
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, source)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    return p
  }
  const field = program(HEAD + constants(NAMES.map((name, i) => [name, look.field[i]])) + FIELD)
  const finish = program(
    HEAD + constants([['uStrength', look.strength], ['uScale', look.scale * 0.8], ['uSeed', look.seed]]) + INK + FINISHES[look.finish] +
      `\nvoid main() {
  vec3 color = fromInk(clamp(${look.finish}(gl_FragCoord.xy), 0.0, 1.0));
  color += (blueNoise(gl_FragCoord.xy, floor(iTime * 24.0)) - 0.5) / 255.0;
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`,
  )
  if (!gl.getProgramParameter(field, gl.LINK_STATUS) || !gl.getProgramParameter(finish, gl.LINK_STATUS)) return null

  const texture = (unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  }
  if (look.finish === 'ascii') {
    texture(1)
    glyphs(gl)
  }
  texture(0)
  const scene = gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture
  const buffer = gl.createFramebuffer()
  let half = [0, 0]

  const pass = (p: WebGLProgram, w: number, h: number, seconds: number, dark: boolean, ratio: number) => {
    gl.viewport(0, 0, w, h)
    gl.useProgram(p)
    const at = (name: string) => gl.getUniformLocation(p, name)
    gl.uniform2f(at('iResolution'), w, h)
    gl.uniform1f(at('iTime'), seconds)
    gl.uniform1f(at('uLightMode'), dark ? 0 : 1)
    gl.uniform1f(at('uPixelRatio'), ratio)
    gl.uniform1i(at('tGlyphs'), 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return {
    canvas,
    draw: (seconds, dark) => {
      const { clientWidth: cw, clientHeight: ch } = canvas
      if (!cw || !ch) return
      const ratio = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(MOST / (cw * ch)))
      const w = Math.max(2, Math.round(cw * ratio))
      const h = Math.max(2, Math.round(ch * ratio))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        half = [w >> 1, h >> 1]
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, half[0], half[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      pass(field, half[0], half[1], seconds, dark, ratio)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      pass(finish, w, h, seconds, dark, ratio)
    },
    release: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
