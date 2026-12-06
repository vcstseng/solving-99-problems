import fs from 'node:fs';
import { governanceFiles } from '../../scripts/sync-governance.mjs';
import { parseGovernanceSummary } from '../_lib/governance-summary.js';
import catalogue from './problemCatalogue.js';
import { validateGuideReading } from '../_lib/guide-reading.js';

export default function () {
  const {problems}=catalogue();
  return Object.fromEntries(Object.entries(governanceFiles).map(([code,file])=>[
    code,validateGuideReading(parseGovernanceSummary(fs.readFileSync(new URL(`../content/governance/${file}`,import.meta.url),'utf8')),code,problems)
  ]));
}
