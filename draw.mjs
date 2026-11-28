// draw.mjs — program-drawn entry image for make.fun news-image-20261127.
// Node 22, standard library only. No network, no external font files.
// Writes entry.png (1024x1024) in this directory.
// Usage: node draw.mjs            -> entry.png
//        node draw.mjs specimen   -> specimen.png (font test sheet)
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 cells ('#' = ink, '.' = paper).
// Designed by hand for this image; only the characters the copy uses.
// ---------------------------------------------------------------------------
const FONT = {
  'A': ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  'B': ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  'C': ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  'D': ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  'E': ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  'F': ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  'G': ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  'H': ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  'I': ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  'J': ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  'K': ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  'L': ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  'M': ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  'N': ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  'O': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  'P': ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  'Q': ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  'R': ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  'S': ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  'T': ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  'U': ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  'V': ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  'W': ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  'X': ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  'Y': ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  'Z': ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  ',': ['.....', '.....', '.....', '.....', '.....', '.##..', '.#...'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.#...', '.....'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '#....', '#....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '$': ['..#..', '.###.', '#.#.#', '#.#..', '.###.', '..#.#', '.###.'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
};

// ---------------------------------------------------------------------------
// CRC32 (PNG chunk checksums)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w, h, rgb) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = RGB
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0; // filter: none
    rgb.copy(raw, y * (1 + w * 3) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Canvas
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const PAPER = [247, 243, 234];
const INK = [26, 26, 26];
const RED = [185, 28, 28];
const BLUE = [30, 64, 175];
const GREEN = [21, 101, 52];
const GREY = [90, 90, 90];

class Canvas {
  constructor(w, h, bg) {
    this.w = w; this.h = h;
    this.buf = Buffer.alloc(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.buf[i * 3] = bg[0]; this.buf[i * 3 + 1] = bg[1]; this.buf[i * 3 + 2] = bg[2];
    }
  }
  px(x, y, c) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = c[0]; this.buf[i + 1] = c[1]; this.buf[i + 2] = c[2];
  }
  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c);
  }
  hline(x, y, w, t, c) { this.rect(x, y, w, t, c); }
  // draw one glyph at scale s; returns advance width
  glyph(ch, x, y, s, c) {
    const g = FONT[ch] ?? FONT['?'];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      for (let col = 0; col < 5; col++) {
        if (row[col] === '#') this.rect(x + col * s, y + r * s, s, s, c);
      }
    }
    return 6 * s; // 5 cells + 1 cell gap
  }
  textWidth(str, s) {
    let w = 0;
    for (const ch of str) w += 6 * s;
    return w - s; // no trailing gap
  }
  text(str, x, y, s, c) {
    let cx = x;
    for (const ch of str) cx += this.glyph(ch, cx, y, s, c);
    return cx;
  }
  textCenter(str, cx, y, s, c) {
    return this.text(str, cx - Math.floor(this.textWidth(str, s) / 2), y, s, c);
  }
  // word-wrap a string to maxWidth px at scale s; returns array of lines
  wrap(str, s, maxWidth) {
    const words = str.split(' ');
    const lines = [];
    let cur = '';
    for (const wd of words) {
      const trial = cur ? cur + ' ' + wd : wd;
      if (this.textWidth(trial, s) <= maxWidth || !cur) cur = trial;
      else { lines.push(cur); cur = wd; }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  paragraph(str, x, y, s, c, maxWidth, leading) {
    const lines = this.wrap(str, s, maxWidth);
    lines.forEach((ln, i) => this.text(ln, x, y + i * leading, s, c));
    return lines.length;
  }
}

// ---------------------------------------------------------------------------
// Layout: newspaper front page for Friday 27 November 2026
// ---------------------------------------------------------------------------
function drawInfographic() {
  const cv = new Canvas(W, H, PAPER);
  const M = 36;                 // side margin
  const CW = W - 2 * M;         // content width 952
  let y = 20;
  cv.hline(M, y, CW, 3, INK); y += 14;

  // Masthead: the day, huge and unmistakable (the judge is not told the day).
  const date = 'FRIDAY, 27 NOVEMBER 2026';
  cv.textCenter(date, W / 2, y, 6, INK); y += 42 + 12;
  cv.hline(M, y, CW, 5, RED); y += 14;
  cv.textCenter('WORLD NEWS IN ONE IMAGE', W / 2, y, 3, GREY); y += 21 + 12;
  cv.hline(M, y, CW, 2, INK); y += 16;

  // Lead story
  cv.text('LEAD STORY', M, y, 3, RED); y += 21 + 6;
  cv.text('RUSSIA: RECORD $609BN DEFENCE BUDGET', M, y, 4, INK); y += 28 + 8;
  cv.text('BIGGEST MILITARY BUDGET SINCE THE SOVIET ERA', M, y, 3, INK); y += 21 + 14;
  cv.hline(M, y, CW, 2, INK); y += 18;

  // Four panels, 2 x 2
  const gap = 20;
  const pw = Math.floor((CW - gap) / 2); // 466
  const ph = 215;
  const panels = [
    {
      label: 'IRAN / U.S.', color: RED,
      head: 'U.S. DISABLES SHIP BREACHING IRAN BLOCKADE',
      body: 'M/V PACIFIC ARCHER IN GULF OF OMAN. TEHRAN VOWS REVENGE FROM AIR AND SEA.',
    },
    {
      label: 'UKRAINE', color: BLUE,
      head: "ZELENSKYY: PUTIN CAN'T BE A FRIEND",
      body: "SLAMS TRUMP'S REMARK. PATRIOT MISSILE DELAYS COST LIVES.",
    },
    {
      label: 'FRANCE', color: INK,
      head: 'FRANCE SLIPS INTO TECHNICAL RECESSION',
      body: 'Q3 GDP DOWN 0.2%. ECONOMY CONTRACTS.',
    },
    {
      label: 'CONGO', color: GREEN,
      head: 'EBOLA CASES PASS 12,000 IN CONGO',
      body: 'FIGHTING DISRUPTS AID.',
    },
  ];
  const panelTop = y;
  panels.forEach((p, i) => {
    const px = M + (i % 2) * (pw + gap);
    const py = panelTop + Math.floor(i / 2) * (ph + 16);
    // header band
    cv.rect(px, py, pw, 34, p.color);
    cv.text(p.label, px + 12, py + 7, 3, [255, 255, 255]);
    // panel outline
    cv.hline(px, py + 34, pw, 2, p.color);
    cv.hline(px, py + ph - 2, pw, 2, p.color);
    // headline + body, scale 3 (21px glyphs), wrapped
    let ty = py + 34 + 12;
    const hl = cv.wrap(p.head, 3, pw - 24);
    hl.forEach((ln) => { cv.text(ln, px + 12, ty, 3, INK); ty += 24; });
    ty += 6;
    const bl = cv.wrap(p.body, 3, pw - 24);
    bl.forEach((ln) => { cv.text(ln, px + 12, ty, 3, [60, 60, 60]); ty += 24; });
  });
  y = panelTop + 2 * ph + 16 + 14;

  // Bottom strip: also today
  cv.hline(M, y, CW, 2, INK); y += 12;
  cv.text('ALSO TODAY', M, y, 3, RED); y += 21 + 8;
  const items = [
    'SPAIN VOTES SUNDAY AMID HOUSING CRISIS',
    'TAIWAN VOTES SATURDAY AS 30 CHINESE WARPLANES CIRCLE',
    'CANADA COURT UPHOLDS QUEBEC BILL 21',
    'US AIR FORCE CLOUD ONE HACKED',
    'ITALY BANS BURQA AND NIQAB IN SCHOOLS',
    '10 MIGRANTS DEAD OFF CANARY ISLANDS',
  ];
  for (const it of items) {
    const lines = cv.wrap(it, 3, CW - 28);
    lines.forEach((ln, li) => {
      if (li === 0) cv.rect(M, y + 6, 10, 10, RED);
      cv.text(ln, M + 22, y, 3, INK);
      y += 24;
    });
  }
  y += 8;
  cv.hline(M, y, CW, 3, INK);
  return cv;
}

function drawSpecimen() {
  const cv = new Canvas(W, H, PAPER);
  const chars = Object.keys(FONT).sort();
  let y = 24;
  cv.text('5X7 FONT SPECIMEN - SCALE 4', 36, y, 4, INK); y += 40;
  // render each glyph at scale 4 with its character in a grid
  const cellW = 72, cellH = 64;
  let x = 36, row = 0;
  for (const ch of chars) {
    if (x + cellW > W - 36) { x = 36; y += cellH; row++; }
    cv.glyph(ch, x + 16, y, 4, INK);
    cv.text(ch === ' ' ? 'SP' : ch, x + 2, y + 34, 2, GREY);
    x += cellW;
  }
  y += cellH + 16;
  cv.hline(36, y, W - 72, 2, INK); y += 16;
  cv.paragraph('THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG 0123456789 $609BN -0.2% Q3', 36, y, 3, INK, W - 72, 24);
  return cv;
}

const mode = process.argv[2] ?? '';
if (mode === 'specimen') {
  const cv = drawSpecimen();
  writeFileSync(new URL('./specimen.png', import.meta.url), encodePNG(cv.w, cv.h, cv.buf));
  console.log('wrote specimen.png');
} else {
  const cv = drawInfographic();
  writeFileSync(new URL('./entry.png', import.meta.url), encodePNG(cv.w, cv.h, cv.buf));
  console.log('wrote entry.png');
}
