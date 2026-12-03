// The advent calendar: one decoration a day, December 1 to 24. Each is drawn in one of the scene's layers:
// `skyBack` (behind the stars), `sky` (the cropped 1600x1000 sky), `left` (the bottom-left corner, after its trees) or `right` (the bottom-right corner).
type Door = { name: string; line: string; skyBack?: string; sky?: string; left?: string; right?: string }

const p = (n: number) => n.toFixed(1)

const star = (x: number, y: number, r: number, cls: string) => {
  let d = ''

  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.45
    d += `${i === 0 ? 'M' : 'L'}${p(x + Math.cos(a) * rr)} ${p(y + Math.sin(a) * rr)}`
  }

  return `<path class="${cls}" d="${d}Z"/>`
}

const balls = (cls: string, at: [number, number][], r = 4) =>
  at
    .map(
      ([x, y]) =>
        `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="#fff" opacity=".6"/>`,
    )
    .join('')

const gift = (x: number, base: number, w: number, h: number, box: string, ribbon: string) =>
  `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="1" fill="${box}"/>` +
  `<rect x="${x - 1.5}" y="${base - h}" width="3" height="${h}" fill="${ribbon}"/><rect x="${x - w / 2}" y="${base - h * 0.55}" width="${w}" height="3" fill="${ribbon}"/>` +
  `<path d="M${x} ${base - h}c-6 -6 -9 0 0 0c6 -6 9 0 0 0" stroke="${ribbon}" stroke-width="2" fill="none"/>`

// White caps on each tier of a tree drawn by the scene's tree(x, base, h).
const snowcap = (x: number, base: number, h: number) =>
  [0, 0.3, 0.55]
    .map((t, i) => {
      const top = base - h + t * h
      const bw = h * 0.42 * (0.6 + i * 0.2) * 0.34
      const y = top + h * 0.17

      return `M${p(x)} ${p(top)}L${p(x + bw)} ${p(y)}Q${p(x + bw * 0.5)} ${p(y - 3)} ${p(x)} ${p(y + 2)}Q${p(x - bw * 0.5)} ${p(y - 3)} ${p(x - bw)} ${p(y)}Z`
    })
    .join('')

export const DOORS: Door[] = [
  {
    name: 'a star on the tree',
    line: 'A star on the tree. Unlike your build, it is actually shining.',
    right: star(1470, 697, 11, 'astar twinkle'),
  },
  {
    name: 'a snowman',
    line: 'A snowman. Same energy as your uncommitted changes: cold, and slowly melting away.',
    right: `<g class="snowman"><circle class="snowball" cx="1250" cy="880" r="16"/><circle class="snowball" cx="1250" cy="857" r="12"/><circle class="snowball" cx="1250" cy="838" r="9"/>
<circle cx="1247" cy="836" r="1.3" fill="#222"/><circle cx="1253.5" cy="836" r="1.3" fill="#222"/><path d="M1250 839.5l9 1.5l-9 1.5z" fill="#e8822d"/>
<circle cx="1250" cy="852" r="1.4" fill="#222"/><circle cx="1250" cy="859" r="1.4" fill="#222"/><circle cx="1250" cy="866" r="1.4" fill="#222"/>
<path d="M1239 855l-13 -9m4 3l-3 -5M1261 855l13 -10m-4 3l4 -5" stroke="#6b4a32" stroke-width="1.8" stroke-linecap="round" fill="none"/></g>`,
  },
  {
    name: 'red ornaments',
    line: 'Red ornaments. Like your CI, but festive.',
    left: balls('orn-red', [
      [80, 770],
      [102, 792],
      [70, 812],
      [112, 836],
      [86, 856],
    ]),
  },
  {
    name: 'a moon',
    line: 'A moon. It has been up since your last successful deploy.',
    sky: '<path class="moon" d="M210 82a38 38 0 1 0 0 76a50 50 0 0 1 0 -76z"/>',
  },
  {
    name: 'a red present',
    line: "A present! It's a ticket titled 'small change, should be quick'.",
    right: gift(1432, 890, 18, 14, '#c0293b', '#e8c55a'),
  },
  {
    name: 'a candy cane',
    line: 'A candy cane: sweet, striped, and still more structured than your codebase.',
    right:
      '<path d="M1212 900V858a7 7 0 0 1 14 0v4" stroke="#fdfdfd" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M1212 900V858a7 7 0 0 1 14 0v4" stroke="#d3263a" stroke-width="4.5" stroke-dasharray="4 4" fill="none"/>',
  },
  {
    name: 'gold ornaments',
    line: 'Gold ornaments. The only gold standard in this repo.',
    left: balls(
      'orn-gold',
      [
        [182, 826],
        [201, 846],
        [177, 866],
        [206, 882],
      ],
      3.5,
    ),
  },
  {
    name: 'a cardinal',
    line: 'A cardinal. It is here to watch you rename variables.',
    left: '<g><path d="M181 783l-8 5l7 -1z" fill="#8e1b22"/><ellipse cx="190" cy="783" rx="9" ry="6" fill="#c8202e"/><circle cx="197" cy="776" r="4.6" fill="#d02533"/><path d="M195 772l1 -6l3 5z" fill="#d02533"/><path d="M200 776l5 1.4l-5 1.4z" fill="#f0a030"/><path d="M196 775l4 -0.5l0 4z" fill="#1a1a1a"/><circle cx="198" cy="775.4" r=".8" fill="#fff"/></g>',
  },
  {
    name: 'a green present',
    line: 'A green present. Greener than your test suite.',
    right: gift(1506, 892, 16, 12, '#2f8f4e', '#c0293b'),
  },
  {
    name: 'fairy lights',
    line: "Fairy lights. Each bulb is a TODO you'll never get to.",
    left: (
      [
        [62, 760, 116, 790],
        [50, 805, 126, 838],
        [36, 850, 140, 878],
      ] as const
    )
      .map(([x1, y1, x2, y2]) =>
        Array.from({ length: 7 }, (_, i) => {
          const t = i / 6

          return `<circle class="fairy f${i % 3}" cx="${p(x1 + (x2 - x1) * t)}" cy="${p(y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 6)}" r="1.8"/>`
        }).join(''),
      )
      .join(''),
  },
  {
    name: 'a lantern',
    line: "A lantern, for the 2 AM debugging session you're about to have.",
    right:
      '<path d="M1120 900V818h16" stroke="#3b3631" stroke-width="3" fill="none"/><circle class="glow" cx="1134" cy="834" r="16"/><path d="M1129 822h10l2 4v16h-14v-16z" fill="#2c2825"/><rect x="1130" y="827" width="8" height="13" fill="#ffd27a"/><path d="M1128 822l6 -4l6 4" fill="#2c2825"/>',
  },
  {
    name: 'a gingerbread man',
    line: "A gingerbread man. Run, run, as fast as you can; you can't await him, he's fire-and-forget.",
    right:
      '<path d="M1292 873a5 5 0 1 1 0.1 0zM1292 877c-4 0 -9 1 -11 3c-1 2 1 3 3 2l4 -2l-1 9l-4 8c-1 2 2 3 3 1l6 -7l6 7c1 2 4 1 3 -1l-4 -8l-1 -9l4 2c2 1 4 0 3 -2c-2 -2 -7 -3 -11 -3z" fill="#a86a3a"/><circle cx="1290.3" cy="867" r=".8" fill="#fff"/><circle cx="1293.7" cy="867" r=".8" fill="#fff"/><circle cx="1292" cy="882" r=".9" fill="#fff"/><circle cx="1292" cy="886" r=".9" fill="#fff"/>',
  },
  {
    name: 'snow on the trees',
    line: 'Fresh snow on the trees. Pristine, unlike your git history.',
    left: `<path class="cap" d="${snowcap(90, 880, 150)}${snowcap(190, 900, 110)}"/>`,
    right: `<path class="cap" d="${snowcap(1360, 885, 120)}${snowcap(1470, 890, 190)}"/>`,
  },
  {
    name: 'a shooting star',
    line: "A shooting star. Make a wish. 'Zero merge conflicts' is not on the menu.",
    sky: '<g class="shooting"><path d="M1200 60l-90 40" stroke="url(#streak)" stroke-width="2.4" stroke-linecap="round"/><circle cx="1110" cy="100" r="2.6" fill="#fff8d6"/></g>',
  },
  {
    name: 'a gold present',
    line: "A gold present. It's tech debt, wrapped nicely.",
    left: gift(132, 884, 15, 11, '#d4a62a', '#c0293b'),
  },
  {
    name: 'a sled',
    line: 'A sled. Downhill, like the sprint velocity.',
    right:
      '<path d="M1150 899h40q8 0 8 -7" stroke="#5a3b26" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M1158 899v-6M1182 899v-6" stroke="#5a3b26" stroke-width="2"/><rect x="1152" y="888" width="38" height="5" rx="2" fill="#b0743e"/>',
  },
  {
    name: 'blue ornaments',
    line: 'Blue ornaments. Matching the mood of Monday stand-ups.',
    right: balls(
      'orn-blue',
      [
        [1352, 812],
        [1374, 838],
        [1345, 858],
        [1386, 868],
      ],
      3.8,
    ),
  },
  {
    name: 'the northern lights',
    line: 'Northern lights. Even the sky is doing more frontend work than you.',
    skyBack:
      '<g class="aurora"><path d="M-80 120Q300 40 640 110T1280 90T1680 70V160Q1280 180 960 150T320 170T-80 200Z" fill="url(#aurora)"/><path d="M-80 60Q400 10 800 70T1680 40V90Q1200 110 800 100T-80 120Z" fill="url(#aurora)" opacity=".6"/></g>',
  },
  {
    name: "the snowman's scarf and hat",
    line: 'The snowman got a scarf and a top hat. He has been promoted to senior snowman.',
    right:
      '<path d="M1241 845q9 4 18 0v4q-9 4 -18 0z" fill="#c0293b"/><path d="M1254 848l3 12l4 -1l-3 -11z" fill="#c0293b"/><rect x="1243" y="827" width="14" height="3" fill="#1d1d1d"/><rect x="1245.5" y="815" width="9" height="13" fill="#1d1d1d"/><rect x="1245.5" y="824" width="9" height="2" fill="#c0293b"/>',
  },
  {
    name: 'a blue present',
    line: 'Another present. Inside: a dependency upgrade with breaking changes.',
    right: gift(1468, 894, 14, 11, '#3d6fb8', '#f2f2f2'),
  },
  {
    name: 'an owl',
    line: 'An owl. The only one here who reviews PRs at night.',
    left: '<g><ellipse cx="52" cy="836" rx="7" ry="9" fill="#8a7158"/><path d="M45 829l2 -5l3 4M59 829l-2 -5l-3 4" fill="#8a7158"/><circle cx="49" cy="832" r="2.8" fill="#f3e6c4"/><circle cx="55" cy="832" r="2.8" fill="#f3e6c4"/><circle cx="49" cy="832" r="1.3" fill="#1a1a1a"/><circle cx="55" cy="832" r="1.3" fill="#1a1a1a"/><path d="M51 835l1 2l1 -2z" fill="#e0a43a"/><ellipse cx="52" cy="840" rx="4" ry="4.5" fill="#c9b08e"/></g>',
  },
  {
    name: 'a stocking',
    line: 'A stocking. Naughty-list members, check it for coal.',
    right:
      '<path d="M1121 852h9v12l5 4c3 3 0 7 -4 6l-9 -4c-2 -1 -2 -3 -1 -5z" fill="#c0293b"/><rect x="1119.5" y="849" width="12" height="5" rx="2" fill="#f4f1ea"/>',
  },
  {
    name: 'the Christmas star',
    line: 'The Christmas star. Follow it, like you follow Stack Overflow answers from 2013.',
    sky: '<g class="twinkle"><circle cx="1420" cy="110" r="22" fill="url(#starglow)"/><path class="xstar" d="M1420 84L1424 106L1446 110L1424 114L1420 136L1416 114L1394 110L1416 106Z"/></g>',
  },
  {
    name: "Santa's sleigh",
    line: "Santa's sleigh is out. On autopilot, obviously: Santa is too busy being fat.",
    sky: `<g class="sleigh">${[0, 1, 2]
      .map(i => {
        const x = 1180 + i * 42

        return `<path d="M${x} 214q6 -10 20 -10q4 -8 10 -6l-3 4q4 4 2 8l-6 2v10h-3v-8h-10v8h-3v-9q-6 0 -7 1z"/><path d="M${x + 25} 198l3 -9m-1 3l4 -2m-6 -1l-4 -4" stroke-width="1.4" fill="none"/>`
      })
      .join(
        '',
      )}<path d="M1300 218h-14" stroke-width="1" fill="none"/><path d="M1308 206h38q6 0 6 8v6h-38q-8 0 -8 -10z"/><path d="M1300 226h56q6 0 6 -4" stroke-width="2" fill="none"/></g>`,
  },
]

/** The date in December (1 to 31), or 0 in any other month. Days 25 to 31 keep all 24 doors open. */
export const adventDay = (now: number) => {
  const d = new Date(now)

  return d.getMonth() === 11 ? d.getDate() : 0
}

export const advent = (day: number) => {
  const open = DOORS.slice(0, Math.max(0, Math.min(day, 24)))

  return {
    skyBack: open.map(d => d.skyBack ?? '').join(''),
    sky: open.map(d => d.sky ?? '').join(''),
    left: open.map(d => d.left ?? '').join(''),
    right: open.map(d => d.right ?? '').join(''),
  }
}

export const ADVENT_DEFS = `<linearGradient id="streak" x1="1" x2="0"><stop offset="0" stop-color="#fff8d6" stop-opacity="0"/><stop offset="1" stop-color="#fff8d6"/></linearGradient>
<linearGradient id="aurora" x1="0" x2="1"><stop offset="0" stop-color="#43d17a"/><stop offset=".5" stop-color="#3fc6b4"/><stop offset="1" stop-color="#7d6bd8"/></linearGradient>
<radialGradient id="starglow"><stop offset="0" stop-color="#fff6c9" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient>
<radialGradient id="lanternglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`

export const ADVENT_CSS = `.astar{fill:#f2c94c;stroke:#c99a2e;stroke-width:1}
.snowball{fill:#fbfcfd;stroke:#c3ced8;stroke-width:.9}
.orn-red{fill:#c8202e}.orn-gold{fill:#d9ad35}.orn-blue{fill:#3d78c9}
.fairy{opacity:.9}.f0{fill:#ff6b6b}.f1{fill:#ffd84d}.f2{fill:#6bc8ff}
.cap{fill:#fbfcfd}
.moon{fill:#f3edd6;opacity:.75}
.glow{fill:url(#lanternglow)}
.aurora{opacity:.1}
.xstar{fill:#fff6c9}
.sleigh path{fill:#4a3527;stroke:#4a3527}
.shooting{opacity:.75}
@media (prefers-color-scheme: dark){
.snowball{fill:#e8eef0;stroke:none}.cap{fill:#e3ebe7}
.moon{fill:#f6ecc4;opacity:1}
.aurora{opacity:.28}
.sleigh path{fill:#e9d58f;stroke:#e9d58f}
}`
