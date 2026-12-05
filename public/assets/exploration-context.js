const modes=new Set(['problems','governance','implementation']);
// Only return to this site's atlas. Never use an arbitrary return URL as a link.
export function atlasReturn(candidate,base,topic){
  const fallback=`${base}?topic=${encodeURIComponent(topic)}#library`;
  if(!candidate||!candidate.startsWith('/')||candidate.startsWith('//'))return fallback;
  try{
    const url=new URL(candidate,'https://atlas.invalid');
    if(url.origin!=='https://atlas.invalid'||url.pathname!==base)return fallback;
    const result=new URL(base,'https://atlas.invalid');
    result.searchParams.set('topic',/^[A-Z]{1,3}$/.test(url.searchParams.get('topic')||'')?url.searchParams.get('topic'):topic);
    const mode=url.searchParams.get('view');if(modes.has(mode)&&mode!=='problems')result.searchParams.set('view',mode);
    if(url.searchParams.get('all')==='1')result.searchParams.set('all','1');
    if(url.searchParams.get('q'))result.searchParams.set('q',url.searchParams.get('q'));
    result.hash=url.hash==='#problem-index'?'#problem-index':'#library';
    return result.pathname+result.search+result.hash;
  }catch{return fallback;}
}
