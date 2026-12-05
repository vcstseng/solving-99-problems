import fs from 'node:fs';
import path from 'node:path';

// Explicitly enrolled summaries only; never import other research files implicitly.
export const governanceFiles = {
  S:'S.md', M:'M.md', F:'F.md', H:'H.md', P:'P.md', O:'O.md', CS:'CS.md',
  SC:'SC.md', L:'L.md', MG:'MG.md', SEC:'SEC.md', GOV:'GOV.md', VER:'VER.md',
  DEV:'DEV.md', COL:'COL.md', AIM:'AIM.md', E:'E.md'
};
export function syncGovernance(source) {
  const destination = new URL('../src/content/governance/', import.meta.url);
  fs.mkdirSync(destination,{recursive:true});
  for (const file of Object.values(governanceFiles)) {
    const bytes = fs.readFileSync(path.join(source,file));
    const target = new URL(file,destination);
    if (!fs.existsSync(target) || !fs.readFileSync(target).equals(bytes)) fs.writeFileSync(target,bytes);
  }
}
