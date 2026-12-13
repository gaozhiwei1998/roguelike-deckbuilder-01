// CINDER LEDGER — hand-drawn inline SVG art: glyph icons, creature silhouettes,
// the Collector, and layered backdrops. No images, no emoji, fully offline.

const P = {
  sword:'M20 4 L34 4 L26 26 L30 30 L26 34 L22 30 L18 34 L14 30 L18 26 Z M8 36 L14 30 L18 34 L12 40 Z',
  dagger:'M26 4 L32 4 L24 24 L28 28 L24 32 L20 28 L16 32 L12 28 L16 24 Z',
  daggers:'M14 4 L20 4 L16 26 L10 26 Z M28 4 L34 4 L38 26 L32 26 Z M8 30 L18 30 L18 36 L8 36 Z M30 30 L40 30 L40 36 L30 36 Z',
  shield:'M24 4 L40 9 V22 C40 33 33 40 24 44 C15 40 8 33 8 22 V9 Z M24 10 L34 13 V22 C34 29 30 34 24 37 C18 34 14 29 14 22 V13 Z',
  flame:'M24 3 C28 12 38 16 38 28 A14 14 0 1 1 10 28 C10 19 16 15 19 9 C20 13 22 15 24 16 C23 11 23 7 24 3 Z',
  bell:'M24 5 a4 4 0 1 1 0.01 0 M14 34 C14 22 17 14 24 14 C31 14 34 22 34 34 L38 40 H10 Z M20 43 a4 4 0 0 0 8 0 Z',
  quill:'M38 4 C26 6 12 18 9 36 L6 44 L14 41 C32 38 42 24 44 8 Z M14 34 C20 26 28 18 36 12 L38 16 C30 22 22 29 17 36 Z',
  eye:'M4 24 C12 12 20 8 24 8 C28 8 36 12 44 24 C36 36 28 40 24 40 C20 40 12 36 4 24 Z M24 16 a8 8 0 1 0 0.01 0 M24 20 a4 4 0 1 1 -0.01 0',
  moon:'M36 6 A19 19 0 1 0 42 34 A15 15 0 0 1 36 6 Z',
  key:'M16 8 a10 10 0 1 0 7 17 L40 42 L45 37 L40 32 L44 28 L39 23 L24 38 A10 10 0 0 0 16 8 Z M16 14 a4 4 0 1 1 -0.01 0',
  coin:'M24 5 a19 19 0 1 0 0.01 0 M24 12 a12 12 0 1 1 -0.01 0 M24 17 v14 M18 21 h9 a4 4 0 0 1 0 8 h-6',
  heart:'M24 42 C10 31 6 22 6 15 A9 9 0 0 1 24 11 A9 9 0 0 1 42 15 C42 22 38 31 24 42 Z',
  bolt:'M27 3 L10 27 H21 L17 45 L38 19 H26 Z',
  spiral:'M24 24 m-3 0 a3 3 0 1 1 6 0 a7 7 0 1 1 -7 -7 a12 12 0 1 1 12 12 a18 18 0 1 1 -18 -18 l4 -3 a21 21 0 1 0 21 21',
  star:'M24 4 L29 18 L44 19 L32 28 L36 43 L24 34 L12 43 L16 28 L4 19 L19 18 Z',
  chain:'M20 28 a8 8 0 0 1 0 -11 l6 -6 a8 8 0 1 1 11 11 l-3 3 -4 -4 3 -3 a3 3 0 1 0 -4 -4 l-6 6 a3 3 0 1 0 4 4 Z M28 20 a8 8 0 0 1 0 11 l-6 6 a8 8 0 1 1 -11 -11 l3 -3 4 4 -3 3 a3 3 0 1 0 4 4 l6 -6 a3 3 0 1 0 -4 -4 Z',
  drop:'M24 4 C30 14 38 21 38 30 A14 14 0 1 1 10 30 C10 21 18 14 24 4 Z',
  scroll:'M11 5 h5 v38 h-5 Z M32 5 h5 v38 h-5 Z M18 13 h12 v3.5 H18 Z M18 21 h12 v3.5 H18 Z M18 29 h8 v3.5 H18 Z',
  gem:'M14 6 h20 l8 12 L24 43 L6 18 Z M6 18 h36 M14 6 L24 43 L34 6 M14 6 L18 18 M34 6 L30 18',
  seal:'M24 4 a17 17 0 1 0 0.01 0 M24 11 a10 10 0 1 1 -0.01 0 M24 17 l2.2 4.6 L31 22 l-3.6 3.4 L28.4 30 L24 27.6 L19.6 30 L20.6 25.4 L17 22 l4.8 -0.4 Z',
  arc:'M6 38 A26 26 0 0 1 42 10 L36 8 A20 20 0 0 0 12 34 Z M38 4 l6 8 -10 2 Z',
  gate:'M10 44 V14 a14 12 0 0 1 28 0 V44 h-7 V15 a7 6 0 0 0 -14 0 V44 Z M21 44 V26 h6 v18 Z',
  cloud:'M14 38 a9 9 0 0 1 -1 -18 a13 13 0 0 1 24 -3 a8 8 0 0 1 3 21 Z',
  moth:'M22 22 C12 8 4 8 5 18 C6 27 15 29 22 27 C15 30 9 36 13 41 C17 45 21 38 23 32 L25 32 C27 38 31 45 35 41 C39 36 33 30 26 27 C33 29 42 27 43 18 C44 8 36 8 26 22 Z M24 18 a3 3 0 1 1 -0.01 0',
  crown:'M6 38 L10 14 L20 26 L24 10 L28 26 L38 14 L42 38 Z M8 43 h32 v-3 H8 Z',
  skull:'M24 5 a16 14 0 0 1 16 14 c0 7 -4 10 -7 12 v7 h-6 v-6 h-6 v6 h-6 v-7 c-3 -2 -7 -5 -7 -12 A16 14 0 0 1 24 5 Z M17 24 a4 5 0 1 1 -0.01 0 M31 24 a4 5 0 1 1 -0.01 0',
  camp:'M24 8 C28 16 36 20 36 29 a12 12 0 1 1 -24 0 c0 -7 5 -10 7 -15 c1 3 2 4 4 5 c-1 -4 -1 -8 1 -11 Z M8 43 l32 -7 M8 36 l32 7',
  shop:'M8 18 L12 6 h24 l4 12 a7 7 0 0 1 -14 0 a7 7 0 0 1 -14 0 a7 7 0 0 1 -4 -3 Z M12 28 v14 h24 V28 M19 42 V32 h10 v10',
  map:'M16 8 L32 4 L44 8 V40 L32 36 L16 40 L4 36 V4 Z M16 8 v32 M32 4 v32',
};
export const glyph = (name, size = 24, color = 'currentColor') =>
  `<svg viewBox="0 0 48 48" width="${size}" height="${size}" fill="${color}" aria-hidden="true"><path d="${P[name] || P.star}"/></svg>`;

// Creature silhouettes: layered shapes, glowing eyes, rim light via two-tone fills.
export function creature(shape, hue, size = 190) {
  const body = `hsl(${hue} 38% 20%)`, dark = `hsl(${hue} 45% 12%)`, rim = `hsl(${hue} 70% 52%)`, eye = `hsl(38 100% 68%)`;
  const eyes = (x1, y, x2, r = 4) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${eye}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${eye}"/>`;
  const shapes = {
    hound: `<path d="M30 150 L48 92 L86 66 L128 58 L158 34 L176 44 L164 70 L182 84 L150 92 L138 128 L146 168 L128 168 L116 132 L78 136 L66 168 L48 168 L52 132 L30 150Z" fill="${body}"/>
      <path d="M128 58 L158 34 L176 44 L164 70 L140 74Z" fill="${dark}"/><path d="M48 92 L18 70 L30 116Z" fill="${dark}"/>
      <path d="M86 66 L98 40 L112 64Z M104 62 L122 38 L130 62Z" fill="${rim}" opacity=".8"/>${eyes(156, 58, 168, 3.4)}
      <path d="M164 82 l6 8 M154 84 l5 8" stroke="#e8e0cc" stroke-width="3"/>`,
    imp: `<path d="M100 34 C70 34 56 62 58 96 L44 150 L70 156 L82 124 L118 124 L130 156 L156 150 L142 96 C144 62 130 34 100 34Z" fill="${body}"/>
      <path d="M64 52 C40 30 22 34 14 52 C32 56 46 66 58 80Z M136 52 C160 30 178 34 186 52 C168 56 154 66 142 80Z" fill="${dark}"/>
      <path d="M78 36 L70 12 L92 28Z M122 36 L130 12 L108 28Z" fill="${rim}"/>${eyes(84, 76, 116, 5)}
      <path d="M82 100 Q100 112 118 100 L112 112 Q100 104 88 112Z" fill="#e8e0cc"/>`,
    mite: `<ellipse cx="100" cy="112" rx="58" ry="46" fill="${body}"/>
      <path d="M52 96 L16 76 M48 122 L10 122 M56 146 L24 168 M148 96 L184 76 M152 122 L190 122 M144 146 L176 168" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M70 74 Q100 58 130 74 M62 104 Q100 88 138 104 M66 134 Q100 120 134 134" stroke="${rim}" stroke-width="4" fill="none" opacity=".7"/>${eyes(84, 102, 116, 5)}`,
    acolyte: `<path d="M100 18 C76 18 64 44 66 74 L52 172 L148 172 L134 74 C136 44 124 18 100 18Z" fill="${body}"/>
      <path d="M100 34 C84 34 76 50 78 68 C80 86 88 96 100 96 C112 96 120 86 122 68 C124 50 116 34 100 34Z" fill="${dark}"/>
      <path d="M52 172 L66 74 L78 172Z M148 172 L134 74 L122 172Z" fill="${dark}" opacity=".65"/>
      <circle cx="100" cy="126" r="17" fill="none" stroke="${rim}" stroke-width="5"/><circle cx="100" cy="126" r="5" fill="${rim}"/>${eyes(90, 66, 110, 3.6)}`,
    knight: `<path d="M62 172 L68 96 L52 78 L70 44 L100 30 L130 44 L148 78 L132 96 L138 172Z" fill="${body}"/>
      <path d="M72 52 L100 22 L128 52 L122 84 L78 84Z" fill="${dark}"/><path d="M82 62 h36" stroke="${eye}" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 22 C116 6 136 4 148 14 C132 18 120 28 112 40Z" fill="${rim}"/>
      <path d="M68 96 L38 120 L50 168 L70 160Z" fill="${dark}"/><path d="M132 96 L162 66 L172 74 L142 118Z" fill="${rim}"/>
      <path d="M78 104 h44 M78 126 h44" stroke="${rim}" stroke-width="4" opacity=".6"/>`,
    wraith: `<path d="M100 16 C68 16 52 48 56 88 L44 168 L68 146 L84 172 L100 148 L116 172 L132 146 L156 168 L144 88 C148 48 132 16 100 16Z" fill="${body}" opacity=".94"/>
      <path d="M100 38 C80 38 70 56 72 78 C74 98 86 108 100 108 C114 108 126 98 128 78 C130 56 120 38 100 38Z" fill="${dark}"/>
      ${eyes(88, 72, 112, 4.6)}<ellipse cx="100" cy="94" rx="7" ry="11" fill="#0a0a12"/>
      <path d="M58 104 C36 112 26 130 30 148 C44 138 54 126 60 114Z M142 104 C164 112 174 130 170 148 C156 138 146 126 140 114Z" fill="${dark}"/>`,
    brute: `<path d="M44 172 L50 92 L30 66 L58 34 L142 34 L170 66 L150 92 L156 172 L118 172 L110 128 L90 128 L82 172Z" fill="${body}"/>
      <path d="M70 34 L78 8 L96 28Z M130 34 L122 8 L104 28Z" fill="${rim}"/>
      <rect x="66" y="52" width="68" height="42" rx="14" fill="${dark}"/>${eyes(86, 70, 114, 4.6)}
      <path d="M80 88 h40 l-6 10 h-28Z" fill="#e8e0cc"/><circle cx="100" cy="122" r="16" fill="hsl(24 95% 55%)"/><circle cx="100" cy="122" r="8" fill="hsl(42 100% 70%)"/>`,
    choir: `<path d="M40 172 L52 70 L74 172Z M78 172 L100 40 L122 172Z M126 172 L148 70 L160 172Z" fill="${body}"/>
      <path d="M52 70 L74 172 L60 172Z M100 40 L122 172 L108 172Z M148 70 L160 172 L146 172Z" fill="${dark}" opacity=".7"/>
      ${eyes(60, 96, 68, 3)}${eyes(94, 78, 106, 3.6)}${eyes(140, 96, 148, 3)}
      <path d="M44 140 h112" stroke="${rim}" stroke-width="4" opacity=".55"/>`,
    auditor: `<path d="M100 8 C62 8 44 42 48 84 L34 178 L166 178 L152 84 C156 42 138 8 100 8Z" fill="${body}"/>
      <path d="M100 30 C74 30 62 52 64 78 C66 104 80 118 100 118 C120 118 134 104 136 78 C138 52 126 30 100 30Z" fill="${dark}"/>
      <path d="M58 40 L30 12 L66 22Z M142 40 L170 12 L134 22Z" fill="${rim}"/>
      ${eyes(84, 72, 116, 5.4)}<path d="M82 98 Q100 108 118 98" stroke="${rim}" stroke-width="4" fill="none"/>
      <circle cx="100" cy="146" r="20" fill="none" stroke="${rim}" stroke-width="5"/>
      <path d="M100 132 v14 l10 7" stroke="${rim}" stroke-width="5" fill="none"/>
      <path d="M48 110 C22 122 14 146 22 166 C38 152 46 134 50 120Z M152 110 C178 122 186 146 178 166 C162 152 154 134 150 120Z" fill="${dark}"/>`,
  };
  return `<svg viewBox="0 0 200 185" width="${size}" height="${size * 0.925}" aria-hidden="true">
    <ellipse cx="100" cy="176" rx="62" ry="9" fill="rgba(0,0,0,.45)"/>${shapes[shape] || shapes.imp}</svg>`;
}

// The Collector: cloaked figure, wide hat, lantern on a chain, ledger under one arm.
export function collector(size = 210) {
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="96" cy="190" rx="56" ry="9" fill="rgba(0,0,0,.5)"/>
    <path d="M96 44 C70 44 58 72 60 104 L46 186 L146 186 L132 104 C134 72 122 44 96 44Z" fill="hsl(222 34% 17%)"/>
    <path d="M96 44 C78 44 68 62 68 92 L60 186 L88 186 L90 70Z" fill="hsl(222 38% 23%)"/>
    <path d="M60 104 L46 186 L66 186 L74 112Z M132 104 L146 186 L126 186 L118 112Z" fill="hsl(20 60% 32%)" opacity=".85"/>
    <circle cx="96" cy="56" r="21" fill="hsl(30 42% 72%)"/>
    <path d="M58 48 Q96 30 134 48 L128 56 Q96 44 64 56Z" fill="hsl(24 48% 26%)"/>
    <path d="M74 44 C76 24 84 14 96 14 C108 14 116 24 118 44Z" fill="hsl(24 52% 32%)"/>
    <circle cx="88" cy="57" r="2.8" fill="#1c1410"/><circle cx="104" cy="57" r="2.8" fill="#1c1410"/>
    <path d="M88 69 Q96 73 104 69" stroke="#7a4a34" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M76 84 Q96 94 116 84 L112 104 Q96 112 80 104Z" fill="hsl(16 72% 44%)"/>
    <rect x="52" y="112" width="34" height="44" rx="4" transform="rotate(9 69 134)" fill="hsl(36 46% 74%)"/>
    <rect x="52" y="112" width="9" height="44" rx="4" transform="rotate(9 69 134)" fill="hsl(8 55% 36%)"/>
    <path d="M132 108 L158 132" stroke="#c9b896" stroke-width="3" stroke-dasharray="4 4"/>
    <circle cx="164" cy="148" r="27" fill="hsl(38 100% 62%)" opacity=".28"/>
    <rect x="152" y="132" width="24" height="32" rx="5" fill="hsl(28 40% 22%)"/>
    <rect x="157" y="138" width="14" height="20" rx="3" fill="hsl(42 100% 68%)"/>
    <path d="M164 142 C167 148 169 151 169 155 a5 5 0 1 1 -10 0 C159 151 161 148 164 142Z" fill="hsl(20 95% 52%)"/>
  </svg>`;
}

// Layered backdrop: furnace arches, flooded floor reflection, drifting embers.
export function backdrop(kind = 'battle') {
  const embers = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 520 + 30, r = 1.4 + (i % 4) * 0.8;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${28 + (i % 3) * 8} 95% 62%)" opacity="${0.25 + (i % 5) * 0.13}"/>`;
  }).join('');
  const arches = [90, 330, 570, 810, 1050].map(x =>
    `<path d="M${x} 560 V250 a95 150 0 0 1 190 0 V560 h-34 V262 a61 112 0 0 0 -122 0 V560Z" fill="rgba(8,10,20,.55)"/>`).join('');
  const glow = kind === 'title'
    ? `<ellipse cx="640" cy="330" rx="430" ry="250" fill="hsl(26 90% 46%)" opacity=".20"/>`
    : `<ellipse cx="640" cy="300" rx="560" ry="270" fill="hsl(222 60% 40%)" opacity=".16"/><ellipse cx="1050" cy="180" rx="260" ry="170" fill="hsl(20 90% 45%)" opacity=".14"/>`;
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="bg${kind}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#131a2e"/><stop offset=".55" stop-color="#1a1426"/><stop offset="1" stop-color="#0b0d16"/>
    </linearGradient></defs>
    <rect width="1280" height="800" fill="url(#bg${kind})"/>${glow}${arches}
    <rect y="560" width="1280" height="240" fill="rgba(10,16,28,.72)"/>
    ${[0,1,2,3,4,5].map(i => `<path d="M${i * 230 - 40} ${596 + i * 30} q120 -12 240 0 t240 0 t240 0 t240 0" stroke="hsl(200 70% 60%)" stroke-width="2" fill="none" opacity="${0.16 - i * 0.018}"/>`).join('')}
    ${embers}</svg>`;
}
