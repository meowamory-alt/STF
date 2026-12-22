// ========================================================
// STORE, DRONE DELIVERY, ON-THE-GO SNACKS, HUNGER & PEE
// ========================================================
function makeCanSVG(body, bodyDark, accent, emblem, isSlim = false) {
  const x = isSlim ? 9 : 7;
  const w = isSlim ? 14 : 18;
  const cx = 16;
  return `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <rect x="${x}" y="5" width="${w}" height="22" rx="2.5" fill="${body}" stroke="#0f172a" stroke-width="1.2"/>
    <rect x="${x + w * 0.65}" y="5" width="${w * 0.35}" height="22" rx="1.5" fill="${bodyDark}" opacity="0.55"/>
    <rect x="${x + 2}" y="6" width="2.2" height="20" rx="1" fill="#ffffff" opacity="0.22"/>
    <ellipse cx="${cx}" cy="5.2" rx="${w / 2}" ry="2.1" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>
    <ellipse cx="${cx - 1}" cy="5.0" rx="2.2" ry="0.9" fill="#475569"/>
    <path d="M${x} 26 Q${cx} 28.5 ${x + w} 26" fill="none" stroke="#94a3b8" stroke-width="1.4"/>
    <rect x="${x}" y="9" width="${w}" height="1.5" fill="${accent}" opacity="0.9"/>
    ${emblem}
    <circle cx="${x + 3}" cy="12" r="0.8" fill="#ffffff" opacity="0.65"/>
    <circle cx="${x + w - 3}" cy="22" r="0.7" fill="#ffffff" opacity="0.55"/>
  </svg>`;
}

function makeWirelessControllerSVG() {
  return `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <path d="M7 10 Q10 6 16 7 Q22 6 25 10 L28 21 Q27 25 23 23 L20 19 L12 19 L9 23 Q5 25 4 21 Z"
      fill="#1e293b" stroke="#38bdf8" stroke-width="1.3"/>
    <circle cx="10" cy="13.5" r="2.2" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
    <rect x="8.8" y="12.7" width="2.4" height="1.2" rx="0.4" fill="#38bdf8"/>
    <rect x="9.4" y="12.1" width="1.2" height="2.4" rx="0.4" fill="#38bdf8"/>
    <circle cx="21" cy="12.8" r="1.1" fill="#ef4444"/>
    <circle cx="23.5" cy="15.3" r="1.1" fill="#10b981"/>
    <circle cx="18.5" cy="15.3" r="1.1" fill="#38bdf8"/>
    <circle cx="16" cy="10.5" r="1.2" fill="#a78bfa"/>
  </svg>`;
}

function makeWiredControllerSVG() {
  return `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <path d="M7 10 Q10 6 16 7 Q22 6 25 10 L28 21 Q27 25 23 23 L20 19 L12 19 L9 23 Q5 25 4 21 Z"
      fill="#1e293b" stroke="#38bdf8" stroke-width="1.3"/>
    <circle cx="10" cy="13.5" r="2.2" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
    <rect x="8.8" y="12.7" width="2.4" height="1.2" rx="0.4" fill="#38bdf8"/>
    <rect x="9.4" y="12.1" width="1.2" height="2.4" rx="0.4" fill="#38bdf8"/>
    <circle cx="21" cy="12.8" r="1.1" fill="#ef4444"/>
    <circle cx="23.5" cy="15.3" r="1.1" fill="#10b981"/>
    <circle cx="18.5" cy="15.3" r="1.1" fill="#38bdf8"/>
    <path d="M16 19 C16 23 13 23 13 26 L13 29" fill="none" stroke="#94a3b8" stroke-width="1.4"/>
    <rect x="11.5" y="28" width="3" height="2" rx="0.5" fill="#cbd5e1"/>
  </svg>`;
}

const FOOD_SVGS = {
  nachos: `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <path d="M7 6 L25 6 L27 10 L25 26 L7 26 L5 10 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2"/>
    <rect x="7" y="5" width="18" height="2.5" rx="0.8" fill="#facc15"/>
    <rect x="7" y="24.5" width="18" height="2" rx="0.8" fill="#facc15"/>
    <polygon points="16,11 21,21 11,21" fill="#fbbf24" stroke="#92400e" stroke-width="1"/>
    <circle cx="15" cy="17" r="1" fill="#b45309"/>
    <circle cx="17.5" cy="19" r="0.9" fill="#b45309"/>
  </svg>`,
  bar: `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <g transform="rotate(-18 16 16)">
      <rect x="5" y="11" width="15" height="10" rx="1.5" fill="#d97706" stroke="#78350f" stroke-width="1.2"/>
      <rect x="17" y="12" width="10" height="8" rx="1.5" fill="#451a03" stroke="#290f02" stroke-width="1.1"/>
      <line x1="21" y1="12" x2="21" y2="20" stroke="#78350f" stroke-width="1"/>
      <rect x="7" y="13.5" width="8" height="2" fill="#fef08a" opacity="0.9"/>
      <rect x="7" y="17" width="6" height="1.5" fill="#fde047" opacity="0.7"/>
    </g>
  </svg>`,
  pizza: `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <path d="M6 8 Q16 4 26 8 L16 28 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>
    <path d="M5 8 Q16 3.5 27 8 L25.5 11 Q16 7 6.5 11 Z" fill="#d97706" stroke="#92400e" stroke-width="1"/>
    <circle cx="14" cy="14" r="2.2" fill="#dc2626"/>
    <circle cx="19" cy="15" r="2" fill="#dc2626"/>
    <circle cx="16" cy="21" r="1.9" fill="#dc2626"/>
    <circle cx="12" cy="18" r="0.9" fill="#fef08a"/>
  </svg>`,
  tacos: `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <path d="M4 21 A12 11 0 0 1 28 21 Z" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/>
    <path d="M7 18 Q10 13 14 17 Q18 12 22 17 Q24 14 25 18" fill="none" stroke="#22c55e" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="11" cy="16" r="1.6" fill="#ef4444"/>
    <circle cx="16" cy="15" r="1.7" fill="#991b1b"/>
    <circle cx="21" cy="16" r="1.5" fill="#ef4444"/>
    <circle cx="13" cy="21" r="0.8" fill="#d97706"/>
    <circle cx="19" cy="20" r="0.8" fill="#d97706"/>
  </svg>`,
  chocolate: `<svg class="item-svg" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
    <g transform="rotate(-16 16 16)">
      <rect x="4" y="10" width="14" height="12" rx="1.5" fill="#ec4899" stroke="#831843" stroke-width="1.2"/>
      <rect x="16" y="11" width="12" height="10" rx="1.2" fill="#5c2d16" stroke="#2d1206" stroke-width="1.2"/>
      <line x1="20" y1="11" x2="20" y2="21" stroke="#3b1909" stroke-width="1.1"/>
      <line x1="24" y1="11" x2="24" y2="21" stroke="#3b1909" stroke-width="1.1"/>
      <line x1="16" y1="16" x2="28" y2="16" stroke="#3b1909" stroke-width="1.1"/>
      <rect x="6" y="12.5" width="8" height="2.2" rx="0.8" fill="#fef08a"/>
      <rect x="6" y="16.5" width="6" height="1.5" rx="0.6" fill="#fbcfe8"/>
    </g>
  </svg>`
};

const STORE_ITEMS = [
  {
    id: 'devil_energy',
    name: 'Devil Energy',
    svg: makeCanSVG('#111827', '#030712', '#22c55e',
      `<path d="M12 13 L13 22 M16 12 L16 23 M20 13 L19 22" stroke="#22c55e" stroke-width="1.7" stroke-linecap="round"/>`),
    cat: 'drink',
    energyDrink: true,
    price: 0.55,
    desc: '+25% Speed (20s), +3 Sanity',
    sanity: 3,
    speedPct: 25,
    speedSec: 20
  },
  {
    id: 'blue_cow',
    name: 'Blue Cow',
    svg: makeCanSVG('#1d4ed8', '#1e3a8a', '#e2e8f0',
      `<path d="M12 15 Q16 19 20 15 M13 18 L19 18" stroke="#facc15" stroke-width="1.7" fill="none" stroke-linecap="round"/>`, true),
    cat: 'drink',
    energyDrink: true,
    price: 0.65,
    desc: 'Wings Burst: +35% Speed (12s)',
    sanity: 0,
    speedPct: 35,
    speedSec: 12
  },
  {
    id: 'gamer_sludge',
    name: 'Gamer Sludge',
    svg: makeCanSVG('#7e22ce', '#4c1d95', '#22d3ee',
      `<polygon points="17,12 13,18 16,18 15,23 19,17 16,17" fill="#22d3ee"/>`),
    cat: 'drink',
    energyDrink: true,
    price: 0.70,
    desc: '+15% Speed (25s), +8 Sanity',
    sanity: 8,
    speedPct: 15,
    speedSec: 25
  },
  {
    id: 'nuclear_fizz',
    name: 'Nuclear Fizz',
    svg: makeCanSVG('#eab308', '#a16207', '#a855f7',
      `<circle cx="16" cy="17.5" r="3.5" fill="#1e1b4b"/><circle cx="16" cy="17.5" r="1.4" fill="#fde047"/>`),
    cat: 'drink',
    energyDrink: true,
    price: 0.75,
    desc: '+18 Sanity, +10% Speed (15s)',
    sanity: 18,
    speedPct: 10,
    speedSec: 15
  },
  {
    id: 'cryo_dew',
    name: 'Cryo Dew',
    svg: makeCanSVG('#0284c7', '#0c4a6e', '#a78bfa',
      `<path d="M16 12 L20 14.5 L19 20 L16 22.5 L13 20 L12 14.5 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.9"/>`),
    cat: 'drink',
    energyDrink: true,
    price: 0.85,
    desc: 'Stops ALL sanity drain for 45s (+4 Sanity)',
    sanity: 4,
    shieldSec: 45
  },
  {
    id: 'mountain_sparkling',
    name: 'Mountain Spring Sparkling Water',
    svg: makeCanSVG('#94a3b8', '#475569', '#38bdf8',
      `<polygon points="11,21 15,14 18,18 20,15 22,21" fill="#e0f2fe"/><circle cx="14" cy="12" r="1" fill="#38bdf8"/><circle cx="19" cy="13" r="0.8" fill="#38bdf8"/>`),
    cat: 'drink',
    energyDrink: false,
    price: 0.45,
    desc: '+8 Sanity, cools -2.0°C (safe hydration)',
    sanity: 8,
    coolTemp: 2.0
  },
  {
    id: 'doritbro',
    name: 'Doritbro Nachos',
    svg: FOOD_SVGS.nachos,
    cat: 'food',
    energyDrink: false,
    price: 0.35,
    desc: 'Eases hunger (-120s), +2 Sanity',
    sanity: 2,
    hungerReduce: 120
  },
  {
    id: 'chocolate_bar',
    name: 'Chocolate Bar',
    svg: FOOD_SVGS.chocolate,
    cat: 'food',
    energyDrink: false,
    isChocolate: true,
    price: 0.50,
    desc: 'Lil Sister loves this! (+2 Sanity, -40s hunger if eaten)',
    sanity: 2,
    hungerReduce: 40
  },
  {
    id: 'choco_gains',
    name: 'Choco-Gains Bar',
    svg: FOOD_SVGS.bar,
    cat: 'food',
    energyDrink: false,
    price: 0.50,
    desc: 'Eases hunger (-150s), +10% Speed (15s)',
    sanity: 2,
    speedPct: 10,
    speedSec: 15,
    hungerReduce: 150
  },
  {
    id: 'grease_slice',
    name: '3AM Grease Slice',
    svg: FOOD_SVGS.pizza,
    cat: 'food',
    energyDrink: false,
    price: 0.65,
    desc: 'Fills hunger (-220s), +5 Sanity',
    sanity: 5,
    hungerReduce: 220
  },
  {
    id: 'turbo_tacos',
    name: 'Turbo Street Tacos',
    svg: FOOD_SVGS.tacos,
    cat: 'food',
    energyDrink: false,
    price: 0.80,
    desc: 'Full meal (-300s), +8 Sanity',
    sanity: 8,
    hungerReduce: 300
  }
];

function makeMoboSVG(tier = 'budget') {
  const pcb = tier === 'budget' ? '#0f3d28' : '#111827';
  const rim = tier === 'flagship' ? '#a855f7' : (tier === 'b650' ? '#38bdf8' : '#22c55e');
  const vrm = tier === 'flagship' ? '#334155' : (tier === 'b650' ? '#475569' : '#64748b');
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="4" y="3" width="24" height="26" rx="2" fill="${pcb}" stroke="${rim}" stroke-width="1.8"/>
    <rect x="6" y="6" width="4" height="10" rx="1" fill="${vrm}"/>
    <rect x="11" y="5" width="9" height="3" rx="0.8" fill="${vrm}"/>
    <rect x="11" y="10" width="7" height="7" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="1"/>
    <rect x="21" y="8" width="1.6" height="8" fill="${tier === 'flagship' ? '#ec4899' : '#38bdf8'}"/>
    <rect x="24" y="8" width="1.6" height="8" fill="${tier === 'flagship' ? '#22d3ee' : '#64748b'}"/>
    <rect x="7" y="20" width="12" height="2.2" fill="#94a3b8"/>
    <rect x="7" y="24" width="10" height="2" fill="#475569"/>
    <rect x="20" y="21" width="6" height="6" rx="1" fill="#1e293b" stroke="${rim}" stroke-width="0.9"/>
  </svg>`;
}

function makeTowerCoolerSVG(fans = 1, rgb = false) {
  const fCol = rgb ? '#22d3ee' : '#64748b';
  const topCol = rgb ? '#ec4899' : '#334155';
  if (fans === 1) {
    return `<svg viewBox="0 0 32 32" width="24" height="24">
      <circle cx="11" cy="5" r="1.4" fill="#d97706"/><circle cx="15" cy="5" r="1.4" fill="#d97706"/><circle cx="19" cy="5" r="1.4" fill="#d97706"/>
      <rect x="7" y="6" width="13" height="20" rx="1" fill="#334155" stroke="#475569" stroke-width="1.2"/>
      <path d="M8 10 H19 M8 14 H19 M8 18 H19 M8 22 H19" stroke="#1e293b" stroke-width="1.4"/>
      <rect x="7" y="6" width="13" height="3" fill="${topCol}"/>
      <rect x="20" y="7" width="6" height="19" rx="1" fill="#0f172a" stroke="${fCol}" stroke-width="1.6"/>
      <path d="M21 11 H25 M21 16 H25 M21 21 H25" stroke="${fCol}" stroke-width="1.4"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="4" y="6" width="8" height="20" rx="1" fill="#334155"/><rect x="4" y="6" width="8" height="3" fill="${topCol}"/>
    <rect x="12" y="7" width="5" height="19" rx="1" fill="#0f172a" stroke="${fCol}" stroke-width="1.3"/>
    <rect x="17" y="6" width="8" height="20" rx="1" fill="#334155"/><rect x="17" y="6" width="8" height="3" fill="${topCol}"/>
    <rect x="25" y="7" width="5" height="19" rx="1" fill="#0f172a" stroke="${fCol}" stroke-width="1.3"/>
  </svg>`;
}

function makeAioCoolerSVG(fans = 2, rgb = false) {
  const radCol = rgb ? '#a855f7' : '#64748b';
  const fanBarW = fans === 1 ? 8 : (fans === 2 ? 15 : 22);
  const fanCols = rgb ? ['#22d3ee', '#ec4899', '#a855f7'] : ['#64748b', '#64748b', '#64748b'];
  let fanRects = '';
  for (let i = 0; i < fans; i++) {
    fanRects += `<rect x="${5 + i * 7.2}" y="8" width="6.2" height="3.2" rx="0.6" fill="${fanCols[i]}"/>`;
  }
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="4" y="4" width="${Math.max(12, fanBarW + 2)}" height="4.5" rx="1" fill="#1e293b" stroke="#475569" stroke-width="1"/>
    ${fanRects}
    <path d="M8 11 C7 16, 8 20, 12 22" fill="none" stroke="${rgb ? '#38bdf8' : '#475569'}" stroke-width="2" stroke-linecap="round"/>
    <path d="M11 11 C10 15, 11 18, 14 20" fill="none" stroke="${rgb ? '#a855f7' : '#334155'}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="19" cy="22" r="7" fill="#0f172a" stroke="${radCol}" stroke-width="2.2"/>
    <circle cx="19" cy="22" r="3" fill="${rgb ? (fans === 3 ? '#38bdf8' : '#ec4899') : '#334155'}"/>
  </svg>`;
}

function makeRamSVG(sticks = 1, rgb = false) {
  if (sticks === 1) {
    return `<svg viewBox="0 0 32 32" width="24" height="24">
      <rect x="12" y="4" width="8" height="23" rx="1.2" fill="#15803d" stroke="#4ade80" stroke-width="1.3"/>
      <rect x="13.5" y="7" width="5" height="4" fill="#111827"/>
      <rect x="13.5" y="13" width="5" height="4" fill="#111827"/>
      <rect x="13.5" y="19" width="5" height="4" fill="#111827"/>
      <rect x="12" y="26" width="8" height="2.2" fill="#eab308"/>
    </svg>`;
  }
  if (!rgb) {
    return `<svg viewBox="0 0 32 32" width="24" height="24">
      <rect x="8" y="4" width="6" height="23" rx="1.2" fill="#1e293b" stroke="#64748b" stroke-width="1.4"/>
      <rect x="18" y="4" width="6" height="23" rx="1.2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.4"/>
      <rect x="8" y="26" width="6" height="2" fill="#eab308"/><rect x="18" y="26" width="6" height="2" fill="#eab308"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="4" y="4" width="4.5" height="23" rx="1" fill="#1e293b"/><rect x="5" y="5" width="2.5" height="19" fill="#ef4444"/>
    <rect x="10.5" y="4" width="4.5" height="23" rx="1" fill="#1e293b"/><rect x="11.5" y="5" width="2.5" height="19" fill="#eab308"/>
    <rect x="17" y="4" width="4.5" height="23" rx="1" fill="#1e293b"/><rect x="18" y="5" width="2.5" height="19" fill="#22d3ee"/>
    <rect x="23.5" y="4" width="4.5" height="23" rx="1" fill="#1e293b"/><rect x="24.5" y="5" width="2.5" height="19" fill="#a855f7"/>
  </svg>`;
}

function makeGpuSVG(tier = 1) {
  if (tier === 0) {
    return `<svg viewBox="0 0 32 32" width="24" height="24"><rect x="7" y="7" width="18" height="18" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="1.6"/><rect x="11" y="11" width="10" height="10" fill="#334155"/></svg>`;
  }
  if (tier === 1) {
    return `<svg viewBox="0 0 32 32" width="24" height="24">
      <rect x="5" y="9" width="21" height="13" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>
      <circle cx="15.5" cy="15.5" r="4.5" fill="#090d16" stroke="#94a3b8" stroke-width="1.4"/>
      <rect x="9" y="22" width="12" height="2.4" fill="#eab308"/>
    </svg>`;
  }
  if (tier === 2) {
    return `<svg viewBox="0 0 32 32" width="24" height="24">
      <rect x="3" y="8" width="26" height="14" rx="2" fill="#1e293b" stroke="#22d3ee" stroke-width="1.6"/>
      <circle cx="11" cy="15" r="4.2" fill="#090d16" stroke="#38bdf8" stroke-width="1.3"/>
      <circle cx="21" cy="15" r="4.2" fill="#090d16" stroke="#38bdf8" stroke-width="1.3"/>
      <rect x="6" y="22" width="16" height="2.5" fill="#eab308"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="2" y="7" width="28" height="16" rx="2" fill="#0f172a" stroke="#f43f5e" stroke-width="1.6"/>
    <rect x="4" y="8.5" width="24" height="2.5" rx="1" fill="#ec4899"/>
    <circle cx="8.5" cy="16.5" r="3.4" fill="#020617" stroke="#38bdf8" stroke-width="1.2"/>
    <circle cx="16" cy="16.5" r="3.4" fill="#020617" stroke="#a855f7" stroke-width="1.2"/>
    <circle cx="23.5" cy="16.5" r="3.4" fill="#020617" stroke="#22d3ee" stroke-width="1.2"/>
    <rect x="5" y="23" width="18" height="2.6" fill="#eab308"/>
  </svg>`;
}

function makeNvmeSVG(rgb = false) {
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="3" y="10" width="26" height="12" rx="1.5" fill="#0f172a" stroke="${rgb ? '#a855f7' : '#38bdf8'}" stroke-width="1.6"/>
    <rect x="3" y="12" width="3" height="8" fill="#eab308"/>
    <rect x="8" y="12" width="17" height="8" rx="1" fill="${rgb ? '#334155' : '#1e293b'}"/>
    <rect x="10" y="14.5" width="13" height="3" rx="0.8" fill="${rgb ? '#ec4899' : '#38bdf8'}"/>
  </svg>`;
}

function makePsuSVG(tier = 'bronze') {
  const rim = tier === 'modular' ? '#38bdf8' : (tier === 'bronze' ? '#f59e0b' : '#94a3b8');
  return `<svg viewBox="0 0 32 32" width="24" height="24">
    <rect x="3" y="6" width="26" height="20" rx="2" fill="#0f172a" stroke="${rim}" stroke-width="1.8"/>
    <circle cx="12" cy="16" r="6" fill="#020617" stroke="#475569" stroke-width="1.4"/>
    <circle cx="12" cy="16" r="2.2" fill="${rim}"/>
    <rect x="21" y="9" width="5" height="6" rx="0.8" fill="#1e293b" stroke="#64748b" stroke-width="0.9"/>
    <path d="M22 19 H27 M22 22 H27" stroke="${tier === 'modular' ? '#22d3ee' : (tier === 'bronze' ? '#64748b' : '#eab308')}" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

const GAMER_STORE_ITEMS = [
  {
    id: 'wireless_controller',
    name: 'Wireless Controller',
    svg: makeWirelessControllerSVG(),
    cat: 'accessory',
    pcCat: 'peripherals',
    accessory: 'wirelessController',
    price: 20.00,
    desc: 'Expands your active desk zone when the wired gamepad is disconnected.'
  },
  {
    id: 'wired_controller',
    name: 'Wired Controller',
    svg: makeWiredControllerSVG(),
    cat: 'accessory',
    pcCat: 'peripherals',
    accessory: 'wiredController',
    price: 2.00,
    desc: 'Replacement wired controller. Reconnects the gamepad and restores its normal desk zone.'
  },
  {
    id: 'monitor_rgb_backlight',
    name: 'Monitor RGB Backlight',
    svg: '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="3" y="6" width="26" height="17" rx="3" fill="#0f172a" stroke="#ec4899" stroke-width="2.5"/><rect x="6" y="9" width="20" height="11" rx="1.5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/><rect x="13" y="23" width="6" height="4" fill="#475569"/><rect x="9" y="27" width="14" height="2" rx="1" fill="#64748b"/></svg>',
    cat: 'accessory',
    pcCat: 'peripherals',
    accessory: 'monitorRgbBacklight',
    price: 12.99,
    desc: 'RGB strip behind monitors. Permanent +10% speed boost!'
  },
  {
    id: 'strip_rgb',
    name: 'Case Interior RGB Strip',
    svg: '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="4" y="6" width="24" height="20" rx="3" fill="#090d16" stroke="#a855f7" stroke-width="2.2"/><rect x="7" y="9" width="18" height="2.8" rx="1" fill="#38bdf8"/><rect x="7" y="20.2" width="18" height="2.8" rx="1" fill="#ec4899"/></svg>',
    cat: 'accessory',
    pcSlot: 'strip',
    pcCat: 'peripherals',
    speedPct: 3,
    watts: 5,
    cooling: 0,
    price: 8.99,
    desc: 'Diffused interior case LED strip. Permanent +3% speed boost.'
  },
  {
    id: 'rgb_fan',
    name: 'RGB Casing Fan',
    svg: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="13" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><circle cx="16" cy="16" r="4" fill="#a855f7"/><path d="M16 4 L19 12 L13 12 Z M28 16 L20 19 L20 13 Z M16 28 L13 20 L19 20 Z M4 16 L12 13 L12 19 Z" fill="#22d3ee"/></svg>',
    cat: 'accessory',
    pcCat: 'fans',
    accessory: 'rgbFan',
    price: 6.99,
    desc: 'Permanent +5% speed & cooling per fan (fits Front, Top, Rear & Shroud bays).'
  },
  {
    id: 'non_rgb_fan',
    name: 'Non-RGB Casing Fan',
    svg: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="13" fill="#0f172a" stroke="#64748b" stroke-width="2.5"/><circle cx="16" cy="16" r="4" fill="#94a3b8"/><path d="M16 4 L19 12 L13 12 Z M28 16 L20 19 L20 13 Z M16 28 L13 20 L19 20 Z M4 16 L12 13 L12 19 Z" fill="#64748b"/></svg>',
    cat: 'accessory',
    pcCat: 'fans',
    accessory: 'nonRgbFan',
    price: 1.99,
    desc: 'Permanent +2% speed & cooling per fan (fits Front, Top, Rear & Shroud bays).'
  }
];

const PC_PART_DEFAULTS = {
  mobo: 'mobo_budget',
  cooler: 'cooler_stock',
  ram: 'ram_1x8',
  gpu: 'gpu_none',
  storage: 'stor_sata',
  psu: 'psu_450'
};

const PC_PART_ITEMS = [
  // STOCK DEFAULTS (price 0, always owned as fallback)
  { id: 'mobo_budget', pcSlot: 'mobo', pcCat: 'mobo', name: 'H610 Budget ATX', price: 0, speedPct: 0, watts: 25, cooling: 0, ramCap: 2, svg: makeMoboSVG('budget'), desc: 'Stock ATX board (2 RAM slots).' },
  { id: 'cooler_stock', pcSlot: 'cooler', pcCat: 'cooler', kind: 'stock', name: 'Stock Radial Cooler', price: 0, speedPct: 0, watts: 65, cooling: 8, svg: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="12" fill="#334155" stroke="#64748b" stroke-width="2"/><circle cx="16" cy="16" r="4" fill="#0f172a"/><path d="M16 6 L18 13 L14 13 Z M26 16 L19 18 L19 14 Z M16 26 L14 19 L18 19 Z M6 16 L13 14 L13 18 Z" fill="#94a3b8"/></svg>', desc: 'Stock CPU blower.' },
  { id: 'ram_1x8', pcSlot: 'ram', pcCat: 'ram', name: '1x8GB Green DDR', price: 0, speedPct: 0, watts: 5, cooling: 0, sticks: 1, svg: makeRamSVG(1, false), desc: 'Stock single RAM stick.' },
  { id: 'gpu_none', pcSlot: 'gpu', pcCat: 'gpu', name: 'Integrated Graphics', price: 0, speedPct: 0, watts: 0, cooling: 0, svg: makeGpuSVG(0), desc: 'No discrete GPU.' },
  { id: 'stor_sata', pcSlot: 'storage', pcCat: 'storage', name: 'Budget SATA Drive', price: 0, speedPct: 0, watts: 5, cooling: 0, svg: '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="6" y="5" width="20" height="22" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="1.6"/><circle cx="16" cy="15" r="5" fill="#090d16" stroke="#94a3b8" stroke-width="1.2"/></svg>', desc: 'Stock SATA storage.' },
  { id: 'psu_450', pcSlot: 'psu', pcCat: 'psu', name: '450W Generic PSU', price: 0, speedPct: 0, watts: 0, capacity: 450, cooling: 0, svg: makePsuSVG('generic'), desc: 'Stock 450W PSU.' },

  // MOTHERBOARDS
  { id: 'mobo_b650', cat: 'accessory', pcSlot: 'mobo', pcCat: 'mobo', name: 'B650 Gaming ATX', price: 28.00, speedPct: 6, watts: 35, cooling: 4, ramCap: 4, svg: makeMoboSVG('b650'), desc: 'VRM heatsinks, 4 RAM slots & armored PCIe (+6% speed).' },
  { id: 'mobo_flagship', cat: 'accessory', pcSlot: 'mobo', pcCat: 'mobo', name: 'Z790 Apex RGB ATX', price: 65.00, speedPct: 14, watts: 50, cooling: 8, ramCap: 4, svg: makeMoboSVG('flagship'), desc: 'RGB VRM armor, dual M.2 shields & Q-Code display (+14% speed).' },

  // CPU COOLERS (Non-RGB & RGB Vertical Tower + 1..3 Fan Water Coolers)
  { id: 'cooler_air_1_nonrgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'air', fanCount: 1, rgb: false, name: 'DeepCool Single-Fan Tower', price: 8.99, speedPct: 5, watts: 72, cooling: 18, svg: makeTowerCoolerSVG(1, false), desc: 'Single vertical non-RGB fan tower (+5% speed).' },
  { id: 'cooler_air_2_nonrgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'air', fanCount: 2, rgb: false, name: 'DeepCool Dual-Fan Tower', price: 12.99, speedPct: 7.5, watts: 78, cooling: 26, svg: makeTowerCoolerSVG(2, false), desc: 'Dual vertical non-RGB fan twin tower (+7.5% speed).' },
  { id: 'cooler_air_1_rgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'air', fanCount: 1, rgb: true, name: 'DeepCool 1-Fan RGB Tower', price: 19.99, speedPct: 10, watts: 76, cooling: 20, svg: makeTowerCoolerSVG(1, true), desc: 'Single vertical RGB fan tower (+10% speed).' },
  { id: 'cooler_air_2_rgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'air', fanCount: 2, rgb: true, name: 'DeepCool 2-Fan RGB Tower', price: 24.99, speedPct: 15, watts: 84, cooling: 30, svg: makeTowerCoolerSVG(2, true), desc: 'Dual vertical RGB fan twin tower (+15% speed).' },
  { id: 'cooler_aio_1_nonrgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 1, rgb: false, radTopCount: 1, name: '120mm Water Cooler (1-Fan)', price: 40.00, speedPct: 25, watts: 88, cooling: 34, svg: makeAioCoolerSVG(1, false), desc: 'Stealth 1-fan liquid AIO (+25% speed, uses Top 1).' },
  { id: 'cooler_aio_2_nonrgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 2, rgb: false, radTopCount: 2, name: '240mm Water Cooler (2-Fan)', price: 45.00, speedPct: 35, watts: 96, cooling: 44, svg: makeAioCoolerSVG(2, false), desc: 'Stealth 2-fan liquid AIO (+35% speed, uses Top 1-2).' },
  { id: 'cooler_aio_3_nonrgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 3, rgb: false, radTopCount: 3, name: '360mm Water Cooler (3-Fan)', price: 50.00, speedPct: 40, watts: 105, cooling: 54, svg: makeAioCoolerSVG(3, false), desc: 'Stealth 3-fan liquid AIO (+40% speed, uses Top 1-3).' },
  { id: 'cooler_aio_1_rgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 1, rgb: true, radTopCount: 1, name: '120mm RGB Water Cooler', price: 49.99, speedPct: 60, watts: 94, cooling: 38, svg: makeAioCoolerSVG(1, true), desc: '1-fan RGB AIO liquid cooler (+60% speed, uses Top 1).' },
  { id: 'cooler_aio_2_rgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 2, rgb: true, radTopCount: 2, name: '240mm RGB Water Cooler', price: 59.99, speedPct: 70, watts: 104, cooling: 48, svg: makeAioCoolerSVG(2, true), desc: '2-fan RGB AIO liquid cooler (+70% speed, uses Top 1-2).' },
  { id: 'cooler_aio_3_rgb', cat: 'accessory', pcSlot: 'cooler', pcCat: 'cooler', kind: 'aio', fanCount: 3, rgb: true, radTopCount: 3, name: '360mm RGB Water Cooler LCD', price: 69.67, speedPct: 80, watts: 118, cooling: 60, svg: makeAioCoolerSVG(3, true), desc: '3-fan RGB LCD AIO (+80% speed, uses Top 1-3).' },

  // RAM
  { id: 'ram_2x16', cat: 'accessory', pcSlot: 'ram', pcCat: 'ram', name: '2x16GB Obsidian DDR', price: 14.00, speedPct: 7, watts: 10, cooling: 2, sticks: 2, svg: makeRamSVG(2, false), desc: 'Dual-channel anodized RAM kit (+7% speed).' },
  { id: 'ram_4x16_rgb', cat: 'accessory', pcSlot: 'ram', pcCat: 'ram', name: '4x16GB Dominator RGB', price: 34.00, speedPct: 15, watts: 18, cooling: 4, sticks: 4, svg: makeRamSVG(4, true), desc: 'Quad flowing RGB sticks (+15% speed, needs 4-slot ATX).' },

  // GPUS
  { id: 'gpu_single', cat: 'accessory', pcSlot: 'gpu', pcCat: 'gpu', name: 'GTX Compact Single-Fan', price: 18.00, speedPct: 10, watts: 75, cooling: 4, svg: makeGpuSVG(1), desc: 'Entry discrete GPU (+10% speed, 75W).' },
  { id: 'gpu_dual', cat: 'accessory', pcSlot: 'gpu', pcCat: 'gpu', name: 'RTX Dual-Fan OC', price: 44.00, speedPct: 22, watts: 170, cooling: 10, svg: makeGpuSVG(2), desc: '2-slot dual-fan GPU with cyan LED bar (+22% speed).' },
  { id: 'gpu_flagship', cat: 'accessory', pcSlot: 'gpu', pcCat: 'gpu', name: 'RTX 5090 RGB Brick', price: 95.00, speedPct: 40, watts: 340, cooling: 18, svg: makeGpuSVG(3), desc: '3-slot triple-fan RGB flagship + sag pillar (+40% speed, 340W).' },

  // M.2 STORAGE
  { id: 'stor_nvme', cat: 'accessory', pcSlot: 'storage', pcCat: 'storage', name: '1TB Gen4 NVMe M.2', price: 11.00, speedPct: 4, watts: 7, cooling: 1, svg: makeNvmeSVG(false), desc: 'Sleek motherboard M.2 SSD (+4% speed).' },
  { id: 'stor_nvme_rgb', cat: 'accessory', pcSlot: 'storage', pcCat: 'storage', name: '2TB Gen5 RGB NVMe', price: 24.00, speedPct: 9, watts: 10, cooling: 4, svg: makeNvmeSVG(true), desc: 'RGB heatsink Gen5 M.2 SSD (+9% speed).' },

  // PSUS (hidden under steel shroud; dictates wattage cap & cable style)
  { id: 'psu_650', cat: 'accessory', pcSlot: 'psu', pcCat: 'psu', name: '650W 80+ Bronze PSU', price: 19.00, speedPct: 2, watts: 0, capacity: 650, cooling: 2, svg: makePsuSVG('bronze'), desc: 'Black sleeved cables & 650W power headroom (+2% speed).' },
  { id: 'psu_1000', cat: 'accessory', pcSlot: 'psu', pcCat: 'psu', name: '1000W Modular Braided PSU', price: 45.00, speedPct: 6, watts: 0, capacity: 1000, cooling: 5, svg: makePsuSVG('modular'), desc: 'Cyan braided cables, 1000W headroom & lower power draw (+6% speed).' }
];

const PC_STORE_ITEMS = PC_PART_ITEMS.filter(it => it.price > 0);
const ALL_GAMING_STORE_ITEMS = [...GAMER_STORE_ITEMS, ...PC_STORE_ITEMS];
const ALL_STORE_ITEMS = [...STORE_ITEMS, ...ALL_GAMING_STORE_ITEMS];

const HUNGER_THRESHOLD_SEC = 300; // 5 minutes
const ORDER_BATCH_WINDOW_SEC = 5; // 5 seconds to add more items to the same drone package
const DRONE_DELIVERY_SEC = 10;    // 10 seconds
const DRONE_WAIT_WINDOW_SEC = 18; // Wait outside closed window before leaving
const ENERGY_DRINK_PEE_LIMIT = 5; // 5th energy drink triggers bathroom break
const PEE_BREAK_SEC = 10;         // 10 seconds lost in bathroom
const WIRELESS_BATTERY_SEC = 300;
const WIRELESS_CHARGE_SEC = 60;

class StoreManager {
  constructor() {
    this.isOpen = false;
    this.storeType = 'food';
    this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
    this.wirelessBatteryRemaining = WIRELESS_BATTERY_SEC;
    this.wirelessCharging = false;
    this.wirelessDocked = false;
    this.wirelessChargeTimer = 0;
    this.wirelessBatteryWarning15Played = false;
    this.wirelessBeepAudio = new Audio('src/audio/wireless_low_battery.mp3');
    this.wirelessBeepAudio.loop = true;
    this.wirelessBeepAudio.volume = 0.65;
    this.wiredControllerEquipped = true;
    this.spareControllerAvailable = true;
    this.ownedFans = [];
    this.ownedMonitorRgbs = [];
    this._nextFanUid = 1;
    this.pcSubFilter = 'all';
    this.pcBuild = { ...PC_PART_DEFAULTS, strip: false };
    this._psuOverloadWarned = false;
    this.inventory = {};
    ALL_STORE_ITEMS.forEach(it => { this.inventory[it.id] = 0; });

    this.pendingOrder = [];
    this.batchOrder = [];
    this.cart = [];
    this.orderBatchTimer = 0;
    this.queuedDronePackages = [];
    this.droppedBoxes = [];

    this.drone = {
      state: 'IDLE', // IDLE, INBOUND, AT_WINDOW, LEAVING, KICKED
      timer: 0,
      waitTimer: 0,
      kickingWait: 0,
      dropDelay: 0,
      dropDelayActive: false,
      x: -80,
      y: 40,
      vx: 0,
      vy: 0,
      spin: 0,
      bobPhase: 0
    };
    this.forceChadKick = false;

    this.energyDrinkCount = 0;
    this.peeTimer = 0;
    this.savedPlayerPos = null;

    this.hungerTimer = 0;
    this.isHungry = false;
    this.growlTimer = 0;
    this.hydration = 100;
    this.isDehydrated = false;
    this.dehydrateToastTimer = 0;
    this.sanityShieldTimer = 0;
    this.inventoryOpen = false;
    this.inventoryCategory = 'consumables';
    this.selectedAccessoryId = null;
    this.pendingSellConfirm = null; // { itemId, isQuickSell }
    this.resellListing = null; // { itemId, timer, payout }
    this.quickSlotFoodId = null;
    this.quickSlotDrinkId = null;

    // DOM Elements
    this.domPanel = document.getElementById('store-panel');
    this.domGrid = document.getElementById('storeGrid');
    this.domWallet = document.getElementById('storeWalletVal');
    this.domDroneStatus = document.getElementById('storeDroneStatus');
    this.domToggleBtn = document.getElementById('storeToggleBtn');
    this.domCloseBtn = document.getElementById('storeCloseBtn');
    this.domTitle = document.getElementById('storeTitle');
    this.domSubTabs = document.getElementById('storeSubTabs');
    this.domPrevBtn = document.getElementById('storePrevBtn');
    this.domNextBtn = document.getElementById('storeNextBtn');
    this.domCartItems = document.getElementById('storeCartItems');
    this.domCartSummary = document.getElementById('storeCartSummary');
    this.domPlaceOrderBtn = document.getElementById('storePlaceOrderBtn');
    this.domInvPanel = document.getElementById('inventory-panel');
    this.domInvGrid = document.getElementById('inventoryGrid');
    this.domInvTitle = document.getElementById('invTitle');
    this.domInvPrevBtn = document.getElementById('invPrevBtn');
    this.domInvNextBtn = document.getElementById('invNextBtn');
    this.domInvToggleBtn = document.getElementById('invToggleBtn');
    this.domInvCloseBtn = document.getElementById('invCloseBtn');
    this.domQsFood = document.getElementById('quickSlotFood');
    this.domQsFoodBody = document.getElementById('qsFoodBody');
    this.domQsFoodCount = document.getElementById('qsFoodCount');
    this.domQsFoodPrev = document.getElementById('qsFoodPrev');
    this.domQsFoodNext = document.getElementById('qsFoodNext');
    this.domQsDrink = document.getElementById('quickSlotDrink');
    this.domQsDrinkBody = document.getElementById('qsDrinkBody');
    this.domQsDrinkCount = document.getElementById('qsDrinkCount');
    this.domQsDrinkPrev = document.getElementById('qsDrinkPrev');
    this.domQsDrinkNext = document.getElementById('qsDrinkNext');
    this.domBellyFill = document.getElementById('bellyRingFill');
    this.domBellyPct = document.getElementById('bellyPctTxt');
    this.domHydrationFill = document.getElementById('hydrationRingFill');
    this.domHydrationPct = document.getElementById('hydrationPctTxt');

    if (this.domToggleBtn && !window.TOXIC_SPEEDRUNNER_3D) {
      this.domToggleBtn.addEventListener('click', () => this.toggle());
    }
    if (this.domCloseBtn) {
      this.domCloseBtn.addEventListener('click', () => this.close());
    }
    if (this.domPlaceOrderBtn) {
      this.domPlaceOrderBtn.addEventListener('click', () => this.placeCartOrder());
    }
    if (this.domInvToggleBtn && !window.TOXIC_SPEEDRUNNER_3D) {
      this.domInvToggleBtn.addEventListener('click', () => this.toggleInventory());
    }
    if (this.domInvCloseBtn) {
      this.domInvCloseBtn.addEventListener('click', () => this.closeInventory());
    }
    if (this.domInvPrevBtn) {
      this.domInvPrevBtn.addEventListener('click', () => this.toggleInvCategory());
    }
    if (this.domInvNextBtn) {
      this.domInvNextBtn.addEventListener('click', () => this.toggleInvCategory());
    }
    if (this.domQsFood) {
      this.domQsFood.addEventListener('click', () => this.consumeQuickSlot('food'));
    }
    if (this.domQsDrink) {
      this.domQsDrink.addEventListener('click', () => this.consumeQuickSlot('drink'));
    }
    if (this.domQsFoodPrev) {
      this.domQsFoodPrev.addEventListener('click', e => { e.stopPropagation(); this.cycleQuickSlot('food', -1); });
    }
    if (this.domQsFoodNext) {
      this.domQsFoodNext.addEventListener('click', e => { e.stopPropagation(); this.cycleQuickSlot('food', 1); });
    }
    if (this.domQsDrinkPrev) {
      this.domQsDrinkPrev.addEventListener('click', e => { e.stopPropagation(); this.cycleQuickSlot('drink', -1); });
    }
    if (this.domQsDrinkNext) {
      this.domQsDrinkNext.addEventListener('click', e => { e.stopPropagation(); this.cycleQuickSlot('drink', 1); });
    }
    if (this.domPrevBtn) {
      this.domPrevBtn.addEventListener('click', () => this.switchStore(-1));
    }
    if (this.domNextBtn) {
      this.domNextBtn.addEventListener('click', () => this.switchStore(1));
    }

    this.renderStoreItems();
    this.renderSnackBar();
  }

  reset() {
    this.close();
    this.storeType = 'food';
    this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
    this.wirelessBatteryRemaining = WIRELESS_BATTERY_SEC;
    this.wirelessCharging = false;
    this.wirelessDocked = false;
    this.wirelessChargeTimer = 0;
    this.wirelessBatteryWarning15Played = false;
    this.wirelessBeepAudio.pause();
    this.wirelessBeepAudio.currentTime = 0;
    this.wiredControllerEquipped = true;
    this.spareControllerAvailable = true;
    this.ownedFans = [];
    this.ownedMonitorRgbs = [];
    this._nextFanUid = 1;
    this.pcSubFilter = 'all';
    this.pcBuild = { ...PC_PART_DEFAULTS, strip: false };
    this._psuOverloadWarned = false;
    for (const k in this.inventory) this.inventory[k] = 0;
    this.pendingOrder = [];
    this.batchOrder = [];
    this.cart = [];
    this.orderBatchTimer = 0;
    this.queuedDronePackages = [];
    this.droppedBoxes = [];
    this.drone = { state: 'IDLE', timer: 0, waitTimer: 0, kickingWait: 0, dropDelay: 0, dropDelayActive: false, x: -80, y: 40, vx: 0, vy: 0, spin: 0, bobPhase: 0, chadRolled: false };
    this.forceChadKick = false;
    this.energyDrinkCount = 0;
    this.peeTimer = 0;
    this.savedPlayerPos = null;
    this.hungerTimer = 0;
    this.isHungry = false;
    this.growlTimer = 0;
    this.hydration = 100;
    this.isDehydrated = false;
    this.dehydrateToastTimer = 0;
    this.sanityShieldTimer = 0;
    this.quickSlotFoodId = null;
    this.quickSlotDrinkId = null;
    this.closeInventory();
    this.updateVitalGauges();
    if (typeof peripherals !== 'undefined' && peripherals) {
      peripherals.wiredControllerSnapped = false;
      peripherals.wiredControllerOnTable = false;
      peripherals.wiredPullCount = 0;
      peripherals.wiredPullLatched = false;
      peripherals.spareControllerActive = false;
      peripherals.cords.keyboard.port = 0;
      peripherals.cords.mouse.port = 1;
      peripherals.cords.spareGamepad.port = null;
      peripherals.cords.gamepad.port = 3;
      peripherals.holdingGamepad = true;
    }
    if (typeof innerGame !== 'undefined' && innerGame) {
      innerGame.applySpeedModifier('keyboardFallback', 0, 0);
      innerGame.applySpeedModifier('pcUpgrades', 0, 0);
      innerGame.applySpeedModifier('caseFans', 0, 0);
      innerGame.applySpeedModifier('monitorRgb', 0, 0);
    }
    this.renderSnackBar();
    this.renderStoreItems();
  }

  get money() {
    return (typeof donationManager !== 'undefined' && donationManager) ? donationManager.totalEarned : 0;
  }

  set money(val) {
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.totalEarned = Math.max(0, Number(val) || 0);
      if (typeof powerState !== 'undefined') powerState.totalMoney = donationManager.totalEarned;
    }
  }

  getItem(id) {
    return ALL_STORE_ITEMS.find(it => it.id === id) || PC_PART_ITEMS.find(it => it.id === id);
  }

  isWirelessControllerAvailable() {
    return this.wirelessControllerEquipped &&
      !this.wirelessDocked &&
      !this.wirelessCharging &&
      this.wirelessBatteryRemaining > 0;
  }

  stopWirelessLowBatteryBeep() {
    if (this.wirelessBeepAudio) {
      this.wirelessBeepAudio.pause();
      this.wirelessBeepAudio.currentTime = 0;
    }
  }

  playWirelessLowBatteryWarning() {
    if (this.wirelessBeepAudio) {
      this.wirelessBeepAudio.currentTime = 0;
      this.wirelessBeepAudio.play().catch(() => {});
    }
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance('Low battery, please dock to charge.');
      const voices = window.speechSynthesis.getVoices();
      const femaleVoice = voices.find(v => /female|zira|samantha|victoria|karen|susan|hazel|aria|jenny/i.test(v.name));
      if (femaleVoice) utter.voice = femaleVoice;
      utter.pitch = 1.15;
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    }
  }

  dockWirelessController() {
    if (!this.wirelessControllerEquipped || this.wirelessDocked || this.wirelessCharging) return false;
    this.wirelessDocked = true;
    this.wirelessCharging = true;
    this.wirelessChargeTimer = WIRELESS_CHARGE_SEC;
    this.stopWirelessLowBatteryBeep();
    peripherals.spareControllerActive = false;
    peripherals.holdingGamepad = false;
    if (typeof sfx !== 'undefined') sfx.plug();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🔋 Wireless controller docked. Charging for 1 minute.</span>', 'neutral');
    }
    return true;
  }

  pickUpWirelessController() {
    if (!this.wirelessControllerEquipped || !this.wirelessDocked || this.wirelessCharging) return false;
    this.wirelessDocked = false;
    this.wirelessBatteryRemaining = WIRELESS_BATTERY_SEC;
    this.wirelessBatteryWarning15Played = false;
    this.stopWirelessLowBatteryBeep();
    peripherals.spareControllerActive = false;
    peripherals.holdingGamepad = true;
    if (typeof sfx !== 'undefined') sfx.plug();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🔋 Wireless controller fully charged and ready!</span>', 'bonus');
    }
    return true;
  }

  equipSpareController() {
    if (!this.spareControllerAvailable || !peripherals.wiredControllerSnapped) return false;
    this.spareControllerAvailable = false;
    this.wiredControllerEquipped = true;
    this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
    peripherals.wiredControllerSnapped = false;
    peripherals.wiredControllerOnTable = false;
    peripherals.wiredPullCount = 0;
    peripherals.wiredPullLatched = false;
    peripherals.spareControllerActive = false;
    peripherals.holdingGamepad = true;
    peripherals.cords.spareGamepad.port = null;
    peripherals.plugDevice('gamepad', 3);
    if (typeof innerGame !== 'undefined' && innerGame) innerGame.applySpeedModifier('keyboardFallback', 0, 0);
    this.renderStoreItems();
    if (typeof sfx !== 'undefined') sfx.plug();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 Spare wired controller equipped! Speed and desk zone restored.</span>', 'bonus');
    }
    return true;
  }

  switchStore(direction = 1) {
    this.storeType = this.storeType === 'food' ? 'gamers' : 'food';
    this.renderStoreItems();
    this.updateStoreUI();
  }

  toggle() {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (this.isOpen) this.close();
    else this.open();
  }

  open() {
    if (gameState.isPaused || gameState.isGameOver) return;
    this.storeType = 'food';
    this.renderStoreItems();
    this.isOpen = true;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else if (this.domPanel) this.domPanel.classList.remove('hidden');
    this.updateStoreUI();
  }

  close() {
    this.isOpen = false;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else if (this.domPanel) this.domPanel.classList.add('hidden');
  }

  renderStoreSubTabs() {
    if (!this.domSubTabs) return;
    if (this.storeType !== 'gamers') {
      this.domSubTabs.classList.add('hidden');
      this.domSubTabs.innerHTML = '';
      return;
    }
    this.domSubTabs.classList.remove('hidden');
    const subCats = [
      { id: 'all', label: 'All' },
      { id: 'peripherals', label: 'Peripherals' },
      { id: 'mobo', label: 'Mobo' },
      { id: 'cooler', label: 'Cooler' },
      { id: 'ram', label: 'RAM' },
      { id: 'gpu', label: 'GPU' },
      { id: 'storage', label: 'M.2' },
      { id: 'fans', label: 'Fans' },
      { id: 'psu', label: 'PSU' }
    ];
    this.domSubTabs.innerHTML = '';
    subCats.forEach(sc => {
      const btn = document.createElement('button');
      btn.className = 'store-subtab-btn' + (this.pcSubFilter === sc.id ? ' active' : '');
      btn.textContent = sc.label;
      btn.addEventListener('click', () => {
        this.pcSubFilter = sc.id;
        this.renderStoreItems();
        this.updateStoreUI();
      });
      this.domSubTabs.appendChild(btn);
    });
    if (window.DEV_MODE) {
      const maxBtn = document.createElement('button');
      maxBtn.id = 'devMaxBuildPcBtn';
      maxBtn.className = 'store-instant-btn';
      maxBtn.style.marginLeft = 'auto';
      maxBtn.textContent = '⚡ MAX BUILD PC';
      maxBtn.title = 'Dev: Equip all top-tier PC parts, coolers, RGB fans & backlight';
      maxBtn.addEventListener('click', () => this.maxBuildPc());
      this.domSubTabs.appendChild(maxBtn);
    }
  }

  renderStoreItems() {
    if (!this.domGrid) return;
    this.domGrid.innerHTML = '';
    this.renderStoreSubTabs();

    let items = STORE_ITEMS;
    let title = '🛒 FOOD STORE';
    if (this.storeType === 'gamers') {
      items = this.pcSubFilter === 'all'
        ? ALL_GAMING_STORE_ITEMS
        : ALL_GAMING_STORE_ITEMS.filter(it => it.pcCat === this.pcSubFilter);
      title = '🎮 GAMERS ACCESSORIES';
    }
    if (this.domTitle) this.domTitle.textContent = title;

    const isDev = !!window.DEV_MODE;
    const allowInstant = isDev || !!(window.DEV_OPTIONS && window.DEV_OPTIONS.instantStore);
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'store-item';
      const equipped = this.isStoreItemEquipped(item);
      const buttonLabel = item.accessory === 'wiredController' && this.spareControllerAvailable
        ? 'SPARE READY'
        : equipped
          ? 'EQUIPPED'
          : `ADD TO CART ($${item.price.toFixed(2)})`;
      const showInstant = allowInstant && (this.storeType === 'gamers' || this.storeType === 'food');
      const instantLabel = this.storeType === 'food'
        ? (item.cat === 'drink' ? '⚡ DRINK' : '⚡ EAT')
        : (equipped ? 'EQUIPPED' : '⚡ INSTANT EQUIP');
      card.innerHTML = `
        <div class="store-item-top">
          <span class="store-item-brand">${item.svg}<span class="store-item-name">${item.name}</span></span>
          <span class="store-item-price">$${item.price.toFixed(2)}</span>
        </div>
        <div class="store-item-desc">${item.desc}</div>
        <div class="store-item-actions">
          <button class="store-buy-btn" data-id="${item.id}">${buttonLabel}</button>
          ${showInstant ? `<button class="store-instant-btn" data-instant-id="${item.id}">${instantLabel}</button>` : ''}
        </div>
      `;
      const btn = card.querySelector('.store-buy-btn');
      if (equipped) btn.disabled = true;
      btn.addEventListener('click', () => this.addToCart(item.id));
      const instBtn = card.querySelector('.store-instant-btn');
      if (instBtn) {
        if (equipped && item.accessory !== 'rgbFan' && item.accessory !== 'nonRgbFan') instBtn.disabled = true;
        instBtn.addEventListener('click', () => this.instantEquipFromStore(item.id));
      }
      this.domGrid.appendChild(card);
    });
  }

  isStoreItemEquipped(item) {
    if (!item) return false;
    if (item.accessory === 'wirelessController') return !!this.wirelessControllerEquipped;
    if (item.accessory === 'wiredController') return !!this.spareControllerAvailable;
    if (item.accessory === 'monitorRgbBacklight') return this.isMonitorRgbEquipped();
    if (item.pcSlot === 'strip') return !!(this.pcBuild && this.pcBuild.strip);
    if (item.pcSlot && this.pcBuild) return this.pcBuild[item.pcSlot] === item.id;
    return false;
  }

  updateStoreUI() {
    const isInf = !!window.DEV_MODE || !!(window.DEV_OPTIONS && window.DEV_OPTIONS.infiniteMoney);
    const bal = (typeof donationManager !== 'undefined' && donationManager) ? donationManager.totalEarned : 0;
    if (this.domWallet) this.domWallet.textContent = isInf ? '∞ (DEV)' : `$${bal.toFixed(2)}`;
    if (this.domTitle) {
      this.domTitle.textContent = this.storeType === 'gamers'
        ? '🎮 GAMERS ACCESSORIES'
        : '🛒 FOOD STORE';
    }
    if (this.domDroneStatus) {
      if (this.orderBatchTimer > 0) {
        this.domDroneStatus.textContent = `📦 Packing order: ${Math.ceil(this.orderBatchTimer)}s (same drone)`;
        this.domDroneStatus.style.color = '#34d399';
      } else if (this.drone.state === 'INBOUND') {
        const qSuffix = this.queuedDronePackages.length > 0 ? ` (+${this.queuedDronePackages.length} queued)` : '';
        this.domDroneStatus.textContent = `🛸 Drone en route: ${Math.ceil(this.drone.timer)}s${qSuffix}`;
        this.domDroneStatus.style.color = '#38bdf8';
      } else if (this.drone.state === 'AT_WINDOW') {
        this.domDroneStatus.textContent = `📦 AT WINDOW! Open right window (${Math.ceil(this.drone.waitTimer)}s)!`;
        this.domDroneStatus.style.color = '#f59e0b';
      } else if (this.queuedDronePackages.length > 0) {
        this.domDroneStatus.textContent = `🛸 Next drone dispatching... (${this.queuedDronePackages.length} queued)`;
        this.domDroneStatus.style.color = '#38bdf8';
      } else if (this.storeType === 'gamers' && this.pcBuild) {
        const rig = this.getPcRigMetrics();
        const wattWarn = rig.overloaded ? ' ⚠ PSU OVERLOAD!' : '';
        this.domDroneStatus.textContent = `🖥️ RIG: +${rig.speedPct}% Speed • ${rig.totalWatts}W/${rig.capacity}W${wattWarn}`;
        this.domDroneStatus.style.color = rig.overloaded ? '#ef4444' : '#38bdf8';
      } else {
        this.domDroneStatus.textContent = '🛸 Drone Ready (5s pack + 10s delivery)';
        this.domDroneStatus.style.color = '#94a3b8';
      }
    }
    const cartCounts = this.getOrderCounts(this.cart);
    const cartFull = this.cart.length >= 5;
    if (this.domGrid) {
      this.domGrid.querySelectorAll('.store-buy-btn').forEach(btn => {
        const item = this.getItem(btn.dataset.id);
        if (item) {
          const equipped = this.isStoreItemEquipped(item);
          const catFull = (item.cat === 'food' && cartCounts.food >= 2) ||
            (item.cat === 'drink' && cartCounts.drink >= 2);
          btn.disabled = equipped || cartFull || catFull;
        }
      });
    }
    this.renderCartUI(isDev, bal);
  }

  renderCartUI(isDev, bal) {
    let totalCost = 0;
    for (const id of this.cart) {
      const it = this.getItem(id);
      if (it) totalCost += it.price;
    }
    if (this.domCartItems) {
      if (this.cart.length === 0) {
        this.domCartItems.innerHTML = '🛒 Cart empty (max 5 items: 2 food, 2 drinks)';
      } else {
        this.domCartItems.innerHTML = '';
        this.cart.forEach((id, idx) => {
          const it = this.getItem(id);
          if (!it) return;
          const chip = document.createElement('button');
          chip.className = 'store-cart-chip';
          chip.title = 'Click to remove from cart';
          chip.textContent = `${it.name} ×`;
          chip.addEventListener('click', () => this.removeFromCart(idx));
          this.domCartItems.appendChild(chip);
        });
      }
    }
    if (this.domCartSummary) {
      this.domCartSummary.textContent = `${this.cart.length}/5 items • Total: $${totalCost.toFixed(2)}`;
    }
    if (this.domPlaceOrderBtn) {
      const canAfford = isDev || bal > totalCost;
      this.domPlaceOrderBtn.disabled = this.cart.length === 0 || !canAfford;
      this.domPlaceOrderBtn.textContent = this.cart.length > 0 ? `ORDER ($${totalCost.toFixed(2)})` : 'PLACE ORDER';
    }
  }

  getOrderCounts(orderArr) {
    let food = 0, drink = 0;
    for (const id of (orderArr || [])) {
      const it = this.getItem(id);
      if (!it) continue;
      if (it.cat === 'food') food++;
      else if (it.cat === 'drink') drink++;
    }
    return { food, drink, total: food + drink };
  }

  addToCart(itemId) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const item = this.getItem(itemId);
    if (!item || typeof donationManager === 'undefined' || !donationManager) return;
    if (this.isStoreItemEquipped(item)) return;

    if (this.cart.length >= 5) {
      donationManager.showToast('<span style="color:#f59e0b;">🛒 Cart full! Maximum 5 items per delivery.</span>', 'toxic');
      return;
    }
    if (item.cat === 'food' || item.cat === 'drink') {
      const counts = this.getOrderCounts(this.cart);
      if (item.cat === 'food' && counts.food >= 2) {
        donationManager.showToast('<span style="color:#f59e0b;">🍔 Maximum 2 food items per single delivery!</span>', 'toxic');
        return;
      }
      if (item.cat === 'drink' && counts.drink >= 2) {
        donationManager.showToast('<span style="color:#f59e0b;">🥤 Maximum 2 drinks per single delivery!</span>', 'toxic');
        return;
      }
    }

    this.cart.push(itemId);
    if (typeof sfx !== 'undefined') sfx.playBeep(640, 'sine', 0.06);
    this.updateStoreUI();
  }

  removeFromCart(index) {
    if (index < 0 || index >= this.cart.length) return;
    this.cart.splice(index, 1);
    if (typeof sfx !== 'undefined') sfx.playBeep(420, 'sine', 0.05);
    this.updateStoreUI();
  }

  placeCartOrder() {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (!this.cart || this.cart.length === 0 || typeof donationManager === 'undefined' || !donationManager) return;

    let totalCost = 0;
    for (const id of this.cart) {
      const it = this.getItem(id);
      if (it) totalCost += it.price;
    }
    totalCost = Math.round(totalCost * 100) / 100;

    if (!window.DEV_MODE && !(window.DEV_OPTIONS && window.DEV_OPTIONS.infiniteMoney)) {
      if (donationManager.totalEarned <= totalCost) {
        const msg = donationManager.totalEarned >= totalCost
          ? '<span style="color:#f59e0b;">Keep $0.01+ so electricity does not black out!</span>'
          : '<span style="color:#ef4444;">Not enough money!</span>';
        donationManager.showToast(msg, 'toxic');
        return;
      }
      donationManager.totalEarned = Math.max(0, donationManager.totalEarned - totalCost);
      if (typeof powerState !== 'undefined') powerState.totalMoney = donationManager.totalEarned;
    }

    const itemsToShip = [...this.cart];
    this.cart = [];

    if (this.orderBatchTimer > 0) {
      for (const id of itemsToShip) this.batchOrder.push(id);
      donationManager.showToast(`<span style="color:#34d399;">📦 Added ${itemsToShip.length} item(s) to current drone! Launching in ${Math.ceil(this.orderBatchTimer)}s.</span>`, 'neutral');
    } else {
      this.orderBatchTimer = ORDER_BATCH_WINDOW_SEC;
      this.batchOrder = itemsToShip;
      donationManager.showToast(`<span style="color:#38bdf8;">🛒 Order placed (${itemsToShip.length} items)! Drone launches in ${ORDER_BATCH_WINDOW_SEC}s.</span>`, 'neutral');
    }

    if (typeof sfx !== 'undefined') sfx.plug();
    this.updateStoreUI();
  }

  buy(itemId) {
    this.addToCart(itemId);
  }

  toggleInventory() {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (this.inventoryOpen) this.closeInventory();
    else this.openInventory();
  }

  openInventory() {
    if (gameState.isPaused || gameState.isGameOver) return;
    this.inventoryOpen = true;
    if (this.domInvPanel) this.domInvPanel.classList.remove('hidden');
    this.renderInventory();
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
  }

  closeInventory() {
    this.inventoryOpen = false;
    if (this.domInvPanel) this.domInvPanel.classList.add('hidden');
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
  }

  _ownedByCategory(cat) {
    return STORE_ITEMS.filter(it => it.cat === cat && (this.inventory[it.id] || 0) > 0);
  }

  cycleQuickSlot(cat, dir = 1) {
    const owned = this._ownedByCategory(cat);
    if (owned.length === 0) return;
    const curId = cat === 'food' ? this.quickSlotFoodId : this.quickSlotDrinkId;
    let idx = owned.findIndex(it => it.id === curId);
    if (idx === -1) idx = 0;
    else idx = (idx + dir + owned.length) % owned.length;
    if (cat === 'food') this.quickSlotFoodId = owned[idx].id;
    else this.quickSlotDrinkId = owned[idx].id;
    this.renderQuickSlots();
  }

  consumeQuickSlot(cat) {
    const owned = this._ownedByCategory(cat);
    if (owned.length === 0) {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast(`<span style="color:#94a3b8;">No ${cat} in inventory! Order from Store (B).</span>`, 'neutral');
      }
      return;
    }
    const curId = cat === 'food' ? this.quickSlotFoodId : this.quickSlotDrinkId;
    const target = owned.find(it => it.id === curId) || owned[0];
    this.consume(target.id);
  }

  renderQuickSlots() {
    const updateSlot = (cat, bodyEl, countEl, prevBtn, nextBtn) => {
      const owned = this._ownedByCategory(cat);
      let selId = cat === 'food' ? this.quickSlotFoodId : this.quickSlotDrinkId;
      let selItem = owned.find(it => it.id === selId) || owned[0] || null;
      if (cat === 'food') this.quickSlotFoodId = selItem ? selItem.id : null;
      else this.quickSlotDrinkId = selItem ? selItem.id : null;

      if (bodyEl) {
        bodyEl.innerHTML = selItem ? selItem.svg : `<span class="qs-empty">${cat === 'food' ? '🍔' : '💧'}</span>`;
      }
      if (countEl) {
        if (selItem) {
          countEl.textContent = `x${this.inventory[selItem.id]}`;
          countEl.classList.remove('hidden');
        } else {
          countEl.classList.add('hidden');
        }
      }
      const multi = owned.length > 1;
      if (prevBtn) prevBtn.style.display = multi ? 'block' : 'none';
      if (nextBtn) nextBtn.style.display = multi ? 'block' : 'none';
    };

    updateSlot('food', this.domQsFoodBody, this.domQsFoodCount, this.domQsFoodPrev, this.domQsFoodNext);
    updateSlot('drink', this.domQsDrinkBody, this.domQsDrinkCount, this.domQsDrinkPrev, this.domQsDrinkNext);
  }

  isMonitorRgbEquipped() {
    return (this.ownedMonitorRgbs || []).some(r => r.equipped);
  }

  applyMonitorRgbBoost() {
    if (typeof innerGame === 'undefined' || !innerGame) return;
    innerGame.applySpeedModifier('monitorRgb', this.isMonitorRgbEquipped() ? 10 : 0, 0);
  }

  toggleMonitorRgbEquip(uid) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const strip = this.ownedMonitorRgbs.find(r => r.uid === uid);
    if (!strip) return;
    if (strip.equipped) {
      strip.equipped = false;
      this.applyMonitorRgbBoost();
      if (typeof sfx !== 'undefined') sfx.disconnect();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🌈 Monitor RGB Backlight unequipped.</span>', 'neutral');
      }
    } else {
      if (this.isMonitorRgbEquipped()) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">🌈 Monitor RGB Backlight is already equipped!</span>', 'neutral');
        }
        return;
      }
      strip.equipped = true;
      this.applyMonitorRgbBoost();
      if (typeof sfx !== 'undefined') sfx.plug();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🌈 Monitor RGB Backlight equipped! (+10% speed)</span>', 'bonus');
      }
    }
    this.renderInventory();
    this.renderStoreItems();
  }

  sellMonitorRgbInstance(uid, isQuickSell) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const idx = this.ownedMonitorRgbs.findIndex(r => r.uid === uid);
    if (idx === -1) return;
    const strip = this.ownedMonitorRgbs[idx];
    const item = this.getItem(strip.itemId);
    if (!item) return;
    const rate = isQuickSell ? 0.15 : 0.40;
    const payout = Math.round(item.price * rate * 100) / 100;
    this.ownedMonitorRgbs.splice(idx, 1);
    this.inventory[strip.itemId] = Math.max(0, (this.inventory[strip.itemId] || 0) - 1);
    this.money += payout;
    this.applyMonitorRgbBoost();
    this.selectedAccessoryId = null;
    this.pendingSellConfirm = null;
    if (typeof sfx !== 'undefined') sfx.bonus();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast(`<span style="color:#f59e0b;font-weight:bold;">💰 Sold ${item.name} for $${payout.toFixed(2)}!</span>`, 'bonus');
    }
    this.renderSnackBar();
    this.renderStoreItems();
  }

  get equippedFans() {
    return (this.ownedFans || []).filter(f => f.equipped).map(f => f.type);
  }

  getRadTopCount() {
    const cooler = this.getItem((this.pcBuild && this.pcBuild.cooler) || 'cooler_stock');
    return (cooler && cooler.radTopCount) ? cooler.radTopCount : 0;
  }

  getMaxFanBays() {
    return 9 - this.getRadTopCount();
  }

  getFanBayOrder() {
    const rad = this.getRadTopCount();
    const order = ['f0', 'f1', 'f2', 'r0', 'b0', 'b1'];
    if (rad < 1) order.push('t0');
    if (rad < 2) order.push('t1');
    if (rad < 3) order.push('t2');
    return order;
  }

  getFanBayMap() {
    const map = { f0: null, f1: null, f2: null, r0: null, b0: null, b1: null, t0: null, t1: null, t2: null };
    const valid = new Set(this.getFanBayOrder());
    const equipped = (this.ownedFans || []).filter(f => f.equipped);
    for (const fan of equipped) {
      if (fan.bay && valid.has(fan.bay) && !map[fan.bay]) {
        map[fan.bay] = fan.type;
      } else {
        const next = this.getFanBayOrder().find(k => !map[k]);
        if (next) {
          fan.bay = next;
          map[next] = fan.type;
        }
      }
    }
    return map;
  }

  reconcileFansWithCooler() {
    const valid = new Set(this.getFanBayOrder());
    const map = {};
    for (const fan of (this.ownedFans || [])) {
      if (fan.equipped && fan.bay && valid.has(fan.bay) && !map[fan.bay]) {
        map[fan.bay] = fan;
      }
    }
    for (const fan of (this.ownedFans || [])) {
      if (!fan.equipped) { fan.bay = null; continue; }
      if (fan.bay && map[fan.bay] === fan) continue;
      const free = this.getFanBayOrder().find(k => !map[k]);
      if (free) {
        fan.bay = free;
        map[free] = fan;
      } else {
        fan.equipped = false;
        fan.bay = null;
      }
    }
  }

  getPcRigMetrics() {
    const pb = this.pcBuild || { ...PC_PART_DEFAULTS, strip: false };
    const mobo = this.getItem(pb.mobo) || PC_PART_ITEMS[0];
    const cooler = this.getItem(pb.cooler) || PC_PART_ITEMS[1];
    const ram = this.getItem(pb.ram) || PC_PART_ITEMS[2];
    const gpu = this.getItem(pb.gpu) || PC_PART_ITEMS[3];
    const stor = this.getItem(pb.storage) || PC_PART_ITEMS[4];
    const psu = this.getItem(pb.psu) || PC_PART_ITEMS[5];

    const radSlots = cooler.radTopCount || 0;
    const activeSticks = Math.min(ram.sticks || 1, mobo.ramCap || 2);
    const ramRatio = (ram.sticks || 1) > 0 ? activeSticks / ram.sticks : 1;
    const ramSpeed = Number(((ram.speedPct || 0) * ramRatio).toFixed(1));

    const stripSpeed = pb.strip ? 3 : 0;
    const speedPct = Number((
      (mobo.speedPct || 0) +
      (cooler.speedPct || 0) +
      ramSpeed +
      (gpu.speedPct || 0) +
      (stor.speedPct || 0) +
      stripSpeed +
      (psu.speedPct || 0)
    ).toFixed(1));

    let fanWatts = 0, fanCooling = 0;
    for (const f of this.equippedFans) {
      if (f === 'rgb') { fanWatts += 6; fanCooling += 8; }
      else { fanWatts += 4; fanCooling += 6; }
    }

    const totalWatts = (mobo.watts || 0) + (cooler.watts || 0) + (ram.watts || 0) +
      (gpu.watts || 0) + (stor.watts || 0) + (pb.strip ? 5 : 0) + fanWatts;
    const capacity = psu.capacity || 450;
    const overloaded = totalWatts > capacity;
    const totalCooling = (mobo.cooling || 0) + (cooler.cooling || 0) + (gpu.cooling || 0) +
      (stor.cooling || 0) + (psu.cooling || 0) + fanCooling;

    return {
      mobo, cooler, ram, gpu, stor, psu,
      radSlots, activeSticks,
      speedPct, totalWatts, capacity, overloaded, totalCooling
    };
  }

  getPcHeatRateMult() {
    const rig = this.getPcRigMetrics();
    // Base starter cooling = 8 -> 1.0x; upgrades slow thermal buildup down to 0.40x
    return Math.max(0.40, 1.0 - Math.max(0, rig.totalCooling - 8) * 0.006);
  }

  getPcCoolRateMult() {
    const rig = this.getPcRigMetrics();
    return 1.0 + Math.max(0, rig.totalCooling - 8) * 0.015;
  }

  getPcPowerExtraPerSec() {
    const rig = this.getPcRigMetrics();
    const extraWatts = Math.max(0, rig.totalWatts - 100);
    const psuId = (this.pcBuild && this.pcBuild.psu) || 'psu_450';
    const efficiencyDiscount = psuId === 'psu_1000' ? -0.09 / 60 : (psuId === 'psu_650' ? -0.04 / 60 : 0);
    return (extraWatts / 100) * (0.12 / 60) + efficiencyDiscount;
  }

  applyPcUpgradesBuff() {
    if (typeof innerGame === 'undefined' || !innerGame) return;
    const rig = this.getPcRigMetrics();
    if (rig.overloaded) {
      innerGame.applySpeedModifier('pcUpgrades', -40, 0);
      if (!this._psuOverloadWarned && typeof donationManager !== 'undefined' && donationManager) {
        this._psuOverloadWarned = true;
        donationManager.showToast(`<span style="color:#ef4444;font-weight:bold;">⚡ PSU OVERLOADED (${rig.totalWatts}W > ${rig.capacity}W)! -40% speed until PSU upgraded!</span>`, 'toxic');
      }
    } else {
      this._psuOverloadWarned = false;
      innerGame.applySpeedModifier('pcUpgrades', rig.speedPct, 0);
    }
  }

  applyCaseFanBoost() {
    if (typeof innerGame === 'undefined' || !innerGame) return;
    let boost = 0;
    for (const f of this.equippedFans) {
      boost += f === 'rgb' ? 5 : 2;
    }
    innerGame.applySpeedModifier('caseFans', boost, 0);
    this.applyPcUpgradesBuff();
  }

  equipPcPartFromInventory(itemId) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const item = this.getItem(itemId);
    if (!item || !item.pcSlot) return;
    if ((this.inventory[itemId] || 0) <= 0) return;

    this.inventory[itemId] -= 1;
    this._applyPcBuildItem(item, true);
    this.renderInventory();
    this.renderStoreItems();
    this.updateStoreUI();
  }

  removePcPartToInventory(slot) {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (!this.pcBuild) return;
    if (slot === 'strip') {
      if (!this.pcBuild.strip) return;
      this.pcBuild.strip = false;
      this.inventory['strip_rgb'] = (this.inventory['strip_rgb'] || 0) + 1;
    } else {
      const curId = this.pcBuild[slot];
      const defId = PC_PART_DEFAULTS[slot];
      if (!curId || curId === defId) return;
      this.inventory[curId] = (this.inventory[curId] || 0) + 1;
      this.pcBuild[slot] = defId;
    }
    this.reconcileFansWithCooler();
    this.applyCaseFanBoost();
    if (typeof sfx !== 'undefined') sfx.disconnect();
    this.renderInventory();
    this.renderStoreItems();
    this.updateStoreUI();
  }

  _applyPcBuildItem(item, returnPrevToInventory = true) {
    if (!this.pcBuild) this.pcBuild = { ...PC_PART_DEFAULTS, strip: false };
    if (item.pcSlot === 'strip') {
      this.pcBuild.strip = true;
    } else {
      const prevId = this.pcBuild[item.pcSlot];
      const defId = PC_PART_DEFAULTS[item.pcSlot];
      if (returnPrevToInventory && prevId && prevId !== defId && prevId !== item.id) {
        this.inventory[prevId] = (this.inventory[prevId] || 0) + 1;
      }
      this.pcBuild[item.pcSlot] = item.id;
    }
    this.reconcileFansWithCooler();
    this.applyCaseFanBoost();
    if (typeof sfx !== 'undefined') sfx.plug();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast(`<span style="color:#34d399;font-weight:bold;">🖥️ Installed ${item.name}!</span>`, 'bonus');
    }
  }

  instantEquipFromStore(itemId) {
    if (!window.DEV_MODE || gameState.isPaused || gameState.isGameOver) return;
    const item = this.getItem(itemId);
    if (!item) return;

    if (item.accessory === 'wirelessController') {
      if (!this.wirelessControllerEquipped) {
        this.inventory[itemId] = (this.inventory[itemId] || 0) + 1;
        this.equipAccessoryFromInventory(itemId);
      }
    } else if (item.accessory === 'wiredController') {
      this.spareControllerAvailable = true;
      if (typeof peripherals !== 'undefined' && peripherals && peripherals.wiredControllerSnapped) {
        this.equipSpareController();
      } else if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 [DEV] Spare wired controller armed beside PC!</span>', 'bonus');
      }
    } else if (item.accessory === 'monitorRgbBacklight') {
      if (!this.isMonitorRgbEquipped()) {
        const uid = this._nextFanUid++;
        this.inventory[itemId] = (this.inventory[itemId] || 0) + 1;
        this.ownedMonitorRgbs.push({ uid, itemId, equipped: false });
        this.toggleMonitorRgbEquip(uid);
      }
    } else if (item.accessory === 'rgbFan' || item.accessory === 'nonRgbFan') {
      const bayOrder = this.getFanBayOrder();
      const map = this.getFanBayMap();
      const freeBay = bayOrder.find(k => !map[k]);
      if (!freeBay) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast(`<span style="color:#f59e0b;">💨 All ${bayOrder.length} active fan bays are full!</span>`, 'neutral');
        }
        return;
      }
      const uid = this._nextFanUid++;
      this.inventory[itemId] = (this.inventory[itemId] || 0) + 1;
      const fan = {
        uid,
        itemId,
        type: item.accessory === 'rgbFan' ? 'rgb' : 'non_rgb',
        equipped: false,
        bay: null
      };
      this.ownedFans.push(fan);
      this.toggleFanEquip(uid);
    } else if (item.pcSlot) {
      this._applyPcBuildItem(item, true);
    } else if (item.cat === 'food' || item.cat === 'drink') {
      this.inventory[itemId] = (this.inventory[itemId] || 0) + 1;
      this.consume(itemId);
    }
    this.renderStoreItems();
    this.updateStoreUI();
  }

  maxBuildPc() {
    const allowDev = !!window.DEV_MODE || !!(window.DEV_OPTIONS && window.DEV_OPTIONS.instantStore);
    if (!allowDev || gameState.isPaused || gameState.isGameOver) return;

    this.pcBuild = {
      mobo: 'mobo_flagship',
      cooler: 'cooler_aio_3_rgb',
      ram: 'ram_4x16_rgb',
      gpu: 'gpu_flagship',
      storage: 'stor_nvme_rgb',
      psu: 'psu_1000',
      strip: true
    };

    if (!this.isMonitorRgbEquipped()) {
      const uid = this._nextFanUid++;
      this.inventory['monitor_rgb_backlight'] = (this.inventory['monitor_rgb_backlight'] || 0) + 1;
      this.ownedMonitorRgbs.push({ uid, itemId: 'monitor_rgb_backlight', equipped: true });
      this.applyMonitorRgbBoost();
    }

    // Fill every active fan bay with top-tier RGB casing fans
    const bayOrder = this.getFanBayOrder(); // ['f0','f1','f2','r0','b0','b1'] with 360mm AIO
    this.ownedFans = bayOrder.map(bay => ({
      uid: this._nextFanUid++,
      itemId: 'rgb_fan',
      type: 'rgb',
      equipped: true,
      bay
    }));
    this.inventory['rgb_fan'] = Math.max(this.inventory['rgb_fan'] || 0, bayOrder.length);

    this.reconcileFansWithCooler();
    this.applyCaseFanBoost();
    if (typeof sfx !== 'undefined') sfx.bonus();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#a855f7;font-weight:bold;">⚡ [DEV] MAX BUILD PC equipped! All flagship parts & RGB fans active!</span>', 'bonus');
    }
    this.renderStoreItems();
    this.updateStoreUI();
    if (this.inventoryOpen) this.renderInventory();
  }

  toggleInvCategory() {
    this.inventoryCategory = this.inventoryCategory === 'consumables' ? 'accessories' : 'consumables';
    this.selectedAccessoryId = null;
    this.renderInventory();
  }

  equipAccessoryFromInventory(itemId) {
    if (gameState.isPaused || gameState.isGameOver) return;
    if ((this.inventory[itemId] || 0) <= 0) return;
    const item = this.getItem(itemId);
    if (!item) return;

    if (item.accessory === 'wirelessController') {
      if (this.wirelessControllerEquipped) {
        this.removeAccessoryFromInventory('wireless_controller');
        return;
      }
      if (this.wiredControllerEquipped && typeof peripherals !== 'undefined' && peripherals && !peripherals.wiredControllerSnapped) {
        this.inventory['wired_controller'] = (this.inventory['wired_controller'] || 0) + 1;
      }
      this.inventory[itemId] -= 1;
      this.wirelessControllerEquipped = true;
      this.wiredControllerEquipped = false;
      this.wiredInventoryEquipped = false;
      this.wirelessBatteryRemaining = WIRELESS_BATTERY_SEC;
      this.wirelessBatteryWarning15Played = false;
      this.stopWirelessLowBatteryBeep();
      this.wirelessCharging = false;
      this.wirelessDocked = false;
      this.wirelessChargeTimer = 0;
      if (typeof peripherals !== 'undefined' && peripherals) {
        peripherals.wiredControllerSnapped = false;
        peripherals.wiredControllerOnTable = false;
        peripherals.wiredPullCount = 0;
        peripherals.wiredPullLatched = false;
        peripherals.spareControllerActive = false;
        peripherals.holdingGamepad = true;
        peripherals.unplugDevice('gamepad');
        peripherals.cords.gamepad.port = 3;
        if (peripherals.cords.spareGamepad.port === 2) {
          peripherals.cords.spareGamepad.port = null;
        }
      }
      if (typeof innerGame !== 'undefined' && innerGame) innerGame.applySpeedModifier('keyboardFallback', 0, 0);
      if (typeof sfx !== 'undefined') sfx.plug();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 Wireless Controller equipped! Wired controller moved to inventory.</span>', 'bonus');
      }
      this.selectedAccessoryId = 'wireless_controller_eq';
      this.renderSnackBar();
      this.renderStoreItems();
      return;
    } else if (item.accessory === 'wiredController') {
      if (this.wirelessControllerEquipped) {
        this.inventory['wireless_controller'] = (this.inventory['wireless_controller'] || 0) + 1;
        this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
        this.wirelessDocked = false;
        this.wirelessCharging = false;
        this.stopWirelessLowBatteryBeep();
      }
      this.inventory[itemId] -= 1;
      this.wiredControllerEquipped = true;
      this.wiredInventoryEquipped = true;
      if (typeof peripherals !== 'undefined' && peripherals) {
        peripherals.wiredControllerSnapped = false;
        peripherals.wiredControllerOnTable = false;
        peripherals.wiredPullCount = 0;
        peripherals.wiredPullLatched = false;
        peripherals.spareControllerActive = false;
        peripherals.holdingGamepad = true;
        peripherals.plugDevice('gamepad', 3);
      }
      if (typeof innerGame !== 'undefined' && innerGame) innerGame.applySpeedModifier('keyboardFallback', 0, 0);
      if (typeof sfx !== 'undefined') sfx.plug();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 Wired Controller equipped on USB port 2!</span>', 'bonus');
      }
      this.selectedAccessoryId = 'wired_controller_eq';
      this.renderSnackBar();
      this.renderStoreItems();
      return;
    } else if (item.accessory === 'rgbFan' || item.accessory === 'nonRgbFan') {
      return;
    }
    this.selectedAccessoryId = null;
    this.renderSnackBar();
    this.renderStoreItems();
  }

  removeAccessoryFromInventory(itemId) {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (itemId === 'wireless_controller' && this.wirelessControllerEquipped) {
      this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
      this.wirelessDocked = false;
      this.wirelessCharging = false;
      this.stopWirelessLowBatteryBeep();
      this.inventory['wireless_controller'] = (this.inventory['wireless_controller'] || 0) + 1;
      this.wiredControllerEquipped = true;
      if (typeof peripherals !== 'undefined' && peripherals) {
        peripherals.spareControllerActive = false;
        peripherals.holdingGamepad = true;
        peripherals.plugDevice('gamepad', 3);
      }
      this.selectedAccessoryId = 'wireless_controller_0';
      if (typeof sfx !== 'undefined') sfx.disconnect();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🎮 Wireless Controller removed to inventory!</span>', 'neutral');
      }
    } else if (itemId === 'wired_controller' && (this.wiredControllerEquipped || this.wiredInventoryEquipped)) {
      this.wiredControllerEquipped = false;
      this.wiredInventoryEquipped = false;
      this.inventory['wired_controller'] = (this.inventory['wired_controller'] || 0) + 1;
      if (typeof peripherals !== 'undefined' && peripherals) {
        peripherals.holdingGamepad = false;
        peripherals.unplugDevice('gamepad');
      }
      this.selectedAccessoryId = 'wired_controller_0';
      if (typeof sfx !== 'undefined') sfx.disconnect();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🎮 Wired Controller removed to inventory!</span>', 'neutral');
      }
    }
    this.renderSnackBar();
    this.renderStoreItems();
  }

  toggleFanEquip(uid) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const fan = this.ownedFans.find(f => f.uid === uid);
    if (!fan) return;
    const item = this.getItem(fan.itemId);
    const maxBays = this.getMaxFanBays();
    if (fan.equipped) {
      fan.equipped = false;
      fan.bay = null;
      this.applyCaseFanBoost();
      if (typeof sfx !== 'undefined') sfx.disconnect();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast(`<span style="color:#38bdf8;font-weight:bold;">💨 ${item ? item.name : 'Fan'} unequipped (${this.equippedFans.length}/${maxBays}).</span>`, 'neutral');
      }
    } else {
      const bayMap = this.getFanBayMap();
      const freeBay = this.getFanBayOrder().find(k => !bayMap[k]);
      if (!freeBay) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast(`<span style="color:#f59e0b;font-weight:bold;">💨 All ${maxBays} open casing fan bays are full!</span>`, 'neutral');
        }
        return;
      }
      fan.equipped = true;
      fan.bay = freeBay;
      this.applyCaseFanBoost();
      if (typeof sfx !== 'undefined') sfx.plug();
      const pct = fan.type === 'rgb' ? 5 : 2;
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast(`<span style="color:#34d399;font-weight:bold;">💨 ${item ? item.name : 'Fan'} installed in ${freeBay.toUpperCase()} (${this.equippedFans.length}/${maxBays})! +${pct}% speed!</span>`, 'bonus');
      }
    }
    this.renderInventory();
    this.renderStoreItems();
    this.updateStoreUI();
  }

  sellFanInstance(uid, isQuickSell) {
    if (gameState.isPaused || gameState.isGameOver) return;
    const idx = this.ownedFans.findIndex(f => f.uid === uid);
    if (idx === -1) return;
    const fan = this.ownedFans[idx];
    const item = this.getItem(fan.itemId);
    if (!item) return;
    const rate = isQuickSell ? 0.15 : 0.40;
    const payout = Math.round(item.price * rate * 100) / 100;
    this.ownedFans.splice(idx, 1);
    this.inventory[fan.itemId] = Math.max(0, (this.inventory[fan.itemId] || 0) - 1);
    this.money += payout;
    this.applyCaseFanBoost();
    this.selectedAccessoryId = null;
    this.pendingSellConfirm = null;
    if (typeof sfx !== 'undefined') sfx.bonus();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast(`<span style="color:#f59e0b;font-weight:bold;">💰 Sold ${item.name} for $${payout.toFixed(2)}!</span>`, 'bonus');
    }
    this.renderSnackBar();
    this.renderStoreItems();
  }

  sellAccessoryFromInventory(itemId, isQuickSell) {
    if (gameState.isPaused || gameState.isGameOver) return;
    if ((this.inventory[itemId] || 0) <= 0) return;
    const item = this.getItem(itemId);
    if (!item) return;

    if (isQuickSell) {
      // Immediate sell at 15%
      const payout = Math.round(item.price * 0.15 * 100) / 100;
      this.inventory[itemId] -= 1;
      this.money += payout;
      if (this.resellListing && this.resellListing.itemId === itemId) {
        this.resellListing = null;
      }
      this.removeAccessoryBuff(item);
      this.selectedAccessoryId = null;
      this.pendingSellConfirm = null;
      if (typeof sfx !== 'undefined') sfx.bonus();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast(`<span style="color:#f59e0b;font-weight:bold;">💰 Quick Sold ${item.name} for $${payout.toFixed(2)} (15%)!</span>`, 'bonus');
      }
      this.renderSnackBar();
      this.renderStoreItems();
    } else {
      // Start 20s resell listing at 40%
      const payout = Math.round(item.price * 0.40 * 100) / 100;
      this.resellListing = { itemId, timer: 20, payout };
      this.pendingSellConfirm = null;
      if (typeof sfx !== 'undefined') sfx.playBeep(520, 'sine', 0.08);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast(`<span style="color:#38bdf8;font-weight:bold;">🏷️ Listed ${item.name} for $${payout.toFixed(2)} (40%). Sells in 20s, or Quick Sell now for 15%!</span>`, 'neutral');
      }
      this.renderInventory();
    }
  }

  removeAccessoryBuff(item) {
    if (!item) return;
    if (item.accessory === 'wirelessController' && this.wirelessControllerEquipped) {
      this.wirelessControllerEquipped = false;
    this.wiredInventoryEquipped = false;
      this.wirelessDocked = false;
      this.wirelessCharging = false;
      this.stopWirelessLowBatteryBeep();
    } else if (item.accessory === 'wiredController') {
      if ((this.inventory['wired_controller'] || 0) <= 0) {
        this.spareControllerAvailable = false;
      }
    }
  }

  renderInventory() {
    if (!this.domInvGrid) return;
    if (this.domInvTitle) {
      this.domInvTitle.textContent = this.inventoryCategory === 'consumables' ? '🎒 CONSUMABLES' : '🎮 GAMING ACCESSORIES';
    }
    if (this.inventoryCategory === 'accessories') {
      const ownedAcc = [...GAMER_STORE_ITEMS, ...PC_STORE_ITEMS].filter(it =>
        it.accessory !== 'rgbFan' && it.accessory !== 'nonRgbFan' && it.accessory !== 'monitorRgbBacklight' &&
        (this.inventory[it.id] || 0) > 0
      );
      const equippedPcParts = [];
      if (this.pcBuild) {
        for (const sl of ['mobo', 'cooler', 'ram', 'gpu', 'storage', 'psu']) {
          const curId = this.pcBuild[sl];
          if (curId && curId !== PC_PART_DEFAULTS[sl]) {
            const pItem = this.getItem(curId);
            if (pItem) equippedPcParts.push({ slot: sl, item: pItem });
          }
        }
        if (this.pcBuild.strip) {
          const stItem = this.getItem('strip_rgb');
          if (stItem) equippedPcParts.push({ slot: 'strip', item: stItem });
        }
      }
      const equippedControllers = [];
      if (this.wirelessControllerEquipped) {
        const wItem = this.getItem('wireless_controller');
        if (wItem) equippedControllers.push(wItem);
      }
      if (this.wiredInventoryEquipped) {
        const wdItem = this.getItem('wired_controller');
        if (wdItem) equippedControllers.push(wdItem);
      }
      if (ownedAcc.length === 0 && equippedControllers.length === 0 && equippedPcParts.length === 0 &&
          this.ownedFans.length === 0 && this.ownedMonitorRgbs.length === 0) {
        this.domInvGrid.innerHTML = '<div class="inv-empty">No gaming accessories in inventory.</div>';
        return;
      }
      this.domInvGrid.innerHTML = '';
      equippedPcParts.forEach(({ slot, item }) => {
        const slotKey = `pc_eq_${slot}_${item.id}`;
        const btn = document.createElement('button');
        btn.className = 'inv-item-btn';
        btn.innerHTML = `
          <span>${item.svg}</span>
          <div class="inv-item-info">
            <div class="inv-item-name">${item.name} <span style="color:#34d399;">(Equipped)</span></div>
            <div class="inv-item-desc">Click for options • Double-click to remove</div>
          </div>
        `;
        btn.addEventListener('click', () => {
          const nowMs = performance.now();
          if (this._lastInvClickKey === slotKey && nowMs - (this._lastInvClickAt || 0) < 350) {
            this._lastInvClickKey = null;
            this.removePcPartToInventory(slot);
            return;
          }
          this._lastInvClickKey = slotKey;
          this._lastInvClickAt = nowMs;
          this.selectedAccessoryId = this.selectedAccessoryId === slotKey ? null : slotKey;
          this.renderInventory();
        });
        this.domInvGrid.appendChild(btn);

        if (this.selectedAccessoryId === slotKey) {
          const actions = document.createElement('div');
          actions.className = 'inv-acc-actions';
          const quickPrice = (item.price * 0.15).toFixed(2);
          const sellPrice = (item.price * 0.40).toFixed(2);
          const isConfirming = this.pendingSellConfirm && this.pendingSellConfirm.itemId === slotKey;

          if (isConfirming) {
            const q = this.pendingSellConfirm.isQuickSell;
            actions.innerHTML = `
              <span style="font-size:10px;color:#fbbf24;align-self:center;">${q ? `Quick Sell $${quickPrice}?` : `Sell $${sellPrice}?`}</span>
              <button class="inv-acc-btn equip">Confirm</button>
              <button class="inv-acc-btn">Cancel</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.removePcPartToInventory(slot);
              this.sellAccessoryFromInventory(item.id, q);
            });
            actions.querySelectorAll('button')[1].addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = null;
              this.renderInventory();
            });
          } else {
            actions.innerHTML = `
              <button class="inv-acc-btn equip">Remove</button>
              <button class="inv-acc-btn quick-sell">Quick Sell ($${quickPrice})</button>
              <button class="inv-acc-btn sell">Sell ($${sellPrice})</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.removePcPartToInventory(slot);
            });
            actions.querySelector('.quick-sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: true };
              this.renderInventory();
            });
            actions.querySelector('.sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: false };
              this.renderInventory();
            });
          }
          this.domInvGrid.appendChild(actions);
        }
      });
      equippedControllers.forEach(item => {
        const slotKey = `${item.id}_eq`;
        const btn = document.createElement('button');
        btn.className = 'inv-item-btn';
        btn.innerHTML = `
          <span>${item.svg}</span>
          <div class="inv-item-info">
            <div class="inv-item-name">${item.name} <span style="color:#34d399;">(Equipped)</span></div>
            <div class="inv-item-desc">Click for options • Double-click to remove</div>
          </div>
        `;
        btn.addEventListener('click', () => {
          const nowMs = performance.now();
          if (this._lastInvClickKey === slotKey && nowMs - (this._lastInvClickAt || 0) < 350) {
            this._lastInvClickKey = null;
            this.selectedAccessoryId = slotKey;
            this.removeAccessoryFromInventory(item.id);
            return;
          }
          this._lastInvClickKey = slotKey;
          this._lastInvClickAt = nowMs;
          this.selectedAccessoryId = this.selectedAccessoryId === slotKey ? null : slotKey;
          this.renderInventory();
        });
        this.domInvGrid.appendChild(btn);

        if (this.selectedAccessoryId === slotKey) {
          const actions = document.createElement('div');
          actions.className = 'inv-acc-actions';
          const quickPrice = (item.price * 0.15).toFixed(2);
          const sellPrice = (item.price * 0.40).toFixed(2);
          const isConfirming = this.pendingSellConfirm && this.pendingSellConfirm.itemId === slotKey;

          if (isConfirming) {
            const q = this.pendingSellConfirm.isQuickSell;
            actions.innerHTML = `
              <span style="font-size:10px;color:#fbbf24;align-self:center;">${q ? `Quick Sell $${quickPrice}?` : `Sell $${sellPrice}?`}</span>
              <button class="inv-acc-btn equip">Confirm</button>
              <button class="inv-acc-btn">Cancel</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.removeAccessoryFromInventory(item.id);
              this.sellAccessoryFromInventory(item.id, q);
            });
            actions.querySelectorAll('button')[1].addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = null;
              this.renderInventory();
            });
          } else {
            actions.innerHTML = `
              <button class="inv-acc-btn equip">Remove</button>
              <button class="inv-acc-btn quick-sell">Quick Sell ($${quickPrice})</button>
              <button class="inv-acc-btn sell">Sell ($${sellPrice})</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.removeAccessoryFromInventory(item.id);
            });
            actions.querySelector('.quick-sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: true };
              this.renderInventory();
            });
            actions.querySelector('.sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: false };
              this.renderInventory();
            });
          }
          this.domInvGrid.appendChild(actions);
        }
      });
      this.ownedMonitorRgbs.forEach((strip, stripIdx) => {
        const item = this.getItem(strip.itemId);
        if (!item) return;
        const slotKey = `rgb_${strip.uid}`;
        const btn = document.createElement('button');
        btn.className = 'inv-item-btn';
        btn.innerHTML = `
          <span>${item.svg}</span>
          <div class="inv-item-info">
            <div class="inv-item-name">${item.name}${this.ownedMonitorRgbs.length > 1 ? ` #${stripIdx + 1}` : ''} ${strip.equipped ? '<span style="color:#34d399;">(Equipped)</span>' : ''}</div>
            <div class="inv-item-desc">Click for options • Double-click to ${strip.equipped ? 'remove' : 'equip'}</div>
          </div>
        `;
        btn.addEventListener('click', () => {
          const nowMs = performance.now();
          if (this._lastInvClickKey === slotKey && nowMs - (this._lastInvClickAt || 0) < 350) {
            this._lastInvClickKey = null;
            this.selectedAccessoryId = slotKey;
            this.toggleMonitorRgbEquip(strip.uid);
            return;
          }
          this._lastInvClickKey = slotKey;
          this._lastInvClickAt = nowMs;
          this.selectedAccessoryId = this.selectedAccessoryId === slotKey ? null : slotKey;
          this.renderInventory();
        });
        this.domInvGrid.appendChild(btn);

        if (this.selectedAccessoryId === slotKey) {
          const actions = document.createElement('div');
          actions.className = 'inv-acc-actions';
          const quickPrice = (item.price * 0.15).toFixed(2);
          const sellPrice = (item.price * 0.40).toFixed(2);
          const isConfirming = this.pendingSellConfirm && this.pendingSellConfirm.itemId === slotKey;

          if (isConfirming) {
            const q = this.pendingSellConfirm.isQuickSell;
            actions.innerHTML = `
              <span style="font-size:10px;color:#fbbf24;align-self:center;">${q ? `Quick Sell $${quickPrice}?` : `Sell $${sellPrice}?`}</span>
              <button class="inv-acc-btn equip">Confirm</button>
              <button class="inv-acc-btn">Cancel</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.sellMonitorRgbInstance(strip.uid, q);
            });
            actions.querySelectorAll('button')[1].addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = null;
              this.renderInventory();
            });
          } else {
            actions.innerHTML = `
              <button class="inv-acc-btn equip">${strip.equipped ? 'Remove' : 'Equip'}</button>
              <button class="inv-acc-btn quick-sell">Quick Sell ($${quickPrice})</button>
              <button class="inv-acc-btn sell">Sell ($${sellPrice})</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.toggleMonitorRgbEquip(strip.uid);
            });
            actions.querySelector('.quick-sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: true };
              this.renderInventory();
            });
            actions.querySelector('.sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: false };
              this.renderInventory();
            });
          }
          this.domInvGrid.appendChild(actions);
        }
      });
      this.ownedFans.forEach((fan, fanIdx) => {
        const item = this.getItem(fan.itemId);
        if (!item) return;
        const slotKey = `fan_${fan.uid}`;
        const btn = document.createElement('button');
        btn.className = 'inv-item-btn';
        btn.innerHTML = `
          <span>${item.svg}</span>
          <div class="inv-item-info">
            <div class="inv-item-name">${item.name} #${fanIdx + 1} ${fan.equipped ? '<span style="color:#34d399;">(Equipped)</span>' : ''}</div>
            <div class="inv-item-desc">Click for options • Double-click to ${fan.equipped ? 'remove' : 'equip'}</div>
          </div>
        `;
        btn.addEventListener('click', () => {
          const nowMs = performance.now();
          if (this._lastInvClickKey === slotKey && nowMs - (this._lastInvClickAt || 0) < 350) {
            this._lastInvClickKey = null;
            this.selectedAccessoryId = slotKey;
            this.toggleFanEquip(fan.uid);
            return;
          }
          this._lastInvClickKey = slotKey;
          this._lastInvClickAt = nowMs;
          this.selectedAccessoryId = this.selectedAccessoryId === slotKey ? null : slotKey;
          this.renderInventory();
        });
        this.domInvGrid.appendChild(btn);

        if (this.selectedAccessoryId === slotKey) {
          const actions = document.createElement('div');
          actions.className = 'inv-acc-actions';
          const quickPrice = (item.price * 0.15).toFixed(2);
          const sellPrice = (item.price * 0.40).toFixed(2);
          const isConfirming = this.pendingSellConfirm && this.pendingSellConfirm.itemId === slotKey;

          if (isConfirming) {
            const q = this.pendingSellConfirm.isQuickSell;
            actions.innerHTML = `
              <span style="font-size:10px;color:#fbbf24;align-self:center;">${q ? `Quick Sell $${quickPrice}?` : `Sell $${sellPrice}?`}</span>
              <button class="inv-acc-btn equip">Confirm</button>
              <button class="inv-acc-btn">Cancel</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.sellFanInstance(fan.uid, q);
            });
            actions.querySelectorAll('button')[1].addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = null;
              this.renderInventory();
            });
          } else {
            actions.innerHTML = `
              <button class="inv-acc-btn equip">${fan.equipped ? 'Remove' : 'Equip'}</button>
              <button class="inv-acc-btn quick-sell">Quick Sell ($${quickPrice})</button>
              <button class="inv-acc-btn sell">Sell ($${sellPrice})</button>
            `;
            actions.querySelector('.equip').addEventListener('click', (e) => {
              e.stopPropagation();
              this.toggleFanEquip(fan.uid);
            });
            actions.querySelector('.quick-sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: true };
              this.renderInventory();
            });
            actions.querySelector('.sell').addEventListener('click', (e) => {
              e.stopPropagation();
              this.pendingSellConfirm = { itemId: slotKey, isQuickSell: false };
              this.renderInventory();
            });
          }
          this.domInvGrid.appendChild(actions);
        }
      });
      ownedAcc.forEach(item => {
        const count = this.inventory[item.id];
        for (let idx = 0; idx < count; idx++) {
          const btn = document.createElement('button');
          btn.className = 'inv-item-btn';
          btn.innerHTML = `
            <span>${item.svg}</span>
            <div class="inv-item-info">
              <div class="inv-item-name">${item.name}</div>
              <div class="inv-item-desc">Click for options • Double-click to equip</div>
            </div>
          `;
          const slotKey = `${item.id}_${idx}`;
          btn.addEventListener('click', () => {
            const nowMs = performance.now();
            if (this._lastInvClickKey === slotKey && nowMs - (this._lastInvClickAt || 0) < 350) {
              this._lastInvClickKey = null;
              if (item.pcSlot) this.equipPcPartFromInventory(item.id);
              else this.equipAccessoryFromInventory(item.id);
              return;
            }
            this._lastInvClickKey = slotKey;
            this._lastInvClickAt = nowMs;
            this.selectedAccessoryId = this.selectedAccessoryId === slotKey ? null : slotKey;
            this.renderInventory();
          });
          this.domInvGrid.appendChild(btn);

          if (this.selectedAccessoryId === slotKey) {
            const actions = document.createElement('div');
            actions.className = 'inv-acc-actions';
            const quickPrice = (item.price * 0.15).toFixed(2);
            const sellPrice = (item.price * 0.40).toFixed(2);
            const isReselling = this.resellListing && this.resellListing.itemId === item.id;
            const isConfirming = this.pendingSellConfirm && this.pendingSellConfirm.itemId === item.id;

            if (isConfirming) {
              const q = this.pendingSellConfirm.isQuickSell;
              actions.innerHTML = `
                <span style="font-size:10px;color:#fbbf24;align-self:center;">${q ? `Quick Sell $${quickPrice}?` : `Sell $${sellPrice} (20s)?`}</span>
                <button class="inv-acc-btn equip">Confirm</button>
                <button class="inv-acc-btn">Cancel</button>
              `;
              actions.querySelector('.equip').addEventListener('click', (e) => {
                e.stopPropagation();
                this.sellAccessoryFromInventory(item.id, q);
              });
              actions.querySelectorAll('button')[1].addEventListener('click', (e) => {
                e.stopPropagation();
                this.pendingSellConfirm = null;
                this.renderInventory();
              });
            } else {
              actions.innerHTML = `
                <button class="inv-acc-btn equip">Equip</button>
                <button class="inv-acc-btn quick-sell">Quick Sell ($${quickPrice})</button>
                <button class="inv-acc-btn sell">${isReselling ? `Reselling (${Math.ceil(this.resellListing.timer)}s)` : `Sell ($${sellPrice})`}</button>
              `;
              actions.querySelector('.equip').addEventListener('click', (e) => {
                e.stopPropagation();
                if (item.pcSlot) this.equipPcPartFromInventory(item.id);
                else this.equipAccessoryFromInventory(item.id);
              });
              actions.querySelector('.quick-sell').addEventListener('click', (e) => {
                e.stopPropagation();
                this.pendingSellConfirm = { itemId: item.id, isQuickSell: true };
                this.renderInventory();
              });
              actions.querySelector('.sell').addEventListener('click', (e) => {
                e.stopPropagation();
                if (isReselling) return;
                this.pendingSellConfirm = { itemId: item.id, isQuickSell: false };
                this.renderInventory();
              });
            }
            this.domInvGrid.appendChild(actions);
          }
        }
      });
      return;
    }

    const owned = STORE_ITEMS.filter(it => (this.inventory[it.id] || 0) > 0);
    if (owned.length === 0) {
      this.domInvGrid.innerHTML = '<div class="inv-empty">Inventory empty — order food or drinks from the Store (B)!</div>';
      return;
    }
    this.domInvGrid.innerHTML = '';
    owned.forEach(item => {
      const count = this.inventory[item.id];
      for (let idx = 0; idx < count; idx++) {
        const btn = document.createElement('button');
        btn.className = 'inv-item-btn';
        btn.innerHTML = `
          <span>${item.svg}</span>
          <div class="inv-item-info">
            <div class="inv-item-name">${item.name}</div>
            <div class="inv-item-desc">${item.desc}</div>
          </div>
        `;
        btn.addEventListener('click', () => this.consume(item.id));
        this.domInvGrid.appendChild(btn);
      }
    });
  }

  renderSnackBar() {
    this.renderInventory();
    this.renderQuickSlots();
  }

  updateVitalGauges() {
    const circ = 113.1;
    const bellyPct = Math.max(0, Math.min(100, 100 * (1 - this.hungerTimer / HUNGER_THRESHOLD_SEC)));
    const hydPct = Math.max(0, Math.min(100, this.hydration));
    const bellyRounded = Math.round(bellyPct);
    const hydRounded = Math.round(hydPct);
    if (bellyRounded !== this._lastBellyRounded) {
      this._lastBellyRounded = bellyRounded;
      if (this.domBellyFill) this.domBellyFill.style.strokeDashoffset = String(circ * (1 - bellyPct / 100));
      if (this.domBellyPct) this.domBellyPct.textContent = `${bellyRounded}%`;
    }
    if (hydRounded !== this._lastHydRounded) {
      this._lastHydRounded = hydRounded;
      if (this.domHydrationFill) this.domHydrationFill.style.strokeDashoffset = String(circ * (1 - hydPct / 100));
      if (this.domHydrationPct) this.domHydrationPct.textContent = `${hydRounded}%`;
    }
  }

  consume(itemId) {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (this.peeTimer > 0) return;
    if (!this.inventory[itemId] || this.inventory[itemId] <= 0) return;
    const item = this.getItem(itemId);
    if (!item) return;

    this.inventory[itemId] -= 1;
    this.renderSnackBar();

    if (item.cat === 'drink') {
      if (typeof sfx !== 'undefined') sfx.drinkSip();
    } else {
      if (typeof sfx !== 'undefined') sfx.eatSnack();
    }

    const parts = [];
    if (item.sanity) {
      gameState.sanity = Math.min(100, gameState.sanity + item.sanity);
      parts.push({ color: '#34d399', text: `+${item.sanity} SANITY` });
    }
    if (item.speedPct && item.speedSec && typeof innerGame !== 'undefined' && innerGame) {
      const slot = item.cat === 'drink' ? 'storeDrink' : 'storeFood';
      innerGame.applySpeedModifier(slot, item.speedPct, item.speedSec);
      parts.push({ color: '#38bdf8', text: `+${item.speedPct}% SPEED ${item.speedSec}s` });
    }
    if (item.shieldSec) {
      this.sanityShieldTimer = Math.max(this.sanityShieldTimer, item.shieldSec);
      parts.push({ color: '#a78bfa', text: `NO DRAIN ${item.shieldSec}s` });
    }
    if (item.coolTemp && typeof temperatureState !== 'undefined') {
      temperatureState.current = Math.max(16, temperatureState.current - item.coolTemp);
      parts.push({ color: '#38bdf8', text: `-${item.coolTemp}°C COOL` });
    }
    if (item.hungerReduce) {
      this.hungerTimer = Math.max(0, this.hungerTimer - item.hungerReduce);
      if (this.hungerTimer < HUNGER_THRESHOLD_SEC && this.isHungry) {
        this.isHungry = false;
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.applySpeedModifier('hunger', 0, 0);
        }
        parts.push({ color: '#34d399', text: 'HUNGER CLEARED!' });
      } else {
        parts.push({ color: '#fbbf24', text: 'FED' });
      }
    }

    if (item.cat === 'drink') {
      const restore = item.energyDrink ? 35 : 55;
      this.hydration = Math.min(100, this.hydration + restore);
      if (this.isDehydrated && this.hydration > 0) {
        this.isDehydrated = false;
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.applySpeedModifier('hydration', 0, 0);
        }
      }
      parts.push({ color: '#38bdf8', text: `+${restore}% HYDRATION` });
    }
    this.updateVitalGauges();

    if (typeof donationManager !== 'undefined' && donationManager && parts.length > 0) {
      donationManager.showAnswerToast(parts, 'bonus');
    }

    // Energy drink bladder check (4-5 bottles -> must pee!)
    if (item.energyDrink) {
      this.energyDrinkCount += 1;
      if (this.energyDrinkCount === ENERGY_DRINK_PEE_LIMIT - 1) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">⚠️ BLADDER FULL! One more energy drink = Bathroom break!</span>', 'neutral');
        }
      } else if (this.energyDrinkCount >= ENERGY_DRINK_PEE_LIMIT) {
        this.triggerPeeBreak();
      }
    }
  }

  triggerPeeBreak() {
    this.peeTimer = PEE_BREAK_SEC;
    this.energyDrinkCount = 0;
    this.close();
    if (typeof player !== 'undefined' && player) {
      player.moveWaypoints = [];
      this.savedPlayerPos = { x: player.x, y: player.y };
      // Move player to doorway/bathroom area so he leaves the desk
      if (typeof POS !== 'undefined' && POS.door) {
        player.x = POS.door.x;
        player.y = POS.door.y;
      }
    }
    gameState.isSittingAtDesk = false;
    if (typeof sfx !== 'undefined') sfx.alert();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🚽 DRANK TOO MUCH! Bathroom break (10s lost)!</span>', 'toxic');
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'Stream',
        text: 'Streamer drank 5 energy drinks and sprinted to the bathroom! 🚽💀',
        color: '#f59e0b'
      });
    }
  }

  deliverItemsToPlayer(items, popupX, popupY, customToast) {
    if (!items || items.length === 0) return false;
    const counts = {};
    let wirelessControllerDelivered = false;
    let wiredControllerDelivered = false;
    items.forEach(id => {
      this.inventory[id] = (this.inventory[id] || 0) + 1;
      counts[id] = (counts[id] || 0) + 1;
      const item = this.getItem(id);
      if (item && item.accessory === 'wirelessController') {
        wirelessControllerDelivered = true;
      } else if (item && item.accessory === 'monitorRgbBacklight') {
        this.ownedMonitorRgbs.push({
          uid: this._nextFanUid++,
          itemId: id,
          equipped: false
        });
      } else if (item && (item.accessory === 'rgbFan' || item.accessory === 'nonRgbFan')) {
        this.ownedFans.push({
          uid: this._nextFanUid++,
          itemId: id,
          type: item.accessory === 'rgbFan' ? 'rgb' : 'non_rgb',
          equipped: false,
          bay: null
        });
      } else if (item && item.accessory === 'wiredController') {
        wiredControllerDelivered = true;
        this.spareControllerAvailable = true;
        peripherals.cords.spareGamepad.port = null;
      }
    });
    const px = (typeof popupX === 'number') ? popupX : (typeof player !== 'undefined' && player ? player.x : 600);
    const py = (typeof popupY === 'number') ? popupY : (typeof player !== 'undefined' && player ? player.y : 350);
    this.spawnPickupPopup(px, py, counts);
    this.renderSnackBar();
    this.renderStoreItems();
    if (this.inventoryOpen) this.renderInventory();
    if (typeof sfx !== 'undefined') sfx.bonus();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast(
        customToast || (wirelessControllerDelivered
          ? '<span style="color:#34d399;font-weight:bold;">🎮 Wireless Controller delivered! Open Inventory (🎒) → Gaming Accessories to equip it.</span>'
          : wiredControllerDelivered
            ? '<span style="color:#34d399;font-weight:bold;">🎮 Wired Controller delivered! Click the spare beside the PC case after your current controller snaps.</span>'
          : '<span style="color:#34d399;font-weight:bold;">📦 Delivery unpacked! Click items below to eat/drink!</span>'),
        'bonus'
      );
    }
    return true;
  }

  takeDroppedBoxForSister(targetBox) {
    let idx = targetBox ? this.droppedBoxes.indexOf(targetBox) : -1;
    if (idx === -1) {
      for (let i = this.droppedBoxes.length - 1; i >= 0; i--) {
        if (this.droppedBoxes[i].dropAnim >= 1) {
          idx = i;
          break;
        }
      }
    }
    if (idx === -1) return null;
    const box = this.droppedBoxes[idx];
    this.droppedBoxes.splice(idx, 1);
    return [...box.items];
  }

  dropCheckedBoxBackForPlayer(items, x, y) {
    if (!items || items.length === 0) return;
    this.droppedBoxes.push({
      x: x,
      y: y,
      startY: y,
      dropAnim: 1,
      checkedBySister: true,
      items: [...items]
    });
  }

  collectBox(index) {
    const box = this.droppedBoxes[index];
    if (!box) return false;
    const sis = window.sister;
    if (!box.checkedBySister && sis && typeof sis.interceptManualBoxCollect === 'function') {
      if (sis.interceptManualBoxCollect(box, index)) {
        return true;
      }
    }
    this.deliverItemsToPlayer(box.items, box.x, box.y);
    this.droppedBoxes.splice(index, 1);
    return true;
  }

  spawnPickupPopup(x, y, counts) {
    const stage = document.getElementById('ui-stage');
    if (!stage) return;
    const pop = document.createElement('div');
    pop.className = 'pickup-popup';
    pop.style.left = `${x}px`;
    pop.style.top = `${y - 18}px`;
    let html = '';
    for (const id of Object.keys(counts)) {
      const item = this.getItem(id);
      if (!item) continue;
      const qty = counts[id] > 1 ? `<span class="pickup-qty">x${counts[id]}</span>` : '';
      html += `<span class="pickup-entry"><span class="pickup-plus">+</span>${item.svg}${qty}</span>`;
    }
    pop.innerHTML = html;
    stage.appendChild(pop);
    setTimeout(() => {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    }, 1550);
  }

  tryClickBox(mouseX, mouseY) {
    for (let i = this.droppedBoxes.length - 1; i >= 0; i--) {
      const b = this.droppedBoxes[i];
      const hitR = 26 * (typeof LAYOUT !== 'undefined' ? LAYOUT.s : 1);
      if (Math.hypot(mouseX - b.x, mouseY - b.y) <= hitR) {
        return this.collectBox(i);
      }
    }
    return false;
  }

  tryCollectNearPlayer() {
    if (typeof player === 'undefined' || !player) return false;
    for (let i = this.droppedBoxes.length - 1; i >= 0; i--) {
      const b = this.droppedBoxes[i];
      if (Math.hypot(player.x - b.x, player.y - b.y) <= 65 * (typeof LAYOUT !== 'undefined' ? LAYOUT.s : 1)) {
        return this.collectBox(i);
      }
    }
    return false;
  }

  onDroneKickedByCat() {
    this.pendingOrder = [];
    this.drone.state = 'KICKED';
    if (window.sister && typeof window.sister.onDroneNotAtWindow === 'function') {
      window.sister.onDroneNotAtWindow();
    }
    this.drone.vx = -190;
    this.drone.vy = -75;
    this.drone.spin = 0;
    this.drone.kickingWait = 0;
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">😎🐱 CHAD CAT KICKED THE DRONE! Delivery thrown out!</span>', 'toxic');
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'Chat',
        text: '😎🐱 CHAD CAT PUT ON SHADES AND ROUNDHOUSE KICKED THE DRONE!! Delivery gone!',
        color: '#ef4444'
      });
    }
  }

  refreshLayout(prevRoom) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const win = (typeof POS !== 'undefined' && POS.window) ? POS.window : null;
    if (win) {
      const dropX = (typeof window !== 'undefined' && window.TOXIC_SPEEDRUNNER_3D)
        ? (win.x + win.w * 0.58)
        : (win.x + win.w * 0.72);
      const dropY = (typeof window !== 'undefined' && window.TOXIC_SPEEDRUNNER_3D)
        ? (win.y + win.h + 15)
        : ((typeof ROOM !== 'undefined' ? ROOM.y + ROOM.wallHeight : win.y + win.h) + 22 * s);
      for (const b of this.droppedBoxes) {
        b.x = dropX;
        b.y = dropY;
        b.startY = win.y + win.h * 0.5;
      }
      if (this.drone.state === 'AT_WINDOW') {
        this.drone.x = win.x + win.w * 0.72;
        this.drone.y = win.y + win.h * 0.42;
      }
    }
    if (this.savedPlayerPos && prevRoom && prevRoom.w > 0 && prevRoom.h > 0 && typeof ROOM !== 'undefined') {
      const rx = (this.savedPlayerPos.x - prevRoom.x) / prevRoom.w;
      const ry = (this.savedPlayerPos.y - prevRoom.y) / prevRoom.h;
      this.savedPlayerPos.x = ROOM.x + rx * ROOM.w;
      this.savedPlayerPos.y = ROOM.y + ry * ROOM.h;
    }
  }

  update(dt) {
    if (gameState.isPaused || gameState.isGameOver) return;

    if (this.resellListing) {
      const prevSec = Math.ceil(this.resellListing.timer);
      this.resellListing.timer = Math.max(0, this.resellListing.timer - dt);
      const nextSec = Math.ceil(this.resellListing.timer);
      if (this.resellListing.timer === 0) {
        const { itemId, payout } = this.resellListing;
        const item = this.getItem(itemId);
        this.resellListing = null;
        if ((this.inventory[itemId] || 0) > 0) {
          this.inventory[itemId] -= 1;
          this.money += payout;
          this.removeAccessoryBuff(item);
          if (typeof sfx !== 'undefined') sfx.bonus();
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast(`<span style="color:#34d399;font-weight:bold;">💰 Resold ${item ? item.name : itemId} for $${payout.toFixed(2)} (40%)!</span>`, 'bonus');
          }
          this.renderSnackBar();
          this.renderStoreItems();
        }
      } else if (nextSec !== prevSec && this.inventoryOpen && this.inventoryCategory === 'accessories') {
        this.renderInventory();
      }
    }

    if (this.wirelessControllerEquipped) {
      if (this.wirelessCharging) {
        this.wirelessChargeTimer = Math.max(0, this.wirelessChargeTimer - dt);
        if (this.wirelessChargeTimer === 0) {
          this.wirelessCharging = false;
          this.wirelessBatteryRemaining = WIRELESS_BATTERY_SEC;
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🔋 Wireless controller fully charged. Pick it up from the charging station!</span>', 'bonus');
          }
        }
      } else if (!this.wirelessDocked && peripherals.holdingGamepad && this.wirelessBatteryRemaining > 0) {
        const previousBattery = this.wirelessBatteryRemaining;
        this.wirelessBatteryRemaining = Math.max(0, this.wirelessBatteryRemaining - dt);
        if (this.wirelessBatteryRemaining > 0 && this.wirelessBatteryRemaining <= 15 &&
            !this.wirelessBatteryWarning15Played) {
          this.wirelessBatteryWarning15Played = true;
          this.playWirelessLowBatteryWarning();
        }
        if (this.wirelessBatteryRemaining === 0) {
          this.stopWirelessLowBatteryBeep();
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">🔋 Wireless controller battery empty! Walk to the charging station, dock it, and wait 1 minute.</span>', 'toxic');
          }
          if (typeof sfx !== 'undefined') sfx.disconnect();
        }
      }
    }

    // 1. Sanity Shield countdown
    if (this.sanityShieldTimer > 0) {
      this.sanityShieldTimer = Math.max(0, this.sanityShieldTimer - dt);
    }

    // 2. Pee Break countdown
    if (this.peeTimer > 0) {
      this.peeTimer = Math.max(0, this.peeTimer - dt);
      gameState.isSittingAtDesk = false;
      if (this.peeTimer <= 0) {
        if (typeof player !== 'undefined' && player && this.savedPlayerPos) {
          player.x = this.savedPlayerPos.x;
          player.y = this.savedPlayerPos.y;
          this.savedPlayerPos = null;
        }
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🚽 Back from bathroom! Locked in!</span>', 'bonus');
        }
      }
    }

    // 3. Hunger timer (5 minutes = 300s)
    this.hungerTimer += dt;
    if (this.hungerTimer >= HUNGER_THRESHOLD_SEC) {
      if (!this.isHungry) {
        this.isHungry = true;
        this.growlTimer = 0;
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.applySpeedModifier('hunger', -30, 0);
        }
      }
      this.growlTimer -= dt;
      if (this.growlTimer <= 0) {
        this.growlTimer = 15.0;
        if (typeof sfx !== 'undefined') sfx.bellyGrowl();
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">🤢 BELLY GROWLING! Order & eat food! (-30% SPEED)</span>', 'toxic');
        }
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'Chat',
            text: 'Bro stomach growling on mic 💀 eat some tacos (-30% speed)',
            color: '#f59e0b'
          });
        }
      }
    }

    // 3b. Hydration drain (faster when room > 32°C)
    const hydDrain = (typeof temperatureState !== 'undefined' && temperatureState.current > 32) ? 0.58 : 0.42;
    this.hydration = Math.max(0, this.hydration - hydDrain * dt);
    if (this.hydration <= 0) {
      if (!this.isDehydrated) {
        this.isDehydrated = true;
        this.dehydrateToastTimer = 0;
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.applySpeedModifier('hydration', -20, 0);
        }
      }
      this.dehydrateToastTimer -= dt;
      if (this.dehydrateToastTimer <= 0) {
        this.dehydrateToastTimer = 18.0;
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">💧 DEHYDRATED! Drink water or an energy drink! (-20% SPEED)</span>', 'toxic');
        }
      }
    }
    this.updateVitalGauges();

    // 4. Order batching (5s window before launching a drone) & Drone Delivery state machine
    if (this.orderBatchTimer > 0) {
      this.orderBatchTimer = Math.max(0, this.orderBatchTimer - dt);
      if (this.orderBatchTimer === 0 && this.batchOrder.length > 0) {
        if (this.drone.state === 'IDLE') {
          this.pendingOrder = [...this.batchOrder];
          this.batchOrder = [];
          this.drone.state = 'INBOUND';
          this.drone.timer = DRONE_DELIVERY_SEC;
          this.drone.x = -60;
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast(`<span style="color:#38bdf8;">🛸 Drone launched! Delivery ETA ${DRONE_DELIVERY_SEC}s.</span>`, 'neutral');
          }
        } else {
          this.queuedDronePackages.push([...this.batchOrder]);
          this.batchOrder = [];
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast(`<span style="color:#38bdf8;">🛸 New drone scheduled (#${this.queuedDronePackages.length} in queue) for next delivery!</span>`, 'neutral');
          }
        }
      }
    }

    this.drone.bobPhase += dt * 4.2;
    const win = (typeof POS !== 'undefined' && POS.window) ? POS.window : { x: 250, y: 20, w: 150, h: 90 };
    const targetX = win.x + win.w * 0.72;
    const targetY = win.y + win.h * 0.42;

    if (this.drone.state === 'INBOUND') {
      this.drone.timer = Math.max(0, this.drone.timer - dt);
      if (this.drone.timer <= 2.5) {
        const p = Math.min(1, (2.5 - this.drone.timer) / 2.5);
        const startX = win.x - 32;
        this.drone.x = startX + (targetX - startX) * p;
        this.drone.y = targetY - 18 * (1 - p);

        // Pre-trigger Chad Cat slowly putting on sunglasses while the drone flies in!
        const isWinOpen = (typeof windowState !== 'undefined' && windowState.openProgress > 0.35);
        if (isWinOpen && this.drone.timer <= 2.1 && typeof window.cat !== 'undefined' && window.cat &&
            window.cat.state === 'SLEEPING' && window.cat.spotIndex === 2 &&
            (this.forceChadKick || window.cat.isChad || window.cat.windowScareCount >= 5) &&
            !this.drone.chadRolled) {
          this.drone.chadRolled = true;
          if (this.forceChadKick || Math.random() < 0.40) {
            window.cat.startChadPrep();
          }
        }
      }
      if (this.drone.timer <= 0) {
        this.drone.chadRolled = false;
        this.drone.state = 'AT_WINDOW';
        this.drone.waitTimer = DRONE_WAIT_WINDOW_SEC;
        this.drone.dropDelay = 0;
        this.drone.dropDelayActive = false;
        this.drone.x = targetX;
        this.drone.y = targetY;
        const isWinOpen = (typeof windowState !== 'undefined' && windowState.openProgress > 0.35);
        const catRes = (typeof window.cat !== 'undefined' && window.cat && typeof window.cat.onDroneApproach === 'function')
          ? window.cat.onDroneApproach(isWinOpen, targetX, targetY, this.forceChadKick)
          : null;
        this.forceChadKick = false;
        this.drone.kickingWait = (catRes === 'KICKED') ? 1.2 : 0;

        if (typeof sfx !== 'undefined') {
          sfx.droneArrive();
          sfx.speakRoboticFemale('Delivery arrived, please receive');
        }
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'Drone',
            text: '🛸 "Delivery arrived, please receive." (Open right window!)',
            color: '#38bdf8'
          });
        }
      }
    } else if (this.drone.state === 'AT_WINDOW') {
      if (this.drone.kickingWait > 0) {
        this.drone.kickingWait -= dt;
        return;
      }
      const sis = window.sister;
      const isWinDesiredOpen = (typeof windowState !== 'undefined' && windowState.isRightHalfOpen);
      const isWinFullyOpen = isWinDesiredOpen && (windowState.openProgress >= 0.99);

      if (isWinFullyOpen) {
        const dropX = (typeof window !== 'undefined' && window.TOXIC_SPEEDRUNNER_3D)
          ? (win.x + win.w * 0.58)
          : (win.x + win.w * 0.72);
        const dropY = (typeof window !== 'undefined' && window.TOXIC_SPEEDRUNNER_3D)
          ? (win.y + win.h + 15)
          : ((typeof ROOM !== 'undefined' ? ROOM.y + ROOM.wallHeight : win.y + win.h) + 22 * (typeof LAYOUT !== 'undefined' ? LAYOUT.s : 1));
        const droppedBox = {
          x: dropX,
          y: dropY,
          startY: win.y + win.h * 0.5,
          dropAnim: 0,
          checkedBySister: false,
          items: [...this.pendingOrder]
        };
        this.droppedBoxes.push(droppedBox);
        this.pendingOrder = [];
        this.drone.state = 'LEAVING';
        this.drone.dropDelay = 0;
        this.drone.dropDelayActive = false;
        if (typeof sfx !== 'undefined') sfx.thud();
        if (sis && typeof sis.onExternalDeliveryDropped === 'function') {
          sis.onExternalDeliveryDropped(droppedBox);
        }
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#34d399;font-weight:bold;">📦 Drone dropped delivery inside! Click box to collect!</span>', 'bonus');
        }
      } else if (isWinDesiredOpen) {
        // Wait for the window to finish opening, but never wait on sister prompts or answers.
      } else {
        this.drone.dropDelay = 0;
        this.drone.dropDelayActive = false;
        this.drone.waitTimer -= dt;
        if (this.drone.waitTimer <= 0) {
          this.pendingOrder = [];
          this.drone.state = 'LEAVING';
          if (sis && typeof sis.onDroneNotAtWindow === 'function') sis.onDroneNotAtWindow();
          if (typeof sfx !== 'undefined') sfx.disconnect();
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🛸 Window closed! Drone left — NO REFUNDS!</span>', 'toxic');
          }
          if (typeof chatManager !== 'undefined' && chatManager) {
            chatManager.messages.push({
              user: 'Drone',
              text: '🛸 Window closed. Returning to base. No refunds issued.',
              color: '#ef4444'
            });
          }
        }
      }
    } else if (this.drone.state === 'LEAVING') {
      if (window.sister && typeof window.sister.onDroneNotAtWindow === 'function') {
        window.sister.onDroneNotAtWindow();
      }
      this.drone.x -= 130 * dt;
      this.drone.y -= 22 * dt;
      if (this.drone.x < win.x - 45) {
        this._finishDroneExit();
      }
    } else if (this.drone.state === 'KICKED') {
      this.drone.x += this.drone.vx * dt;
      this.drone.y += this.drone.vy * dt;
      this.drone.vy += 190 * dt;
      this.drone.spin += 11 * dt;
      if (this.drone.x < win.x - 60 || this.drone.y > win.y + win.h + 40) {
        this._finishDroneExit();
      }
    }

    // Animate dropped boxes falling inside
    for (const b of this.droppedBoxes) {
      if (b.dropAnim < 1) {
        b.dropAnim = Math.min(1, b.dropAnim + dt * 3.5);
      }
    }

    if (this.isOpen) {
      this.updateStoreUI();
    }
  }

  _finishDroneExit() {
    this.drone.state = 'IDLE';
    this.drone.spin = 0;
    this.drone.dropDelay = 0;
    this.drone.dropDelayActive = false;
    if (this.queuedDronePackages.length > 0) {
      this.pendingOrder = this.queuedDronePackages.shift();
      this.drone.state = 'INBOUND';
      this.drone.timer = DRONE_DELIVERY_SEC;
      this.drone.x = -60;
    }
  }

  drawBoxes(ctx, now) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;

    // Draw dropped delivery boxes inside the room
    for (const box of this.droppedBoxes) {
      const curY = box.startY + (box.y - box.startY) * box.dropAnim;
      const bw = 24 * s, bh = 18 * s;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(box.x, box.y + bh * 0.5, bw * 0.55, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d97706';
      ctx.fillRect(box.x - bw / 2, curY - bh / 2, bw, bh);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(box.x - bw / 2, curY - bh / 2, bw, bh);

      // Packing tape stripe
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(box.x - 3 * s, curY - bh / 2, 6 * s, bh);

      // Floating prompt
      const pulse = 0.65 + 0.35 * Math.sin(now * 0.007);
      ctx.globalAlpha = pulse;
      ctx.font = `bold ${Math.max(9, Math.round(9 * s))}px 'VT323', monospace`;
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText('📦 CLICK', box.x, curY - bh / 2 - 5 * s);
      ctx.restore();
    }
  }

  drawDroneOutside(ctx, now) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;

    // Draw Delivery Drone outside the window (clipped to exterior view, behind glass)
    if (this.drone.state !== 'IDLE' && (this.drone.state !== 'INBOUND' || this.drone.timer <= 2.5)) {
      const dx = this.drone.x;
      const dy = this.drone.y + Math.sin(this.drone.bobPhase) * 3.5 * s;
      ctx.save();
      if (this.drone.state === 'KICKED' && this.drone.spin) {
        ctx.translate(dx, dy);
        ctx.rotate(this.drone.spin);
        ctx.translate(-dx, -dy);
      }
      // Rotor arms
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(dx - 16 * s, dy - 4 * s);
      ctx.lineTo(dx + 16 * s, dy - 4 * s);
      ctx.stroke();

      // Spinning propellers
      const propW = (8 + 4 * Math.sin(now * 0.05)) * s;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(dx - 16 * s - propW, dy - 6 * s);
      ctx.lineTo(dx - 16 * s + propW, dy - 6 * s);
      ctx.moveTo(dx + 16 * s - propW, dy - 6 * s);
      ctx.lineTo(dx + 16 * s + propW, dy - 6 * s);
      ctx.stroke();

      // Drone body
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(dx - 11 * s, dy - 5 * s, 22 * s, 10 * s);
      ctx.strokeRect(dx - 11 * s, dy - 5 * s, 22 * s, 10 * s);

      // Status LED
      ctx.fillStyle = this.drone.state === 'AT_WINDOW' ? (Math.sin(now * 0.015) > 0 ? '#f59e0b' : '#ef4444') : '#34d399';
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();

      // Carried package while inbound or waiting
      if (this.drone.state === 'INBOUND' || this.drone.state === 'AT_WINDOW') {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(dx - 8 * s, dy + 6 * s, 16 * s, 11 * s);
        ctx.strokeStyle = '#78350f';
        ctx.strokeRect(dx - 8 * s, dy + 6 * s, 16 * s, 11 * s);
      }

      if (this.drone.state === 'AT_WINDOW') {
        ctx.font = `bold ${Math.max(9, Math.round(9.5 * s))}px 'VT323', monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.drone.dropDelayActive ? '#34d399' : '#fbbf24';
        const droneLabel = this.drone.dropDelayActive
          ? 'DROPPING BOX...'
          : `OPEN WINDOW! (${Math.ceil(this.drone.waitTimer)}s)`;
        ctx.fillText(droneLabel, dx, dy - 13 * s);
      }
      ctx.restore();
    }
  }
}

const storeManager = new StoreManager();
window.storeManager = storeManager;
