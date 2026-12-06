// L1 and L2 share document facts; short problem descriptions are editorial copy.
export function createProblemCatalogue(documents, { categories, metadata, engineering, summaries = {} }) {
  const byId = new Map();
  const categoryList = Object.entries(categories).map(([code, category]) => {
    for (const id of category.ids) {
      if (byId.has(id)) throw new Error(`${id}: duplicate category assignment`);
      byId.set(id, { code, ...category });
    }
    return { code, name: category.name, color: category.color,
      foreground: category.foreground, count: category.ids.length };
  });
  const documentsById = new Map(documents.map(document => [document.id, document]));
  if (documentsById.size !== documents.length) throw new Error('Duplicate L2 ID');
  for (const id of byId.keys()) {
    if (!documentsById.has(id)) throw new Error(`${id}: current category has no published L2`);
  }
  for (const id of Object.keys(metadata)) {
    if (!documentsById.has(id)) throw new Error(`${id}: actual-use metadata has no current L2`);
  }
  for (const id of Object.keys(summaries)) {
    if (!documentsById.has(id)) throw new Error(`${id}: summary has no current L2`);
  }
  const order = new Map([...byId.keys()].map((id, index) => [id, index]));
  const problems = documents.map(document => {
    const category = byId.get(document.id);
    if (!category) throw new Error(`${document.id}: missing current category`);
    const editorial = metadata[document.id];
    const hasEvidence = Boolean(editorial?.evidence?.length);
    if (editorial && !hasEvidence && (editorial.technologies?.length || editorial.tools?.length)) {
      throw new Error(`${document.id}: actual-use items require evidence references`);
    }
    return {
      id: document.id, title: document.title, detailUrl: document.url,
      summary: summaries[document.id] || null,
      sourceFile: document.sourceFile, sourceFields: { ...document.fields },
      categoryCode: category.code, domain: category.name,
      color: category.color, foreground: category.foreground,
      status: document.fields['探索狀態'], caseType: document.fields['案例類型'],
      humanAcceptance: document.humanAcceptance,
      acceptanceText: document.acceptanceText,
      overviewHtml: document.sections.find(section => section.key === 'overview')?.html || '',
      // Derived from L2 only, for validating editorial deep links at build time.
      readingHeadings: document.sections.flatMap(section => [{id:section.id,title:section.title}, ...section.headings.map(({id,title})=>({id,title}))]),
      // An editorial preview is optional; never truncate or generate one from L2.
      preview: editorial?.preview || null,
      // Mentioning a method in Markdown is not evidence that it was implemented.
      technologies: hasEvidence ? [...(editorial.technologies || [])] : [],
      tools: hasEvidence ? [...(editorial.tools || [])] : [],
      actualUse: { state: hasEvidence ? 'evidence-linked' : 'not-reviewed',
        evidence: hasEvidence ? [...editorial.evidence] : [] },
      engineeringUrl: engineering[document.id]?.enabled ? `${document.url}engineering/` : null
    };
  }).sort((a, b) => order.get(a.id) - order.get(b.id));
  const statuses = [...new Set(problems.map(problem => problem.status))].map(value => ({
    value, count: problems.filter(problem => problem.status === value).length
  }));
  return {
    problems, categories: categoryList,
    filters: { statuses,
      technologies: [...new Set(problems.flatMap(problem => problem.technologies))].sort(),
      tools: [...new Set(problems.flatMap(problem => problem.tools))].sort() },
    // Page availability is separate from research completion and human acceptance.
    stats: { total: problems.length, l2Available: problems.length,
      l3Available: problems.filter(problem => problem.engineeringUrl).length,
      actualUseEvidenceCases: problems.filter(problem => problem.actualUse.state === 'evidence-linked').length }
  };
}
