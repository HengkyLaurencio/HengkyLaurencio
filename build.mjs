// Renders dist/*.svg. Usage: GITHUB_TOKEN=... node build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { log, login, person, projects, tags } from "./data.mjs";

// Same palette as the portfolio's globals.css
export const themes = {
  dark: { bg: "#0a0d12", surface: "#10141b", border: "#1c222c", text: "#e6e8eb", muted: "#8a93a3", accent: "#7ee787", mod: "#e3b341", del: "#f47067" },
  light: { bg: "#f6f5f1", surface: "#ffffff", border: "#e4e2dc", text: "#15171b", muted: "#62666e", accent: "#1a7f33", mod: "#8f5d00", del: "#c9372c" },
};

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// FNV-1a, same as the portfolio's lib/hash.ts, so hashes match.
export function shortHash(input) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) h = Math.imul(h ^ input.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

// Animations only define `from`: without animation support the finished picture shows.
const svg = (w, h, c, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<style>
text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;white-space:pre}
.t{fill:${c.text}}.m{fill:${c.muted}}.a{fill:${c.accent}}.y{fill:${c.mod}}.b{font-weight:700}
.in{animation:in .5s ease-out backwards}
.draw{stroke-dasharray:1;animation:draw .7s ease-out backwards}
.type{animation:type 1s steps(24) backwards}
.blink{animation:blink 1.1s steps(1) infinite}
.pulse{opacity:0;transform-box:fill-box;transform-origin:center;animation:pulse 2.2s ease-out infinite}
@keyframes in{from{opacity:0;transform:translateY(6px)}}
@keyframes draw{from{stroke-dashoffset:1}}
@keyframes type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes blink{50%{opacity:0}}
@keyframes pulse{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${body}
</svg>
`;

const frame = (w, h, c) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="10" fill="${c.bg}" stroke="${c.border}"/>`;
const text = (x, y, size, cls, s, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}" ${extra}>${s}</text>`;
const at = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

export function hero(c, narrow = false) {
  const W = narrow ? 360 : 860;
  const pad = narrow ? 16 : 36;
  const step = narrow ? 18 : 28; // lane width
  const rowH = narrow ? 70 : 60;
  const top = narrow ? 224 : 272;
  const tx = pad + 8 + 2 * step + (narrow ? 16 : 34); // text column
  const X = (lane) => pad + 8 + lane * step;
  const Y = (i) => top + i * rowH;
  const last = log.length - 1;
  const bottom = Y(last) + (narrow ? 64 : 58);
  const laneColor = [c.muted, c.accent, c.mod];
  const when = (i) => 1.1 + (last - i) * 0.4; // history grows upward, oldest first

  const path = (d, color, delay, extra = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" pathLength="1" class="draw" style="animation-delay:${delay.toFixed(2)}s${extra}"/>`;
  let graph = path(`M${X(0)} ${Y(last)}V${Y(0)}`, c.muted, 1.1, ";animation-duration:2.4s");
  let nodes = "";
  let rows = "";
  log.forEach((r, i) => {
    const x = X(r.lane), y = Y(i), m = X(0), d = rowH / 2, color = i ? laneColor[r.lane] : c.accent;
    const fork = `M${m} ${y + d}C${m} ${y + d / 2} ${x} ${y + d / 2} ${x} ${y}`;
    if (r.status === "active") graph += path(`${fork}V${Y(0) - 14}`, color, when(i));
    if (r.status === "merged") graph += path(`${fork}C${x} ${y - d / 2} ${m} ${y - d / 2} ${m} ${y - d}`, color, when(i));
    if (r.status === "active" || i === 0) nodes += `<circle cx="${x}" cy="${y}" r="6" fill="${color}" class="pulse" ${at(when(i) + 0.5)}/>`;
    nodes += `<circle cx="${x}" cy="${y}" r="6" fill="${r.status === "merged" || i === last ? c.bg : color}" stroke="${color}" stroke-width="2.5" class="in" ${at(when(i))}/>`;

    const head = `<tspan class="y">${shortHash(r.slug)}</tspan> <tspan class="a b">${esc(r.ref)}</tspan>`;
    const plus = `<tspan class="a">+ </tspan>`;
    const body = narrow
      ? text(tx, y - 4, 12, "t", head) +
        text(tx, y + 14, 12, "t b", esc(r.title)) +
        text(tx, y + 31, 12, "m", r.stat ? `${plus}<tspan class="t b">${esc(r.stat[0])}</tspan> ${esc(r.stat[1])}` : plus + esc(r.short))
      : text(tx, y - 2, 15, "t", `${head} <tspan class="t b">${esc(r.title)}</tspan>`) +
        text(tx, y + 19, 13, "m", plus + esc(r.detail)) +
        (r.stat ? text(W - pad, y + 4, 26, "t b", esc(r.stat[0]), 'text-anchor="end"') + text(W - pad, y + 21, 12, "m", esc(r.stat[1]), 'text-anchor="end"') : "");
    rows += `<g class="in" ${at(when(i) + 0.15)}>${body}</g>`;
  });

  // git tag pills, wrapped by estimated monospace width (0.62em)
  let px = pad, py = bottom + 22, pills = "";
  tags.forEach((t, i) => {
    const w = Math.ceil(t.length * 12 * 0.62) + 20;
    if (px + w > W - pad) {
      px = pad;
      py += 32;
    }
    pills += `<g class="in" ${at(when(0) + 0.8 + i * 0.12)}><rect x="${px}" y="${py}" width="${w}" height="24" rx="12" fill="${c.surface}" stroke="${c.border}"/>${text(px + 10, py + 16, 12, "y", esc(t))}</g>`;
    px += w + 8;
  });
  const H = py + 24 + pad;

  const ns = narrow ? 30 : 60;
  const nw = Math.round(person.name.length * ns * 0.6); // textLength pins the width on every font
  const ny = narrow ? 122 : 150;
  const prompt = (y, s, delay) => text(pad, y, narrow ? 12 : 15, "t type", `<tspan class="a">$ </tspan>${esc(s)}`, at(delay));
  const dots = [c.del, c.mod, c.accent].map((f, i) => `<circle cx="${20 + i * 18}" cy="20" r="5.5" fill="${f}"/>`).join("");
  const body =
    frame(W, H, c) +
    `<path d="M1 40H${W - 1}" stroke="${c.border}"/>` +
    dots +
    text(W / 2, 24, 12, "m", "hengky@jakarta: ~/career", 'text-anchor="middle"') +
    prompt(narrow ? 72 : 80, narrow ? "git log --graph" : 'git log --graph --author="hengky"', 0.1) +
    text(pad, ny, ns, "t b in", esc(person.name), `textLength="${nw}" lengthAdjust="spacingAndGlyphs" ${at(0.5)}`) +
    `<rect x="${pad + nw + 6}" y="${ny - ns * 0.1}" width="${ns * 0.5}" height="${ns * 0.12}" fill="${c.accent}" class="blink"/>` +
    text(pad, ny + (narrow ? 28 : 36), narrow ? 15 : 20, "a b in", esc(person.role), at(0.7)) +
    text(pad, ny + (narrow ? 48 : 60), narrow ? 12 : 14, "m in", esc(narrow ? person.short : person.tagline), at(0.8)) +
    graph + nodes + rows + prompt(bottom, "git tag", when(0) + 0.5) + pills;
  return svg(W, H, c, "Hengky Laurencio's career drawn as a git log", body);
}

const CW = 400, CH = 156;
const card = (c, label, head, body) =>
  svg(CW, CH, c, label, frame(CW, CH, c) + `<path d="M1 34H${CW - 1}" stroke="${c.border}"/>` + text(16, 22, 12, "m", esc(head)) + body);

export function projectCard(c, p) {
  const bw = p.badge ? p.badge.length * 7.5 + 18 : 0;
  const badge = p.badge
    ? `<rect x="${CW - 16 - bw}" y="46" width="${bw}" height="22" rx="11" fill="none" stroke="${c.mod}"/>${text(CW - 16 - bw / 2, 61, 12, "y b", esc(p.badge), 'text-anchor="middle"')}`
    : "";
  const lines = p.lines
    .map((l, i) => `<rect x="10" y="${79 + i * 21}" width="${CW - 20}" height="20" fill="${c.accent}" opacity=".1"/>` + text(16, 93 + i * 21, 13, "t", `<tspan class="a">+ </tspan>${esc(l)}`))
    .join("");
  return card(c, `${p.title}: ${p.lines.join(", ")}`, `diff --git a/${p.slug}`, text(16, 65, 20, "t b", esc(p.title)) + badge + lines + text(16, 142, 12, "m", esc(p.tech)));
}

export function statsCard(c, s) {
  const items = [[s.contributions, "contributions"], [s.repos, "public repos"], [s.stars, "stars"]];
  const body = items.map(([n, l], i) => text(24 + i * 138, 88, 32, "t b", n) + text(24 + i * 138, 110, 12, "m", l)).join("");
  return card(c, items.map((i) => i.join(" ")).join(", "), "$ git shortlog -sn", body + text(24, 140, 12, "m", "contributions: last 12 months"));
}

export function langsCard(c, s) {
  const body = s.langs
    .map(([n, p], i) => {
      const y = 46 + i * 21;
      return (
        text(16, y + 11, 12, "t", esc(n)) +
        `<rect x="150" y="${y + 2}" width="190" height="8" rx="4" fill="${c.border}"/><rect x="150" y="${y + 2}" width="${Math.max(4, (190 * p) / 100)}" height="8" rx="4" fill="${c.accent}"/>` +
        text(CW - 16, y + 11, 12, "m", `${p}%`, 'text-anchor="end"')
      );
    })
    .join("");
  return card(c, "Top languages: " + s.langs.map(([n, p]) => `${n} ${p}%`).join(", "), "$ du --by-language", body);
}

export function summarize(user) {
  const bytes = {};
  for (const r of user.repositories.nodes) for (const e of r.languages.edges) bytes[e.node.name] = (bytes[e.node.name] ?? 0) + e.size;
  const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  return {
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    langs: Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, b]) => [n, Math.round((b / total) * 100)]),
  };
}

async function fetchUser() {
  // shortcut: first 100 repos only, paginate when there are more
  const query = `query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions}} repositories(first:100,privacy:PUBLIC,isFork:false,ownerAffiliations:OWNER){totalCount nodes{stargazerCount languages(first:20){edges{size node{name}}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ query, variables: { l: login } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors || !json.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json.message)}`);
  return json.data.user;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const stats = summarize(await fetchUser());
  mkdirSync("dist", { recursive: true });
  for (const [name, c] of Object.entries(themes)) {
    const out = { hero: hero(c), "hero-narrow": hero(c, true), stats: statsCard(c, stats), langs: langsCard(c, stats) };
    for (const p of projects) out[p.slug] = projectCard(c, p);
    for (const [f, s] of Object.entries(out)) writeFileSync(`dist/${f}-${name}.svg`, s);
  }
}
