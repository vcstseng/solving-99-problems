import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasReturn} from '../public/assets/exploration-context.js';
import cases from '../src/_data/l2Cases.js';

test('direct article entries return to their own explicit category',()=>{
  for(const entry of cases()){
    assert.ok(entry.website.code,entry.id);
    assert.equal(atlasReturn(null,'/solving-99-problems/',entry.website.code),`/solving-99-problems/?topic=${entry.website.code}#library`);
  }
  assert.equal(atlasReturn(null,'/','O'),'/?topic=O#library');
});
test('a reader can return to the same mode, expanded list and search query',()=>{
  const result=atlasReturn('/solving-99-problems/?topic=CS&view=implementation&all=1&q=客服#problem-index','/solving-99-problems/','CS');
  const url=new URL(result,'https://example.org');
  assert.equal(url.searchParams.get('view'),'implementation');
  assert.equal(url.searchParams.get('q'),'客服');
  assert.equal(url.searchParams.get('all'),'1');
  assert.equal(url.hash,'#problem-index');
});
test('foreign URLs and non-atlas paths cannot become return destinations',()=>{
  for(const candidate of ['https://other.example/','//other.example/','/other/','/solving-99-problems/problems/cs07/','javascript:alert(1)'])assert.equal(atlasReturn(candidate,'/solving-99-problems/','O'),'/solving-99-problems/?topic=O#library');
  const result=atlasReturn('/solving-99-problems/?topic=CS&view=invalid&redirect=elsewhere#unknown','/solving-99-problems/','O');
  assert.equal(result,'/solving-99-problems/?topic=CS#library');
});
test('a cross-category search returns to its origin while direct entries keep their own category',()=>{
  const fromSearch=atlasReturn('/solving-99-problems/?topic=CS&q=O02#problem-index','/solving-99-problems/','O');
  assert.equal(fromSearch,'/solving-99-problems/?topic=CS&q=O02#problem-index');
  assert.equal(atlasReturn(null,'/solving-99-problems/','O'),'/solving-99-problems/?topic=O#library');
});
