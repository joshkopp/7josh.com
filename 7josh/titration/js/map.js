// THE LAST SHIFT — map layouts, per-round randomisation, collision, line of sight, pathfinding.
export const W = 50, H = 36, C = 2.4;
export const WALL = 0, FLOOR = 1, RAMP = 2, DOOR = 3, PROP = 4, SECRET = 5;
export const FL0 = 0, FL1 = -3.4, CE0 = 3.0, CE1 = -0.6;

export function rng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// ------------------------------------------------------------------ difficulty
// spd: creature speed · sense: sight range · hear: hearing range · aggr: added aggression
// bleed: seconds to bleed out · drain: flashlight drain · batteries: spares on the map
// revive: seconds to hold E · patience: seconds it lingers near a hiding spot before giving up
// grab: how quickly after seeing you hide it can still drag you out · grace: seconds you're
// invisible after leaving a hiding spot · scare: how often the director scares you
export const DIFFS = {
  easy: { key: 'easy', name: 'Easy', spd: 0.84, cap: 4.6, sense: 0.75, hear: 0.75, aggr: -0.2, bleed: 90, drain: 0.7, batteries: 10, revive: 2, patience: 3, grab: 0.7, grace: 4, scare: 0.75,
    desc: 'Slower creature, worse senses, 90s to bleed out, plenty of batteries.' },
  normal: { key: 'normal', name: 'Normal', spd: 1, cap: 5.15, sense: 1, hear: 1, aggr: 0, bleed: 60, drain: 1, batteries: 7, revive: 3, patience: 4.5, grab: 1.4, grace: 3, scare: 1,
    desc: 'The way it was meant to be played.' },
  hard: { key: 'hard', name: 'Hard', spd: 1.1, cap: 5.35, sense: 1.15, hear: 1.2, aggr: 0.25, bleed: 45, drain: 1.3, batteries: 5, revive: 3.5, patience: 6, grab: 1.9, grace: 2.2, scare: 1.25,
    desc: 'Faster, sharper ears, 45s to bleed out, fewer batteries.' },
  nightmare: { key: 'nightmare', name: 'Nightmare', spd: 1.2, cap: 5.7, sense: 1.3, hear: 1.4, aggr: 0.5, bleed: 30, drain: 1.6, batteries: 3, revive: 4, patience: 8, grab: 2.4, grace: 1.6, scare: 1.5,
    desc: 'It can outrun you. 30s to bleed out. Barely any light.' },
};
export const DIFF_KEYS = Object.keys(DIFFS);

// ------------------------------------------------------------------ map catalogue (UI + per-map wording)
export const MAPS = [
  { key: 'hospital', name: 'St. Agnes Memorial', place: 'Hospital', time: '2:13 AM', threat: 1, blurb: 'A closed hospital wing and the boiler-room basement under it. Lots of lockers.',
    L: { loading: 'ENTERING ST. AGNES', intro: 'THE POWER IS OUT', breaker: 'Electrical', breakerLv: 'basement', sec: 'Security', valve: 'Boiler', gate: 'Courtyard', sewer: 'Sewer outfall', hide: 'locker', key: 'security keycard', keyShort: 'keycard', keyLabel: 'SEC-1',
      monTitle: 'ST. AGNES SECURITY · TERMINAL 02', monLines: 'CAM 04 [BASEMENT]: SIGNAL LOST<br>CAM 07 [MORGUE]: MOTION DETECTED<br>&gt; DO NOT RE-ENTER SUBLEVEL B1',
      win: 'ST. AGNES LETS YOU GO. THIS TIME.', lose: 'THE NIGHT SHIFT NEVER ENDS.', power: 'SOMETHING STIRS BELOW', flooded: 'The tunnel is flooded past the grate. Drain it first.', valveDead: "The valve won't budge. The pump has no power." } },
  { key: 'hotel', name: 'The Grand Vesper', place: 'Hotel', time: '3:40 AM', threat: 2, blurb: 'A shut-down luxury hotel. Long guest halls, a ballroom, and a flooded service level.',
    L: { loading: 'CHECKING IN AT THE VESPER', intro: 'NO VACANCY', breaker: 'Electrical', breakerLv: 'service level', sec: "Manager's office", valve: 'Boiler', gate: 'Driveway', sewer: 'Storm drain', hide: 'wardrobe', key: "manager's key card", keyShort: 'key card', keyLabel: 'MGR',
      monTitle: 'VESPER FRONT DESK · NIGHT AUDIT', monLines: 'ROOM 104: DO NOT DISTURB (14 DAYS)<br>BALLROOM CAM: MOTION<br>&gt; GUESTS MUST NOT USE THE SERVICE LIFT',
      win: 'CHECKOUT IS AT DAWN. YOU MADE IT.', lose: 'THE VESPER KEEPS ITS GUESTS.', power: 'THE BOILERS GROAN AWAKE', flooded: 'Black water past the grate. Drain the service level first.', valveDead: 'The pump is dead. Get the power on first.' } },
  { key: 'lab', name: 'Halcyon Research Site', place: 'Laboratory', time: '1:57 AM', threat: 3, blurb: 'A sealed bio-lab ring above a sublevel of containment cells. Open rooms, few hiding spots.',
    L: { loading: 'BREACHING HALCYON', intro: 'CONTAINMENT FAILURE', breaker: 'Generator', breakerLv: 'sublevel', sec: 'Control room', valve: 'Pump room', gate: 'Vehicle bay', sewer: 'Drainage culvert', hide: 'locker', key: 'control room badge', keyShort: 'badge', keyLabel: 'L4',
      monTitle: 'HALCYON CONTROL · LOCKDOWN TERMINAL', monLines: 'CONTAINMENT A: BREACHED<br>SUBJECT 9: LOCATION UNKNOWN<br>&gt; LOCKDOWN OVERRIDE ACCEPTS 4 DIGITS',
      win: 'HALCYON IS SEALED BEHIND YOU.', lose: 'SUBJECT 9 HAS NEW SPECIMENS.', power: 'THE GENERATORS SPIN UP · IT NOTICED', flooded: 'The culvert is flooded. Run the pumps first.', valveDead: 'The pumps need power.' } },
  { key: 'mall', name: 'Ashgrove Mall', place: 'Shopping mall', time: '12:48 AM', threat: 3, blurb: 'A dead mall after closing. A wide-open concourse and a parking garage with nowhere to hide.',
    L: { loading: 'ASHGROVE IS CLOSED', intro: 'THE MALL IS CLOSED', breaker: 'Electrical', breakerLv: 'garage level', sec: 'Mall security', valve: 'Mechanical room', gate: 'Parking lot', sewer: 'Storm drain', hide: 'hiding spot', key: 'security pass', keyShort: 'pass', keyLabel: 'SEC',
      monTitle: 'ASHGROVE MALL SECURITY · CAM WALL', monLines: 'CAM 12 [GARAGE P1]: NO SIGNAL<br>CAM 03 [FOOD COURT]: MOTION<br>&gt; ENTRANCE SHUTTER OVERRIDE',
      win: 'THE SHUTTERS CLOSE BEHIND YOU.', lose: 'ASHGROVE IS ALWAYS OPEN NOW.', power: 'THE ESCALATORS GRIND · SOMETHING HEARD', flooded: 'The storm drain is flooded. Run the pumps first.', valveDead: 'The pumps need power.' } },
  // easy: items glow brighter, the objective list names the room each part is in, and hints recharge faster
  { key: 'complab', name: 'The Computer Lab', place: 'School', time: '11:52 PM', threat: 1, monster: 'robot', easy: true,
    blurb: 'A high school computer wing after hours. The robotics club robot never powered down. Easier to find things, with hints.',
    L: { loading: 'BOOTING UP', intro: 'SCHOOL IS CLOSED', breaker: 'Electrical', breakerLv: 'basement', sec: 'IT office', valve: 'Boiler', gate: 'Bus loop', sewer: 'Storm drain', hide: 'locker', key: 'IT keycard', keyShort: 'keycard', keyLabel: 'IT',
      monTitle: 'WESTBROOK HIGH IT · ADMIN CONSOLE', monLines: 'UNIT R-7 [ROBOTICS]: STATUS UNKNOWN<br>R-7 LAST PING: SERVER ROOM<br>&gt; FRONT DOOR LOCKDOWN OVERRIDE',
      win: "SCHOOL'S OUT. YOU MADE IT.", lose: 'R-7 HAS NEW STUDENTS.', power: 'THE COMPUTERS BOOT UP · SO DOES IT', flooded: 'The storm drain is flooded. Open the boiler valve first.', valveDead: "The valve pump is dead. Get the power on first." } },
  // lit: the terminal lights are on from the start (you can see everything, and so can they) · monsters: two of them
  { key: 'airport', name: 'Blackwood International', place: 'Airport', time: '3:13 AM', threat: 3, monster: 'stalker', monsters: 2, lit: true,
    blurb: 'A night terminal with the lights still on. Huge open concourse, nowhere dark to hide. You can see everything. So can the two of them.',
    L: { loading: 'NOW BOARDING', intro: 'ALL FLIGHTS CANCELLED', breaker: 'Electrical', breakerLv: 'basement', sec: 'Security office', valve: 'Drain pump', gate: 'Taxi rank', sewer: 'Runway drain', hide: 'luggage locker', key: 'security badge', keyShort: 'badge', keyLabel: 'TSA',
      monTitle: 'BLACKWOOD INTL · SECURITY CCTV', monLines: 'CAM 13: TWO (2) UNIDENTIFIED<br>GATES A1–A3: MOVEMENT<br>&gt; TERMINAL LOCKDOWN OVERRIDE',
      win: 'YOU MADE YOUR FLIGHT.', lose: 'NOW BOARDING: YOU.', power: 'THE BOARDS FLICKER ON · THEY BOTH HEARD', flooded: 'The runway drain is flooded. Open the drain pump valve first.', valveDead: 'The drain pump has no power.' } },
];
export const MAP_KEYS = MAPS.map(m => m.key);
export const mapInfo = key => MAPS.find(m => m.key === key) || MAPS[0];

// ------------------------------------------------------------------ builder
function builder() {
  const g = new Uint8Array(W * H), zone = new Int16Array(W * H).fill(-1);
  const doorIdx = new Int16Array(W * H).fill(-1), propIdx = new Int16Array(W * H).fill(-1), secIdx = new Int16Array(W * H).fill(-1), rampIdx = new Int16Array(W * H).fill(-1);
  const zones = [], doors = [], props = [], secrets = [], ramps = [];
  const I = (x, z) => z * W + x;
  const inner = (x, z) => { if (x < 1 || z < 1 || x >= W - 1 || z >= H - 1) throw new Error('out of bounds ' + x + ',' + z); };
  const b = {
    g, zone, doorIdx, propIdx, secIdx, rampIdx, zones, doors, props, secrets, ramps, I,
    Z(name, lv, kind, extra = {}) { zones.push({ id: zones.length, name, lv, kind, ...extra }); return zones.length - 1; },
    carve(x0, z0, x1, z1, zi, t = FLOOR) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { inner(x, z); g[I(x, z)] = t; zone[I(x, z)] = zi; } },
    ramp(x0, z0, x1, z1, zi, axis, dir) { b.carve(x0, z0, x1, z1, zi, RAMP); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) rampIdx[I(x, z)] = ramps.length; ramps.push({ x0, z0, x1, z1, axis, dir }); },
    door(x, z, type, zi, label, extra = {}) {
      inner(x, z); if (g[I(x, z)] !== WALL) throw new Error('door on non-wall ' + x + ',' + z);
      g[I(x, z)] = DOOR; zone[I(x, z)] = zi; doorIdx[I(x, z)] = doors.length; doors.push({ id: doors.length, x, z, type, label, zone: zi, ...extra });
    },
    prop(x, z, type, span) {
      const cells = span ? [[x, z], [x + span[0], z + span[1]]] : [[x, z]];
      for (const [cx, cz] of cells) if (g[I(cx, cz)] !== FLOOR) throw new Error('prop on non-floor ' + cx + ',' + cz + ' ' + type);
      const p = { id: props.length, x, z, type }; if (span) p.span = span;
      for (const [cx, cz] of cells) { g[I(cx, cz)] = PROP; propIdx[I(cx, cz)] = props.length; }
      props.push(p);
    },
  };
  return b;
}

// ------------------------------------------------------------------ layouts
// Every map shares the same objective chain (3 fuses → breaker, keycard → monitor → keypad gate,
// valve → bolt cutters → grate) so the rules stay identical; the buildings are completely different.
const LAYOUTS = {
  // ---------------------------------------------------------------- St. Agnes (the original)
  hospital(b) {
    const { Z, carve, door, prop } = b;
    const hN = Z('North Corridor', 0, 'hall'), hW = Z('West Wing', 0, 'hall'), hE = Z('East Wing', 0, 'hall'), hM = Z('Main Corridor', 0, 'hall');
    carve(3, 2, 35, 2, hN); carve(3, 2, 4, 17, hW); carve(34, 2, 35, 17, hE); carve(3, 10, 35, 11, hM);
    const wA = Z('Ward A', 0, 'ward'); carve(6, 4, 12, 8, wA); door(9, 9, 'D', wA, 'WARD A'); door(5, 6, 'D', wA);
    const wB = Z('Ward B', 0, 'ward'); carve(14, 4, 18, 8, wB); door(16, 9, 'D', wB, 'WARD B');
    const wC = Z('Ward C', 0, 'ward'); carve(20, 4, 24, 8, wC); door(22, 9, 'D', wC, 'WARD C');
    const sec = Z('Security', 0, 'security'); carve(26, 4, 32, 8, sec); door(29, 9, 'R', sec, 'SECURITY');
    const st = Z('Storage', 0, 'storage'); carve(6, 13, 12, 17, st); door(9, 12, 'D', st, 'STORAGE'); door(5, 15, 'D', st);
    const mo = Z('Morgue', 0, 'morgue'); carve(14, 13, 21, 17, mo); door(17, 12, 'D', mo, 'MORGUE');
    carve(23, 12, 24, 12, hM);
    const sw = Z('Stairwell', 0, 'stairs'); b.ramp(23, 13, 24, 19, sw, 'z', 1);
    const of = Z('Offices', 0, 'office'); carve(26, 13, 32, 17, of); door(29, 12, 'D', of, 'OFFICES'); door(33, 15, 'D', of);
    const lb = Z('Reception', 0, 'lobby'); carve(37, 5, 44, 15, lb); door(36, 10, 'P', lb, 'EXIT'); door(36, 11, 'P', lb);
    door(45, 10, 'G', lb, 'EXIT', { keypad: true }); door(45, 11, 'G', lb);
    const xg = Z('Courtyard', 0, 'exit', { exit: 'gate' }); carve(46, 8, 48, 13, xg);
    const bh = Z('Basement Hall', -1, 'bhall'); carve(10, 20, 37, 21, bh);
    const bo = Z('Boiler Room', -1, 'boiler'); carve(13, 23, 21, 29, bo); door(17, 22, 'D', bo, 'BOILER'); door(17, 30, 'D', bo);
    const mt = Z('Maintenance', -1, 'maint'); carve(23, 24, 25, 26, mt); door(22, 25, 'D', mt);
    const el = Z('Electrical', -1, 'electrical'); carve(27, 23, 33, 27, el); door(30, 22, 'D', el, 'ELECTRICAL'); door(30, 28, 'D', el);
    const cs = Z('Cold Storage', -1, 'cold'); carve(39, 19, 45, 25, cs); door(38, 20, 'D', cs, 'COLD STORAGE'); door(40, 26, 'D', cs);
    const tn = Z('Tunnels', -1, 'tunnel');
    carve(10, 22, 10, 32, tn); carve(10, 32, 41, 32, tn); carve(17, 31, 17, 31, tn); carve(30, 29, 30, 31, tn); carve(40, 27, 40, 31, tn);
    door(42, 32, 'C', tn, 'SEWER');
    const xs = Z('Sewer Outfall', -1, 'exit', { exit: 'sewer' }); carve(43, 31, 47, 33, xs);

    [[7, 4], [9, 4], [15, 4], [17, 4], [21, 4], [23, 4]].forEach(([x, z]) => prop(x, z, 'bed'));
    [[6, 8], [12, 8], [18, 8], [20, 8], [32, 8], [12, 17], [14, 17], [26, 17], [32, 17], [37, 15], [37, 5], [37, 21], [13, 29], [21, 23], [27, 27], [45, 25]]
      .forEach(([x, z]) => prop(x, z, 'locker'));
    prop(28, 4, 'desk'); prop(29, 4, 'monitor'); prop(30, 4, 'desk');
    [[7, 13], [11, 13], [41, 23], [24, 26]].forEach(([x, z]) => prop(x, z, 'shelf'));
    [[6, 17], [7, 17], [12, 15], [20, 28], [42, 21], [43, 21], [44, 24], [45, 19], [28, 23]].forEach(([x, z]) => prop(x, z, 'crate'));
    [[15, 14], [19, 14], [15, 16], [19, 16]].forEach(([x, z]) => prop(x, z, 'slab'));
    [[17, 17], [18, 17]].forEach(([x, z]) => prop(x, z, 'drawers'));
    [[27, 14], [27, 16], [31, 14]].forEach(([x, z]) => prop(x, z, 'desk'));
    prop(30, 17, 'shelf');
    prop(40, 6, 'counter'); prop(41, 6, 'counter');
    prop(39, 14, 'bench'); prop(42, 14, 'bench');
    prop(16, 26, 'tank'); prop(13, 25, 'valve');
    prop(33, 25, 'breaker'); prop(33, 23, 'panel'); prop(33, 27, 'panel');

    const A = [wA, wB, st, mo, of], B = [bo, mt, cs, tn];
    return {
      A, B, extra: [hW, hE, bh], keyZ: [...A, ...B, bh], cutZ: [bo, mt, cs, tn],
      all: [wA, wB, wC, st, mo, of, sec, hN, hW, hE, hM, bh, bo, mt, el, cs, tn],
      spawns: [[21, 6], [23, 6], [21, 7], [23, 7]], yaw: Math.PI, mZones: [bo, cs, tn],
      secrets: [[11, 3], [31, 3], [22, 13], [13, 6], [26, 25]],
      signs: [{ x: 25 * C - 0.012, y: 2.55, z: 12.5 * C, ry: -Math.PI / 2, text: 'B1  ↓  BASEMENT' }],
      water: { x0: 30.5, z0: 31, x1: 47.5, z1: 34 },
      writings: ['IT HEARS YOU', "DON'T RUN", 'HIDE', 'THE LIGHTS LIE', 'IT WAS NEVER A PATIENT', 'KEEP QUIET', 'NO ONE LEAVES'],
    };
  },

  // ---------------------------------------------------------------- The Grand Vesper (hotel)
  hotel(b) {
    const { Z, carve, door, prop } = b;
    const hall = Z('Guest Hall', 0, 'hall'); carve(3, 8, 37, 9, hall); carve(23, 10, 24, 10, hall);
    const rooms = [];
    [3, 9, 15, 21, 27, 33].forEach((x0, i) => { const r = Z('Room ' + (101 + i), 0, 'guest'); carve(x0, 2, x0 + 4, 6, r); door(x0 + 2, 7, 'D', r, 'ROOM ' + (101 + i)); rooms.push(r); });
    door(8, 4, 'D', rooms[0]); door(26, 4, 'D', rooms[3]);
    const ball = Z('Ballroom', 0, 'ballroom'); carve(3, 11, 13, 16, ball); door(6, 10, 'D', ball, 'BALLROOM'); door(10, 10, 'D', ball);
    const kit = Z('Kitchen', 0, 'kitchen'); carve(15, 11, 21, 16, kit); door(18, 10, 'D', kit, 'KITCHEN'); door(14, 13, 'D', kit);
    const sw = Z('Service Stairs', 0, 'stairs'); b.ramp(23, 11, 24, 17, sw, 'z', 1);
    const off = Z("Manager's Office", 0, 'security'); carve(26, 11, 31, 15, off); door(28, 10, 'R', off, 'MANAGER');
    const bar = Z('Lounge', 0, 'bar'); carve(33, 11, 37, 16, bar); door(35, 10, 'D', bar, 'LOUNGE');
    const lob = Z('Lobby', 0, 'lobby'); carve(39, 3, 44, 15, lob); door(38, 8, 'P', lob, 'EXIT'); door(38, 9, 'P', lob);
    door(45, 8, 'G', lob, 'EXIT', { keypad: true }); door(45, 9, 'G', lob);
    const xg = Z('Driveway', 0, 'exit', { exit: 'gate' }); carve(46, 5, 48, 12, xg);

    const bh = Z('Service Hall', -1, 'bhall'); carve(10, 18, 40, 19, bh);
    const lau = Z('Laundry', -1, 'laundry'); carve(12, 21, 19, 26, lau); door(15, 20, 'D', lau, 'LAUNDRY'); door(11, 24, 'D', lau);
    const bo = Z('Boiler Room', -1, 'boiler'); carve(21, 21, 27, 27, bo); door(24, 20, 'D', bo, 'BOILER'); door(24, 28, 'D', bo);
    const el = Z('Electrical', -1, 'electrical'); carve(29, 21, 34, 25, el); door(31, 20, 'D', el, 'ELECTRICAL'); door(35, 23, 'D', el); door(31, 26, 'D', el);
    const mt = Z('Maintenance', -1, 'maint'); carve(29, 27, 33, 29, mt); door(31, 30, 'D', mt);
    const ce = Z('Wine Cellar', -1, 'cellar'); carve(36, 21, 42, 27, ce); door(38, 20, 'D', ce, 'CELLAR'); door(40, 28, 'D', ce);
    const tn = Z('Service Tunnels', -1, 'tunnel');
    carve(10, 20, 10, 31, tn); carve(10, 31, 41, 31, tn); carve(24, 29, 24, 30, tn); carve(40, 29, 40, 30, tn);
    door(42, 31, 'C', tn, 'DRAIN');
    const xs = Z('Storm Drain', -1, 'exit', { exit: 'sewer' }); carve(43, 30, 47, 32, xs);

    rooms.forEach((r, i) => { const x0 = 3 + i * 6; prop(x0 + 1, 2, 'bed'); if (i % 2 === 0) prop(x0 + 3, 2, 'bed'); prop(x0, 5, 'locker'); prop(x0 + 4, 5, 'desk'); });
    [[5, 13], [8, 13], [11, 13], [6, 15], [10, 15]].forEach(([x, z]) => prop(x, z, 'table'));
    prop(3, 16, 'locker'); prop(13, 16, 'locker'); prop(3, 11, 'plant'); prop(13, 11, 'plant');
    [[17, 13], [18, 13], [19, 13]].forEach(([x, z]) => prop(x, z, 'counter'));
    prop(21, 16, 'shelf'); prop(21, 12, 'shelf'); prop(15, 11, 'locker'); prop(15, 16, 'crate'); prop(16, 16, 'crate');
    prop(29, 11, 'desk'); prop(30, 11, 'monitor'); prop(31, 11, 'desk'); prop(26, 15, 'locker'); prop(31, 15, 'shelf');
    [[34, 13], [35, 13], [36, 13]].forEach(([x, z]) => prop(x, z, 'counter'));
    prop(34, 15, 'table'); prop(36, 15, 'table'); prop(37, 11, 'locker'); prop(33, 11, 'plant');
    prop(41, 4, 'counter'); prop(42, 4, 'counter'); [[39, 3], [44, 3], [39, 15], [44, 15]].forEach(([x, z]) => prop(x, z, 'plant'));
    prop(41, 12, 'bench'); prop(42, 12, 'bench'); prop(39, 13, 'locker'); prop(44, 6, 'locker');
    [[13, 26], [14, 26], [15, 26], [16, 26]].forEach(([x, z]) => prop(x, z, 'washer'));
    prop(19, 21, 'locker'); prop(12, 21, 'shelf'); prop(19, 26, 'locker'); prop(18, 23, 'crate');
    prop(21, 23, 'valve'); prop(22, 25, 'tank'); prop(26, 23, 'tank'); prop(27, 21, 'locker'); prop(21, 27, 'crate'); prop(27, 27, 'crate');
    prop(29, 23, 'breaker'); prop(29, 21, 'panel'); prop(29, 25, 'panel'); prop(34, 21, 'crate'); prop(34, 25, 'crate');
    prop(29, 28, 'shelf'); prop(33, 27, 'crate'); prop(33, 29, 'locker');
    prop(42, 22, 'shelf'); prop(42, 24, 'shelf'); prop(42, 26, 'shelf'); prop(37, 26, 'crate'); prop(36, 25, 'crate'); prop(36, 21, 'locker');
    prop(20, 19, 'locker'); prop(36, 19, 'locker');

    const A = [...rooms, ball, kit, bar], B = [lau, bo, mt, ce, tn];
    return {
      A, B, extra: [hall, bh], keyZ: [...A, ...B, bh], cutZ: [bo, mt, ce, tn],
      all: [...rooms, ball, kit, off, bar, hall, bh, lau, bo, el, mt, ce, tn],
      spawns: [[22, 4], [23, 4], [24, 4], [23, 5]], yaw: Math.PI, mZones: [bo, ce, tn],
      secrets: [[14, 4], [20, 4], [32, 4], [32, 13], [28, 24]],
      signs: [{ x: 25 * C - 0.012, y: 2.55, z: 10.5 * C, ry: -Math.PI / 2, text: 'S  ↓  SERVICE' }],
      water: { x0: 30, z0: 30, x1: 46, z1: 33 }, groundLamp: 'bulb',
      writings: ['DO NOT DISTURB', 'IT CHECKED IN', 'ROOM SERVICE', "DON'T OPEN THE DOOR", 'STAY IN YOUR ROOM', 'KEEP QUIET', 'NO CHECKOUT'],
    };
  },

  // ---------------------------------------------------------------- Halcyon Research Site (lab)
  lab(b) {
    const { Z, carve, door, prop } = b;
    const hN = Z('North Corridor', 0, 'hall'); carve(6, 2, 36, 3, hN);
    const hS = Z('South Corridor', 0, 'hall'); carve(6, 14, 38, 15, hS);
    const hW = Z('West Corridor', 0, 'hall'); carve(6, 4, 7, 13, hW);
    const hE = Z('East Corridor', 0, 'hall'); carve(35, 4, 36, 13, hE);
    const lab = Z('Central Lab', 0, 'lab'); carve(15, 5, 27, 12, lab); door(21, 4, 'D', lab, 'LAB 1'); door(21, 13, 'D', lab, 'LAB 1');
    const sto = Z('Specimen Storage', 0, 'storage'); carve(9, 5, 13, 12, sto); door(8, 8, 'D', sto, 'STORAGE'); door(14, 8, 'D', sto);
    const ctl = Z('Control Room', 0, 'security'); carve(29, 5, 33, 9, ctl); door(34, 7, 'R', ctl, 'CONTROL');
    const srv = Z('Server Room', 0, 'server'); carve(29, 11, 33, 12, srv); door(28, 11, 'D', srv); door(31, 13, 'D', srv, 'SERVERS');
    const qt = Z('Staff Quarters', 0, 'quarters'); carve(2, 2, 4, 15, qt); door(5, 5, 'D', qt, 'QUARTERS'); door(5, 12, 'D', qt);
    const atr = Z('Atrium', 0, 'lobby'); carve(38, 2, 44, 10, atr); door(37, 5, 'P', atr, 'EXIT'); door(37, 6, 'P', atr);
    door(45, 5, 'G', atr, 'EXIT', { keypad: true }); door(45, 6, 'G', atr);
    const xg = Z('Vehicle Bay', 0, 'exit', { exit: 'gate' }); carve(46, 2, 48, 9, xg);
    const rmp = Z('Access Ramp', 0, 'stairs'); b.ramp(39, 14, 45, 15, rmp, 'x', 1);

    const bh = Z('Sublevel Hall', -1, 'bhall'); carve(46, 14, 47, 26, bh); carve(4, 25, 45, 26, bh);
    const ca = Z('Containment A', -1, 'contain'); carve(4, 18, 12, 23, ca); door(8, 24, 'D', ca, 'CONTAINMENT');
    const gen = Z('Generator Room', -1, 'electrical'); carve(14, 18, 22, 23, gen); door(18, 24, 'D', gen, 'GENERATOR');
    const pump = Z('Pump Room', -1, 'boiler'); carve(24, 18, 30, 23, pump); door(27, 24, 'D', pump, 'PUMPS');
    const cryo = Z('Cryo Storage', -1, 'cold'); carve(32, 18, 44, 23, cryo); door(36, 24, 'D', cryo, 'CRYO'); door(45, 21, 'D', cryo);
    const dis = Z('Dissection Lab', -1, 'morgue'); carve(4, 28, 11, 33, dis); door(8, 27, 'D', dis, 'DISSECTION');
    const vault = Z('Specimen Vault', -1, 'vault'); carve(16, 28, 24, 31, vault); door(20, 27, 'D', vault, 'VAULT'); door(20, 32, 'D', vault);
    const mt = Z('Maintenance', -1, 'maint'); carve(26, 28, 30, 31, mt); door(28, 27, 'D', mt, 'MAINT'); door(28, 32, 'D', mt);
    const arc = Z('Archive', -1, 'office'); carve(32, 28, 39, 31, arc); door(36, 27, 'D', arc, 'ARCHIVE');
    const tn = Z('Drainage Tunnel', -1, 'tunnel'); carve(14, 27, 14, 33, tn); carve(14, 33, 40, 33, tn);
    door(41, 33, 'C', tn, 'CULVERT');
    const xs = Z('Culvert', -1, 'exit', { exit: 'sewer' }); carve(42, 31, 46, 34, xs);

    [[18, 7], [24, 7], [18, 10], [24, 10]].forEach(([x, z]) => prop(x, z, 'tube'));
    prop(21, 8, 'table'); prop(15, 5, 'locker'); prop(27, 5, 'locker'); prop(15, 12, 'crate'); prop(27, 12, 'crate'); prop(20, 5, 'desk'); prop(22, 5, 'desk');
    prop(9, 6, 'shelf'); prop(13, 6, 'shelf'); prop(9, 12, 'shelf'); prop(13, 11, 'locker'); prop(11, 5, 'crate'); prop(11, 12, 'crate');
    prop(30, 5, 'desk'); prop(31, 5, 'monitor'); prop(32, 5, 'desk'); prop(29, 9, 'locker'); prop(33, 9, 'shelf');
    prop(30, 11, 'panel'); prop(32, 11, 'panel'); prop(33, 11, 'panel');
    prop(2, 2, 'bed'); prop(2, 15, 'bed'); prop(2, 8, 'locker'); prop(2, 9, 'locker'); prop(2, 10, 'locker'); prop(4, 2, 'desk'); prop(4, 15, 'plant');
    prop(12, 2, 'vending'); prop(30, 15, 'vending'); prop(6, 2, 'plant'); prop(36, 3, 'plant');
    prop(41, 8, 'counter'); prop(42, 8, 'counter'); [[38, 2], [44, 2], [38, 10], [44, 10]].forEach(([x, z]) => prop(x, z, 'plant'));
    prop(41, 3, 'bench'); prop(44, 8, 'locker'); prop(38, 8, 'vending');
    prop(6, 20, 'tube'); prop(10, 20, 'tube'); prop(8, 19, 'tube'); prop(4, 18, 'crate'); prop(12, 18, 'crate'); prop(4, 23, 'locker'); prop(12, 22, 'locker');
    prop(14, 20, 'breaker'); prop(14, 18, 'panel'); prop(14, 22, 'panel'); prop(19, 20, 'tank'); prop(22, 18, 'crate');
    prop(24, 21, 'valve'); prop(26, 20, 'tank'); prop(28, 21, 'tank'); prop(30, 18, 'locker');
    prop(33, 18, 'drawers'); prop(35, 18, 'drawers'); prop(38, 20, 'slab'); prop(41, 20, 'slab'); prop(39, 22, 'slab'); prop(32, 23, 'locker'); prop(44, 18, 'crate'); prop(43, 18, 'crate');
    prop(6, 30, 'slab'); prop(9, 30, 'slab'); prop(4, 32, 'shelf'); prop(11, 30, 'drawers'); prop(11, 33, 'locker'); prop(4, 29, 'locker');
    prop(16, 28, 'shelf'); prop(24, 29, 'shelf'); prop(24, 31, 'shelf'); prop(18, 31, 'crate'); prop(22, 28, 'crate'); prop(16, 31, 'locker');
    prop(26, 29, 'shelf'); prop(30, 28, 'crate'); prop(30, 31, 'locker');
    prop(32, 29, 'shelf'); prop(39, 29, 'shelf'); prop(34, 31, 'desk'); prop(39, 31, 'locker'); prop(32, 31, 'crate');
    prop(12, 25, 'locker'); prop(40, 25, 'locker');

    const A = [lab, sto, srv, qt], B = [ca, pump, cryo, dis, vault, mt, arc, tn];
    return {
      A, B, extra: [hN, hS, hW, hE, bh], keyZ: [...A, ...B, bh], cutZ: [pump, mt, vault, tn],
      all: [lab, sto, ctl, srv, qt, hN, hS, hW, hE, bh, ca, gen, pump, cryo, dis, vault, mt, arc, tn],
      spawns: [[3, 4], [3, 5], [3, 6], [4, 6]], yaw: -Math.PI / 2, mZones: [ca, cryo, dis, tn],
      secrets: [[8, 11], [28, 6], [23, 20], [15, 30], [31, 21]],
      signs: [{ x: 38.5 * C, y: 2.55, z: 14 * C + 0.012, ry: 0, text: 'SUBLEVEL  →' }],
      water: { x0: 28, z0: 32, x1: 46.5, z1: 35 },
      writings: ['CONTAINMENT FAILED', 'SUBJECT 9 IS LOOSE', 'IT LEARNED THE DOORS', "DON'T RUN", 'IT SEES LIGHT', 'KEEP QUIET', 'THEY KNEW'],
    };
  },

  // ---------------------------------------------------------------- Ashgrove Mall
  mall(b) {
    const { Z, carve, door, prop } = b;
    const con = Z('Concourse', 0, 'hall'); carve(3, 7, 37, 10, con); carve(16, 11, 17, 11, con);
    const names = [['Toy Store', 'TOYS'], ['Music', 'MUSIC'], ['Clothing', 'APPAREL'], ['Electronics', 'ELECTRONICS']], sz = [];
    [3, 10, 17, 24].forEach((x0, i) => { const s = Z(names[i][0], 0, 'store'); carve(x0, 2, x0 + 5, 5, s); door(x0 + 3, 6, 'D', s, names[i][1]); sz.push(s); });
    const sec = Z('Mall Security', 0, 'security'); carve(31, 2, 36, 5, sec); door(34, 6, 'R', sec, 'SECURITY');
    const fc = Z('Food Court', 0, 'food'); carve(3, 12, 14, 16, fc); door(6, 11, 'D', fc, 'FOOD COURT'); door(11, 11, 'D', fc);
    const rp = Z('Service Ramp', 0, 'stairs'); b.ramp(16, 12, 17, 18, rp, 'z', 1);
    const dept = Z("Halvorsen's", 0, 'dept'); carve(19, 12, 29, 16, dept); door(22, 11, 'D', dept, "HALVORSEN'S"); door(26, 11, 'D', dept);
    const rr = Z('Restrooms', 0, 'restroom'); carve(31, 12, 36, 16, rr); door(33, 11, 'D', rr, 'RESTROOMS');
    const lob = Z('Entrance Hall', 0, 'lobby'); carve(39, 3, 44, 14, lob); door(38, 8, 'P', lob, 'EXIT'); door(38, 9, 'P', lob);
    door(45, 8, 'G', lob, 'EXIT', { keypad: true }); door(45, 9, 'G', lob);
    const xg = Z('Parking Lot', 0, 'exit', { exit: 'gate' }); carve(46, 4, 48, 13, xg);

    const gar = Z('Parking Garage', -1, 'garage'); carve(3, 19, 30, 26, gar);
    const dock = Z('Loading Dock', -1, 'dock'); carve(32, 19, 40, 24, dock); door(31, 21, 'D', dock, 'LOADING');
    const mech = Z('Mechanical Room', -1, 'boiler'); carve(32, 26, 38, 30, mech); door(35, 25, 'D', mech, 'MECHANICAL'); door(35, 31, 'D', mech);
    const el = Z('Electrical', -1, 'electrical'); carve(22, 28, 29, 31, el); door(25, 27, 'D', el, 'ELECTRICAL'); door(25, 32, 'D', el);
    const st = Z('Stockroom', -1, 'storage'); carve(13, 28, 20, 31, st); door(16, 27, 'D', st, 'STOCK'); door(16, 32, 'D', st);
    const jan = Z('Janitor', -1, 'maint'); carve(5, 28, 11, 31, jan); door(8, 27, 'D', jan, 'JANITOR'); door(4, 30, 'D', jan);
    const tn = Z('Storm Drain', -1, 'tunnel'); carve(3, 27, 3, 33, tn); carve(3, 33, 41, 33, tn); carve(35, 32, 35, 32, tn);
    door(42, 33, 'C', tn, 'DRAIN');
    const xs = Z('Drain Outfall', -1, 'exit', { exit: 'sewer' }); carve(43, 31, 47, 34, xs);

    prop(3, 2, 'shelf'); prop(3, 4, 'shelf'); prop(8, 2, 'locker'); prop(5, 3, 'table'); prop(8, 5, 'crate');
    prop(14, 2, 'counter'); prop(15, 4, 'shelf'); prop(10, 2, 'plant');
    prop(17, 3, 'shelf'); prop(22, 3, 'shelf'); prop(17, 5, 'locker'); prop(22, 5, 'locker'); prop(20, 2, 'table');
    prop(24, 3, 'shelf'); prop(29, 4, 'shelf'); prop(26, 2, 'counter'); prop(27, 2, 'counter'); prop(24, 5, 'crate'); prop(29, 5, 'locker');
    prop(32, 2, 'desk'); prop(33, 2, 'monitor'); prop(34, 2, 'desk'); prop(31, 5, 'locker'); prop(36, 3, 'shelf');
    prop(10, 7, 'vending'); prop(30, 10, 'vending'); prop(12, 9, 'bench'); prop(28, 8, 'bench'); prop(19, 8, 'plant'); prop(35, 10, 'plant'); prop(3, 7, 'plant');
    [[5, 14], [8, 14], [11, 14], [8, 16]].forEach(([x, z]) => prop(x, z, 'table'));
    prop(3, 16, 'counter'); prop(4, 16, 'counter'); prop(13, 16, 'counter'); prop(14, 13, 'vending'); prop(3, 12, 'locker'); prop(14, 16, 'locker');
    prop(20, 16, 'shelf'); prop(23, 16, 'shelf'); prop(26, 16, 'shelf'); prop(21, 14, 'table'); prop(24, 14, 'table'); prop(27, 14, 'table'); prop(19, 12, 'locker'); prop(29, 12, 'locker');
    prop(36, 13, 'locker'); prop(36, 15, 'locker'); prop(31, 16, 'locker'); prop(33, 16, 'counter');
    [[39, 3], [44, 3], [39, 14], [44, 14]].forEach(([x, z]) => prop(x, z, 'plant'));
    prop(41, 4, 'counter'); prop(42, 4, 'counter'); prop(41, 11, 'bench'); prop(42, 11, 'bench'); prop(44, 12, 'locker'); prop(39, 12, 'vending');
    [5, 7, 9, 12, 20, 23, 27].forEach(x => prop(x, 19, 'car', [0, 1]));
    [6, 11, 19, 22, 28].forEach(x => prop(x, 25, 'car', [0, 1]));
    [[6, 23], [12, 23], [19, 23], [25, 23]].forEach(([x, z]) => prop(x, z, 'pillar'));
    prop(3, 19, 'locker'); prop(30, 19, 'locker'); prop(14, 19, 'crate'); prop(30, 24, 'crate');
    prop(33, 19, 'crate'); prop(34, 19, 'crate'); prop(39, 19, 'crate'); prop(38, 23, 'crate'); prop(40, 22, 'shelf'); prop(32, 24, 'locker'); prop(40, 24, 'locker');
    prop(32, 28, 'valve'); prop(37, 28, 'tank'); prop(38, 30, 'locker'); prop(33, 30, 'crate');
    prop(29, 29, 'breaker'); prop(29, 31, 'panel'); prop(22, 28, 'panel'); prop(22, 31, 'locker'); prop(27, 28, 'crate');
    prop(13, 28, 'shelf'); prop(20, 28, 'shelf'); prop(18, 31, 'crate'); prop(14, 31, 'crate'); prop(20, 31, 'locker');
    prop(11, 28, 'shelf'); prop(11, 31, 'locker'); prop(6, 31, 'crate');

    const A = [...sz, fc, dept, rr], B = [dock, mech, st, jan, tn];
    return {
      A, B, extra: [con, gar], keyZ: [...A, ...B, gar], cutZ: [mech, st, jan, tn],
      all: [...sz, fc, dept, rr, sec, con, gar, dock, mech, el, st, jan, tn],
      spawns: [[11, 4], [12, 4], [11, 5], [12, 5]], yaw: Math.PI, mZones: [dock, mech, tn, st],
      secrets: [[9, 3], [30, 3], [30, 14], [12, 30], [21, 30]],
      signs: [{ x: 18 * C - 0.012, y: 2.55, z: 11.5 * C, ry: -Math.PI / 2, text: 'P1  ↓  PARKING' }],
      water: { x0: 30, z0: 32, x1: 47.5, z1: 35 },
      writings: ['CLOSING TIME', 'IT WALKS THE AISLES', 'NO REFUNDS', "DON'T RUN", 'LIGHTS OFF', 'IT HEARS YOU', 'KEEP QUIET'],
    };
  },

  // ---------------------------------------------------------------- The Computer Lab (school)
  // Compact on purpose: every part spawns inside a labelled room (never a hallway or the tunnels).
  complab(b) {
    const { Z, carve, door, prop } = b;
    const hN = Z('Upper Hall', 0, 'hall'); carve(2, 2, 37, 3, hN);
    const hW = Z('West Hall', 0, 'hall'); carve(2, 4, 3, 20, hW);
    const hE = Z('East Hall', 0, 'hall'); carve(36, 4, 37, 20, hE);
    const hM = Z('Main Hall', 0, 'hall'); carve(4, 12, 35, 13, hM); carve(16, 14, 17, 14, hM);
    const labA = Z('Computer Lab A', 0, 'complab'); carve(5, 5, 16, 10, labA); door(10, 11, 'D', labA, 'COMPUTER LAB A'); door(10, 4, 'D', labA); door(4, 8, 'D', labA);
    const labB = Z('Computer Lab B', 0, 'complab'); carve(18, 5, 26, 10, labB); door(22, 11, 'D', labB, 'COMPUTER LAB B'); door(22, 4, 'D', labB);
    const it = Z('IT Office', 0, 'security'); carve(28, 5, 34, 10, it); door(31, 11, 'R', it, 'IT OFFICE');
    const lib = Z('Library', 0, 'library'); carve(5, 15, 14, 20, lib); door(9, 14, 'D', lib, 'LIBRARY'); door(4, 18, 'D', lib);
    const sw = Z('Stairwell', 0, 'stairs'); b.ramp(16, 15, 17, 21, sw, 'z', 1);
    const cls = Z('Room 104', 0, 'classroom'); carve(19, 15, 25, 20, cls); door(22, 14, 'D', cls, 'ROOM 104');
    const robo = Z('Robotics Lab', 0, 'robotics'); carve(27, 15, 34, 20, robo); door(30, 14, 'D', robo, 'ROBOTICS'); door(35, 17, 'D', robo);
    const lob = Z('Front Office', 0, 'lobby'); carve(39, 6, 45, 18, lob); door(38, 12, 'P', lob, 'EXIT'); door(38, 13, 'P', lob);
    door(46, 12, 'G', lob, 'EXIT', { keypad: true }); door(46, 13, 'G', lob);
    const xg = Z('Bus Loop', 0, 'exit', { exit: 'gate' }); carve(47, 9, 48, 16, xg);

    const bh = Z('Basement Hall', -1, 'bhall'); carve(8, 22, 40, 23, bh);
    const bo = Z('Boiler Room', -1, 'boiler'); carve(10, 25, 17, 30, bo); door(13, 24, 'D', bo, 'BOILER'); door(13, 31, 'D', bo);
    const el = Z('Electrical', -1, 'electrical'); carve(19, 25, 25, 29, el); door(22, 24, 'D', el, 'ELECTRICAL'); door(22, 30, 'D', el);
    const st = Z('Storage', -1, 'storage'); carve(27, 25, 32, 29, st); door(29, 24, 'D', st, 'STORAGE');
    const srv = Z('Server Room', -1, 'server'); carve(34, 25, 41, 30, srv); door(37, 24, 'D', srv, 'SERVER ROOM'); door(38, 31, 'D', srv);
    const tn = Z('Tunnels', -1, 'tunnel');
    carve(8, 24, 8, 33, tn); carve(8, 33, 42, 33, tn); carve(13, 32, 13, 32, tn); carve(22, 31, 22, 32, tn); carve(38, 32, 38, 32, tn);
    door(43, 33, 'C', tn, 'DRAIN');
    const xs = Z('Storm Drain', -1, 'exit', { exit: 'sewer' }); carve(44, 32, 48, 34, xs);

    // halls: school lockers (lots of places to hide)
    // (never two lockers across the 2-wide hall from each other, or diagonal, so the hall stays walkable)
    [[6, 12], [7, 12], [14, 12], [19, 12], [26, 12], [27, 12], [34, 12], [11, 13], [21, 13], [24, 13], [32, 13]].forEach(([x, z]) => prop(x, z, 'locker'));
    prop(2, 20, 'locker'); prop(37, 20, 'locker'); prop(37, 4, 'locker');
    prop(24, 2, 'vending'); prop(12, 3, 'bench'); prop(36, 8, 'plant');
    // Computer Lab A: rows of PCs with an aisle down the middle
    [7, 8, 9, 11, 12, 13, 14].forEach(x => { prop(x, 7, 'pc'); prop(x, 9, 'pc'); });
    prop(16, 5, 'desk'); prop(5, 10, 'locker'); prop(16, 10, 'locker'); prop(13, 5, 'shelf');
    // Computer Lab B
    [19, 20, 21, 23, 24, 25].forEach(x => { prop(x, 6, 'pc'); prop(x, 8, 'pc'); });
    prop(26, 5, 'shelf'); prop(18, 10, 'locker'); prop(26, 10, 'locker');
    // IT office (the exit code is on the admin console)
    prop(29, 5, 'desk'); prop(30, 5, 'monitor'); prop(31, 5, 'desk'); prop(34, 6, 'server'); prop(34, 8, 'server'); prop(28, 10, 'locker'); prop(34, 10, 'shelf');
    // Library
    [[7, 17], [8, 17], [11, 17], [12, 17]].forEach(([x, z]) => prop(x, z, 'stack'));
    [6, 8, 10, 12].forEach(x => prop(x, 20, 'shelf')); prop(14, 16, 'shelf'); prop(14, 18, 'shelf');
    prop(11, 15, 'table'); prop(5, 15, 'locker'); prop(14, 20, 'locker');
    // Room 104 (you start here)
    [20, 22, 24].forEach(x => prop(x, 19, 'sdesk')); prop(25, 15, 'desk'); prop(19, 15, 'locker'); prop(19, 20, 'locker'); prop(25, 20, 'shelf');
    // Robotics lab: workbenches and the empty charging dock
    [29, 30, 31].forEach(x => prop(x, 18, 'counter')); prop(33, 15, 'dock'); prop(34, 15, 'locker'); prop(27, 20, 'shelf'); prop(33, 20, 'crate'); prop(28, 15, 'pc'); prop(34, 20, 'locker');
    // Front office
    prop(41, 8, 'counter'); prop(42, 8, 'counter'); prop(41, 16, 'bench'); prop(42, 16, 'bench');
    [[39, 6], [45, 6], [39, 18], [45, 18]].forEach(([x, z]) => prop(x, z, 'plant')); prop(45, 9, 'locker'); prop(39, 9, 'vending');
    // basement
    prop(10, 27, 'valve'); prop(15, 28, 'tank'); prop(10, 25, 'locker'); prop(17, 30, 'locker'); prop(16, 25, 'crate');
    prop(25, 26, 'breaker'); prop(25, 28, 'panel'); prop(19, 26, 'panel'); prop(19, 29, 'locker');
    prop(27, 25, 'shelf'); prop(32, 25, 'shelf'); prop(27, 29, 'shelf'); prop(30, 27, 'crate'); prop(29, 28, 'crate'); prop(31, 29, 'locker');
    [[36, 27], [37, 27], [39, 27], [36, 29], [37, 29], [39, 29]].forEach(([x, z]) => prop(x, z, 'server'));
    prop(41, 26, 'server'); prop(41, 28, 'server'); prop(34, 30, 'locker'); prop(41, 30, 'locker');
    prop(9, 22, 'locker'); prop(40, 22, 'locker');

    const A = [labA, labB, lib, cls, robo], B = [bo, st, srv];
    return {
      A, B, extra: [], keyZ: [...A, st, srv], cutZ: [bo, st, srv],
      all: [labA, labB, lib, cls, robo, hN, hW, hE, hM, bh, bo, el, st, srv, tn],
      spawns: [[21, 16], [23, 16], [21, 17], [23, 17]], yaw: 0, mZones: [srv, bo, tn],
      secrets: [[17, 7], [26, 17], [6, 4], [18, 27], [33, 27]],
      signs: [{ x: 18 * C - 0.012, y: 2.55, z: 14.5 * C, ry: -Math.PI / 2, text: 'B  ↓  BASEMENT' }],
      water: { x0: 31, z0: 32, x1: 49, z1: 35 },
      writings: ['SHUT IT DOWN', 'IT FOLLOWS THE NOISE', 'R-7 IS AWAKE', "DON'T RUN", 'CTRL ALT DELETE', 'IT HEARS YOU', 'KEEP QUIET'],
    };
  },

  // ---------------------------------------------------------------- Blackwood International (airport)
  // One huge open, lit concourse: gates and shops open straight onto it, so sightlines are long both ways.
  airport(b) {
    const { Z, carve, door, prop } = b;
    const hC = Z('Concourse', 0, 'hall'); carve(2, 10, 41, 15, hC);
    const g1 = Z('Gate A1', 0, 'gate'); carve(2, 3, 9, 9, g1);
    const g2 = Z('Gate A2', 0, 'gate'); carve(11, 3, 18, 9, g2);
    const g3 = Z('Gate A3', 0, 'gate'); carve(20, 3, 27, 9, g3);
    const sec = Z('Security Office', 0, 'security'); carve(29, 3, 35, 8, sec); door(32, 9, 'R', sec, 'SECURITY');
    const duty = Z('Duty Free', 0, 'shop'); carve(37, 3, 41, 9, duty);
    const food = Z('Food Court', 0, 'food'); carve(2, 16, 12, 21, food);
    const rest = Z('Restrooms', 0, 'restroom'); carve(14, 17, 18, 21, rest); door(16, 16, 'D', rest, 'RESTROOMS');
    const sw = Z('Stairs', 0, 'stairs'); b.ramp(20, 16, 21, 22, sw, 'z', 1);
    const lng = Z('Lounge', 0, 'lounge'); carve(23, 17, 30, 21, lng); door(26, 16, 'D', lng, 'LOUNGE');
    const bc = Z('Baggage Claim', 0, 'claim'); carve(32, 16, 41, 21, bc);
    const lob = Z('Check-In', 0, 'lobby'); carve(43, 5, 46, 20, lob); door(42, 12, 'P', lob, 'EXIT'); door(42, 13, 'P', lob);
    door(47, 12, 'G', lob, 'EXIT', { keypad: true }); door(47, 13, 'G', lob);
    const xg = Z('Taxi Rank', 0, 'exit', { exit: 'gate' }); carve(48, 9, 48, 16, xg);

    const bh = Z('Service Tunnel', -1, 'bhall'); carve(6, 23, 44, 24, bh);
    const bag = Z('Baggage Handling', -1, 'storage'); carve(8, 26, 19, 31, bag); door(12, 25, 'D', bag, 'BAGGAGE'); door(17, 25, 'D', bag); door(14, 32, 'D', bag);
    const el = Z('Electrical', -1, 'electrical'); carve(21, 26, 26, 31, el); door(23, 25, 'D', el, 'ELECTRICAL'); door(23, 32, 'D', el);
    const fu = Z('Drain Pumps', -1, 'boiler'); carve(28, 26, 34, 31, fu); door(31, 25, 'D', fu, 'PUMPS');
    const cg = Z('Cargo Hold', -1, 'cold'); carve(36, 26, 43, 31, cg); door(39, 25, 'D', cg, 'CARGO'); door(40, 32, 'D', cg);
    const tn = Z('Drainage', -1, 'tunnel'); carve(6, 25, 6, 33, tn); carve(6, 33, 44, 33, tn);
    door(45, 33, 'C', tn, 'DRAIN');
    const xs = Z('Runway Drain', -1, 'exit', { exit: 'sewer' }); carve(46, 32, 48, 34, xs);

    // gates: rows of seats, a flight board, luggage lockers
    for (const [x0, fx] of [[3, 5], [12, 14], [22, 24]]) {
      [0, 1, 3, 4].forEach(d => { prop(x0 + d, 5, 'bench'); prop(x0 + d, 7, 'bench'); });
      prop(fx, 3, 'fids');
    }
    prop(2, 3, 'plant'); prop(9, 3, 'locker'); prop(2, 9, 'locker'); prop(18, 3, 'locker'); prop(11, 9, 'locker'); prop(27, 3, 'locker'); prop(27, 9, 'locker');
    // security office (the exit code is on the CCTV desk)
    prop(30, 3, 'desk'); prop(31, 3, 'monitor'); prop(33, 3, 'desk'); prop(29, 8, 'locker'); prop(35, 8, 'locker'); prop(35, 4, 'shelf');
    // duty free
    prop(37, 4, 'shelf'); prop(37, 6, 'shelf'); prop(41, 4, 'shelf'); prop(41, 6, 'shelf'); prop(39, 5, 'counter'); prop(39, 6, 'counter'); prop(41, 8, 'locker');
    // concourse: pillars and seat islands, not much else
    [9, 18, 27, 36].forEach(x => prop(x, 12, 'pillar'));
    [[4, 13], [5, 13], [12, 13], [13, 13], [22, 13], [23, 13], [31, 13], [32, 13]].forEach(([x, z]) => prop(x, z, 'bench'));
    prop(24, 11, 'counter'); prop(25, 11, 'counter'); prop(2, 10, 'plant'); prop(2, 15, 'plant'); prop(41, 10, 'plant'); prop(41, 15, 'plant');
    // food court
    [[4, 18], [7, 18], [4, 20], [7, 20], [10, 20]].forEach(([x, z]) => prop(x, z, 'table'));
    prop(9, 21, 'counter'); prop(10, 21, 'counter'); prop(11, 21, 'counter'); prop(2, 19, 'vending'); prop(12, 16, 'locker'); prop(2, 21, 'locker');
    // restrooms: the stalls are lockers you can hide in
    [15, 16, 17, 18].forEach(x => prop(x, 21, 'locker')); prop(18, 18, 'locker');
    // lounge
    prop(25, 19, 'table'); prop(28, 19, 'table'); prop(23, 17, 'plant'); prop(30, 17, 'plant'); prop(24, 21, 'bench'); prop(27, 21, 'bench'); prop(30, 21, 'shelf'); prop(23, 21, 'locker');
    // baggage claim: two carousels side by side
    for (let x = 34; x <= 39; x++) { prop(x, 18, 'belt'); prop(x, 19, 'belt'); }
    prop(32, 21, 'locker'); prop(41, 21, 'locker');
    // check-in
    prop(44, 7, 'counter'); prop(45, 7, 'counter'); prop(44, 17, 'counter'); prop(45, 17, 'counter'); prop(44, 10, 'bench'); prop(44, 15, 'bench');
    [[43, 5], [46, 5], [43, 20], [46, 20]].forEach(([x, z]) => prop(x, z, 'plant')); prop(46, 9, 'locker'); prop(46, 16, 'locker');
    // basement
    prop(10, 23, 'locker'); prop(30, 23, 'locker'); prop(43, 23, 'locker');
    for (let x = 9; x <= 16; x++) prop(x, 28, 'belt'); for (let x = 10; x <= 13; x++) prop(x, 30, 'belt');
    prop(18, 27, 'crate'); prop(8, 31, 'locker'); prop(19, 31, 'locker'); prop(8, 26, 'locker');
    prop(26, 27, 'breaker'); prop(26, 29, 'panel'); prop(21, 27, 'panel'); prop(21, 31, 'locker'); prop(26, 31, 'locker');
    prop(28, 28, 'valve'); prop(31, 28, 'tank'); prop(32, 30, 'tank'); prop(34, 31, 'locker'); prop(28, 31, 'locker'); prop(34, 26, 'crate');
    [[38, 28], [39, 28], [41, 28], [42, 29], [38, 30]].forEach(([x, z]) => prop(x, z, 'crate')); prop(43, 26, 'shelf'); prop(36, 26, 'shelf'); prop(43, 31, 'locker'); prop(36, 31, 'locker');

    const A = [g1, g2, g3, duty, food, lng, bc, rest], B = [bag, fu, cg];
    return {
      A, B, extra: [hC], keyZ: [...A, ...B], cutZ: [bag, fu, cg],
      all: [g1, g2, g3, duty, food, lng, bc, rest, hC, bh, bag, el, fu, cg, tn],
      spawns: [[3, 4], [4, 4], [3, 6], [4, 6]], yaw: Math.PI, mZones: [bag, fu, cg], mZones2: [bc, lng],
      secrets: [[10, 6], [19, 5], [13, 19], [20, 28], [35, 28]],
      signs: [{ x: 22 * C - 0.012, y: 2.55, z: 16.5 * C, ry: -Math.PI / 2, text: 'B  ↓  BAGGAGE' }],
      water: { x0: 30, z0: 32, x1: 49, z1: 35 }, lit: true,
      writings: ['ALL FLIGHTS CANCELLED', 'THERE ARE TWO', 'THEY SEE YOU', "DON'T RUN", 'NO WAY HOME', 'LIGHTS DONT HELP', 'KEEP QUIET'],
    };
  },
};

// ------------------------------------------------------------------ build
export function buildMap(seed, key = 'hospital', diffKey = 'normal') {
  if (!LAYOUTS[key]) key = 'hospital';
  const D = DIFFS[diffKey] || DIFFS.normal;
  const R = rng(seed);
  const pick = a => a[Math.floor(R() * a.length)];
  const b = builder();
  const cfg = LAYOUTS[key](b);
  const { g, zone, zones, doors, props, secrets, ramps, doorIdx, propIdx, secIdx, rampIdx, I } = b;

  // ---------- Hidden passages (3 of 5 active each round) ----------
  const cand = cfg.secrets.slice();
  for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  cand.slice(0, 3).forEach(([x, z]) => {
    g[I(x, z)] = SECRET; secIdx[I(x, z)] = secrets.length;
    let zz = -1; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = zone[I(x + dx, z + dz)]; if (k >= 0 && zones[k].kind !== 'hall') zz = k; else if (zz < 0 && k >= 0) zz = k; }
    zone[I(x, z)] = zz; secrets.push({ id: secrets.length, x, z, zone: zz });
  });

  const map = { key, theme: key, diff: D.key, easy: !!mapInfo(key).easy, monster: mapInfo(key).monster || 'creature', keyLabel: mapInfo(key).L.keyLabel, lit: !!cfg.lit, monsters: mapInfo(key).monsters || 1, W, H, C, g, zone, zones, doors, props, secrets, ramps, doorIdx, propIdx, secIdx, rampIdx, seed, signs: cfg.signs || [], water: cfg.water || null };
  map.doorOpen = new Uint8Array(doors.length);
  map.secretOpen = new Uint8Array(secrets.length);
  Object.assign(map, api);

  // ---------- Items ----------
  const used = new Set();
  const cellsIn = zi => { const out = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (zone[I(x, z)] === zi && g[I(x, z)] === FLOOR && !used.has(I(x, z))) out.push([x, z]); return out; };
  const items = [];
  const place = (type, zi) => {
    const cells = cellsIn(zi); if (!cells.length) return false;
    const [x, z] = pick(cells); used.add(I(x, z));
    items.push({ id: items.length, type, x: (x + 0.5) * C + (R() - 0.5) * 1.0, z: (z + 0.5) * C + (R() - 0.5) * 1.0, zone: zi, rot: R() * Math.PI * 2 });
    return true;
  };
  const { A, B } = cfg;
  const fz = [pick(A), pick(B)];
  let third; do { third = pick([...A, ...B, ...cfg.extra]); } while (fz.includes(third));
  fz.push(third);
  fz.forEach(zi => place('fuse', zi));
  let kz; do { kz = pick(cfg.keyZ); } while (fz.includes(kz) && R() < 0.85);
  place('key', kz);
  place('cutters', pick(cfg.cutZ));
  for (let i = 0; i < D.batteries; i++) place('battery', pick(cfg.all));
  map.items = items;

  map.code = String(1000 + Math.floor(R() * 9000));
  map.spawns = cfg.spawns.map(([x, z]) => ({ x: (x + 0.5) * C, z: (z + 0.5) * C, yaw: cfg.yaw }));
  const mcells = cfg.mZones.flatMap(zi => cellsIn(zi));
  const ms = pick(mcells); map.monsterSpawn = { x: (ms[0] + 0.5) * C, z: (ms[1] + 0.5) * C };
  map.monsterSpawns = [map.monsterSpawn];
  if (map.monsters > 1) {
    const m2 = (cfg.mZones2 || cfg.mZones).flatMap(zi => cellsIn(zi));
    let best = null, bd = -1;
    for (let i = 0; i < 24; i++) { const c = pick(m2), wx = (c[0] + 0.5) * C, wz = (c[1] + 0.5) * C; const d = Math.min(Math.hypot(wx - map.monsterSpawn.x, wz - map.monsterSpawn.z), ...map.spawns.map(s => Math.hypot(wx - s.x, wz - s.z))); if (d > bd) { bd = d; best = { x: wx, z: wz }; } }
    map.monsterSpawns.push(best);
  }
  map.initialDoorsOpen = doors.map(d => d.type === 'D' && R() < 0.4 ? 1 : 0);

  // ---------- Lamps (greedy spacing) ----------
  const lamps = [], taken = new Uint8Array(W * H);
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    const t = g[I(x, z)]; if (t !== FLOOR && t !== RAMP && t !== PROP) continue;
    const zz = zones[zone[I(x, z)]]; if (!zz || zz.kind === 'exit') continue;
    let near = false;
    for (let dz = -2; dz <= 2 && !near; dz++) for (let dx = -2; dx <= 2; dx++) if (taken[I(x + dx, z + dz)]) { near = true; break; }
    if (near) continue;
    taken[I(x, z)] = 1;
    const lv = t === RAMP ? 0 : zz.lv;
    const r = R();
    lamps.push({ id: lamps.length, x: (x + 0.5) * C, z: (z + 0.5) * C, y: map.ceilH(x, z) - 0.06, cx: x, cz: z, lv, kind: lv < 0 ? 'bulb' : (cfg.groundLamp || 'tube'),
      emergency: r < (cfg.lit ? 0.04 : 0.12), broken: cfg.lit ? r >= 0.04 && r < 0.1 : r >= 0.12 && r < 0.36, flicky: R() < 0.3, ph: R() * 100 });
  }
  map.lamps = lamps;

  // ---------- Decals ----------
  const decals = [];
  const floorCells = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (g[I(x, z)] === FLOOR && zones[zone[I(x, z)]].kind !== 'exit') floorCells.push([x, z]);
  for (let i = 0; i < 34; i++) { const [x, z] = pick(floorCells); decals.push({ type: R() < 0.55 ? 'blood' : 'stain', x: (x + 0.5) * C + (R() - 0.5) * 1.6, z: (z + 0.5) * C + (R() - 0.5) * 1.6, rot: R() * 6.28, s: 0.7 + R() * 1.4 }); }
  const writings = cfg.writings;
  const wallSpots = [];
  for (const [x, z] of floorCells) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[I(x + dx, z + dz)] === WALL) wallSpots.push([x, z, dx, dz]);
  for (let i = 0; i < 16; i++) { const [x, z, dx, dz] = pick(wallSpots); decals.push({ type: i < 5 ? 'text' : 'smear', text: writings[i % writings.length], x: (x + 0.5) * C + dx * (C / 2 - 0.01), z: (z + 0.5) * C + dz * (C / 2 - 0.01), nx: -dx, nz: -dz, y: zones[zone[I(x, z)]].lv < 0 ? FL1 + 1.5 : 1.5, s: 0.8 + R() * 0.6 }); }
  map.decals = decals;
  map.rand = R;
  return map;
}

// ------------------------------------------------------------------ shared API
const api = {
  I(x, z) { return z * W + x; },
  inb(x, z) { return x >= 0 && z >= 0 && x < W && z < H; },
  t(x, z) { return this.inb(x, z) ? this.g[z * W + x] : WALL; },
  zoneOf(x, z) { const k = this.inb(x, z) ? this.zone[z * W + x] : -1; return k >= 0 ? this.zones[k] : null; },
  cell(wx, wz) { return [Math.floor(wx / C), Math.floor(wz / C)]; },
  zoneAt(wx, wz) { const [x, z] = this.cell(wx, wz); return this.zoneOf(x, z); },
  ceilH(x, z) {
    if (this.t(x, z) === RAMP) return CE0;
    const zz = this.zoneOf(x, z); if (!zz) return CE0;
    if (zz.kind === 'exit') return zz.lv < 0 ? FL1 + 6 : 6;
    return zz.lv < 0 ? CE1 : CE0;
  },
  floorH(wx, wz) {
    const [x, z] = this.cell(wx, wz);
    if (this.t(x, z) === RAMP) {
      const r = this.ramps[this.rampIdx[z * W + x]];
      const a = (r.axis === 'z' ? r.z0 : r.x0) * C, b = ((r.axis === 'z' ? r.z1 : r.x1) + 1) * C, v = r.axis === 'z' ? wz : wx;
      let k = (v - a) / (b - a); if (r.dir < 0) k = 1 - k;
      k = Math.min(1, Math.max(0, k));
      return FL0 + (FL1 - FL0) * k;
    }
    const zz = this.zoneOf(x, z); return zz && zz.lv < 0 ? FL1 : FL0;
  },
  levelAt(wx, wz) { return this.floorH(wx, wz) < -1.7 ? -1 : 0; },
  // passage axis of a door/secret cell: 'z' if walls are on the x sides
  axis(x, z) { const w = this.t(x - 1, z), e = this.t(x + 1, z); return (w === WALL || w === SECRET) && (e === WALL || e === SECRET) ? 'z' : 'x'; },
  blocksSight(x, z) {
    const t = this.t(x, z);
    if (t === WALL) return true;
    if (t === SECRET) return !this.secretOpen[this.secIdx[z * W + x]];
    if (t === DOOR) return !this.doorOpen[this.doorIdx[z * W + x]];
    return false;
  },
  los(ax, az, bx, bz) {
    let x = Math.floor(ax / C), z = Math.floor(az / C);
    const tx = Math.floor(bx / C), tz = Math.floor(bz / C);
    const dx = bx - ax, dz = bz - az, sx = Math.sign(dx), sz = Math.sign(dz);
    const tdx = dx !== 0 ? Math.abs(C / dx) : Infinity, tdz = dz !== 0 ? Math.abs(C / dz) : Infinity;
    let tmx = dx > 0 ? ((x + 1) * C - ax) / dx : dx < 0 ? (x * C - ax) / dx : Infinity;
    let tmz = dz > 0 ? ((z + 1) * C - az) / dz : dz < 0 ? (z * C - az) / dz : Infinity;
    let n = Math.abs(tx - x) + Math.abs(tz - z);
    if (n > 120) return false;
    while (n-- > 0) {
      if (tmx < tmz) { x += sx; tmx += tdx; } else { z += sz; tmz += tdz; }
      if (this.blocksSight(x, z)) return false;
    }
    return true;
  },
  // collision boxes for a cell [minx,minz,maxx,maxz]
  boxes(x, z, out) {
    const x0 = x * C, z0 = z * C, x1 = x0 + C, z1 = z0 + C;
    const t = this.t(x, z);
    if (t === WALL) { out.push([x0, z0, x1, z1]); return; }
    if (t === SECRET) { if (!this.secretOpen[this.secIdx[z * W + x]]) out.push([x0, z0, x1, z1]); else this._jambs(x, z, out, 0.35); return; }
    if (t === DOOR) { if (!this.doorOpen[this.doorIdx[z * W + x]]) out.push([x0, z0, x1, z1]); else this._jambs(x, z, out, 0.5); return; }
    if (t === PROP) {
      const p = this.props[this.propIdx[z * W + x]];
      if (WALL_PROPS[p.type]) { const [fx, fz] = this.facing(p.x, p.z); this._wallBox(x, z, fx, fz, WALL_PROPS[p.type], out); return; }
      if (p.span) { const ax = Math.min(p.x, p.x + p.span[0]) * C, az = Math.min(p.z, p.z + p.span[1]) * C, bx = (Math.max(p.x, p.x + p.span[0]) + 1) * C, bz = (Math.max(p.z, p.z + p.span[1]) + 1) * C; out.push([ax + 0.3, az + 0.3, bx - 0.3, bz - 0.3]); return; }
      const m = PROP_MARGIN[p.type] ?? 0.28;
      out.push([x0 + m, z0 + m, x1 - m, z1 - m]);
    }
  },
  _jambs(x, z, out, w) {
    const x0 = x * C, z0 = z * C, x1 = x0 + C, z1 = z0 + C;
    if (this.axis(x, z) === 'z') { out.push([x0, z0, x0 + w, z1]); out.push([x1 - w, z0, x1, z1]); }
    else { out.push([x0, z0, x1, z0 + w]); out.push([x0, z1 - w, x1, z1]); }
  },
  _wallBox(x, z, fx, fz, d, out) { // box of depth d against the wall opposite facing dir
    const x0 = x * C, z0 = z * C, x1 = x0 + C, z1 = z0 + C;
    if (fx > 0) out.push([x0, z0 + 0.4, x0 + d, z1 - 0.4]);
    else if (fx < 0) out.push([x1 - d, z0 + 0.4, x1, z1 - 0.4]);
    else if (fz > 0) out.push([x0 + 0.4, z0, x1 - 0.4, z0 + d]);
    else out.push([x0 + 0.4, z1 - d, x1 - 0.4, z1]);
  },
  // direction a wall-mounted prop faces (away from the wall)
  facing(x, z) {
    const open = t => t === FLOOR || t === RAMP || t === DOOR;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dz] of dirs) if (this.t(x - dx, z - dz) === WALL && open(this.t(x + dx, z + dz))) return [dx, dz];
    for (const [dx, dz] of dirs) if (this.t(x - dx, z - dz) === WALL) return [dx, dz];
    for (const [dx, dz] of dirs) if (open(this.t(x + dx, z + dz))) return [dx, dz];
    return [0, 1];
  },
  collide(p, r) { // p {x,z}; pushes out of boxes, 2 passes
    const out = [];
    for (let pass = 0; pass < 2; pass++) {
      const cx = Math.floor(p.x / C), cz = Math.floor(p.z / C);
      out.length = 0;
      for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) this.boxes(x, z, out);
      for (const b of out) {
        const qx = Math.max(b[0], Math.min(p.x, b[2])), qz = Math.max(b[1], Math.min(p.z, b[3]));
        let dx = p.x - qx, dz = p.z - qz; const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
          else { // centre inside box: push out along smallest axis
            const l = p.x - b[0], rr = b[2] - p.x, u = p.z - b[1], dd = b[3] - p.z, m = Math.min(l, rr, u, dd);
            if (m === l) p.x = b[0] - r; else if (m === rr) p.x = b[2] + r; else if (m === u) p.z = b[1] - r; else p.z = b[3] + r;
          }
        }
      }
    }
  },
  // monster navigation
  nav(x, z) {
    const t = this.t(x, z);
    if (t === FLOOR || t === RAMP) { const zz = this.zoneOf(x, z); return !!zz && zz.kind !== 'exit'; }
    if (t === DOOR) { const d = this.doors[this.doorIdx[z * W + x]]; return d.type === 'D' || (this.doorOpen[d.id] && d.type !== 'G' && d.type !== 'C'); }
    if (t === SECRET) return !!this.secretOpen[this.secIdx[z * W + x]];
    return false;
  },
  path(sx, sz, tx, tz, maxIter = 5000) {
    if (!this.nav(tx, tz)) { // nearest navigable neighbour
      let best = null, bd = 1e9;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (this.nav(tx + dx, tz + dz)) { const d = Math.hypot(tx + dx - sx, tz + dz - sz); if (d < bd) { bd = d; best = [tx + dx, tz + dz]; } }
      if (!best) return null; [tx, tz] = best;
    }
    if (sx === tx && sz === tz) return [[tx, tz]];
    const N = W * H, gs = this._gs || (this._gs = new Float32Array(N)), came = this._came || (this._came = new Int32Array(N)), stamp = this._st || (this._st = new Uint32Array(N));
    this._sn = (this._sn || 0) + 1; const sn = this._sn;
    const heap = [], hf = [];
    const push = (i, f) => { heap.push(i); hf.push(f); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; [hf[p], hf[k]] = [hf[k], hf[p]]; k = p; } };
    const pop = () => { const top = heap[0]; const li = heap.pop(), lf = hf.pop(); if (heap.length) { heap[0] = li; hf[0] = lf; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && hf[l] < hf[m]) m = l; if (r < heap.length && hf[r] < hf[m]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [hf[m], hf[k]] = [hf[k], hf[m]]; k = m; } } return top; };
    const hfn = (x, z) => { const dx = Math.abs(x - tx), dz = Math.abs(z - tz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const s = sz * W + sx, tgt = tz * W + tx;
    stamp[s] = sn; gs[s] = 0; came[s] = -1; push(s, hfn(sx, sz));
    const closed = this._cl || (this._cl = new Uint32Array(N));
    let it = 0;
    while (heap.length && it++ < maxIter) {
      const cur = pop(); if (cur === tgt) break;
      if (closed[cur] === sn) continue; closed[cur] = sn;
      const cx = cur % W, cz = (cur / W) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx, nz = cz + dz; if (!this.nav(nx, nz)) continue;
        if (dx && dz && (!this.nav(cx + dx, cz) || !this.nav(cx, cz + dz))) continue;
        // don't cut diagonally through door cells
        if (dx && dz && (this.t(nx, nz) === DOOR || this.t(cx, cz) === DOOR)) continue;
        const ni = nz * W + nx, ng = gs[cur] + (dx && dz ? 1.414 : 1);
        if (stamp[ni] !== sn || ng < gs[ni]) { stamp[ni] = sn; gs[ni] = ng; came[ni] = cur; push(ni, ng + hfn(nx, nz)); }
      }
    }
    if (stamp[tgt] !== sn) return null;
    this.lastPathCost = gs[tgt];
    const out = []; let c = tgt;
    while (c !== s && c >= 0) { out.push([c % W, (c / W) | 0]); c = came[c]; }
    return out.reverse();
  },
  randomNavCell(R, near, rmin, rmax) {
    for (let i = 0; i < 200; i++) {
      let x, z;
      if (near) { const a = R() * 6.283, d = rmin + R() * (rmax - rmin); x = Math.floor((near.x + Math.cos(a) * d) / C); z = Math.floor((near.z + Math.sin(a) * d) / C); }
      else { x = Math.floor(R() * W); z = Math.floor(R() * H); }
      if (this.inb(x, z) && this.nav(x, z) && this.t(x, z) !== DOOR) return [x, z];
    }
    return null;
  },
  inExit(wx, wz) { const zz = this.zoneAt(wx, wz); return zz && zz.kind === 'exit' ? zz.exit : null; },
};
// wall-mounted props: collision depth from the wall
const WALL_PROPS = { locker: 0.75, valve: 0.6, breaker: 0.75, panel: 0.75, vending: 0.9, washer: 0.8, dock: 0.8, fids: 0.35 };
const PROP_MARGIN = { tank: 0.1, bench: 0.6, plant: 0.68, pillar: 0.62, tube: 0.32, table: 0.42, pc: 0.3, sdesk: 0.45, server: 0.5, stack: 0.3, belt: 0.12 };
