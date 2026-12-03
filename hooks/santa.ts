const p = (n: number) => n.toFixed(1)

// Fluffy fur along a line: overlapping puffs of slightly varied size, the same every draw.
const fluff = (x1: number, y1: number, x2: number, y2: number, n: number, r: number) => {
  let out = ''

  for (let i = 0; i <= n; i++) {
    const t = i / n
    const rr = r * (0.75 + ((i * 37) % 7) / 14)
    out += `<circle cx="${p(x1 + (x2 - x1) * t)}" cy="${p(y1 + (y2 - y1) * t)}" r="${p(rr)}"/>`
  }

  return `<g class="fluff">${out}</g>`
}

const DEFS = `<defs>
<radialGradient id="sCoat" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#e5505e"/><stop offset=".5" stop-color="#c0293b"/><stop offset="1" stop-color="#6e121c"/></radialGradient>
<linearGradient id="sPants" x1="0" x2="1"><stop offset="0" stop-color="#7d1520"/><stop offset=".45" stop-color="#c0293b"/><stop offset="1" stop-color="#7d1520"/></linearGradient>
<radialGradient id="sFur" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#efebe3"/><stop offset="1" stop-color="#cfc8bb"/></radialGradient>
<linearGradient id="sFurBand" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9d3c7"/></linearGradient>
<radialGradient id="sSkin" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#fbe3cf"/><stop offset=".65" stop-color="#ecbc9c"/><stop offset="1" stop-color="#d39a7c"/></radialGradient>
<radialGradient id="sNose" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6b7ab"/><stop offset="1" stop-color="#cf6f63"/></radialGradient>
<linearGradient id="sBoot" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3d3936"/><stop offset="1" stop-color="#0d0c0b"/></linearGradient>
<linearGradient id="sGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f7df84"/><stop offset=".5" stop-color="#c99a2e"/><stop offset="1" stop-color="#8a6416"/></linearGradient>
<radialGradient id="sHat" cx=".35" cy=".4" r=".8"><stop offset="0" stop-color="#df4553"/><stop offset=".6" stop-color="#b3222f"/><stop offset="1" stop-color="#6e121c"/></radialGradient>
</defs>`

/**
 * Santa with his feet at (x, ground), drawn in local units (about 155 tall) and scaled.
 * f is 0 (lean) to 1 (the context is nearly full and so is Santa).
 */
export const santa = (x: number, ground: number, f: number, scale = 0.88) => {
  const w = 22 + f * 38 // belly half-width
  const sh = 17 + f * 8 // shoulders
  const hw = w * 0.86 + 2 // coat hem
  const r = 13 + f * 2 // head, cheeks fill out too
  const leg = 6 + w * 0.25
  const armX = (sh + w) / 2 + 3
  const armTilt = Math.atan((w - sh + 4) / 44) * (180 / Math.PI)

  // Drawn as the right boot, toe pointing out; the left one is its mirror.
  const boot = (s: number) =>
    `<g transform="translate(${p(s * leg)} 0) scale(${s} 1)"><path d="M-7 -17H7V-6Q16 -7 15 0H-8Q-9 -6 -7 -8Z" fill="url(#sBoot)"/>` +
    `<ellipse cx="8" cy="-4" rx="4" ry="1.4" fill="#fff" opacity=".22"/></g>`
  const arm = (s: number) =>
    `<g transform="translate(${p(s * armX)} -73) rotate(${p(-s * armTilt)})">` +
    `<rect x="-8" y="-22" width="16" height="42" rx="8" fill="url(#sCoat)"/>` +
    `<rect x="-9.5" y="15" width="19" height="8" rx="4" fill="url(#sFurBand)"/>${fluff(-9, 23, 9, 23, 5, 2.2)}` +
    `<ellipse cx="0" cy="28" rx="6.5" ry="7" fill="url(#sBoot)"/><ellipse cx="${s * -5}" cy="25" rx="2.6" ry="3.6" fill="url(#sBoot)"/>` +
    `</g>`
  const strain =
    f > 0.7
      ? `<path class="strain" d="M${p(-w - 14)} -66l-7 -4M${p(-w - 15)} -57h-8M${p(w + 14)} -66l7 -4M${p(w + 15)} -57h8"/>` +
        `<path d="M${p(r + 3)} -121q4 7 0 10q-4 -3 0 -10z" fill="#8fc3ea"/>`
      : ''

  const beardStrands = [-8, -3, 2, 7]
    .map(
      dx =>
        `<path d="M${dx} -101q${dx > 0 ? 2 : -2} 9 ${dx > 0 ? 1 : -1} 17" stroke="#cfc6b6" stroke-width=".8" fill="none"/>`,
    )
    .join('')

  return `<g class="santa" transform="translate(${p(x)} ${p(ground)}) scale(${scale})">
${DEFS}
<ellipse class="santa-shadow" cx="0" cy="1" rx="${p(w + 14)}" ry="3.6"/>
<rect x="${p(-leg - 7)}" y="-36" width="14" height="24" fill="url(#sPants)"/><rect x="${p(leg - 7)}" y="-36" width="14" height="24" fill="url(#sPants)"/>
${boot(-1)}${boot(1)}
<g class="belly">
<path d="M${p(-sh)} -95C${p(-sh - 6)} -90 ${p(-w)} -80 ${p(-w)} -60C${p(-w)} -45 ${p(-hw - 2)} -37 ${p(-hw)} -30H${p(hw)}C${p(hw + 2)} -37 ${p(w)} -45 ${p(w)} -60C${p(w)} -80 ${p(sh + 6)} -90 ${p(sh)} -95Q0 -99 ${p(-sh)} -95Z" fill="url(#sCoat)"/>
<rect x="-5" y="-94" width="10" height="64" fill="url(#sFur)"/>${fluff(-5, -92, -5, -32, 12, 2)}${fluff(5, -92, 5, -32, 12, 2)}
<path d="M${p(-w + 0.5)} -62Q0 -56 ${p(w - 0.5)} -62V-52Q0 -46 ${p(-w + 0.5)} -52Z" fill="#1f1714"/>
<path d="M${p(-w + 2)} -60.5Q0 -55 ${p(w - 2)} -60.5" stroke="#4a3a33" stroke-width=".8" fill="none"/>
<rect x="-8" y="-63" width="16" height="14" rx="2.5" fill="none" stroke="url(#sGold)" stroke-width="3"/><path d="M-2 -56h6" stroke="url(#sGold)" stroke-width="1.6"/>
<rect x="${p(-hw - 2)}" y="-34" width="${p(hw * 2 + 4)}" height="9" rx="4.5" fill="url(#sFurBand)"/>${fluff(-hw - 1, -25.5, hw + 1, -25.5, Math.round(hw / 2.5), 2.4)}
</g>
${arm(-1)}${arm(1)}
${strain}
<ellipse cx="0" cy="-96" rx="${p(sh + 3)}" ry="5" fill="url(#sFurBand)"/>${fluff(-sh - 2, -95, sh + 2, -95, 8, 2.6)}
<ellipse cx="${p(-r)}" cy="-112" rx="2.6" ry="3.6" fill="#e2a988"/><ellipse cx="${p(r)}" cy="-112" rx="2.6" ry="3.6" fill="#e2a988"/>
<circle cx="0" cy="-112" r="${p(r)}" fill="url(#sSkin)"/>
${fluff(-r - 1, -120, -r + 1, -106, 4, 3)}${fluff(r + 1, -120, r - 1, -106, 4, 3)}
<circle cx="-7.5" cy="-107.5" r="3.6" fill="#e8858a" opacity=".38"/><circle cx="7.5" cy="-107.5" r="3.6" fill="#e8858a" opacity=".38"/>
<path d="M${p(-r - 1)} -111C${p(-r - 4)} -98 ${p(-r - 2)} -88 -10 -81Q-6 -76 -3 -80Q0 -74 3 -80Q6 -76 10 -81C${p(r + 2)} -88 ${p(r + 4)} -98 ${p(r + 1)} -111Q${p(r - 3)} -103 0 -103Q${p(-r + 3)} -103 ${p(-r - 1)} -111Z" fill="url(#sFur)"/>
${beardStrands}
<path d="M0 -105.5C-3 -108 -9 -108 -12.5 -103.5C-9 -104.5 -5 -102.5 0 -103.5ZM0 -105.5C3 -108 9 -108 12.5 -103.5C9 -104.5 5 -102.5 0 -103.5Z" fill="url(#sFurBand)"/>
<ellipse cx="0" cy="-109" rx="3" ry="2.6" fill="url(#sNose)"/>
<ellipse cx="-4.6" cy="-114" rx="1.5" ry="1.8" fill="#2a1f1a"/><ellipse cx="4.6" cy="-114" rx="1.5" ry="1.8" fill="#2a1f1a"/>
<circle cx="-4.1" cy="-114.6" r=".5" fill="#fff"/><circle cx="5.1" cy="-114.6" r=".5" fill="#fff"/>
<circle cx="-4.6" cy="-113.5" r="4" fill="#ffffff" fill-opacity=".12" stroke="#b8902a" stroke-width=".9"/><circle cx="4.6" cy="-113.5" r="4" fill="#ffffff" fill-opacity=".12" stroke="#b8902a" stroke-width=".9"/><path d="M-0.6 -114h1.2" stroke="#b8902a" stroke-width=".9"/>
<ellipse cx="-5" cy="-119.2" rx="4.4" ry="1.7" fill="url(#sFurBand)" transform="rotate(-8 -5 -119.2)"/><ellipse cx="5" cy="-119.2" rx="4.4" ry="1.7" fill="url(#sFurBand)" transform="rotate(8 5 -119.2)"/>
<path d="M${p(-r - 1)} -122C${p(-r + 3)} -139 2 -151 14 -148C22 -146 27 -139 26 -131C22 -137 15 -139 ${p(r - 1)} -124Z" fill="url(#sHat)"/>
${fluff(26, -131, 26, -131, 1, 3.5)}${fluff(23.5, -133, 28.5, -129, 2, 3)}
<rect x="${p(-r - 3)}" y="-126" width="${p(r * 2 + 6)}" height="8" rx="4" fill="url(#sFurBand)"/>${fluff(-r - 2, -122, r + 2, -122, 7, 2.6)}
</g>`
}

/** Light mode: hairline strokes on the white fur so it still reads against white snow (a filter cost every frame). */
export const SANTA_CSS = `.fluff circle{fill:#f4f1ea}
.santa-shadow{fill:#000;opacity:.16}
.santa [fill="url(#sFur)"],.santa [fill="url(#sFurBand)"]{stroke:#b3ab9c;stroke-width:.7}.fluff circle{stroke:#cfc7b8;stroke-width:.4}
.strain{stroke:#1c1a18;stroke-width:2;stroke-linecap:round;fill:none;opacity:.55}
@media (prefers-color-scheme: dark){.santa [fill="url(#sFur)"],.santa [fill="url(#sFurBand)"],.fluff circle{stroke:none}.santa-shadow{opacity:.35}.strain{stroke:#e5e0d4}}
`
