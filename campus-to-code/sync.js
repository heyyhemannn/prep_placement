// A clock per study item lets unrelated offline edits converge independently.
const fields = ['activity','skills','live','questWins','questReviews','buildTasks','credentials','careerPrefs','drills','checkins','completed','tasks','goals','passed','drafts','studied','history','briefs','review','notes','scores','focusSessions','mistakes','bookmarks','studyNotes','topicReviews','topicQuiz','solved','code','mockRuns'];
export function capture(state, previous, now) {
  const result={...previous};
  for(const field of fields) {
    for(const [id,value] of Object.entries(state[field]||{})){
      const key=field+'/'+id;
      const old=previous[key];
      if(!old || JSON.stringify(value)!==JSON.stringify(old.value)){
        result[key]={at:Math.max(now,(old?.at||0)+1),value:structuredClone(value)};
      }
    }
  }
  return result;
}
export function combine(local,remote) {
  const merged={...local};
  for(const [key,item] of Object.entries(remote)){
    const [field,id]=key.split('/');
    if(!fields.includes(field)||!id||Object.hasOwn(Object.prototype,id)||!Number.isFinite(item?.at))continue;
    const old=merged[key];
    if(!old || (field==='scores' ? item.value>old.value :
      item.at>old.at || (item.at===old.at && JSON.stringify(item.value)>JSON.stringify(old.value)))) merged[key]=item;
  }
  return merged;
}
export function applyEntries(state,entries) {
  for(const [key,item] of Object.entries(entries)){
    const [field,id]=key.split('/');
    state[field]??={};
    state[field][id]=structuredClone(item.value);
  }
  state.xp=Object.values(state.scores).reduce((sum,n)=>sum+10*n,0);
  state.focus=Object.values(state.focusSessions||{}).reduce((sum,n)=>sum+n,0);
  state.log=Object.entries(state.mistakes||{}).sort(([a],[b])=>b.localeCompare(a)).flatMap(([,v])=>v).slice(0,30);
}

export function setupSync(state, persist, repaint, report=()=>{}) {
  const form=document.querySelector('#cloud-form');
  const status=document.querySelector('#cloud-status');
  const message=text=>{status.textContent=text;};
  let projectUrl, publicKey, client, owner, email='', active=false, pending=false, retry, debounce;
  let version=0;
  const storage='campus-sync-v1';
  let metadata;
  try {metadata=JSON.parse(localStorage.getItem(storage))||{};}
  catch {metadata={};}
  if(state.focus && !state.focusSessions) state.focusSessions={legacy:state.focus};
  if(state.log.length && !state.mistakes) state.mistakes={legacy:state.log};
  let entries=capture(state,metadata.entries||{},metadata.entries?Date.now():0);
  function remember(){
    metadata.entries=entries;
    localStorage.setItem(storage,JSON.stringify(metadata));
  }
  function changed(){
    const next=capture(state,entries,Date.now());
    if(!Object.keys(next).some(key=>next[key]!==entries[key]))return;
    entries=next;
    version++;
    if(owner)report('Sync pending');
    try {remember();} catch {message('Local storage full. Keep this tab open.');}
    clearTimeout(debounce);
    debounce=setTimeout(sync,550);
  }
  async function sync(){
    if(!owner)return;
    if(active){pending=true;return;}
    clearTimeout(retry);
    active=true;
    const uid=owner;
    try {
      for(let attempt=0;attempt<5;attempt++){
        const {data,error}=await client.from('study_progress').select('entries,revision').eq('user_id',uid).maybeSingle();
        if(error)throw error;
        if(owner!==uid)return;
        const remote=data?.entries||{};
        const merged=combine(entries,remote);
        const before=version;
        if(!data||Object.keys(merged).some(k=>JSON.stringify(remote[k])!==JSON.stringify(merged[k]))){
          const table=client.from('study_progress');
          const write=data ? table.update({entries:merged,revision:data.revision+1}).eq('user_id',uid).eq('revision',data.revision)
            : table.insert({user_id:uid,entries:merged});
          const result=await write.select('revision');
          if(result.error?.code==='23505')continue;
          if(result.error)throw result.error;
          if(!result.data.length || version!==before)continue;
        }
        if(owner!==uid)return;
        const different=Object.keys(merged).some(k=>merged[k]!==entries[k]);
        entries=merged;
        remember();
        if(different){applyEntries(state,entries);persist();repaint();}
        const when=new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
        message('Synced · '+when+' IST'+(email?' · Signed in as '+email:''));
        report('Synced · '+when+' IST');
        return;
      }
      throw Error('Busy');
    }catch(error){
      report('Sync paused · Retry pending');
      message(error.code==='PGRST205'?'Run supabase.sql in the project SQL Editor.':'Sync paused. Retrying in 30 seconds.');
      retry=setTimeout(sync,30000);
    }finally{
      active=false;
      if(pending){pending=false;setTimeout(sync,100);}
    }
  }
  function init(url,key){
    if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))throw Error('Enter the project URL and sb_publishable_ key.');
    projectUrl=url;
    publicKey=key;
    client=StudyCloud.createClient(url,key,{auth:{detectSessionInUrl:false,storageKey:'campus-auth-'+new URL(url).hostname}});
    form.elements.project.value=url;
    form.elements.publishable.value=key;
    client.auth.onAuthStateChange((event,session)=>{
      if(!session){owner=null;report('Device only');form.hidden=false;document.querySelector('#disconnect').hidden=true;return;}
      const id=session.user.id;
      email=session.user.email||'';
      if(id===owner)return;
      if(metadata.account && metadata.account!==url+'/'+id){
        message('Different account. Use a separate browser profile to keep progress isolated.');
        setTimeout(()=>client.auth.signOut({scope:'local'}),0);
        return;
      }
      metadata.account=url+'/'+id;
      metadata.url=url;
      metadata.key=key;
      remember();
      owner=id;report('Sync pending');message('Signed in as '+email+' · syncing…');
      form.hidden=true;
      document.querySelector('#disconnect').hidden=false;
      setTimeout(()=>{
        if(owner!==id)return;
        client.channel('study-'+id).on('postgres_changes',{event:'*',schema:'public',table:'study_progress',filter:'user_id=eq.'+id},()=>sync())
          .subscribe(status=>{if(status==='SUBSCRIBED')sync();});
        sync();
      },0);
    });
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    const url=form.elements.project.value.trim().replace(/\/$/,'');
    const key=form.elements.publishable.value.trim();
    try{
      if(!client)init(url,key);
      if(projectUrl!==url||publicKey!==key)throw Error('Reload before changing project settings.');
      message('Signing in…');
      const method=event.submitter.value==='register'?'signUp':'signInWithPassword';
      const result=await client.auth[method]({email:form.elements.email.value.trim(),password:form.elements.password.value});
      if(result.error)throw result.error;
      form.elements.password.value='';
      if(!result.data.session)message('Confirm your email, then sign in.');
    }catch(error){message(error.message);}
  };
  document.querySelector('#disconnect').onclick=async()=>{
    owner=null;
    await client.removeAllChannels();
    await client.auth.signOut({scope:'local'});
    location.reload();
  };
  if(metadata.url) init(metadata.url,metadata.key);
  window.addEventListener('online',sync);
  window.addEventListener('focus',sync);
  // Phones and tablets often resume without a focus event, so sync when the app becomes visible again.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
  setInterval(()=>{if(!document.hidden)sync();},60000);
  return changed;
}
