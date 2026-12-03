import type { ThemeSound } from 'claude-code'

// Played by the desktop app once you press the speaker in the session's title bar. All tones, no recordings.
export const SOUND: ThemeSound = {
  // Christmas Eve. The engine can hold or scatter notes but not play a tune, so the Christmas
  // comes from its sounds: sleigh bells passing by, church bells far off, a music box.
  ambience: {
    reverb: 0.55,
    layers: [
      // Sleigh bells: a cluster of tiny high bells shaken fast. The slow tremolo makes the sleigh pass by
      // and fade away about every 15 seconds instead of jingling nonstop.
      {
        wave: 'bell',
        notes: ['E7', 'F#7', 'G#7', 'B7', 'C#8'],
        scatter: 6,
        gain: 0.035,
        attack: 0.002,
        release: 0.18,
        filter: { type: 'highpass', hz: 3000 },
        tremolo: { hz: 0.07, depth: 0.95 },
      },
      // The shake under them: a soft rhythmic "chk-chk" of the harness bells.
      {
        wave: 'white',
        drone: true,
        gain: 0.012,
        filter: { type: 'bandpass', hz: 7500 },
        tremolo: { hz: 3.3, depth: 1 },
      },
      // Church bells tolling in the distance, now and then.
      {
        wave: 'bell',
        notes: ['E3', 'B3', 'E4'],
        scatter: 0.05,
        gain: 0.07,
        release: 3.6,
        filter: { type: 'lowpass', hz: 2200 },
      },
      // A music box, from the E major pentatonic so it always fits the bells and the chord.
      { wave: 'bell', notes: ['E6', 'F#6', 'G#6', 'B6', 'C#7', 'E7'], scatter: 0.22, gain: 0.05, release: 2 },
      // A warm chord underneath, barely there.
      {
        wave: 'triangle',
        drone: true,
        notes: ['E3', 'B3', 'G#4'],
        gain: 0.035,
        filter: { type: 'lowpass', hz: 800 },
        tremolo: { hz: 0.1, depth: 0.3 },
      },
    ],
  },
  cues: {
    // You sent a message: two little bells.
    send: { reverb: 0.3, layers: [{ wave: 'bell', notes: ['G5', 'C6'], step: 0.07, gain: 0.3, release: 0.8 }] },
    // Each tool call: one quick shake of a sleigh bell. It comes often, so it's tiny.
    tool: {
      layers: [
        { wave: 'white', gain: 0.06, attack: 0.002, release: 0.07, filter: { type: 'highpass', hz: 6500 } },
        { wave: 'bell', notes: ['A7'], gain: 0.05, release: 0.15 },
      ],
    },
    // Claude finished: three bells, the oldest Christmas joke in the book (public domain since 1857).
    done: {
      reverb: 0.35,
      layers: [
        { wave: 'bell', notes: ['E5', 'E5', 'E5'], step: 0.17, gain: 0.4, release: 1.2 },
        { wave: 'triangle', notes: ['C4'], gain: 0.15, attack: 0.02, release: 1.2 },
      ],
    },
    // A permission prompt or question: a rising "hm?".
    ask: { reverb: 0.3, layers: [{ wave: 'bell', notes: ['A5', 'E6'], step: 0.12, gain: 0.35, release: 0.9 }] },
    // An error: a sad little descent, the musical equivalent of coal.
    error: {
      reverb: 0.25,
      layers: [
        {
          wave: 'triangle',
          notes: ['G4', 'F#4', 'F4', 'E4'],
          step: 0.28,
          glide: -1,
          gain: 0.3,
          release: 0.6,
          filter: { type: 'lowpass', hz: 1800 },
        },
      ],
    },
    // Compaction: Santa's belt finally gives. Pffffft.
    compact: {
      layers: [
        { wave: 'sine', notes: ['C5'], glide: -12, gain: 0.3, attack: 0.01, release: 0.9 },
        { wave: 'pink', gain: 0.12, attack: 0.05, release: 0.8, filter: { type: 'bandpass', hz: 900, to: 250 } },
      ],
    },
    // Click the empty snowy backdrop: a bell, higher the further right you click.
    click: {
      reverb: 0.4,
      layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], gain: 0.3, release: 1.2 }],
    },
  },
}
