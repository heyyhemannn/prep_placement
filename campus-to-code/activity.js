// Daily activity for the heatmap, plus the study clock shared by every signed-in device.
// Each activity key is date~kind~item, so the same action on two devices merges into one entry.
export const actIndia=ts=>new Date(Number(ts)+5.5*3600000).toISOString().slice(0,10);
const actWeekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export function actAdd(saved,kind,ref,title,extra={}){
  saved.activity??={};
  const key=actIndia(Date.now())+'~'+kind+'~'+String(ref).replace(/[/~]/g,'_');
  saved.activity[key]={k:kind,t:title,at:Date.now(),...extra};
  return key;
}
// Undo on the same day removes the entry. Earlier days keep their history.
export function actRemove(saved,kind,ref){
  const key=actIndia(Date.now())+'~'+kind+'~'+String(ref).replace(/[/~]/g,'_');
  if(saved.activity?.[key])saved.activity[key]=null;
}

const actLabels={skill:'Skill path',card:'Flashcards',study:'Studied',lab:'Code lab',quiz:'Quiz',focus:'Focus timer',session:'Session',daily:'Daily challenge',topic:'Topic completed',review:'Topic reviewed',problem:'Problem solved',mock:'Mock test'};
// Builds date → {items, minutes} from the activity log and the older progress records.
export function actDays(saved){
  const days={};
  const add=(date,item)=>{(days[date]??={items:[],minutes:0}).items.push(item);};
  for(const [key,v] of Object.entries(saved.activity||{})){
    if(!v)continue;
    add(key.slice(0,10),v);
  }
  for(const [date,done] of Object.entries(saved.completed||{}))if(done)add(date,{k:'session',t:'Finished the day’s study session',at:Date.parse(date+'T12:00:00Z')});
  const modes={daily:'Daily assessment',deloitte:'Deloitte-style sprint',tcs:'TCS-style sprint'};
  for(const [ts,v] of Object.entries(saved.history||{})){
    if(!/^\d+$/.test(ts)||!v)continue;
    const mode=String(v.mode||'');
    add(actIndia(ts),{k:'quiz',t:(modes[mode]||(mode.startsWith('course')?mode.slice(6)+' test':mode.startsWith('recap')?'Lesson recap test':'Quiz'))+' · '+v.correct+'/'+v.total+' correct',at:Number(ts)});
  }
  for(const [ts,minutes] of Object.entries(saved.focusSessions||{})){
    if(!/^\d+$/.test(ts)||!minutes)continue;
    const date=actIndia(ts);
    add(date,{k:'focus',t:minutes+' min focus session',at:Number(ts)});
    days[date].minutes+=Number(minutes)||0;
  }
  for(const d of Object.values(days))d.items.sort((a,b)=>(b.at||0)-(a.at||0));
  return days;
}
export const actLevel=n=>n===0?0:n<=2?1:n<=5?2:n<=9?3:4;
export function actStreaks(days,today){
  let current=0,longest=0,run=0;
  const dates=Object.keys(days).filter(d=>days[d].items.length).sort();
  let prev=null;
  for(const d of dates){
    run=prev&&(Date.parse(d)-Date.parse(prev))===86400000?run+1:1;
    longest=Math.max(longest,run);prev=d;
  }
  let cursor=today;
  if(!days[cursor]?.items.length)cursor=new Date(Date.parse(cursor)-86400000).toISOString().slice(0,10);
  while(days[cursor]?.items.length){current++;cursor=new Date(Date.parse(cursor)-86400000).toISOString().slice(0,10);}
  return {current,longest,active:dates.length};
}
const actEsc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function actDateLabel(date){
  const d=new Date(date+'T12:00:00Z');
  return actWeekdays[d.getUTCDay()]+', '+d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
}
// Tooltip / detail text: grouped by kind so a busy day stays readable.
export function actSummary(day,limit=8){
  if(!day?.items.length)return '<p>No study recorded.</p>';
  const groups={};
  for(const item of day.items)(groups[item.k]??=[]).push(item);
  let shown=0;
  return '<ul>'+Object.entries(groups).map(([k,list])=>{
    if(shown>=limit)return '';
    shown++;
    if(k==='card'){
      const known=list.filter(i=>i.ok).length;
      return '<li><b>'+actLabels.card+'</b> '+list.length+' reviewed ('+known+' known): '+actEsc([...new Set(list.map(i=>i.t))].slice(0,4).join(', '))+(list.length>4?'…':'')+'</li>';
    }
    return list.slice(0,4).map(i=>'<li><b>'+(actLabels[k]||'Study')+'</b> '+actEsc(i.t)+'</li>').join('')+(list.length>4?'<li class="muted">+'+(list.length-4)+' more '+(actLabels[k]||'').toLowerCase()+'</li>':'');
  }).join('')+'</ul>';
}
export function actHeatmap(days,today,selected,planDates={}){
  const end=new Date(today+'T00:00:00Z');
  const mondayOffset=(end.getUTCDay()+6)%7;
  const start=new Date(end.getTime()-(52*7+mondayOffset)*86400000);
  const cols=[];let month='';const months=[];
  for(let w=0;w<53;w++){
    const cells=[];
    for(let d=0;d<7;d++){
      const date=new Date(start.getTime()+(w*7+d)*86400000).toISOString().slice(0,10);
      if(date>today){cells.push('<span class="hm-cell hm-future" aria-hidden="true"></span>');continue;}
      const day=days[date],n=day?.items.length||0;
      const label=actDateLabel(date)+': '+(n?n+' activit'+(n===1?'y':'ies')+(day.minutes?', '+day.minutes+' focus minutes':''):'no study recorded')+(planDates[date]==='rest'?', rest day':'');
      cells.push('<button type="button" class="hm-cell hm-'+actLevel(n)+(planDates[date]==='rest'?' hm-rest':'')+'" data-date="'+date+'" tabindex="'+(date===selected?0:-1)+'" aria-label="'+actEsc(label)+'" aria-pressed="'+(date===selected)+'"></button>');
      if(d===0){const m=date.slice(0,7);if(m!==month){month=m;months.push([w,new Date(date+'T12:00:00Z').toLocaleDateString('en-IN',{month:'short',timeZone:'UTC'})]);}}
    }
    cols.push('<div class="hm-col">'+cells.join('')+'</div>');
  }
  return '<div class="hm-scroll"><div class="hm-months" aria-hidden="true">'+months.map(([w,m])=>'<span style="grid-column:'+(w+1)+'">'+m+'</span>').join('')+'</div><div class="hm-body"><div class="hm-days" aria-hidden="true"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span></span></div><div class="hm-grid" role="group" aria-label="Daily study activity for the last year. Use arrow keys to move between days.">'+cols.join('')+'</div></div></div>'+
    '<div class="hm-legend" aria-hidden="true">Less<span class="hm-cell hm-0"></span><span class="hm-cell hm-1"></span><span class="hm-cell hm-2"></span><span class="hm-cell hm-3"></span><span class="hm-cell hm-4"></span>More</div>';
}

/* Study clock: {id, mode:'up'|'down', minutes, startedAt|null, elapsed, by, at} kept in saved.live.clock */
export const clockElapsed=(c,now=Date.now())=>c?(c.elapsed||0)+(c.startedAt?Math.max(0,now-c.startedAt):0):0;
export const clockLeft=(c,now=Date.now())=>c?.mode==='down'?Math.max(0,c.minutes*60000-clockElapsed(c,now)):0;
export function clockDigits(ms){
  const s=Math.max(0,Math.floor(ms/1000));
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function clockShown(c,now=Date.now()){
  if(!c)return '00:00:00';
  return clockDigits(c.mode==='down'?Math.ceil(clockLeft(c,now)/1000)*1000:clockElapsed(c,now));
}
// Writes the finished session once; the clock id is the key, so two devices finishing together agree.
export function clockFinish(saved,minutes){
  const c=saved.live?.clock;
  if(!c)return 0;
  const m=Math.max(0,Math.round(minutes));
  saved.focusSessions??={};
  if(m>=1)saved.focusSessions[c.id]=m;
  saved.live.clock=null;
  saved.focus=Object.values(saved.focusSessions).reduce((s,n)=>s+(Number(n)||0),0);
  return m;
}
