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
  const url=new URL(location);if(input.value.trim())url.searchParams.set('q',input.value.trim());else url.searchParams.delete('q');history.replaceState(null,'',url);
  dispatchEvent(new Event('atlas-contextchange'));
}
input.value=new URL(location).searchParams.get('q')||'';
input.addEventListener('input',filter);
document.querySelector('#clear-search').addEventListener('click',()=>{input.value='';filter();input.focus({preventScroll:true});});
function openIndex(){if(location.hash==='#problem-index'){shell.open=true;input.focus({preventScroll:true});}}
addEventListener('hashchange',openIndex);openIndex();filter();
shell.addEventListener('toggle',()=>{
  shell.querySelector('summary [aria-hidden]').textContent=shell.open?'−':'＋';
  dispatchEvent(new Event('atlas-contextchange'));
});
