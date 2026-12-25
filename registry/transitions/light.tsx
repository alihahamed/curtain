'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

/**
 * Light.
 *
 * A soft edge crosses the page on the diagonal and leaves it in the dark, with
 * two streams of light low on the screen. The route swaps while they drift.
 * Then they sink out of sight, and the same edge comes through again with the
 * next page behind it.
 *
 * One small fragment shader on a canvas, and no library to run it. Nothing in
 * it is sharp, so it is drawn at part of the screen's resolution and stretched,
 * which is most of why it is cheap.
 *
 * Inspired by the transition on prismscience.org.
 *
 *   // app/layout.tsx
 *   <LightTransition>{children}</LightTransition>
 */
export type LightOptions = {
  /** Which way the edge travels, in degrees up from flat. 0 crosses left to right, 90 rises from the foot. */
  angle: number
  /** How blurred the edge is, as a share of the screen's height. */
  softness: number
  /** How bright the streams are, 0 to 1.5. 0 leaves only the dark. */
  streams: number
  /** How much light there is along the edge as the next page comes in, 0 to 1. 0 leaves it clean. */
  glow: number
  /** Seconds the edge takes to cross the page being left. */
  duration: number
  /** Seconds in the dark before the next page starts to show. The route swaps during this beat. */
  hold: number
  /** Seconds the edge takes to bring in the next page. */
  reveal: number
  /** Multiplies the whole timeline. Above 1 is faster. */
  speed: number
  /** The dark and the light. "custom" applies no preset, leaving the --light variables to you. */
  palette: 'dusk' | 'ember' | 'aurora' | 'dawn' | 'custom'
}

const DEFAULTS: LightOptions = {
  angle: 57,
  softness: 0.17,
  streams: 1,
  glow: 0,
  duration: 0.55,
  hold: 0.15,
  reveal: 1.3,
  speed: 1,
  palette: 'dusk',
}

/**
 * Coming in, the edge keeps an almost even pace and eases off at the far corner.
 * It is crossing a rectangle on the diagonal, so the page already arrives slowly,
 * then quickly, then slowly. Easing on top of that would rush the middle.
 */
const glide = (p: number) => 0.5 * p + 0.5 * Math.sin((p * Math.PI) / 2)

/** Seconds the streams take to sink out of sight, so the next page comes in behind a clean edge. */
const SINK = 0.5

/** Share of the screen's resolution it is drawn at. */
const SCALE = 0.6

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;      // of the canvas, in its own pixels
uniform vec2 way;       // which way the edge travels, a unit vector
uniform float edge;     // how far it has got, in screen heights
uniform float soft;
uniform float open;     // 0 going dark, 1 clearing
uniform float drift;    // seconds the streams have been moving
uniform float set;      // 0 the streams are up, 1 they have gone below the screen
uniform float streams;
uniform float glow;
uniform vec3 ground, cool, deep, pale;

float hash(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
/** A line of light: bright along the middle, gone a little way either side. */
float beam(float y, float middle, float width) { float d = (y - middle) / width; return exp(-d * d); }

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 q = vec2(gl_FragCoord.x / size.y, uv.y);
  float x = uv.x;

  // The streams. One runs nearly level; the other lies along the foot and
  // climbs to the right. Both sink as they go, and drop away at the end.
  float sink = drift * 0.075;
  float y = uv.y + set * 0.62;
  float a = beam(y, 0.345 - sink + 0.012 * sin(x * 3.0 + drift), 0.052 + 0.014 * sin(x * 2.4 - drift * 0.8));
  float climb = 0.02 - sink * 0.8 + 0.27 * pow(x, 1.7);
  float b = beam(y, climb, 0.105 + 0.05 * x) * 0.95;
  float c = beam(y, 0.125 - sink + 0.02 * sin(x * 2.0 + 1.0), 0.035) * (1.0 - smoothstep(0.05, 0.62, x));

  // Colour runs along them, and moves.
  float warm = smoothstep(0.25, 0.8, x - 0.12 * drift + 0.1);
  vec3 one = mix(cool, pale, warm);
  vec3 two = mix(cool, deep, smoothstep(0.2, 1.0, x) * (0.55 + 0.45 * smoothstep(climb - 0.1, climb + 0.12, y)));
  vec3 col = ground;
  col = mix(col, two, clamp(b * streams, 0.0, 1.0));
  col = mix(col, mix(cool, pale, 0.35), clamp(c * streams * 0.9, 0.0, 1.0));
  col = mix(col, one, clamp(a * streams, 0.0, 1.0));

  // The edge. Going dark, the light runs on ahead of it.
  float s = dot(q, way);
  float lead = (1.0 - open) * 0.42 * clamp(a + b * 0.8 + c, 0.0, 1.0) * min(streams, 1.0);
  float past = smoothstep(edge + soft, edge - soft, s - lead);
  float cover = mix(past, 1.0 - past, open);

  // Clearing, some of the light is on the edge itself.
  float rim = open * glow * exp(-pow((s - edge - soft * 0.35) / (soft * 1.1), 2.0));
  col = mix(col, mix(cool, pale, smoothstep(0.1, 0.9, x)), rim * 0.8);

  // A grain too fine to see, or the dark would show its steps.
  col += (hash(gl_FragCoord.xy + drift) - 0.5) / 128.0;
  gl_FragColor = vec4(col * cover, cover);
}`

type Colour = [number, number, number]
type Rig = {
  gl: WebGLRenderingContext
  set: (name: string, ...v: number[]) => void
}

/** One context to a canvas, for as long as the canvas lasts. */
const rigs = new WeakMap<HTMLCanvasElement, Rig>()

function rigOf(overlay: HTMLElement): Rig | null {
  const canvas = overlay.querySelector('canvas')
  if (!canvas) return null
  const known = rigs.get(canvas)
  if (known && !known.gl.isContextLost()) return known

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // One triangle, big enough that the screen is inside it.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(program, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)

  const set = (name: string, ...v: number[]) => {
    const at = gl.getUniformLocation(program, name)
    if (v.length === 1) gl.uniform1f(at, v[0])
    else if (v.length === 2) gl.uniform2f(at, v[0], v[1])
    else gl.uniform3f(at, v[0], v[1], v[2])
  }
  const rig = { gl, set }
  rigs.set(canvas, rig)
  return rig
}

/** Any colour CSS can write, as three numbers from 0 to 1. */
function colour(host: Element, name: string): Colour {
  const dot = document.createElement('canvas')
  dot.width = dot.height = 1
  const ctx = dot.getContext('2d')
  if (!ctx) return [0, 0, 0]
  ctx.fillStyle = getComputedStyle(host).getPropertyValue(name).trim() || '#000'
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

type Shot = { draw: (edge: number, open: 0 | 1, drift: number, set?: number) => void; clear: () => void; from: number; to: number }

/** Everything that holds still for a navigation, measured as it starts. */
function prepare(overlay: HTMLDivElement, o: LightOptions): Shot | null {
  const rig = rigOf(overlay)
  const canvas = overlay.querySelector('canvas')
  if (!rig || !canvas) return null
  const { gl, set } = rig
  const w = Math.max(1, overlay.clientWidth)
  const h = Math.max(1, overlay.clientHeight)
  canvas.width = Math.round(w * SCALE)
  canvas.height = Math.round(h * SCALE)
  gl.viewport(0, 0, canvas.width, canvas.height)

  const turn = (Math.min(90, Math.max(0, o.angle)) * Math.PI) / 180
  const way = [Math.cos(turn), Math.sin(turn)]
  const host = overlay.firstElementChild as Element
  set('size', canvas.width, canvas.height)
  set('way', way[0], way[1])
  set('soft', o.softness)
  set('streams', o.streams)
  set('glow', o.glow)
  for (const name of ['ground', 'cool', 'deep', 'pale']) set(name, ...colour(host, `--light-${name}`))

  return {
    // From clear of one corner to clear of the other, blur and all.
    from: -o.softness - 0.45,
    to: (w / h) * way[0] + way[1] + o.softness,
    draw: (edge, open, drift, down = 0) => {
      set('edge', edge)
      set('open', open)
      set('drift', drift)
      set('set', down)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    clear: () => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
  }
}

/** The overlay is mounted once and there is never more than one navigation in flight. */
let shot: Shot | null = null
/** Seconds the streams have been drifting, so that coming in carries on from going out. */
let drifted = 0

export const LightTransition = createTransition<LightOptions>({
  timeout: 6000,
  defaults: DEFAULTS,

  overlay: (o) => (
    <div className={`light ${o.palette === 'custom' ? '' : `light-${o.palette}`}`}>
      <canvas aria-hidden />
    </div>
  ),

  setup: (overlay) => {
    // Compiled while the page is idle, so the first navigation does not pay for it.
    const make = () => void rigOf(overlay)
    if ('requestIdleCallback' in window) window.requestIdleCallback(make)
    else setTimeout(make, 0)
  },

  leave: ({ overlay, options: o, done }) => {
    shot = prepare(overlay, o)
    if (!shot) {
      done()
      return
    }
    const s = shot
    const v = { edge: s.from }
    // The next page may take its time. The streams go on moving until it is here.
    const wait = (_: number, ms: number) => {
      drifted += (ms / 1000) * o.speed
      s.draw(s.to, 0, drifted)
    }
    const tl = gsap.timeline({
      onUpdate: () => s.draw(v.edge, 0, tl.time()),
      onComplete: () => {
        drifted = o.duration
        gsap.ticker.add(wait)
        done()
      },
    })
    tl.to(v, { edge: s.to, duration: o.duration, ease: 'sine.inOut' })
    tl.timeScale(o.speed)
    return () => {
      tl.kill()
      gsap.ticker.remove(wait)
    }
  },

  enter: ({ overlay, options: o, done }) => {
    shot ??= prepare(overlay, o)
    if (!shot) {
      done()
      return
    }
    const s = shot
    // From where the blur first touches the corner. Any further back is time in the dark.
    const v = { edge: -o.softness, down: 0 }
    const tl = gsap.timeline({
      onUpdate: () => s.draw(v.edge, 1, drifted + tl.time(), v.down),
      onComplete: () => {
        s.clear()
        done()
      },
    })
    tl.to(v, { down: 1, duration: SINK, ease: 'sine.in' }, 0)
    tl.to(v, { edge: s.to, duration: o.reveal, ease: glide }, o.hold)
    tl.timeScale(o.speed)
    return () => tl.kill()
  },
})
