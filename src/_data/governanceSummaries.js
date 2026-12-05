import fs from 'node:fs';
import { governanceFiles } from '../../scripts/sync-governance.mjs';
import { parseGovernanceSummary } from '../_lib/governance-summary.js';

export default function () {
  return Object.fromEntries(Object.entries(governanceFiles).map(([code,file])=>[
    code,parseGovernanceSummary(fs.readFileSync(new URL(`../content/governance/${file}`,import.meta.url),'utf8'))
  ]));
}
