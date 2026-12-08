// The pictures of a file in an editor: a file the tutorial gives (a manifest, a C++ source, a changelog), drawn as a
// vector SVG (../dom-to-svg.mjs) in the editor of Visual Studio Code with its default look on Windows (the Dark Modern
// theme, Consolas 14 px, the Seti file icons, indent guides and bracket pair colours), with annotations
// (../annotate.mjs). See README.md in this folder.
//
//   node scripts/shots/editor/capture.mjs [<name>...]
//
// files/*.json list the pictures, one spec a picture. The colours of the code are those Visual Studio Code gives it:
// the TextMate grammars and the Dark+ token colours that Dark Modern includes, through shiki (a dependency of the
// site).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHighlighter } from 'shiki';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';
import { esc, FONT_FACES, gridTarget, routeFonts, windowsFonts } from '../text-screen.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');

/** Dark Modern, the default theme of Visual Studio Code: the colours of its window (its colors, theme-defaults). */
const UI = {
  editor: '#1f1f1f',
  foreground: '#cccccc', // editor.foreground: the text no token colour applies to
  chrome: '#181818', // editorGroupHeader.tabsBackground, the background of the breadcrumbs' row is the editor's
  border: '#2b2b2b', // tab.border, editorGroupHeader.tabsBorder
  tabActive: '#ffffff',
  tabTop: '#0078d4', // tab.activeBorderTop
  breadcrumb: '#a9a9a9', // breadcrumb.foreground
  lineNumber: '#6e7681', // editorLineNumber.foreground
  lineNumberActive: '#cccccc',
  lineHighlight: '#282828', // editor.lineHighlightBorder
  indentGuide: '#404040', // editorIndentGuide.background1
  caret: '#aeafad', // editorCursor.foreground
  brackets: ['#ffd700', '#da70d6', '#179fff'], // editorBracketHighlight.foreground1..3
};

/** Visual Studio Code on Windows: Consolas 14 px, 19 px a line; the interface in Segoe UI 13 px. */
const EDITOR = { font: 14, line: 19, glyphMargin: 18, decorations: 26, minDigits: 5 };

/** The shiki language of each `language` of a spec. */
const LANGS = { toml: 'toml', json: 'json', jsonc: 'jsonc', js: 'javascript', ts: 'typescript', cpp: 'cpp', c: 'c', h: 'cpp', powershell: 'powershell', yaml: 'yaml', lua: 'lua', cmake: 'cmake', markdown: 'markdown', md: 'markdown', shell: 'shellscript', text: 'text' };

/**
 * The icon of the file in its tab and in the breadcrumbs: the Seti icons, the default file icon theme, by the name
 * and extension of the file (as vscode-seti maps them), in Seti's colours.
 */
function fileIcon(file) {
  const name = file.split(/[\\/]/).pop().toLowerCase();
  const ext = name.includes('.') ? name.split('.').pop() : '';
  const text = (t, color, size = 11) => `<span class="icon" style="color:${color};font-size:${size}px">${esc(t)}</span>`;
  const gear = (color) =>
    `<svg class="icon" viewBox="0 0 16 16" width="16" height="16"><path fill="${color}" d="M8 4.6l.7-1.6h1.2l.2 1.7 1.1.6 1.5-.9.9.8-.9 1.5.5 1.1 1.7.3v1.2l-1.7.2-.5 1.1.9 1.5-.9.9-1.5-.9-1.1.5-.2 1.7H8.7L8.5 11.6 7.4 11.1l-1.5.9-.9-.9.9-1.5-.5-1.1L3.7 8.3V7.1l1.7-.2.5-1.1L5 4.3l.9-.8 1.5.9z M8.3 6.3a1.4 1.4 0 1 0 .01 0z" fill-rule="evenodd"/></svg>`;
  if (name === 'cmakelists.txt' || ext === 'cmake') return gear('#6d8086');
  const icons = {
    json: () => text('{}', '#cbcb41', 12),
    cpp: () => text('C++', '#519aba', 8),
    cc: () => text('C++', '#519aba', 8),
    c: () => text('C', '#519aba', 12),
    h: () => text('h', '#a074c4', 12),
    hpp: () => text('h', '#a074c4', 12),
    md: () => text('M↓', '#519aba', 10),
    lua: () => text('lua', '#519aba', 9),
    ps1: () => text('>_', '#519aba', 10),
    yml: () => text('!', '#a074c4', 12),
    yaml: () => text('!', '#a074c4', 12),
    js: () => text('JS', '#cbcb41', 9),
    ts: () => text('TS', '#519aba', 9),
    toml: () => gear('#6d8086'),
  };
  return (icons[ext] ?? (() => text('≡', '#6d8086', 13)))();
}

/** The lines of the code as runs of one colour, as Visual Studio Code colours them. */
function tokenize(highlighter, spec) {
  const lang = LANGS[spec.language];
  if (!lang) throw new Error(`${spec.name}: no language "${spec.language}" (${Object.keys(LANGS).join(', ')}).`);
  const code = spec.code.replace(/\r\n/g, '\n').replace(/\n$/, '');
  if (lang === 'text') return code.split('\n').map((l) => [{ text: l, color: UI.foreground, style: 0 }]);
  const { tokens } = highlighter.codeToTokens(code, { lang, theme: 'dark-plus', includeExplanation: true });
  // Bracket pair colourization (on by default): ( [ { outside strings and comments take the colour of their depth.
  let depth = 0;
  return tokens.map((line) => {
    const runs = [];
    for (const token of line) {
      for (const part of token.explanation ?? [{ content: token.content, scopes: [] }]) {
        const scopes = part.scopes.map((s) => s.scopeName);
        // A text that no rule of the theme colours has the editor's foreground (Dark Modern's, not Dark+'s).
        const color = part.scopes.some((s) => s.themeMatches.length) ? token.color : UI.foreground;
        const bracketable = !scopes.some((s) => /^(string|comment)\b/.test(s));
        for (const piece of bracketable ? part.content.split(/([()[\]{}])/) : [part.content]) {
          if (!piece) continue;
          let c = color;
          if (bracketable && /^[()[\]{}]$/.test(piece)) {
            if ('([{'.includes(piece)) c = UI.brackets[depth++ % 3];
            else c = UI.brackets[(depth = Math.max(0, depth - 1)) % 3];
          }
          const prev = runs.at(-1);
          if (prev && prev.color === c && prev.style === token.fontStyle) prev.text += piece;
          else runs.push({ text: piece, color: c, style: token.fontStyle });
        }
      }
    }
    return runs;
  });
}

/** The tab size Visual Studio Code detects in the file (the smallest indentation), or the spec's. */
function tabSize(spec, lines) {
  if (spec.tabSize) return spec.tabSize;
  const indents = lines.map((l) => l.match(/^ */)[0].length).filter((n, i) => n > 0 && lines[i].trim());
  const min = indents.length ? Math.min(...indents) : 4;
  return min >= 2 && min <= 8 ? min : 4;
}

/** The HTML of the editor: the tab of the file, the breadcrumbs, the line numbers, the code and its indent guides. */
function editorHtml(spec, rows, first) {
  const text = rows.map((runs) => runs.map((r) => r.text).join(''));
  const tab = tabSize(spec, text);
  // The indentation of each line, in levels; an empty line takes the smaller of the lines around it, as the guides do.
  const levels = text.map((l) => (l.trim() ? Math.floor(l.match(/^ */)[0].length / tab) : null));
  const at = (i, step) => {
    for (let j = i; j >= 0 && j < levels.length; j += step) if (levels[j] !== null) return levels[j];
    return 0;
  };
  const guides = levels.map((l, i) => l ?? Math.min(at(i, -1), at(i, 1)));
  const last = first + rows.length - 1;
  const digits = Math.max(EDITOR.minDigits, String(last).length);
  const cursor = spec.cursor; // { line, col }, 1-based, or none
  const rowsHtml = rows
    .map((runs, i) => {
      const spans = runs
        .map((r) => {
          const css = [`color:${r.color}`, r.style & 1 && 'font-style:italic', r.style & 2 && 'font-weight:700', r.style & 4 && 'text-decoration:underline'].filter(Boolean).join(';');
          return `<span style="${css}">${esc(r.text)}</span>`;
        })
        .join('');
      const n = first + i;
      const active = cursor && cursor.line === n;
      const guideHtml = Array.from({ length: guides[i] }, (_, k) => `<i class="guide" style="left:${k * tab}ch"></i>`).join('');
      return `<div class="row${active ? ' active' : ''}"><span class="ln" style="color:${active ? UI.lineNumberActive : UI.lineNumber}">${n}</span><div class="code">${guideHtml}${spans || ' '}</div></div>`;
    })
    .join('');
  const caret = cursor ? `<i class="caret" style="left:calc(var(--gutter) + ${cursor.col - 1}ch);top:${(cursor.line - first) * EDITOR.line}px"></i>` : '';
  const parts = spec.path.split(/[\\/]/);
  const crumbs = parts
    .map((p, i) => (i === parts.length - 1 ? `<span class="crumb">${fileIcon(p)}${esc(p)}</span>` : `<span class="crumb">${esc(p)}</span>`))
    .join(`<svg class="chev" viewBox="0 0 16 16" width="16" height="16"><path d="M6 4l4 4-4 4" fill="none" stroke="${UI.breadcrumb}" stroke-width="1.1"/></svg>`);
  const name = parts.at(-1);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${FONT_FACES}
    html,body{margin:0;background:${UI.editor}}
    #win{position:relative;width:calc(${EDITOR.glyphMargin}px + ${digits}ch + ${EDITOR.decorations}px + ${spec.cols}ch);background:${UI.editor};font-family:Consolas;font-size:${EDITOR.font}px;--gutter:calc(${EDITOR.glyphMargin}px + ${digits}ch + ${EDITOR.decorations}px)}
    .tabs{display:flex;height:35px;background:${UI.chrome};box-shadow:inset 0 -1px 0 ${UI.border};font-family:"Microsoft YaHei";font-size:13px}
    .tab{display:flex;align-items:center;gap:6px;padding:0 10px 0 12px;background:${UI.editor};color:${UI.tabActive};box-shadow:inset 0 1px 0 ${UI.tabTop},inset -1px 0 0 ${UI.border};white-space:nowrap}
    .tab .x{margin-left:6px}
    .icon{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;font-family:Consolas;font-weight:700;flex:none}
    .crumbs{display:flex;align-items:center;height:22px;padding-left:${EDITOR.glyphMargin + 4}px;color:${UI.breadcrumb};font-family:"Microsoft YaHei";font-size:13px;white-space:nowrap}
    .crumb{display:inline-flex;align-items:center;gap:4px}
    .chev{margin:0 1px}
    .editor{position:relative;padding-bottom:${EDITOR.line}px;white-space:pre;line-height:${EDITOR.line}px}
    .row{position:relative;height:${EDITOR.line}px;display:flex}
    .row.active::before{content:"";position:absolute;left:var(--gutter);right:0;top:0;bottom:0;box-shadow:inset 0 0 0 2px ${UI.lineHighlight}}
    .ln{flex:none;width:${digits}ch;margin-left:${EDITOR.glyphMargin}px;margin-right:${EDITOR.decorations}px;text-align:right}
    .code{position:relative;flex:none;width:${spec.cols}ch;overflow:hidden}
    .guide{position:absolute;top:0;width:1px;height:${EDITOR.line}px;background:${UI.indentGuide}}
    .caret{position:absolute;width:2px;height:${EDITOR.line}px;background:${UI.caret}}
  </style></head><body><div id="win"><div class="tabs"><div class="tab">${fileIcon(name)}<span>${esc(name)}</span><svg class="x" viewBox="0 0 16 16" width="16" height="16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="${UI.foreground}" stroke-width="1.1"/></svg></div></div><div class="crumbs">${crumbs}</div><div class="editor" id="editor">${rowsHtml}${caret}</div></div></body></html>`;
}

async function main() {
  const names = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const dir = path.join(here, 'files');
  const specs = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => [JSON.parse(readFileSync(path.join(dir, f), 'utf8'))].flat())
    .filter((s) => !names.length || names.includes(s.name));
  if (!specs.length) throw new Error(`No file is named ${names.join(', ')}.`);
  const highlighter = await createHighlighter({ themes: ['dark-plus'], langs: [...new Set(specs.map((s) => LANGS[s.language]).filter((l) => l && l !== 'text'))] });
  const { fontkit, files, fonts } = windowsFonts();
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    for (const spec of specs) {
      assertDesensitized(`${spec.path}\n${spec.code}`, spec.extra ?? []);
      const all = tokenize(highlighter, spec);
      const [first, last] = spec.lines ?? [1, all.length];
      const rows = all.slice(first - 1, last);
      const text = rows.map((runs) => runs.map((r) => r.text).join(''));
      const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
      await routeFonts(page, files);
      await page.setContent(editorHtml(spec, rows, first), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const box = await page.evaluate(() => {
        const win = document.getElementById('win');
        const code = document.querySelector('#editor .code');
        if (!win || !code) throw new Error('The editor has no #win or code.');
        const w = win.getBoundingClientRect();
        const probe = document.createElement('span');
        probe.textContent = 'x'.repeat(100);
        code.append(probe);
        const ch = probe.getBoundingClientRect().width / 100;
        probe.remove();
        const r = code.getBoundingClientRect();
        return { width: Math.ceil(w.width), height: Math.ceil(w.height), ch, left: r.left, top: r.top };
      });
      await page.setViewportSize({ width: box.width, height: box.height });
      assertDesensitized(await page.evaluate(() => document.body.innerText), spec.extra ?? []);
      let drawn = '';
      const svg = await domToSvg(page, { fontkit, fonts, prefix: 'ed-', onText: (t) => (drawn = t), onWarning: (w) => console.warn(`  ${w}`) });
      assertDesensitized(drawn, spec.extra ?? []);
      await page.close();
      const file = `screens/${spec.name}.svg`;
      mkdirSync(path.join(here, 'screens'), { recursive: true });
      writeFileSync(path.join(here, file), svg);
      const shot = {
        name: spec.name,
        title: spec.title,
        vector: file,
        frame: 'windows',
        notes: (spec.notes ?? []).map(({ match, to, nth, line, whole, ...note }) =>
          match ? { ...note, target: gridTarget({ match, to, nth, line, whole }, text, { ...box, line: EDITOR.line }) } : note,
        ),
      };
      for (const result of await writeShots(shot, path.resolve(here, spec.out), { baseDir: here })) {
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
