import fs from 'node:fs';
import path from 'node:path';

// Enrol real content explicitly; never publish the authoring template as a topic.
export const implementationFiles = {
  S:'S.md', M:'M.md', F:'F.md', H:'H.md', P:'P.md', O:'O.md', CS:'CS.md',
  SC:'SC.md', L:'L.md', MG:'MG.md', SEC:'SEC.md', GOV:'GOV.md', VER:'VER.md',
  DEV:'DEV.md', COL:'COL.md', AIM:'AIM.md', E:'E.md'
};
export function syncImplementation(source) {
  const destination = new URL('../src/content/implementation/',import.meta.url);
  fs.mkdirSync(destination,{recursive:true});
  for(const file of Object.values(implementationFiles)) {
    const bytes=fs.readFileSync(path.join(source,file)),target=new URL(file,destination);
    if(!fs.existsSync(target)||!fs.readFileSync(target).equals(bytes)) fs.writeFileSync(target,bytes);
  }
}
