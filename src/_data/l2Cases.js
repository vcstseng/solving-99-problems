import fs from "node:fs";
import { parseL2 } from "../_lib/l2.js";

export default function () {
  const registry = JSON.parse(fs.readFileSync(new URL("./l2Registry.json", import.meta.url), "utf8"));
  const { categories } = JSON.parse(fs.readFileSync(new URL('./l2Categories.json', import.meta.url), 'utf8'));
  return Object.entries(registry).filter(([, entry]) => entry.enabled).map(([id, entry]) => {
    const source = fs.readFileSync(new URL(`../content/l2/${entry.file}`, import.meta.url), "utf8");
    const document = parseL2(source, id);
    const category = Object.values(categories).find(c => c.ids.includes(id));
    if (!category) throw new Error(`${id}: missing current category mapping`);
    return { ...document, sourceFile: entry.file,
      // The original document fields stay separate from catalogue display names.
      website: { category: category.name, code:Object.keys(categories).find(code=>categories[code]===category),
        status: document.fields['探索狀態'],
        color: category.color, foreground: category.foreground },
      url: `/problems/${id.toLowerCase()}/` };
  });
}
