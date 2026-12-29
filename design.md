# Design

The rules the site is built to. Short on purpose; it grows as decisions are made.

## Type

- Headings are set in Bricolage Grotesque, at medium (500) or semibold (600) and nothing else.
- Everything that is not a heading is set in Onest at medium (500). No regular, no light, no bold in running text.
- No monospace anywhere, including code samples and labels. Where a label needs to read as a label, spacing and size do the work.
- Sentence case throughout. No title case, no all-caps titles, no tracked-out caps labels.
- Headings are never coloured. They are the foreground colour, full stop.
- Optical sizing is on for Bricolage, so display sizes and text sizes get the drawings made for them.

## Copy

- No numbered lists that stand in for thought. If something is a sequence, the prose says so.
- Plain sentences over labels with colons.

## Voice

- Short and dry. A tooltip is two or three words, a caption is one line, a heading is a plain statement.
- Humour is a nudge, not a joke: "Lights on", "Stars welcome", "Copy, paste, curtain up."
- No idioms standing in for a point, no sales words, no numbered lists, no em dashes in interface copy.
- Say what the thing does before saying why it is good.

## Colour

- Dark by default. The page is near-black, `#0a0a0a`.
- The transitions carry the colour; the page around them stays quiet.
- One accent, `#ff0055`, taken from Ali's desktop scheme. It marks state, never content: focus rings, the selected row in search, text selection. As a fill it is solid with white on it, never a tint; hover goes a shade deeper. Headings, body and links stay in the foreground colour.
- **Code is the one exception.** A code block is syntax-coloured like an editor — keyword, string, tag, component, attribute, number, each its own hue, held across both themes as `--tok-*` in `globals.css`. Colour carries content there because a block that reads like an editor is worth more than the consistency. Nowhere else on the site gets a second hue, and the accent stays out of code entirely.

## Surfaces

- Nested rounded corners are concentric. The outer radius is the inner radius plus the padding between them. When the padding is large, the layers are separate surfaces and the maths is dropped.
- Borders separate, shadows lift. A card, button, dropdown or popover gets a layered shadow only when it needs depth. A focus ring is a border, never a shadow.
- Shadows are transparent and quiet enough to sit on any background. No shadow is an opaque grey.
- Images get a neutral inset outline so their edges do not blur into the page. One pixel, black or white at ten percent alpha, never tinted with the palette.

## Alignment

- Icons are centred by eye, not by geometry. Arrows, triangles and asymmetric glyphs get a small offset. Fix the SVG first; a pixel of margin is the fallback.
- Headings and short titles use balanced wrapping. Captions, descriptions and list items use pretty wrapping. Long prose and code get neither.
- Numbers that change, such as counters, timers and durations, are tabular so nothing shifts around them.
- Font smoothing is antialiased at the root. Already on.

## Motion in the interface

This is about the site's own controls. The transitions themselves have their own rules.

- Interactive state changes use CSS transitions, so they can retarget when the pointer changes its mind mid-motion. Keyframes are for one-shot entrances and loading only.
- Enter is opacity, a small vertical move and optionally blur. Exit is shorter and quieter than enter, around 150ms.
- Press is a scale to 0.96 on tactile buttons, and it can be turned off where the movement would distract.
- Icon swaps cross-fade with opacity, scale and blur. Nothing pops between visible and hidden.
- Transitions name their properties. `transition: all` does not appear in the codebase.
- `will-change` is used only to fix a measured first-frame stutter on transform, opacity or filter. Never `will-change: all`.

## Touch

- Every interactive control has at least a 40 by 40 pixel hit area, 44 where the layout allows. A small icon gets its area from a pseudo-element, and expanded areas never overlap.

## Checking a polish pass

Before a UI change lands, walk this once: nested corners are concentric, icons sit centred by eye, shadows and borders are each doing their own job, headings do not wrap awkwardly, changing numbers are tabular, images have outlines where they need them, enter and exit are split and subtle, buttons press without exaggeration, no `transition: all` or `will-change: all`, small controls still hit easily.

## Chrome

- The navigation is one floating box, 640px at most, 16px from the top, with a border, a solid page-colour background and no shadow. Its corners are concentric with the controls inside: 14 outside, 6px padding, 8 on the controls.
- Transitions and docs are visible links on wide screens. Below the tablet width they move into a panel that rolls out of the bottom of the same box, so the box grows rather than a second thing appearing.
- Search is a native dialog over a filtered list. It fades and settles in over 220ms and leaves in 150ms; a cross in the corner closes it. It opens on the platform's command or control key with K, on the slash key when not typing, and from the bar, where it is an icon on a grey fill and nothing else. No key hint in the bar; the dialog itself teaches escape.
- The GitHub control reads GitHub with the mark, and the star count sits after it as a small badge on the same grey fill. The count is fetched on the server once an hour and left out when GitHub does not answer. Never a zero.
- Every link and control in the bar is pure black on light and pure white on dark, at full opacity; the rest of the page keeps its softer foreground.
- The theme toggle is one control, sun or moon cross-faded. Dark is the default and the choice is remembered.
- The bar has one marker behind the wordmark and the links. It follows the pointer on a spring curve and settles back on the current page when the pointer leaves. The wordmark's letters lift in turn on hover. Icons that swap rotate a little as they cross-fade. The bar drops in ahead of the headline.
- Every control in the bar has a tooltip, below it, two or three words with a small dry joke: Front row, The good stuff, Actually short, Skip the scrolling, Stars welcome, Lights on or off. Never a sentence, never a pun that needs a second read.
- The install block is the hero's call to action, in the bar's box: manager tabs with a marker that slides on a spring, the command in Onest with a little tracking, a copy control. Switching managers draws the new command across the line; copying sweeps the accent through the text and holds the button pink for a beat. The transition name turns over every two seconds, rolling up out of the line, and holds still while the pointer or focus is on the block so what you see is what you copy. The caption under it is "Copy, paste, curtain up."

## Home page

- Under the hero, the first six of the gallery as the gallery's own cards, three across, two on a tablet, one on a phone: a bordered card, the film inset in its own rounded window, the name and a copy control under it. The grid is the page's black. The field belongs to the hero and fades out over its last 320px, in either theme, with the mask on a wrapper that never moves (parallax would otherwise slide the faded edge out of the clip), so it reads as the hero running out rather than a second surface starting. The first row peeks above the fold.
- Nothing pins and nothing fades on scroll. The field drifts up slower than the page and grows a little as the hero leaves, and the card columns arrive at slightly different speeds. On GSAP ScrollTrigger; reduced motion scrolls plainly.
- The cards play the gallery's films (see Gallery thumbnails), not live previews: six of those running at once made the scroll hitch, and the two pages disagreed about what a transition looks like. The copy control opens a menu of the four package managers on hover.
- After the grid, in order: an ask in place of testimonials (no card, just a large "Your words could sit right here." over a drifting wall of question-mark tiles at 35% opacity, inert and faded on every edge, a button to post on X at @alihahamed), the tools it is built on (Next.js, GSAP, Tailwind CSS) as brand marks in their own colours (Next.js in the foreground, since it is monochrome) with their names between dashed rules, then the FAQ. Each rises 48px as it comes in, once, with no fade.
- As the grid scrolls away the card columns part at different speeds, the middle one fastest.
- The FAQ is the beui bouncy accordion: rows in one rounded group that split apart around the open one on a spring. Its answers come from the docs and nowhere else. If the docs do not say it, the FAQ does not either.

## Scrolling

- The site scrolls smoothly with Lenis, driven by GSAP's ticker so ScrollTrigger animations move in step. Reduced motion keeps native scrolling. Dialogs and anything marked data-lenis-prevent scroll natively. A new page starts at the top immediately.

## Transitions listing

- Changing the engine filter runs through a view transition: cards that stay glide to their new slots, cards that leave sink and blur out, new ones rise in. The page itself does not cross-fade. Reduced motion changes the grid instantly.
- The top 60% of the screen is the Zhangxia ASCII field, on the same budget as the home field (capped pixels, half-resolution field, 30fps), fading into the page over its lower half.

## Transition stage

- A transition's own page is the transition, playing across the whole screen. It has its own layout with no navbar and no footer; nothing sits over the transition but the title panel and the island.
- The demo waits rather than looping: it plays when you click the stage, press Play or change a prop, so what you watch is what you asked for.
- One island at the bottom holds everything, in two rows. The top is the style: the looks, then the colours as dots, so changing how it plays never means opening the docs. Under it, show the docs, play, the props panel, the install command, and the two neighbours. No theme toggle; the stage is for watching. Arrow keys move between transitions, R replays, D opens the docs, and the number keys pick a look.
- No dropdowns. A choice shows all of its options, since there are never more than six.
- The docs slide in from the left and the transition keeps playing in what is left of the screen. On a phone they cover it as a sheet. No scrollbar, in the panel or in a code block inside it.
- The docs are where you change things, not only where you read about them. Each prop is a row with its own control, the stage plays the change back once, and the snippet rewrites itself, so what is copied is what was just watched. The props panel on the island turns the same values.
- A number is a box, and the whole box is its slider: the name at one end, the value at the other, filled to where it is. A notch in the bottom edge marks the default, and the handle takes the accent once it has left it, which is state and so is allowed it. A thin rule with a stick on it was tried first: hard to take hold of, and each prop took so much height that three filled the panel.
- The docs and the knobs on the island are the same parts (`components/site/field.tsx`), smaller on the island.
- Three levels in the docs and no more. A 30px semibold title, one quiet line under it at half strength, then the thing itself. A rule across the whole panel and 64px either side separate the sections.
- Nothing written is cut, but reasoning folds. The point of a note and the first paragraph of how it works are always in view, with the rest one click behind them. What a prop does is never folded.
- Show it before saying it. Colour presets are pills that carry their colours, a type is its choices, the way back says what it goes back to, and in the usage snippet the lines to add are bright while the reader's own layout is held back.
- How it works opens with a timeline to scale: a curve of how much of the screen is taken, with the page swap flagged on it. It runs off the real frame, and once a prop has changed it shows the timing of the run just watched.
- Sections have plain headings and no numbers, since they are not a sequence. Props are rows, never a table; a table carried a minimum width and scrolled sideways inside the panel.
- With the docs open on a wide screen the island centres on the stage, so it never sits on the words. It still leaves while a transition plays. Only the knobs keep it, since they hang off it.
- What opens the docs is on the island and what closes them is in the docs, top right, in reach however far down the words are. The two are never both on screen. Escape and D close them too, and the keyboard's place goes from one button to the other.
- The sections arrive after the panel does, each one behind the last, a block every 55ms. The panel is what moves; the words only catch up.
- The props panel is a plain list, one control per row, with no scrollbar in sight.
- Changing a prop hands it to the page already running, which plays once from where it is. The frame is never reloaded in view; the rare option a transition reads only as it mounts fades out and back. A change made mid-run waits for the run to finish.
- Every transition offers three looks above its props, each a whole setting picked in one press. A look is named for how it feels, never for its values, and must be reachable with the controls below it.
- Nothing under the pointer moves. The snippet above the controls grows as props are added, and the panel scrolls by the same amount in the same frame. Buttons that come and go keep their space.
- The title sits on its own panel, since the demo page behind it brings its own colours.
- The panels are the other of the page they lie on: white over a dark page, dark over a light one, whatever the site's theme. The same colour as the page left a hairline to find them by. They change over while they are away for a transition, and cross-fade as one piece when the knobs keep them in view.

## Demo pages

The page a transition plays over is half of how the transition looks. It also has to belong to this site, and cost next to nothing.

- Three website heroes, in our own type, colours and buttons: centre, frame and split (`components/site/demo-page.tsx`). Each transition is given one of them and one of six lights, so neighbours in the gallery share neither.
- The site is a lamp shop called Halden, which does not exist. The first page is evening and black, the second morning and paper, so there is no missing the moment one becomes the other.
- Drawn posters were tried twice and dropped: first loud, then quiet but elaborate. Each was good alone, and in the gallery they were heavy to draw and somebody else's site. Do not go back to them.
- The light is from openshaders.com, where the site's own fields come from. Six colours on purpose, so the gallery is not all red.
- It moves, under four rules. A still arrives with the page, and the moving one starts from that same instant. It keeps moving through a transition, and the next page picks it up where the last one had it. Cards never start a page turn, or a light, while the page is being scrolled, since that is the moment a hitch shows. It runs only on screen, and gives its WebGL context back when it leaves, since a browser allows about sixteen and a phone fewer. With reduced motion it stays a still.
- Sizes grow with the frame and stop at the sizes the site itself uses. A page that only scales looks zoomed in on a big screen.
- Two places stay clear for the stage: the top left, for its title, and the middle of the foot, for its island.
- After changing a number in `lib/demo-shader.ts`, take the stills in `public/demo` again, or the light will jump as it starts.
- Judge them in the gallery, at card size, next to the others, before anywhere else.

## Code blocks

- The same box everywhere, and the same box as the install command: the file's name and its icon on the rim, the code on a lighter floor.
- Coloured like an editor, one hue for each role, in both themes. A colour in CSS or JSON shows a swatch of itself. A terminal has a `$`, drawn and never copied.
- Lines to add carry a bar and the rest of the file is held back. A line the reader has just changed flashes, then stays lifted.

## Scrollbar

- One everywhere: a rounded pill with nothing behind it. The page's floats over the page, is faint at rest, brightens as it moves and thickens under the pointer. A touch screen keeps its own.

## Docs page

- One topic at a time on a raised sheet, with the index on the ground beside it, or in a row above it on a phone. Every topic has an address of its own (`lib/docs.ts`; the words are in `components/site/docs-topics.tsx`).
- The cover is @yassine's ember mosaic from openshaders.com, kept to the right so the title has the quiet side. It stays mounted from topic to topic, so it never starts again.
- The sheets turn with the library's own native core: up for the next topic, down for an earlier one.
- Words and code share one column; films and galleries run a little wider.
- Options, palettes and waiting times are read out of the library, so they cannot fall behind it.
- Every claim on it has been run, and every sample is code that works. Sizes and browser versions carry the date they were checked.
- It says plainly what does not work. The home page's FAQ says the same things in fewer words.

## Gallery thumbnails

The lamp shop is for the stage. In the gallery fifteen of them, each with its own light, fought the site and looked like one another.

- Each card is a short film of the real transition over two plain pages with one word on each, so all that differs from card to card is the transition. `scripts/record-thumbs.mjs` makes them; the words and the order are in `lib/thumbs.ts`.
- They play the whole time they are on screen. Resting halfway until pointed at was tried, and a stopped transition looks broken.
- The pages match the theme: dark on dark, light on light. The other way round, the cards were the brightest thing on the page.
- No two films are the same length, so the cards never turn together. The join is at rest on the first page.
- Film one again after changing how it looks or how long it takes.
- Each film is made in two sizes, and a card gets the small one unless the screen would show the difference. A still loads as it comes near and only for the theme in use. Nobody on data saver or reduced motion is sent a film.

## Loading

- What arrives quickly is never announced: a skeleton or a loader waits a moment before it shows, so on a good connection neither is seen.
- A card is a quiet skeleton, then its still, then its film, each covering the last. Nothing changes size.
- The stage waits on the colour its page will have, under the mark, with "Setting the stage". After twelve seconds it says so and offers to try again.

## Next transitions

Five picked by Ali on 25 December 2026 from live sites, built one at a time, each in the lab until it was signed off. All five are out. In order:

- **Burst**, after [designbomb.it](https://www.designbomb.it/). A star of coloured rings flies in, hangs, and snaps shut on the page to a spark, then goes off on the next one. Theirs cuts to black first; ours shows the page through the star the whole way. Shipped.
- **Cutout**, after [therechabite.com.au](https://therechabite.com.au/). The page itself is cut into a shape and thrown away, and the next one arrives as a different shape and opens. Theirs slides; ours tumbles end over end, unwinds as it opens, and will take a shape of your own. On View Transitions. Shipped.
- **Bands**, after [sweet-tape.com](https://sweet-tape.com/). Thick curved stripes fall over the page. Theirs stop on a blank screen and rewind; ours are one sweep, with the next page as the last stripe, and the edges sag like cloth. Shipped.
- **Light**, after [prismscience.org](https://prismscience.org/). A soft diagonal edge takes the page into the dark, streams of light drift low on the screen, sink out of sight, and the same edge brings in the next page. Theirs runs the same straight edge across twice; ours turns the whole way, like a shadow going round a room in a day, sharper at the near end and softer at the far one, so the next page comes up from where the light went down. No logo in the middle, less time in the dark, and the next page comes in more slowly. A little grain in the light, none in the dark. One small shader, no three.js. Shipped.
- **Folder**, after [theneue.academy](https://www.theneue.academy/). The page shrinks onto a desk and the next one is tossed over it as a tabbed folder. Theirs pushes the last page off the top and stops half way while the next one loads; ours files it in a row of folders with its own name on the tab, and never stops. The rise and the tilt keep the shape of their curves, fitted to about 1%, over 0.95s where theirs take 0.7. Shipped.

Four quiet ones, liked by Ali the same evening. He asked for minimal and unique, with no loud colours, so none of these brings one. All shipped:

- **Steps**, after [ohodesign.ch](https://ohodesign.ch/). Columns fall one after another, so the edge is a staircase. Theirs is a white sheet that covers, waits and leaves; ours is the edge of the next page, and can be an arch, a valley or keys.
- **Swing**, after [exoape.com](https://www.exoape.com/). The next page rises while both lean and enlarge. Their edge stays near level; ours is on a hinge, so one end goes first.
- **Corner**, after [thelinestudio.com](https://thelinestudio.com/). A whole page slides in off square and nudges the last one aside. Ours comes from the corner nearer to the link.
- **Block**, after [kasperlaigaardstudio.com](https://www.kasperlaigaardstudio.com/). A flat block grows from a corner, stops short and closes. First built with two pauses, a colour change and an exit by the far corner, and weaker for every one of them. Now it keeps their curve and their beat; ours moves the pages, shoving one ahead and drawing the other in behind, in the colour of the page's own words. Its demo is the one pair where both pages are paper, or a dark block has nothing to stand against.

Looked at and passed over by Ali: Quarter Turn (nahelmoussi.com), Ripple (14islands.com), Lines (lagolago.nl), Room (stabondar.com), Negative (weagency.com).

What a site lends is the idea. The rules for taking one:

- Rebuilt from scratch by watching it, never from its code. Its colours, images, typefaces and name stay behind.
- Match the timing first, then add a twist you can see. Something about ours has to be different from what it came from, and better, and it can be said in one sentence.
- The two halves belong to each other. If the way out settles, so does the way in; a reveal that gathers speed into the edges feels flung, however long it is.
- Three looks that move differently, not one look in three colours.
- Its timing is measured, not judged by eye: record the original, track what moves frame by frame, and lay our curve over theirs before calling it a match. Burst went by eye first and missed the pause that made it.
- Covered and clear in about two seconds at the defaults, and nothing on the way that feels like waiting.
- Credited wherever the work goes: in the docs under Worth knowing, and in the comment at the top of the file, which is what lands in someone else's project. "Inspired by", with a link, and no suggestion that they had a hand in it.

## Footer

- The footer appears on the home page only.

- A row of three: the name with who made it under it, the three links, and the X, GitHub and back-to-top controls.
- Below everything, the wordmark at display size, cut at its middle like a curtain half raised and fading into the page. Its letters rise out of the clip one after another at their own pace once it is in view, and sink back when it leaves so it plays again (tied to scroll it was either too fast or invisible, since the wordmark is only on screen for the page's last stretch), and each lifts and takes the accent under the pointer.
- Links draw an underline from the left on hover; the icons tip and grow a little; the back-to-top arrow nudges up.

## Logo

- The mark is a curtain on a rod with ball finials and rings, two fold lines cut into each drape, and a scalloped hem, parted in the middle. One colour only: pure white on dark, pure black on light, never the accent. The name is Curtain, capital C, everywhere it appears as a name (titles, copy, labels, the demo site); only URLs, package paths and code stay lowercase. The wordmark is in Bricolage Grotesque SemiBold drawn as paths.
- Sources live in logos/export. The favicon follows the tab's theme (app/icon.svg); favicon.ico and the Apple icon are the white mark on the near-black page colour.

## Open

- Light theme: the paper palette exists in the stylesheet but is not the default and is not a decision yet.
