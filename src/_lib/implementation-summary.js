import MarkdownIt from 'markdown-it';
import { guideReadingLinks } from './guide-reading.js';
const md=new MarkdownIt({html:false,linkify:false});
export const implementationHeadings=['01｜需求與價值','02｜工作流程','03｜方案架構','04｜實作與交付','05｜營運驗證'];

export function parseImplementationSummary(source) {
  const title=source.match(/^# (.+)$/m)?.[1];
  if(!title) throw new Error('Implementation summary requires a title');
  const blocks=source.split(/^## /m);
  const introduction=blocks.shift().replace(/^# .+\r?\n/,'').trim();
  const sections=[];
  let evidenceHtml='',readingHtml='',readingLinks=[],chapterLinks=[],chapterHtml='';
  const seen=new Set();
  for(const block of blocks) {
    const newline=block.indexOf('\n'),heading=block.slice(0,newline).trim(),body=block.slice(newline+1).trim();
    if(seen.has(heading)) throw new Error(`Duplicate implementation section: ${heading}`);
    seen.add(heading);
    if(/^\d{2}｜/.test(heading)) sections.push({title:heading,html:md.render(body)});
    else if(heading==='實作與驗證現況') evidenceHtml=md.render(body);
    else if(heading==='延伸閱讀') {readingHtml=md.render(body);readingLinks=guideReadingLinks(body);}
    else if(heading==='章節導引') {chapterLinks=guideReadingLinks(body);chapterHtml=md.render(body);}
    else if(heading!=='編輯依據') throw new Error(`Unsupported implementation section: ${heading}`);
  }
  if(!introduction||sections.length!==5||sections.some((s,i)=>s.title!==implementationHeadings[i]||!s.html.trim())||!evidenceHtml.trim()) {
    throw new Error('Implementation summary requires five sections in the shared order and evidence');
  }
  return {title,introductionHtml:md.render(introduction),sections,evidenceHtml,readingHtml,readingLinks,chapterLinks,chapterHtml};
}
