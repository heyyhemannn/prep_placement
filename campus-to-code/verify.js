import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { plan, resources, roles, strands } from './plan.js';
import { quizFor, telugu } from './practice.js';

assert.equal(plan.length,90);
assert.equal(plan[0].date,'2026-12-15');
assert.equal(plan.at(-1).date,'2027-03-14');
assert.equal(new Set(plan.map(d=>d.date)).size,90);
assert.deepEqual(plan.filter(d=>d.event==='College MUN').map(d=>d.date),['2026-12-18','2026-12-19']);
assert.equal(plan.find(d=>d.date==='2027-01-02').minutes,0);
assert.equal(plan.filter(d=>d.event==='Annual fest').length,6);
assert.equal(plan.find(d=>d.date==='2027-01-07').event,'IIITH internship');
assert(roles.length>=6);
for (const [track,{items}] of Object.entries(strands)) {
  items.forEach((item,i)=>{
    for (const value of Object.values(item)) assert(value?.length,track+' '+i);
    for (const [label,url] of resources(track,i)) {
      assert(label && new URL(url).protocol==='https:');
    }
  });
  if(telugu[track]) assert.equal(telugu[track].length,items.length);
}
for (const day of plan) {
  assert(day.task && day.englishTask && strands.technical.items[day.tech]);
  for (const round of [0,1,2,3,4,5,6,7,8]) {
    for(const {question,answer,choices,explanation} of quizFor(day,round)) {
      assert(question && explanation && choices.includes(answer));
      assert.equal(new Set(choices).size,4);
    }
  }
}
const manifest = JSON.parse(await readFile(new URL('./manifest.webmanifest',import.meta.url),'utf8'));
for (const icon of manifest.icons) {
  const png = await readFile(new URL(icon.src,import.meta.url));
  assert.equal(png.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
}
console.log('Verified calendar, event dates, lesson content, resource URLs, quiz choices and install icons.');

const {labs, partsFor}=await import('./labs.js');
const {programGuides,runnableProgram}=await import('./coding-guide.js');
for (const lab of labs) {
  const parts=partsFor(lab);
  assert.equal(parts.length,5,lab[0]);
  assert(parts.every(part=>!part.includes('[[')),lab[0]);
}
for (const [track,group] of Object.entries(strands)) {
  group.items.forEach((_,i)=>{
    const links=resources(track,i);
    assert(links.some(([,url])=>url.includes('youtube.com/watch?v=')));
    assert(links.every(([,url])=>!url.includes('results?')));
  });
}
assert.equal(new Set(plan.map(d=>d.tech)).size,strands.technical.items.length);
console.log('All topics have direct videos and all guided labs have two expressions.');

const {capture,combine,applyEntries}=await import('./sync.js');
const original={scores:{quiz:2},completed:{},notes:{day1:'first'}};
const base=capture(original,{},1);
const phone=capture({...original,completed:{today:true},scores:{quiz:3}},base,2);
const laptop=capture({...original,notes:{day1:'second'}},base,3);
const merged=combine(phone,laptop);
assert.deepEqual(merged,combine(laptop,phone));
assert.deepEqual(merged,combine(merged,phone));
const result={scores:{}};
applyEntries(result,merged);
assert.equal(result.xp,30);
assert.equal(result.notes.day1,'second');
assert.equal(result.completed.today,true);
assert.equal(combine(merged,capture({...original,completed:{today:false}},phone,4))['completed/today'].value,false);
console.log('Offline merge, retry, revision and score checks passed.');

const {courses,units,dailyUnits,testQuestions,dailyTest}=await import('./course.js');
const covered=new Set();
for(const session of plan){
  const daily=dailyUnits(plan,session.i);
  assert.equal(daily.length,session.mode==='rest'?0:session.mode==='light'?2:4);
  daily.forEach(u=>covered.add(u.id));
  for(const round of [0,1,2]){
    for(const check of dailyTest(plan,session.i,round)){
      assert.equal(new Set(check.choices).size,3);
      assert(check.choices.includes(check.answer));
    }
  }
}
assert.equal(covered.size,units.length);
for(const group of Object.values(courses)){
  for(const item of testQuestions(group)){
    assert(item.question && item.answer && item.explanation);
    assert.equal(new Set(item.choices).size,3);
  }
}
console.log('Verified daily coverage and assessments for '+covered.size+' study topics.');
const {foundations,learningPath,arithmetic,mlVideos}=await import('./depth.js');
assert.equal(learningPath.length,24);
assert.equal(arithmetic.length,27);
assert.equal(mlVideos.length,learningPath.length);
for(const [video,title] of mlVideos){assert.match(video,/^[\w-]{11}$/);assert.ok(title);}
for(const row of [...learningPath,...arithmetic]){assert.equal(row.length,7);assert.ok(row.every(cell=>cell.trim()));}
for(const [subject,info] of Object.entries(foundations))assert.equal(info[4].split('|').length,courses[subject].length);
assert.equal(labs.length,40);
for(const m of (await readFile('Open study app.html','utf8')).matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
console.log('Verified workshop structure, video IDs, core pitfalls and portable script syntax.');
const {roadStages,tracks,roadLabs}=await import('./roadmap.js');
assert.deepEqual(Object.keys(tracks).map(t=>roadStages.filter(s=>s.track===t).length),[13,3,3]);
assert.equal(new Set(roadStages.map(s=>s.id)).size,19);
for(const s of roadStages){
  assert.equal(s.lessons.length,5);
  assert.equal(s.check.length,5);
  assert.equal(new Set(s.check.slice(1,4)).size,3);
  assert.match(s.source,/^https:\/\//);
  assert.ok(resources('technical',s.video).some(([,url])=>url.includes('youtube.com')));
  for(const fields of s.lessons){
    assert.equal(fields.length,6);
    assert.ok(fields.every(v=>v.trim().length));
  }
}
assert.equal(Object.keys(roadLabs).length,7);
for(const id in roadLabs)assert.ok(roadStages.some(s=>s.id===id));
console.log('Verified 95 lessons, 19 stage checks and seven lab links.');
const bundle=await readFile('study.bundle.js','utf8');
assert.ok(bundle.includes(roadStages.at(-1).title));
assert.ok((await readFile('index.html','utf8')).includes('src="./study.bundle.js"'));
assert.ok((await readFile('sw.js','utf8')).includes("'./study.bundle.js'"));
assert.ok((await readFile('Open study app.html','utf8')).includes(bundle.slice(bundle.indexOf('\n')+1)));
const {quickRules,quickMap}=await import('./depth.js');
assert.equal(quickRules.length,68);
for(const rule of quickRules){
  assert.equal(rule.length,3);
  assert.ok(rule.every(x=>x.trim()&&!/[⌊⌋]/.test(x)));
}
for(const [key,ids] of Object.entries(quickMap)){
  for(const id of ids)assert.ok(quickRules[id]);
  if(courses[key])assert.equal(ids.length,courses[key].length);
}
for(const d of plan)for(const round of [0,1,3]){
  for(const q of quizFor(d,round)){
    assert.ok(q.quickTrack==='bonus'||quickRules[quickMap[q.quickTrack][q.quickIndex]]);
  }
}
console.log('Verified topic mappings and 68 revision methods.');
const {industryList,homeIndustry}=await import('./industry.js');
const clock=Date.now();
const fixture=(title,source='WIRED',hours=1)=>({title,source,timestamp:clock-hours*3600000,url:'https://example.com/'+encodeURIComponent(title),image:'https://example.com/pic'});
const reject=[fixture('Tru-Tone Christmas Lights Review: Vintage Glow, Modern LEDs'),fixture('Apple launches holiday gift guide'),fixture('AI laptop review: The best deal'),fixture('Microsoft introduces a new cloud platform','Microsoft',171),fixture('OpenAI introduces a new AI model','OpenAI',-1),fixture('The 10 best movies this week')];
assert.equal(industryList(reject,clock).length,0);
const accepted=[fixture('Microsoft reports an Azure outage'),fixture('Google rolls out new Gemini agent'),fixture('OpenAI introduces new reasoning model','OpenAI')];
const ranked=industryList([...reject,...accepted,...accepted],clock);
assert.equal(ranked.length,3);
assert.equal(homeIndustry(ranked,clock).length,3);
assert.equal(ranked.filter(x=>x.company).length,2);
assert.equal(homeIndustry(ranked,clock+49*3600000).length,0);
assert.deepEqual(ranked.map(r=>r.title),industryList(accepted.map(x=>({...x,image:null})),clock).map(r=>r.title));
const coachCopy={scores:{}};
applyEntries(coachCopy,capture({checkins:{day:'short'},drills:{abc:{hits:1,due:1}}},{},1));
assert.equal(coachCopy.checkins.day,'short');
assert.equal(coachCopy.drills.abc.hits,1);
console.log('Verified industry news gating and coach sync fields.');
const {sampleRuns}=await import('./traces.js');
const {extraTraps,subjectPractice,englishPractice,libraryEnglish,libraryTraps}=await import('./study-help.js');
assert.equal(sampleRuns.length,labs.length);
assert.equal(programGuides.length,labs.length);
for(const [i,lab] of labs.entries()){
  const info=programGuides[i];
  const lines=partsFor(lab).join('').split('\n');
  assert.equal(lines.length,info.notes.length,lab[0]);
  assert(info.notes.every(s=>s.length>=12),lab[0]);
  assert.equal(sampleRuns[i].title,lab[0]);
  assert(sampleRuns[i].steps.every(([line])=>line>=1&&line<=lines.length));
  assert.notEqual(sampleRuns[i].steps.at(-1)[2],null);
  assert(runnableProgram(i).includes('assert solve('));
}
for(const [key,group] of Object.entries(courses)){
  assert.equal((subjectPractice[key]||extraTraps[key]).length,group.length);
}
for(const [key,group] of Object.entries(strands)){
  assert.equal(libraryTraps[key].length,group.items.length);
}
assert.equal(englishPractice.length,10);
assert.equal(libraryEnglish.length,10);
console.log('Verified line guides, trace positions, study suggestions and difficulty coverage.');
const {languageLabs}=await import('./language-labs.js');
for (const key of ['Python','C','Java']){
  assert.equal(languageLabs[key].length,courses[key].length);
  assert(languageLabs[key].every(row=>row.why&&row.output&&row.body));
}
console.log('Verified all 30 language practice entries.');

const {careerRoutes,missionsById,freeCredentials,questScore,questXP,questNext,markQuest,resumeText,proofURL}=await import('./career-quests.js');
const game={questWins:{},questReviews:{},buildTasks:{},credentials:{},careerPrefs:{role:'fde'}};
const questKeys=Object.keys(missionsById);
assert.equal(questKeys.length,12);
for(const [,order] of Object.values(careerRoutes))assert.deepEqual(order.split(' ').sort(),[...questKeys].sort());
for(const [id,mission] of Object.entries(missionsById)){
 assert.equal(mission.checks.length,3);assert.equal(mission.steps.length,3);
 for(const ref of mission.study){
  const [kind,index,stage]=ref.split('/');
  if(kind==='#paths')assert(roadStages.some(s=>s.id===stage&&s.track===index));
  else if(kind==='#math')assert(arithmetic[index]);
  else if(kind==='#coding')assert(labs[index]);
  else assert(units.some(u=>u.id===ref));
 }
 for(const [i,[question,options,index,explanation]] of mission.checks.entries()){
  assert(question&&explanation.length>80&&options.split('|').length===3&&options.split('|')[index]);
  const n=questXP(game);
  assert.equal(markQuest(game,id,i,(index+1)%3,100).xp,0);
  assert.equal(questNext(game,questKeys,100).key,id+'-'+i);
  assert.equal(markQuest(game,id,i,index,100).xp,10);
  assert.equal(markQuest(game,id,i,index,100).xp,0);
  assert.equal(questXP(game),n+10);
 }
 assert.equal(questScore(game,id),3);
}
assert.equal(questNext(game,questKeys,101).due,36);
assert.equal(questNext(game,questKeys,100).due,0);
markQuest(game,'py',0,1,101);assert.equal(game.questReviews['py-0'].due,104);
markQuest(game,'py',0,1,104);assert.equal(game.questReviews['py-0'].due,111);
assert.equal(questXP(game),360);
assert.equal(new Set(freeCredentials.map(c=>c.id)).size,12);
for(const c of freeCredentials)assert(missionsById[c.mission]&&proofURL(c.start)&&proofURL(c.terms)&&c.criteria&&c.fit);
for(const url of ['http://example.org','javascript:alert(1)','https://a:b@example.org','data:text/html,<h1>'])assert.equal(proofURL(url),'');
game.credentials.python={started:true,url:'https://example.org'};
game.credentials.ai={earned:true,url:'javascript:alert(1)'};
assert.equal(resumeText(game.credentials),'');
game.credentials.python.earned=true;
assert.match(resumeText(game.credentials),/Programming with Python/);
game.buildTasks['py-1']=true;
const other={scores:{}};
applyEntries(other,combine({},capture(game,{},123)));
for(const k in game)assert.deepEqual(other[k],game[k]);
console.log('Verified 36 career checks, role maps, recall timing, XP, sync, credential routes and résumé export.');
const {buildBrief}=await import('./career-quests.js');
for(const id of questKeys){
 const md=buildBrief(id,{...game,studyNotes:{['build-'+id]:'sample notes'}});
 assert(md.includes(missionsById[id].ask)&&md.includes('sample notes'));
 assert.equal(md.includes('- [x]'),id==='py');
}

const {skillLessons,skillQuestions,skillDaily,skillXP,skillCheck,skillUnlocked}=await import('./skill-path.js');
let skillCount=0;
for(const id of Object.keys(skillLessons))for(let seed=0;seed<40;seed++)for(const level of [1,2,3]){
  const set=skillQuestions(id,'2027-01-'+seed,level);
  assert(set.length>=4&&set.length<=8,id);
  for(const q of set){
    skillCount++;
    assert(!/NaN|undefined|Infinity/.test(JSON.stringify(q)),id+' '+q.prompt);
    assert(q.prompt&&q.steps.length&&q.tip&&q.example&&q.rule,id);
    if(q.kind==='choice'){assert.equal(new Set(q.choices).size,4,id+' '+q.prompt);assert(skillCheck(q,q.answer));}
    else{assert(skillCheck(q,q.answerTiles));assert(q.answerTiles.every(w=>q.tiles.includes(w)));}
  }
}
assert.notDeepEqual(skillQuestions('q-percent','2027-01-01',1).map(q=>q.prompt),skillQuestions('q-percent','2027-01-02',1).map(q=>q.prompt));
assert.deepEqual(skillQuestions('q-percent','2027-01-01',1),skillQuestions('q-percent','2027-01-01',1));
assert.equal(skillDaily('2027-01-01',{}).length,10);
assert.equal(skillUnlocked({},'quant').size,1);
assert.equal(skillUnlocked({'q-percent':{level:1}},'quant').size,2);
assert.equal(skillXP({'q-percent':{level:3},'q-change':{level:9},'daily-2027-01-01':{done:true}}),70);
console.log('Verified '+skillCount+' skill-path questions, daily seeds, unlocks and capped XP.');

const {actAdd,actRemove,actDays,actStreaks,actIndia,clockFinish,clockShown,clockLeft}=await import('./activity.js');
const web={activity:{},completed:{'2027-01-01':true},history:{[Date.parse('2027-01-01T06:00:00Z')]:{correct:4,total:5,mode:'daily'}},focusSessions:{}};
const handset=structuredClone(web);
actAdd(web,'card','quant-1','Percentages',{ok:true});
actAdd(handset,'skill','q-ratio','Ratio · 88% first try');
actAdd(handset,'card','quant-1','Percentages',{ok:true});
const baseAct=capture({activity:{}},{},1);
const both=combine(capture(web,baseAct,5),capture(handset,baseAct,6));
const mergedAct={scores:{}};applyEntries(mergedAct,both);
assert.equal(Object.values(mergedAct.activity).filter(Boolean).length,2,'same card on two devices counts once');
actRemove(web,'card','quant-1');
assert.equal(Object.values(web.activity).filter(Boolean).length,0);
const todayIso=actIndia(Date.now());
const daysAct=actDays(mergedAct.completed?mergedAct:{...mergedAct,completed:web.completed,history:web.history});
assert.equal(daysAct['2027-01-01'].items.length,2);
assert.equal(actStreaks(daysAct,todayIso).current,1);
const clockSaved={live:{clock:{id:1000,mode:'down',minutes:25,startedAt:Date.now()-26*60000,elapsed:0}},focusSessions:{}};
assert.equal(clockLeft(clockSaved.live.clock),0);
assert.equal(clockShown({mode:'up',elapsed:3723000,startedAt:null}),'01:02:03');
const second=structuredClone(clockSaved);
clockFinish(clockSaved,25);clockFinish(second,25);
assert.deepEqual(clockSaved.focusSessions,second.focusSessions);
assert.equal(clockSaved.live.clock,null);
assert.equal(clockSaved.focus,25);
console.log('Verified activity merge across devices, same-day undo, streaks and the shared study timer.');
