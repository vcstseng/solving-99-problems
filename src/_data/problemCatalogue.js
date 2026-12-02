import fs from 'node:fs';
import cases from './l2Cases.js';
import { createProblemCatalogue } from '../_lib/problem-catalogue.js';

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));

export default function () {
  return createProblemCatalogue(cases(), {
    categories: read('./l2Categories.json').categories,
    metadata: read('./researchMetadata.json'),
    engineering: read('./l3Registry.json'),
    summaries: read('./problemSummaries.json')
  });
}
