import assert from "node:assert/strict";
import test from "node:test";
import { esc, hero, langsCard, projectCard, shortHash, statsCard, summarize, themes } from "./build.mjs";
import { projects } from "./data.mjs";

const repo = (stars, ...langs) => ({ stargazerCount: stars, languages: { edges: langs.map(([name, size]) => ({ size, node: { name } })) } });
const stats = summarize({
  contributionsCollection: { contributionCalendar: { totalContributions: 60 } },
  repositories: { totalCount: 2, nodes: [repo(3, ["Go", 75]), repo(4, ["Go", 0], ["C<>", 25])] },
});

test("summarize adds up stars and language shares", () => {
  assert.deepEqual(stats, { contributions: 60, repos: 2, stars: 7, langs: [["Go", 75], ["C<>", 25]] });
});

test("esc neutralises XML; hash is FNV-1a", () => {
  assert.equal(esc(`<a b="c">&'`), "&#60;a b=&#34;c&#34;&#62;&#38;&#39;");
  assert.equal(shortHash("a"), "e40c292");
});

test("SVGs are self-contained and escaped", () => {
  for (const c of Object.values(themes))
    for (const s of [hero(c), hero(c, true), statsCard(c, stats), langsCard(c, stats), ...projects.map((p) => projectCard(c, p))]) {
      assert.doesNotMatch(s, /<script|href|url\(|undefined|NaN|C<>/);
      assert.doesNotMatch(s.replace('xmlns="http://www.w3.org/2000/svg"', ""), /https?:/);
    }
});
