import fs from 'node:fs';
import { implementationFiles } from '../../scripts/sync-implementation.mjs';
import { parseImplementationSummary } from '../_lib/implementation-summary.js';

export default function () {
  return Object.fromEntries(Object.entries(implementationFiles).map(([code,file])=>[
    code,parseImplementationSummary(fs.readFileSync(new URL(`../content/implementation/${file}`,import.meta.url),'utf8'))
  ]));
}
