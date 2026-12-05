const shell=document.querySelector('#problem-index');
const input=document.querySelector('#problem-search');
const rows=[...document.querySelectorAll('#index-results li')];
const normalize=text=>text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
function filter(){
  const words=normalize(input.value).split(' ').filter(Boolean);
  let count=0;
  for(const row of rows){row.hidden=!words.every(word=>normalize(row.textContent).includes(word));if(!row.hidden)count++;}
  document.querySelector('#index-count').textContent=`${count} / ${rows.length} 題`;
  document.querySelector('#index-empty').hidden=count!==0;
  const url=new URL(location);
  if(shell.open&&input.value.trim())url.searchParams.set('q',input.value.trim());else url.searchParams.delete('q');
  if(!shell.open&&url.hash==='#problem-index')url.hash='#library';
  history.replaceState(null,'',url);
  dispatchEvent(new Event('atlas-contextchange'));
}
input.value=new URL(location).searchParams.get('q')||'';
input.addEventListener('input',filter);
document.querySelector('#clear-search').addEventListener('click',()=>{input.value='';filter();input.focus({preventScroll:true});});
function openIndex(event){if(location.hash==='#problem-index'){shell.open=true;if(event)input.focus({preventScroll:true});}}
if(input.value.trim()){
  shell.open=true;
  if(!location.hash)requestAnimationFrame(()=>shell.scrollIntoView({block:'start',behavior:'instant'}));
}
addEventListener('hashchange',openIndex);openIndex();filter();
shell.addEventListener('toggle',()=>{
  shell.querySelector('summary [aria-hidden]').textContent=shell.open?'−':'＋';
  filter();
});
document.querySelector('#index-return').addEventListener('click',()=>{
  shell.open=false;filter();
  const url=new URL(location);url.hash='#library';history.replaceState(null,'',url);
  document.querySelector('#library').scrollIntoView({block:'start',behavior:'instant'});
  document.querySelector('#reading').focus({preventScroll:true});
  dispatchEvent(new Event('atlas-contextchange'));
});
