import fs from 'node:fs';
import catalogue from '../src/_data/problemCatalogue.js';

const legacy = JSON.parse(fs.readFileSync(new URL('../src/_data/problems.json', import.meta.url), 'utf8'));
const current = catalogue();
const legacyIds = new Set(legacy.map(problem => problem.id));
const currentIds = new Set(current.problems.map(problem => problem.id));

// A matching ID is not permission to carry over its old description or status.
console.log(JSON.stringify({
  stats: current.stats,
  categories: current.categories.map(({ code, name, count }) => ({ code, name, count })),
  addedIds: current.problems.filter(problem => !legacyIds.has(problem.id)).map(problem => problem.id),
  retiredIds: legacy.filter(problem => !currentIds.has(problem.id)).map(problem => problem.id),
  categoryChanges: current.problems.flatMap(problem => {
    const old = legacy.find(entry => entry.id === problem.id);
    return old && old.domain !== problem.domain ? [{ id: problem.id, previous: old.domain, current: problem.domain }] : [];
  }),
  sourceStatuses: current.filters.statuses,
  actualUseNotReviewed: current.problems.filter(problem => problem.actualUse.state === 'not-reviewed').map(problem => problem.id)
}, null, 2));
