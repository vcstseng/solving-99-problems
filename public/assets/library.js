import { normalize, filterProblems, paginate, pageNumbers } from "./library-model.js";

const form = document.querySelector("#library-filters");
const fields = Object.fromEntries(["keyword", "domain"].map(id => [id, document.getElementById(id)]));
const sizeControl = document.getElementById("page-size");
const list = document.getElementById("problem-list");
const records = [...list.querySelectorAll(".explorer-row")].map(element => ({
  element, id: element.dataset.id, domain: element.dataset.domain,
  search: normalize([element.dataset.id, element.dataset.domain,
    element.querySelector("h3").textContent,
    element.querySelector(".explorer-summary")?.textContent || ""].join(" "))
}));
let page = 1;

function renderPagination(totalPages) {
  const nav = document.getElementById("pagination");
  nav.replaceChildren();
  function addButton(label, target, options = {}) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = !!options.disabled;
    if (options.current) button.setAttribute("aria-current", "page");
    button.setAttribute("aria-label", options.label || `第 ${target} 頁`);
    button.addEventListener("click", () => {
      page = target;
      render();
      document.querySelector("#pagination [aria-current='page']")?.focus({ preventScroll: true });
      document.querySelector(".library-toolbar").scrollIntoView({ block: "start" });
    });
    nav.append(button);
  }
  if (totalPages > 1) addButton("上一頁", page - 1, { disabled: page === 1, label: "上一頁" });
  for (const value of pageNumbers(page, totalPages)) {
    if (value === "…") { const span = document.createElement("span"); span.textContent = "…"; nav.append(span); }
    else addButton(String(value), value, { current: page === value });
  }
  if (totalPages > 1) addButton("下一頁", page + 1, { disabled: page === totalPages, label: "下一頁" });
}

function render() {
  const filters = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
  const matches = filterProblems(records, filters);
  const result = paginate(matches, page, Number(sizeControl.value));
  page = result.page;
  const visible = new Set(result.items.map(p => p.id));
  for (const record of records) {
    record.element.hidden = !visible.has(record.id);
  }
  document.getElementById("result-count").textContent = `共 ${matches.length} 個問題`;
  document.getElementById("page-range").textContent = `${result.first}–${result.last} / ${matches.length}`;
  document.getElementById("empty-state").hidden = matches.length !== 0;
  document.getElementById("pagination").hidden = matches.length === 0;
  renderPagination(result.totalPages);
}

function reset() {
  for (const field of Object.values(fields)) field.value = "";
  page = 1;
  render();
}
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", () => { page = 1; render(); });
form.addEventListener("change", () => { page = 1; render(); });
form.addEventListener("reset", event => { event.preventDefault(); reset(); });
sizeControl.addEventListener("change", () => { page = 1; render(); });
document.querySelector("[data-clear-filters]").addEventListener("click", reset);
for (const link of document.querySelectorAll('a[href="#library"]')) {
  link.addEventListener("click", () => { reset(); });
}
render();
