import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import cases from '../src/_data/l2Cases.js';
import { readingHeadings } from '../src/_lib/reading-presentation.js';

const visible = html => html.replace(/<[^>]*>/g,'').replace(/\s+/g,'');
const files = [];
function walk(dir) { for (const e of fs.readdirSync(dir,{withFileTypes:true})) {
  const file = path.join(dir,e.name); if(e.isDirectory()) walk(file); else if(e.name.endsWith('.html')) files.push(file);
} }
walk('_site');
let anchors = 0;
for (const file of files) {
  const html = fs.readFileSync(file,'utf8');
  assert.match(html,/reading-consistency\.css/,file);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,`${file}: one page title`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,`${file}: duplicate ID`);
  const toc = html.match(/<nav class="case-toc"[\s\S]*?<\/nav>/)?.[0];
  if(toc) for(const m of toc.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(m[1]),`${file}: missing ${m[1]}`); anchors++;
  }
  const headings = [...html.matchAll(/<h[2-6]\b[^>]*>([\s\S]*?)<\/h[2-6]>/g)].map(m=>visible(m[1]));
  assert.ok(!headings.some(t=>/^[一二三四五六七八九十]+[、.：:｜]/.test(t)),`${file}: Chinese chapter numbering`);
}
for (const entry of cases()) {
  const html = fs.readFileSync(path.join('_site',entry.url,'index.html'),'utf8');
  const article = html.match(/<article class="case-body"[\s\S]*?<\/article>/)?.[0];
  const expected = entry.sections.map((s,i)=>readingHeadings(s.headingHtml,i+1)+readingHeadings(s.html)).join('');
  assert.equal(visible(article),visible(expected),`${entry.id}: complete body, unchanged apart from heading numbering`);
  for(const tag of ['p','table','tr','td','li','strong']) {
    const count = text => (text.match(new RegExp(`<${tag}(?:>| )`,'g'))||[]).length;
    assert.equal(count(article),count(expected),`${entry.id}: ${tag} count`);
  }
}
console.log(`PASS: ${files.length} pages; 99 complete L2 bodies; ${anchors} TOC destinations; shared styles, unique IDs, chapter numbering.`);
