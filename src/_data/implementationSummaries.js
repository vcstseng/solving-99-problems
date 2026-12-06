import fs from 'node:fs';
import { implementationFiles } from '../../scripts/sync-implementation.mjs';
import { parseImplementationSummary } from '../_lib/implementation-summary.js';
import catalogue from './problemCatalogue.js';
import { validateGuideReading } from '../_lib/guide-reading.js';

export default function () {
  const {problems}=catalogue();
  return Object.fromEntries(Object.entries(implementationFiles).map(([code,file])=>[
    code,validateGuideReading(parseImplementationSummary(fs.readFileSync(new URL(`../content/implementation/${file}`,import.meta.url),'utf8')),code,problems)
  ]));
}
