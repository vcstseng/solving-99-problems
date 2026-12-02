const data=await fetch('data.json').then(r=>r.json());
const base='https://vcstseng.github.io/solving-99-problems';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let saved;try{saved=new Set(JSON.parse(localStorage.getItem('99-reading')||'[]'))}catch{saved=new Set()}
let params=new URLSearchParams(location.search),category=params.get('category')||'',view=params.get('view')||'all',limit=18,round=0;
$('#q').value=params.get('q')||'';
if(innerWidth<851)$('#categories').open=false;
const groups=[['MG02','SEC01'],['SC03','VER04'],['AIM01','F03'],['H04','E01']];
function picks(){ $('#picks').innerHTML=groups[round%groups.length].map(id=>{const p=data.problems.find(p=>p.id===id);return `<article class="pick"><small>${p.id} / ${esc(p.domain)}</small><h3><a href="${base+p.detailUrl}" target="_blank" rel="noopener">${esc(p.title)} ↗</a></h3><p>${esc(p.summary||'')}</p></article>`}).join('') }
function render(sync=true){const q=$('#q').value.trim().normalize('NFKC').toLowerCase();const matches=data.problems.filter(p=>(!category||p.domain===category)&&(view!=='saved'||saved.has(p.id))&&q.split(/\s+/).every(t=>[p.id,p.title,p.summary,p.domain].join(' ').normalize('NFKC').toLowerCase().includes(t)));
$('#category-list').innerHTML=[{name:'',count:99},...data.categories].map(c=>`<button class="${category===c.name?'active':''}" data-category="${esc(c.name)}" aria-pressed="${category===c.name}"><span>${esc(c.name||'全部問題')}</span><span>${c.count}</span></button>`).join('');
$('#result-title').textContent=view==='saved'?'留待閱讀':category||'全部問題';$('#mode').textContent=view==='saved'?'YOUR READING LIST':'THE QUESTIONS';$('#count').textContent=`${matches.length} 個問題`;
$('#saved-count').textContent=saved.size;$('#discovery').hidden=!!q||!!category||view==='saved';
$('#results').innerHTML=matches.slice(0,limit).map(p=>`<article class="row"><span class="id">${p.id}</span><div><h3><a href="${base+p.detailUrl}" target="_blank" rel="noopener">${esc(p.title)} ↗</a></h3><p>${esc(p.summary||'問題摘要尚未整理')}</p><small>${esc(p.domain)}</small></div><button class="save" data-save="${p.id}" aria-label="${saved.has(p.id)?'取消收藏':'留待閱讀'} ${p.id}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id)?'●':'＋'}</button></article>`).join('');$('#empty').hidden=!!matches.length;$('#more').hidden=matches.length<=limit;
if(sync){const u=new URL(location);u.search='';if(q)u.searchParams.set('q',$('#q').value);if(category)u.searchParams.set('category',category);if(view==='saved')u.searchParams.set('view',view);history.replaceState(null,'',u)} }
$('#search').onsubmit=e=>{e.preventDefault();limit=18;render()};$('#q').oninput=()=>{limit=18;render()};$('#shuffle').onclick=()=>{round++;picks()};$('#more').onclick=()=>{limit+=18;render()};$('#clear').onclick=()=>{category='';$('#q').value='';render()};
document.addEventListener('click',e=>{const c=e.target.closest('[data-category]'),s=e.target.closest('[data-save]'),v=e.target.closest('[data-view]');if(c){category=c.dataset.category;limit=18;render()}if(s){saved.has(s.dataset.save)?saved.delete(s.dataset.save):saved.add(s.dataset.save);try{localStorage.setItem('99-reading',JSON.stringify([...saved]))}catch{}render()}if(v){view=v.dataset.view;category='';$('#q').value='';limit=18;render()}});
picks();render();
