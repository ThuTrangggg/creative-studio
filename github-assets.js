// GitHub access stays entirely in this tab. Never persist credentials or send them to a proxy.
const supported = /\.(glb|fbx|png|jpe?g|webp|mp4|webm)$/i;
const mime = {glb:'model/gltf-binary',fbx:'application/octet-stream',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm'};
const MAX_FILE = 50 * 1024 * 1024;
const MAX_BATCH = 100 * 1024 * 1024;
const encPath = path => path.split('/').filter(Boolean).map(encodeURIComponent).join('/');
const validRepo = /^([A-Za-z0-9][A-Za-z0-9-]*)\/([A-Za-z0-9_.-]+)$/;

export function parseGitHubLocation(value) {
  const input = value.trim();
  let repo = input.replace(/\.git$/, ''), ref = '', path = '';
  if (/^https?:\/\//i.test(input)) {
    const u = new URL(input);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) throw Error('Chỉ dùng link HTTPS GitHub.');
    const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (u.hostname === 'github.com') {
      repo = parts.slice(0, 2).join('/').replace(/\.git$/, '');
      if (parts.length > 2) {
        if (!['tree','blob'].includes(parts[2]) || !parts[3]) throw Error('Dùng link repo, thư mục (tree) hoặc file (blob).');
        ref = parts[3]; path = parts.slice(4).join('/');
      }
    } else if (u.hostname === 'raw.githubusercontent.com') {
      repo = parts.slice(0, 2).join('/');
      if (parts.length < 4) throw Error('Link raw chưa đầy đủ.');
      if(parts[2]==='refs' && ['heads','tags'].includes(parts[3])) {
        ref=parts[4]||''; path=parts.slice(5).join('/');
      } else {ref=parts[2]; path=parts.slice(3).join('/')}
    } else throw Error('Chỉ hỗ trợ github.com và raw.githubusercontent.com.');
  }
  if (!validRepo.test(repo) || /(^|\/)\.\.?($|\/)/.test(path)) throw Error('Repo phải có dạng owner/repository hoặc link GitHub hợp lệ.');
  return {repo, ref, path};
}

export function contentURL(repo, ref, path) {
  if(!validRepo.test(repo) || /(^|\/)\.\.?($|\/)/.test(path)) throw Error('Đường dẫn GitHub không hợp lệ.');
  const url = new URL('https://api.github.com/repos/'+encPath(repo)+'/contents'+(path?'/'+encPath(path):''));
  if (ref) url.searchParams.set('ref', ref);
  return url;
}
export async function githubRequest(url, token, signal, raw=false) {
  // Fixed origin means a user-pasted link cannot redirect a bearer token to another host.
  if (new URL(url).origin !== 'https://api.github.com') throw Error('Máy chủ không hợp lệ.');
  const headers = {Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'};
  if(token) headers.Authorization = 'Bearer '+token;
  const result = await fetch(url,{headers,signal,redirect:'error',cache:'no-store',credentials:'omit'});
  if(!result.ok) {
    const common={401:'Token không hợp lệ hoặc hết hạn.',403:'Không đủ quyền hoặc đã đạt giới hạn GitHub API.',404:'Không tìm thấy repo/ref/path. Repo private cần token Contents: Read-only.',429:'Đã đạt giới hạn GitHub API; thử lại sau.'};
    throw Error(common[result.status]||'GitHub API lỗi HTTP '+result.status);
  }
  return raw?result.blob():result.json();
}
const parent = path => path.split('/').slice(0,-1).join('/');
const fileSize = n => (n/1024/1024).toFixed(2)+' MB';

export function setupGitHubAssets({importFiles, canImport, notify}) {
  const $ = id=>document.getElementById(id);
  const dlg=$('githubDialog'), open=$('githubImport'), tokenInput=$('githubToken'), repoInput=$('githubRepo'), refInput=$('githubRef'), pathInput=$('githubPath'), list=$('githubResults'), filter=$('githubFilter'), browse=$('githubBrowse'), importBtn=$('githubAdd'), up=$('githubUp'), status=$('githubStatus'), close=$('githubClose');
  let entries=[], selected=new Set(), current=null, working=false, controller=null;
  const message=t=>{status.textContent=t};
  function lock(on) {
    working=on;
    for(const el of [repoInput, refInput, pathInput, tokenInput, browse, filter]) el.disabled=on;
    up.disabled=on||!current?.path;
    importBtn.disabled=on||selected.size===0||!canImport();
    for(const el of list.querySelectorAll('button,input'))el.disabled=on||el.dataset.oversize==='1';
  }
  function invalidate() {
    current=null;entries=[];selected.clear();render();
    message('Bấm Duyệt để tải danh sách.');
  }
  function render() {
    list.replaceChildren();
    const q=filter.value.trim().toLowerCase();
    for(const entry of entries.filter(e=>!q||e.name.toLowerCase().includes(q))) {
      const line=document.createElement('div');line.className='github-entry';
      if(entry.type==='dir'){
        const btn=document.createElement('button');btn.type='button';btn.textContent='📁 '+entry.name;
        btn.onclick=()=>browsePath(entry.path);line.append(btn);
      }else{
        const label=document.createElement('label');let cb=document.createElement('input');cb.type='checkbox';cb.checked=selected.has(entry.path);cb.dataset.oversize=entry.size>MAX_FILE?'1':'0';cb.disabled=working||entry.size>MAX_FILE;
        cb.onchange=()=>{if(cb.checked)selected.add(entry.path);else selected.delete(entry.path);importBtn.disabled=!selected.size||working||!canImport();importBtn.textContent='Nhập '+selected.size+' asset'};
        const text=document.createElement('span');text.textContent=entry.name;
        const detail=document.createElement('small');detail.textContent=fileSize(entry.size)+(entry.size>MAX_FILE?' · vượt 50 MB':'');
        label.append(cb,text,detail);line.append(label);
      }
      list.append(line);
    }
    if(!list.childElementCount){const empty=document.createElement('p');empty.className='hint';empty.textContent=current?'Không có asset/thư mục phù hợp.':'Chưa tải danh sách.';list.append(empty)}
    up.disabled=working||!current?.path;
    importBtn.textContent='Nhập '+selected.size+' asset';
    importBtn.disabled=working||!selected.size||!canImport();
  }
  function location() {
    const parsed=parseGitHubLocation(repoInput.value);
    return {repo:parsed.repo,ref:refInput.value.trim()||parsed.ref,path:pathInput.value.trim().replace(/^\/+|\/+$/g,'')||parsed.path};
  }
  async function browsePath(newPath) {
    if(working)return;
    let loc;
    try {
      loc=newPath===undefined?location():{...current,path:newPath};
      // A file or folder URL is normalized into separate editable fields.
      repoInput.value=loc.repo;refInput.value=loc.ref;pathInput.value=loc.path;
    }catch(e){message(e.message);return}
    current=null;entries=[];selected.clear();render();lock(true);
    controller=new AbortController();
    message('Đang đọc GitHub…');
    try {
      const result=await githubRequest(contentURL(loc.repo,loc.ref,loc.path),tokenInput.value.trim(),controller.signal);
      let items=Array.isArray(result)?result:[result];
      current=loc;
      entries=items.filter(e=>e.type==='dir'||e.type==='file'&&supported.test(e.name)).sort((a,b)=>Number(b.type==='dir')-Number(a.type==='dir')||a.name.localeCompare(b.name));
      if(!Array.isArray(result)&&entries[0]?.type==='file'&&entries[0].size<=MAX_FILE)selected.add(entries[0].path);
      filter.value='';render();
      message((!canImport()?'Editor 3D chưa sẵn sàng · chỉ duyệt. ':'')+entries.length+' mục'+(items.length>=1000?' · GitHub chỉ trả tối đa 1.000 mục/thư mục.':'')+(Array.isArray(result)?'':' · link file trực tiếp'));
    }catch(e){if(e.name!=='AbortError')message(e.message);current=null;entries=[];selected.clear();render()}
    finally {controller=null;lock(false)}
  }
  async function downloadSelected() {
    if(working||!current||!selected.size||!canImport())return;
    const chosen=entries.filter(e=>selected.has(e.path));
    if(chosen.reduce((sum,e)=>sum+e.size,0)>MAX_BATCH){message('Chọn tối đa 100 MB mỗi lượt, 50 MB mỗi file.');return}
    const credential=tokenInput.value.trim();
    const loc=current;lock(true);controller=new AbortController();const files=[],sources=[],failures=[];
    try{
      for(const entry of chosen){
        message('Đang đọc '+entry.name+'…');
        try{
          let blob=await githubRequest(contentURL(loc.repo,loc.ref,entry.path),credential,controller.signal,true);
          if(blob.size>MAX_FILE)throw Error('File vượt 50 MB.');
          if(blob.size<1024&&(await blob.text()).startsWith('version https://git-lfs.github.com/spec/v1'))throw Error('File Git LFS chưa được hỗ trợ.');
          const ext=entry.name.split('.').pop().toLowerCase();
          files.push(new File([blob],entry.name,{type:mime[ext]}));
          sources.push({type:'github',repo:loc.repo,ref:loc.ref,path:entry.path,sha:entry.sha,size:entry.size});
        }catch(e){if(e.name==='AbortError')throw e;failures.push(entry.name+': '+e.message)}
      }
      if(!controller.signal.aborted&&files.length){
        if(!canImport())throw Error('Editor đang bận. Thử lại sau.');
        message('Đang nạp asset vào cảnh…');
        const info=await importFiles(files,sources);
        if(info?.failures)failures.push(...info.failures);
        message('Đã nhập '+(info?.imported??files.length)+' / '+chosen.length+' asset'+(failures.length?' · '+failures.join(' | '):'.'));
        notify('GitHub · đã nhập '+(info?.imported??files.length)+' / '+chosen.length+' asset.');
      }else if(failures.length)message(failures.join(' | '));
    }catch(e){if(e.name!=='AbortError')message(e.message)}
    finally{controller=null;lock(false)}
  }
  open.onclick=()=>{
    render();
    if(!canImport())message('Editor 3D chưa sẵn sàng. Vẫn có thể duyệt asset.');
    if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  };
  close.onclick=()=>{if(working){message('Đợi thao tác hiện tại hoàn tất trước khi đóng.');return} if(typeof dlg.close==='function')dlg.close();else {dlg.removeAttribute('open');clearCredential()}};
  function clearCredential(){tokenInput.value='';if(controller)controller.abort();invalidate()}
  dlg.addEventListener('cancel',e=>{if(working)e.preventDefault()});
  dlg.addEventListener('close',clearCredential);
  browse.onclick=()=>browsePath();
  up.onclick=()=>{if(current)browsePath(parent(current.path))};
  importBtn.onclick=downloadSelected;
  filter.oninput=render;
  // Edits never leave a stale repo/branch selection active.
  for(const el of [repoInput,refInput,pathInput,tokenInput])el.addEventListener('input',invalidate);
  repoInput.addEventListener('change',()=>{
    // Pasting a new full URL reads the ref/path from that URL, not old values.
    if(/^https:\/\//i.test(repoInput.value.trim())){refInput.value='';pathInput.value=''}
  });
  render();
}
