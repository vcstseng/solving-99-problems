const data = JSON.parse(document.querySelector('#discovery-data').textContent);
const base = document.querySelector('[data-root]').dataset.root.replace(/\/$/, '');
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params = new URLSearchParams(location.search);
let category = params.get('category') || '';
if (!data.categories.some(c => c.name === category)) category = '';
let limit = Math.min(99, Math.max(18, Number(params.get('limit')) || 18));
const categories = [{ name: '', count: data.problems.length }, ...data.categories];
$('#category-list').innerHTML = categories.map(c => `<button data-category="${esc(c.name)}" aria-pressed="false">${esc(c.name || '全部')} <span>${c.count}</span></button>`).join('');
$('#category-select').innerHTML = categories.map(c => `<option value="${esc(c.name)}">${esc(c.name || '全部問題')}（${c.count}）</option>`).join('');
$('#picks').innerHTML = ['CS07', 'MG02', 'P02'].map(id => {
  const p = data.problems.find(p => p.id === id);
  const color = data.categories.find(c => c.name === p.domain)?.color || "#c7c2b9";
  return `<article class="pick" style="border-color:${esc(color)}"><span class="pick-meta">${p.id} · ${esc(p.domain)}</span><h3><a href="${base + p.detailUrl}">${esc(p.title)}</a></h3><p>${esc(p.summary || '')}</p><a class="pick-link" href="${base + p.detailUrl}" aria-label="閱讀 ${p.id}">閱讀問題 →</a></article>`;
}).join('');
function render() {
  const matches = data.problems.filter(p => !category || p.domain === category);
  document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
  $('#category-select').value = category;
  $('#result-title').textContent = '探索全部 99 個問題';
  $('#count').textContent = `${matches.length} 個問題`;
  $('#selection').textContent = `${category || '全部分類'} · 顯示 ${Math.min(limit, matches.length)} / ${matches.length} 題`;
  $('#clear').hidden = !category;
  $('#results').innerHTML = matches.slice(0, limit).map(p => `<a class="row" href="${base + p.detailUrl}"><span class="id">${p.id}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.summary || '問題摘要尚未整理')}</p><small>${esc(p.domain)}</small></div><span class="row-arrow" aria-hidden="true">→</span></a>`).join('');
  $('#empty').hidden = !!matches.length;
  $('#more').hidden = matches.length <= limit;
  const u = new URL(location); u.search = '';
  if (category) u.searchParams.set('category', category);
  if (limit > 18) u.searchParams.set('limit', limit);
  history.replaceState(history.state, '', u);
}
function choose(value) { category = value; limit = 18; render(); }
$('#category-list').addEventListener('click', e => { const button = e.target.closest('[data-category]'); if (button) choose(button.dataset.category); });
$('#category-select').addEventListener('change', e => choose(e.target.value));
$('#clear').onclick = () => choose('');
$('#more').onclick = () => { limit += 18; render(); };
// Preserve the exact list position for same-tab article navigation, including non-BFCache returns.
const positionKey = () => `discovery-position:${location.pathname}${location.search}`;
addEventListener('pagehide', () => { try { sessionStorage.setItem(positionKey(), String(scrollY)); } catch {} });
render();
addEventListener('pageshow', e => {
  if (!e.persisted && performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
    try { const y = Number(sessionStorage.getItem(positionKey())); requestAnimationFrame(() => scrollTo(0, y)); } catch {}
  }
});
