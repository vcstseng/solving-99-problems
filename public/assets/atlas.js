async function startAtlas(){
const siteBase = new URL('../', import.meta.url).pathname;
let data;
try {
 const response=await fetch(new URL('./atlas-data.json',import.meta.url));
 if(!response.ok)throw new Error('無法讀取題庫');
 data=await response.json();
 if(!Array.isArray(data.categories)||!Array.isArray(data.problems))throw new Error('題庫格式不完整');
} catch {
 document.querySelector('#atlas-load-status').hidden=false;
 document.querySelector('#atlas-retry').addEventListener('click',()=>location.reload());
 document.querySelectorAll('.direction-button,#reading-view,#topic-select,#map-toggle,#motion-toggle').forEach(button=>button.disabled=true);
 return;
}
const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const intros = {
 S:'從銷量、價格與商機出發，理解預測如何影響業務決策。', M:'廣告、會員與預算的表面成效，是否帶來真正的增量價值？',
 F:'從收入、成本與現金流出發，檢視數字背後的經營判斷。',H:'辨識人力、能力與發展需求，理解資料能支持哪些人事決策。',
 P:'從需求與供應商條件出發，理解採購選擇與適用條件。',O:'從流程、人力與資料出發，理解營運問題發生在哪個環節。',
 CS:'從需求辨識到政策回答，檢視客服流程與 AI 回答的可靠性。',SC:'需求、品質與交付的不確定性，如何改變供應鏈決策？',
 L:'從法規、合約與實際交易出發，檢視義務、控制與風險。',MG:'從策略假設、資源配置與決策紀錄，理解整體經營的取捨。',
 SEC:'外部文件、資料、權限與系統變更，會帶來哪些安全風險？',GOV:'AI 的政策、授權、資料與責任，如何轉化為實際可用的管理機制？',
 VER:'結果一致、流程成功或附上引用，是否足以支持正確的判斷？',DEV:'從程式修改到系統整合，檢視 AI 開發與維護的能力和限制。',
 COL:'工作如何分配、評估與交接，才能讓人與 AI 共同交付有價值的成果？',AIM:'從投資與採購到營運與退出，檢視企業使用 AI 的選擇。',
 E:'當多個 AI 的判斷相互影響，局部表現如何變成整體後果？'
};
// Explicit editorial choice, not a maturity ranking. Other categories keep the formal order.
const featured = {CS:'CS07'};
const lineLabels = {L:'法務／\n合規',VER:'可靠性\n與驗證',GOV:'治理與\n控制',DEV:'AI 原生\n開發',AIM:'企業 AI\n管理',COL:'人機\n協作',E:'系統性\n後果'};
const params = new URLSearchParams(location.search);
let selected = data.categories.some(c=>c.code===params.get('topic'))?params.get('topic'):'CS';
let expanded = params.get('all')==='1';
const validViews=new Set(['problems','governance','implementation']);
let view = validViews.has(params.get('view'))?params.get('view'):'problems';
$('#catalogue-count').textContent=`${data.problems.length} 題 · ${data.categories.length} 個分類`;
$('#topic-select').innerHTML=data.categories.map(c=>`<option value="${esc(c.code)}">${esc(c.name)}（${c.count}）</option>`).join('');
const points=data.categories.map((c,i)=>{const a=-Math.PI/2+i*2*Math.PI/data.categories.length;return {...c,x:320+252*Math.cos(a),y:360+270*Math.sin(a),i};});
$('.connections').innerHTML=points.map(c=>`<path data-line="${esc(c.code)}" style="--color:${esc(c.color)}"/>`).join('');
$('#nodes').innerHTML=points.map(c=>{const size=c.name.length<=2?65:c.name.length<=3?75:88;return `<button class="node" data-topic="${esc(c.code)}" style="--color:${esc(c.color)};--foreground:${esc(c.foreground)};--x:${c.x/640*100}%;--y:${c.y/720*100}%;--size:${size/640*100}%;--delay:${c.i*20}ms" aria-label="${esc(c.name)}，${c.count} 個問題" aria-pressed="false"><span>${esc(lineLabels[c.code]||c.name).replace(/\n/g,'<br>')}</span></button>`;}).join('');
const stateKey='atlas-reading-v2';
function remember(){try{sessionStorage.setItem(stateKey,JSON.stringify({selected,expanded,view,y:scrollY}));}catch{}}
function decorateReadingLinks(){
 const returnUrl=new URL(location);returnUrl.hash=$('#problem-index').open?'#problem-index':'#library';
 for(const a of document.querySelectorAll('#question-list a,#index-results a')){
  const url=new URL(a.href);
  if(url.origin===location.origin&&(url.pathname.startsWith(siteBase+'problems/')||url.pathname===siteBase+'ai-managing-ai/')){url.searchParams.set('returnTo',returnUrl.pathname+returnUrl.search+returnUrl.hash);a.href=url.href;}
 }
}
addEventListener('atlas-contextchange',()=>{remember();decorateReadingLinks();});
function guideEntry(summary){
 const first=summary.readingLinks?.[0];
 if(!first)return '';
 const chapters=summary.chapterLinks||[];
 return `<div class="guide-entry"><span>閱讀完整案例</span><a href="${siteBase}${first.url.replace(/^\//,'')}">${esc(first.label)} <span aria-hidden="true">↗</span></a>${chapters.length?`<nav class="guide-chapters" aria-label="相關章節"><span>直接閱讀相關章節</span>${summary.chapterHtml}</nav>`:''}</div>`;
}
function render(){
 const c=data.categories.find(c=>c.code===selected),problems=data.problems.filter(p=>p.categoryCode===selected),lead=problems.find(p=>p.id===featured[selected]);
 const remaining=problems.filter(p=>p!==lead),visible=expanded?remaining:remaining.slice(0,lead?3:4);
 document.querySelectorAll('.node').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.topic===selected)));
 document.querySelectorAll('[data-line]').forEach(n=>n.classList.toggle('selected',n.dataset.line===selected));
 $('#topic-select').value=selected;$('#detail-title').textContent=c.name;
 $('#reading-view').value=view;
 document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===view)));
 $('.reading-panel').classList.toggle('governance-view',view==='governance');
 $('.reading-panel').classList.toggle('implementation-view',view==='implementation');
 $('.boundary').hidden=view!=='problems';
 if(view==='governance'){
  const summary=data.governance?.[selected];
  $('#topic-count').textContent='治理導讀';$('#topic-intro').textContent='';$('#topic-intro').hidden=true;$('#browse').hidden=true;
  $('#question-list').innerHTML=summary?`<div class="governance-overview"><h3>${esc(summary.title)}</h3>${summary.introductionHtml}</div><div class="governance-sections">${summary.sections.map(section=>`<section><h3>${esc(section.title)}</h3>${section.html}</section>`).join('')}</div><aside class="governance-evidence" aria-label="現有證據"><h3>現有證據</h3>${summary.evidenceHtml}</aside>`:`<div class="governance-overview"><h3>${esc(c.name)}的治理導讀尚未整理</h3><p>此分類的治理摘要尚未提供。你可以選擇其他主題，或切回問題探索。</p><button type="button" class="browse" data-return-problems>回到 Solving Problems →</button></div>`;
  if(summary){
   $('#question-list').insertAdjacentHTML('beforeend',`<section class="implementation-reading"><h3>延伸閱讀</h3>${summary.readingHtml}<p><a href="${siteBase}ai-managing-ai/">AI 元治理框架 →</a></p></section>`);
  }
 }else if(view==='implementation'){
  const summary=data.implementation?.[selected];
  $('#topic-count').textContent='實作導讀';$('#topic-intro').textContent='';$('#topic-intro').hidden=true;$('#browse').hidden=true;
  $('#question-list').innerHTML=summary?`<div class="governance-overview"><h3>${esc(summary.title)}</h3>${summary.introductionHtml}</div><div class="governance-sections">${summary.sections.map(section=>`<section><h3>${esc(section.title)}</h3>${section.html}</section>`).join('')}</div><aside class="governance-evidence" aria-label="實作與驗證現況"><h3>實作與驗證現況</h3>${summary.evidenceHtml}</aside>${summary.readingHtml?`<section class="implementation-reading"><h3>延伸閱讀</h3>${summary.readingHtml}</section>`:''}`:`<div class="governance-overview"><h3>${esc(c.name)}的實作導讀尚未提供</h3><p>此分類內容將依對應的流程、設計與實作證據補充。你可以選擇其他主題，或切回問題探索。</p><button type="button" class="browse" data-return-problems>回到 Solving Problems →</button></div>`;
 }else{
  $('#topic-count').textContent=`${problems.length} 個問題 · 解題探索`;$('#topic-intro').hidden=false;$('#topic-intro').textContent=intros[selected]||'';
  function link(p,isLead=false){return `<a class="question ${isLead?'featured':''}" href="${siteBase}${p.detailUrl.replace(/^\//,'')}" aria-labelledby="title-${p.id}"><div class="question-kicker"><span>${esc(p.id)}</span>${isLead?'<small>精選閱讀</small>':''}${p.engineeringUrl?'<small>含工程深讀</small>':''}</div><div class="question-copy"><h3 id="title-${p.id}">${esc(p.title)}</h3><p>${esc(p.summary||'')}</p></div><span class="arrow" aria-hidden="true">↗</span></a>`;}
  $('#question-list').innerHTML=(lead?link(lead,true):'')+visible.map(p=>link(p)).join('');
  const more=remaining.length-visible.length;$('#browse').hidden=remaining.length<=(lead?3:4);$('#browse').setAttribute('aria-expanded',String(expanded));$('#browse').textContent=expanded?'收起其餘問題 ↑':`展開其餘 ${more} 個問題 ↓`;
 }
 if(view!=='problems'){
  const summary=view==='governance'?data.governance?.[selected]:data.implementation?.[selected];
  if(summary)$('#question-list .governance-overview').insertAdjacentHTML('beforeend',guideEntry(summary));
  // Markdown keeps portable site paths; use the deployment base for both guides.
  $('#question-list').querySelectorAll('a[href^="/problems/"]').forEach(a=>a.setAttribute('href',siteBase+a.getAttribute('href').replace(/^\//,'')));
 }
 $('.reading-panel').classList.remove('changing');void $('.reading-panel').offsetWidth;$('.reading-panel').classList.add('changing');
 const u=new URL(location);u.searchParams.set('topic',selected);if(view!=='problems')u.searchParams.set('view',view);else u.searchParams.delete('view');if(expanded&&view==='problems')u.searchParams.set('all','1');else u.searchParams.delete('all');history.replaceState(null,'',u);
 remember();decorateReadingLinks();
}
function changeView(next){if(!validViews.has(next)||next===view)return;view=next;render();}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>changeView(button.dataset.view)));
$('#reading-view').addEventListener('change',event=>{
 changeView(event.target.value);
 $('#reading').scrollIntoView({block:'start',behavior:'instant'});
 $('#reading-view').focus({preventScroll:true});
});
$('#question-list').addEventListener('click',event=>{if(event.target.closest('[data-return-problems]'))changeView('problems');});
function choose(code){if(code===selected)return;selected=code;expanded=false;render();}
$('#nodes').addEventListener('click',e=>{const n=e.target.closest('.node');if(n)choose(n.dataset.topic);});
$('#topic-select').onchange=e=>choose(e.target.value);
$('#browse').onclick=()=>{const y=scrollY;expanded=!expanded;render();$('#browse').focus({preventScroll:true});scrollTo(0,y);};
let hovered=null;
const inputLocks={pointer:null,focus:null};
const isHeld=code=>inputLocks.pointer===code||inputLocks.focus===code;
function highlight(code,source='pointer'){inputLocks[source]=code||null;hovered=inputLocks.pointer||inputLocks.focus;code=hovered;$('.map').classList.toggle('hovering',Boolean(code));document.querySelectorAll('.node').forEach(n=>n.classList.toggle('hovered',n.dataset.topic===code));document.querySelectorAll('[data-line]').forEach(n=>n.classList.toggle('hovered',n.dataset.line===code));}
$('#nodes').addEventListener('pointerover',e=>{const n=e.target.closest('.node');if(n)highlight(n.dataset.topic);});$('#nodes').addEventListener('pointerleave',()=>highlight(null));
$('#nodes').addEventListener('focusin',e=>highlight(e.target.closest('.node')?.dataset.topic,'focus'));$('#nodes').addEventListener('focusout',()=>highlight(null,'focus'));
$('#nodes').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const nodes=[...document.querySelectorAll('.node')],i=nodes.indexOf(e.target.closest('.node'));const j=e.key==='Home'?0:e.key==='End'?nodes.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+nodes.length)%nodes.length;nodes[j].focus();});
$('#map-toggle').onclick=()=>{const open=$('#map-toggle').getAttribute('aria-expanded')!=='true';$('#map-toggle').setAttribute('aria-expanded',String(open));$('#map-toggle').textContent=open?'收起版圖 −':'查看版圖 ＋';$('.map-panel').classList.toggle('mobile-open',open);};
// Organic drift around stable home positions, with damped springs and a travelling wave.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width:900px)');
const mapElement=$('.map');
const curves=points.map(p=>document.querySelector(`[data-line="${p.code}"]`));
const nodes=points.map(p=>document.querySelector(`.node[data-topic="${p.code}"]`));
const bodies=points.map(p=>({x:p.x,y:p.y,vx:0,vy:0,r:(p.name.length<=2?65:p.name.length<=3?75:88)/2+5}));
let frame=null,last=0,elapsed=0,paused=false;
try{paused=localStorage.getItem('atlas-motion-paused')==='1';}catch{}
let mapVisible=true;
// Catmull–Rom to cubic Bézier: smooth tangents across the whole flexible strand.
function strandPath(samples){
 let result=`M${samples[0].x} ${samples[0].y}`;
 for(let j=0;j<samples.length-1;j++){
  const a=samples[Math.max(0,j-1)],b=samples[j],c=samples[j+1],d=samples[Math.min(samples.length-1,j+2)];
  result+=` C${b.x+(c.x-a.x)/6} ${b.y+(c.y-a.y)/6} ${c.x-(d.x-b.x)/6} ${c.y-(d.y-b.y)/6} ${c.x} ${c.y}`;
 }
 return result;
}
function draw(dt=0){
 const still=reduced.matches,scale=small.matches ? .55 : 1;
 bodies.forEach((body,i)=>{
  const home=points[i],dx=home.x-320,dy=home.y-360,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
  if(still){body.x=home.x;body.y=home.y;body.vx=body.vy=0;return;}
  if(paused)return;
  // Freeze the actual hit target while it is hovered or focused; resume without snapping.
  if(isHeld(home.code)){body.vx=body.vy=0;return;}
  const phase=i*1.63,t=elapsed/1000;
  const tangential=(Math.sin(t*.65+phase)*10+Math.sin(t*.31+phase*.7)*3)*scale;
  const radial=(Math.sin(t*.48+phase+1.2)*5)*scale;
  const gain=home.code===selected ? .65 : 1;
  const tx=home.x+(nx*tangential+dx/length*radial)*gain,ty=home.y+(ny*tangential+dy/length*radial)*gain;
  const steps=dt/16.667;
  body.vx+=(tx-body.x)*.032*steps;body.vy+=(ty-body.y)*.032*steps;
  const damping=Math.pow(.79,steps);body.vx*=damping;body.vy*=damping;
  body.x+=body.vx*steps;body.y+=body.vy*steps;
  const distance=Math.hypot(body.x-home.x,body.y-home.y),limit=16*scale;
  if(distance>limit){body.x=home.x+(body.x-home.x)*limit/distance;body.y=home.y+(body.y-home.y)*limit/distance;}
 });
 // Prevent neighbouring circles from touching. Never displace the current pointer target.
 if(!still)for(let pass=0;pass<3;pass++)for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
  const a=bodies[i],b=bodies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=a.r+b.r;
  if(d<min){const aHeld=isHeld(points[i].code),bHeld=isHeld(points[j].code),move=min-d;
   if(aHeld&&bHeld)continue;
   const share=aHeld?0:bHeld?1:.5;
   a.x-=dx/d*move*share;a.y-=dy/d*move*share;b.x+=dx/d*move*(1-share);b.y+=dy/d*move*(1-share);
  }
 }
 bodies.forEach((body,i)=>{
  const home=points[i];nodes[i].style.setProperty('--x',`${body.x/640*100}%`);nodes[i].style.setProperty('--y',`${body.y/720*100}%`);
  const dx=body.x-320,dy=body.y-360,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length,phase=i*1.37;
  const calm=hovered===home.code ? .4 : 1;
  const samples=Array.from({length:17},(_,j)=>{
   const u=j/16;
   // A wave travels outwards; its tail responds later than its root. Ends remain attached.
   const envelope=Math.pow(Math.sin(Math.PI*u),1.15);
   const wave=still?0:(Math.sin(elapsed/1000*1.15-u*8+phase)*13+Math.sin(elapsed/1000*.68-u*4.5+phase*.6)*4)*envelope*scale*calm;
   return {x:320+dx*u+nx*wave,y:360+dy*u+ny*wave};
  });
  curves[i].setAttribute('d',strandPath(samples));
 });
}
function tick(time){if(!last)last=time;const dt=Math.min(time-last,40);last=time;elapsed+=dt;draw(dt);frame=requestAnimationFrame(tick);}
function motion(){if(frame)cancelAnimationFrame(frame);frame=null;last=0;draw();const visible=!document.hidden&&mapVisible&&(!small.matches||$('.map-panel').classList.contains('mobile-open'));if(!reduced.matches&&!paused&&visible)frame=requestAnimationFrame(tick);}
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{mapVisible=entries[0].isIntersecting;motion();}).observe(mapElement);
reduced.addEventListener('change',motion);addEventListener('visibilitychange',motion);addEventListener('resize',motion);$('#map-toggle').addEventListener('click',motion);
const pauseButton=$('#motion-toggle');
function syncPauseButton(){pauseButton.textContent=paused?'開啟動態':'暫停動態';pauseButton.setAttribute('aria-pressed',String(paused));}
pauseButton.onclick=()=>{paused=!paused;try{localStorage.setItem('atlas-motion-paused',paused?'1':'0');}catch{}syncPauseButton();motion();};
syncPauseButton();
let restoreY=null;
if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'||['#library','#problem-index'].includes(location.hash))try{const saved=JSON.parse(sessionStorage.getItem(stateKey)||'null');if(saved&&saved.selected===selected&&saved.view===view)restoreY=saved.y;}catch{}
render();motion();if(restoreY!==null)requestAnimationFrame(()=>scrollTo(0,restoreY));addEventListener('pagehide',remember);

}
startAtlas();
