import fs from "node:fs";
import research from "./research.js";
import { parseL2 } from "../_lib/l2.js";

export default function () {
  const registry = JSON.parse(fs.readFileSync(new URL("./l2Registry.json", import.meta.url), "utf8"));
  const problems = research().problems;
  return Object.entries(registry).filter(([, entry]) => entry.enabled).map(([id, entry]) => {
    const source = fs.readFileSync(new URL(`../content/l2/${entry.file}`, import.meta.url), "utf8");
    const document = parseL2(source, id);
    const problem = problems.find(p => p.id === id);
    if (!problem && entry.catalogue !== false) throw new Error(`${id}: missing catalogue mapping`);
    return { ...document, sourceFile: entry.file,
      // The original document fields stay separate from catalogue display names.
      website: { category: problem?.domain || document.fields['問題分類'],
        status: problem?.status || document.fields['探索狀態'],
        color: problem?.color || entry.color || '#087b76', foreground: problem?.foreground || entry.foreground || '#ffffff' },
      url: `/problems/${id.toLowerCase()}/` };
  });
}
