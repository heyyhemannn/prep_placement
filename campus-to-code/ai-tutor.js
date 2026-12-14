// Optional AI tutor. Providers are tried in order; if every one fails the app keeps the built-in explanation.
// Keys stay in this browser's localStorage and are never added to cloud sync.
const tutorStore='campus-ai-v1';
export const tutorKinds={
  ollama:{label:'Ollama on this computer',note:'Free and private. Works offline on the computer that runs Ollama.',url:'http://127.0.0.1:11434',model:'qwen2.5:3b',key:false},
  openai:{label:'OpenAI-compatible API',note:'Groq, OpenRouter, Google Gemini, OpenAI, Together or LM Studio. Works on phone and web.',url:'https://api.groq.com/openai/v1',model:'llama-3.3-70b-versatile',key:true},
  anthropic:{label:'Anthropic Claude API',note:'Works on phone and web with your Anthropic key.',url:'https://api.anthropic.com',model:'claude-haiku-5-5',key:true}
};
export const tutorPresets=[
  ['Groq','openai','https://api.groq.com/openai/v1','llama-3.3-70b-versatile'],
  ['Google Gemini','openai','https://generativelanguage.googleapis.com/v1beta/openai','gemini-2.5-flash'],
  ['OpenRouter','openai','https://openrouter.ai/api/v1','meta-llama/llama-3.3-70b-instruct:free'],
  ['OpenAI','openai','https://api.openai.com/v1','gpt-4o-mini'],
  ['LM Studio (local)','openai','http://127.0.0.1:1234/v1','local-model']
];
function tutorDefaults(){
  return {providers:Object.entries(tutorKinds).map(([kind,v])=>({kind,url:v.url,model:v.model,key:'',on:kind==='ollama'})),last:null};
}
export function tutorLoad(){
  try{
    const data=JSON.parse(localStorage.getItem(tutorStore));
    if(data?.providers?.length)return data;
  }catch{}
  return tutorDefaults();
}
export function tutorSave(data){
  try{localStorage.setItem(tutorStore,JSON.stringify(data));}catch{}
}
export const tutorReady=()=>tutorLoad().providers.some(p=>p.on&&p.url&&p.model&&(!tutorKinds[p.kind].key||p.key));

async function tutorCall(p,system,prompt,signal){
  const base=p.url.trim().replace(/\/$/,'');
  let response,data;
  if(p.kind==='ollama'){
    response=await fetch(base+'/api/chat',{method:'POST',signal,headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:p.model,stream:false,messages:[{role:'system',content:system},{role:'user',content:prompt}]})});
    data=await response.json().catch(()=>({}));
    if(!response.ok)throw Error(data.error||'HTTP '+response.status);
    return data.message?.content;
  }
  if(p.kind==='anthropic'){
    response=await fetch(base+'/v1/messages',{method:'POST',signal,headers:{'Content-Type':'application/json','x-api-key':p.key.trim(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:p.model,max_tokens:700,system,messages:[{role:'user',content:prompt}]})});
    data=await response.json().catch(()=>({}));
    if(!response.ok)throw Error(data.error?.message||'HTTP '+response.status);
    return data.content?.filter(b=>b.type==='text').map(b=>b.text).join('\n');
  }
  response=await fetch(base+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',...(p.key?{Authorization:'Bearer '+p.key.trim()}:{})},
    body:JSON.stringify({model:p.model,max_tokens:700,temperature:.3,messages:[{role:'system',content:system},{role:'user',content:prompt}]})});
  data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error?.message||'HTTP '+response.status);
  return data.choices?.[0]?.message?.content;
}

// Try each enabled provider in order. Returns {text, provider} or throws with every failure reason.
export async function tutorAsk(system,prompt,only){
  const data=tutorLoad();
  const list=data.providers.filter((p,i)=>only==null?p.on:i===only);
  const failures=[];
  for(const p of list){
    const label=tutorKinds[p.kind].label;
    if(tutorKinds[p.kind].key&&!p.key){failures.push(label+': add a key');continue;}
    if(!navigator.onLine&&!/127\.0\.0\.1|localhost/.test(p.url)){failures.push(label+': offline');continue;}
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),p.kind==='ollama'?60000:25000);
    try{
      const text=(await tutorCall(p,system,prompt,controller.signal))?.trim();
      if(!text)throw Error('empty reply');
      data.last={kind:p.kind,model:p.model,ok:true,at:Date.now()};
      tutorSave(data);
      return {text,provider:label+' · '+p.model};
    }catch(error){
      failures.push(label+': '+(error.name==='AbortError'?'timed out':error.message==='Failed to fetch'?'not reachable (is it running and allowed for this site?)':error.message));
    }finally{clearTimeout(timer);}
  }
  data.last={ok:false,at:Date.now(),error:failures.join(' · ')};
  tutorSave(data);
  throw Error(failures.join(' · ')||'No AI provider is turned on.');
}

export const tutorSystem='You are a patient placement-preparation tutor for an Indian engineering student. Explain in simple English, step by step, in under 170 words. Then give one fresh worked example with different numbers or words, and finish with one practical tip. Use plain text with short numbered steps. Never invent facts about companies or exams.';

function tutorEsc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function tutorForm(){
  const data=tutorLoad();
  return '<p class="muted">Turn on one or more providers. They are tried from top to bottom. If all fail, lessons keep their built-in explanations, so studying never stops. Keys are saved only in this browser and are never synced.</p>'+
    data.providers.map((p,i)=>{const k=tutorKinds[p.kind];return '<fieldset class="ai-provider" data-i="'+i+'"><legend><label class="ai-on"><input type="checkbox" data-ai="on" '+(p.on?'checked':'')+'> '+(i+1)+'. '+k.label+'</label></legend><p class="muted">'+k.note+'</p>'+
      (p.kind==='openai'?'<label>Preset<select data-ai="preset"><option value="">Choose a service…</option>'+tutorPresets.map(([name],j)=>'<option value="'+j+'">'+name+'</option>').join('')+'</select></label>':'')+
      '<label>Base URL<input data-ai="url" value="'+tutorEsc(p.url)+'" inputmode="url" autocomplete="off" spellcheck="false"></label>'+
      '<label>Model<input data-ai="model" value="'+tutorEsc(p.model)+'" autocomplete="off" spellcheck="false"></label>'+
      (k.key?'<label>API key<input data-ai="key" type="password" value="'+tutorEsc(p.key)+'" autocomplete="off" spellcheck="false" placeholder="Paste your key"></label>':'')+
      '<div class="actions"><button type="button" data-ai-act="test">Test</button><button type="button" data-ai-act="up" aria-label="Move '+k.label+' up" '+(i?'':'disabled')+'>↑</button><button type="button" data-ai-act="down" aria-label="Move '+k.label+' down" '+(i===data.providers.length-1?'disabled':'')+'>↓</button></div><p class="ai-test" role="status"></p></fieldset>';}).join('');
}
export function setupTutor(dialog,onChange=()=>{}){
  const body=dialog.querySelector('#ai-body');
  const paint=()=>{body.innerHTML=tutorForm();};
  body.addEventListener('input',event=>{
    const field=event.target.dataset.ai;if(!field)return;
    const i=Number(event.target.closest('[data-i]').dataset.i),data=tutorLoad(),p=data.providers[i];
    if(field==='preset'){const pick=tutorPresets[event.target.value];if(!pick)return;[,p.kind,p.url,p.model]=pick;tutorSave(data);paint();onChange();return;}
    p[field]=field==='on'?event.target.checked:event.target.value;
    tutorSave(data);onChange();
  });
  body.addEventListener('click',async event=>{
    const act=event.target.dataset.aiAct;if(!act)return;
    const box=event.target.closest('[data-i]'),i=Number(box.dataset.i),data=tutorLoad();
    if(act==='up'||act==='down'){const j=act==='up'?i-1:i+1;[data.providers[i],data.providers[j]]=[data.providers[j],data.providers[i]];tutorSave(data);paint();onChange();return;}
    const out=box.querySelector('.ai-test');out.textContent='Testing…';
    try{const {text}=await tutorAsk('Reply in one short sentence.','Say hello to a student preparing for placements.',i);out.textContent='Working: '+text.slice(0,120);}
    catch(error){out.textContent=error.message;}
  });
  paint();
}
