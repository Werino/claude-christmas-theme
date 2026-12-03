// What Santa says when you click him. His mood follows his girth (the context fill).
const CHEERFUL = [
  'Ho ho ho! I only deploy once a year. Zero incidents since 1822.',
  "Why don't elves write tests? They like to be surprised on Christmas morning.",
  "My list has two columns: naughty, and 'works on my machine'.",
  'Rudolph got promoted. He is the only one who lights up during on-call.',
  'I check my list twice. You could at least read the diff once.',
  'Elves use tabs, reindeer use spaces. I use a sleigh and stay out of it.',
  "I don't need dark mode. I only work nights anyway.",
  'Snowmen never get merge conflicts. They just quietly melt into main.',
  'My reindeer run on hay. Your laptop fan runs on hope.',
  'I keep a list of who has been naughty. Git keeps a list of who wrote that line.',
  "Elves don't have standups. They have sit-downs, with cocoa.",
  'The North Pole has no timezone bugs. Everything is midnight.',
  'I deliver to 2 billion homes and never once mixed up staging and production.',
  "Ho ho ho! That's not laughter, that's my status code.",
]

const TIRED = [
  "I've been reading your context for a while. Lot of retries in here.",
  'Every cookie is one more token. I regret nothing. Mostly.',
  'Chimneys are just legacy APIs with soot.',
  'Nine reindeer and still less horsepower than your node_modules.',
  'Every house on Earth in one night: easy. Merging main: hard.',
  'Is this the fourth time we read that file? Asking for a friend. The friend is me.',
  'I came for the milk and cookies. I stayed for the stack traces.',
  'Sleigh bells ring, are you listening? Because the linter is.',
  'My elves asked for a four-day week. I asked for a smaller diff.',
  'Rudolph says your test is flaky. Rudolph also eats snow, so.',
  'I need a nap. Wake me when the build is green.',
]

const GRUMPY = [
  "I'm full. Of context. Compact me or lose me.",
  'My belt just filed a bug report. Severity: critical.',
  'One more token and I roll down this hill like a bowling ball.',
  "Don't poke me. I'm one prompt away from auto-compaction.",
  'I used to fit down chimneys. Now I barely fit in a context window.',
  'This is what happens when you paste the whole log file. Look at me.',
  'Ho. Ho. Hold on, I need to sit down.',
  'The chimney is not too small. I am just very well documented.',
  "I'm not fat, I'm a monorepo.",
  'Every token goes straight to my belly. Summarize, I beg you.',
  'If this context gets any bigger I will need my own sleigh.',
]

/** The n-th joke for Santa at this girth level (0 to steps): cycles, so no repeats until the list runs out. */
export const jokeFor = (level: number, steps: number, n: number) => {
  const list = level >= steps * 0.75 ? GRUMPY : level >= steps * 0.4 ? TIRED : CHEERFUL

  return list[n % list.length] as string
}

/** ponytail: a fixed-width wrap; a very long word just overflows the bubble. */
export const wrap = (text: string, width = 34) => {
  const lines: string[] = []
  let line = ''

  for (const word of text.split(' ')) {
    if (line !== '' && line.length + 1 + word.length > width) {
      lines.push(line)
      line = word
    } else {
      line = line === '' ? word : `${line} ${word}`
    }
  }

  return line === '' ? lines : [...lines, line]
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A speech bubble over Santa's head, in the bottom-left corner box's units. */
export const bubble = (text: string) => {
  const lines = wrap(text)
  const h = 16 + lines.length * 14
  const bottom = 754
  const top = bottom - h

  return (
    `<g class="bubble"><path d="M214 ${top + 8}a8 8 0 0 1 8 -8h248a8 8 0 0 1 8 8v${h - 16}a8 8 0 0 1 -8 8h-120l-14 12l-2 -12h-112a8 8 0 0 1 -8 -8z"/>` +
    `<text x="346" y="${top + 19}" text-anchor="middle">${lines.map((l, i) => `<tspan x="346" dy="${i === 0 ? 0 : 14}">${escape(l)}</tspan>`).join('')}</text></g>`
  )
}

export const BUBBLE_CSS = `.bubble path{fill:#fffdf6;stroke:#3a2f2a;stroke-width:1.2}
.bubble text{fill:#2a211c;font-family:sans-serif;font-size:11.5px;font-weight:600}
.bubble{animation:pop .25s ease-out}
@keyframes pop{from{opacity:0}to{opacity:1}}`
