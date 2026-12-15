// Level definitions for Senja Twins: each scene, its clock, and where its
// differences hide. Coordinates live in the 600x450 panel space both
// pictures share, so a click on either twin maps to the same spot.
export const PANEL_W = 600;
export const PANEL_H = 450;

export const LEVELS = [
  {
    id: "pasar-senja",
    name: "Pasar Senja",
    subtitle: "Dusk market, just before the lamps take over",
    difficulty: "Gentle",
    seconds: 150,
    hints: 3,
    diffs: [
      { id: "moon", x: 514, y: 56, r: 30, label: "The moon changed its phase" },
      { id: "kite", x: 122, y: 80, r: 34, label: "A kite slipped away" },
      { id: "sign", x: 300, y: 126, r: 28, label: "The market sign swapped its emblem" },
      { id: "awning", x: 112, y: 202, r: 38, label: "One awning was re-dyed" },
      { id: "lantern", x: 466, y: 176, r: 30, label: "A lantern glows a different colour" },
      { id: "balloons", x: 546, y: 248, r: 36, label: "The balloon bunch lost one" },
      { id: "cat", x: 202, y: 364, r: 34, label: "The crate cat is not the same cat" },
      { id: "jars", x: 308, y: 284, r: 34, label: "A jar on the shelf went missing" },
    ],
  },
  {
    id: "pelabuhan-fajar",
    name: "Pelabuhan Fajar",
    subtitle: "Dawn harbour, boats waking up",
    difficulty: "Steady",
    seconds: 165,
    hints: 3,
    diffs: [
      { id: "gull", x: 118, y: 78, r: 32, label: "A gull left the flock" },
      { id: "lamp", x: 522, y: 94, r: 28, label: "The lighthouse lamp went dark" },
      { id: "lighthouse", x: 522, y: 196, r: 36, label: "The lighthouse was repainted" },
      { id: "sail", x: 238, y: 206, r: 38, label: "The big sail changed its emblem" },
      { id: "flag", x: 344, y: 146, r: 28, label: "A pennant changed colour" },
      { id: "buoy", x: 88, y: 356, r: 30, label: "The buoy was swapped" },
      { id: "hull", x: 248, y: 332, r: 36, label: "The hull stripe moved" },
      { id: "barrels", x: 452, y: 376, r: 36, label: "A barrel rolled away" },
    ],
  },
  {
    id: "rumah-kaca",
    name: "Rumah Kaca",
    subtitle: "The glasshouse at golden hour",
    difficulty: "Tricky",
    seconds: 180,
    hints: 2,
    diffs: [
      { id: "clock", x: 300, y: 78, r: 30, label: "The glasshouse clock tells another time" },
      { id: "butterfly", x: 138, y: 112, r: 30, label: "A butterfly changed its wings" },
      { id: "planter", x: 472, y: 104, r: 34, label: "The hanging planter bloomed differently" },
      { id: "bird", x: 524, y: 196, r: 30, label: "The branch bird changed its coat" },
      { id: "sunflower", x: 252, y: 228, r: 36, label: "The tall sunflower's face changed" },
      { id: "snail", x: 338, y: 304, r: 30, label: "A snail wandered off its leaf" },
      { id: "can", x: 96, y: 366, r: 34, label: "The watering can was repainted" },
      { id: "pot", x: 434, y: 372, r: 34, label: "A flowerpot lost its stripe" },
      { id: "mushrooms", x: 196, y: 400, r: 32, label: "One mushroom fewer by the path" },
    ],
  },
];
