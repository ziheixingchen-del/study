// The private Drive address stays in the workbench's existing per-user library.
const CaseSource = (() => {
  const title = '2025一造案例教材';
  const matches = name => /^2025一造案例教材(?:\(可搜索版\))?(?:\.pdf)?$/i.test(
    String(name||'').normalize('NFKC').replace(/\s/g,''));
  function find(items) {
    const candidates = (items||[]).filter(x => x.kind==='file' && x.exam==='exam_cost_install' &&
      !x.removed && !x.conflict && !x.chapter && (x.book===title || (!x.book && matches(x.name))));
    const bound = candidates.filter(x=>x.book===title);
    const rows = bound.length ? bound : candidates;
    if(rows.length!==1)return null;
    const record=rows[0];
    try {
      const u=new URL(record.url);
      if(u.origin!=='https://drive.google.com'||u.username||u.password||
         !(/^\/file\/(?:u\/\d+\/)?d\/[\w-]+(?:\/|$)/.test(u.pathname)||
           (u.pathname==='/open' && /^[\w-]+$/.test(u.searchParams.get('id')||''))))return null;
      const offset=Number(record.offset??1);
      if(!Number.isInteger(offset))return null;
      return {url:u.href,offset,id:record.id};
    } catch {return null}
  }
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  let source=null;
  const a=(href,label,cls)=>'<a class="'+cls+'" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  function cloud(p,cls,s){
    if(!s||p+s.offset<1)return '';
    return a(s.url,'网盘原书 · PDF '+(p+s.offset)+' 页',cls);
  }
  function links(p,cls='btn',file=undefined){
    if(!Number.isInteger(p)||p<1||p>342)return '';
    const local=a('case-reader.html?view=2#p'+p,'原书 P'+p+' · 精确翻页',cls);
    if(file!==undefined)return local+' '+cloud(p,cls,file);
    return local+' <span data-case-cloud="'+p+'" data-case-class="'+cls+'">'+cloud(p,cls,source)+'</span>';
  }
  function readLibrary(){
    return new Promise(resolve=>{
      try{
        const open=indexedDB.open('geotech-study-db');
        open.onupgradeneeded=()=>open.transaction.abort();
        open.onerror=open.onblocked=()=>resolve(null);
        open.onsuccess=()=>{
          const db=open.result;
          try{
            const request=db.transaction('appdata','readonly').objectStore('appdata').get('study');
            request.onsuccess=()=>resolve(request.result);
            request.onerror=()=>resolve(null);
          } catch {resolve(null)}
          finally {db.close()}
        };
      }catch {resolve(null)}
    });
  }
  let serial=0;
  async function refresh(){
    const seq=++serial;
    let state=await readLibrary();
    // Same preference as the main app when browser storage is running low.
    try{
      const other=JSON.parse(localStorage.getItem('geotech_study_v1')||'null');
      if(other&&(!state||(other._cached||Date.parse(other.updated_at))>(state._cached||Date.parse(state.updated_at))))state=other;
    }catch{}
    if(seq!==serial)return source;
    source=find(state?.learning_items);
    document.querySelectorAll('[data-case-cloud]').forEach(el=>{
      el.innerHTML=cloud(+el.dataset.caseCloud,el.dataset.caseClass,source);
    });
    return source;
  }
  if(document.currentScript?.hasAttribute('data-case-standalone')){
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    window.addEventListener('storage',e=>{if(e.key==='geotech_study_v1')refresh()});
  }
  return {title,matches,find,links,refresh};
})();
