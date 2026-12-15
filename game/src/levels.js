// The six picture pairs. Each level builds one list of scene items (picture
// A); picture B is the same list with the level's differences applied.
// A difference knows where it sits (x, y, r in the 560x420 picture space),
// what to say when it is found, and how to mutate the cloned items.
// Difficulty climbs: 5 differences in the harbour, 10 on the rooftops,
// and the later changes are smaller and sneakier.

import { makeRng, range } from './rng.js';

/** Shorthand for a scene item. */
function item(id, kind, x, y, s, color, extra = {}) {
  return { id, kind, x, y, s, color, ...extra };
}

/** Change properties of the item with this id. */
function change(id, props) {
  return (items) => {
    const found = items.find((it) => it.id === id);
    if (found) Object.assign(found, props);
  };
}

/** Remove the item with this id from picture B. */
function remove(id) {
  return (items) => {
    const at = items.findIndex((it) => it.id === id);
    if (at >= 0) items.splice(at, 1);
  };
}

/** Add a brand-new item that only picture B has. */
function add(newItem) {
  return (items) => items.push(newItem);
}

function difference(id, x, y, r, label, mutate) {
  return { id, x, y, r, label, mutate };
}

export const LEVELS = [
  {
    name: 'Sunny Harbour',
    tagline: 'Boats, bunting and one very cheerful sun',
    seed: 1101,
    time: 150,
    hints: 3,
    card: '#bfe8ff',
    sky: ['#7ecbf2', '#dff4ff'],
    ground: { y: 302, kind: 'sea', color: '#2a9d8f', color2: '#1d7a6f' },
    decor: 'sparkle',
    build() {
      return [
        item('sun', 'sun', 80, 74, 1, '#ffd166', { color2: '#ffb703', variant: 'face' }),
        item('cloud1', 'cloud', 215, 58, 0.85, '#ffffff'),
        item('cloud2', 'cloud', 408, 46, 0.7, '#ffffff'),
        item('cloud3', 'cloud', 508, 118, 0.55, '#f4fbff'),
        item('bird1', 'bird', 300, 108, 1, '#33415c'),
        item('bird2', 'bird', 348, 84, 0.8, '#33415c', { flip: true }),
        item('kite', 'kite', 322, 168, 0.9, '#ff5d47', { color2: '#ffd166' }),
        item('house1', 'house', 72, 308, 0.95, '#ffe5d9', { color2: '#e76f51' }),
        item('house2', 'house', 172, 308, 0.95, '#d8f3dc', { color2: '#2a9d8f' }),
        item('bunting', 'bunting', 122, 216, 1, '#ff5d47', { color2: '#ffd166', w: 168 }),
        item('lighthouse', 'lighthouse', 492, 326, 1.02, '#e63946'),
        item('boat1', 'boat', 302, 342, 1, '#e63946', { color2: '#ffffff' }),
        item('boat2', 'boat', 148, 372, 0.78, '#4361ee', { color2: '#ffe5ec', flip: true }),
        item('boat3', 'boat', 432, 382, 0.66, '#f4842c', { color2: '#ffffff', variant: 'striped' }),
        item('buoy', 'buoy', 238, 396, 1, '#e63946', { color2: '#ffd166' }),
        item('buoy2', 'buoy', 72, 398, 0.8, '#ffb703', { color2: '#e63946' }),
      ];
    },
    differences: [
      difference('sun-face', 80, 74, 48, 'The sun lost its smile', change('sun', { variant: 'plain' })),
      difference('boat-colour', 302, 330, 52, 'The big boat turned purple', change('boat1', { color: '#7b2cbf' })),
      difference('buoy-gone', 238, 388, 32, 'A buoy floated away', remove('buoy')),
      difference('chimney', 192, 222, 36, 'A chimney appeared, smoke and all', change('house2', { variant: 'chimney' })),
      difference('extra-gull', 258, 142, 34, 'An extra gull joined the flock', add(item('bird3', 'bird', 258, 142, 0.9, '#33415c'))),
    ],
  },
  {
    name: 'Night Market',
    tagline: 'Lanterns, fruit stalls and a market cat',
    seed: 2202,
    time: 150,
    hints: 3,
    card: '#d9d4ff',
    sky: ['#232946', '#4a3f78'],
    ground: { y: 344, kind: 'street', color: '#3b2f4f', color2: '#2c233d' },
    decor: 'stars',
    build() {
      return [
        item('moon', 'moon', 484, 68, 1, '#f4f1de'),
        item('star1', 'star', 70, 60, 0.9, '#ffe9a8'),
        item('star2', 'star', 170, 120, 0.7, '#ffffff'),
        item('star3', 'star', 392, 52, 0.8, '#ffe9a8'),
        item('bunting', 'bunting', 280, 132, 1, '#ff8fab', { color2: '#ffd166', w: 330 }),
        item('lantern1', 'lantern', 92, 168, 1, '#ff5d47', { color2: '#ffd166' }),
        item('lantern2', 'lantern', 196, 146, 0.9, '#ffb703', { color2: '#ff5d47' }),
        item('lantern3', 'lantern', 302, 168, 1, '#4cc9f0', { color2: '#ffd166' }),
        item('lantern4', 'lantern', 408, 146, 0.9, '#ff8fab', { color2: '#ffd166' }),
        item('lantern5', 'lantern', 502, 176, 0.95, '#95d5b2', { color2: '#ffd166' }),
        item('stall1', 'stall', 132, 362, 1, '#e63946', { color2: '#ffb703' }),
        item('stall2', 'stall', 420, 362, 1, '#4361ee', { color2: '#ff8fab' }),
        item('signpost', 'signpost', 308, 362, 0.95, '#ffb703', { color2: '#4cc9f0' }),
        item('cat', 'cat', 252, 404, 1, '#f4a261'),
        item('jar', 'jar', 212, 402, 1, '#c97b4a', { color2: '#8a5a2b' }),
        item('jar2', 'jar', 356, 404, 0.8, '#7fb069', { color2: '#588157' }),
      ];
    },
    differences: [
      difference('moon-full', 484, 68, 40, 'The crescent moon filled out', change('moon', { variant: 'full' })),
      difference('lantern-colour', 302, 168, 34, 'The blue lantern turned green', change('lantern3', { color: '#95d5b2' })),
      difference('awning-colour', 132, 272, 58, 'The left stall got a purple awning', change('stall1', { color: '#7b2cbf' })),
      difference('cat-collar', 256, 368, 34, 'The cat is wearing a collar now', change('cat', { variant: 'collar' })),
      difference('jar-gone', 212, 384, 30, 'A clay jar vanished', remove('jar')),
      difference('big-star', 140, 210, 32, 'A bright star popped in', add(item('star4', 'star', 140, 210, 1.5, '#ffe9a8'))),
    ],
  },
  {
    name: 'Alpine Cabin',
    tagline: 'Snow, smoke and a well-dressed snowman',
    seed: 3303,
    time: 165,
    hints: 3,
    card: '#e3f2ff',
    sky: ['#a8d8f0', '#eaf7ff'],
    ground: { y: 304, kind: 'snow', color: '#ffffff', color2: '#dbeeff' },
    decor: 'snowfall',
    build() {
      return [
        item('sun', 'sun', 66, 62, 0.72, '#ffd166', { color2: '#ffb703' }),
        item('cloud1', 'cloud', 238, 54, 0.8, '#ffffff'),
        item('cloud2', 'cloud', 452, 70, 0.65, '#ffffff'),
        item('mountain1', 'mountain', 118, 308, 1.25, '#7d8fb3'),
        item('mountain2', 'mountain', 446, 308, 1.45, '#66779e'),
        item('mountain3', 'mountain', 282, 308, 0.95, '#93a5c4', { variant: 'bare' }),
        item('pine1', 'pine', 64, 364, 1.05, '#2e7d4f', { variant: 'snowy' }),
        item('pine2', 'pine', 196, 356, 0.8, '#35965f'),
        item('pine3', 'pine', 502, 366, 1.1, '#2e7d4f'),
        item('pine4', 'pine', 436, 380, 0.7, '#35965f', { variant: 'snowy' }),
        item('cabin', 'cabin', 292, 362, 1.05, '#a9713f', { color2: '#7a4a2b' }),
        item('snowman', 'snowman', 128, 406, 0.92, '#e63946'),
        item('mushroom', 'mushroom', 472, 408, 1, '#e63946'),
        item('bird1', 'bird', 356, 104, 0.85, '#33415c'),
      ];
    },
    differences: [
      difference('cabin-smoke', 348, 238, 42, 'Smoke is curling from the chimney', change('cabin', { variant: 'smoke' })),
      difference('scarf-colour', 128, 352, 40, 'The snowman swapped scarves', change('snowman', { color: '#4361ee' })),
      difference('baubles', 502, 300, 46, 'Someone decorated the tall pine', change('pine3', { variant: 'baubles' })),
      difference('snowcap-gone', 118, 168, 48, 'The left peak lost its snowcap', change('mountain1', { variant: 'bare' })),
      difference('mushroom-colour', 472, 386, 30, 'The toadstool turned purple', change('mushroom', { color: '#7b2cbf' })),
      difference('extra-pine', 388, 404, 36, 'A baby pine sprouted', add(item('pine5', 'pine', 388, 406, 0.52, '#35965f'))),
      difference('cloud-moved', 238, 54, 52, 'A cloud drifted and grew', change('cloud1', { x: 262, s: 1.0 })),
    ],
  },
  {
    name: 'Coral Reef',
    tagline: 'A turtle, a fish school and rising bubbles',
    seed: 4404,
    time: 165,
    hints: 2,
    card: '#c8f4ea',
    sky: ['#118ab2', '#073b4c'],
    ground: { y: 374, kind: 'reef', color: '#f2d492', color2: '#e3bc72' },
    decor: 'bubbles',
    build() {
      return [
        item('turtle', 'turtle', 292, 142, 1.1, '#588157', { color2: '#3d5a40' }),
        item('fish1', 'fish', 118, 104, 1, '#f4842c', { color2: '#e76f51', variant: 'stripes' }),
        item('fish2', 'fish', 196, 188, 0.85, '#4cc9f0', { color2: '#4361ee' }),
        item('fish3', 'fish', 438, 96, 0.95, '#ff8fab', { color2: '#ff5d8f', flip: true }),
        item('fish4', 'fish', 472, 196, 0.9, '#ffd166', { color2: '#f4842c', variant: 'stripes', flip: true }),
        item('fish5', 'fish', 88, 238, 0.8, '#b388ff', { color2: '#7b2cbf' }),
        item('fish6', 'fish', 392, 262, 0.75, '#95d5b2', { color2: '#40916c', flip: true }),
        item('bubble1', 'bubble', 238, 84, 1, '#ffffff'),
        item('bubble2', 'bubble', 254, 52, 0.7, '#ffffff'),
        item('bubble3', 'bubble', 352, 196, 0.8, '#ffffff'),
        item('coral1', 'coral', 76, 404, 1.1, '#ff8fab'),
        item('coral2', 'coral', 486, 406, 1.25, '#f4842c'),
        item('seaweed1', 'seaweed', 152, 408, 1, '#2e9e6b'),
        item('seaweed2', 'seaweed', 424, 408, 0.9, '#27ae60'),
        item('starfish', 'starfish', 222, 400, 1, '#ff9770'),
        item('shell', 'shell', 338, 404, 1, '#ffc8dd'),
      ];
    },
    differences: [
      difference('turtle-shell', 292, 142, 52, 'The turtle shell turned teal', change('turtle', { color: '#2a9d8f', color2: '#1d7a6f' })),
      difference('fish-stripes', 118, 104, 40, 'The orange fish lost its stripes', change('fish1', { variant: 'plain' })),
      difference('fish-colour', 438, 96, 40, 'The pink fish turned violet', change('fish3', { color: '#b388ff', color2: '#7b2cbf' })),
      difference('coral-colour', 486, 356, 48, 'The right coral turned pink', change('coral2', { color: '#ff5d8f' })),
      difference('starfish-gone', 222, 400, 30, 'The starfish wandered off', remove('starfish')),
      difference('shell-colour', 338, 396, 30, 'The shell turned sky blue', change('shell', { color: '#a2d2ff' })),
      difference('extra-bubbles', 150, 300, 36, 'A stream of bubbles appeared', add(item('bubble4', 'bubble', 150, 296, 1.15, '#ffffff'))),
      difference('fish-flipped', 472, 196, 40, 'The yellow fish turned around', change('fish4', { flip: false })),
    ],
  },
  {
    name: 'Desert Oasis',
    tagline: 'A camel, two palms and a very hot sun',
    seed: 5505,
    time: 180,
    hints: 2,
    card: '#ffe8c2',
    sky: ['#ffb703', '#ffe8c2'],
    ground: { y: 312, kind: 'sand', color: '#f4d58d', color2: '#e9bd6a' },
    decor: 'sparkle',
    build() {
      return [
        item('sun', 'sun', 472, 80, 1.05, '#ff9e2c', { color2: '#ffd166' }),
        item('cloud1', 'cloud', 150, 62, 0.7, '#fff6e5'),
        item('bird1', 'bird', 262, 76, 0.9, '#7a4a2b'),
        item('kite', 'kite', 338, 130, 0.8, '#4361ee', { color2: '#ffffff' }),
        item('palm1', 'palm', 84, 356, 1.05, '#2e9e6b'),
        item('palm2', 'palm', 486, 366, 0.95, '#27ae60', { flip: true }),
        item('tent', 'tent', 196, 346, 0.95, '#c97b4a', { color2: '#ffd166' }),
        item('camel', 'camel', 322, 378, 1.02, '#d9a05b', { color2: '#c1121f' }),
        item('cactus1', 'cactus', 104, 408, 0.85, '#2e9e6b', { variant: 'flower' }),
        item('cactus2', 'cactus', 438, 410, 0.7, '#27ae60'),
        item('jar', 'jar', 250, 402, 0.95, '#b5523c', { color2: '#7a3b2e' }),
        item('flower1', 'flower', 168, 410, 0.9, '#ff8fab'),
      ];
    },
    differences: [
      difference('blanket-colour', 322, 306, 44, 'The camel blanket turned blue', change('camel', { color2: '#4361ee' })),
      difference('coconuts', 452, 282, 40, 'An extra coconut ripened', change('palm2', { variant: 'coconuts' })),
      difference('cactus-flower', 104, 322, 36, 'The cactus flower closed', change('cactus1', { variant: 'plain' })),
      difference('tent-flag', 216, 262, 34, 'The tent flag turned red', change('tent', { color2: '#e63946' })),
      difference('sun-face', 472, 80, 50, 'The sun started smiling', change('sun', { variant: 'face' })),
      difference('jar-gone', 250, 382, 30, 'A water jar vanished', remove('jar')),
      difference('butterfly', 150, 330, 32, 'A butterfly fluttered in', add(item('butterfly', 'butterfly', 150, 330, 0.95, '#b388ff', { color2: '#ff8fab' }))),
      difference('baby-cactus', 540, 412, 30, 'A baby cactus sprouted', add(item('cactus3', 'cactus', 540, 414, 0.45, '#2e9e6b'))),
      difference('kite-colour', 338, 130, 40, 'The kite turned green', change('kite', { color: '#2e9e6b' })),
    ],
  },
  {
    name: 'Rooftops at Dusk',
    tagline: 'Pigeons, planters and a hundred lit windows',
    seed: 6606,
    time: 180,
    hints: 2,
    card: '#ffd9c9',
    sky: ['#3a2e5c', '#e76f51'],
    ground: { y: 362, kind: 'roof', color: '#2b2440', color2: '#1e1930' },
    decor: 'stars',
    build() {
      return [
        item('moon', 'moon', 66, 62, 0.95, '#f4f1de', { variant: 'full' }),
        item('star1', 'star', 196, 48, 0.8, '#ffe9a8'),
        item('balloon', 'balloon', 498, 96, 0.6, '#e63946', { color2: '#ffd166' }),
        item('building1', 'building', 82, 424, 1, '#5b4a7a', { w: 116, h: 296 }),
        item('building2', 'building', 214, 424, 1, '#6d597a', { w: 104, h: 238 }),
        item('building3', 'building', 346, 424, 1, '#4a3f6b', { w: 112, h: 318 }),
        item('building4', 'building', 478, 424, 1, '#7a5c6e', { w: 108, h: 256 }),
        item('bunting', 'bunting', 280, 118, 0.9, '#ffd166', { color2: '#ff8fab', w: 300 }),
        item('lantern1', 'lantern', 182, 168, 0.8, '#ffb703', { color2: '#ff5d47' }),
        item('lantern2', 'lantern', 282, 150, 0.85, '#ff8fab', { color2: '#ffd166' }),
        item('lantern3', 'lantern', 382, 168, 0.8, '#4cc9f0', { color2: '#ffd166' }),
        item('watertower', 'waterTower', 140, 368, 0.95, '#a9713f', { color2: '#7a4a2b' }),
        item('antenna', 'antenna', 432, 368, 1, '#2b3350', { variant: 'beacon' }),
        item('cat', 'cat', 66, 374, 0.9, '#495057', { variant: 'collar' }),
        item('pigeon1', 'pigeon', 252, 372, 1, '#8d99ae'),
        item('pigeon2', 'pigeon', 306, 376, 0.9, '#a8b2c1', { flip: true }),
        item('planter', 'planter', 492, 374, 1, '#b5523c', { color2: '#ff8fab' }),
      ];
    },
    differences: [
      difference('moon-crescent', 66, 62, 40, 'The full moon became a crescent', change('moon', { variant: 'crescent' })),
      difference('windows-dark', 346, 250, 58, 'A whole tower went dark', change('building3', { variant: 'dark' })),
      difference('beacon-off', 432, 290, 34, 'The antenna beacon went out', change('antenna', { variant: 'plain' })),
      difference('pigeon-gone', 306, 356, 34, 'A pigeon flew away', remove('pigeon2')),
      difference('collar-off', 70, 336, 32, 'The roof cat lost its collar', change('cat', { variant: 'plain' })),
      difference('planter-flowers', 492, 336, 36, 'The planter flowers turned yellow', change('planter', { color2: '#ffd166' })),
      difference('tower-roof', 140, 252, 44, 'The water tower got a red roof', change('watertower', { color2: '#c1121f' })),
      difference('balloon-colour', 498, 96, 42, 'The balloon turned teal', change('balloon', { color: '#2a9d8f' })),
      difference('lantern-colour', 282, 150, 34, 'The pink lantern turned orange', change('lantern2', { color: '#f4842c' })),
      difference('bright-star', 150, 104, 32, 'A bright star appeared', add(item('star2', 'star', 150, 104, 1.4, '#ffe9a8'))),
    ],
  },
];

/**
 * Build one level's two pictures. Picture A is the scene as authored;
 * picture B is a deep copy with every difference applied. The seeded
 * background scatter (stars, snow, bubbles) is identical in both.
 */
export function buildLevel(index) {
  const level = LEVELS[index];
  const itemsA = level.build();
  const itemsB = JSON.parse(JSON.stringify(itemsA));
  for (const diff of level.differences) diff.mutate(itemsB);
  const rng = makeRng(level.seed);
  const scatter = [];
  for (let i = 0; i < 70; i++) {
    scatter.push({
      x: range(rng, 6, 554),
      y: range(rng, 6, 400),
      r: range(rng, 1, 2.8),
      tw: range(rng, 0, Math.PI * 2),
    });
  }
  return { level, itemsA, itemsB, differences: level.differences, scatter };
}
