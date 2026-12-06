import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({html:false,linkify:false});

// Only explicitly authored reading links become entry points; never rank by L3 availability.
export function guideReadingLinks(source) {
  const links = [];
  for (const token of md.parse(source, {})) {
    if (token.type !== 'inline') continue;
    let current;
    for (const child of token.children || []) {
      if (child.type === 'link_open') current = {url:child.attrGet('href'), label:''};
      else if (child.type === 'link_close' && current) { links.push(current); current = null; }
      else if (current) current.label += child.content;
    }
  }
  return links;
}

export function validateGuideReading(summary, code, problems) {
  if (!summary.readingLinks.length) throw new Error(`${code}: guide requires explicit L2 reading links`);
  const seen = new Set();
  for (const link of summary.readingLinks) {
    const problem = problems.find(problem => problem.detailUrl === link.url);
    if (!problem || problem.categoryCode !== code) throw new Error(`${code}: invalid or out-of-category reading link ${link.url}`);
    if (link.label !== `${problem.id}｜${problem.title}`) throw new Error(`${code}: reading title differs from current L2: ${problem.id}`);
    if (seen.has(problem.id)) throw new Error(`${code}: duplicate reading link ${problem.id}`);
    seen.add(problem.id);
  }
  const chapters = new Set();
  if (summary.chapterHtml && !summary.chapterLinks?.length) throw new Error(`${code}: chapter guide requires an explicit L2 chapter link`);
  for (const link of summary.chapterLinks || []) {
    const [path, hash, extra] = link.url.split('#');
    const problem = problems.find(problem => problem.detailUrl === path);
    if (!problem || problem.categoryCode !== code || !seen.has(problem.id) || !hash || extra !== undefined) {
      throw new Error(`${code}: chapter link must target an authored reading case: ${link.url}`);
    }
    const heading = problem.readingHeadings.find(heading => heading.id === hash);
    if (!heading) throw new Error(`${code}: chapter anchor does not exist: ${link.url}`);
    const title = heading.title.replace(/^\d+\s*[｜|.、:：]\s*/u,'');
    if (link.label !== `${problem.id}｜${title}`) throw new Error(`${code}: chapter title differs from current L2: ${link.url}`);
    if (chapters.has(link.url)) throw new Error(`${code}: duplicate chapter link: ${link.url}`);
    chapters.add(link.url);
  }
  return summary;
}
