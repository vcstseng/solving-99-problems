import {atlasReturn} from './exploration-context.js';
const base=new URL('../',import.meta.url).pathname;
const topic=document.querySelector('[data-topic-code]')?.dataset.topicCode;
const candidate=new URL(location).searchParams.get('returnTo');
if(topic||candidate){
  const target=atlasReturn(candidate,base,topic||'CS');
  const hasContext=candidate&&target!==atlasReturn(null,base,topic||'CS');
  document.querySelectorAll('[data-atlas-return]').forEach(a=>{
    a.setAttribute('href',target);
    if(hasContext)a.textContent='返回剛才的探索';
  });
  document.querySelectorAll('[data-preserve-context]').forEach(a=>{
    const url=new URL(a.href);url.searchParams.set('returnTo',target);a.href=url.href;
  });
}
const info=document.querySelector('.case-info');
const small=matchMedia('(max-width:760px)');
if(info){const setInfo=()=>{info.open=!small.matches;};setInfo();small.addEventListener('change',setInfo);}
for(const table of document.querySelectorAll('.table-scroll')){
  const update=()=>table.dataset.overflow=String(table.scrollWidth>table.clientWidth+1);
  new ResizeObserver(update).observe(table);update();
}
