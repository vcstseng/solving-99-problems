import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import cases from "../src/_data/l2Cases.js";
import research from "../src/_data/research.js";
import registry from "../src/_data/l2Registry.json" with { type: "json" };
import provenance from "../src/_data/l2Provenance.json" with { type: "json" };
import categoryData from '../src/_data/l2Categories.json' with { type: 'json' };
import { markdown, parseL2 } from "../src/_lib/l2.js";

const data = cases();
const sourceFor = entry => fs.readFileSync(new URL(`../src/content/l2/${entry.sourceFile}`, import.meta.url), "utf8");
const visible = html => html.replace(/<[^>]*>/g, "").replace(/\s+/g, "");

test("original eight catalogue entries retain routes while L2 displays current source states", () => {
  const catalogueCases = data.filter(d => registry[d.id].catalogue !== false);
  assert.deepEqual(catalogueCases.map(d => d.id).sort(), ["CS02", "CS07", "DEV04", "L06", "P02", "S01", "VER02", "VER06"]);
  assert.equal(registry.VER02.file, "VER02_L2.md");
  assert.equal(registry.VER06.file, "VER06_L2.md");
  assert.deepEqual(research().problems.filter(p => p.detailUrl).map(p => p.id).sort(), catalogueCases.map(d => d.id).sort());
  assert.equal(data[0].fields["問題分類"], "客戶服務");
  assert.equal(data[0].website.category, "客服");
  assert.equal(data[0].fields["探索狀態"], "已完成");
  assert.equal(data[0].website.status, "已完成");
  assert.equal(data[0].humanAcceptance, "pending");
  assert.equal(data[1].humanAcceptance, "pending");
  for (const entry of catalogueCases) {
    const home = research().problems.find(p => p.id === entry.id);
    assert.equal(entry.title, home.title);
    assert.equal(entry.website.status, entry.fields['探索狀態']);
    assert.equal(home.status, '已完成探索');
  }
  assert.match(data[1].fields["探索狀態"], /AI 方案未達預設目標/);
  assert.match(data[1].fields["探索狀態"], /最終人工驗收待完成/);
  assert.throws(() => parseL2(sourceFor(data[0]), "P02"), /ID mismatch/);
});

test("AIM01 uses the shared renderer without changing the homepage or upgrading its research status", () => {
  const pilot = data.find(d => d.id === 'AIM01');
  assert.equal(pilot.url, '/problems/aim01/');
  assert.equal(pilot.title, '公司有十個 AI 專案，應該先投資哪一個？');
  assert.equal(pilot.website.category, '企業 AI 管理');
  assert.equal(pilot.website.status, pilot.fields['探索狀態']);
  assert.match(pilot.website.status, /研究部分完成/);
  assert.equal(pilot.humanAcceptance, 'pending');
  assert.equal(research().problems.length, 99);
  assert.equal(research().problems.some(p => p.id === 'AIM01'), false);
  const html = pilot.sections.map(s => s.html).join('');
  assert.equal((html.match(/class="unpublished-reference"/g) || []).length, 4);
  assert.doesNotMatch(html, /href="\.\.\/cases\//);
  for (const label of ['Research Deep Dive', 'Solution Overview', 'Security &amp; Governance Review', 'Closure']) assert.ok(html.includes(label));
});

test('current categories cover 99 explicit IDs with distinct accessible colours', () => {
  const categories = Object.values(categoryData.categories);
  const ids = categories.flatMap(c => c.ids);
  assert.equal(categories.length, 17);
  assert.equal(ids.length, 99);
  assert.equal(new Set(ids).size, 99);
  assert.equal(new Set(categories.map(c => c.color)).size, categories.length);
  const luminance = hex => {
    const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255)
      .map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    return rgb.reduce((sum,v,i) => sum+v*[.2126,.7152,.0722][i],0);
  };
  for (const category of categories) {
    const [dark,light] = [luminance(category.color),luminance(category.foreground)].sort((a,b)=>a-b);
    assert.ok((light+.05)/(dark+.05) >= 4.5, category.name);
  }
  for (const entry of data) {
    const category = categories.find(c => c.ids.includes(entry.id));
    assert.equal(entry.website.color,category.color);
    assert.equal(entry.website.category,category.name);
  }
  assert.notEqual(categoryData.categories.AIM.color,categoryData.categories.MG.color);
});

test('ten additional L2 cases retain source states without leaking into the old L1 catalogue', () => {
  const ids = ['AIM02','AIM03','AIM04','AIM05','AIM06','AIM07','COL01','COL02','COL03','GOV01'];
  for (const id of ids) {
    const entry = data.find(d => d.id === id);
    assert.ok(entry,id);
    assert.equal(entry.url,`/problems/${id.toLowerCase()}/`);
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(entry.humanAcceptance,'pending');
  }
  const oldGov = research().problems.find(p => p.id === 'GOV01');
  assert.equal(oldGov.detailUrl,null);
  assert.equal(oldGov.completed,false);
});

test('second batch publishes twenty source-driven pages without changing L1 publication', () => {
  const ids = ['GOV02','GOV03','GOV04','GOV05','GOV08','SEC01','SEC02','SEC03','SEC04','SEC05','SEC06','SEC07','VER01','VER03','VER04','VER05','VER07','DEV01','DEV02','DEV03'];
  for (const id of ids) {
    const entry = data.find(d => d.id === id);
    assert.ok(entry,id);
    assert.equal(entry.url,`/problems/${id.toLowerCase()}/`);
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(registry[id].catalogue,false);
    assert.equal(research().problems.find(p => p.id === id)?.detailUrl || null,null);
  }
  const security = data.find(d => d.id === 'SEC01');
  assert.equal(security.fields['問題分類'],'AI 安全｜Indirect Prompt Injection');
  assert.match(security.fields['探索狀態'],/No Observed Incremental Benefit/);
  assert.equal(security.humanAcceptance,'pending');
});

test('VER07 renders all four source equations with exact TeX and accessible MathML', () => {
  const entry = data.find(d => d.id === 'VER07');
  const source = sourceFor(entry);
  const formulas = [...source.matchAll(/^\$\$\s*\n([\s\S]*?)\n\$\$/gm)].map(m => m[1]);
  assert.equal(formulas.length,4);
  assert.equal(entry.hasMath,true);
  const html = entry.sections.map(s => s.html).join('');
  assert.equal((html.match(/class="equation"/g) || []).length,4);
  for (const formula of formulas) assert.ok(html.includes(`<annotation encoding="application/x-tex">${markdown.utils.escapeHtml(formula)}</annotation>`));
  assert.equal((html.match(/<math /g) || []).length,4);
  assert.doesNotMatch(html,/\$\$/);
  assert.equal(data.find(d => d.id === 'AIM01').hasMath,false);
});

test('third batch publishes twenty cases with original states and no L1 activation', () => {
  const ids = ['DEV05','DEV06','DEV07','DEV08','E01','E02','E03','E04','MG01','MG02','MG03','MG04','M01','M02','M03','M04','P01','P03','P04','P05'];
  for (const id of ids) {
    const entry = data.find(d => d.id === id);
    assert.ok(entry,id);
    assert.equal(entry.url,`/problems/${id.toLowerCase()}/`);
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(registry[id].catalogue,false);
    assert.equal(research().problems.find(p => p.id === id)?.detailUrl || null,null);
  }
  assert.match(data.find(d => d.id === 'DEV05').fields['探索狀態'], /NOT VERIFIED/);
  assert.match(data.find(d => d.id === 'P03').fields['探索狀態'], /Fixed Synthetic/);
  assert.equal(data.find(d => d.id === 'P03').humanAcceptance,'pending');
});

test('fourth batch retains finance HR and operations source states without L1 activation', () => {
  const ids = ['F01','F02','F03','F04','F05','F06','F07','F08','H01','H02','H03','H04','H05','H06','H07','O01','O02','O03','O04','O05'];
  const catalogue = research().problems;
  for (const id of ids) {
    const entry = data.find(d => d.id === id);
    assert.ok(entry,id);
    assert.equal(entry.url,`/problems/${id.toLowerCase()}/`);
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(registry[id].catalogue,false);
    assert.equal(catalogue.find(p => p.id === id)?.detailUrl || null,null);
  }
  const operations = data.find(d => d.id === 'O02');
  assert.equal(operations.fields['問題分類'],'營運管理／流程診斷（Process Mining & Exception Analysis）');
  assert.match(operations.fields['探索狀態'],/Fixed Synthetic/);
  assert.equal(operations.humanAcceptance,'pending');
  assert.match(data.find(d => d.id === 'F03').fields['探索狀態'], /NOT VERIFIED/);
});

test('fifth batch retains twenty customer legal supply-chain and sales cases without L1 activation', () => {
  const ids = ['CS01','CS03','CS04','CS05','CS06','L01','L02','L03','L04','L05','SC01','SC02','SC03','SC04','S02','S03','S04','S05','S06','S07'];
  assert.equal(data.length,99);
  assert.equal(data.filter(d => registry[d.id].catalogue === false).length,91);
  const catalogue = research().problems;
  for (const id of ids) {
    const entry = data.find(d => d.id === id);
    assert.ok(entry,id);
    assert.equal(entry.url,`/problems/${id.toLowerCase()}/`);
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(registry[id].catalogue,false);
    assert.equal(catalogue.find(p => p.id === id)?.detailUrl || null,null);
  }
  assert.equal(data.find(d => d.id === 'S02').humanAcceptance,'pending');
  assert.match(data.find(d => d.id === 'CS01').fields['探索狀態'], /NOT VERIFIED/);
});

test('source title notes remain separate from metadata and appear without rewriting', () => {
  const legal = data.find(d => d.id === 'L05');
  assert.equal(legal.titleNoteHtml,'<blockquote>\n<p>Risk-Based Audit Planning &amp; Emerging Risk Intelligence</p>\n</blockquote>\n');
  assert.equal(legal.fields['問題分類'],'Act I｜Legal / Compliance');
  assert.match(legal.fields['探索狀態'],/Foundation PARTIAL/);
  assert.equal(data.find(d => d.id === 'AIM01').titleNoteHtml,'');
});

test('all 99 current cases have explicit files and stable routes, with original eight L3 entrances retained', () => {
  const categoryIds = Object.values(categoryData.categories).flatMap(c => c.ids).sort();
  assert.equal(data.length,99);
  assert.deepEqual(data.map(d => d.id).sort(),categoryIds);
  assert.equal(new Set(data.map(d => d.url)).size,99);
  assert.equal(new Set(data.map(d => d.sourceFile)).size,99);
  for (const entry of data) {
    assert.equal(entry.website.status,entry.fields['探索狀態']);
    assert.equal(entry.url,`/problems/${entry.id.toLowerCase()}/`);
  }
  const engineering = JSON.parse(fs.readFileSync(new URL('../src/_data/l3Registry.json',import.meta.url),'utf8'));
  const legacy = ['CS07','P02','CS02','DEV04','L06','S01','VER02','VER06'];
  for (const id of legacy) {
    assert.ok(engineering[id].enabled);
    assert.ok(data.find(d => d.id === id));
    assert.equal(data.find(d => d.id === id).humanAcceptance,'pending');
  }
  assert.equal(fs.existsSync(new URL('../src/content/l2/VER2_L2.md',import.meta.url)),false);
  assert.equal(fs.existsSync(new URL('../src/content/l2/VER6_L2.md',import.meta.url)),false);
});

test("rendered sections preserve every original body text, heading, list and table exactly once in order", () => {
  for (const entry of data) {
    const source = sourceFor(entry);
    const tokens = markdown.parse(source, {});
    const start = tokens.findIndex((t, i) => i > 2 && t.type === "heading_open");
    const expected = markdown.renderer.render(tokens.slice(start), markdown.options, {});
    const raw = parseL2(source, entry.id, { renderMath:false });
    const actual = raw.sections.map(s => s.headingHtml + s.html).join("");
    assert.equal(visible(actual), visible(expected), entry.id + " full body differs");
    assert.equal((actual.match(/<table>/g) || []).length, tokens.filter(t => t.type === "table_open").length);
    assert.equal((actual.match(/<p>/g) || []).length, (expected.match(/<p>/g) || []).length);
    assert.equal(entry.sections.filter(s => /key-takeaways/.test(s.html)).length, 2);
  }
});

test("the TOC covers major sections and H3; all body headings have unique anchors", () => {
  for (const entry of data) {
    const anchors = entry.sections.flatMap(s => [s.id, ...s.headings.map(h => h.id)]);
    assert.equal(new Set(anchors).size, anchors.length);
    for (const section of entry.sections) for (const h of section.headings) assert.ok(section.html.includes(`id="${h.id}"`));
    assert.deepEqual(entry.sections.map(s => s.key), ["overview", "business", "technical", "scope"]);
    assert.ok(entry.sections.every(s => s.toc.every(h => h.level === 3 && h.children.length === 0)));
  }
  assert.equal(data[0].sections[1].toc.length, 5);
  assert.equal(data[1].sections[1].toc.length, 7);
});

test("major anchors remain stable after inserting H4, and duplicate heading text stays unique", () => {
  const original = parseL2(sourceFor(data[0]), "CS07");
  const inserted = parseL2(sourceFor(data[0]).replace("### A. 政策檢索比較", "### 額外小節\n\n測試段落。\n\n### A. 政策檢索比較"), "CS07");
  const majors = entry => entry.sections.flatMap(s => [s.id, ...s.toc.map(h => h.id)]);
  assert.deepEqual(majors(inserted), majors(original));
  assert.ok(majors(original).includes("business-01"));
  assert.ok(majors(original).includes("business-takeaways"));
  for (const id of ["technical-methods", "technical-tools", "technical-workflow", "technical-takeaways"]) assert.ok(majors(original).includes(id));
  const duplicate = parseL2(sourceFor(data[0]).replace("### A. 政策檢索比較", "### 同名小節\n\n### 同名小節\n\n### A. 政策檢索比較"), "CS07");
  const all = duplicate.sections.flatMap(s => [s.id, ...s.headings.map(h => h.id)]);
  assert.equal(new Set(all).size, all.length);
});

test("Markdown updates change content and TOC without changing the template or a summary JSON", () => {
  const changed = parseL2(sourceFor(data[0]).replace("## 02｜使用技術與工具", "## 新增章節測試\n\n內容更新測試。\n\n## 02｜使用技術與工具"), "CS07");
  assert.ok(changed.sections[2].toc.some(h => h.title === "新增章節測試"));
  assert.ok(changed.sections[2].html.includes("內容更新測試。"));
});

test("original L2 snapshot bytes match their import hashes", () => {
  for (const entry of data) {
    const bytes = fs.readFileSync(new URL(`../src/content/l2/${entry.sourceFile}`, import.meta.url));
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), provenance[entry.id].sha256);
  }
});
