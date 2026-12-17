import type { BodyType, Transmission } from '../domain/types';

/**
 * Fotos ilustrativas (SVG) para os anúncios de exemplo. Carros genéricos, sem marca.
 * Geradas em tempo de execução: não pesam no repositório e servem para testar galeria,
 * cards e o fluxo de câmbio (o interior mostra alavanca manual em H ou seletor P-R-N-D).
 */

const COLOR_HEX: Record<string, string> = {
  branco: '#eeeeec',
  prata: '#b9bec4',
  cinza: '#6f757c',
  preto: '#26262a',
  vermelho: '#c62828',
  azul: '#1f5fa8',
  laranja: '#e8762c',
  verde: '#2e7d4f',
  amarelo: '#e9b824',
  marrom: '#6d4c3d',
};

export function colorHex(name: string): string {
  const k = name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  return COLOR_HEX[k] ?? '#8a9099';
}

/** Clareia (+) ou escurece (-) uma cor hex. */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const svg = (body: string, bg: [string, string] = ['#ece7e1', '#cfc7bd']) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
<radialGradient id="sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>
<rect width="800" height="500" fill="url(#bg)"/>
<rect y="392" width="800" height="108" fill="#000" opacity=".05"/>
${body}
</svg>`;

const uri = (s: string) => `data:image/svg+xml;utf8,${encodeURIComponent(s.replace(/\n/g, ''))}`;

function wheel(cx: number, cy: number, r: number) {
  const spokes = Array.from({ length: 5 }, (_, i) => {
    const a = (i * 72 - 90) * (Math.PI / 180);
    return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * r * 0.6).toFixed(1)}" y2="${(cy + Math.sin(a) * r * 0.6).toFixed(1)}" stroke="#7d838b" stroke-width="${r * 0.13}" stroke-linecap="round"/>`;
  }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#18181b"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1f1f23"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.66}" fill="#c9cdd2"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="#a9aeb5"/>${spokes}
<circle cx="${cx}" cy="${cy}" r="${r * 0.14}" fill="#5c6168"/>`;
}

/** Silhueta lateral por carroceria: [corpo, vidros, eixo traseiro, eixo dianteiro, raio da roda]. */
const SIDE: Record<BodyType, { body: string; glass: string; pillar: number; wheels: [number, number]; r: number }> = {
  hatch: {
    body: 'M110 385 L112 318 Q114 292 140 282 L190 234 Q205 219 232 217 L468 215 Q505 215 530 237 L590 284 L668 298 Q700 305 705 332 L708 385 Z',
    glass: 'M200 284 L232 236 Q240 229 252 229 L462 228 Q488 228 506 246 L548 284 Z',
    pillar: 352, wheels: [228, 584], r: 48,
  },
  sedan: {
    body: 'M92 385 L95 322 Q97 303 122 299 L212 291 L270 233 Q285 218 312 216 L478 214 Q512 214 536 236 L596 284 L676 298 Q706 305 710 332 L712 385 Z',
    glass: 'M245 290 L292 240 Q300 230 314 230 L470 228 Q495 228 512 245 L556 286 Z',
    pillar: 392, wheels: [218, 592], r: 48,
  },
  suv: {
    body: 'M106 385 L108 300 Q110 272 132 262 L162 202 Q170 186 196 185 L498 184 Q526 184 546 205 L602 262 L676 276 Q706 283 709 312 L711 385 Z',
    glass: 'M150 262 L180 206 Q186 197 200 197 L492 196 Q514 196 530 212 L574 262 Z',
    pillar: 360, wheels: [226, 588], r: 54,
  },
  picape: {
    body: 'M88 385 L88 288 L332 288 L342 212 Q347 193 370 192 L494 191 Q520 191 538 209 L596 268 L680 281 Q708 287 711 316 L713 385 Z',
    glass: 'M350 266 L356 214 Q358 204 372 204 L490 203 Q512 203 526 218 L566 266 Z',
    pillar: 446, wheels: [210, 600], r: 54,
  },
  minivan: {
    body: 'M100 385 L102 290 Q104 220 150 200 Q175 190 210 189 L500 188 Q530 188 552 210 L612 268 L680 282 Q708 289 711 318 L713 385 Z',
    glass: 'M140 262 L160 214 Q170 202 196 201 L494 200 Q516 200 532 216 L578 262 Z',
    pillar: 330, wheels: [220, 596], r: 50,
  },
  coupe: {
    body: 'M100 385 L102 322 Q104 300 130 294 L235 270 Q300 215 360 212 L470 212 Q510 214 540 240 L600 286 L676 300 Q706 307 710 334 L712 385 Z',
    glass: 'M262 272 Q310 228 360 225 L462 225 Q492 227 512 246 L552 282 Z',
    pillar: 420, wheels: [222, 590], r: 48,
  },
};

function side(color: string, body: BodyType) {
  const s = SIDE[body];
  const [rx, fx] = s.wheels;
  const top = shade(color, 0.25), bot = shade(color, -0.3);
  return svg(`<defs><linearGradient id="paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4552"/><stop offset=".5" stop-color="#1d242c"/><stop offset="1" stop-color="#46525f"/></linearGradient></defs>
<ellipse cx="410" cy="392" rx="330" ry="22" fill="url(#sh)"/>
<path d="${s.body}" fill="url(#paint)" stroke="${shade(color, -0.45)}" stroke-width="2"/>
<clipPath id="gl"><path d="${s.glass}"/></clipPath>
<path d="${s.glass}" fill="url(#glass)"/>
<rect x="${s.pillar - 6}" y="150" width="12" height="160" fill="${shade(color, -0.2)}" clip-path="url(#gl)"/>
<path d="M130 322 L690 318" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"/>
<rect x="${s.pillar - 80}" y="300" width="34" height="6" rx="3" fill="${shade(color, -0.35)}"/>
<rect x="${s.pillar + 40}" y="300" width="34" height="6" rx="3" fill="${shade(color, -0.35)}"/>
<path d="M${s.pillar - 4} 286 L${s.pillar - 4} 372" stroke="${shade(color, -0.4)}" stroke-width="2"/>
<rect x="690" y="312" width="18" height="14" rx="4" fill="#fff6d6"/>
<rect x="${body === 'picape' ? 88 : 104}" y="318" width="14" height="16" rx="3" fill="#b71c1c"/>
<rect x="680" y="350" width="32" height="10" rx="4" fill="${shade(color, -0.5)}"/>
<circle cx="${rx}" cy="${385 - s.r * 0.25}" r="${s.r + 14}" fill="#141416"/>
<circle cx="${fx}" cy="${385 - s.r * 0.25}" r="${s.r + 14}" fill="#141416"/>
${wheel(rx, 385 - s.r * 0.25 + 4, s.r)}${wheel(fx, 385 - s.r * 0.25 + 4, s.r)}`);
}

function front(color: string, body: BodyType, rear = false) {
  const tall = body === 'suv' || body === 'picape' || body === 'minivan';
  const roofY = tall ? 120 : 150;
  const top = shade(color, 0.25), bot = shade(color, -0.3);
  const lights = rear
    ? `<rect x="214" y="${roofY + 150}" width="96" height="26" rx="8" fill="#c62828"/><rect x="490" y="${roofY + 150}" width="96" height="26" rx="8" fill="#c62828"/>
<rect x="222" y="${roofY + 156}" width="40" height="8" rx="4" fill="#ff8a80"/><rect x="538" y="${roofY + 156}" width="40" height="8" rx="4" fill="#ff8a80"/>`
    : `<rect x="210" y="${roofY + 146}" width="100" height="30" rx="12" fill="#fffaf0" stroke="#9aa0a6" stroke-width="3"/><rect x="490" y="${roofY + 146}" width="100" height="30" rx="12" fill="#fffaf0" stroke="#9aa0a6" stroke-width="3"/>
<rect x="320" y="${roofY + 150}" width="160" height="${tall ? 70 : 52}" rx="12" fill="#202226"/>
${[0, 1, 2, 3].map((i) => `<rect x="332" y="${roofY + 160 + i * (tall ? 15 : 11)}" width="136" height="4" rx="2" fill="#3b3e45"/>`).join('')}`;
  return svg(`<defs><linearGradient id="paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".6" stop-color="${color}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5664"/><stop offset="1" stop-color="#1b2128"/></linearGradient></defs>
<ellipse cx="400" cy="394" rx="270" ry="20" fill="url(#sh)"/>
<rect x="196" y="340" width="70" height="56" rx="10" fill="#151517"/><rect x="534" y="340" width="70" height="56" rx="10" fill="#151517"/>
<path d="M190 360 L196 ${roofY + 120} Q210 ${roofY + 96} 250 ${roofY + 88} L280 ${roofY} Q290 ${roofY - 14} 320 ${roofY - 16} L480 ${roofY - 16} Q510 ${roofY - 14} 520 ${roofY} L550 ${roofY + 88} Q590 ${roofY + 96} 604 ${roofY + 120} L610 360 Q610 372 596 372 L204 372 Q190 372 190 360 Z" fill="url(#paint)" stroke="${shade(color, -0.45)}" stroke-width="2"/>
<path d="M292 ${roofY + 4} Q300 ${roofY - 4} 322 ${roofY - 5} L478 ${roofY - 5} Q500 ${roofY - 4} 508 ${roofY + 4} L534 ${roofY + 84} L266 ${roofY + 84} Z" fill="url(#glass)"/>
<path d="M240 ${roofY + 106} L560 ${roofY + 106}" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
${lights}
<rect x="350" y="${rear ? roofY + 196 : 316}" width="100" height="28" rx="4" fill="#f7f7f5" stroke="#555" stroke-width="2"/>
<rect x="350" y="${rear ? roofY + 196 : 316}" width="100" height="8" rx="2" fill="#1f4e9c"/>
<rect x="204" y="346" width="392" height="14" rx="6" fill="${shade(color, -0.45)}"/>
<path d="M252 ${roofY + 92} L214 ${roofY + 80} Q204 ${roofY + 80} 204 ${roofY + 90} L206 ${roofY + 104} L250 ${roofY + 100} Z" fill="${shade(color, -0.25)}"/><path d="M548 ${roofY + 92} L586 ${roofY + 80} Q596 ${roofY + 80} 596 ${roofY + 90} L594 ${roofY + 104} L550 ${roofY + 100} Z" fill="${shade(color, -0.25)}"/>`);
}

function interior(transmission: Transmission, trimColor: string) {
  const manual = transmission === 'manual';
  const shifter = manual
    ? `<g transform="translate(400 372)">
<path d="M-80 70 Q-80 -20 0 -24 Q80 -20 80 70 Z" fill="#2b2b2f"/>
<path d="M-22 70 L-14 -4 L14 -4 L22 70 Z" fill="#1a1a1c"/>
<rect x="-6" y="-70" width="12" height="70" rx="6" fill="#9aa0a6"/>
<circle cx="0" cy="-78" r="26" fill="#111113"/><circle cx="-6" cy="-86" r="8" fill="#3a3a3f"/>
<g stroke="#e6e6e6" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M-14 -88 L-14 -68 M0 -88 L0 -68 M14 -88 L14 -68 M-14 -78 L14 -78"/></g>
<g fill="#cfcfd2" font-family="Arial, sans-serif" font-size="11" font-weight="700" text-anchor="middle"><text x="-50" y="20">1</text><text x="-50" y="48">2</text><text x="-18" y="20">3</text><text x="-18" y="48">4</text><text x="18" y="20">5</text><text x="18" y="48">R</text></g>
<g stroke="#cfcfd2" stroke-width="2"><path d="M-50 26 L-50 36 M-18 26 L-18 36 M18 26 L18 36 M-50 31 L18 31"/></g>
</g>
<g transform="translate(250 430)"><rect x="-26" y="0" width="52" height="36" rx="6" fill="#2a2a2e"/><rect x="-22" y="4" width="44" height="10" rx="3" fill="#4a4a50"/></g>`
    : `<g transform="translate(400 372)">
<path d="M-80 70 Q-80 -20 0 -24 Q80 -20 80 70 Z" fill="#2b2b2f"/>
<rect x="-44" y="-10" width="88" height="80" rx="10" fill="#1a1a1c"/>
<rect x="-4" y="-2" width="8" height="66" rx="4" fill="#0d0d0e"/>
<path d="M-18 -60 Q-22 -16 -12 6 L12 6 Q22 -16 18 -60 Q0 -74 -18 -60 Z" fill="#141416"/>
<rect x="-10" y="-56" width="20" height="8" rx="3" fill="#3a3a3f"/>
<g fill="#e8e8ea" font-family="Arial, sans-serif" font-size="13" font-weight="700" text-anchor="start"><text x="16" y="10">P</text><text x="16" y="27">R</text><text x="16" y="44">N</text><text x="16" y="61" fill="#ff5a1f">D</text></g>
</g>`;
  return svg(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc4e4"/><stop offset="1" stop-color="#e6eef2"/></linearGradient>
<linearGradient id="dash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2d33"/><stop offset="1" stop-color="#18181b"/></linearGradient></defs>
<rect width="800" height="500" fill="#1c1c20"/>
<path d="M40 0 L760 0 L700 190 L100 190 Z" fill="url(#sky)"/>
<path d="M100 190 Q140 170 260 168 L540 168 Q660 170 700 190 Z" fill="#7a8a6a" opacity=".5"/>
<path d="M0 190 L800 190 L800 300 Q400 270 0 300 Z" fill="url(#dash)"/>
<rect x="250" y="210" width="110" height="46" rx="8" fill="#0c0c0e"/><rect x="258" y="218" width="94" height="30" rx="4" fill="#1d3b55"/>
<rect x="430" y="214" width="120" height="70" rx="8" fill="#0c0c0e"/><rect x="438" y="222" width="104" height="54" rx="4" fill="#253746"/>
<rect x="452" y="234" width="40" height="6" rx="3" fill="#8fb3cc"/><rect x="452" y="248" width="70" height="6" rx="3" fill="#5a7a90"/>
<path d="M0 300 Q400 270 800 300 L800 500 L0 500 Z" fill="#26262b"/>
<path d="M0 300 Q400 270 800 300 L800 312 Q400 282 0 312 Z" fill="${trimColor}" opacity=".55"/>
<circle cx="240" cy="330" r="110" fill="none" stroke="#111113" stroke-width="22"/>
<path d="M150 340 L330 340 M240 330 L240 420" stroke="#111113" stroke-width="18" stroke-linecap="round"/>
<circle cx="240" cy="336" r="34" fill="#202024"/>
${shifter}
<path d="M0 500 L0 380 Q40 360 90 370 L110 500 Z" fill="#2a2a2e"/><path d="M800 500 L800 380 Q760 360 710 370 L690 500 Z" fill="#2a2a2e"/>`);
}

export function mockPhotos(colorName: string, body: BodyType, transmission: Transmission): string[] {
  const c = colorHex(colorName);
  return [uri(side(c, body)), uri(front(c, body)), uri(interior(transmission, c)), uri(front(c, body, true))];
}
