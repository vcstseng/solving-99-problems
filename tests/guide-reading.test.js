import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/_data/problemCatalogue.js';
import governance from '../src/_data/governanceSummaries.js';
import implementation from '../src/_data/implementationSummaries.js';
import { guideReadingLinks, validateGuideReading } from '../src/_lib/guide-reading.js';

const {problems}=catalogue();
test('all 34 guides resolve their authored links to the current category and L2 title',()=>{
  for(const guides of [governance(),implementation()]){
    for(const [code,guide] of Object.entries(guides)) assert.equal(validateGuideReading(guide,code,problems),guide);
  }
});
test('stale titles, unknown links, duplicate links and cross-category links fail publication',()=>{
  const p=problems.find(p=>p.id==='CS07');
  const link={url:p.detailUrl,label:`${p.id}｜${p.title}`};
  const check=(links,code='CS')=>validateGuideReading({readingLinks:links},code,problems);
  assert.throws(()=>check([]),/requires explicit/);
  assert.throws(()=>check([{...link,label:'CS07｜舊標題'}]),/title differs/);
  assert.throws(()=>check([{...link,url:'/problems/missing/'}]),/invalid or out-of-category/);
  assert.throws(()=>check([link],'P'),/out-of-category/);
  assert.throws(()=>check([link,link]),/duplicate reading/);
  assert.throws(()=>check([{...link,url:'https://example.com/'}]),/invalid/);
});
test('reading links are extracted from Markdown including formatted labels, not raw HTML',()=>{
  assert.deepEqual(guideReadingLinks('- [**CS07**｜測試](/problems/cs07/)'),[{url:'/problems/cs07/',label:'CS07｜測試'}]);
  assert.deepEqual(guideReadingLinks('<a href="/problems/cs07/">CS07</a>'),[]);
});
