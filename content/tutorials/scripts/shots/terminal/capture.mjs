// The pictures of a terminal in the tutorials: what a command prints, drawn as a vector SVG (../dom-to-svg.mjs) in a
// window that looks like the terminal of the step (Windows Terminal with PowerShell, or a plain dark terminal on Linux
// and macOS), with annotations (../annotate.mjs). See README.md in this folder.
//
//   node scripts/shots/terminal/capture.mjs [--record] [<name>...]
//
// sessions.json lists the pictures. The output of each is a transcript (transcripts/<name>.txt): the bytes a real run
// of the command wrote to its terminal, escape sequences included, with the paths of the machine replaced. --record
// runs the commands again (those with "record") in a sandbox and rewrites their transcripts; without it, the pictures
// are drawn from the transcripts as they are. A terminal emulator (@xterm/headless) plays the transcript, as a
// terminal would show it, and the window is drawn from its screen.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';
import { esc, FONT_FACES, gridTarget, requireFrom, routeFonts, windowsFonts } from '../text-screen.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
/** Where --record runs the commands: its own HOME, with lip installed in bin/ (README.md). */
const SANDBOX = path.resolve(process.env.LEVIMC_SHOTS_SANDBOX || path.join(os.tmpdir(), 'levimc-terminal-shots'));

// ---------------------------------------------------------------------------------------------------------------
// Recording

const shellQuote = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

/** Runs the command of a session in a terminal of the sandbox and writes its transcript. */
function record(session) {
  const r = session.record;
  const home = path.join(SANDBOX, 'home');
  const cwd = path.join(home, r.cwd ?? '.');
  mkdirSync(cwd, { recursive: true });
  for (const [file, text] of Object.entries(r.files ?? {})) {
    mkdirSync(path.dirname(path.join(home, file)), { recursive: true });
    writeFileSync(path.join(home, file), text);
  }
  const env = { ...process.env, HOME: home, PATH: `${path.join(SANDBOX, 'bin')}${path.delimiter}${process.env.PATH}`, TERM: 'xterm-256color', LANG: 'en_US.UTF-8' };
  if (r.prepare) {
    const p = spawnSync('sh', ['-c', r.prepare], { cwd: home, env, stdio: 'inherit' });
    if (p.status !== 0) throw new Error(`${session.name}: "${r.prepare}" failed.`);
  }
  const raw = path.join(SANDBOX, `${session.name}.raw`);
  const inner = `stty cols ${session.cols} rows ${session.rows ?? 40}; ${session.run ?? session.command}`;
  const run = process.platform === 'darwin' ? `script -q ${shellQuote(raw)} sh -c ${shellQuote(inner)}` : `script -q -c ${shellQuote(inner)} ${shellQuote(raw)}`;
  // script needs something on its input: the answer to type, if any, after a while, or nothing.
  const input = r.answer ? `sleep ${r.answer.after}; printf '%s\\r' ${shellQuote(r.answer.text)}; sleep 5` : 'sleep 1';
  console.log(`recording ${session.name}: ${session.command}`);
  spawnSync('sh', ['-c', `(${input}) | ${run} > /dev/null`], { cwd, env, stdio: 'inherit', timeout: (r.timeout ?? 600) * 1000 });
  let text = readFileSync(raw, 'latin1');
  text = Buffer.from(text, 'latin1').toString('utf8');
  // eslint-disable-next-line no-control-regex -- matches the EOT and backspaces that script echoes
  text = text.replace(/(\^D|\x04)\x08\x08/g, ''); // the echo of the end of script's input (macOS), wherever the command was when it came
  if (r.cut) {
    const at = text.indexOf(r.cut);
    if (at < 0) throw new Error(`${session.name}: the output has no "${r.cut}".`);
    text = text.slice(0, at + r.cut.length);
  }
  // The paths of the sandbox become the ones the tutorials use: ~ (in a file: URL, /home/steve). The command broke a
  // line with such a path at the width of the terminal: the line is joined, the path replaced, and the line broken
  // again where the shorter path makes it break, as the command would have.
  const homes = [realpathSync(home), home];
  const replace = (line) => {
    for (const h of homes) line = line.split(`file://${h}`).join('file:///home/steve').split(h).join('~');
    return line;
  };
  const lines = text.split('\r\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (homes.some((h) => line.includes(h))) {
      // The lines that follow are its continuation when the last one ended at the width, or their first word would
      // not have fitted on it.
      while (i + 1 < lines.length && lines[i + 1].trim()) {
        const width = stripAnsi(lines[i]).length;
        if (width !== session.cols && width + stripAnsi(lines[i + 1]).split(' ')[0].length <= session.cols) break;
        line += lines[++i];
      }
      out.push(...wrapAt(replace(line), session.cols));
    } else out.push(replace(line));
  }
  text = out.join('\r\n');
  text = text.split(realpathSync(SANDBOX)).join('/tmp').split(SANDBOX).join('/tmp');
  check(session, text);
  mkdirSync(path.join(here, 'transcripts'), { recursive: true });
  writeFileSync(path.join(here, session.transcript), text);
}

/** A line broken as the commands break theirs: after the last space that fits, or at the width. */
function wrapAt(line, cols) {
  const pieces = [];
  while (stripAnsi(line).length > cols) {
    const space = line.lastIndexOf(' ', cols - 1);
    const at = space > 0 ? space + 1 : cols;
    pieces.push(line.slice(0, at));
    line = line.slice(at);
  }
  return [...pieces, line];
}

// eslint-disable-next-line no-control-regex -- matches ANSI escape sequences (ESC ... / ESC ] ... BEL)
const stripAnsi = (s) => s.replace(/\x1b\[[0-?]*[ -/]*[@-~]|\x1b[=>]|\x1b\][^\x07]*\x07/g, '');

function check(session, text) {
  assertDesensitized(stripAnsi(text), session.extra ?? []);
}

// ---------------------------------------------------------------------------------------------------------------
// Drawing

/** The 16 colours of each look: Campbell, the default scheme of Windows Terminal; and the colours of lip's pictures. */
const LOOKS = {
  windows: {
    background: '#0c0c0c',
    foreground: '#cccccc',
    palette: ['#0c0c0c', '#c50f1f', '#13a10e', '#c19c00', '#0037da', '#881798', '#3a96dd', '#cccccc',
      '#767676', '#e74856', '#16c60c', '#f9f1a5', '#3b78ff', '#b4009e', '#61d6d6', '#f2f2f2'],
  },
  unix: {
    background: '#1a1d24',
    foreground: '#d8dee9',
    palette: ['#1a1d24', '#e06c75', '#98c379', '#e5c07b', '#61afef', '#c678dd', '#56b6c2', '#d8dee9',
      '#5c6370', '#ff7b86', '#b5e890', '#ffd58a', '#7cc4ff', '#de95f0', '#7fd8e3', '#ffffff'],
  },
  // Terminal on macOS with its default profile, Basic (light), and zsh's default prompt.
  macos: {
    background: '#ffffff',
    foreground: '#000000',
    palette: ['#000000', '#990000', '#00a600', '#999900', '#0000b2', '#b200b2', '#00a6b2', '#bfbfbf',
      '#666666', '#e50000', '#00d900', '#e5e500', '#0000ff', '#e500e5', '#00e5e5', '#e5e5e5'],
  },
  // GNOME Terminal on Ubuntu with its default profile (the Tango colours on aubergine), and bash's default prompt.
  linux: {
    background: '#300a24',
    foreground: '#ffffff',
    palette: ['#2e3436', '#cc0000', '#4e9a06', '#c4a000', '#3465a4', '#75507b', '#06989a', '#d3d7cf',
      '#555753', '#ef2929', '#8ae234', '#fce94f', '#729fcf', '#ad7fa8', '#34e2e2', '#eeeeec'],
  },
};

/** The user and the machine in the prompts of the macos and linux looks. */
const PROMPT_USER = { macos: 'steve@Steves-Mac', linux: 'steve@ubuntu' };
/** The folder that zsh's default prompt (%1~) shows: the last part of the path, or ~. */
const lastPart = (cwd) => (cwd === '~' || cwd === '/' ? cwd : cwd.split('/').filter(Boolean).at(-1));

/** A colour of the 256 of xterm. */
function color256(n, palette) {
  if (n < 16) return palette[n];
  if (n < 232) {
    const v = [0, 95, 135, 175, 215, 255];
    const i = n - 16;
    return `rgb(${v[Math.floor(i / 36)]},${v[Math.floor(i / 6) % 6]},${v[i % 6]})`;
  }
  const g = 8 + (n - 232) * 10;
  return `rgb(${g},${g},${g})`;
}

/** The prompt and the command, in the colours the shell gives them (PSReadLine's on Windows). */
function promptLine(session) {
  const sgr = (code, text) => `\x1b[${code}m${text}\x1b[0m`;
  if (session.look === 'windows') {
    // PSReadLine: a command yellow, a parameter dark grey, a string dark cyan, a variable green.
    const words = session.command.match(/"[^"]*"|'[^']*'|\S+|\s+/g) ?? [];
    let first = true;
    const cmd = words
      .map((w) => {
        if (/^\s+$/.test(w)) return w;
        if (w === '|') {
          first = true;
          return w;
        }
        // An assignment, `$x = command …`: the variable green, `=` dark grey, then a command again.
        if (first && /^\$/.test(w)) return sgr('32', w);
        if (first && w === '=') return sgr('90', w);
        if (first && /^["']/.test(w)) return sgr('36', w);
        if (first) {
          first = false;
          return sgr('93', w);
        }
        if (/^["']/.test(w)) return sgr('36', w);
        if (/^\$/.test(w)) return sgr('32', w);
        if (/^-/.test(w)) return sgr('90', w);
        return w;
      })
      .join('');
    return `PS ${session.cwd}> ${cmd}`;
  }
  if (session.look === 'macos') return `${PROMPT_USER.macos} ${lastPart(session.cwd)} % ${session.command}`;
  if (session.look === 'linux') return `${sgr('01;32', PROMPT_USER.linux)}:${sgr('01;34', session.cwd)}$ ${session.command}`;
  return `${sgr('1;36', session.cwd)} % ${session.command}`;
}

/** Plays the transcript in a terminal and returns its screen: rows of runs of characters with the same look. */
async function play(session, transcript) {
  const { Terminal } = requireFrom('@xterm/headless');
  const term = new Terminal({ cols: session.cols, rows: 500, allowProposedApi: true, scrollback: 0 });
  const write = (s) => new Promise((resolve) => term.write(s, resolve));
  await write(`${promptLine(session)}\r\n`);
  await write(transcript);
  if (session.endPrompt) {
    const b = term.buffer.active;
    if (b.cursorX !== 0) await write('\r\n');
    await write(`${promptLine({ ...session, command: '' })}`);
  }
  const look = LOOKS[session.look];
  const buffer = term.buffer.active;
  const cursor = { x: buffer.cursorX, y: buffer.cursorY + buffer.baseY };
  let last = cursor.y;
  for (let y = buffer.length - 1; y > last; y--) {
    if (buffer.getLine(y)?.translateToString(true).trim()) {
      last = y;
      break;
    }
  }
  const rows = [];
  const cell = buffer.getNullCell();
  // With `rows`, the window is that many rows high: it shows the last of them, the first ones having scrolled off.
  const first = session.rows ? Math.max(0, last + 1 - session.rows) : 0;
  cursor.y -= first;
  for (let y = first; y <= last; y++) {
    const line = buffer.getLine(y);
    const runs = [];
    for (let x = 0; x < session.cols; x++) {
      line.getCell(x, cell);
      if (cell.getWidth() === 0) continue;
      const fg = cell.isFgDefault() ? look.foreground : cell.isFgRGB() ? `#${cell.getFgColor().toString(16).padStart(6, '0')}` : color256(cell.getFgColor(), look.palette);
      const bg = cell.isBgDefault() ? null : cell.isBgRGB() ? `#${cell.getBgColor().toString(16).padStart(6, '0')}` : color256(cell.getBgColor(), look.palette);
      const style = { fg: cell.isInverse() ? (bg ?? look.background) : fg, bg: cell.isInverse() ? fg : bg, bold: Boolean(cell.isBold()), dim: Boolean(cell.isDim()), underline: Boolean(cell.isUnderline()) };
      const ch = cell.getChars() || ' ';
      const prev = runs.at(-1);
      if (prev && JSON.stringify(prev.style) === JSON.stringify(style)) prev.text += ch;
      else runs.push({ text: ch, style });
    }
    // Trailing spaces with no background are not drawn.
    while (runs.length && !runs[runs.length - 1].style.bg && !runs[runs.length - 1].text.trim()) runs.pop();
    const last = runs.at(-1);
    if (last && !last.style.bg) last.text = last.text.replace(/ +$/, '');
    rows.push(runs);
  }
  return { rows, cursor, text: rows.map((r) => r.map((run) => run.text).join('')) };
}

const CELL = { font: 15, line: 18 };
/**
 * Whether Consolas has no glyph for a character (set in main, once the fonts are open).
 * @type {(c: string) => boolean}
 */
let consolasLacks = () => false;

/** The HTML of the window: its title bar and the screen. */
function windowHtml(session, screen) {
  const look = LOOKS[session.look];
  const pad = 10;
  const rowsHtml = screen.rows
    .map((runs) => {
      const spans = runs
        .map((r) => {
          const s = r.style;
          const css = [`color:${s.fg}`, s.bg && `background:${s.bg}`, s.bold && 'font-weight:700', s.dim && 'opacity:.6', s.underline && 'text-decoration:underline'].filter(Boolean).join(';');
          // A character Consolas has no glyph for is drawn in Segoe UI Symbol, in its one cell, as the console does.
          const text = [...r.text].map((c) => (consolasLacks(c) ? `<span class="fallback">${esc(c)}</span>` : esc(c))).join('');
          return `<span style="${css}">${text}</span>`;
        })
        .join('');
      return `<div class="row">${spans || ' '}</div>`;
    })
    .join('');
  const cursor =
    session.cursor === false
      ? ''
      : `<div class="cursor ${session.look}" style="left:calc(${pad}px + ${screen.cursor.x}ch);top:${pad + screen.cursor.y * CELL.line}px"></div>`;
  const bar =
    session.look === 'windows'
      ? `<div class="bar wt">
          <div class="tab"><svg class="icon" viewBox="0 0 16 16" width="16" height="16"><rect x="0.5" y="1.5" width="15" height="13" rx="2" fill="#2c5ba8"/><path d="M4 5l3.2 3L4 11" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.2 11.2h3.8" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg><span class="title">${esc(session.window ?? 'Windows PowerShell')}</span><svg class="x" viewBox="0 0 10 10" width="10" height="10"><path d="M1 1l8 8M9 1L1 9" stroke="#e6e6e6" stroke-width="1"/></svg></div>
          <svg class="plus" viewBox="0 0 12 12" width="12" height="12"><path d="M6 0.5v11M0.5 6h11" stroke="#e6e6e6" stroke-width="1"/></svg>
          <svg class="drop" viewBox="0 0 10 6" width="10" height="6"><path d="M0.5 0.5L5 5l4.5-4.5" fill="none" stroke="#e6e6e6" stroke-width="1"/></svg>
          <div class="caption"><b><svg viewBox="0 0 10 10" width="10" height="10"><path d="M0 5.5h10" stroke="#fff" stroke-width="1"/></svg></b><b><svg viewBox="0 0 10 10" width="10" height="10"><rect x="0.5" y="0.5" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1"/></svg></b><b><svg viewBox="0 0 10 10" width="10" height="10"><path d="M0.5 0.5l9 9M9.5 0.5l-9 9" stroke="#fff" stroke-width="1"/></svg></b></div>
        </div>`
      : session.look === 'macos'
      ? `<div class="bar mac"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span class="title">${esc(session.window ?? `${lastPart(session.cwd) === '~' ? 'steve' : lastPart(session.cwd)} — -zsh — ${session.cols}×${Math.max(24, screen.rows.length)}`)}</span></div>`
      : session.look === 'linux'
      ? `<div class="bar gnome"><span class="title">${esc(session.window ?? `${PROMPT_USER.linux}: ${session.cwd}`)}</span><div class="buttons"><b><svg viewBox="0 0 10 10" width="10" height="10"><path d="M1 5h8" stroke="#fff" stroke-width="1.2"/></svg></b><b><svg viewBox="0 0 10 10" width="10" height="10"><rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="#fff" stroke-width="1.2"/></svg></b><b><svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 2l6 6M8 2l-6 6" stroke="#fff" stroke-width="1.2"/></svg></b></div></div>`
      : `<div class="bar unix"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span class="title">${esc(session.window ?? 'zsh')}</span></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${FONT_FACES}
    html,body{margin:0;background:${look.background}}
    #win{position:relative;width:calc(${session.cols}ch + 20px);padding:0;font-family:Consolas;font-size:${CELL.font}px;background:${look.background};box-sizing:content-box}
    .bar{position:relative;height:40px;display:flex;align-items:flex-end;font-family:"Microsoft YaHei"}
    .bar.wt{background:#1f1f1f}
    .wt .tab{position:relative;display:flex;align-items:center;gap:10px;height:32px;width:240px;margin-left:8px;padding:0 12px;box-sizing:border-box;background:${look.background};border-radius:8px 8px 0 0;color:#fff;font-size:12px}
    .wt .tab .title{flex:1;white-space:nowrap;overflow:hidden}
    .wt .plus{margin:0 0 10px 14px}.wt .drop{margin:0 0 13px 16px}
    .wt .caption{position:absolute;right:0;top:0;height:40px;display:flex}
    .wt .caption b{display:flex;align-items:center;justify-content:center;width:46px;height:40px}.wt .caption svg{display:block;width:10px;height:10px}
    .bar.unix{height:30px;align-items:center;background:#272b35;gap:8px;padding-left:12px;box-sizing:border-box;font-family:Consolas}
    .unix i{display:block;width:11px;height:11px;border-radius:50%}
    .unix .title{position:absolute;left:0;right:0;text-align:center;color:#9aa3b5;font-size:13px}
    .bar.mac{height:28px;align-items:center;background:#ececec;border-bottom:1px solid #d1d1d1;gap:8px;padding-left:12px;box-sizing:border-box;font-family:"Microsoft YaHei"}
    .mac i{display:block;width:12px;height:12px;border-radius:50%}
    .mac .title{position:absolute;left:0;right:0;text-align:center;color:#4d4d4d;font-size:13px;font-weight:700}
    .bar.gnome{height:38px;align-items:center;background:#303030;font-family:"Microsoft YaHei"}
    .gnome .title{position:absolute;left:0;right:0;text-align:center;color:#ffffff;font-size:13px;font-weight:700}
    .gnome .buttons{position:absolute;right:8px;top:7px;display:flex;gap:10px}
    .gnome .buttons b{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#4a4a4a}
    .gnome .buttons svg{display:block;width:10px;height:10px}
    .screen{position:relative;padding:10px;white-space:pre;line-height:${CELL.line}px}
    .row{height:${CELL.line}px}
    .fallback{display:inline-block;width:1ch;font-family:"Segoe UI Symbol"}
    .cursor{position:absolute;width:1ch;height:${CELL.line}px}
    .cursor.unix{background:#d8dee9;opacity:.85}
    .cursor.macos{background:#7f7f7f}
    .cursor.linux{background:#ffffff}
    .cursor.windows{width:2px;background:#cccccc}
  </style></head><body><div id="win">${bar}<div class="screen" id="screen">${rowsHtml}${cursor}</div></div></body></html>`;
}

async function main() {
  const args = process.argv.slice(2);
  const recording = args.includes('--record');
  const names = args.filter((a) => !a.startsWith('--'));
  // sessions.json, and the sessions of each group of pages in sessions/*.json.
  const lists = ['sessions.json', ...readdirSync(path.join(here, 'sessions')).filter((f) => f.endsWith('.json')).sort().map((f) => `sessions/${f}`)];
  const sessions = lists
    .flatMap((f) => JSON.parse(readFileSync(path.join(here, f), 'utf8')))
    .filter((s) => !names.length || names.includes(s.name));
  if (!sessions.length) throw new Error(`No session is named ${names.join(', ')}.`);
  if (recording) {
    for (const s of sessions) if (s.record) record(s);
  }
  const { fontkit, files, fonts } = windowsFonts();
  const consolas = fontkit.openSync(files.consolas);
  consolasLacks = (c) => {
    const code = c.codePointAt(0) ?? 0;
    return code > 0x7e && !consolas.hasGlyphForCodePoint(code) && Boolean(files.symbol);
  };
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    for (const session of sessions) {
      const transcript = readFileSync(path.join(here, session.transcript), 'utf8');
      check(session, transcript);
      const screen = await play(session, transcript);
      const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
      await routeFonts(page, files);
      await page.setContent(windowHtml(session, screen), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const box = await page.evaluate(() => {
        const win = document.getElementById('win');
        const s = document.getElementById('screen');
        if (!win || !s) throw new Error('The terminal window has no #win or #screen.');
        const w = win.getBoundingClientRect();
        const probe = document.createElement('span');
        probe.textContent = 'x'.repeat(100);
        s.append(probe);
        const ch = probe.getBoundingClientRect().width / 100;
        probe.remove();
        const r = s.getBoundingClientRect();
        const cs = getComputedStyle(s);
        return { width: Math.ceil(w.width), height: Math.ceil(w.height), ch, left: r.left + parseFloat(cs.paddingLeft), top: r.top + parseFloat(cs.paddingTop) };
      });
      await page.setViewportSize({ width: box.width, height: box.height });
      assertDesensitized(await page.evaluate(() => document.body.innerText), session.extra ?? []);
      let drawn = '';
      const svg = await domToSvg(page, { fontkit, fonts, prefix: 'tm-', onText: (t) => (drawn = t), onWarning: (w) => console.warn(`  ${w}`) });
      assertDesensitized(drawn, session.extra ?? []);
      await page.close();
      const file = `screens/${session.name}.svg`;
      mkdirSync(path.join(here, 'screens'), { recursive: true });
      writeFileSync(path.join(here, file), svg);
      const spec = {
        name: session.name,
        title: session.title,
        vector: file,
        frame: 'windows',
        notes: (session.notes ?? []).map(({ match, to, nth, line, whole, ...note }) => (match ? { ...note, target: gridTarget({ match, to, nth, line, whole }, screen.text, { ...box, line: CELL.line }) } : note)),
      };
      for (const result of await writeShots(spec, path.join(here, session.out), { baseDir: here })) {
        console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
