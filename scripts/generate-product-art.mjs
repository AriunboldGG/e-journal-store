// Generates the neutral demo product drawings in public/products/.
// DEMO ASSETS: replace with real product photos before launch.
// Run: node scripts/generate-product-art.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const S = "#101A15"; // stroke
const L = "#F1F4F2"; // light face
const M = "#DCE3DE"; // mid face
const D = "#2B3631"; // dark part
const DD = "#1A2420";
const G = "#8BE04E"; // single green indicator
const W = 5;

const st = `stroke="${S}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${st}/>`;
const poly = (pts, f) => `<polygon points="${pts}" fill="${f}" ${st}/>`;
const path = (d, f = "none", extra = "") => `<path d="${d}" fill="${f}" ${st} ${extra}/>`;
const ell = (cx, cy, rx, ry, f) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${st}/>`;
const line = (x1, y1, x2, y2, c = S, w = W) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const shadow = (cx, cy, rx, ry = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#101A15" opacity="0.08"/>`;
const led = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="9" fill="${G}" stroke="${S}" stroke-width="3"/>`;
const bars = (x, y, widths, gap = 22, c = "#B9C4BD") => widths.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="8" rx="4" fill="${c}"/>`).join("");
const barcode = (x, y, h, scale = 1) => {
  const pattern = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 2];
  let cx = x, out = "";
  pattern.forEach((w, i) => { if (i % 2 === 0) out += `<rect x="${cx}" y="${y}" width="${w * 3 * scale}" height="${h}" fill="${S}"/>`; cx += w * 3 * scale + 2 * scale; });
  return out;
};

const svg = (body, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>\n`;

// --- Receipt printer, 80 mm -------------------------------------------------
function printer80({ receipt = false } = {}) {
  let b = shadow(400, 610, 230);
  // side face
  b += poly("560,330 610,300 610,560 560,600", M);
  // top lid
  b += poly("190,330 560,330 610,300 260,300", L);
  // front body
  b += rect(190, 330, 370, 270, 18, L);
  // lid seam and paper slot
  b += line(210, 405, 540, 405);
  b += rect(240, 372, 290, 16, 8, DD);
  if (receipt) {
    b += path("M260 380 L520 380 L520 150 Q520 120 490 128 L290 170 Q260 176 260 205 Z", "#FFFFFF");
    b += `<g transform="rotate(-8 390 250)">${bars(300, 190, [170, 120, 150, 90, 160])}</g>`;
    b += path("M260 205 L280 196 L300 207 L320 196 L340 207 L360 196 L380 207 L400 196 L420 207 L440 196 L460 207 L480 196 L500 207 L520 196", "none");
  } else {
    b += path("M265 380 L505 380 L500 330 L270 330 Z", "#FFFFFF");
  }
  // front panel
  b += rect(230, 470, 120, 70, 14, D);
  b += led(262, 505);
  b += `<circle cx="312" cy="505" r="14" fill="${M}" stroke="${S}" stroke-width="3"/>`;
  b += line(410, 560, 520, 560, "#B9C4BD", 6);
  return b;
}

// --- Portable printer, 58 mm ----------------------------------------------
function printer58() {
  let b = shadow(400, 600, 170);
  b += poly("540,300 575,280 575,555 540,585", M);
  b += rect(250, 300, 290, 285, 46, L);
  b += path("M282 300 Q290 268 330 266 L540 266 Q575 268 575 280 L540 300 Z", L);
  b += rect(290, 330, 210, 14, 7, DD);
  b += path("M305 337 L485 337 L480 230 L310 230 Z", "#FFFFFF");
  b += bars(330, 250, [110, 80, 120]);
  b += path("M310 230 L325 222 L340 231 L355 222 L370 231 L385 222 L400 231 L415 222 L430 231 L445 222 L460 231 L475 222 L480 230", "none");
  b += rect(300, 400, 190, 110, 22, D);
  b += led(335, 440);
  b += `<circle cx="385" cy="440" r="14" fill="${M}" stroke="${S}" stroke-width="3"/>`;
  b += bars(325, 475, [140], 0, "#56645D");
  // belt clip
  b += rect(575, 360, 30, 140, 12, D);
  return b;
}

// --- Label printer --------------------------------------------------------
function labelPrinter({ labels = false } = {}) {
  let b = shadow(400, 620, 220);
  b += poly("580,360 620,335 620,580 580,610", M);
  b += rect(200, 360, 380, 250, 22, L);
  // clear dome lid
  b += path("M200 372 Q200 200 390 196 Q580 200 580 372 Z", "#E6EEF8", 'fill-opacity="0.9"');
  b += path("M580 372 Q600 220 620 335", "none");
  // label roll seen through the lid
  b += ell(390, 300, 92, 72, "#FFFFFF");
  b += ell(390, 300, 36, 28, M);
  b += path("M250 250 Q300 215 350 212", "none", 'stroke-opacity="0.35"');
  // exit slot
  b += rect(240, 420, 300, 14, 7, DD);
  if (labels) {
    b += path("M260 428 L520 428 L540 520 L280 520 Z", "#FFFFFF");
    b += rect(300, 445, 90, 56, 8, "#FFFFFF");
    b += rect(410, 445, 90, 56, 8, "#FFFFFF");
    b += barcode(312, 456, 30, 0.6);
    b += barcode(422, 456, 30, 0.6);
  }
  b += rect(230, 530, 90, 50, 12, D);
  b += led(258, 555);
  b += `<circle cx="294" cy="555" r="11" fill="${M}" stroke="${S}" stroke-width="3"/>`;
  return b;
}

// --- Handheld scanner -----------------------------------------------------
function scannerGun({ cradle = false, beam = false, wired = false, x = 0 } = {}) {
  let b = shadow(400, 640, 200);
  if (cradle) {
    b += path("M260 560 L540 560 L560 610 L240 610 Z", D);
    b += path("M300 560 Q320 470 420 470 L480 470 Q500 470 500 490 L500 560 Z", DD);
  }
  if (wired) {
    b += path("M372 560 Q380 640 300 650 Q200 660 220 600 Q240 540 160 560", "none");
  }
  b += `<g transform="translate(${x} 0) rotate(${cradle ? -12 : -18} 400 400)">`;
  // head
  b += path("M230 250 L530 220 Q570 218 572 258 L575 330 Q575 360 545 362 L300 360 Q250 360 238 320 Z", L);
  b += path("M530 222 Q560 225 565 260 L568 330 Q566 356 540 360 L538 225 Z", D);
  b += rect(548, 250, 12, 92, 6, "#9FD7FF");
  // handle
  b += path("M300 355 L420 355 L395 560 Q392 580 370 580 L330 580 Q305 580 310 556 Z", L);
  b += path("M410 380 L395 560 Q392 580 370 580", "none");
  // trigger
  b += path("M420 370 Q450 380 445 430 L410 430 Z", D);
  b += led(290, 300);
  b += line(320, 300, 470, 300, "#B9C4BD", 8);
  b += `</g>`;
  if (beam) {
    b += path("M600 250 L760 170 L760 430 Z", G, 'fill-opacity="0.18" stroke-opacity="0"');
    b += line(600, 300, 760, 300, G, 4);
    b += `<g>${rect(640, 250, 110, 110, 10, "#FFFFFF")}${barcode(652, 270, 70, 0.75)}</g>`;
  }
  return b;
}

// --- Desktop scanner ------------------------------------------------------
function scannerDesk() {
  let b = shadow(400, 630, 190);
  b += path("M250 560 L550 560 L580 610 L220 610 Z", D);
  b += path("M320 560 L480 560 L470 400 L330 400 Z", L);
  b += path("M300 410 L500 410 L520 200 Q522 180 500 178 L300 178 Q278 180 280 200 Z", L);
  b += path("M318 220 L482 220 L470 380 L330 380 Z", DD);
  b += path("M340 240 L460 240 L452 362 L348 362 Z", "#9FD7FF", 'fill-opacity="0.35"');
  b += led(400, 200);
  return b;
}

// --- Cash drawer ----------------------------------------------------------
function drawer({ open = false, small = false } = {}) {
  const k = small ? 0.8 : 1;
  const cx = 400;
  const w = 460 * k, h = 130 * k, depth = 150 * k;
  const x0 = cx - w / 2, y0 = 430;
  let b = shadow(cx, y0 + h + 40, w / 2 + 30);
  // top face (perspective)
  b += poly(`${x0},${y0} ${x0 + w},${y0} ${x0 + w - 60 * k},${y0 - depth} ${x0 + 60 * k},${y0 - depth}`, L);
  // front
  b += rect(x0, y0, w, h, 12, M);
  if (open) {
    // drawer tray pulled out
    const ty = y0 + 40 * k;
    b += poly(`${x0 + 20},${ty} ${x0 + w - 20},${ty} ${x0 + w + 10},${ty + 140 * k} ${x0 - 10},${ty + 140 * k}`, L);
    const cols = 5;
    for (let i = 0; i < cols; i++) {
      const xx = x0 + 30 + i * ((w - 60) / cols);
      b += `<rect x="${xx + 4}" y="${ty + 12}" width="${(w - 60) / cols - 8}" height="${48 * k}" rx="6" fill="${i % 2 ? "#CFE9BF" : "#E3F1D8"}" stroke="${S}" stroke-width="3"/>`;
    }
    for (let i = 0; i < 8; i++) {
      const xx = x0 + 10 + i * ((w - 20) / 8);
      b += `<rect x="${xx + 6}" y="${ty + 72 * k}" width="${(w - 20) / 8 - 12}" height="${44 * k}" rx="10" fill="${M}" stroke="${S}" stroke-width="3"/>`;
    }
    b += rect(x0 - 10, ty + 140 * k, w + 20, 40 * k, 10, M);
    b += rect(cx - 50, ty + 150 * k, 100, 18 * k, 9, D);
  } else {
    b += line(x0 + 24, y0 + 28 * k, x0 + w - 24, y0 + 28 * k, "#B9C4BD", 4);
    b += `<circle cx="${cx}" cy="${y0 + 75 * k}" r="${18 * k}" fill="${D}" stroke="${S}" stroke-width="4"/>`;
    b += rect(cx - 4, y0 + 66 * k, 8, 18 * k, 3, "#C9D2CC");
  }
  return b;
}

// --- Tablet stand ---------------------------------------------------------
function stand({ side = false } = {}) {
  let b = shadow(400, 640, 170);
  b += ell(400, 610, 150, 34, D);
  if (side) {
    b += path("M392 600 L392 420 Q392 395 410 380 L470 330", "none");
    b += rect(382, 420, 22, 180, 10, L);
    b += `<g transform="rotate(-62 470 330)">${rect(330, 315, 300, 30, 10, D)}</g>`;
    b += path("M400 395 L455 345", "none");
    return b;
  }
  b += rect(385, 440, 30, 170, 12, L);
  b += ell(400, 440, 30, 14, M);
  // tablet
  b += `<g transform="rotate(-6 400 300)">`;
  b += rect(215, 150, 370, 270, 26, D);
  b += rect(237, 172, 326, 226, 12, "#FFFFFF");
  // simple sales screen
  b += rect(255, 190, 120, 14, 7, "#B9C4BD");
  b += rect(255, 222, 290, 46, 10, "#E3F1D8");
  b += bars(270, 238, [120], 0, "#56645D");
  b += bars(255, 290, [200, 160, 180], 24);
  b += rect(445, 350, 100, 30, 15, G);
  b += `</g>`;
  return b;
}

// --- Paper rolls ----------------------------------------------------------
function roll(cx, cy, r, len) {
  let b = "";
  b += path(`M${cx - r} ${cy} L${cx - r} ${cy + len} A ${r} ${r * 0.38} 0 0 0 ${cx + r} ${cy + len} L${cx + r} ${cy}`, "#FFFFFF");
  b += ell(cx, cy, r, r * 0.38, "#FFFFFF");
  b += ell(cx, cy, r * 0.34, r * 0.13, M);
  b += path(`M${cx - r * 0.7} ${cy + r * 0.1} A ${r * 0.7} ${r * 0.26} 0 0 0 ${cx + r * 0.7} ${cy + r * 0.1}`, "none", 'stroke-opacity="0.25"');
  return b;
}
function paperRolls({ small = false } = {}) {
  let b = shadow(400, 630, 250);
  if (small) {
    const spots = [[280, 470], [400, 470], [520, 470], [340, 400], [460, 400]];
    spots.sort((a, b2) => a[1] - b2[1]).forEach(([x, y]) => { b += roll(x, y, 62, 110); });
  } else {
    [[310, 420], [490, 420], [400, 330]].sort((a, b2) => a[1] - b2[1]).forEach(([x, y]) => { b += roll(x, y, 92, 160); });
  }
  return b;
}

// --- Label rolls ----------------------------------------------------------
function labelRolls() {
  let b = shadow(400, 630, 240);
  b += roll(300, 360, 120, 90);
  // strip of labels unrolled
  b += path("M420 420 Q520 430 600 470 L640 560 Q560 530 450 520 Z", "#FFFFFF");
  b += `<g transform="rotate(14 530 490)">${rect(470, 450, 70, 50, 8, "#FFFFFF")}${rect(555, 455, 70, 50, 8, "#FFFFFF")}${barcode(480, 462, 26, 0.5)}${barcode(565, 467, 26, 0.5)}</g>`;
  b += roll(520, 300, 70, 60);
  return b;
}

const art = {
  "printer-80-1": [printer80(), "80 мм баримтын принтер"],
  "printer-80-2": [printer80({ receipt: true }), "80 мм баримтын принтер, баримттай"],
  "printer-58-1": [printer58(), "58 мм зөөврийн принтер"],
  "label-printer-1": [labelPrinter(), "Шошгоны принтер"],
  "label-printer-2": [labelPrinter({ labels: true }), "Шошгоны принтер, шошготой"],
  "scanner-1": [scannerGun({ wired: true }), "Утастай баркод уншигч"],
  "scanner-2d-1": [scannerGun({ cradle: true }), "Утасгүй баркод уншигч, суурьтай"],
  "scanner-2d-2": [scannerGun({ beam: true, x: -60 }), "Утасгүй баркод уншигч, уншиж байгаа нь"],
  "scanner-desk-1": [scannerDesk(), "Ширээний баркод уншигч"],
  "drawer-1": [drawer(), "Мөнгөний шүүгээ"],
  "drawer-2": [drawer({ open: true }), "Мөнгөний шүүгээ, нээлттэй"],
  "drawer-small-1": [drawer({ small: true }), "Жижиг мөнгөний шүүгээ"],
  "stand-1": [stand(), "Таблетын тавиур"],
  "stand-2": [stand({ side: true }), "Таблетын тавиур, хажуугаас"],
  "paper-80-1": [paperRolls(), "Дулааны цаасны ороомог"],
  "paper-57-1": [paperRolls({ small: true }), "Жижиг дулааны цаасны ороомог"],
  "labels-1": [labelRolls(), "Наалттай шошгоны ороомог"],
};

mkdirSync(new URL("../public/products/", import.meta.url), { recursive: true });
for (const [name, [body, label]] of Object.entries(art)) {
  writeFileSync(new URL(`../public/products/${name}.svg`, import.meta.url), svg(body, label));
}
console.log(`wrote ${Object.keys(art).length} drawings`);
