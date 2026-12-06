import MarkdownIt from 'markdown-it';
import { guideReadingLinks } from './guide-reading.js';
const md = new MarkdownIt({html:false,linkify:false});
export const governanceHeadings = ['01｜依據與範圍','02｜權限與責任','03｜檢查與介入','04｜變更與持續驗證'];

export function parseGovernanceSummary(source) {
  const title = source.match(/^# (.+)$/m)?.[1];
  if (!title) throw new Error('Governance summary requires a title');
  const blocks = source.split(/^## /m);
  const introduction = blocks.shift().replace(/^# .+\r?\n/,'').trim();
  const sections = [];
  let evidenceHtml = '', readingHtml = '', readingLinks = [], chapterLinks = [], chapterHtml = '';
  const seen = new Set();
  for (const block of blocks) {
    const newline = block.indexOf('\n');
    const heading = block.slice(0,newline).trim();
    const body = block.slice(newline+1).trim();
    if (seen.has(heading)) throw new Error(`Duplicate governance section: ${heading}`);
    seen.add(heading);
    if (/^\d{2}｜/.test(heading)) sections.push({title:heading,html:md.render(body)});
    else if (heading === '現有證據') evidenceHtml = md.render(body);
    else if (heading === '延伸閱讀') { readingHtml = md.render(body); readingLinks = guideReadingLinks(body); }
    else if (heading === '章節導引') { chapterLinks = guideReadingLinks(body); chapterHtml = md.render(body); }
    else if (heading !== '編輯依據') throw new Error(`Governance summary requires four numbered sections in shared order; unsupported section: ${heading}`);
    // Editorial provenance is retained in Markdown, not published as UI copy.
  }
  if(sections.length!==4 || sections.some((section,index)=>section.title!==governanceHeadings[index] || !section.html.trim()) || !evidenceHtml.trim()) {
    throw new Error('Governance summary requires four numbered sections in the shared order and evidence');
  }
  return {title,introductionHtml:md.render(introduction),sections,evidenceHtml,readingHtml,readingLinks,chapterLinks,chapterHtml};
}
