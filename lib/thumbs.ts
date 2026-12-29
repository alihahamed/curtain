/**
 * The gallery, in the order it is hung: strongest first, loud beside quiet.
 * The home page shows the first six.
 * `words` is what the two plain pages say, and `pose` is how many milliseconds
 * in its still is taken. Changing either means filming that one again
 * (scripts/record-thumbs.mjs).
 */
export const thumbs: Record<string, { words: [string, string]; pose: number }> = {
  steps: { words: ['Up', 'Down'], pose: 560 },
  bang: { words: ['Tick', 'Boom'], pose: 330 },
  folder: { words: ['Lost', 'Found'], pose: 530 },
  light: { words: ['Dusk', 'Dawn'], pose: 340 },
  concertina: { words: ['Fold', 'Open'], pose: 560 },
  tear: { words: ['Rip', 'Here'], pose: 1400 },
  swing: { words: ['Shut', 'Ajar'], pose: 500 },
  bands: { words: ['Over', 'Under'], pose: 490 },
  corner: { words: ['This', 'That'], pose: 540 },
  cutout: { words: ['Snip', 'Stick'], pose: 230 },
  spaces: { words: ['Next', 'Door'], pose: 125 },
  burst: { words: ['Spin', 'Spark'], pose: 390 },
  block: { words: ['Full', 'Stop'], pose: 1180 },
  crayon: { words: ['Draw', 'Again'], pose: 500 },
  riser: { words: ['Low', 'High'], pose: 365 },
  dither: { words: ['Dim', 'Bright'], pose: 910 },
}
