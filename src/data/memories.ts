// Placeholder memories for the Through Our Eyes map. Replace with real submissions.
// `ward` is the GE2025 electoral division used to place the pin on the map.

export type Decade = '1950s-70s' | '1980s' | '1990s' | '2000s' | '2010s-now';

export interface Memory {
  id: string;
  title: string;
  story: string;
  year: number;
  ward: string;        // GE2025 division name (matches the map)
  place: string;       // label shown on tags, can be an older ward name
  event: string;
  theme: string;
  photo: string;
  sharedBy: string;
  offset?: [number, number]; // nudge in map units so pins in one ward do not stack
}

export const decadeOf = (year: number): Decade =>
  year < 1980 ? '1950s-70s' : year < 1990 ? '1980s' : year < 2000 ? '1990s' : year < 2010 ? '2000s' : '2010s-now';

export const decades: { id: Decade | 'all'; label: string; short: string }[] = [
  { id: 'all', label: 'All decades', short: 'All' },
  { id: '1950s-70s', label: '1950s to 70s', short: '1950s-70s' },
  { id: '1980s', label: '1980s', short: '1980s' },
  { id: '1990s', label: '1990s', short: '1990s' },
  { id: '2000s', label: '2000s', short: '2000s' },
  { id: '2010s-now', label: '2010s to now', short: '2010s+' },
];

export const memories: Memory[] = [
  { id: 'hougang-night', title: 'The night Hougang stayed up', story: 'My father brought us to the counting centre in pyjamas. We fell asleep on his lap and woke up to the whole estate cheering.', year: 1991, ward: 'HOUGANG', place: 'Hougang', event: 'Election night', theme: 'Family', photo: 'album', sharedBy: 'Mei Ling', offset: [0, 0] },
  { id: 'kopi-flyers', title: 'Kopi at five, flyers at six', story: 'We met at the same coffee shop every Saturday. Two kopi-o, one plate of kaya toast, then three hundred flyers before the sun came up.', year: 1984, ward: 'TANJONG PAGAR', place: 'Anson', event: 'By-election', theme: 'Ground work', photo: 'kopi', sharedBy: 'Mr Goh', offset: [20, 30] },
  { id: 'voiddeck-hq', title: 'Our void deck became HQ', story: 'A folding table, two fans and a box of pamphlets. For three weeks that void deck was the busiest office in Singapore.', year: 2011, ward: 'ALJUNIED', place: 'Aljunied', event: 'GE2011', theme: 'Ground work', photo: 'voiddeck', sharedBy: 'Farid', offset: [10, 10] },
  { id: 'corridor-garden', title: 'Auntie’s corridor garden', story: 'Every house visit ended at Auntie Lee’s door. She would not let us leave without a cutting from her corridor garden.', year: 2003, ward: 'HOUGANG', place: 'Hougang', event: 'House visits', theme: 'Neighbours', photo: 'corridor', sharedBy: 'Jason', offset: [-22, 14] },
  { id: 'first-rally', title: 'First rally, from the back row', story: 'I could not see the stage at all. I could hear everything though, and so could the twenty thousand people around me.', year: 2020, ward: 'SENGKANG', place: 'Sengkang', event: 'Rally', theme: 'Youth', photo: 'crowd', sharedBy: 'Hui Min', offset: [0, 0] },
  { id: 'letterboxes', title: 'Ten thousand letterboxes', story: 'We worked out the route on a paper map: ten thousand letterboxes in four weekends. My fingers still remember the slots.', year: 2015, ward: 'EAST COAST', place: 'Bedok', event: 'Newsletter run', theme: 'Ground work', photo: 'letterbox', sharedBy: 'Siti', offset: [0, 0] },
  { id: 'stack-chairs', title: 'Someone has to stack the chairs', story: 'After every Meet-the-People session the hall was empty except for me and a hundred plastic chairs. I never minded.', year: 1997, ward: 'ALJUNIED', place: 'Aljunied', event: 'Meet-the-People', theme: 'Service', photo: 'chairs', sharedBy: 'Mr Tan', offset: [-30, -12] },
  { id: 'first-leaflet', title: 'My first leaflet', story: 'I was nineteen and too shy to knock, so I slid it under the door and ran. The uncle chased me down to say thank you.', year: 1988, ward: 'CHUA CHU KANG', place: 'Bukit Panjang', event: 'GE1988', theme: 'Youth', photo: 'leaflet', sharedBy: 'Auntie Rose', offset: [40, 30] },
  { id: 'seventy-blocks', title: 'Seventy blocks, one walk', story: 'Three friends, one map and a promise to visit every block in the estate before the anniversary. We are on block forty-one.', year: 2024, ward: 'SENGKANG', place: 'Sengkang', event: 'Builders walk', theme: 'Youth', photo: 'walkers', sharedBy: 'Arun', offset: [-20, -16] },
  { id: 'founding-photo', title: 'The photo on Grandpa’s wall', story: 'A faded group photo from 1957, everyone in white shirts, squinting into the sun. Grandpa is third from the left.', year: 1957, ward: 'JALAN BESAR', place: 'Jalan Besar', event: 'Founding', theme: 'Family', photo: 'album', sharedBy: 'Daniel', offset: [0, 0] },
  { id: 'kopi-1977', title: 'Uncle Lim’s back room', story: 'Before there was an office, there was the back room of Uncle Lim’s provision shop. Meetings smelt of dried cuttlefish.', year: 1977, ward: 'MARINE PARADE-BRADDELL HEIGHTS', place: 'Geylang', event: 'Meetings', theme: 'Ground work', photo: 'kopi', sharedBy: 'Madam Chua', offset: [0, 0] },
  { id: 'punggol-2006', title: 'Rain, then sunshine', story: 'It poured the whole morning of our walkabout. By noon the sun was out and every resident wanted to talk.', year: 2006, ward: 'PUNGGOL', place: 'Punggol', event: 'Walkabout', theme: 'Neighbours', photo: 'walkers', sharedBy: 'Kelvin', offset: [0, 0] },
];

/** Bounding boxes of each GE2025 division in map units (1000 x 646), from the Figma map component. */
export const wardBoxes: Record<string, [number, number, number, number]> = {
  'JURONG EAST-BUKIT BATOK': [240.1, 210.7, 113.1, 134.5],
  'WEST COAST-JURONG WEST': [0, 223.5, 405.2, 407],
  'KEBUN BARU': [420.9, 142.5, 70.8, 73.5],
  'YIO CHU KANG': [459, 155.2, 37.1, 60.5],
  'QUEENSTOWN': [400.2, 350.7, 35.8, 37.4],
  'TANJONG PAGAR': [342.9, 294, 173.6, 139.3],
  'RADIN MAS': [407.1, 375, 123.9, 158.7],
  'POTONG PASIR': [527.7, 262.1, 46.2, 49.7],
  'PUNGGOL': [581.8, 102.6, 92.6, 73.2],
  'JALAN KAYU': [481.7, 81, 123.4, 90.1],
  'ALJUNIED': [520.3, 177.4, 163, 122.1],
  'ANG MO KIO': [476.4, 162.4, 126.8, 76.4],
  'BUKIT GOMBAK': [293.4, 216.5, 47.6, 40.7],
  'CHUA CHU KANG': [71.7, 40.6, 262.6, 226.4],
  'HOLLAND-BUKIT TIMAH': [304.5, 113.1, 153.7, 225.7],
  'JURONG CENTRAL': [235.2, 239.1, 37.5, 29.7],
  'JALAN BESAR': [455.4, 290.6, 117.3, 144.7],
  'PIONEER': [177, 262.5, 38, 20.1],
  'MARYMOUNT': [472.8, 219.4, 38, 34.4],
  'BISHAN-TOA PAYOH': [403.8, 208.2, 127.8, 92.1],
  'HOUGANG': [579.4, 193.6, 40.3, 32.8],
  'BUKIT PANJANG': [332.3, 172.7, 28, 45.7],
  'SENGKANG': [571.3, 144.2, 67.9, 46.1],
  'MARSILING-YEW TEE': [277.9, 37.9, 128, 136.5],
  'NEE SOON': [392.1, 25.3, 145.9, 135.7],
  'SEMBAWANG WEST': [386.8, 45, 25.6, 20.4],
  'TAMPINES CHANGKAT': [683.3, 241.4, 58.7, 37.7],
  'MOUNTBATTEN': [539.2, 329.3, 80.3, 65],
  'SEMBAWANG': [338.8, 0.4, 156.5, 99.7],
  'EAST COAST': [619.9, 250.4, 147.2, 101.5],
  'MARINE PARADE-BRADDELL HEIGHTS': [527.1, 238.4, 123.4, 123],
  'TAMPINES': [639.9, 183.2, 101.7, 88.8],
  'PASIR RIS-CHANGI': [639.2, 63, 360.2, 271.2],
};

/** Layer order of the ward paths in the Figma map export. */
export const wardOrder = Object.keys(wardBoxes);

/** Wards WP serves today, drawn in brand blue. */
export const wpWards = ['ALJUNIED', 'SENGKANG', 'HOUGANG'];

/** Display labels for the ward chip. */
export const wardLabel = (w: string) => {
  const grc = ['ALJUNIED', 'SENGKANG', 'TAMPINES', 'EAST COAST', 'PASIR RIS-CHANGI', 'MARINE PARADE-BRADDELL HEIGHTS', 'TANJONG PAGAR', 'JALAN BESAR', 'ANG MO KIO', 'CHUA CHU KANG', 'HOLLAND-BUKIT TIMAH', 'BISHAN-TOA PAYOH', 'NEE SOON', 'SEMBAWANG', 'MARSILING-YEW TEE', 'WEST COAST-JURONG WEST', 'JURONG EAST-BUKIT BATOK', 'PUNGGOL'];
  const name = w.toLowerCase().replace(/(^|[\s-])\w/g, (m) => m.toUpperCase());
  return `${name} ${grc.includes(w) ? 'GRC' : 'SMC'}`;
};
export const titleCase = (w: string) => w.toLowerCase().replace(/(^|[\s-])\w/g, (m) => m.toUpperCase());

export const memoryPoint = (m: Memory): [number, number] => {
  const b = wardBoxes[m.ward];
  const [dx, dy] = m.offset ?? [0, 0];
  return [b[0] + b[2] / 2 + dx, b[1] + b[3] / 2 + dy];
};
