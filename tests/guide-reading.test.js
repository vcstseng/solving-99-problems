import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/_data/problemCatalogue.js';
import governance from '../src/_data/governanceSummaries.js';
import implementation from '../src/_data/implementationSummaries.js';
import { guideReadingLinks, validateGuideReading } from '../src/_lib/guide-reading.js';
import { parseGovernanceSummary } from '../src/_lib/governance-summary.js';
import { parseImplementationSummary } from '../src/_lib/implementation-summary.js';
import fs from 'node:fs';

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

test('six contextual chapter links retain complete-case entries and resolve to original L2 headings',()=>{
  for(const guides of [governance(),implementation()]){
    for(const code of ['CS','AIM','F']){
      const guide=guides[code];
      assert.equal(guide.chapterLinks.length,1,code);
      assert.ok(!guide.readingLinks[0].url.includes('#'),'complete-case entry stays at the overview');
      assert.equal(validateGuideReading(guide,code,problems),guide);
    }
    assert.deepEqual(guides.S.chapterLinks,[],'unreviewed topics do not get invented chapter links');
  }
});

test('stale chapter anchors, titles and links outside the reading list fail publication',()=>{
  const guide=governance().CS;
  const chapter=guide.chapterLinks[0];
  const check=link=>validateGuideReading({...guide,chapterLinks:[link]},'CS',problems);
  assert.throws(()=>check({...chapter,url:'/problems/cs07/#missing'}),/anchor does not exist/);
  assert.throws(()=>check({...chapter,label:'CS07｜過期的章節名稱'}),/chapter title differs/);
  assert.throws(()=>check({...chapter,url:'/problems/cs01/#business-01'}),/authored reading case/);
  assert.throws(()=>check({...chapter,url:'/problems/cs07/#business-04#technical'}),/authored reading case/);
  assert.throws(()=>validateGuideReading({...guide,chapterLinks:[chapter,chapter]},'CS',problems),/duplicate chapter/);
  assert.throws(()=>validateGuideReading({...guide,chapterHtml:'<p>沒有連結</p>',chapterLinks:[]},'CS',problems),/requires an explicit L2 chapter link/);
});

test('chapter guidance preserves Markdown prose instead of extracting links and dropping context',()=>{
  for(const [folder,parse] of [['governance',parseGovernanceSummary],['implementation',parseImplementationSummary]]){
    const source=fs.readFileSync(new URL(`../src/content/${folder}/CS.md`,import.meta.url),'utf8');
    const guide=parse(source.replace('## 章節導引','## 章節導引\n\n先閱讀對應段落，再返回完整案例。'));
    assert.match(guide.chapterHtml,/先閱讀對應段落，再返回完整案例。/);
    assert.equal(guide.chapterLinks.length,1);
    assert.equal(validateGuideReading(guide,'CS',problems),guide);
  }
});
