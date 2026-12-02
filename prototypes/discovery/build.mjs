import fs from 'node:fs';
import catalogue from '../../src/_data/problemCatalogue.js';
const current=catalogue();
fs.writeFileSync(new URL('./data.json',import.meta.url),JSON.stringify({categories:current.categories,problems:current.problems.map(({id,title,summary,domain,detailUrl})=>({id,title,summary,domain,detailUrl}))}));
