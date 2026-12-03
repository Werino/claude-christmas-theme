import type { Scene } from '../types'
import { advent, ADVENT_CSS, ADVENT_DEFS } from './advent.js'
import { bubble, BUBBLE_CSS } from './jokes.js'
import { santa, SANTA_CSS } from './santa.js'

export const STEPS = 16

// Fixed seed so the scene is the same every load.
let seed = 1225
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const r1 = (n: number) => n.toFixed(1)

// A dot as path data, so a whole layer of them is one shape for the browser to track.
const dot = (x: number, y: number, r: number) =>
  `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`

// Each layer holds its flakes twice, one screen apart, and slides down one screen per loop: seamless.
// The whole layer is a single path: one shape instead of a hundred.
const flakes = (count: number, size: [number, number], crystal: boolean) => {
  let d = ''

  for (let i = 0; i < count; i++) {
    const x = rand() * 1600
    const y = rand() * 1000
    const s = size[0] + rand() * (size[1] - size[0])

    for (const dy of [0, -1000]) {
      const cy = y + dy

      if (crystal) {
        for (const a of [0, 60, 120]) {
          const dx = Math.cos((a * Math.PI) / 180) * s
          const dyy = Math.sin((a * Math.PI) / 180) * s
          d += `M${r1(x - dx)} ${r1(cy - dyy)}L${r1(x + dx)} ${r1(cy + dyy)}`
        }
      } else {
        d += dot(x, cy, s)
      }
    }
  }

  return `<path class="${crystal ? 'xtals' : 'dots'}" d="${d}"/>`
}

const stars = `<path class="star" d="${Array.from({ length: 40 }, () => dot(rand() * 1600, rand() * 420, 0.8 + rand() * 1.4)).join('')}"/>`

const tree = (x: number, base: number, h: number) => {
  const w = h * 0.42
  const tiers = [0, 0.3, 0.55].map((t, i) => {
    const top = base - h + t * h
    const bw = w * (0.6 + i * 0.2)
    const bot = top + h * 0.5

    return `M${r1(x)} ${r1(top)}L${r1(x + bw)} ${r1(bot)}L${r1(x - bw)} ${r1(bot)}Z`
  })

  return `<path class="tree" d="${tiers.join('')}"/><rect class="trunk" x="${r1(x - h * 0.04)}" y="${r1(base - h * 0.07)}" width="${r1(h * 0.08)}" height="${r1(h * 0.09)}"/>`
}

const bulbs = Array.from({ length: 9 }, (_, i) => {
  const t = (i + 1) / 10

  return { x: 1468 + (rand() - 0.5) * 70 * t * 2, y: 735 + t * 150, color: i % 3 }
})

// The goblin takes them from the top down; a taken one leaves a dark socket.
const lights = (stolen: number) =>
  bulbs
    .map((b, i) =>
      i < stolen
        ? `<circle class="socket" cx="${r1(b.x)}" cy="${r1(b.y)}" r="1.6"/>`
        : `<circle class="bulb b${b.color}" cx="${r1(b.x)}" cy="${r1(b.y)}" r="3.2"/>`,
    )
    .join('')

const snow = `<g class="snow"><g class="sway2"><g class="far">${flakes(80, [1.2, 2.2], false)}</g></g>
<g class="sway"><g class="mid">${flakes(45, [2.4, 3.6], false)}</g></g>
<g class="sway2"><g class="near">${flakes(18, [5, 8], true)}</g></g></g>`

// Lumps of coal by Santa's boots, one per sin, up to a dozen. They sit on top of any snowdrift,
// so the evidence is never buried. ponytail: assumes the corner box is height-limited (any landscape window).
const COAL_ROWS = [4, 3, 3, 2]
const coal = (n: number, snowTurns: number) => {
  const ground = Math.min(897, 640 + (driftTop(snowTurns) / 1000 - 0.62) * 947 + 6)
  let out = ''
  let left = Math.min(n, 12)

  COAL_ROWS.forEach((count, row) => {
    for (let i = 0; i < count && left > 0; i++, left--) {
      const x = 420 + row * 8 + i * 16
      const y = ground - row * 11
      out += `<path class="coal" d="M${x - 7} ${r1(y + 1)}l3 -6l6 -1l5 4l-1 6l-7 2Z"/>`
    }
  })

  return out
}

// A drift that rises one step per uncommitted turn, burying Santa from the boots up.
const driftTop = (turns: number) => (turns <= 0 ? 1000 : 900 - (Math.min(turns, 10) / 10) * 70)
const drift = (turns: number) => {
  if (turns <= 0) {
    return ''
  }
  const top = driftTop(turns)

  return `<path class="drift" d="M0 ${r1(top + 12)}Q200 ${r1(top - 6)} 420 ${r1(top + 4)}T840 ${r1(top)}T1240 ${r1(top + 8)}T1600 ${r1(top - 2)}V1000H0Z"/>`
}

// Our own goblin: olive skin, long nose, a pointed ear and a mustard-and-brown striped stocking cap, peeking
// from behind the big tree with a stolen bulb.
const goblin = (stolen: number) => `<g class="goblin">
<path d="M1420 813Q1408 819 1398 826" stroke="#6f7d47" stroke-width="5" stroke-linecap="round" fill="none"/>
<circle cx="1396" cy="828" r="4.5" fill="#8c9a5e"/>
${stolen > 0 ? '<circle cx="1391" cy="834" r="3.4" fill="#c0293b"/><path d="M1393 830l3 -4" stroke="#555" stroke-width="1.2"/>' : ''}
<path d="M1416 800L1397 791L1415 805Z" fill="#8c9a5e"/><path d="M1414 799L1402 793L1413 802Z" fill="#6f7d47"/>
<ellipse cx="1428" cy="802" rx="14" ry="12" fill="#8c9a5e"/>
<path d="M1414 796Q1417 780 1430 780Q1441 781 1443 796Z" fill="#c4922f"/>
<path d="M1416.5 788Q1430 784 1441.5 788L1442.3 791.5Q1430 787.5 1415.6 791.5Z" fill="#5e4a2a"/>
<path d="M1421 785Q1411 776 1404 780L1407 784Q1412 781 1419 789Z" fill="#c4922f"/><path d="M1410 779.5l2.6 3.6" stroke="#5e4a2a" stroke-width="2.4"/>
<circle cx="1404" cy="781" r="3.3" fill="#5e4a2a"/>
<rect x="1412" y="794" width="33" height="4" rx="2" fill="#5e4a2a"/>
<ellipse cx="1423" cy="803.5" rx="3" ry="3.1" fill="#f4f1e6"/><ellipse cx="1433" cy="803.5" rx="3" ry="3.1" fill="#f4f1e6"/>
<circle cx="1422.3" cy="803.9" r="1.6" fill="#1d1d1d"/><circle cx="1432.3" cy="803.9" r="1.6" fill="#1d1d1d"/>
<path d="M1419 800l6 1.2M1437 800l-5 1.2" stroke="#4d5732" stroke-width="1.4" stroke-linecap="round"/>
<path d="M1427 805L1413 810L1428 809Z" fill="#7a884c"/>
<path d="M1421 811Q1429 816 1437 810" stroke="#2b2a1c" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<rect x="1425" y="811.6" width="2.2" height="2.4" rx=".5" fill="#f4f1e6"/>
</g>`

// Root has no viewBox: sky fills the box, snow is a cropped canvas, hills stretch, trees stay pinned to the corners.
// The only things that move: the snow layers. Everything else is drawn still, so the browser repaints
// only what snow crosses. Each loop and its period in seconds (an alternating one returns after twice its duration).
const LOOPS: [string, number][] = [
  ['.far', 90],
  ['.mid', 60],
  ['.near', 40],
  ['.sway', 18],
  ['.sway2', 26],
]

/** A negative delay starts each loop where it would be at `now`, so a redraw continues the motion. */
const phase = (now: number) =>
  LOOPS.map(([sel, period]) => `${sel}{animation-delay:-${((now / 1000) % period).toFixed(2)}s}`).join('')

export const scene = (s: Scene, now = 0) => {
  const adv = advent(s.advent)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
.sky0{stop-color:#dfe8ef}.sky1{stop-color:#f4f7f3}
.star{fill:#ffffff;opacity:0}
.hill1{fill:#ffffff}.hill2{fill:#eef3f6}
.tree{fill:#2f6b47}.trunk{fill:#6b4a32}
.bulb{opacity:.85}.b0{fill:#c0293b}.b1{fill:#c9a227}.b2{fill:#3d8fd1}
.dots{fill:#a9bccd}.xtals{stroke:#a9bccd;stroke-width:1.6;stroke-linecap:round;fill:none}
@media (prefers-color-scheme: dark){
.sky0{stop-color:#08110d}.sky1{stop-color:#132219}
.star{opacity:.7}
.hill1{fill:#c9d6d0;opacity:.16}.hill2{fill:#dfe8e3;opacity:.1}
.tree{fill:#1f4a33}.trunk{fill:#3a2818}
.dots{fill:#ffffff}.xtals{stroke:#ffffff}
}
.far{opacity:.5;animation:fall 90s linear infinite}
.mid{opacity:.75;animation:fall 60s linear infinite}
.near{opacity:.9;animation:fall 40s linear infinite}
.sway{animation:sway 9s ease-in-out infinite alternate}
.sway2{animation:sway 13s ease-in-out infinite alternate-reverse}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(1000px)}}
@keyframes sway{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
.socket{fill:#3a3a3a;opacity:.6}
.coal{fill:#2a2725;stroke:#5a5450;stroke-width:1}
.drift{fill:#ffffff;stroke:#cdd8e1;stroke-width:1.5}
@media (prefers-color-scheme: dark){.coal{fill:#161413;stroke:#77706a}.drift{fill:#4b5852;stroke:#7d8b84}.socket{fill:#8a8a8a}}
${SANTA_CSS}
${ADVENT_CSS}
${BUBBLE_CSS}
${phase(now)}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky0"/><stop offset="1" class="sky1"/></linearGradient>${ADVENT_DEFS}</defs>
<rect width="100%" height="100%" fill="url(#sky)"/>
<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${adv.skyBack}${stars}${adv.sky}</svg>
<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="none"><path class="hill2" d="M0 860Q260 790 520 850T1040 840T1600 820V1000H0Z"/></svg>
<svg x="0" y="62%" width="48%" height="38%" viewBox="0 640 480 360" preserveAspectRatio="xMinYMax meet">${tree(90, 880, 150)}${tree(190, 900, 110)}${adv.left}${santa(330, 902, s.level / STEPS)}${s.joke === '' ? '' : bubble(s.joke)}</svg>
<svg x="50%" y="62%" width="50%" height="38%" viewBox="1100 640 500 360" preserveAspectRatio="xMaxYMax meet">${s.goblinTurns > 0 ? goblin(s.stolen) : ''}${tree(1360, 885, 120)}${tree(1470, 890, 190)}${lights(s.stolen)}${adv.right}</svg>
<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="none"><path class="hill1" d="M0 900Q300 860 640 905T1260 890T1600 880V1000H0Z"/>${drift(s.snowTurns)}</svg>
<svg x="0" y="62%" width="48%" height="38%" viewBox="0 640 480 360" preserveAspectRatio="xMinYMax meet">${coal(
    Object.values(s.sins).reduce((a, n) => a + (n ?? 0), 0),
    s.snowTurns,
  )}</svg>
<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${snow}</svg>
</svg>`
}
