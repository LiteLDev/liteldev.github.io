// Draws pages/img/ColorLog.svg: the console lines that the colorLog example prints, as a
// terminal window in the visual language of the pictures of lip (content/lip/public/screenshots):
// the same window chrome, font stack and cells of 9 × 20 pixels, and the 16 colors of the Windows
// console that the server runs in (Windows Terminal, scheme Campbell).
//
// The lines below are the bytes that the console really received, ANSI escape sequences included,
// from a server set up with lip 0.46.0: Minecraft Bedrock Dedicated Server 1.26.60, LeviLamina
// 26.60.13 and LegacyScriptEngine#quickjs 0.23.1 (the release v0.23.2 declares the version 0.23.1
// in its lip.toml, so lip installs 0.23.1), with a plugin "MyPlugin" whose main.js is:
//
//   const colors = [
//       "blue", "sky_blue", "green", "red", "cyan", "bt_blue", "yellow", "pink",
//       "dk_blue", "dk_green", "dk_red", "dk_yellow", "purple", "white", "grey"
//   ];
//   for (const color of colors) {
//       colorLog(color, `colorLog("${color}", ...)`);
//   }
//
// To draw the picture again from a new capture of the console (for example `script -q out.raw
// lip run` on macOS), pass the file: node colorlog-svg.mjs out.raw. Without an argument the
// lines below are drawn.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const E = "\x1b";
const T = `${E}[38;2;173;216;230m12:30:20.64`;
const I = `${E}[0m ${E}[38;2;032;178;170mIFO${E}[0m [MyPlugin] `;
const CAPTURED = [
  `${T}1${I}${E}[94mcolorLog("blue", ...)${E}[0m`,
  `${T}1${I}${E}[94mcolorLog("sky_blue", ...)${E}[0m`,
  `${T}1${I}${E}[92mcolorLog("green", ...)${E}[0m`,
  `${T}1${I}${E}[91mcolorLog("red", ...)${E}[0m`,
  `${T}1${I}${E}[36mcolorLog("cyan", ...)${E}[0m`,
  `${T}1${I}${E}[36mcolorLog("bt_blue", ...)${E}[0m`,
  `${T}2${I}${E}[93mcolorLog("yellow", ...)${E}[0m`,
  `${T}2${I}${E}[95mcolorLog("pink", ...)${E}[0m`,
  `${T}2${I}${E}[34mcolorLog("dk_blue", ...)${E}[0m`,
  `${T}2${I}${E}[32mcolorLog("dk_green", ...)${E}[0m`,
  `${T}2${I}${E}[31mcolorLog("dk_red", ...)${E}[0m`,
  `${T}2${I}${E}[33mcolorLog("dk_yellow", ...)${E}[0m`,
  `${T}2${I}${E}[35mcolorLog("purple", ...)${E}[0m`,
  `${T}2${I}${E}[97mcolorLog("white", ...)${E}[0m`,
  `${T}2${I}${E}[37mcolorLog("grey", ...)${E}[0m`,
];

// Windows Terminal, color scheme Campbell: black, red, green, yellow, blue, purple, cyan, white,
// then the bright ones.
const CAMPBELL = [
  "#0c0c0c", "#c50f1f", "#13a10e", "#c19c00", "#0037da", "#881798", "#3a96dd", "#cccccc",
  "#767676", "#e74856", "#16c60c", "#f9f1a5", "#3b78ff", "#b4009e", "#61d6d6", "#f2f2f2",
];
const FOREGROUND = "#cccccc";
const BACKGROUND = "#0c0c0c";

// The chrome and the metrics of SvgRenderer.cs in lip (tests/Lip.Cli.Tests/Tui/Screenshots).
const FONT_FAMILY =
  "ui-monospace,'Cascadia Mono','Cascadia Code',Consolas,'SF Mono',Menlo," +
  "'DejaVu Sans Mono','Liberation Mono','Noto Sans Mono CJK SC','Sarasa Mono SC'," +
  "'Microsoft YaHei UI','PingFang SC','Noto Sans CJK SC',monospace";
const CELL_W = 9;
const CELL_H = 20;
const BASELINE = 14.5;
const MARGIN = 10;
const TITLE_BAR = 30;
const PADDING = 12;
const PADDING_TOP = 8;
const TITLE = "lip run";
const COLUMNS = 60;

const n = (v) => {
  const t = String(Math.round(v * 100) / 100);
  return t === "-0" ? "0" : t;
};
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The cells of a line: its characters and their colors, after the escape sequences.
function cells(line) {
  const out = [];
  let color = FOREGROUND;
  // ESC starts each SGR sequence of the captured console bytes.
  // eslint-disable-next-line no-control-regex
  const re = /\x1b\[([0-9;]*)m|([^\x1b\r\n])/g;
  let m;
  while ((m = re.exec(line))) {
    if (m[2] !== undefined) {
      out.push({ ch: m[2], color });
      continue;
    }
    const p = m[1] === "" ? [0] : m[1].split(";").map(Number);
    for (let i = 0; i < p.length; i++) {
      const c = p[i];
      if (c === 0 || c === 39) color = FOREGROUND;
      else if (c >= 30 && c <= 37) color = CAMPBELL[c - 30];
      else if (c >= 90 && c <= 97) color = CAMPBELL[c - 90 + 8];
      else if (c === 38 && p[i + 1] === 2) {
        color = "#" + p.slice(i + 2, i + 5).map((v) => v.toString(16).padStart(2, "0")).join("");
        i += 4;
      } else if (c === 38 && p[i + 1] === 5) {
        color = p[i + 2] < 16 ? CAMPBELL[p[i + 2]] : FOREGROUND;
        i += 2;
      } else throw new Error(`SGR ${c} is not drawn`);
    }
  }
  return out;
}

// The runs of text of a line: one per color, without the spaces at its ends.
function runs(line) {
  const cs = cells(line);
  const out = [];
  let i = 0;
  while (i < cs.length) {
    let j = i;
    while (j < cs.length && cs[j].color === cs[i].color) j++;
    let a = i;
    let b = j;
    while (a < b && cs[a].ch === " ") a++;
    while (b > a && cs[b - 1].ch === " ") b--;
    if (a < b) {
      out.push({ col: a, text: cs.slice(a, b).map((c) => c.ch).join(""), color: cs[a].color });
    }
    i = j;
  }
  return out;
}

export function render(lines) {
  const width = COLUMNS * CELL_W + 2 * PADDING;
  const height = TITLE_BAR + PADDING_TOP + lines.length * CELL_H + PADDING;
  const W = width + 2 * MARGIN;
  const H = height + 2 * MARGIN;
  const o = [];
  o.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" font-family="${FONT_FAMILY}" font-size="15">`,
  );
  o.push(`<title>${TITLE}</title>`);
  const x0 = MARGIN;
  const x1 = MARGIN + width;
  const yb = MARGIN + TITLE_BAR;
  o.push(`<rect x="${x0}" y="${MARGIN}" width="${width}" height="${height}" rx="10" fill="${BACKGROUND}"/>`);
  o.push(`<path d="M${x0} ${yb}V${MARGIN + 10}a10 10 0 0 1 10 -10H${x1 - 10}a10 10 0 0 1 10 10V${yb}z" fill="#272b35"/>`);
  o.push(`<circle cx="${x0 + 18}" cy="${MARGIN + 15}" r="5.5" fill="#ff5f57"/>`);
  o.push(`<circle cx="${x0 + 36}" cy="${MARGIN + 15}" r="5.5" fill="#febc2e"/>`);
  o.push(`<circle cx="${x0 + 54}" cy="${MARGIN + 15}" r="5.5" fill="#28c840"/>`);
  o.push(`<text x="${n(W / 2)}" y="${MARGIN + 19.5}" text-anchor="middle" font-size="13" fill="#9aa3b5">${TITLE}</text>`);
  o.push(`<rect x="${x0 + 0.5}" y="${MARGIN + 0.5}" width="${width - 1}" height="${height - 1}" rx="9.5" fill="none" stroke="#3d4454"/>`);
  o.push(`<g fill="${FOREGROUND}">`);
  lines.forEach((line, row) => {
    const y = MARGIN + TITLE_BAR + PADDING_TOP + row * CELL_H + BASELINE;
    for (const r of runs(line)) {
      if (r.col + r.text.length > COLUMNS) throw new Error(`line ${row + 1} is wider than ${COLUMNS}`);
      const x = MARGIN + PADDING + r.col * CELL_W;
      const fill = r.color === FOREGROUND ? "" : ` fill="${r.color}"`;
      o.push(
        `<text x="${n(x)}" y="${n(y)}" textLength="${n(r.text.length * CELL_W)}" lengthAdjust="spacingAndGlyphs"${fill}>${esc(r.text)}</text>`,
      );
    }
  });
  o.push(`</g>`);
  o.push(`</svg>`);
  return o.join("\n") + "\n";
}

// The lines of the plugin's colorLog calls in a capture of the whole console.
export function linesOf(capture) {
  return capture
    .split(/\r*\n/)
    .filter((l) => l.includes("[MyPlugin] \x1b["));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const file = process.argv[2];
  const lines = file ? linesOf(readFileSync(file, "latin1")) : CAPTURED;
  if (lines.length === 0) throw new Error("no line of colorLog in the capture");
  const out = join(dirname(fileURLToPath(import.meta.url)), "..", "pages", "img", "ColorLog.svg");
  writeFileSync(out, render(lines));
  console.log(`${out}: ${lines.length} lines`);
}
