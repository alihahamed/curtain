/** Single source of truth for the gallery, the detail pages and the registry docs. */

/** Where the site lives. Every install command, share link and the sitemap are built on it. */
export const SITE = 'https://curtain.hiali.dev'

/** One row of the API table. */
export type PropDoc = {
  name: string
  type: string
  /** Shown in the Default column; '—' for required props. */
  def: string
  description: string
}

/**
 * One knob. The same declaration drives the Customize panel on the docs page
 * and the scrub harness at /lab — neither has to know anything transition
 * specific.
 */
export type Control =
  /** `fresh` when the transition reads it once, as it mounts, so a change needs a new frame. */
  | { kind: 'select'; key: string; label: string; options: string[]; def: string; fresh?: true }
  | { kind: 'range'; key: string; label: string; min: number; max: number; step: number; def: number }
  /** Not a prop: it sets a CSS variable in transitions.css. */
  | { kind: 'color'; key: string; label: string; def: string; cssVar: string }

export type TransitionMeta = {
  slug: string
  name: string
  tagline: string
  /** Paragraphs, separated by a blank line. */
  description: string
  engine: string
  dependencies: string[]
  /** Swatch shown on the card and in the detail header. */
  accent: string[]
  /** Roughly how long a navigation takes, in ms. */
  duration: number
  /**
   * What happens either side of the page swapping, for the timeline. `swapAt`
   * is ms at the default settings. The View Transitions ones have no `before`:
   * the browser swaps first and both pages are on screen from the start.
   */
  beats: { before?: string; after: string; swapAt: number }
  usage: string
  notes: string[]
  /** Palette presets, if the transition ships any. */
  swatches?: { name: string; from: string; to: string }[]
  /** Component props, for the API table. */
  props: PropDoc[]
  /** Live knobs, for Customize and the lab harness. */
  controls: Control[]
  /** Settings worth starting from. Only what differs from the defaults. */
  looks: { name: string; values: Record<string, string | number> }[]
  /** State the harness can scrub, if the transition renders from one. */
  scrub?: { key: string; label: string }[]
  /** Shown as a notice on the detail page when a transition needs something. */
  requires?: string
  /** The site whose transition this one started from. Rebuilt from scratch, and credited. */
  inspiredBy?: { name: string; url: string }
  /** false while a transition is still being built. */
  ready: boolean
}

export const transitions: TransitionMeta[] = [
  {
    slug: 'block',
    name: 'Block',
    tagline: 'One flat block shuts over the page and sweeps off, bringing the next one with it.',
    description:
      'One flat block rises out of the bottom corner, stops with a strip of the page still showing, shuts, and is gone in a single sweep to the side.\n\nIt has weight. The page being left is shoved ahead of it as it grows, and the next one is drawn in behind it as it goes, at a part of its speed.\n\nThe block is the colour of the words on the page being left, so nothing new is brought to the screen: black on a white page, white on a black one.',
    engine: 'Native',
    dependencies: [],
    accent: ['#111111', '#f4f1ea', '#8a8a86'],
    duration: 1610,
    beats: { after: 'The block shuts, and sweeps off with the next page behind it', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { BlockTransition } from '@/components/block'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BlockTransition>{children}</BlockTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'words', from: '#f4f1ea', to: '#111111' },
      { name: 'ink', from: '#111111', to: '#3a3a3a' },
      { name: 'paper', from: '#f4f1ea', to: '#d8d3c6' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'from', type: '"right" | "left"', def: '"right"', description: 'The bottom corner it rises from. It sweeps off to the other side.' },
      { name: 'strip', type: 'number', def: '0.1', description: 'How wide the strip is that it leaves before it shuts, as a share of the screen. 0 goes straight through.' },
      { name: 'pull', type: 'number', def: '0.22', description: 'How far the pages are moved by it, as a share of the screen. 0 keeps them still.' },
      { name: 'duration', type: 'number', def: '0.74', description: 'Seconds it takes to cover the page.' },
      { name: 'reveal', type: 'number', def: '0.82', description: 'Seconds the sweep takes.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole run. Above 1 is faster.' },
      { name: 'palette', type: '"words" | "ink" | "paper" | "custom"', def: '"words"', description: '"words" is the colour of the text nearest the middle of the page being left. "custom" applies nothing, leaving --block-fill to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['words', 'ink', 'paper'], def: 'words' },
      { kind: 'select', key: 'from', label: 'From', options: ['right', 'left'], def: 'right' },
      { kind: 'range', key: 'strip', label: 'Strip', min: 0, max: 0.4, step: 0.01, def: 0.1 },
      { kind: 'range', key: 'pull', label: 'Pull', min: 0, max: 0.6, step: 0.02, def: 0.22 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.4, max: 1.8, step: 0.02, def: 0.74 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.4, max: 1.8, step: 0.02, def: 0.82 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Heavy', values: { pull: 0.5, duration: 1.1, reveal: 1.2 } },
      { name: 'Straight through', values: { strip: 0, pull: 0, duration: 0.6, reveal: 0.7 } },
      { name: 'Door ajar', values: { from: 'left', strip: 0.32, duration: 1.2, reveal: 1 } },
    ],
    notes: [
      'With “words” it reads the colour off the page itself, so it follows a theme switch without being told.',
      'It plays on links only. router.push() still changes the page, with no animation.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'Kasper Laigaard', url: 'https://www.kasperlaigaardstudio.com/' },
    ready: true,
  },
  {
    slug: 'corner',
    name: 'Corner',
    tagline: 'The next page slides in whole from the corner you clicked nearest.',
    description:
      'The next page slides in whole from a bottom corner, a few degrees off square, and straightens as it lands. The one it covers is nudged out of its way and goes dim.\n\nIt comes from whichever corner is nearer to the link that was clicked, so the page arrives from where you were looking.',
    engine: 'Native',
    dependencies: [],
    accent: ['#a9a7a2', '#ece9e2', '#101010'],
    duration: 1250,
    beats: { after: 'The next page slides in from the corner and straightens', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { CornerTransition } from '@/components/corner'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CornerTransition>{children}</CornerTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'ash', from: '#a9a7a2', to: '#a9a7a2' },
      { name: 'paper', from: '#ece9e2', to: '#ece9e2' },
      { name: 'ink', from: '#101010', to: '#101010' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'from', type: '"near" | "left" | "right"', def: '"near"', description: 'The corner it comes from. "near" is the one closer to the link that was clicked.' },
      { name: 'tilt', type: 'number', def: '5', description: 'Degrees the next page is off square as it sets out.' },
      { name: 'nudge', type: 'number', def: '0.26', description: 'How far the last page is nudged, as a share of the screen’s width.' },
      { name: 'dim', type: 'number', def: '0.45', description: 'How dark the last page gets, 0 to 1.' },
      { name: 'duration', type: 'number', def: '1.25', description: 'Seconds it takes.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole run. Above 1 is faster.' },
      { name: 'palette', type: '"ash" | "paper" | "ink" | "custom"', def: '"ash"', description: 'What shows where the last page was. "custom" applies no preset, leaving --corner-ground to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['ash', 'paper', 'ink'], def: 'ash' },
      { kind: 'select', key: 'from', label: 'From', options: ['near', 'left', 'right'], def: 'near' },
      { kind: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 20, step: 0.5, def: 5 },
      { kind: 'range', key: 'nudge', label: 'Nudge', min: 0, max: 0.6, step: 0.02, def: 0.26 },
      { kind: 'range', key: 'dim', label: 'Dim', min: 0, max: 0.9, step: 0.05, def: 0.45 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.4, max: 2.4, step: 0.05, def: 1.25 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Dealt', values: { tilt: 16, nudge: 0.1, duration: 1.3 } },
      { name: 'Shoved', values: { palette: 'ink', from: 'right', tilt: 3, nudge: 0.56, dim: 0.2 } },
      { name: 'Square', values: { palette: 'paper', tilt: 0, nudge: 0, dim: 0.6, duration: 0.9 } },
    ],
    notes: [
      'It plays on links only. router.push() still changes the page, with no animation.',
      'A link in the exact middle of the screen brings the page from the left.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'The Line', url: 'https://thelinestudio.com/' },
    ready: true,
  },
  {
    slug: 'swing',
    name: 'Swing',
    tagline: 'The next page swings up on a hinge, and both pages lean with it.',
    description:
      'The next page swings up over this one on a hinge at one side: its edge lifts at the free end first and comes level as it reaches the top. Both pages lean with it, one tipping out as the other tips in, and settle square.\n\nThere is nothing between the pages and no colour of its own. Everything you see is one page or the other.',
    engine: 'Native',
    dependencies: [],
    accent: ['#101010', '#8f8f8f', '#e9e9e9'],
    duration: 1250,
    beats: { after: 'The edge lifts at one end, and the next page swings up behind it', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { SwingTransition } from '@/components/swing'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SwingTransition>{children}</SwingTransition>
      </body>
    </html>
  )
}`,
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'hinge', type: '"right" | "left"', def: '"right"', description: 'Which side the hinge is on. The other end of the edge goes first.' },
      { name: 'lead', type: 'number', def: '0.14', description: 'How far ahead the free end gets, 0 to 0.4 of the run. 0 lifts the edge level.' },
      { name: 'tilt', type: 'number', def: '7', description: 'Degrees the pages lean.' },
      { name: 'zoom', type: 'number', def: '1.3', description: 'How much larger the pages are at their furthest, from 1.15. It is what covers the corners as they lean.' },
      { name: 'dim', type: 'number', def: '0.6', description: 'How dark the last page gets, 0 to 1.' },
      { name: 'duration', type: 'number', def: '1.25', description: 'Seconds it takes.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole run. Above 1 is faster.' },
    ],
    controls: [
      { kind: 'select', key: 'hinge', label: 'Hinge', options: ['right', 'left'], def: 'right' },
      { kind: 'range', key: 'lead', label: 'Lead', min: 0, max: 0.4, step: 0.01, def: 0.14 },
      { kind: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 14, step: 0.5, def: 7 },
      { kind: 'range', key: 'zoom', label: 'Zoom', min: 1.15, max: 1.8, step: 0.05, def: 1.3 },
      { kind: 'range', key: 'dim', label: 'Dim', min: 0, max: 0.95, step: 0.05, def: 0.6 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.5, max: 2.6, step: 0.05, def: 1.25 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Level', values: { lead: 0, tilt: 0, dim: 0.75 } },
      { name: 'Barn door', values: { hinge: 'left', lead: 0.32, tilt: 10, zoom: 1.5, duration: 1.7 } },
      { name: 'Brisk', values: { lead: 0.06, tilt: 3, zoom: 1.15, duration: 0.8 } },
    ],
    notes: [
      'It plays on links only. router.push() still changes the page, with no animation.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'Exo Ape', url: 'https://www.exoape.com/' },
    ready: true,
  },
  {
    slug: 'steps',
    name: 'Steps',
    tagline: 'The next page comes down in columns, and its edge is a staircase.',
    description:
      'The next page comes down over this one in columns, each a moment behind its neighbour, so its edge is a staircase that forms, travels and flattens out.\n\nThere is nothing between the two pages: the staircase is the edge of the next one, and the last one gives way a little underneath it.',
    engine: 'Native',
    dependencies: [],
    accent: ['#111111', '#9a9a96', '#f1efe9'],
    duration: 1200,
    beats: { after: 'The staircase comes down, and the next page is behind it', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { StepsTransition } from '@/components/steps'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StepsTransition>{children}</StepsTransition>
      </body>
    </html>
  )
}`,
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'steps', type: 'number', def: '12', description: 'How many columns the edge is cut into, 2 to 40.' },
      { name: 'shape', type: '"stairs" | "arch" | "valley" | "scatter"', def: '"stairs"', description: 'The order they fall in: one side first, the middle first, the sides first, or none at all.' },
      { name: 'from', type: '"top" | "bottom" | "left" | "right"', def: '"top"', description: 'Which side the next page comes from.' },
      { name: 'duration', type: 'number', def: '0.85', description: 'Seconds each column takes to cross.' },
      { name: 'spread', type: 'number', def: '0.35', description: 'Seconds between the first column setting off and the last. More is a taller staircase.' },
      { name: 'drift', type: 'number', def: '0.1', description: 'How far the two pages give way, as a share of the screen. 0 keeps them still.' },
      { name: 'dim', type: 'number', def: '0.35', description: 'How dark the last page gets, 0 to 1.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole run. Above 1 is faster.' },
    ],
    controls: [
      { kind: 'select', key: 'shape', label: 'Shape', options: ['stairs', 'arch', 'valley', 'scatter'], def: 'stairs' },
      { kind: 'select', key: 'from', label: 'From', options: ['top', 'bottom', 'left', 'right'], def: 'top' },
      { kind: 'range', key: 'steps', label: 'Steps', min: 2, max: 40, step: 1, def: 12 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.4, max: 2, step: 0.05, def: 0.85 },
      { kind: 'range', key: 'spread', label: 'Spread', min: 0, max: 1, step: 0.05, def: 0.35 },
      { kind: 'range', key: 'drift', label: 'Drift', min: 0, max: 0.3, step: 0.01, def: 0.1 },
      { kind: 'range', key: 'dim', label: 'Dim', min: 0, max: 0.9, step: 0.05, def: 0.35 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Arch', values: { shape: 'arch', from: 'bottom', steps: 24, spread: 0.45 } },
      { name: 'Grand', values: { steps: 5, duration: 1.1, spread: 0.6 } },
      { name: 'Keys', values: { shape: 'scatter', steps: 18, spread: 0.6, drift: 0.04 } },
    ],
    notes: [
      'It plays on links only. router.push() still changes the page, with no animation.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'OHO Design', url: 'https://ohodesign.ch/' },
    ready: true,
  },
  {
    slug: 'folder',
    name: 'Folder',
    tagline: 'The page is filed away under its own name, and the next one lands in front.',
    description:
      'The page turns out to be the top sheet of a folder. It shrinks into a row of them with its name on the tab, and the next page is tossed up from below as another folder, tilted, straightening as it lands in front.\n\nThe last page is never thrown away. It stands in the row with its name showing until the next one covers it.\n\nBoth pages and every folder are on screen at once, so nothing waits for anything else: the next page sets off while the last one is still shrinking.',
    engine: 'Native',
    dependencies: [],
    accent: ['#3b2f2a', '#e6bd6e', '#f3d793'],
    duration: 1280,
    beats: { after: 'The page is filed, and the next one lands in front', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { FolderTransition } from '@/components/folder'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <FolderTransition>{children}</FolderTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'manila', from: '#3b2f2a', to: '#f3d793' },
      { name: 'stationery', from: '#f0dfe0', to: '#ffd84d' },
      { name: 'blueprint', from: '#0f2350', to: '#7fb0ff' },
      { name: 'graphite', from: '#1b1b1b', to: '#e9e9e9' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'label', type: '(path: string) => string', def: 'the last part of the path', description: 'What a page’s tab says. /our-work becomes “Our work”, and the front page is “Home”. Has to be passed from a client component.' },
      { name: 'tilt', type: 'number', def: '14', description: 'Degrees the next page is tilted as it comes up. Below 0 leans it the other way.' },
      { name: 'size', type: 'number', def: '0.8', description: 'How small the page gets when it is filed, as a share of the screen.' },
      { name: 'files', type: 'number', def: '2', description: 'Folders already standing behind it, 0 to 3.' },
      { name: 'duration', type: 'number', def: '0.6', description: 'Seconds the page takes to be filed.' },
      { name: 'reveal', type: 'number', def: '0.95', description: 'Seconds the next page takes to come up and settle. It sets off while the last one is still shrinking.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole run. Above 1 is faster.' },
      { name: 'palette', type: '"manila" | "stationery" | "blueprint" | "graphite" | "custom"', def: '"manila"', description: 'The desk and the card. "custom" applies no preset, leaving --folder-desk, --folder-last, --folder-next, --folder-1 to 3 and --folder-ink to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['manila', 'stationery', 'blueprint', 'graphite'], def: 'manila' },
      { kind: 'range', key: 'tilt', label: 'Tilt', min: -30, max: 30, step: 1, def: 14 },
      { kind: 'range', key: 'size', label: 'Size', min: 0.6, max: 0.92, step: 0.01, def: 0.8 },
      { kind: 'range', key: 'files', label: 'Files', min: 0, max: 3, step: 1, def: 2 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.4, step: 0.05, def: 0.6 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.4, max: 2, step: 0.05, def: 0.95 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Neat', values: { tilt: 0, files: 3, size: 0.74 } },
      { name: 'Tossed', values: { palette: 'stationery', tilt: -26, reveal: 1.3 } },
      { name: 'Quick', values: { palette: 'graphite', tilt: 6, files: 0, size: 0.9, duration: 0.4, reveal: 0.65 } },
    ],
    notes: [
      'A tab is a real element, so its name is set in your own typeface.',
      'It plays on links only. router.push() still changes the page, with no animation.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'Neue Academy', url: 'https://www.theneue.academy/' },
    ready: true,
  },
  {
    slug: 'light',
    name: 'Light',
    tagline: 'A shadow swings across the page, and swings on to bring in the next one.',
    description:
      'A shadow swings across the page and leaves it in the dark, with two streams of light low on the screen. The route swaps while they drift. Then they sink out of sight, and the next page comes up from where they went, as the shadow swings on the same way round.\n\nThe edge turns the whole time, the way one goes round a room in a day. It is sharper near what it turns about and softer further out, as a real one is.\n\nIt is one small fragment shader on a canvas, with no library to run it. There is a little grain in the light, crisp and moving like film, and none in the dark.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#12141d', '#4d80ff', '#ffeedb'],
    duration: 2000,
    beats: { before: 'The shadow crosses, and it goes dark', after: 'The light sinks, and the next page comes up', swapAt: 550 },
    usage: `import { LightTransition } from '@/components/light'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LightTransition>{children}</LightTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'dusk', from: '#12141d', to: '#4d80ff' },
      { name: 'ember', from: '#17100e', to: '#ff7a3d' },
      { name: 'aurora', from: '#0c1716', to: '#2fd6a3' },
      { name: 'dawn', from: '#eceaf0', to: '#ffd9bf' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'angle', type: 'number', def: '45', description: 'Which way the shadow comes across, in degrees up from flat. 0 crosses left to right, 90 rises from the foot.' },
      { name: 'turn', type: 'number', def: '55', description: 'Degrees the edge turns on the way out, and as many again on the way in. Below 0 turns it the other way round; 0 keeps it straight.' },
      { name: 'softness', type: 'number', def: '0.17', description: 'How blurred the edge is at its middle, as a share of the screen’s height.' },
      { name: 'streams', type: 'number', def: '1', description: 'How bright the streams are, 0 to 1.5. 0 leaves only the dark.' },
      { name: 'grain', type: 'number', def: '0.35', description: 'How grainy the light is, 0 to 1. The dark stays clean.' },
      { name: 'glow', type: 'number', def: '0', description: 'How much light there is along the edge as the next page comes in, 0 to 1. 0 leaves the edge clean.' },
      { name: 'duration', type: 'number', def: '0.55', description: 'Seconds the edge takes to cross the page being left.' },
      { name: 'hold', type: 'number', def: '0.15', description: 'Seconds in the dark before the next page starts to show. The route swaps during this beat.' },
      { name: 'reveal', type: 'number', def: '1.3', description: 'Seconds the edge takes to bring in the next page.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'palette', type: '"dusk" | "ember" | "aurora" | "dawn" | "custom"', def: '"dusk"', description: 'The dark and the light. "custom" applies no preset, leaving --light-ground, --light-cool, --light-deep and --light-pale to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['dusk', 'ember', 'aurora', 'dawn'], def: 'dusk' },
      { kind: 'range', key: 'angle', label: 'Angle', min: 0, max: 90, step: 1, def: 45 },
      { kind: 'range', key: 'turn', label: 'Turn', min: -90, max: 90, step: 1, def: 55 },
      { kind: 'range', key: 'softness', label: 'Softness', min: 0.02, max: 0.5, step: 0.01, def: 0.17 },
      { kind: 'range', key: 'streams', label: 'Streams', min: 0, max: 1.5, step: 0.05, def: 1 },
      { kind: 'range', key: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, def: 0.35 },
      { kind: 'range', key: 'glow', label: 'Glow', min: 0, max: 1, step: 0.05, def: 0 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.5, step: 0.05, def: 0.55 },
      { kind: 'range', key: 'hold', label: 'Hold', min: 0, max: 1.2, step: 0.05, def: 0.15 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.4, max: 2.4, step: 0.05, def: 1.3 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Slow dawn', values: { palette: 'dawn', angle: 90, turn: 0, softness: 0.34, duration: 0.8, reveal: 1.7 } },
      { name: 'Northern', values: { palette: 'aurora', turn: -60, streams: 1.3, softness: 0.26, hold: 0.4, glow: 0.8 } },
      { name: 'Lights out', values: { streams: 0, angle: 0, turn: 20, softness: 0.3 } },
    ],
    notes: [
      'No three.js. It is a page of shader and a few lines of WebGL. Where there is no WebGL, the page simply changes.',
      'It draws at most 1.7 million pixels, whatever the screen, so a 4K monitor costs no more than a laptop.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'Prism', url: 'https://prismscience.org/' },
    ready: true,
  },
  {
    slug: 'bands',
    name: 'Bands',
    tagline: 'Stripes drop over the page, and the next page is the last of them.',
    description:
      'Stripes of colour drop over the page one behind the other, and the next page is the last of them. Nothing goes blank and nothing is rewound: it is one sweep from the first page to the second.\n\nEach edge hangs like cloth. The sag deepens as the stripe gathers speed and comes out of it as it lands.\n\nThe first stripes snap. Each one after is given a little longer and a softer curve, so by the time the page arrives it is not in a hurry.',
    engine: 'Native',
    dependencies: [],
    accent: ['#5b2a86', '#ff6fb5', '#ffd23f'],
    duration: 1700,
    beats: { after: 'The stripes fall, and the page falls in behind them', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { BandsTransition } from '@/components/bands'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BandsTransition>{children}</BandsTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'orchard', from: '#ff6fb5', to: '#2bb673' },
      { name: 'pool', from: '#1f6feb', to: '#a5ecff' },
      { name: 'embers', from: '#9c1636', to: '#ffb02e' },
      { name: 'mono', from: '#0b0b0b', to: '#b9b9b9' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'stripes', type: 'number', def: '5', description: 'How many stripes go ahead of the page, 1 to 5.' },
      { name: 'sag', type: 'number', def: '0.1', description: 'How far the edges hang, as a share of the width they hang across. 0 is straight.' },
      { name: 'drape', type: 'number', def: '0.5', description: 'How much the sag follows the speed, 0 to 1. 0 keeps every edge the same shape.' },
      { name: 'stagger', type: 'number', def: '0.09', description: 'Seconds between one stripe setting off and the next.' },
      { name: 'duration', type: 'number', def: '0.875', description: 'Seconds the first stripe takes to cross.' },
      { name: 'reveal', type: 'number', def: '1.25', description: 'Seconds the page takes to cross, last of all. The stripes between are shared out from one to the other.' },
      { name: 'from', type: '"top" | "bottom" | "left" | "right"', def: '"top"', description: 'The side they come from.' },
      { name: 'speed', type: 'number', def: '1', description: 'Divides all the times. Above 1 is faster.' },
      { name: 'palette', type: '"orchard" | "pool" | "embers" | "mono" | "custom"', def: '"orchard"', description: 'Stripe colours. "custom" applies no preset, leaving --bands-1 to --bands-5 to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['orchard', 'pool', 'embers', 'mono'], def: 'orchard' },
      { kind: 'select', key: 'from', label: 'From', options: ['top', 'bottom', 'left', 'right'], def: 'top' },
      { kind: 'range', key: 'stripes', label: 'Stripes', min: 1, max: 5, step: 1, def: 5 },
      { kind: 'range', key: 'sag', label: 'Sag', min: 0, max: 0.3, step: 0.01, def: 0.1 },
      { kind: 'range', key: 'drape', label: 'Drape', min: 0, max: 1, step: 0.05, def: 0.5 },
      { kind: 'range', key: 'stagger', label: 'Stagger', min: 0.02, max: 0.3, step: 0.01, def: 0.09 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.4, max: 2, step: 0.025, def: 0.875 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.5, max: 2.5, step: 0.05, def: 1.25 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Deep end', values: { palette: 'pool', from: 'bottom', sag: 0.16, drape: 0.8, stagger: 0.12, reveal: 1.4 } },
      { name: 'Three ribbons', values: { palette: 'embers', from: 'left', stripes: 3, sag: 0.06, stagger: 0.18, duration: 1, reveal: 1.35 } },
      { name: 'Ruler', values: { palette: 'mono', sag: 0, stagger: 0.07 } },
    ],
    notes: [
      'There is no empty screen in the middle. The browser holds both pages at once, so the next one can follow straight on behind the colour.',
      'No dependencies. The stripes are gradients and the pages are clipped to their edges, a frame at a time.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'SweetTape', url: 'https://sweet-tape.com/' },
    ready: true,
  },
  {
    slug: 'cutout',
    name: 'Cutout',
    tagline: 'The page is cut to a shape and tossed. The next one tumbles in as another.',
    description:
      'The page is cut down to a shape, turning as it goes, and the piece is tossed off the top like a card, end over end. The next page tumbles up from the bottom as a different shape and does the same thing backwards: unwinding as it opens, and gliding into the edges until there is no shape left.\n\nThe cut closes and turns over a page that stays where it is, at the size it was, so what is on it can be read until it is thrown.\n\nEach outline is measured against the screen at the moment of the click, to find the size at which it holds the whole page. That is why a shape of your own works as well as the ones it comes with.',
    engine: 'Native',
    dependencies: [],
    accent: ['#b79bff', '#ff5a36', '#cde04a'],
    duration: 1970,
    beats: { after: 'One piece is tossed off, the next unwinds and opens', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { CutoutTransition } from '@/components/cutout'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CutoutTransition>{children}</CutoutTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'lilac', from: '#b79bff', to: '#cdb9ff' },
      { name: 'poppy', from: '#ff5a36', to: '#ff7d5f' },
      { name: 'lime', from: '#cde04a', to: '#dcea7c' },
      { name: 'ink', from: '#121212', to: '#2e2e2e' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'out', type: '"mixed" | "keyhole" | "ticket" | "flower" | "heart" | points', def: '"mixed"', description: 'What the page is cut to on its way out. "mixed" picks one each time. Or a list of points around 0,0, for a shape of your own.' },
      { name: 'into', type: '"mixed" | "keyhole" | "ticket" | "flower" | "heart" | points', def: '"mixed"', description: 'What the next page arrives as. "mixed" never picks the one that is leaving.' },
      { name: 'size', type: 'number', def: '0.52', description: 'How big the piece is once it has been cut, as a share of the screen’s shorter side.' },
      { name: 'spin', type: 'number', def: '90', description: 'Degrees the leaving piece has turned by the time it is gone. The next one unwinds as far.' },
      { name: 'flip', type: 'number', def: '180', description: 'Degrees each piece tumbles, end over end, on its way off and on. 0 keeps them flat.' },
      { name: 'drift', type: '"up" | "down" | "left" | "right"', def: '"up"', description: 'Which way the piece is thrown. The next page comes from the opposite side.' },
      { name: 'duration', type: 'number', def: '0.65', description: 'Seconds the page takes to be cut and thrown.' },
      { name: 'reveal', type: 'number', def: '1.45', description: 'Seconds the next page takes to arrive and open. It starts while the last piece is still leaving.' },
      { name: 'speed', type: 'number', def: '1', description: 'Divides the duration. Above 1 is faster.' },
      { name: 'palette', type: '"lilac" | "poppy" | "lime" | "ink" | "custom"', def: '"lilac"', description: 'The colour behind the pieces. "custom" applies no preset, leaving --cutout-ground to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['lilac', 'poppy', 'lime', 'ink'], def: 'lilac' },
      { kind: 'select', key: 'out', label: 'Leaves as', options: ['mixed', 'keyhole', 'ticket', 'flower', 'heart'], def: 'mixed' },
      { kind: 'select', key: 'into', label: 'Arrives as', options: ['mixed', 'keyhole', 'ticket', 'flower', 'heart'], def: 'mixed' },
      { kind: 'select', key: 'drift', label: 'Thrown', options: ['up', 'down', 'left', 'right'], def: 'up' },
      { kind: 'range', key: 'size', label: 'Size', min: 0.2, max: 0.9, step: 0.02, def: 0.52 },
      { kind: 'range', key: 'spin', label: 'Spin', min: -360, max: 360, step: 10, def: 90 },
      { kind: 'range', key: 'flip', label: 'Flip', min: -540, max: 540, step: 20, def: 180 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.5, step: 0.05, def: 0.65 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.8, max: 3, step: 0.05, def: 1.45 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Peephole', values: { palette: 'ink', out: 'keyhole', into: 'keyhole', spin: 0, flip: 0, size: 0.6, duration: 0.8, reveal: 1.7 } },
      { name: 'Bouquet', values: { palette: 'poppy', out: 'flower', into: 'flower', spin: 180, flip: 0, reveal: 1.7 } },
      { name: 'Box office', values: { palette: 'lime', out: 'ticket', into: 'ticket', drift: 'left', spin: -20, size: 0.6, duration: 0.95, reveal: 1.85 } },
    ],
    notes: [
      'It can be your own logo. Give out and into a list of points around 0,0 and the page is cut to it. The outline has to be one that could be drawn from its centre without crossing itself.',
      'No dependencies. The outlines are worked out at the click and run through the Web Animations API.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'The Rechabite', url: 'https://therechabite.com.au/' },
    ready: true,
  },
  {
    slug: 'burst',
    name: 'Burst',
    tagline: 'A star closes on the page, then goes off on the next one.',
    description:
      'The page is seen through a star that flies in, hangs for a moment filling the screen, then snaps shut to a spark, turning the whole time. The route swaps behind it. Then the spark goes off: out to the same size, a moment to hang, and off the edges to leave the next page.\n\nEvery ring is the whole screen with a star cut out of it, painted smallest hole first, so there are no seams between the bands to line up. Each half of the move is two curves that meet at a standstill, one slowing down and one speeding up, and the turn rides the same curves, so size and spin come to rest together.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#ffb400', '#ff3d81', '#6a4cff'],
    duration: 2570,
    beats: { before: 'The star closes to a spark', after: 'The spark goes off', swapAt: 850 },
    usage: `import { BurstTransition } from '@/components/burst'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BurstTransition>{children}</BurstTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'fiesta', from: '#ffb400', to: '#ff3d81' },
      { name: 'sherbet', from: '#ff9ec4', to: '#8be0c8' },
      { name: 'lagoon', from: '#5ee0c1', to: '#0b4f6c' },
      { name: 'mono', from: '#ffffff', to: '#3a3a3a' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'points', type: 'number', def: '8', description: 'How many points the star has. 4 at the least.' },
      { name: 'depth', type: 'number', def: '0.62', description: 'How deep the notches between the points cut, 0 to 0.8. 0 is nearly a circle.' },
      { name: 'wild', type: 'number', def: '0', description: 'How uneven the points are, 0 to 1. 0 is a drawn star, 1 is a comic-book bang, drawn fresh every time.' },
      { name: 'size', type: 'number', def: '0.64', description: 'How big the star is where it hangs, as a share of the screen’s shorter side.' },
      { name: 'bands', type: 'number', def: '0.84', description: 'Thickness of each band of colour, as a share of the star’s own size.' },
      { name: 'spin', type: 'number', def: '180', description: 'Degrees the star turns while it closes, and again while it opens.' },
      { name: 'twist', type: 'number', def: '0', description: 'Degrees each ring is turned from the one inside it.' },
      { name: 'from', type: '"center" | "click"', def: '"center"', description: 'Where the star closes to: the middle of the screen, or wherever was clicked.' },
      { name: 'duration', type: 'number', def: '0.85', description: 'Seconds the star takes to close.' },
      { name: 'reveal', type: 'number', def: '1', description: 'Seconds the next page takes to arrive, once the star has opened to its full size.' },
      { name: 'hold', type: 'number', def: '0.12', description: 'Seconds the spark sits before it goes off. The route swaps during this beat.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'palette', type: '"fiesta" | "sherbet" | "lagoon" | "mono" | "custom"', def: '"fiesta"', description: 'Ring and ground colours. "custom" applies no preset, leaving --burst-ring-1 to 4 and --burst-ground to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['fiesta', 'sherbet', 'lagoon', 'mono'], def: 'fiesta' },
      { kind: 'range', key: 'points', label: 'Points', min: 4, max: 24, step: 1, def: 8 },
      { kind: 'range', key: 'depth', label: 'Depth', min: 0, max: 0.8, step: 0.02, def: 0.62 },
      { kind: 'range', key: 'wild', label: 'Wild', min: 0, max: 1, step: 0.05, def: 0 },
      { kind: 'range', key: 'size', label: 'Size', min: 0.2, max: 1.2, step: 0.02, def: 0.64 },
      { kind: 'range', key: 'bands', label: 'Bands', min: 0.1, max: 2, step: 0.02, def: 0.84 },
      { kind: 'range', key: 'spin', label: 'Spin', min: -360, max: 360, step: 10, def: 180 },
      { kind: 'range', key: 'twist', label: 'Twist', min: -30, max: 30, step: 1, def: 0 },
      { kind: 'select', key: 'from', label: 'Closes to', options: ['center', 'click'], def: 'center' },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.8, step: 0.05, def: 0.85 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.3, max: 2, step: 0.05, def: 1 },
      { kind: 'range', key: 'hold', label: 'Hold', min: 0, max: 0.6, step: 0.02, def: 0.12 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Kaleidoscope', values: { palette: 'lagoon', points: 6, depth: 0.4, bands: 0.6, spin: 240, twist: 12, duration: 1.1, reveal: 1.2 } },
      { name: 'Four points', values: { palette: 'mono', points: 4, depth: 0.74, size: 0.9, bands: 0.5, spin: 270 } },
    ],
    notes: [
      'You see the page the whole way down. Nothing goes dark first: the star closes over the page itself, and opens on the next one.',
      'It can close to wherever was clicked. Set from to "click" and the star ends on the link, then goes off from the same place.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    inspiredBy: { name: 'Design Bomb', url: 'https://www.designbomb.it/' },
    ready: true,
  },
  {
    slug: 'tear',
    name: 'Tear',
    tagline: 'A sheet of paper comes down over the page and is torn in two.',
    description:
      'A sheet of paper is lowered over the page, the route swaps behind it, and the sheet is torn in two: a jagged seam races down from the top while the halves are pulled apart, then they come free and fall out of frame.\n\nThe paper is a real cloth simulation \u2014 a grid of particles joined by constraints, stepped at a fixed 120Hz, with gravity, a little air lift so it billows as it drops, and the page as a wall it cannot pass behind.\n\nThe tear is a row of links between two cloths cut one by one; the fluttering edge, the wedge opening at the top and the halves curling as they fall all come out of the simulation rather than being drawn.\n\nRendered with three.js as a lit, smooth-shaded mesh: warm textured art paper, its tooth in a generated normal map, catching a raking light, with a soft shadow cast onto the page. The one transition in the library that carries a real dependency for its drawing.',
    engine: 'GSAP + three',
    dependencies: ['gsap', 'next-transition-router', 'three'],
    accent: ['#f1ede4', '#c9a26b', '#2a2723'],
    duration: 2650,
    beats: { before: 'The sheet comes down', after: 'It tears and falls away', swapAt: 800 },
    usage: `import { TearTransition } from '@/components/tear'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <TearTransition>{children}</TearTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'chalk', from: '#f1ede4', to: '#ffffff' },
      { name: 'kraft', from: '#c9a26b', to: '#efdfc2' },
      { name: 'newsprint', from: '#d9d6cf', to: '#f7f5f0' },
      { name: 'ink', from: '#1c1b1a', to: '#3a3835' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '\u2014', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'cols', type: 'number', def: '32', description: 'Particles across the sheet. Rows follow from the aspect ratio. More is finer and costlier.' },
      { name: 'stiffness', type: 'number', def: '0.8', description: 'How much the paper resists bending, 0.2 to 1. Low is cloth, high is card.' },
      { name: 'gravity', type: 'number', def: '2.4', description: 'Gravity, in screen heights per second squared. Decides how fast the halves fall away.' },
      { name: 'pull', type: 'number', def: '0.5', description: 'How fast the halves are pulled apart, in screen widths per second.' },
      { name: 'jag', type: 'number', def: '0.6', description: 'How often the seam jogs sideways as it runs down, 0 to 1.' },
      { name: 'duration', type: 'number', def: '0.35', description: 'Seconds the tear takes to run from top to bottom.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole thing. Above 1 is faster.' },
      { name: 'paper', type: '"chalk" | "kraft" | "newsprint" | "ink" | "page" | "custom"', def: '"chalk"', description: 'Paper colour. "page" takes the current page\u2019s background, so it is the page itself that tears. "custom" applies no preset, leaving --tear-paper and --tear-fibre to you.' },
      { name: 'quality', type: '"auto" | "high" | "low"', def: '"auto"', description: '"low" drops the shadow, the bump and some of the mesh for weaker devices. "auto" picks by device.' },
    ],
    controls: [
      { kind: 'select', key: 'paper', label: 'Paper', options: ['chalk', 'kraft', 'newsprint', 'ink', 'page'], def: 'chalk' },
      { kind: 'select', key: 'quality', label: 'Quality', options: ['auto', 'high', 'low'], def: 'auto', fresh: true },
      { kind: 'range', key: 'cols', label: 'Particles across', min: 12, max: 48, step: 2, def: 32 },
      { kind: 'range', key: 'stiffness', label: 'Stiffness', min: 0.2, max: 1, step: 0.05, def: 0.8 },
      { kind: 'range', key: 'gravity', label: 'Gravity', min: 0.8, max: 6, step: 0.2, def: 2.4 },
      { kind: 'range', key: 'pull', label: 'Pull', min: 0, max: 1.5, step: 0.05, def: 0.5 },
      { kind: 'range', key: 'jag', label: 'Jag', min: 0, max: 1, step: 0.05, def: 0.6 },
      { kind: 'range', key: 'duration', label: 'Tear duration', min: 0.15, max: 1, step: 0.05, def: 0.35 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Slow and heavy', values: { paper: 'kraft', stiffness: 1, gravity: 1.2, duration: 0.8, speed: 0.8 } },
      { name: 'Old letter', values: { paper: 'newsprint', stiffness: 0.4, jag: 0.9 } },
      { name: 'Rip it', values: { gravity: 5, pull: 1.2, duration: 0.15, speed: 1.4 } },
    ],
    notes: [
      'A real simulation, not keyframes: the physics runs at a fixed 120Hz whatever the display rate, so it looks the same at 60 and 120Hz.',
      'No two tears are alike. The seam, which half comes free first, how hard each side is pulled and the gust that carries the pieces off are drawn fresh for every navigation.',
      'The seam starts above where you clicked and leans towards that point on its way down, and the tear catches and rips in fits the way paper does.',
      'Paper keeps its creases: once torn, a fold does not spring back out.',
      'Adds roughly 130KB gzipped, for three.js. It is the only transition that costs that, and the WebGL context is created while the page is idle so the first navigation does not pay for it.',
      'Browser back and forward are not animated \u2014 history navigation snaps.',
    ],
    ready: true,
  },
  {
    slug: 'spaces',
    name: 'Spaces',
    tagline: 'The pages slide across as one strip, the way macOS switches desktops.',
    description:
      'The two pages are one rigid strip with a thin gap between them, and the strip slides across on a spring: fast out of the gate, a long soft landing, no overshoot unless you ask for one.\n\nAs it starts to move both pages lift off the surface a little and cast a shadow onto the backdrop, and they settle back down as they land.\n\nDirection comes from where you are going \u2014 give it the order of your routes and a page further along slides in from the right, a page further back from the left, as though they really were laid out in a row.\n\nZero dependencies: the browser runs it off the stylesheet, and the spring is written as a CSS linear() easing before the snapshot is taken.',
    engine: 'Native',
    dependencies: [],
    accent: ['#0d0d10', '#e4dccb', '#c6d5de'],
    duration: 550,
    beats: { after: 'The strip slides across and lands', swapAt: 0 },
    requires:
      'The View Transitions API \u2014 Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { SpacesTransition } from '@/components/spaces'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SpacesTransition routes={['/', '/work', '/about']}>{children}</SpacesTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'dark', from: '#0d0d10', to: '#2a2a30' },
      { name: 'light', from: '#e8e5de', to: '#cfcabf' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '\u2014', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'routes', type: 'string[]', def: '[]', description: 'Your routes in order, left to right. A navigation to a route further along slides left; further back slides right. Nested paths belong to their nearest listed ancestor.' },
      { name: 'direction', type: '"left" | "right"', def: '"left"', description: 'Which way the pages travel when the destination is not in routes.' },
      { name: 'duration', type: 'number', def: '0.55', description: 'Seconds the switch takes, landing included. Most of the distance is covered in the first third; the rest is the landing.' },
      { name: 'speed', type: 'number', def: '1', description: 'Divides the duration. Above 1 is faster.' },
      { name: 'gap', type: 'number', def: '12', description: 'Space between the two pages while they travel, in px.' },
      { name: 'lift', type: 'number', def: '4', description: 'How far the pages shrink while in flight, in percent. 0 keeps them flat on the surface.' },
      { name: 'parallax', type: 'number', def: '0', description: 'How far short of the full distance the outgoing page travels, 0 to 1. Above 0 it is overtaken rather than carried, and the gap goes.' },
      { name: 'bounce', type: 'number', def: '0', description: 'Overshoot on landing, 0 to 0.4. 0 is critically damped, the way macOS does it.' },
      { name: 'radius', type: 'number', def: '16', description: 'Corner radius the pages take on while lifted, in px. They square up as they land.' },
      { name: 'bank', type: 'number', def: '5', description: 'Degrees each page leans into the direction of travel while in flight, about its own centre.' },
      { name: 'lag', type: 'number', def: '16', description: 'Milliseconds the incoming page trails the outgoing one. Both travel the full distance, so the gap opens at launch and closes on landing.' },
      { name: 'backdrop', type: '"dark" | "light" | "custom"', def: '"dark"', description: 'What shows in the gap and around the lifted pages, with a soft light that moves at a fraction of their speed. "custom" leaves --spaces-backdrop and --spaces-glow to you.' },
    ],
    controls: [
      { kind: 'select', key: 'backdrop', label: 'Backdrop', options: ['dark', 'light'], def: 'dark' },
      { kind: 'select', key: 'direction', label: 'Fallback direction', options: ['left', 'right'], def: 'left' },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.25, max: 1.2, step: 0.05, def: 0.55 },
      { kind: 'range', key: 'gap', label: 'Gap', min: 0, max: 48, step: 2, def: 12 },
      { kind: 'range', key: 'lift', label: 'Lift', min: 0, max: 10, step: 0.5, def: 4 },
      { kind: 'range', key: 'parallax', label: 'Parallax', min: 0, max: 1, step: 0.05, def: 0 },
      { kind: 'range', key: 'bounce', label: 'Bounce', min: 0, max: 0.4, step: 0.02, def: 0 },
      { kind: 'range', key: 'radius', label: 'Radius', min: 0, max: 40, step: 2, def: 16 },
      { kind: 'range', key: 'bank', label: 'Bank', min: 0, max: 12, step: 0.5, def: 5 },
      { kind: 'range', key: 'lag', label: 'Lag', min: 0, max: 80, step: 4, def: 16 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Flat', values: { gap: 0, lift: 0, radius: 0, bank: 0, lag: 0 } },
      { name: 'Springy', values: { bounce: 0.28, duration: 0.8, lift: 6 } },
      { name: 'Film strip', values: { gap: 40, lift: 2, radius: 4, bank: 0, duration: 0.7 } },
    ],
    notes: [
      'No dependencies and no JavaScript animating anything. The direction, gap, lift and spring are written as custom properties once per navigation and the stylesheet does the rest.',
      'The spring is a real damped spring, simulated and written out as a CSS linear() easing, not a bezier approximation.',
      'The preview knows its two pages are in a row, so page two arrives from the right and home from the left.',
      'Browser back and forward are not animated \u2014 history navigation snaps.',
    ],
    ready: true,
  },
  {
    slug: 'bang',
    name: 'Bang',
    tagline: 'The page dives into whatever you pressed, and the next one explodes out of it.',
    description:
      'A comic-book explosion, set off by the press. The page is seen through a star that gathers itself up, swells, and dives into the link. For a beat nothing moves at all. Then it goes off, and the page inside the star is the next one.\n\nEverything is weighed towards that one hit. The way in is quiet, and the shake, the smoke and the speed lines all belong to the explosion. The points of the star get there before the rest of it does, and it leaves a few flecks of ink behind on the way out.\n\nThe ink is redrawn twelve times a second, the way a cartoon is, while the move itself runs as fast as the screen does. Turn on the word for BANG! across the front of it, or the same thing in Japanese.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#1e7fe0', '#ffd21f', '#f03226'],
    duration: 1770,
    beats: { before: 'The star dives into the press', after: 'It goes off on the next page', swapAt: 600 },
    usage: `import { BangTransition } from '@/components/bang'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BangTransition>{children}</BangTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'pop', from: '#1e7fe0', to: '#ffd21f' },
      { name: 'red', from: '#e63a2e', to: '#fff0d2' },
      { name: 'manga', from: '#ffffff', to: '#15110f' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'word', type: '"none" | "bang" | "dokan"', def: '"none"', description: 'Lettering over the explosion. "dokan" is ドカン！, the same word in manga.' },
      { name: 'from', type: '"click" | "center"', def: '"click"', description: 'Where it goes off: wherever was pressed, or the middle of the screen.' },
      { name: 'points', type: 'number', def: '15', description: 'How many points the star has, 8 to 28.' },
      { name: 'size', type: 'number', def: '0.4', description: 'How big the star is where it hangs, as a share of the screen’s shorter side.' },
      { name: 'smoke', type: 'number', def: '5', description: 'Clouds of smoke thrown out by the hit, 0 to 5.' },
      { name: 'shake', type: 'number', def: '1', description: 'How hard the hit shakes the drawing. 0 is not at all.' },
      { name: 'duration', type: 'number', def: '0.6', description: 'Seconds the page takes to be gathered up.' },
      { name: 'freeze', type: 'number', def: '0.1', description: 'Seconds nothing moves before it goes off. The route swaps just before this.' },
      { name: 'hold', type: 'number', def: '0.3', description: 'Seconds the star hangs with the next page in it. A word adds a little to this, so it can be read.' },
      { name: 'reveal', type: 'number', def: '0.38', description: 'Seconds the star takes to open to the whole screen.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'palette', type: '"pop" | "red" | "manga" | "custom"', def: '"pop"', description: 'Colours. "custom" applies no preset, leaving --bang-ink, ground, dot, band, tint, face and shine to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['pop', 'red', 'manga'], def: 'pop' },
      { kind: 'select', key: 'word', label: 'Word', options: ['none', 'bang', 'dokan'], def: 'none' },
      { kind: 'select', key: 'from', label: 'Goes off at', options: ['click', 'center'], def: 'click' },
      { kind: 'range', key: 'points', label: 'Points', min: 8, max: 28, step: 1, def: 15 },
      { kind: 'range', key: 'size', label: 'Size', min: 0.2, max: 0.7, step: 0.02, def: 0.4 },
      { kind: 'range', key: 'smoke', label: 'Smoke', min: 0, max: 5, step: 1, def: 5 },
      { kind: 'range', key: 'shake', label: 'Shake', min: 0, max: 2.5, step: 0.1, def: 1 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.4, step: 0.05, def: 0.6 },
      { kind: 'range', key: 'freeze', label: 'Freeze', min: 0, max: 0.5, step: 0.02, def: 0.1 },
      { kind: 'range', key: 'hold', label: 'Hold', min: 0.1, max: 1, step: 0.05, def: 0.3 },
      { kind: 'range', key: 'reveal', label: 'Reveal', min: 0.2, max: 1.2, step: 0.02, def: 0.38 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Say it', values: { word: 'bang' } },
      { name: 'Manga', values: { palette: 'manga', word: 'dokan' } },
      { name: 'Red alert', values: { palette: 'red', points: 22, shake: 1.8, freeze: 0.2 } },
    ],
    notes: [
      'It goes off where the link was pressed. From the keyboard it uses the middle of the link.',
      'No two stars are alike: the points are dealt again for every navigation.',
      'Drawn on one canvas, with no images and no font. The dots are printed once, while the page is idle.',
      'If the next page is slow the still beat simply lasts longer, so it never goes off on an empty page.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    ready: true,
  },
  {
    slug: 'dither',
    name: 'Dither',
    tagline: 'The page dissolves through an ordered dither \u2014 dots, checker, weave, solid.',
    description:
      'A grid of square cells fills the screen in Bayer order: a sparse lattice first, then the checkerboard between, then the weave that closes it, then solid \u2014 the fade-to-black of an 8-bit console, or a halftone print building up tone. Each cell pops rather than fades.\n\nThe route swaps behind the solid screen and the same sequence runs backwards to reveal it.\n\nIt is drawn on a canvas from a single fill level, so a 32-column grid costs a few hundred fillRects a frame and nothing at rest, and the cells stay square on any viewport.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#0a0a0a', '#6b6b6b', '#f2efe8'],
    duration: 1200,
    beats: { before: 'Cells fill the screen', after: 'The same cells clear', swapAt: 500 },
    usage: `import { DitherTransition } from '@/components/dither'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <DitherTransition>{children}</DitherTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'ink', from: '#0a0a0a', to: '#3a3a3a' },
      { name: 'paper', from: '#f2efe8', to: '#cfc9bd' },
      { name: 'blueprint', from: '#1f4470', to: '#0b1a2e' },
      { name: 'ember', from: '#170a04', to: '#5a2a10' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '\u2014', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'cells', type: 'number', def: '32', description: 'Columns across the screen. Rows follow from the aspect ratio, so the cells stay square.' },
      { name: 'matrix', type: '2 | 4 | 8', def: '4', description: 'Size of the Bayer matrix. 4 gives 16 visible steps \u2014 the classic console fade. 8 is smoother, 2 is four blunt stages.' },
      { name: 'duration', type: 'number', def: '0.5', description: 'Seconds the screen takes to fill, and to clear.' },
      { name: 'hold', type: 'number', def: '0.2', description: 'Seconds the screen stays solid before clearing. The route swaps during this beat.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'palette', type: '"ink" | "paper" | "blueprint" | "ember" | "custom"', def: '"ink"', description: 'Colour of the cells. "custom" applies no preset, leaving --dither-ground to you.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['ink', 'paper', 'blueprint', 'ember'], def: 'ink' },
      { kind: 'range', key: 'cells', label: 'Cells across', min: 8, max: 64, step: 4, def: 32 },
      { kind: 'select', key: 'matrix', label: 'Matrix', options: ['2', '4', '8'], def: '4' },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.2, max: 1.5, step: 0.05, def: 0.5 },
      { kind: 'range', key: 'hold', label: 'Hold', min: 0, max: 1, step: 0.05, def: 0.2 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    scrub: [{ key: 'fill', label: 'fill \u2014 0 clear, 1 solid' }],
    looks: [
      { name: '8-bit', values: { cells: 16, matrix: '2', duration: 0.7 } },
      { name: 'Newsprint', values: { palette: 'paper', cells: 64, matrix: '8' } },
      { name: 'Blueprint', values: { palette: 'blueprint', cells: 40, hold: 0.1 } },
    ],
    notes: [
      'Cells pop on and off; nothing fades. Linear timing on purpose \u2014 a constant rate of cells is what keeps the weave\u2019s steps evenly spaced.',
      'Drawn on a canvas from one number. Nothing is in the DOM per cell, so cells across is free to go high.',
      'Browser back and forward are not animated \u2014 history navigation snaps.',
    ],
    inspiredBy: { name: 'Teletech', url: 'https://www.teletech.events/' },
    ready: true,
  },
  {
    slug: 'concertina',
    name: 'Concertina',
    tagline: 'The screen folds into a strip of slats, slides to the page\u2019s slot, and opens back out.',
    description:
      'The page shrinks into one slot of a row of slats, the row slides along to the slot belonging to the page you are going to, and the new page opens back out of it.\n\nThe page really is the middle slat \u2014 it is clipped down to that slot rather than being covered by anything, so the row stays a band with ground above and below it.\n\nThe slot is derived from the path, so a given page always lands on the same slat and the site keeps the feel of a strip you slide along.\n\nThe bow along the top and bottom is painted rather than computed: two arcs in the ground colour lie over a row of perfectly flat slats and bite into it, which is what makes the outer slats read as taller than the middle ones.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#0d0d0f', '#f6f4ef', '#7fd0b4'],
    duration: 2800,
    beats: { before: 'The page folds into its slat', after: 'The row slides, the new page opens', swapAt: 1000 },
    usage: `import { ConcertinaTransition } from '@/components/concertina'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ConcertinaTransition>{children}</ConcertinaTransition>
      </body>
    </html>
  )
}`,
    swatches: [
      { name: 'mono', from: '#0d0d0f', to: '#f6f4ef' },
      { name: 'inverse', from: '#f2efe8', to: '#17171a' },
      { name: 'ember', from: '#170a04', to: '#ff9d3c' },
      { name: 'pine', from: '#0b1a16', to: '#7fd0b4' },
    ],
    props: [
      { name: 'children', type: 'ReactNode', def: '\u2014', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'slats', type: 'number', def: '41', description: 'How many slats the row is made of. It has to stay wider than the screen once shuffled.' },
      { name: 'bow', type: 'number', def: '17', description: 'Depth of the arc that bites into the top and bottom of the row. 0 leaves the row flat.' },
      { name: 'span', type: 'number', def: '60', description: 'Width of the window the row sits in, in viewport widths.' },
      { name: 'spread', type: 'number', def: '6', description: 'How many slots either side of centre a page can land on.' },
      { name: 'duration', type: 'number', def: '1', description: 'Seconds the page takes to shrink into the slot, and to open back out. The shrink runs on power4.inOut and the expansion on the gentler power3.inOut, matching the reference.' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'palette', type: '"mono" | "inverse" | "ember" | "pine" | "custom"', def: '"mono"', description: 'Ground and slat colours. "custom" applies no preset, leaving your own CSS variables in charge.' },
    ],
    controls: [
      { kind: 'select', key: 'palette', label: 'Palette', options: ['mono', 'inverse', 'ember', 'pine'], def: 'mono' },
      { kind: 'range', key: 'slats', label: 'Slats', min: 15, max: 61, step: 2, def: 41 },
      { kind: 'range', key: 'bow', label: 'Bow', min: 0, max: 30, step: 1, def: 17 },
      { kind: 'range', key: 'span', label: 'Span', min: 20, max: 100, step: 2, def: 60 },
      { kind: 'range', key: 'spread', label: 'Spread', min: 0, max: 12, step: 1, def: 6 },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 1.6, step: 0.05, def: 1 },
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
    ],
    looks: [
      { name: 'Campfire', values: { palette: 'ember', bow: 28, duration: 1.3 } },
      { name: 'Blinds', values: { palette: 'inverse', bow: 0, span: 100 } },
      { name: 'Brisk', values: { spread: 3, duration: 0.5, speed: 1.2 } },
    ],
    notes: [
      'The slot a page lands on comes from a hash of its path, so it is stable without you listing your routes anywhere.',
      'The row slides by exactly one slat pitch per slot, so whichever slat lands at the centre lines up with the page.',
      'The slats never resize. The page is clipped into one slot and back out, which is what keeps the row a band instead of turning the screen into stripes.',
      'Browser back and forward are not animated \u2014 history navigation snaps.',
    ],
    inspiredBy: { name: 'Accordion Productions', url: 'https://www.accordion.net.au/' },
    ready: true,
  },
  {
    slug: 'riser',
    name: 'Riser',
    tagline: 'The page behind drops back while the next one rises over it.',
    description:
      'The outgoing page leans away and drops back while the incoming page slides in over it as a card, casting a shadow across it.\n\nIt recedes into the edge the new page arrives at rather than sliding off, so it stays visible behind the whole way.\n\nPerspective distance does as much work as the angle here — a shallow lean through a long perspective barely registers, so both are exposed. Nothing but transforms, which is why the stylesheet can drive it with no JavaScript touching a frame.',
    engine: 'Native',
    dependencies: [],
    accent: ['#f4f2ee', '#7a7a80', '#141416'],
    duration: 700,
    beats: { after: 'The new page slides in over the old one', swapAt: 0 },
    requires:
      'The View Transitions API — Chrome 111+, Safari 18+, Firefox 144+. Older browsers navigate normally with no animation. Nothing breaks, but there is no fallback effect.',
    usage: `import { RiserTransition } from '@/components/riser'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RiserTransition direction="up">{children}</RiserTransition>
      </body>
    </html>
  )
}`,
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'direction', type: '"up" | "down" | "left" | "right"', def: '"up"', description: 'Which edge the incoming page arrives from. The outgoing page recedes the opposite way.' },
      { name: 'duration', type: 'number', def: '0.7', description: 'Seconds the swap takes.' },
      { name: 'speed', type: 'number', def: '1', description: 'Divides the duration. Above 1 is faster.' },
      { name: 'depth', type: 'number', def: '0.82', description: 'How far the outgoing page is pushed back, 0 to 1. Smaller is further away.' },
      { name: 'travel', type: 'number', def: '8', description: 'How far the outgoing page travels as it recedes, in viewport units.' },
      { name: 'tilt', type: 'number', def: '18', description: 'Degrees the outgoing page leans away as it drops back. 0 is a flat scale with no depth.' },
      { name: 'perspective', type: 'number', def: '800', description: 'Perspective distance in pixels. Shorter is a more dramatic lean.' },
      { name: 'dim', type: 'number', def: '0.35', description: 'How dark the outgoing page goes as it falls behind, 0 to 1.' },
    ],
    controls: [
      { kind: 'select', key: 'direction', label: 'Direction', options: ['up', 'down', 'left', 'right'], def: 'up' },
      { kind: 'range', key: 'duration', label: 'Duration', min: 0.25, max: 2, step: 0.05, def: 0.7 },
      { kind: 'range', key: 'depth', label: 'Depth', min: 0.5, max: 1, step: 0.01, def: 0.82 },
      { kind: 'range', key: 'travel', label: 'Travel', min: 0, max: 40, step: 1, def: 8 },
      { kind: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 30, step: 1, def: 18 },
      { kind: 'range', key: 'perspective', label: 'Perspective', min: 500, max: 2200, step: 50, def: 800 },
      { kind: 'range', key: 'dim', label: 'Dim', min: 0, max: 1, step: 0.05, def: 0.35 },
    ],
    looks: [
      { name: 'Deep drop', values: { duration: 1, depth: 0.6, tilt: 28, perspective: 600 } },
      { name: 'Flat card', values: { depth: 0.94, tilt: 0, dim: 0.15 } },
      { name: 'Side door', values: { direction: 'right', travel: 20, tilt: 12 } },
    ],
    notes: [
      'No dependencies and no JavaScript animating anything — the stylesheet drives both halves.',
      'Nothing is assumed about your markup. It does not reach into your headings or split any text.',
      'Browser back and forward are not animated — history navigation snaps.',
    ],
    ready: true,
  },
  {
    slug: 'crayon',
    name: 'Crayon',
    tagline: 'Three strokes draw across the screen and take the page with them.',
    description:
      'Each stroke draws itself on while its stroke-width fattens from 200 to 700 — that is what turns three lines into a full-screen fill without a separate mask.\n\nThe route swaps behind the ink, then the strokes retract off the far end and thin back down.',
    engine: 'GSAP',
    dependencies: ['gsap', 'next-transition-router'],
    accent: ['#ff2d87', '#aaff00', '#0066ff'],
    duration: 2850,
    beats: { before: 'Three strokes fill the screen', after: 'The strokes pull away', swapAt: 1650 },
    usage: `import { CrayonTransition } from '@/components/crayon'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CrayonTransition>{children}</CrayonTransition>
      </body>
    </html>
  )
}`,
    props: [
      { name: 'children', type: 'ReactNode', def: '—', description: 'Your app. Wrap the contents of <body>. (Required)' },
      { name: 'speed', type: 'number', def: '1', description: 'Multiplies the whole timeline. Above 1 is faster.' },
      { name: 'thickness', type: 'number', def: '700', description: 'Stroke width each crayon fattens to. Bigger covers the screen sooner.' },
      { name: 'stagger', type: 'number', def: '0.3', description: 'Seconds between one stroke starting and the next, while closing.' },
    ],
    controls: [
      { kind: 'range', key: 'speed', label: 'Speed', min: 0.4, max: 2.5, step: 0.05, def: 1 },
      { kind: 'range', key: 'thickness', label: 'Thickness', min: 300, max: 1100, step: 20, def: 700 },
      { kind: 'range', key: 'stagger', label: 'Stagger', min: 0, max: 0.8, step: 0.02, def: 0.3 },
      { kind: 'color', key: 'crayon1', label: 'Stroke 1', def: '#ff2d87', cssVar: '--crayon-1' },
      { kind: 'color', key: 'crayon2', label: 'Stroke 2', def: '#aaff00', cssVar: '--crayon-2' },
      { kind: 'color', key: 'crayon3', label: 'Stroke 3', def: '#0066ff', cssVar: '--crayon-3' },
    ],
    looks: [
      { name: 'Fat marker', values: { speed: 1.2, thickness: 1000, stagger: 0.12 } },
      { name: 'One at a time', values: { speed: 0.9, stagger: 0.7 } },
      { name: 'Ink', values: { crayon1: '#1b1b1f', crayon2: '#2d3a8c', crayon3: '#0b0b0d' } },
    ],
    notes: [
      'Recolour with --crayon-1, --crayon-2 and --crayon-3 in transitions.css.',
      'Browser back and forward are not animated — history navigation snaps.',
      'The route does not start loading until the leave phase finishes.',
    ],
    ready: true,
  },
]

export const bySlug = (slug: string) => transitions.find((t) => t.slug === slug)

export const installCommand = (slug: string) =>
  `npx shadcn@latest add ${SITE}/r/${slug}.json`
