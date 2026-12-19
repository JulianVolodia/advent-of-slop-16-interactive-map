// Interactive map: a cartoon point-and-click game set on one neighborhood street and its park.
// Everything is drawn in SVG and kept in the browser: no server, no external data.

type SceneId = 'street' | 'park';

interface Hotspot {
  id: string;
  label: string;
  // Rectangle in the 800 x 450 SVG scene.
  x: number;
  y: number;
  w: number;
  h: number;
  // Shown when the hotspot is clicked in this scene.
  act: () => string;
}

interface Scene {
  name: string;
  art: string;
  hotspots: Hotspot[];
}

const state = {
  scene: 'street' as SceneId,
  items: new Set<string>(),
  seen: new Set<string>(),
  won: false,
};

function goTo(scene: SceneId): string {
  state.scene = scene;
  return scene === 'park'
    ? 'You stroll through the gate into the park.'
    : 'You walk back out onto Linden Street.';
}

const STREET_ART = `
  <rect width="800" height="250" fill="#9fd8f5"/>
  <circle cx="710" cy="70" r="42" fill="#ffd54a"/>
  <ellipse cx="200" cy="60" rx="60" ry="20" fill="#ffffff"/>
  <ellipse cx="240" cy="50" rx="45" ry="18" fill="#ffffff"/>
  <!-- houses -->
  <rect x="20" y="110" width="170" height="130" fill="#f2a365"/>
  <polygon points="10,115 105,50 200,115" fill="#c8553d"/>
  <rect x="85" y="170" width="40" height="70" fill="#6b4f3a"/>
  <rect x="40" y="150" width="30" height="30" fill="#fff6c9" stroke="#333" stroke-width="3"/>
  <!-- bakery -->
  <rect x="230" y="120" width="190" height="120" fill="#fbe3b0"/>
  <polygon points="220,130 325,120 430,130 430,140 220,140" fill="#e05d6f"/>
  <path d="M220 140 h210 v-12 l-17 14 -17 -14 -17 14 -17 -14 -17 14 -17 -14 -17 14 -17 -14 -17 14 -17 -14 -17 14 -17 -14 z" fill="#e05d6f"/>
  <rect x="260" y="180" width="60" height="60" fill="#7a4e2d"/>
  <rect x="340" y="170" width="60" height="45" fill="#c9eefc" stroke="#333" stroke-width="3"/>
  <text x="325" y="160" font-family="Georgia, serif" font-size="22" font-weight="bold" text-anchor="middle" fill="#7a2a1e">BAKERY</text>
  <!-- house on the right -->
  <rect x="450" y="100" width="150" height="140" fill="#8fd3a0"/>
  <polygon points="440,105 525,40 610,105" fill="#4c7d5b"/>
  <rect x="500" y="170" width="40" height="70" fill="#6b4f3a"/>
  <rect x="555" y="130" width="30" height="30" fill="#fff6c9" stroke="#333" stroke-width="3"/>
  <!-- shed -->
  <rect x="630" y="170" width="120" height="80" fill="#b4a18a" stroke="#333" stroke-width="3"/>
  <polygon points="620,175 690,130 760,175" fill="#7d6e5c"/>
  <rect x="665" y="200" width="40" height="50" fill="#8b5a2b" stroke="#333" stroke-width="3"/>
  <!-- mailbox and flowerpot by the bakery door -->
  <rect x="252" y="200" width="16" height="42" fill="#6b4f3a"/>
  <rect x="240" y="178" width="40" height="26" rx="13" fill="#2f6fb0" stroke="#333" stroke-width="3"/>
  <polygon points="296,262 332,262 326,232 302,232" fill="#b5653a" stroke="#333" stroke-width="2"/>
  <ellipse cx="314" cy="232" rx="20" ry="5" fill="#5a9e4b"/>
  <!-- sidewalk and road -->
  <rect y="250" width="800" height="30" fill="#d9d2c5"/>
  <rect y="280" width="800" height="170" fill="#4a4e5a"/>
  <rect y="350" width="800" height="6" fill="#ffffff" opacity="0.8"/>
  <rect y="390" width="800" height="6" fill="#ffffff" opacity="0.8"/>
  <!-- exit arrow -->
  <polygon points="58,300 34,300 34,290 16,312 34,334 34,324 58,324" fill="#f2b134" stroke="#101422" stroke-width="3"/>
  <text x="62" y="318" font-family="Comic Sans MS, sans-serif" font-size="16" font-weight="bold" fill="#fff8e7">Park</text>
`;

const PARK_ART = `
  <rect width="800" height="280" fill="#bfe9ff"/>
  <circle cx="90" cy="70" r="36" fill="#ffd54a"/>
  <!-- grass -->
  <rect y="230" width="800" height="220" fill="#7bc96f"/>
  <path d="M0 330 Q200 290 400 330 T800 330 L800 360 L0 360 z" fill="#64b35c"/>
  <!-- path -->
  <path d="M330 450 Q360 340 410 300 L470 300 Q430 340 460 450 z" fill="#e9d7b0"/>
  <!-- fountain -->
  <ellipse cx="180" cy="370" rx="80" ry="22" fill="#9ad4e8" stroke="#4c7d8c" stroke-width="5"/>
  <rect x="165" y="320" width="30" height="50" fill="#b9b2a3"/>
  <ellipse cx="180" cy="318" rx="34" ry="10" fill="#b9b2a3"/>
  <path d="M180 300 q-18 -20 0 -40 q18 20 0 40" fill="#9ad4e8"/>
  <!-- big tree with the cat -->
  <rect x="570" y="230" width="26" height="150" fill="#7a4e2d"/>
  <circle cx="583" cy="190" r="80" fill="#3f9b5a"/>
  <circle cx="530" cy="220" r="50" fill="#4fae66"/>
  <circle cx="640" cy="215" r="48" fill="#4fae66"/>
  <!-- the cat, stuck up high -->
  <circle cx="583" cy="150" r="18" fill="#f5a14a"/>
  <polygon points="568,140 570,124 580,138" fill="#f5a14a"/>
  <polygon points="598,138 600,124 592,138" fill="#f5a14a"/>
  <circle cx="577" cy="148" r="2.5" fill="#222"/>
  <circle cx="589" cy="148" r="2.5" fill="#222"/>
  <!-- bench -->
  <rect x="420" y="340" width="110" height="10" fill="#a0653b"/>
  <rect x="425" y="350" width="8" height="26" fill="#6b4226"/>
  <rect x="517" y="350" width="8" height="26" fill="#6b4226"/>
  <!-- gate back to the street -->
  <rect x="0" y="210" width="16" height="130" fill="#3d3d3d"/>
  <rect x="0" y="195" width="16" height="16" fill="#3d3d3d"/>
  <!-- exit arrow -->
  <polygon points="58,300 34,300 34,290 16,312 34,334 34,324 58,324" fill="#f2b134" stroke="#101422" stroke-width="3"/>
  <text x="62" y="318" font-family="Comic Sans MS, sans-serif" font-size="16" font-weight="bold" fill="#fff8e7">Street</text>
`;

function scenes(): Record<SceneId, Scene> {
  return {
    street: {
      name: 'Linden Street',
      art: STREET_ART,
      // Larger areas first, small items last, so they sit on top when clicked.
      hotspots: [
        {
          id: 'bakery',
          label: 'Bakery',
          x: 240, y: 140, w: 170, h: 110,
          act: () => 'The window smells of cinnamon. A sign reads: "Fresh bread, no cats allowed."',
        },
        {
          id: 'house',
          label: 'Green house',
          x: 450, y: 100, w: 150, h: 140,
          act: () => 'A neighbor waves from behind the curtains. Nobody answers when you knock.',
        },
        {
          id: 'shed',
          label: 'Garden shed',
          x: 630, y: 170, w: 120, h: 80,
          act: () => {
            if (!state.items.has('key')) return 'Locked. The keyhole is about the size of a brass key.';
            if (state.items.has('ladder')) return 'The shed is empty now, except for dust.';
            state.items.add('ladder');
            return 'The key turns. Inside, behind the rakes, a wooden ladder. Picked up: ladder.';
          },
        },
        {
          id: 'to-park',
          label: 'Gate to the park',
          x: 0, y: 200, w: 40, h: 250,
          act: () => goTo('park'),
        },
        {
          id: 'mailbox',
          label: 'Mailbox',
          x: 240, y: 178, w: 40, h: 64,
          act: () => {
            if (state.seen.has('letter')) return 'Only a pizza flyer in here now.';
            state.seen.add('letter');
            return 'A note inside, in careful handwriting: "The shed key is under the flowerpot by the bakery door. Please save my cat. Ada."';
          },
        },
        {
          id: 'flowerpot',
          label: 'Flowerpot',
          x: 296, y: 232, w: 36, h: 30,
          act: () => {
            if (!state.seen.has('letter')) return 'A flowerpot. Something is probably under it, but you have no reason to look yet.';
            if (state.items.has('key')) return 'Just dirt now.';
            state.items.add('key');
            return 'Under the pot, you find a brass key. Picked up: shed key.';
          },
        },
      ],
    },
    park: {
      name: 'Linden Park',
      art: PARK_ART,
      hotspots: [
        {
          id: 'tree',
          label: 'Tall tree',
          x: 490, y: 90, w: 190, h: 240,
          act: () => {
            if (!state.items.has('ladder')) return 'A tall tree. A cat sits at the very top, meowing at you. You would need something to climb with.';
            if (state.won) return 'The cat is already safe at home.';
            state.won = true;
            return 'You prop the ladder against the trunk and climb. The cat hops onto your shoulder and you carry it down. Ada runs over from the bench, hugging it. "Thank you!"';
          },
        },
        {
          id: 'fountain',
          label: 'Fountain',
          x: 100, y: 280, w: 160, h: 110,
          act: () => 'Coins glitter at the bottom. A wish is not on the menu today.',
        },
        {
          id: 'bench',
          label: 'Bench',
          x: 410, y: 330, w: 130, h: 50,
          act: () => 'A bench with a crossword half done. The last clue is "Feline, four letters": CATS.',
        },
        {
          id: 'to-street',
          label: 'Gate to the street',
          x: 0, y: 200, w: 40, h: 250,
          act: () => goTo('street'),
        },
      ],
    },
  };
}

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

function render(message: string): void {
  const scene = scenes()[state.scene];
  const hotspotsSvg = scene.hotspots
    .map((h) => `<rect class="hot" data-id="${h.id}" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" aria-label="${h.label}"><title>${h.label}</title></rect>`)
    .join('');
  const items = [...state.items].map((i) => `<li>${i.replace('key', 'shed key')}</li>`).join('') || '<li class="empty">nothing yet</li>';

  app!.innerHTML = `
    <header class="top">
      <h1>The Cat on Linden Street</h1>
      <p class="where">${scene.name}</p>
    </header>
    <div class="stage">
      <svg viewBox="0 0 800 450" role="img" aria-label="${scene.name}">
        ${scene.art}
        ${hotspotsSvg}
      </svg>
      ${state.won ? '<div class="end"><h2>The End</h2><p>Ada and the cat are reunited. Linden Street is safe again.</p><button id="again">Play again</button></div>' : ''}
    </div>
    <div class="panel">
      <p class="say" aria-live="polite">${message}</p>
      <div class="inv"><strong>Inventory</strong><ul>${items}</ul></div>
    </div>
  `;
}

app.addEventListener('click', (event) => {
  const target = event.target as Element;
  if (target.id === 'again') {
    state.scene = 'street';
    state.items.clear();
    state.seen.clear();
    state.won = false;
    render('You are back on Linden Street. A cat somewhere is in trouble.');
    return;
  }
  const hot = target.closest<SVGRectElement>('.hot');
  if (hot === null || state.won && hot.dataset.id !== 'tree') {
    if (hot !== null && state.won) render('The game is over. Press "Play again" to restart.');
    return;
  }
  const scene = scenes()[state.scene];
  const spot = scene.hotspots.find((h) => h.id === hot.dataset.id);
  if (spot === undefined) return;
  render(spot.act());
});

render('Ada has lost her cat. Click things to look at them. Edges of the picture lead to other places.');
