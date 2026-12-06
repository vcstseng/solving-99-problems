import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import summaries from '../src/_data/governanceSummaries.js';
import { parseGovernanceSummary } from '../src/_lib/governance-summary.js';
import categories from '../src/_data/l2Categories.json' with { type:'json' };
import registry from '../src/_data/l2Registry.json' with { type:'json' };
import { governanceFiles } from '../scripts/sync-governance.mjs';

const source=fs.readFileSync(new URL('../src/content/governance/CS.md',import.meta.url),'utf8');
test('all 17 formal categories have substantive summaries in the same four-part structure',()=>{
  const data=summaries();
  assert.deepEqual(Object.keys(data).sort(),Object.keys(categories.categories).sort());
  for (const [code,summary] of Object.entries(data)) {
    assert.deepEqual(summary.sections.map(s=>s.title),['01｜依據與範圍','02｜權限與責任','03｜檢查與介入','04｜變更與持續驗證'],code);
    assert.ok(summary.title.length>10,code);
    assert.ok(summary.introductionHtml.length>35,code);
    assert.ok(summary.evidenceHtml.length>40,code);
    assert.ok(summary.sections.every(s=>s.html.length>35),code);
    assert.ok(!JSON.stringify(summary).includes('cases/problem_'),code);
    assert.equal(summary.readingLinks.length,2,code+' has explicit existing problem L2 links');
    assert.ok(summary.readingLinks.every(link=>/^\/problems\/[a-z]+\d+\/$/.test(link.url)),code);
  }
  assert.match(data.CS.evidenceHtml,/尚未建立/);
  assert.match(data.CS.evidenceHtml,/候選設計/);
  assert.ok(!JSON.stringify(data).includes('cases/problem_'));
});
test('editorial provenance covers all 99 current L2 files without importing extra folder documents',()=>{
  const seen=new Set();
  for(const [code,category] of Object.entries(categories.categories)) {
    const markdown=fs.readFileSync(new URL('../src/content/governance/'+governanceFiles[code],import.meta.url),'utf8');
    for(const id of category.ids) {
      assert.ok(markdown.includes('website layer 2/'+registry[id].file),code+': '+id);
      seen.add(id);
    }
  }
  assert.equal(seen.size,99);
});
test('Markdown edits reach the summary with authored reading links and without editorial provenance',()=>{
  const data=parseGovernanceSummary(source.replace('客服 AI，哪些事情可以交給它決定？','客服測試標題'));
  assert.equal(data.title,'客服測試標題');
  assert.equal(data.readingLinks[0].url,'/problems/cs07/');
  assert.throws(()=>parseGovernanceSummary(source.replace('## 04｜','## 未編號｜')),/four numbered/);
  assert.throws(()=>parseGovernanceSummary(source.replace('03｜檢查與介入','05｜檢查與介入')),/shared order/);
});

test('unknown or duplicate governance headings fail instead of silently dropping content',()=>{
  assert.throws(()=>parseGovernanceSummary(source+'\n## 新增限制\n\n必須保留的內容。'),/unsupported section: 新增限制/);
  assert.throws(()=>parseGovernanceSummary(source+'\n## 現有證據\n\n另一段。'),/Duplicate governance section/);
  const data=parseGovernanceSummary(source.replace('## 01｜依據與範圍','### 不同情境\n\n既有段落。\n\n## 01｜依據與範圍'));
  assert.match(data.introductionHtml,/不同情境/);
});
test('raw Markdown HTML cannot become executable summary content',()=>{
  const data=parseGovernanceSummary(source.replace('確認適用政策','<script>alert(1)</script>確認適用政策'));
  assert.ok(!data.sections[0].html.includes('<script>'));
  assert.ok(data.sections[0].html.includes('&lt;script&gt;'));
});
