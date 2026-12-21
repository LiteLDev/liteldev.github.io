// Build-only. A mod supplies the subject, its owner the drawing technique.
import iconNodes from "lucide-static/icon-nodes.json" with { type: "json" };
import { GENERAL, topicsOf, type SubjectInput } from "./logo-subjects.ts";
import { styleFor, type Style } from "./logo-styles.ts";

type IconNode = [string, Record<string, string>];
const icons = iconNodes as unknown as Record<string, IconNode[]>;

export interface LogoInput extends SubjectInput {
  owner: string;
}

export function logoPlan(input: LogoInput) {
  const [subject = GENERAL, detail] = topicsOf(input);
  return { subject, detail, style: styleFor(input.owner) };
}

// All masters occupy the same 24-unit square and inherit the painter's strokes.
// The arch is interrupted where the arrow passes through the portal.
function master(glyph: string): string {
  switch (glyph) {
    case "portal":
      return '<path d="M15 7C13 0 4 0 4 12s9 12 11 5M9 12h13m-4-4 4 4-4 4"/>';
    case "stack":
      return '<ellipse cx="9" cy="6" rx="7" ry="3"/><path d="M2 6v10q0 3 6 3M2 11q0 3 6 3M16 6v1"/>' +
        '<circle cx="16" cy="15.5" r="6"/><path d="M16 14.5v2"/>';
    default: {
      const nodes = icons[glyph];
      if (!nodes) throw new Error(`Unknown logo glyph: ${glyph}`);
      return nodes.map(([tag, attrs]) => {
        // Lucide's tiny filled dots are already covered by the stroke.
        const values = Object.entries(attrs).filter(([k]) => k !== "fill").map(([k, v]) => `${k}="${v}"`);
        return `<${tag} ${values.join(" ")}/>`;
      }).join("");
    }
  }
}

// Manifest text appears only in the title. Exclude invalid XML characters too.
const title = (name: string) => name.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function logoSvg(input: LogoInput, plan = logoPlan(input)): string {
  const { subject, detail, style } = plan;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="0 0 100 100">` +
    `<title>${title(input.name)}</title><defs><g id="subject">${master(subject.glyph)}</g></defs>` +
    style.draw() + (detail ? accent(style, detail.glyph) : "") + "</svg>";
}

// A second function must never replace (or cover the centre of) the first.
function accent({ paper, ink }: Style, glyph: string) {
  return `<g transform="translate(70 70)" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    `<circle cx="13" cy="13" r="14" fill="${paper}"/><g transform="translate(3 3) scale(.833)" fill="none">${master(glyph)}</g></g>`;
}
