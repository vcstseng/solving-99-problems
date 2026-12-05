import test from 'node:test';
import assert from 'node:assert/strict';
import { readingLabel, readingHeadings, readingFields } from '../src/_lib/reading-presentation.js';

test('display numbering is padded without changing numbers inside a title', () => {
  assert.equal(readingLabel('一、核心概念'), '01｜核心概念');
  assert.equal(readingLabel('十二、比較'), '12｜比較');
  assert.equal(readingLabel('B. 比較'), '02｜比較');
  assert.equal(readingLabel('步驟三：生成'), '步驟03｜生成');
  assert.equal(readingLabel('一張只有四個步驟的流程圖'), '一張只有四個步驟的流程圖');
  assert.equal(readingLabel('三十個案件，走出了四種流程'), '三十個案件，走出了四種流程');
  assert.equal(readingLabel('77.41% 的等待集中在核准之前'), '77.41% 的等待集中在核准之前');
});

test('heading presentation retains anchors, inline formatting, paragraphs and metrics', () => {
  const input = '<h3 id="original"><strong>一、結果</strong></h3><p>一、結果為 42%，不是 24%。</p>';
  assert.equal(readingHeadings(input), '<h3 id="original">01｜<strong>結果</strong></h3><p>一、結果為 42%，不是 24%。</p>');
  assert.equal(readingHeadings('<h2 id="scope">案例範圍與限制</h2>',4), '<h2 id="scope">04｜案例範圍與限制</h2>');
});

test('metadata order is shared while original labels and values are retained', () => {
  const source = { '案例類型':'合成 PoC', '探索狀態':'Pending', '問題分類':'原始分類', '英文名稱':'Original name' };
  assert.deepEqual(Object.keys(readingFields(source)),['問題分類','探索狀態','案例類型','英文名稱']);
  assert.deepEqual(readingFields(source),source);
});
