/**
 * Films the gallery's thumbnails: the real transition, from /preview, over two
 * plain pages with one word on each, dark ones and light ones, for the two themes
 * of the site. Writes public/thumbs/<slug>-<theme>.mp4 and .webp.
 *
 *   PLAYWRIGHT=/path/to/playwright-core node scripts/record-thumbs.mjs [slug...]
 *
 * Needs the dev server on 3001, Chrome and ffmpeg. The page's clock runs four
 * times slow while it is filmed and is played back at full speed, so a busy
 * machine drops no frames. The film starts and ends at rest on the first page,
 * so the join is not seen. The still is a frame from partway through the first
 * turn, for before the film has loaded and for anyone who asked for less motion.
 */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { thumbs } from '../lib/thumbs.ts'
import { transitions } from '../lib/transitions.ts'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright-core')
const SLOW = 4
const FPS = 60
const HOLD = 1100 // on each page, between turns
const SETTLE = 250 // of that, how much is filmed. The rest is the same frame again
const W = 720
const H = 450
const wanted = process.argv.slice(2)

/** The first page, the second, and the words. */
const themes = { dark: ['#161616', '#2e2e2e', '#f4f1ea'], light: ['#f3efe6', '#c6bdab', '#1c1b1a'] }

const css = ([a, b], [first, second, ink]) => `
  .demo { background: ${first} !important; color: ${ink} !important; container-type: size; }
  .demo:not([href$="/b"]) { background: ${second} !important; }
  .demo > * { display: none !important; }
  .demo::before { content: "${a}"; position: absolute; inset: 0; display: grid; place-items: center;
    font: 500 25cqw/1 var(--font-heading); letter-spacing: -0.025em; text-box: trim-both cap alphabetic; color: ${ink}; }
  .demo:not([href$="/b"])::before { content: "${b}"; }
  nextjs-portal { display: none !important; }`

/** Everything in the page that tells the time, on a clock that can be slowed. In before any script, since GSAP keeps its own hold of Date.now. CSS and WAAPI are slowed from outside. */
const clock = () => {
  const real = performance.now.bind(performance), raf = requestAnimationFrame.bind(window), wait = setTimeout.bind(window)
  const epoch = Date.now() - real()
  let slow = 1, r0 = 0, v0 = 0
  const at = (r) => v0 + (r - r0) / slow
  window.__slow = (n) => { const r = real(); v0 = at(r); r0 = r; slow = n }
  performance.now = () => at(real())
  Date.now = () => Math.floor(epoch + at(real()))
  window.requestAnimationFrame = (f) => raf((t) => f(at(t)))
  window.setTimeout = (f, ms = 0, ...a) => wait(f, ms * slow, ...a)
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', args: ['--hide-scrollbars', '--enable-gpu', '--use-angle=gl', '--ignore-gpu-blocklist'] })

async function film(slug, theme) {
  const { words, pose } = thumbs[slug]
  const { duration } = transitions.find((t) => t.slug === slug)
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: 'dark' })
  const errors = []
  await page.addInitScript(clock)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`http://localhost:3001/preview/${slug}/b`)
  await page.waitForTimeout(2500) // both routes compiled and warm
  await page.goto(`http://localhost:3001/preview/${slug}`)
  await page.addStyleTag({ content: css(words, themes[theme]) })
  await page.waitForTimeout(2500)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Animation.enable')
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW })
  await page.evaluate((n) => __slow(n), SLOW)

  const frames = []
  cdp.on('Page.screencastFrame', (f) => {
    frames.push([f.metadata.timestamp * 1000, Buffer.from(f.data, 'base64')])
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 })
  await page.waitForTimeout(300)
  const turn = duration + HOLD
  const starts = []
  for (let i = 0; i < 2; i++) {
    starts.push(Date.now())
    await page.evaluate(([a, b]) => {
      document.querySelector('a.demo').click()
      // Folder names its tabs after the shop's pages. These are named after ours.
      const tabs = { Lamps: a, Rooms: b }
      for (const el of document.querySelectorAll('[class*="folder"] *')) if (tabs[el.textContent] && !el.children.length) el.textContent = tabs[el.textContent]
    }, words)
    await page.waitForTimeout((duration + SETTLE) * SLOW)
  }
  await cdp.send('Page.stopScreencast')
  const path = new URL(page.url()).pathname
  await page.close()

  const at = (turnIndex, ms) => {
    const t = starts[turnIndex] + Math.min(ms, duration + SETTLE) * SLOW
    let found = frames[0][1]
    for (const [when, data] of frames) { if (when > t) break; found = data }
    return found
  }
  // There, and back again.
  const step = 1000 / FPS
  const out = []
  for (let i = 0; i < 2; i++) for (let t = 0; t < turn; t += step) out.push(at(i, t))

  const ff = (args, input) =>
    new Promise((ok, no) => {
      const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', ...args], { stdio: ['pipe', 'inherit', 'inherit'] })
      p.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok()))
      input.forEach((b) => p.stdin.write(b))
      p.stdin.end()
    })
  const size = 'scale=1120:700:flags=lanczos'
  // Screenshots are full range. Said out loud, or the darks come out crushed.
  const video = `${size}:in_range=full:in_color_matrix=bt601:out_range=limited:out_color_matrix=bt709,format=yuv420p`
  // Large for big cards on sharp screens, small for everything else (components/site/thumb.tsx).
  for (const [name, to] of [['', '1120:700'], ['-sm', '720:450']])
    await ff(['-vf', video.replace('1120:700', to), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-movflags', '+faststart', '-an', `public/thumbs/${slug}-${theme}${name}.mp4`], out)
  await ff(['-vf', size, '-frames:v', '1', '-quality', '86', `public/thumbs/${slug}-${theme}.webp`], [at(0, pose)])
  if (process.env.SHEET) {
    const n = 20
    await ff(['-vf', `scale=360:-1,tile=5x4:padding=4:color=green`, '-frames:v', '1', `${process.env.SHEET}/${slug}-${theme}.jpg`], Array.from({ length: n }, (_, i) => at(0, (i * (duration + 200)) / n)))
  }
  console.log(slug, theme, `${frames.length} frames`, `${(out.length / FPS).toFixed(1)}s`, path, errors.join(' | '))
}

const only = process.env.THEME ? [process.env.THEME] : Object.keys(themes)
const queue = (wanted.length ? wanted : Object.keys(thumbs)).flatMap((slug) => only.map((theme) => [slug, theme]))
const camera = async () => {
  for (let job; (job = queue.shift()); ) await film(...job).catch((e) => console.log(...job, 'FAILED', e.message))
}
await Promise.all([1, 2, 3, 4, 5].map(camera))
await browser.close()
