// Each painter composes a 100 × 100 print, including its own treatment of the
// subject. The same plates can be inked, offset, cut, hatched or overprinted.
export interface Style {
  id: string;
  tradition: string;
  paper: string;
  ink: string;
  draw: () => string;
}

function style(id: string, tradition: string, paper: string, ink: string, paint: (paper: string, ink: string) => string): Style {
  return { id, tradition, paper, ink, draw: () => rect(paper, 0, 0, 100, 100) + paint(paper, ink) };
}

const rect = (fill: string, x: number, y: number, width: number, height: number) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
const disc = (fill: string, x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const cut = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;
const line = (stroke: string, width: number, d: string) => `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const wheel = (n: number, body: string) => repeat(n, (i) => group(`rotate(${i * 360 / n} 50 50)`, body));
const tile = (w: number, h: number, body: string) =>
  `<defs><pattern id="tile" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern></defs>` +
  rect("url(#tile)", 0, 0, 100, 100);
const blend = (from: string, to: string, height = 100) =>
  `<defs><linearGradient id="wash" gradientUnits="userSpaceOnUse" x2="0" y2="${height}"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>`;
const wash = "url(#wash)";

// Strokes are in the master's 24-unit space. Each use is an internal vector
// reference; drawing several passes doesn't duplicate the path data.
const pen = (color: string, width: number, dx = 0, dy = 0, dash = "") =>
  `<use href="#subject" x="${dx}" y="${dy}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
function print(passes: string, pose = "", scale = 3, square = false) {
  const transform = `translate(50 50) ${pose} scale(${scale}) translate(-12 -12)`;
  return `<g transform="${transform}" fill="none" stroke-linecap="${square ? "butt" : "round"}" stroke-linejoin="${square ? "bevel" : "round"}">${passes}</g>`;
}

export const STYLES: readonly Style[] = [
  // Ancient and medieval arts
  style("attic", "Greece · 5th c. BCE · Attic red-figure pottery", "#191621", "#ef9057", (p, i) =>
    repeat(2, (k) => group(`translate(0 ${k * 88})`, repeat(8, (j) =>
      line(i, 2, `M${j * 13} 10h11V2h-9v5h6V5`)))) +
    print(pen(i, 3) + pen(p, .55), "", 3, true)),
  style("theban", "Egypt · New Kingdom · Theban tomb painting", "#f6dda6", "#172d42", (p, i) =>
    disc("#d85024", 74, 23, 19) + rect("#177e85", 0, 83, 100, 17) +
    repeat(9, (k) => cut("#e7ac36", `M${k * 12 - 4} 99l6-14 6 14Z`)) +
    print(pen(p, 4.2) + pen(i, 3) + pen("#19858a", 1.3), "translate(-5 -3) skewX(-7)")),
  style("nazca", "Peru · 1st–7th c. · Nazca polychrome ceramics", "#bd432e", "#fff2c3", (p, i) =>
    wheel(8, cut("#371c30", "M30 0h40L60 15H40Z") + disc("#efa733", 50, 6, 4)) +
    print(pen("#371c30", 3.8) + pen(i, 2.1) + pen(p, .55, 0, 0, ".1 2"), "rotate(9)", 2.6)),
  style("han-rubbing", "China · Han dynasty · pictorial stone rubbings", "#272825", "#f3ebd4", (p, i) =>
    line(i, 1.4, "M6 27V6H27M73 6H94V27M94 73V94H73M27 94H6V73") +
    print(pen(i, 2.7) + pen(p, .45, .6, -.6, "2 .6 .4 3"), "skewX(11)", 3.2, true) +
    rect("#b23a29", 78, 10, 11, 15) + line(i, 1, "M81 21v-8h5v5h-3")),
  style("byzantine", "Byzantium · 6th c. · Ravenna gold mosaics", "#71442b", "#fff1bb", (p, i) =>
    tile(12, 12, rect("#ecc24f", 0, 0, 5, 5) + rect("#d59232", 6, 0, 5, 5) +
      rect("#ffd970", 0, 6, 5, 5) + rect("#ebae3c", 6, 6, 5, 5)) +
    disc("#923c36", 50, 50, 42) + disc("#163848", 50, 50, 39) +
    print(pen(p, 3) + pen(i, 2.35, 0, 0, "1.75 .25"), "", 2.8, true)),
  style("insular", "Ireland · 8th c. · Insular illumination", "#143d39", "#ffdb81", (p, i) =>
    wheel(4, line(i, 5, "M0 32Q30 5 14 8T33 0") + line("#ca542f", 2.7, "M0 32Q30 5 14 8T33 0")) +
    print(pen(i, 3.4) + pen("#a53929", 2.4) + pen(i, .8), "rotate(-8)", 2.9)),
  style("gothic", "France · 13th c. · Gothic stained glass", "#16142c", "#fff7c3", (p, i) =>
    wheel(12, cut("#254aab", "M50 50L37 0H63Z") + cut("#cc324f", "M50 38Q30 8 50 4Q70 8 50 38") +
      line(p, 2, "M50 50L37 0M50 38Q30 8 50 4Q70 8 50 38")) +
    disc("#227080", 50, 50, 34) + print(pen(p, 4) + pen(i, 2.2), "", 2.65)),
  style("nasrid", "Granada · 14th c. · Nasrid geometric tilework", "#f9edcb", "#163857", (p, i) =>
    tile(20, 20, cut("#13847a", "M0 6H6V0H14V6H20V14H14V20H6V14H0Z") + cut(i, "M10 2L18 10L10 18L2 10Z")) +
    wheel(8, cut("#cc9538", "M21 20H79L50 90Z")) + wheel(8, cut(p, "M23 23H77L50 87Z")) +
    print(pen(i, 2.5), "", 2.55, true)),
  style("herat", "Persia · 15th c. · Herat miniature painting", "#183971", "#ffe4a1", (p, i) =>
    tile(16, 16, line("#5b928e", 1, "M0 16Q0 0 16 0M0 16Q16 16 16 0") + disc("#ed906e", 8, 8, 2)) +
    cut(i, "M50 3Q59 14 72 15T86 30Q87 43 97 50Q87 57 86 70T72 85Q59 86 50 97Q41 86 28 85T14 70Q13 57 3 50Q13 43 14 30T28 15Q41 14 50 3") +
    print(pen(p, 2.15) + pen("#b33c49", .55, .45, .15), "", 2.8)),
  style("ethiopian", "Ethiopia · 15th c. · Solomonic manuscript painting", "#ffcf45", "#301830", (p, i) =>
    rect("#ba3429", 0, 0, 100, 47) + line(i, 3, "M0 47H100") +
    repeat(6, (k) => line("#17694c", 3, `M${k * 18 - 4} 98l8-10 8 10`)) +
    print(pen(i, 3.9) + pen("#ffefc6", 2) + pen(p, .8), "translate(0 -4)", 2.95)),

  // Ink, woodblock, textile and folk traditions
  style("song", "China · Southern Song · ink landscape", "#f2efe0", "#202924", (p, i) =>
    blend("#76857e", p) + cut(wash, "M0 18L16 7L30 39L42 31L71 90H0Z") +
    cut("#acb4a9", "M100 57L84 71L71 68L38 100H100Z") + rect("#b3412c", 83, 9, 7, 12) +
    print(pen("#82918b", 2.9, -.45, .4) + pen(i, 1.85) + pen(i, .45, .9, -.8, "5 .6 1 3"), "rotate(-7) translate(2 1)", 3.1)),
  style("ming-blue", "China · Ming dynasty · blue and white porcelain", "#f7f8e8", "#103e85", (p, i) =>
    wheel(12, line(i, 1.8, "M38 3Q50 2 50 13Q50 2 62 3M43 0Q50 13 57 0") + disc(i, 50, 16, 1.5)) +
    disc(i, 50, 50, 33) + disc(p, 50, 50, 32) +
    print(pen("#86adda", 3.1) + pen(i, 1.95), "", 2.65)),
  style("jianzhi", "China · Qing dynasty · northern paper cutting", "#c52227", "#fff4d8", (p, i) =>
    wheel(4, cut(i, "M3 3Q32 4 24 13Q19 18 13 11Q18 19 13 24Q4 32 3 3M36 3L50 11L64 3Z")) +
    print(pen(i, 3.1) + pen(p, .6, 0, 0, "2 2"), "", 2.9, true)),
  style("rinpa", "Japan · 17th c. · Rinpa screens", "#d9a634", "#202328", (p, i) =>
    rect("#edbf56", 25, 0, 25, 100) + rect("#edbf56", 75, 0, 25, 100) +
    cut("#1f6065", "M-5 60C88 112 28 0 105 8V37C50 28 111 123-5 93Z") +
    print(pen("#ffe595", 3.9) + pen(i, 2.45), "translate(-4 4) rotate(-12)", 3.2) +
    repeat(3, (k) => disc("#fff7db", 75 + k * 8, 77 - k * 5, 4))),
  style("ukiyo-e", "Japan · Edo period · ukiyo-e landscape prints", "#f5e5bd", "#152d50", (p, i) =>
    blend("#5495ab", p) + rect(wash, 0, 0, 100, 70) + disc("#dd5037", 73, 24, 16) +
    cut(i, "M0 68Q16 90 36 78T69 80Q89 89 100 57V100H0Z") +
    repeat(3, (k) => line(p, 1.5, `M-3 ${80 + k * 6}q20 13 39 4t34 1q18 7 35-11`)) +
    print(pen(p, 3.9) + pen(i, 2.4) + pen("#31718e", .6, 0, -.4), "translate(-4 -6)", 2.9)),
  style("minhwa", "Korea · late Joseon · minhwa", "#f5d69f", "#392733", (p, i) =>
    disc("#d64434", 50, 50, 40) + disc("#f4aa54", 50, 50, 34) +
    wheel(4, cut("#257974", "M0 23Q9 0 28 0Q29 12 17 10Q21 21 0 23") + disc(p, 12, 8, 3)) +
    print(pen(i, 3.2) + pen("#fff5ce", 1.3), "rotate(6)", 2.95)),
  style("warli", "India · 20th c. Maharashtra · Warli wall painting", "#94442b", "#fff6dd", (p, i) =>
    wheel(4, repeat(7, (j) => cut(i, `M${j * 12 + 8} 3h10l-10 10h10Z`))) +
    print(pen(i, 1.9) + pen(i, .55, .2, 1.35, ".2 1.4"), "", 2.85, true)),
  style("madhubani", "India · 20th c. Bihar · Mithila kachni painting", "#ffe9b9", "#2a1922", (p, i) =>
    tile(12, 12, cut("#eb7347", "M0 12V0H12Z") + line(i, 1.2, "M0 12L12 0M0 6L6 0M6 12L12 6")) +
    disc(i, 50, 50, 43) + disc(p, 50, 50, 41) +
    print(pen(i, 3.4) + pen(p, 1.85) + pen(i, .85, 0, 0, ".4 .85"), "", 2.9, true)),
  style("batik", "Java · 19th c. · parang batik", "#31263a", "#fce6ad", (p, i) =>
    group("rotate(-40 50 50)", repeat(10, (k) => group(`translate(${k * 16 - 22} -30)`,
      line("#bd7850", 6, "M6 0q10 10 0 20t0 20t0 20t0 20t0 20t0 20t0 20t0 20") +
      repeat(10, (j) => disc(i, 14, j * 16, 1.3))))) +
    print(pen(p, 5.5) + pen(i, 2.6) + pen(p, .7, 0, 0, ".1 1.7"), "rotate(-18)", 3.15)),
  style("ndebele", "South Africa · 20th c. · Ndebele house painting", "#fef6df", "#231d28", (p, i) =>
    wheel(4, cut(i, "M0 0H54V9H28V19H19V28H9V50H0Z") +
      cut("#028b90", "M3 3H44V6H24V15H15V24H6V44H3Z") + rect("#da3041", 7, 7, 6, 6)) +
    print(pen(i, 3.45) + pen("#f19428", 1.45), "", 2.8, true)),

  // European printmaking and painting
  style("renaissance", "Italy · 15th c. · Renaissance perspective", "#efe1ba", "#5a2e25", (p, i) =>
    rect("#8aafa8", 0, 0, 100, 55) +
    repeat(11, (k) => line("#ae754e", .85, `M50 55L${k * 22 - 60} 100`)) +
    line("#ae754e", 1, "M0 60H100M0 68H100M0 80H100M0 97H100") +
    cut(p, "M14 74V44A36 36 0 0 1 86 44V74Z") +
    print(pen("#b98457", 2.6, .45, .55) + pen(i, 1.8), "translate(0 -5)", 2.8)),
  style("burin", "Germany · 16th c. · copperplate engraving", "#fff3d8", "#242323", (p, i) =>
    tile(9, 9, line(i, .65, "M-1 1L1-1M0 9L9 0M8 10L10 8M0 0L9 9")) +
    print(pen(p, 6) + pen(i, 3.2) + pen(p, 1.95) + pen(i, 1.6, 0, 0, ".32 .42"), "rotate(-13)", 3.25, true)),
  style("tenebrism", "Italy · 17th c. · Baroque tenebrism", "#150f12", "#ffe7a7", (p, i) =>
    blend("#b9672d", p) + cut(wash, "M0 0H27L100 85V100H51L0 19Z") +
    print(pen(p, 4, .6, .8) + pen("#b85e30", 3) + pen(i, 1.8, -.45, -.65), "rotate(-17) skewX(-9)", 3.05)),
  style("delft", "Netherlands · 17th c. · Delftware tiles", "#e4f3ee", "#21539b", (p, i) =>
    wheel(4, line(i, 2, "M2 33V2H33M3 3C40 0 2 25 8 9C23 2 3 39 3 3") + disc(i, 17, 17, 2.5)) +
    print(pen("#739cbe", 2, .4, .55) + pen(i, 1.7), "translate(0 -3)", 3) +
    line(i, 1.2, "M25 84H76M35 88H62")),
  style("rococo", "France · 18th c. · Rococo", "#f6d8d4", "#734140", (p, i) =>
    blend("#a3dad1", "#fff7db") + disc(wash, 50, 50, 42) +
    wheel(2, line("#bc873c", 3, "M0 74C21 74-1 17 38 10S58 28 49 18M64 7Q86-1 96 30") +
      disc("#fff8da", 14, 23, 6) + disc("#cb796d", 18, 16, 4)) +
    print(pen("#fff9da", 3.6) + pen(i, 2.7) + pen("#edbb67", .95), "rotate(14)", 2.8)),
  style("romantic", "Germany · 19th c. · Romantic landscape", "#273346", "#ffefce", (p, i) =>
    blend("#737f9a", "#f49767") + rect(wash, 0, 0, 100, 100) + disc(i, 50, 58, 35) +
    cut("#82556a", "M0 34L26 74L52 82L75 66L100 41V100H0Z") +
    cut(p, "M0 46L18 80L39 90L67 84L100 63V100H0Z") +
    print(pen(i, 3.2) + pen(p, 2.2), "translate(0 -5)", 2.75)),
  style("impressionism", "France · 1870s · Impressionism", "#a2e1db", "#1a365e", (p, i) =>
    blend("#e4bee1", "#348bb1") + rect(wash, 0, 0, 100, 100) + disc("#ff9066", 29, 32, 17) +
    repeat(58, (k) => line([p, "#ffe5ad", "#8087be"][k % 3]!, 2.7, `M${k * 37 % 107 - 9} ${k * 29 % 60 + 42}l${k % 12 + 4} -1`)) +
    print(pen("#f8e7ba", 3.7) + pen(i, 2.3) + pen("#5271aa", .9, -.4, .4, "1 1.5"), "rotate(-6)")),
  style("pointillism", "France · 1880s · Neo-Impressionism", "#fff2b4", "#232c74", (p, i) =>
    tile(12, 12, disc("#ee6143", 3, 3, 2.7) + disc("#e99728", 9, 9, 2.8) +
      disc("#47a484", 3, 9, 2.6) + disc("#6498cc", 9, 3, 2.4)) +
    print(pen(p, 5) + pen(i, 2.65, 0, 0, ".05 2.45"), "", 3.25)),
  style("nabis", "France · 1890s · Les Nabis", "#d7b24c", "#482441", (p, i) =>
    cut("#ba5842", "M0 62Q25 36 55 71T100 35V100H0Z") +
    cut("#326451", "M0 0H71Q54 24 29 19T0 48Z") +
    repeat(9, (k) => disc(p, k * 13, 86 + (k % 2) * 7, 2.6)) +
    print(pen(i, 3.5) + pen("#f8e0a6", 1.55), "translate(3 -4) skewX(9)", 3.05)),
  style("art-nouveau", "Belgium · 1890s · Art Nouveau", "#173e41", "#f6d890", (p, i) =>
    wheel(2, line(i, 2, "M0 90C29 65-8 11 40 7S83 37 93 0") +
      cut("#78a581", "M11 65Q-7 27 22 12Q9 28 11 65M34 4Q53 23 68 8Q43 13 34 4") +
      disc("#cf744b", 79, 11, 6)) +
    print(pen("#8aa37a", 3.45) + pen(p, 2.65) + pen(i, 1.5), "scale(.9 1.06)", 2.9)),

  // Modern movements
  style("secession", "Austria · 1900s · Vienna Secession", "#191d26", "#ffdc78", (p, i) =>
    tile(19, 21, rect("#bb822d", 0, 0, 17, 19) + rect(p, 2, 2, 13, 8) +
      rect(i, 4, 4, 9, 4) + rect("#fff8d4", 3, 12, 5, 5)) +
    rect(p, 13, 13, 74, 74) + print(pen(i, 2.9) + pen(p, 1, 0, 0, "1 1"), "", 2.75, true)),
  style("fauvism", "France · 1905 · Fauvism", "#ffb424", "#34175a", (p, i) =>
    cut("#e62952", "M0 10Q85 40 95-10H100V61L52 75L0 56Z") +
    cut("#02a69e", "M-5 72L100 32L70 103L49 79L0 100Z") +
    print(pen("#ffed92", 3.8, .8, -.7) + pen(i, 2.8) + pen(p, .6, .5, .6, "3 2"), "rotate(13) skewX(-10)", 2.7)),
  style("brucke", "Germany · 1900s · Die Brücke woodcuts", "#181a23", "#fcddaa", (p, i) =>
    cut("#d7472b", "M13 8L96 0L82 86L3 100Z") +
    repeat(8, (k) => cut(i, `M${k * 14} 0l-6 ${10 + k % 3 * 5} 10-25Z`)) +
    print(pen(p, 5) + pen(i, 2.8) + pen(p, .7, -.7, 0, "4 2"), "skewY(-14) skewX(-7)", 3.2, true)),
  style("prague", "Czech lands · 1910s · Czech Cubism", "#d4c2a0", "#262534", (p, i) =>
    cut("#72818c", "M0 0L50 35L90 0L100 100L40 63L0 80Z") +
    cut("#a86247", "M50 0L82 69L0 100Z") + cut("#f6e6c2", "M0 20L65 56L100 15L52 90Z") +
    `<defs><clipPath id="facet"><path d="M0 0H50L34 52L80 100H0Z"/></clipPath></defs>` +
    print(pen(p, 4) + pen(i, 2.4), "skewX(12)", 3, true) +
    `<g clip-path="url(#facet)">${print(pen(i, 3.5) + pen("#fff5d9", 1.7), "skewX(-1)", 3, true)}</g>`),
  style("futurism", "Italy · 1910s · Futurism", "#182f54", "#fffbd8", (p, i) =>
    cut("#d23f27", "M0 4L100 51L0 100L33 49Z") + cut("#f19536", "M0 22L93 49L0 68Z") +
    print(pen("#d24128", 2, -5) + pen(p, 2.4, -3) + pen("#ed7640", 2, -1.5) + pen(p, 3.6) + pen(i, 2),
      "translate(7 0) skewX(-20)", 2.8, true)),
  style("suprematism", "Russia · 1910s · Suprematism", "#f6f1dc", "#18171d", (p, i) =>
    group("rotate(26 50 50)", rect("#d22b1a", 57, 4, 26, 26) + rect("#21419a", 7, 74, 74, 5) +
      rect(i, 32, 82, 19, 3)) + disc("#f4be1f", 14, 44, 9) +
    print(pen(p, 4.4) + pen(i, 2.95), "translate(-3 -4) rotate(-22)", 2.7, true)),
  style("de-stijl", "Netherlands · 1917–1930s · De Stijl", "#faf8ea", "#111219", (p, i) =>
    rect("#df2825", 0, 0, 24, 62) + rect("#1844a5", 80, 62, 20, 38) + rect("#ffcf00", 24, 84, 56, 16) +
    line(i, 4, "M24 0V100M80 0V100M0 62H24M80 62H100M0 84H80M24 12H100") +
    print(pen(i, 2.35), "translate(2 -2) scale(.86 1.05)", 2.55, true)),
  style("bauhaus", "Germany · 1920s · Bauhaus", "#f1dfbf", "#1d2025", (p, i) =>
    disc("#e33823", 30, 32, 27) + cut("#f9b600", "M70 8L99 83H37Z") + rect("#17479e", 13, 63, 33, 33) +
    print(pen(p, 4.1) + pen(i, 2.15), "", 3.15, true)),
  style("constructivism", "USSR · 1920s · Constructivist poster", "#f7e8cc", "#1b1b1a", (p, i) =>
    cut("#de281c", "M0 43L100 1V55L0 100Z") + disc(i, 60, 49, 39) +
    line(i, 3, "M0 28L63 0M0 34L81 0M40 100L100 75") +
    print(pen(p, 2.65), "translate(9 0) rotate(-23)", 2.8, true)),
  style("deco", "France · 1920s · Art Deco", "#102533", "#ffc96c", (p, i) =>
    blend("#ffffbd", "#d99532", 24) +
    repeat(15, (k) => group(`rotate(${(k - 7) * 12} 50 92)`, cut("#316165", "M50 92L43-12H57Z"))) +
    line(i, 2, "M5 100V46H14V24H24V14H76V24H86V46H95V100M13 100V55H21M87 100V55H79") +
    print(pen(p, 4.6) + pen(wash, 3.15) + pen(p, .45), "scale(.9 1.09)", 2.9, true)),
  style("muralismo", "Mexico · 1920s–1950s · Mexican muralism", "#eeae59", "#311d26", (p, i) =>
    disc("#b83123", 50, 51, 45) + cut("#36635a", "M0 22L42 75L100 36V100H0Z") +
    cut(i, "M0 63L43 92L100 67V100H0Z") +
    print(pen(i, 4.7, .45, 1.2) + pen(i, 4) + pen("#ffe1a0", 2.2), "translate(0 -5) scale(1.08 .94)", 3.1)),
  style("antropofagia", "Brazil · 1920s · Antropofagia", "#34a6bc", "#173935", (p, i) =>
    disc("#ffe25b", 26, 23, 19) + cut("#007e4e", "M0 49Q33 27 70 62T107 48V100H0Z") +
    cut("#a6c52b", "M0 95Q24 29 52 71T100 61V100H0Z") +
    print(pen(i, 3.7) + pen("#fff3ba", 2.1), "translate(5 0) scale(.8 1.17)", 3.05)),
  style("precisionism", "USA · 1920s–1930s · Precisionism", "#c0d7db", "#1b3246", (p, i) =>
    rect("#9b4532", 0, 29, 25, 71) + rect("#c57545", 12, 10, 8, 90) +
    cut("#557489", "M22 69L100 24V100H22Z") + cut(i, "M63 100V52L87 37V100Z") +
    print(pen(i, 3.25, 1, .7) + pen("#fff5d6", 2.25), "skewY(-10) translate(2 -3)", 2.9, true)),
  style("surrealism", "Belgium · 1930s · Surrealism", "#467cb3", "#1e1a2a", (p, i) =>
    blend(p, "#fddeb7") + rect(wash, 0, 0, 100, 78) + rect("#435746", 0, 78, 100, 22) +
    `<ellipse cx="56" cy="88" rx="29" ry="4" fill="${i}"/>` +
    repeat(3, (k) => disc("#fff7ee", 6 + k * 10, 23 - (k % 2) * 5, 8)) +
    print(pen(i, 3.35) + pen("#fff7ee", 1.85), "translate(4 -8) rotate(8)", 2.95)),
  style("action", "USA · 1940s–1950s · Action painting", "#f6e5c6", "#1a1725", (p, i) =>
    repeat(10, (k) => group(`rotate(${k * 137} 50 50)`,
      line([i, "#276d88", "#bf4833"][k % 3]!, 1 + k % 4, `M-5 ${k * 9}Q87 121 72 -8T15 80`) +
      disc(i, 16, k * 9, 2.5))) +
    print(pen(p, 6.5) + pen(i, 2.6), "rotate(11) skewY(-6)", 3.1)),
  style("color-field", "USA · 1950s · Color Field painting", "#c84736", "#fff1bf", (p, i) =>
    blend("#ffb642", "#f25c27") + rect(wash, 5, 6, 90, 51) + rect("#651b36", 5, 61, 90, 34) +
    print(pen(p, 4) + pen(i, 2.3), "scale(1.13 .94)", 3.05)),
  style("op-art", "Hungary / France · 1960s · Op Art", "#11111d", "#fffcf5", (p, i) =>
    repeat(15, (k) => disc(k % 2 ? p : i, 50 + k % 2, 50, 68 - k * 3.5)) +
    print(pen(p, 5.5) + pen(i, 2.4), "rotate(11)", 3.2)),
  style("pop", "USA · 1960s · Pop Art", "#ffd62f", "#171531", (p, i) =>
    tile(8, 8, disc("#f34936", 4, 4, 2.3)) +
    cut("#fff8e6", "M0 18L34 26L39 0L61 18L92 4L80 34L100 48L78 61L91 97L52 75L23 100L21 69L1 78L17 46Z") +
    print(pen("#00a9da", 4.4, 1.5, 1.4) + pen(i, 3.6) + pen("#f23f42", 1.7), "rotate(-12) translate(-1 -1)", 3.1)),
  style("tingatinga", "Tanzania · 1960s · Tingatinga", "#13182a", "#fff3c2", (p, i) =>
    wheel(10, cut("#20a78a", "M50 20Q34 7 50 0Q66 7 50 20") + disc("#f48321", 50, 8, 5) + disc(i, 50, 7, 2)) +
    print(pen("#e45031", 3.8) + pen(p, 2.4) + pen(i, 1.5, 0, 0, ".1 1.9"), "", 2.7)),
  style("memphis", "Italy · 1980s · Memphis design", "#f5a3b8", "#202039", (p, i) =>
    cut("#53ddcb", "M0 0H100L0 70Z") + disc("#ffda3a", 80, 66, 36) +
    repeat(4, (k) => line(i, 2.4, `M${k * 30 - 5} 8l7 8 7-8 7 8`)) +
    repeat(9, (k) => disc(i, k * 12, 92 - k % 2 * 4, 2)) +
    print(pen("#6355bd", 3.3, -1, 1) + pen(i, 2.9) + pen("#fffdf3", 1.45), "rotate(10)", 2.8)),
];

// Rendezvous hashing: reordering painters cannot reassign owners, and adding
// one only changes owners that choose the new painter. No catalogue state.
function score(owner: string, id: string): number {
  let h = 0x811c9dc5;
  for (const c of `${owner}/${id}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

export function styleFor(owner: string): Style {
  const key = owner.trim().toLowerCase();
  let best = STYLES[0]!;
  let high = -1;
  for (const candidate of STYLES) {
    const value = score(key, candidate.id);
    if (value > high || (value === high && candidate.id < best.id)) {
      best = candidate;
      high = value;
    }
  }
  return best;
}
