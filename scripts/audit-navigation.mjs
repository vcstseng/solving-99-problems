import fs from 'node:fs';
import assert from 'node:assert/strict';
import cases from '../src/_data/l2Cases.js';

const root=fs.readFileSync('_site/index.html','utf8');
const index=root.match(/<ol class="index-results"[\s\S]*?<\/ol>/)?.[0]||'';
const ids=[...index.matchAll(/class="index-id">([^<]+)</g)].map(m=>m[1]);
assert.equal(ids.length,99);
assert.equal(new Set(ids).size,99);
assert.ok(root.includes('id="atlas-load-status"'));
const initial=root.match(/<div id="question-list">([\s\S]*?)<\/div><button id="browse"/)[1];
assert.equal((initial.match(/class="question"/g)||[]).length,7,'server-rendered fallback contains actual CS entries');
for(const entry of cases()){
  const html=fs.readFileSync(`_site${entry.url}index.html`,'utf8');
  assert.ok(html.includes(`data-topic-code="${entry.website.code}"`),entry.id);
  assert.ok(html.includes(`?topic=${entry.website.code}#library`),entry.id+' explicit category fallback');
  const categoryLink=html.match(/<a data-category-return(?:="")? href="([^"]+)"/);
  assert.ok(categoryLink,entry.id+' category breadcrumb');
  assert.ok(categoryLink[1].includes(`?topic=${entry.website.code}#library`),entry.id+' breadcrumb keeps the article category');
  assert.ok(!html.includes('#featured'),entry.id);
  assert.ok(html.includes('class="brand-name"'),entry.id+' shared header');
  assert.ok(html.includes('site-header.css'),entry.id);
}
console.log('PASS: 99 index entries; real server fallback; 99 explicit category returns and shared headers.');
