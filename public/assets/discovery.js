const groups = [...document.querySelectorAll('.category-group')];
const allButton = document.querySelector('#toggle-all');
allButton.hidden = false;
function updateButton() {
  const open = groups.every(group => group.open);
  allButton.setAttribute('aria-expanded', String(open));
  allButton.innerHTML = `${open ? '收合' : '展開'}全部分類 <span aria-hidden="true">${open ? '−' : '＋'}</span>`;
}
allButton.onclick = () => { const next = !groups.every(group => group.open); groups.forEach(group => { group.open = next; }); };
groups.forEach(group => group.addEventListener('toggle', updateButton));
// Reopen the selected category when following a shared URL or a browser history entry.
function openLocation() {
  const category = new URLSearchParams(location.search).get('category');
  let hash = ''; try { hash = decodeURIComponent(location.hash.slice(1)); } catch {}
  const group = groups.find(group => group.dataset.category === category || group.id === hash);
  if (group) { group.open = true; requestAnimationFrame(() => group.scrollIntoView({ block: 'start' })); }
}
openLocation();
addEventListener('hashchange', openLocation);
const key = `l1-reading:${location.pathname}`;
addEventListener('pagehide', () => {
  try { sessionStorage.setItem(key, JSON.stringify({ open: groups.filter(g => g.open).map(g => g.id), y: scrollY })); } catch {}
});
// Native BFCache already restores both disclosure states and scroll position.
if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' || location.hash === '#library') {
  try { const state = JSON.parse(sessionStorage.getItem(key) || 'null'); if (state) { groups.forEach(g => { g.open = state.open.includes(g.id); }); if (location.hash !== '#library') requestAnimationFrame(() => scrollTo(0, state.y)); } } catch {}
}
updateButton();
