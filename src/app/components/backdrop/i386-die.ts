/**
 * Draws the die of the original 1.5 µm Intel 80386 (i386), in units of 1/2000 of its width.
 *
 * The layout was measured by eye from Ken Shirriff's labelled die photos (righto.com), and
 * everything here is an original drawing. The blocks, bond pads, and row counts follow the
 * real chip; the individual transistors, small wires, and ROM contents are made up.
 */
export const DIE_WIDTH = 2000;
export const DIE_HEIGHT = 2135;

const TAU = Math.PI * 2;

/** Buses between the blocks */
const ROUTES: { lines: number; path: [number, number][] }[] = [
  {
    lines: 8,
    path: [
      [1860, 385], [1860, 528], [1034, 528], [1034, 466], [606, 466], [606, 640],
      [594, 640],
    ],
  },
  {
    lines: 4,
    path: [
      [594, 745], [646, 745], [646, 788], [1056, 788], [1056, 538], [1300, 538],
      [1300, 553],
    ],
  },
  {
    lines: 10,
    path: [
      [1350, 1066], [1350, 1082], [1052, 1082], [1052, 1400], [1186, 1400], [1186, 1440],
    ],
  },
  { lines: 6, path: [[1342, 1474], [1436, 1474], [1436, 1390], [1494, 1390], [1494, 1417]] },
  {
    lines: 10,
    path: [
      [1458, 1900], [1449, 1900], [1449, 2078], [960, 2078], [960, 1862], [572, 1862],
      [572, 1700], [553, 1700],
    ],
  },
  {
    lines: 8,
    path: [
      [568, 1330], [594, 1330], [594, 1090], [624, 1090], [624, 460], [600, 460],
      [600, 400], [590, 400],
    ],
  },
  { lines: 8, path: [[483, 250], [560, 250], [560, 98], [1660, 98], [1660, 168]] },
  { lines: 5, path: [[1735, 1078], [1712, 1078], [1712, 1330]] },
  {
    lines: 6,
    path: [
      [1043, 980], [1060, 980], [1060, 480], [1190, 480], [1190, 130], [1240, 130],
      [1240, 250],
    ],
  },
  { lines: 6, path: [[1015, 1590], [996, 1590], [996, 1180], [1026, 1180], [1026, 1164]] },
  {
    lines: 5,
    path: [
      [770, 1970], [785, 1970], [785, 1835], [990, 1835], [990, 1700], [1015, 1700],
    ],
  },
  { lines: 5, path: [[1882, 1500], [1898, 1500], [1898, 640], [1840, 640]] },
];

/** Bond pad positions along each edge */
const PADS = {
  top: [
    440, 470, 511, 566, 600, 641, 684, 733, 780, 829, 878, 962, 994, 1040, 1135, 1180,
    1230, 1275, 1322, 1370, 1418, 1465, 1505, 1545, 1593, 1642, 1690, 1740, 1788, 1835,
    1880, 1925, 1960,
  ],
  left: [
    107, 160, 213, 267, 320, 373, 427, 480, 533, 580, 666, 700, 747, 800, 854, 907, 960,
    1014, 1110, 1147, 1200, 1253, 1305, 1357, 1408, 1460, 1512, 1565, 1598, 1650, 1703,
    1755, 1807, 1858, 1912, 1963, 2013, 2065,
  ],
  right: [
    65, 115, 190, 243, 290, 345, 398, 475, 525, 560, 610, 660, 705, 750, 795, 845, 890,
    930, 970, 1145, 1177, 1228, 1275, 1307, 1350, 1402, 1448, 1495, 1545, 1575, 1625,
    1672, 1720, 1767, 1815, 1860, 1912, 1957, 2003, 2052, 2100,
  ],
  bottom: [
    32, 62, 118, 145, 190, 812, 842, 893, 1042, 1075, 1168, 1215, 1267, 1314, 1372, 1410,
  ],
};

/** Repeatable random numbers, so the chip looks the same on every visit */
function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws the chip. Red holds the transistors and green holds the metal wiring. */
export function drawI386Die(width: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((DIE_HEIGHT * width) / DIE_WIDTH);
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const random = seededRandom(386);

  ctx.scale(width / DIE_WIDTH, width / DIE_WIDTH);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, DIE_WIDTH, DIE_HEIGHT);
  ctx.globalCompositeOperation = 'lighter';

  // --- Drawing tools ---

  const transistors = (level: number) => {
    ctx.fillStyle = `rgb(${level}, 0, 0)`;
  };
  const metal = (level: number) => {
    ctx.strokeStyle = ctx.fillStyle = `rgb(0, ${level}, 0)`;
  };
  const line = (...points: number[]) => {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.stroke();
  };
  const clear = (x: number, y: number, x2: number, y2: number) => {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 3, y - 3, x2 - x + 6, y2 - y + 6);
    ctx.globalCompositeOperation = 'lighter';
  };
  const frame = (x: number, y: number, x2: number, y2: number, level = 90) => {
    metal(level);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x - 4, y - 4, x2 - x + 8, y2 - y + 8);
  };

  /** Bit slices: every column of a row repeats the same small layout, as on the chip */
  const bits = (
    x: number, y: number, x2: number, y2: number,
    rows: number, cols = 32, level = 170, gap = 0.12,
  ) => {
    clear(x, y, x2, y2);
    const colWidth = (x2 - x) / cols;
    const rowHeight = (y2 - y) / rows;
    for (let row = 0; row < rows; row++) {
      const top = y + row * rowHeight;
      const height = rowHeight * (1 - gap);
      transistors((level * 0.22) | 0);
      ctx.fillRect(x, top, x2 - x, height);

      const count = 3 + Math.round(height / 7);
      const parts = Array.from({ length: count }, () => ({
        left: 0.08 + random() * 0.55,
        top: random() * 0.86,
        width: 0.15 + random() * 0.4,
        height: Math.max(1.6, height * (0.05 + random() * 0.13)),
        level: (level * (0.45 + random() * 0.55)) | 0,
      }));
      for (const part of parts) {
        transistors(part.level);
        ctx.beginPath();
        for (let col = 0; col < cols; col++) {
          ctx.rect(
            x + (col + part.left) * colWidth,
            top + part.top * height,
            part.width * colWidth,
            Math.min(part.height, height - part.top * height),
          );
        }
        ctx.fill();
      }

      metal(46);
      ctx.beginPath();
      for (let col = 0; col < cols; col++) {
        ctx.rect(x + (col + 0.86) * colWidth, top, Math.max(0.8, colWidth * 0.07), rowHeight);
      }
      ctx.fill();
    }
  };

  /** Standard cells: uneven rows of gates with wiring channels between them */
  const gates = (
    x: number, y: number, x2: number, y2: number,
    rows: number, vertical = false, level = 190,
  ) => {
    clear(x, y, x2, y2);
    const length = vertical ? y2 - y : x2 - x;
    const pitch = (vertical ? x2 - x : y2 - y) / rows;
    const put = (along: number, across: number, l: number, h: number) =>
      vertical
        ? ctx.fillRect(x + across, y + along, h, l)
        : ctx.fillRect(x + along, y + across, l, h);

    for (let row = 0; row < rows; row++) {
      const top = row * pitch;
      const height = pitch * 0.46;
      transistors((level * 0.22) | 0);
      put(0, top, length, height);

      for (let along = 0; along < length; ) {
        const size = 3 + random() * 9;
        const visible = Math.min(size - 1.2, length - along);
        if (random() < 0.93) {
          transistors((level * (0.35 + random() * 0.65)) | 0);
          put(along, top + random() * height * 0.12, visible, height * (0.36 + random() * 0.1));
          transistors((level * (0.35 + random() * 0.65)) | 0);
          put(along, top + height * 0.55, visible, height * (0.3 + random() * 0.14));
        }
        along += size;
      }

      metal(80);
      for (let i = 0; i < (length * pitch) / 70; i++) {
        const along = random() * length;
        const size = Math.min(10 + random() * random() * length * 0.6, length - along);
        put(along, top + height + random() * (pitch - height), size, 0.9);
      }
      for (let i = 0; i < length / 11; i++) {
        put(random() * length, top + random() * pitch * 0.4, 0.9, pitch * (0.4 + random() * 0.7));
      }
    }
  };

  /** Dense arrays, such as the decoder's logic arrays and small ROMs */
  const array = (
    x: number, y: number, x2: number, y2: number,
    cols = 0, rows = 0, level = 150,
  ) => {
    clear(x, y, x2, y2);
    transistors((level * 0.35) | 0);
    ctx.fillRect(x, y, x2 - x, y2 - y);
    transistors(level);
    ctx.beginPath();
    for (let i = x; i < x2 - 1; i += 3.2) {
      for (let j = y; j < y2 - 1; j += 3.2) {
        if (random() < 0.42) ctx.rect(i, j, 1.9, 1.9);
      }
    }
    ctx.fill();

    metal(60);
    ctx.lineWidth = 0.9;
    for (let i = 1; i < cols; i++) {
      line(x + ((x2 - x) * i) / cols, y, x + ((x2 - x) * i) / cols, y2);
    }
    for (let i = 1; i < rows; i++) {
      line(x, y + ((y2 - y) * i) / rows, x2, y + ((y2 - y) * i) / rows);
    }
    frame(x, y, x2, y2, 70);
  };

  /** Wires that spread from one width (x to x2) to another (toX to toX2) */
  const fan = (
    x: number, x2: number, y: number, y2: number,
    toX: number, toX2: number, count: number,
  ) => {
    metal(75);
    ctx.lineWidth = 0.9;
    for (let i = 0; i < count; i++) {
      const start = x + ((x2 - x) * (i + 0.5)) / count;
      const end = toX + ((toX2 - toX) * (i + 0.5)) / count;
      const bend = y + (y2 - y) * (0.2 + 0.6 * Math.abs(i / count - 0.5) * 2);
      line(start, y, start, bend, end, bend, end, y2);
    }
  };

  /** A bond pad, with its driver circuit on the side it faces (dx, dy) */
  const pad = (x: number, y: number, dx: number, dy: number) => {
    metal(60);
    ctx.fillRect(x - 14, y - 14, 28, 28);
    metal(150);
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x - 14, y - 14, 28, 28);
    transistors(230);
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, TAU);
    ctx.fill();
    metal(120);
    ctx.lineWidth = 5;
    line(x + dx * 8, y + dy * 8, x + dx * 26, y + dy * 26);
    if (!dx && !dy) return;

    const [left, top, w, h] = dx
      ? [x + (dx > 0 ? 26 : -68), y - 20, 42, 40]
      : [x - 20, y + (dy > 0 ? 24 : -44), 40, dy > 0 ? 46 : 20];
    transistors(40);
    ctx.fillRect(left, top, w, h);
    for (let i = 0; i < 13; i++) {
      transistors((80 + random() * 130) | 0);
      ctx.fillRect(
        left + random() * w * 0.7,
        top + random() * (h - 4),
        4 + random() * w * 0.28,
        1.5 + random() * 4,
      );
    }
  };

  // --- Wiring ---

  // Loose wiring, which shows wherever no block covers it
  const insideX = (x: number) => Math.max(604, Math.min(1912, x));
  const insideY = (y: number) => Math.max(92, Math.min(2084, y));
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 520; i++) {
    const x = 610 + Math.floor((random() * 1290) / 9) * 9;
    const y = 96 + Math.floor((random() * 1980) / 9) * 9;
    const length = 40 + random() * random() * 420;
    const turn = 20 + random() * random() * 240;
    const wires = 2 + Math.floor(random() * 6);
    const vertical = random() < 0.5;
    const direction = random() < 0.5 ? -1 : 1;
    const side = random() < 0.5 ? -1 : 1;
    metal((34 + random() * 52) | 0);
    ctx.beginPath();
    for (let wire = 0; wire < wires; wire++) {
      const offset = wire * 2.9;
      const reach = direction * (length + offset * side);
      if (vertical) {
        ctx.moveTo(insideX(x + offset), insideY(y));
        ctx.lineTo(insideX(x + offset), insideY(y + reach));
        ctx.lineTo(insideX(x + side * turn), insideY(y + reach));
      } else {
        ctx.moveTo(insideX(x), insideY(y + offset));
        ctx.lineTo(insideX(x + reach), insideY(y + offset));
        ctx.lineTo(insideX(x + reach), insideY(y + side * turn));
      }
    }
    ctx.stroke();
  }

  // Buses and power rails
  for (const route of ROUTES) {
    for (let i = 0; i < route.lines; i++) {
      metal(i % 3 ? 92 : 130);
      ctx.lineWidth = 1;
      const shift = (i - route.lines / 2) * 2.7;
      line(...route.path.flatMap(([x, y]) => [x + shift, y + shift]));
    }
  }
  metal(34);
  for (const [x, y, x2, y2] of [
    [92, 98, 132, 2078], [600, 96, 614, 2070], [1000, 96, 1090, 1210], [1100, 520, 1900, 548],
    [1560, 560, 1582, 1100], [1895, 96, 1915, 2090], [560, 88, 1895, 100],
    [1100, 1076, 1900, 1092], [575, 1828, 985, 1846], [985, 1330, 1010, 2070],
    [1000, 1385, 1450, 1400],
  ]) {
    ctx.fillRect(x, y, x2 - x, y2 - y);
  }
  metal(62);
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 9; i++) {
    line(97 + i * 4, 100 + i * 3, 97 + i * 4, 2076);
    line(1006 + i * 9, 96, 1006 + i * 9, 790 + i * 40);
  }
  for (let i = 0; i < 7; i++) {
    line(1100, 1100 + i * 6, 1720, 1100 + i * 6);
    line(1898 + i * 2.4, 100, 1898 + i * 2.4, 2088);
    line(640, 1312 - i * 4.5, 1000, 1312 - i * 4.5);
  }
  metal(95);
  ctx.lineWidth = 2;
  ctx.strokeRect(7, 7, DIE_WIDTH - 14, DIE_HEIGHT - 14);

  // Bond pads and the chip's name
  for (const x of PADS.top) pad(x, 17, 0, x > 560 && x < 1900 ? 1 : 0);
  for (const x of PADS.bottom) pad(x, DIE_HEIGHT - 17, 0, x > 1100 ? -1 : 0);
  for (const y of PADS.left) pad(17, y, 1, 0);
  for (const y of PADS.right) pad(DIE_WIDTH - 17, y, -1, 0);
  ctx.font = '600 21px "Space Grotesk", sans-serif';
  ctx.textBaseline = 'middle';
  metal(210);
  ctx.fillText('80386', 222, 18);

  // --- Blocks: x, y, x2, y2, then rows and columns ---
  // Left column: address and data paths, 32 bits wide
  bits(98, 75, 408, 175, 8, 32, 150);
  bits(418, 82, 466, 175, 4, 4);
  bits(98, 209, 483, 262, 4, 32, 150);
  bits(98, 268, 483, 303, 1, 48);
  array(500, 215, 540, 300);
  frame(98, 75, 483, 303);
  bits(141, 342, 590, 380, 1);
  bits(300, 384, 590, 406, 1, 20);
  bits(141, 412, 590, 453, 1);
  bits(141, 487, 594, 536, 1);
  bits(141, 541, 594, 606, 2);
  bits(141, 612, 594, 700, 4, 32, 190);
  fan(141, 594, 702, 764, 141, 594, 64);
  bits(141, 766, 594, 790, 1, 64);
  frame(141, 487, 594, 790, 110);
  bits(141, 800, 611, 840, 2, 32, 200);
  bits(141, 846, 611, 1046, 10, 32, 160);
  for (let i = 0; i < 9; i++) bits(230 + i * 42, 1056, 256 + i * 42, 1078, 1, 4);
  bits(141, 1093, 588, 1168, 2);
  bits(141, 1187, 588, 1220, 1);
  bits(141, 1227, 588, 1243, 1, 64);
  for (const [y, y2, rows] of [
    [1247, 1277, 1], [1290, 1345, 2], [1347, 1377, 1],
    [1390, 1510, 4], [1535, 1613, 3], [1630, 1690, 2],
  ]) {
    for (const [x, x2, cols] of [[141, 346, 16], [354, 454, 8], [462, 568, 8]]) {
      bits(x, y, x2, y2, rows, cols);
    }
  }
  fan(141, 553, 1692, 1726, 141, 532, 44);
  bits(141, 1727, 540, 1747, 1);

  // Barrel shifter: a 32 × 8 crossbar crossed by diagonal control lines
  transistors(44);
  ctx.fillRect(141, 1753, 391, 52);
  transistors(170);
  ctx.beginPath();
  for (let col = 0; col < 37; col++) {
    for (let row = 0; row < 8; row++) ctx.rect(143 + col * 10.5, 1755 + row * 6.3, 5.5, 3);
  }
  ctx.fill();
  metal(120);
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const x = 141 + i * 21.7;
    line(x, 1753, Math.min(532, x + 86), 1805);
  }
  bits(141, 1810, 532, 1847, 1, 37);
  fan(141, 532, 1848, 1860, 141, 553, 32);

  // Register file: shuffle network, then 1 + 4 + 3 + 4 rows, 10 double-density registers, and
  // 8 half-width ones
  bits(141, 1861, 553, 1905, 1, 32, 200);
  for (const [y, y2, rows] of [
    [1910, 1916, 1], [1918, 1944, 4], [1946, 1966, 3], [1968, 1996, 4], [1998, 2068, 5],
  ]) {
    bits(141, y, 553, y2, rows, 32, 185, 0.2);
  }
  bits(346, 2070, 553, 2107, 4, 16, 185, 0.2);
  frame(141, 1861, 553, 2068, 110);

  // Paging, prefetch control, and segment units
  gates(620, 139, 776, 438, 11);
  gates(812, 139, 935, 300, 6);
  gates(812, 310, 1000, 438, 5);
  array(947, 139, 1052, 255, 6, 4);
  gates(669, 500, 840, 770, 9);
  array(883, 515, 1000, 620, 4, 5);
  gates(872, 640, 1000, 690, 2);
  array(872, 715, 985, 758, 5, 1);
  gates(690, 843, 776, 1190, 13);
  gates(786, 925, 1000, 1190, 10);
  array(829, 833, 915, 918, 3, 3);
  gates(925, 833, 1000, 918, 3);
  gates(1015, 800, 1043, 1164, 1, true);
  array(683, 1225, 765, 1300, 1, 3);
  array(787, 1200, 860, 1295, 4, 3);
  gates(872, 1200, 985, 1300, 4);

  // Data unit control
  gates(585, 1235, 670, 1325, 4);
  gates(605, 1355, 682, 1505, 6);
  array(720, 1355, 755, 1430, 2, 1);
  array(768, 1360, 860, 1450, 5, 5);
  gates(865, 1355, 925, 1500, 5);
  gates(700, 1455, 860, 1500, 2);
  gates(604, 1535, 940, 1675, 6);
  gates(765, 1740, 940, 1822, 3);
  gates(600, 1690, 740, 1822, 5);
  array(580, 1870, 625, 1925, 3, 1);
  gates(580, 1935, 625, 2080, 4);
  array(637, 1860, 680, 1910, 2, 1);
  gates(637, 1920, 680, 2080, 5);
  array(687, 1932, 730, 2080, 3, 7);
  gates(743, 1853, 771, 2080, 1, true);
  array(793, 1875, 855, 1920, 6, 1);
  gates(862, 1870, 925, 1920, 3);
  gates(810, 1945, 915, 2050, 4);

  // Bus interface unit
  gates(1108, 140, 1185, 400, 3, true);
  array(1125, 430, 1172, 478, 3, 2);
  metal(100);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 19; i++) ctx.strokeRect(1068, 140 + i * 17, 15, 13);
  array(1250, 158, 1297, 238, 3, 2);
  gates(1305, 150, 1430, 238, 5, true);
  array(1243, 243, 1300, 275, 5, 1);
  array(1305, 250, 1370, 330, 4, 3);
  gates(1232, 282, 1296, 375, 4);
  gates(1380, 250, 1440, 390, 3, true);
  gates(1207, 402, 1430, 515, 7, true);
  fan(1475, 1860, 102, 166, 1470, 1865, 48);
  bits(1470, 168, 1865, 212, 1);
  bits(1470, 217, 1865, 262, 1);
  fan(1470, 1865, 264, 303, 1470, 1865, 64);
  bits(1470, 305, 1865, 342, 1);
  bits(1470, 347, 1865, 385, 1);
  fan(1470, 1865, 387, 440, 1500, 1840, 40);
  gates(1605, 475, 1825, 575, 7, true);

  // Instruction decoder: three PLAs
  bits(1103, 553, 1495, 615, 2, 37, 200);
  gates(1500, 585, 1570, 618, 1);
  gates(1118, 640, 1285, 672, 1);
  gates(1312, 640, 1545, 676, 1);
  array(1120, 685, 1205, 735, 10, 1);
  array(1130, 745, 1215, 1065, 2, 1);
  array(1312, 685, 1370, 735, 7, 1);
  array(1322, 740, 1395, 1065, 2, 1);
  array(1485, 685, 1545, 735, 7, 1);
  array(1465, 740, 1545, 1065, 3, 1);
  for (const [x, x2] of [[1222, 1285], [1402, 1458]]) {
    bits(x, 745, x2, 1065, 20, 4, 190);
    frame(x, 745, x2, 1065, 70);
  }

  // Protection test unit
  gates(1595, 640, 1840, 662, 1);
  gates(1585, 735, 1662, 1065, 10);
  gates(1690, 690, 1730, 780, 3);
  bits(1735, 690, 1840, 735, 2, 12);
  array(1735, 742, 1835, 782, 8, 1);
  array(1735, 790, 1835, 1066, 3, 1);
  bits(1690, 800, 1728, 1060, 14, 3);
  array(1845, 986, 1890, 1066, 2, 1);
  array(1742, 1112, 1800, 1205, 2, 1);
  array(1812, 1112, 1870, 1205, 2, 1);
  gates(1760, 1230, 1890, 1256, 1);

  // Logic between the decoder and the control unit
  gates(1085, 1130, 1165, 1185, 2);
  array(1180, 1137, 1250, 1185, 5, 2);
  gates(1290, 1135, 1430, 1185, 2);
  array(1087, 1228, 1165, 1290, 3, 2);
  gates(1195, 1225, 1430, 1290, 2);
  gates(1440, 1195, 1575, 1250, 2);
  bits(1587, 1185, 1695, 1258, 2, 12);
  gates(1070, 1330, 1340, 1385, 2);

  // Control unit, laid out by early placement software
  bits(1030, 1440, 1342, 1507, 2, 38, 190);
  gates(1365, 1420, 1418, 1485, 3, true);
  gates(1015, 1535, 1130, 1640, 5);
  gates(1140, 1547, 1390, 1790, 7, true, 210);
  gates(1150, 1815, 1390, 2070, 7, true, 210);
  array(1035, 1678, 1085, 1745, 3, 2);
  gates(1000, 1762, 1130, 1845, 3);
  gates(985, 1870, 1130, 2065, 6);
  gates(1400, 1515, 1445, 1640, 4);
  array(1412, 1655, 1447, 1718, 3, 1);
  array(1400, 1832, 1437, 1890, 3, 1);
  array(1400, 1915, 1437, 2000, 3, 1);
  gates(1400, 2020, 1445, 2070, 2);
  bits(1470, 1275, 1565, 1325, 1, 10);
  bits(1655, 1275, 1695, 1335, 1, 4);
  gates(1495, 1335, 1535, 1390, 2);
  bits(1540, 1330, 1820, 1397, 2, 12, 200);
  bits(1828, 1327, 1882, 1375, 2, 5);

  // Microcode ROM: one spot for each of its 2,560 × 37 = 94,720 bits (the pattern itself is
  // made up)
  bits(1465, 1417, 1523, 1480, 3, 8);
  bits(1458, 1492, 1489, 2113, 40, 2, 200);
  bits(1493, 1492, 1524, 2113, 80, 2, 180);
  bits(1527, 1417, 1882, 1490, 4, 74, 190);
  transistors(52);
  ctx.fillRect(1527, 1495, 355, 620);
  transistors(150);
  const spotX = 355 / 296;
  const spotY = 620 / 320;
  for (let row = 0; row < 320; row++) {
    ctx.beginPath();
    for (let col = 0; col < 296; col++) {
      if (random() < 0.5) ctx.rect(1527 + col * spotX, 1495 + row * spotY, spotX * 0.8, spotY * 0.7);
    }
    ctx.fill();
  }
  metal(85);
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 19; i++) line(1527, 1495 + (i * 620) / 19, 1882, 1495 + (i * 620) / 19);
  frame(1527, 1417, 1882, 2115, 120);

  return canvas;
}
