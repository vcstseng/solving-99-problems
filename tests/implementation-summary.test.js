import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import summaries from '../src/_data/implementationSummaries.js';
import {parseImplementationSummary,implementationHeadings} from '../src/_lib/implementation-summary.js';
import {implementationFiles} from '../scripts/sync-implementation.mjs';
import categories from '../src/_data/l2Categories.json' with {type:'json'};
import registry from '../src/_data/l2Registry.json' with {type:'json'};

const source=fs.readFileSync(new URL('../src/content/implementation/CS.md',import.meta.url),'utf8');
test('all 17 implementation topics preserve the five-part structure, evidence boundaries and actual L2 links',()=>{
  const data=summaries();
  assert.deepEqual(Object.keys(data).sort(),Object.keys(categories.categories).sort());
  const titles=new Set();
  for(const [code,summary] of Object.entries(data)) {
    assert.deepEqual(summary.sections.map(s=>s.title),implementationHeadings,code);
    assert.ok(summary.sections.every(s=>s.html.length>50),code);
    assert.ok(summary.evidenceHtml.length>50,code);
    assert.ok(!JSON.stringify(summary).includes('編輯依據'),code);
    assert.ok(!JSON.stringify(summary).includes('cases/problem_'),code);
    titles.add(summary.title);
    const links=[...summary.readingHtml.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.ok(links.length>=2&&links.length<=3,code);
    for(const link of links) {
      const id=link.match(/^\/problems\/([a-z]+\d+)\/$/)?.[1].toUpperCase();
      assert.ok(id&&categories.categories[code].ids.includes(id),`${code}: ${link}`);
      assert.equal(registry[id].enabled,true,id);
      const original=fs.readFileSync(new URL('../src/content/l2/'+registry[id].file,import.meta.url),'utf8');
      const title=original.match(/^# (.+)$/m)[1].trim();
      assert.ok(summary.readingHtml.includes(title),id+' retains its original L2 title');
    }
  }
  assert.equal(titles.size,17);
  assert.match(data.CS.introductionHtml,/導入設計示例/);
  assert.match(data.CS.evidenceHtml,/尚未驗證真實工單/);
  assert.match(data.VER.evidenceHtml,/校準改善目標未達成/);
  assert.match(data.COL.evidenceHtml,/CONDITIONAL/);
});
test('implementation provenance accounts for all 99 registered L2 documents and each governance summary',()=>{
  const seen=new Set();
  for(const [code,category] of Object.entries(categories.categories)) {
    const markdown=fs.readFileSync(new URL('../src/content/implementation/'+implementationFiles[code],import.meta.url),'utf8');
    const provenance=markdown.split('## 編輯依據')[1];
    assert.ok(provenance,code);
    assert.ok(provenance.includes('website governing ai/'+code+'.md'),code);
    for(const id of category.ids) {
      assert.ok(provenance.includes('website layer 2/'+registry[id].file),`${code}: ${id}`);
      seen.add(id);
    }
  }
  assert.equal(seen.size,99);
});
test('implementation reflects Markdown updates, rejects incomplete sections and escapes raw HTML',()=>{
  assert.equal(parseImplementationSummary(source.replace('把客服 AI 放進工作流程，還需要補上哪些環節？','更新後標題')).title,'更新後標題');
  assert.throws(()=>parseImplementationSummary(source.replace('05｜營運驗證','06｜營運驗證')),/five sections/);
  const data=parseImplementationSummary(source.replace('先選定','<script>alert(1)</script>先選定'));
  assert.ok(!data.sections[0].html.includes('<script>'));
  assert.ok(data.sections[0].html.includes('&lt;script&gt;'));
});

test('unknown or duplicate implementation headings cannot silently disappear',()=>{
  assert.throws(()=>parseImplementationSummary(source+'\n## 風險補充\n\n新的限制。'),/Unsupported implementation section: 風險補充/);
  assert.throws(()=>parseImplementationSummary(source+'\n## 實作與驗證現況\n\n另一段。'),/Duplicate implementation section/);
});
