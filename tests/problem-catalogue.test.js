import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import catalogue from '../src/_data/problemCatalogue.js';
import cases from '../src/_data/l2Cases.js';
import { createProblemCatalogue } from '../src/_lib/problem-catalogue.js';
import { parseL2 } from '../src/_lib/l2.js';
import { filterProblems, normalize } from '../public/assets/library-model.js';

const read = file => JSON.parse(fs.readFileSync(new URL(`../src/_data/${file}`, import.meta.url), 'utf8'));
const options = { categories: read('l2Categories.json').categories,
  metadata: read('researchMetadata.json'), engineering: read('l3Registry.json') };
const data = catalogue();

test('next L1 catalogue covers exactly the current register and all 99 L2 routes', () => {
  assert.equal(data.problems.length, 99);
  assert.equal(data.categories.length, 17);
  assert.equal(new Set(data.problems.map(p => p.id)).size, 99);
  assert.equal(new Set(data.problems.map(p => p.detailUrl)).size, 99);
  assert.deepEqual(data.problems.map(p => p.id), Object.values(options.categories).flatMap(c => c.ids));
  for (const document of cases()) {
    const problem = data.problems.find(p => p.id === document.id);
    assert.equal(problem.title, document.title);
    assert.equal(problem.detailUrl, document.url);
    assert.equal(problem.status, document.fields['探索狀態']);
    assert.deepEqual(problem.sourceFields, document.fields);
    assert.equal(problem.domain, document.website.category);
    assert.equal(problem.color, document.website.color);
    assert.equal(problem.overviewHtml, document.sections.find(s => s.key === 'overview').html);
  }
});

test('old IDs and old descriptions cannot leak into the new catalogue', () => {
  const old = read('problems.json');
  const added = data.problems.filter(p => !old.some(o => o.id === p.id));
  const retired = old.filter(o => !data.problems.some(p => p.id === o.id));
  assert.equal(added.length, 21);
  assert.equal(retired.length, 21);
  assert.ok(added.some(p => p.id === 'AIM01'));
  assert.ok(retired.some(p => p.id === 'E99'));
  for (const problem of data.problems) {
    assert.equal('completed' in problem, false);
    assert.equal('businessProblem' in problem, false);
    assert.equal('context' in problem, false);
    assert.equal('originalName' in problem, false);
  }
});

test('availability, exact source states and human acceptance remain separate', () => {
  assert.equal(data.stats.l2Available, 99);
  assert.equal(data.stats.l3Available, 8);
  assert.equal('completed' in data.stats, false);
  assert.equal(data.filters.statuses.reduce((n, status) => n + status.count, 0), 99);
  const aim = data.problems.find(p => p.id === 'AIM01');
  assert.match(aim.status, /部分完成/);
  assert.equal(aim.humanAcceptance, 'pending');
  assert.equal(aim.engineeringUrl, null);
  assert.equal(data.problems.find(p => p.id === 'CS07').engineeringUrl, '/problems/cs07/engineering/');
});

test('actual-use filters require evidence; absent curation is not an unused-tool conclusion', () => {
  assert.equal(data.stats.actualUseEvidenceCases, 8);
  for (const problem of data.problems) {
    const actual = options.metadata[problem.id];
    if (actual) {
      assert.deepEqual(problem.technologies, actual.technologies);
      assert.deepEqual(problem.tools, actual.tools);
      assert.deepEqual(problem.actualUse.evidence, actual.evidence);
    } else {
      assert.equal(problem.actualUse.state, 'not-reviewed');
      assert.deepEqual(problem.tools, []);
      assert.deepEqual(problem.technologies, []);
    }
    assert.equal(problem.preview, actual?.preview || null);
  }
  const records = data.problems.map(p => ({ ...p, search: normalize([p.id, p.title, ...p.tools, ...p.technologies].join(' ')) }));
  const cs07 = records.find(p => p.id === 'CS07');
  assert.deepEqual(filterProblems(records, { keyword: 'ｃｓ０７ RAG', domain: cs07.domain,
    status: cs07.status, technology: 'RAG', tool: 'Ollama' }).map(p => p.id), ['CS07']);
  assert.deepEqual(filterProblems(records, { keyword: 'AIM01', tool: 'Python' }), []);
});

test('Markdown edits flow into catalogue title, status and overview without editing a second record', () => {
  const documents = cases();
  const index = documents.findIndex(p => p.id === 'AIM01');
  const original = documents[index];
  const source = fs.readFileSync(new URL(`../src/content/l2/${original.sourceFile}`, import.meta.url), 'utf8');
  const updated = parseL2(source.replace(original.title, '測試標題').replace(original.fields['探索狀態'], '測試狀態').replace('## 案例概覽', '## 案例概覽\n\n測試新增段落。'), original.id);
  documents[index] = { ...original, ...updated };
  const changed = createProblemCatalogue(documents, options).problems.find(p => p.id === original.id);
  assert.equal(changed.title, '測試標題');
  assert.equal(changed.status, '測試狀態');
  assert.match(changed.overviewHtml, /測試新增段落/);
  assert.equal(changed.preview, null);
});

test('invalid joins fail instead of silently dropping cases or inventing actual-use evidence', () => {
  const documents = cases();
  assert.throws(() => createProblemCatalogue(documents.slice(1), options), /no published L2/);
  assert.throws(() => createProblemCatalogue([...documents, documents[0]], options), /Duplicate L2 ID/);
  assert.throws(() => createProblemCatalogue(documents, { ...options, metadata: { AIM01: { tools: ['候選工具'] } } }), /require evidence/);
  assert.throws(() => createProblemCatalogue(documents, { ...options, metadata: { E99: { evidence: ['old'] } } }), /no current L2/);
  assert.throws(() => createProblemCatalogue(documents, { ...options, categories: { ...options.categories,
    duplicate: { ids: ['CS07'] } } }), /duplicate category/);
});

test('every current problem has one centrally maintained question summary', () => {
  const summaries = read('problemSummaries.json');
  assert.deepEqual(Object.keys(summaries).sort(), data.problems.map(p => p.id).sort());
  for (const problem of data.problems) {
    assert.equal(problem.summary, summaries[problem.id]);
    assert.ok(problem.summary.trim().length > 0);
    assert.doesNotMatch(problem.summary, /[\r\n]/);
  }
});

test('L1 searches current IDs, titles, question summaries and categories with combined filters', () => {
  const records = data.problems.map(p => ({ ...p,
    search: normalize([p.id, p.title, p.summary, p.domain].join(' ')) }));
  assert.deepEqual(filterProblems(records, { keyword: 'ａｉｍ０１', domain: '企業 AI 管理' }).map(p => p.id), ['AIM01']);
  assert.ok(filterProblems(records, { keyword: '核准條件', domain: '客服' }).some(p => p.id === 'CS07'));
  assert.equal(filterProblems(records, { keyword: '核准條件', domain: '人資' }).length, 0);
  for (const category of data.categories) {
    assert.equal(filterProblems(records, { domain: category.name }).length, category.count);
  }
  assert.equal(filterProblems(records, { keyword: '不存在的問題XYZ' }).length, 0);
});
