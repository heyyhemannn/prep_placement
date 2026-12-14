import {careerRoutes,missionsById,freeCredentials,questScore,questXP,questNext,markQuest,resumeText,proofURL,buildBrief} from './career-quests.js';
import {languageLabs} from './language-labs.js';
import {sampleRuns} from './traces.js';
import {programGuides,runnableProgram} from './coding-guide.js';
import {extraTraps,subjectPractice,englishPractice,libraryEnglish,libraryTraps} from './study-help.js';
import {industryList,homeIndustry,watchedCompanies} from './industry.js';
import {roadStages,tracks,roadLabs,mlOps} from './roadmap.js';
import {quickRules,quickMap,foundations,arithmetic,learningPath,mlVideos} from './depth.js';
import {courses,units,dailyUnits,testQuestions,dailyTest} from './course.js';
import {setupSync} from './sync.js';
import {skillCourses,skillLessons,skillOrder,skillQuestions,skillUnlocked,skillDaily,skillXP,skillCheck,skillMaxLevel} from './skill-path.js';
import {actIndia,actAdd,actRemove,actDays,actStreaks,actSummary,actHeatmap,actDateLabel,clockElapsed,clockLeft,clockShown,clockFinish} from './activity.js';
import {tutorAsk,tutorReady,tutorSystem,setupTutor} from './ai-tutor.js';
import { labs, partsFor } from './labs.js';
import { plan, phases, strands, resources, roles } from './plan.js';
import { quizFor, telugu } from './practice.js';

const main = document.querySelector('main');
const defaults = () => ({ activity:{},skills:{},live:{},questWins:{},questReviews:{},buildTasks:{},credentials:{},careerPrefs:{},drills:{},checkins:{},studyNotes:{}, bookmarks:{}, completed:{}, tasks:{}, goals:{}, passed:{}, drafts:{}, studied:{}, history:{}, briefs:{}, focus:0, review:{}, notes:{}, scores:{}, xp:0, log:[] });
const stateKey = 'campus-to-code-v1';
function readProgress() {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(stateKey) || '{}') }; }
  catch { return defaults(); }
}
const saved = readProgress();
if(saved.timer&&!saved.live.clock){saved.live.clock={id:saved.timer.end-saved.timer.minutes*60000,mode:'down',minutes:saved.timer.minutes,startedAt:saved.timer.end-saved.timer.minutes*60000,elapsed:0,by:'computer',at:Date.now()};}
delete saved.timer;
let storageIssue = false;
const formatter = new Intl.DateTimeFormat('en-IN', { dateStyle:'full', timeZone:'Asia/Kolkata' });
const indiaDate = new Intl.DateTimeFormat('en-CA', { year:'numeric',month:'2-digit',day:'2-digit', timeZone:'Asia/Kolkata' });
function todayIndex() {
  const parts = Object.fromEntries(indiaDate.formatToParts().map(({ type, value }) => [type, value]));
  const today = Date.UTC(Number(parts.year), Number(parts.month)-1, Number(parts.day));
  return Math.min(plan.length-1, Math.max(0, Math.round((today - Date.UTC(2026,11,15)) / 86400000)));
}
const stamp = () => Math.floor(Date.now()/86400000 + 5.5/24);
let day = todayIndex();
let topicKey = 'quant';
let topicIndex = plan[day].q;
let phase = plan[day].phase;
let tab = '';
let flashIndex = 0;
let flashOpen = false;
let quiz;
let quizMode = 'daily';
let quizRound = 0;
let qIndex = 0;
let answer = '';
let quizResults = [];
let deadline = 0;
let clockId;
let installPrompt;

let recordChange;
let syncLabel='Device only';
function paintSync(label){
  syncLabel=label;
  for(const el of document.querySelectorAll('[data-sync-label]'))el.textContent=storageIssue?'Device storage full':syncLabel;
  const account=document.querySelector('#account-label');
  if(account){account.textContent=label==='Device only'?'Sign in':label.split(' ·')[0];account.parentElement.title=label;}
}
function syncButton(){
  return '<button class="sync-state" data-act="open-cloud" data-sync-label>'+escapeHTML(storageIssue?'Device storage full':syncLabel)+'</button>';
}
function saveProgress() {
  recordChange?.();
  try { localStorage.setItem(stateKey, JSON.stringify(saved));storageIssue=false; }
  catch { storageIssue = true; }
  updateRail();paintSync(syncLabel);paintHeatmap();
  const issue = document.querySelector('#storage-issue');
  if (issue) issue.hidden = !storageIssue;
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const dateLabel = date => formatter.format(new Date(date + 'T12:00:00Z'));
const badge = track => ({ quant:'Quant', logic:'Reasoning', technical:'Technical', english:'English' })[track]||track;
const totalStudy = plan.filter(d => d.mode !== 'rest').length;

function updateRail() {
  const completed = plan.filter(d => saved.completed[d.date] && d.mode !== 'rest').length;
  document.querySelector('#rail-count').textContent = completed + ' / ' + totalStudy + ' study days';
  const progress = document.querySelector('#rail-bar');
  progress.max = totalStudy;
  progress.value = completed;
}
function streak() {
  const eligible = plan.slice(0,todayIndex()+1).filter(d => d.mode !== 'rest').reverse();
  if (eligible[0] && !saved.completed[eligible[0].date]) eligible.shift();
  let count = 0;
  for (const date of eligible) {
    if (!saved.completed[date.date]) break;
    count++;
  }
  return count;
}
function getDeck() {
  const d = plan[day];
  const cards = [['quant',d.q],['logic',d.l],['english',d.e],['technical',d.tech]];
  const extras=dailyUnits(plan,day).map(u=>[u.subject,courses[u.subject].indexOf(u)]);
  if (d.mode === 'light') return extras;
  if (d.mode === 'rest') return cards.filter(([track, i]) => saved.review[track+'-'+i]?.due <= stamp());
  return [...cards,...extras];
}
function dueDeck() {
  return Object.entries(saved.review).filter(([, record]) => record.due <= stamp()).map(([id]) => {
    const [track, index] = id.split('-');
    return [track, Number(index)];
  }).filter(([track, index]) => strands[track]?.items[index] || courses[track]?.[index]);
}
let reviewOnly = false;

function screenTitle(kicker, title, intro) {
  return '<header class="page-head"><p class="eyebrow">'+kicker+'</p><h1>'+title+'</h1><p>'+intro+'</p></header>';
}
function quickId(item){
  if(item.unitId){
    const [key,i]=item.unitId.split('-');
    return key==='Aptitude'&&i==='8'&&item.question.startsWith('Choose two')?30:quickMap[key]?.[i];
  }
  return item.quickTrack==='bonus'?62:quickMap[item.quickTrack]?.[item.quickIndex];
}
function quickLabel(id){
  return quickRules[id]?'<p class="quick-label">'+(id>=48&&id<=60||id===63?'Reasoning':'Quant')+' · '+escapeHTML(quickRules[id][0])+'</p>':'';
}
function shortcut(id,showLabel=true){
  if(!quickRules[id])return '';
  const [,formula,tip]=quickRules[id];
  return '<div class="quick-box">'+(showLabel?quickLabel(id):'')+'<strong>'+(id>=48&&id<=60||id===63?'Rule':'Formula')+'</strong><p>'+escapeHTML(formula)+'</p><strong>Shortcut</strong><p>'+escapeHTML(tip)+'</p></div>';
}
function quickSheet(){
  return '<details class="panel quick-sheet"><summary>Quick revision · '+quickRules.length+' formulas and shortcuts</summary><label>Find a method<input type="search" id="quick-find" placeholder="Try profit, multiples or seating"></label><p role="status" id="quick-count"></p>'+
    quickRules.map(([title],i)=>'<details class="quick-row"><summary>'+escapeHTML(title)+'</summary>'+shortcut(i,false)+(i<27?'<a href="#math/'+i+'">Open worked lesson →</a>':'')+'</details>').join('')+'</details>';
}

function cardFor(track,index){
  const unit=courses[track]?.[index];
  if(unit)return {title:unit.title,front:[unit.context,unit.prompt].filter(Boolean).join(' '),back:unit.answer+'. '+unit.method};
  const item=strands[track].items[index];
  return {title:item.title,front:item.front,back:item.back};
}
function flashcards() {
  const deck = reviewOnly ? dueDeck() : getDeck();
  if (!deck.length) return '<section class="panel flash"><h2>Flashcards</h2><p>No cards are due. Open the library to read any topic.</p><a class="text-link" href="#library">Browse lessons →</a></section>';
  flashIndex %= deck.length;
  const [track, index] = deck[flashIndex];
  const card=cardFor(track,index),id=track+'-'+index,level=saved.review[id]?.level;
  const left=Math.min(3,deck.length-flashIndex);
  return '<section class="panel flash" aria-label="Flashcards"><div class="row"><h2>'+(reviewOnly ? 'Due for review' : 'Flashcards')+'</h2><span class="tag">'+(flashIndex+1)+' / '+deck.length+'</span></div>'+
    '<div class="card-deck" data-left="'+left+'"><div class="card3d'+(flashOpen?' flipped':'')+'" id="flash-card" data-card="'+id+'" tabindex="0" role="button" aria-pressed="'+flashOpen+'" aria-describedby="flash-help" aria-label="'+escapeHTML(card.title)+' flashcard, '+(flashOpen?'answer side':'question side')+'">'+
      '<div class="card-face card-front"'+(flashOpen?' aria-hidden="true"':'')+'><p class="eyebrow">'+badge(track)+' · '+escapeHTML(card.title)+'</p>'+quickLabel(quickMap[track]?.[index])+'<p class="question">'+escapeHTML(card.front)+'</p><span class="card-hint">'+icon('layers')+' Tap to flip</span></div>'+
      '<div class="card-face card-back"'+(flashOpen?'':' aria-hidden="true"')+'><p class="eyebrow">Answer'+(level!=null?' · review level '+(level+1)+' of 5':'')+'</p><p class="answer">'+escapeHTML(card.back)+'</p>'+shortcut(quickMap[track]?.[index],false)+'</div>'+
    '</div></div>'+
    '<div class="rate-row"><button data-act="rate" data-card="'+id+'" data-know="no" '+(flashOpen?'':'disabled')+'>← Again tomorrow</button><button data-act="flip" class="'+(flashOpen?'':'primary')+'">'+(flashOpen?'Show question':'Reveal answer')+'</button><button class="primary" data-act="rate" data-card="'+id+'" data-know="yes" '+(flashOpen?'':'disabled')+'>Got it →</button></div>'+
    '<p class="muted card-help" id="flash-help">Say the answer first, then flip. Swipe or press → if you knew it, ← to see it again tomorrow. Space flips.</p>'+
    '<div class="actions"><button data-act="next-card">Skip card</button>'+(reviewOnly || dueDeck().length ? '<button data-act="toggle-review">'+(reviewOnly ? 'Daily deck' : 'Review due ('+dueDeck().length+')')+'</button>' : '')+'</div></section>';
}
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function flipCard(){
  const card=document.querySelector('#flash-card');
  if(!card)return;
  flashOpen=!flashOpen;
  card.classList.toggle('flipped',flashOpen);
  card.setAttribute('aria-pressed',String(flashOpen));
  card.setAttribute('aria-label',card.getAttribute('aria-label').replace(/(question|answer) side$/,flashOpen?'answer side':'question side'));
  card.querySelector('.card-front').toggleAttribute('aria-hidden',flashOpen);
  card.querySelector('.card-back').toggleAttribute('aria-hidden',!flashOpen);
  const panel=card.closest('.flash');
  panel.querySelectorAll('[data-act="rate"]').forEach(b=>{b.disabled=!flashOpen;});
  const flip=panel.querySelector('[data-act="flip"]');
  flip.textContent=flashOpen?'Show question':'Reveal answer';
  flip.classList.toggle('primary',!flashOpen);
}
function rateCard(id,known){
  const card=document.querySelector('#flash-card');
  const finish=()=>{
    const levels=[1,3,7,14,30];
    const current=saved.review[id];
    const level=known && current ? Math.min(current.level+1,levels.length-1) : 0;
    saved.review[id]={level,due:stamp()+levels[level]};
    const [track,index]=id.split('-');
    actAdd(saved,'card',id,cardFor(track,Number(index)).title,{ok:known});
    saveProgress();
    if (!reviewOnly) flashIndex++;
    flashOpen=false;
    render();
    const next=document.querySelector('#flash-card');
    if(next&&motionOK())next.classList.add('deal');
    next?.focus({preventScroll:true});
  };
  if(card&&motionOK()){card.style.transform='';card.classList.add(known?'out-right':'out-left');setTimeout(finish,300);}
  else finish();
}
function topicButton(track, index) {
  if(courses[track])return unitButton(courses[track][index]);
  return '<button class="topic" data-act="lesson" data-track="'+track+'" data-index="'+index+'"><span>'+escapeHTML(strands[track].items[index].title)+'</span><span aria-hidden="true">↗</span></button>';
}
function linkedLab(i) {
  const options=orderedLabs.filter(n=>programGuides[n].skill===i);
  const lab=options.find(n=>!saved.passed[n])??options[0]??({0:17,2:13,5:28})[i];
  if(lab===undefined)return '';
  return '<button data-act="open-lab" data-index="'+lab+'">Guided lab · '+labs[lab][0]+' →</button>';
}
function sessionPace(day) {
  if (day.mode==='light') return '4 min aptitude · 3 min flashcards · 3 min English.';
  if (day.minutes===30) return '12 min Python or CS · 10 min aptitude · 5 min English · 3 min flashcards.';
  if (day.minutes===75) return 'Follow the rehearsal checkpoint for this day.';
  return '30 min technical · 20 min aptitude · 10 min English · 5 min flashcards.';
}
function icon(name) {
  return '<svg aria-hidden="true" class="glyph"><use href="#i-'+name+'"/></svg>';
}
function rankStats() {
  const finished=plan.filter(d=>d.mode!=='rest' && saved.completed[d.date]).length;
  const labsDone=labs.filter((_,i)=>saved.passed[i]).length;
  const points=saved.xp+finished*40+labsDone*25+questXP(saved)+skillXP(saved.skills);
  return {finished,labsDone,points,level:1+Math.floor(points/200)};
}
function playerBar(){
  const {points,level}=rankStats();
  return '<div class="player-bar"><a href="#dashboard" class="rank">'+icon('shield')+' Level '+level+'<progress max="200" value="'+points%200+'" aria-label="XP towards next level"></progress></a><div class="stats"><a href="#dashboard">'+icon('flame')+streak()+' day streak</a><a href="#dashboard">'+icon('zap')+points+' XP</a><a class="avatar" aria-label="My progress" href="#dashboard">HN</a></div></div>';
}
function awards(){
  const {finished,labsDone,level,points}=rankStats();
  const medals=[
    ['flag','First summit',finished,1,'session'],
    ['flame','On a roll',streak(),7,'day streak'],
    ['code-xml','Code explorer',labsDone,3,'labs'],
    ['trophy','Quiz champion',saved.xp,100,'practice XP']
  ];
  return '<section class="panel"><div class="row"><h2>Achievement shelf</h2><span class="tag">Level '+level+'</span></div><p>'+points+' XP collected · '+(200-points%200)+' XP to level '+(level+1)+'</p><div class="medals">'+medals.map(([symbol,title,n,goal,unit])=>'<div class="'+(n>=goal?'won':'')+'">'+icon(symbol)+'<strong>'+title+'</strong><small>'+Math.min(n,goal)+' / '+goal+' '+unit+'</small></div>').join('')+'</div><p class="muted">Earn 40 XP per study day, 25 per guided lab and 10 for each new correct answer in your best quiz scores. Each new career check solved adds 10 XP. Each new skill-path level and each finished daily challenge adds 10 XP; replays add none.</p></section>';
}
function weekPath(d){
  const first=d.i-d.i%7;
  const days=plan.slice(first,first+7);
  return '<div class="week-path">'+days.map(item=>{
    const date=new Date(item.date+'T12:00:00Z');
    const label=date.toLocaleDateString('en-IN',{weekday:'short'});
    const complete=saved.completed[item.date];
    return '<button data-act="open-day" data-index="'+item.i+'" aria-label="'+dateLabel(item.date)+(complete?' complete':'')+'" aria-pressed="'+(d.i===item.i)+'" class="'+(complete?'finished':'')+'">'+label+'<b>'+(complete?icon('check'):item.mode==='rest'?icon('moon'):date.getUTCDate())+'</b></button>';
  }).join('')+'</div>';
}
function openLesson(track,index) {
  return '<button class="topic" data-act="lesson" data-track="'+track+'" data-index="'+index+'">Open lesson '+icon('arrow-right')+'</button>';
}
function missions(d) {
  const items=[
    ['Technical','code-xml','Technical',strands.technical.items[d.tech].title,openLesson('technical',d.tech)+'<p>'+escapeHTML(d.task)+'</p>'+linkedLab(d.tech)],
    ['Aptitude','brain','Aptitude',strands.quant.items[d.q].title+' & reasoning',topicButton('quant',d.q)+topicButton('logic',d.l)+'<button class="primary" data-act="start-practice">Play aptitude quest</button>'],
    ['English','book-open','English',strands.english.items[d.e].title,openLesson('english',d.e)+'<p>'+escapeHTML(d.englishTask)+'</p><label for="english-note">Your answer</label><textarea id="english-note" rows="3">'+escapeHTML(saved.notes[d.date]||'')+'</textarea>'],
    ['Cards','layers','Recall','Daily flashcards','<button data-act="show-cards">Review cards →</button>']
  ];
  if(d.mode==='light')items.shift();
  if(d.checkpoint)items.push(['Checkpoint','flag','Milestone','Weekly checkpoint','<p>'+escapeHTML(d.checkpoint)+'</p>']);
  const checked=key=>Boolean(saved.tasks[d.date+'-'+key]);
  const count=items.filter(([key])=>checked(key)).length;
  const done=Boolean(saved.completed[d.date]);
  return '<section class="panel missions"><div class="row"><h2>Daily quests</h2><span class="tag" id="quest-count">'+count+' / '+items.length+' done</span></div>'+
    items.map(([key,symbol,label,title,body],i)=>'<div class="mission"><details '+(!i?'open':'')+'><summary><span class="tile">'+icon(symbol)+'</span><span><small>'+label+'</small>'+escapeHTML(title)+'</span>'+icon('chevron-down')+'</summary><div class="mission-body">'+body+'</div></details><input type="checkbox" aria-label="Complete '+label+'" data-task="'+key+'" '+(checked(key)?'checked':'')+'></div>').join('')+
    '<button class="primary finish" data-act="complete" aria-pressed="'+done+'">'+(done?'✓ Session complete · Undo':'Finish session · +40 XP')+'</button></section>';
}
const subjectTitles={CN:'Computer networks',DBMS:'Database systems',OS:'Operating systems',OOPS:'Object-oriented programming'};
let currentUnit=dailyUnits(plan,day)[0]||units[0];
const unitButton=u=>'<button class="topic" data-act="unit" data-unit="'+u.id+'"><span>'+(saved.studied[u.id]?'✓ ':'')+escapeHTML(u.title)+'</span><span>'+u.subject+' ↗</span></button>';
function dailyWorkshop(d){
  if(d.minutes<30)return '';
  const n=plan.slice(0,d.i).filter(x=>x.minutes>=30).length;
  const cycle=n%51;
  const ai=cycle>=4 && cycle%2===0;
  const index=ai?(cycle-4)/2:cycle<4?cycle:Math.floor(cycle/2)+2;
  const title=(ai?learningPath:arithmetic)[index][0];
  return '<h3>'+(n>=51?'Review from memory':'Optional deep dive')+' · '+(ai?'AI & ML':'Quant')+'</h3><a class="text-link" href="#'+(ai?'ai':'math')+'/'+index+'">'+(saved.studied[(ai?'ml':'quantPath')+index]?'✓ ':'')+escapeHTML(title)+' →</a>';
}
function dailyLessonPanel(d){
  const picks=dailyUnits(plan,d.i);
  if(!picks.length)return '';
  const key='mock-recap'+d.i;
  const studied=picks.filter(u=>saved.studied[u.id]).length;
  return '<section class="panel daily-lessons"><div class="row"><h2>Daily explanations</h2><span class="tag">'+studied+' / '+picks.length+' studied</span></div>'+
    '<p class="muted">Use these short lessons within your study blocks. Explain each example from memory, then take the quiz.</p>'+
    picks.map(unitButton).join('')+dailyWorkshop(d)+(d.minutes>=30?roadDaily():'')+'<div class="actions"><button class="primary" data-act="unit-test" data-test="recap'+d.i+'">Daily assessment · '+picks.length+' questions</button>'+
    (Object.hasOwn(saved.scores,key)?'<span>Best '+saved.scores[key]+' / '+picks.length+'</span>':'')+'</div></section>';
}
function subjectGuide(subject,index){
  if(!foundations[subject])return subject==='Aptitude'?'<p><a href="#math">Start with 27 quantitative lessons →</a></p>':'';
  const [history,method,code,trace]=foundations[subject];
  return '<details class="foundation" '+(index===0?'open':'')+'><summary>'+subject+' · Origins and first experiment</summary><p>'+escapeHTML(history)+'</p><p>'+escapeHTML(method)+'</p><pre>'+escapeHTML(code)+'</pre><details><summary>Predict the output, then compare</summary><p>'+escapeHTML(trace)+'</p></details></details>';
}
function languageExperiment(key,i){
  const lab=languageLabs[key]?.[i];
  if(!lab)return '';
  return '<details class="language-lab"><summary>Predict the output · '+key+'</summary><p>Follow the comments and write your prediction in My notes. Then compare it with the result.</p><pre>'+escapeHTML(lab.body)+'</pre><details><summary>See the result and why</summary><pre>'+escapeHTML(lab.output)+'</pre><p>'+escapeHTML(lab.why)+'</p></details><button data-act="language-download" data-key="'+key+'" data-index="'+i+'">Download source ↓</button></details>';
}
function saveExampleFile(filename,source){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([source],{type:'text/plain;charset=utf-8'}));
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function renderCourse(){
  const u=currentUnit;
  const group=courses[u.subject];
  const index=group.indexOf(u);
  const due=units.filter(item=>saved.review[item.id]?.due<=stamp());
  const examples=group.map(unitButton).join('');
  const tools='<button data-act="read-unit">▶ Listen</button><button data-act="stop-unit">Stop</button>';
  return screenTitle('Placement subjects','Study room','Choose a subject, study its examples and test your recall.')+
    '<div class="filters">'+Object.keys(courses).map(key=>'<button data-act="subject" data-key="'+key+'" aria-pressed="'+(key===u.subject)+'">'+key+'</button>').join('')+'</div>'+
    (due.length?'<details class="panel"><summary>Review due · '+due.length+' cards</summary>'+due.map(unitButton).join('')+'</details>':'')+
    '<div class="columns library"><aside class="panel topic-list"><label for="unit-search">Search all 106 topics</label><input id="unit-search" type="search" placeholder="Try paging or pointers"><div id="unit-list">'+examples+'</div></aside>'+
    '<article class="panel lesson"><p class="eyebrow">'+(subjectTitles[u.subject]||u.subject)+' · '+(index+1)+' / '+group.length+'</p><h2>'+escapeHTML(u.title)+'</h2>'+
    subjectGuide(u.subject,index)+shortcut(quickMap[u.subject]?.[index],false)+'<h3>How it works</h3><ol>'+u.method.split(/(?<=\.) (?=[A-Z])/).map(line=>'<li>'+escapeHTML(line)+'</li>').join('')+'</ol>'+
    '<h3>Worked example</h3><p class="example">'+escapeHTML(u.worked)+'</p><div class="actions">'+tools+'</div><p id="unit-speech" role="status" class="muted">Uses your device’s English voice.</p>'+
    '<section class="panel flash"><p class="eyebrow">Recall without looking</p><strong>'+escapeHTML(u.prompt)+'</strong><details><summary>Reveal answer</summary><p>'+escapeHTML(u.answer)+'</p><div class="actions"><button data-act="unit-rate" data-good="0">Again tomorrow</button><button data-act="unit-rate" data-good="1">Got it</button></div></details>'+
    '<small id="unit-feedback">'+(saved.review[u.id]?'Review scheduled in '+Math.max(0,saved.review[u.id].due-stamp())+' days':'')+'</small></section>'+
    '<div class="actions"><button data-act="unit-done" aria-pressed="'+Boolean(saved.studied[u.id])+'">'+(saved.studied[u.id]?'✓ Studied':'Mark studied')+'</button>'+
    (index+1<group.length?'<button data-act="unit" data-unit="'+group[index+1].id+'">Next lesson →</button>':'')+'</div>'+
    languageExperiment(u.subject,index)+unitAdvice(u,index)+notebook(u.id)+'<h3>Watch a related explanation</h3><p><a class="text-link" href="https://www.youtube.com/watch?v='+u.video[0]+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(u.video[1])+' ↗</a></p>'+
    '<h3>Subject assessment</h3><p>'+group.length+' questions · '+group.length+' minutes · Best '+(saved.scores['mock-course'+u.subject]||0)+' / '+group.length+'</p>'+
    '<button class="primary" data-act="unit-test" data-test="course'+u.subject+'">Start '+u.subject+' test</button></article></div>';
}
function subjectProgress(){
  return '<section class="panel"><h2>Subject progress</h2><p>Lessons studied and best timed assessment scores</p><div class="subject-grid">'+
    Object.entries(courses).map(([key,group])=>'<button data-act="subject" data-key="'+key+'">'+
      meter(key,group.filter(u=>saved.studied[u.id]).length,group.length)+'<small>Test · '+(saved.scores['mock-course'+key]??'—')+' / '+group.length+'</small></button>').join('')+'</div></section>';
}

function drillId(question){
  const text=[question.unitId,question.context,question.question].join(' ');
  let code=0;
  for(const c of text)code=(31*code+c.charCodeAt(0))|0;
  return 'exercise-'+(code>>>0).toString(36);
}
function recordDrill(item,correct){
  const id=drillId(item),old=saved.drills[id];
  if(correct&&!old)return;
  const hits=correct?Math.min(2,(old?.hits||0)+Number(old?.lastWin!==stamp())):0;
  const title=units.find(u=>u.id===item.unitId)?.title||quickRules[quickId(item)]?.[0]||'Technical fundamentals';
  saved.drills[id]={item,title,hits,misses:(old?.misses||0)+Number(!correct),
    due:stamp()+Number(correct),lastWin:correct?stamp():null,at:Date.now()};
}
function coachState(){
  const rows=Object.entries(saved.drills).filter(([,v])=>v?.item?.choices?.length);
  const due=rows.filter(([,v])=>v.hits<2&&v.due<=stamp()).sort((a,b)=>b[1].misses-a[1].misses||a[1].at-b[1].at);
  const wins=rows.filter(([,v])=>v.hits===2);
  const last=Object.entries(saved.history).sort(([a],[b])=>Number(b)-Number(a))[0]?.[1];
  return {due,wins,last,waiting:rows.length-wins.length-due.length};
}
function coachPanel(d){
  if(d.i!==todayIndex())return '';
  if(d.mode==='rest')return '<section class="panel coach"><strong>Hemanth, take today off.</strong> Your next session will keep your review queue.</section>';
  const {due,wins,last,waiting}=coachState();
  const check=saved.checkins[d.date];
  const previous=Object.keys(saved.checkins).filter(date=>date<d.date).sort().at(-1);
  const prior=previous?saved.checkins[previous]:null;
  const brief=d.mode==='light'||check==='short';
  const goal=brief?'Take five minutes for one question. Explain your first step aloud.':sessionPace(d);
  const review=dueDeck().length;
  const stage=roadStages.find(s=>!roadComplete(s));
  const lastMiss=saved.log[0];
  const legacyTitle=quickRules[lastMiss?.quick]?.[0]||units.find(u=>u.id===lastMiss?.unitId)?.title;
  let advice='',next='';
  if(due.length){
    const [id,record]=due[0];
    advice=(record.hits?'You got this right once. Can you still explain it today? ':'Let’s revisit '+record.title+'. ')+(record.misses>1?'You missed it '+record.misses+' times. Slow down and name the rule before choosing.':'Try it without the answer first.');
    next='<button data-act="coach-review" data-key="'+escapeHTML(id)+'">Retry one question →</button>';
  }else if(check==='stuck'||!check&&prior==='stuck'){
    advice='Which step feels unclear? Write down what you know and what you need to find. Then compare your setup with the worked example.';
    next='<a href="#math/'+([4,1,6,7,5,10,11,8,3,20,9,22,17,18,19,24,23][d.q]??0)+'">Walk through today’s quant method →</a>';
  }else if(review){
    advice='You have '+review+' cards due. Try '+Math.min(review,brief?1:3)+' before moving on. Say each answer before flipping.';
    next='<button data-act="coach-cards">Review due cards →</button>';
  }else if(saved.completed[d.date]){
    advice='You finished today’s session. Before you stop, explain one decision you made as if I were your interviewer.';
    next='<a href="#news">Try a question from the briefing →</a>';
  }else if(!Object.keys(saved.drills).length&&lastMiss&&legacyTitle){
    advice='Your recent mistakes include '+legacyTitle+'. Rework one before the next round.';
    next='<a href="#practice">Review mistakes →</a>';
  }else if(check==='ready'&&stage&&!brief){
    advice='Your next engineering stage is '+stage.title+'. Build the smallest working example and explain one way it could fail.';
    next='<a href="#paths/'+stage.track+'/'+stage.id+'">Continue the stage →</a>';
  }else{
    advice=(prior==='short'&&!check?'Last time you had a short window. Let’s ease back in. ':'')+'Start with '+strands.quant.items[d.q].title+'. '+quickRules[quickMap.quant[d.q]][2];
    next='<button data-act="start-practice">Start the daily drill →</button>';
  }
  const summary=last?'Last round '+last.correct+'/'+last.total+' · ':'';
  return '<section class="panel coach" id="coach"><div class="row"><p class="eyebrow">Hemanth’s placement coach</p><small>'+summary+due.length+' retries due · '+wins.length+' mastered</small>'+syncButton()+'</div>'+
    '<div class="actions">'+[['short','5 min today'],['stuck','I’m stuck'],['ready','Ready to build']].map(([key,label])=>'<button data-act="coach-mode" aria-pressed="'+(check===key)+'" data-key="'+key+'">'+label+'</button>').join('')+'</div>'+
    '<p>'+escapeHTML(advice)+'</p><small>'+escapeHTML(goal)+(waiting?' · '+waiting+' follow-up'+(waiting===1?'':'s')+' tomorrow':'')+'</small>'+
    '<div class="actions">'+next+'<a href="#dashboard">Progress →</a></div><div id="coach-follow" aria-live="polite"></div></section>';
}
function coachRefresh(message=''){
  const box=document.getElementById('coach');
  if(!box)return;
  box.outerHTML=coachPanel(plan[day]);
  document.querySelector('#coach-follow').textContent=message;
}
const coachActions={
  'coach-home':()=>{resetDay(todayIndex());go('today');},
  'coach-mode':b=>{
    const key=plan[day].date;
    saved.checkins[key]=saved.checkins[key]===b.dataset.key?'':b.dataset.key;
    saveProgress();coachRefresh();
  },
  'coach-cards':()=>{
    reviewOnly=true;flashIndex=0;flashOpen=false;render();
    document.querySelector('#review')?.scrollIntoView({block:'center'});
  },
  'coach-review':b=>{
    const key=b.dataset.key,record=saved.drills[key];
    const q=record.item;
    document.querySelector('#coach-follow').innerHTML='<h3>'+escapeHTML(record.title)+'</h3><p>'+escapeHTML([q.context,q.question].filter(Boolean).join(' '))+'</p>'+
      (saved.checkins[plan[day].date]==='stuck'?shortcut(quickId(q),false):'')+
      '<div class="coach-options">'+q.choices.map((c,i)=>'<button data-act="coach-answer" data-key="'+escapeHTML(key)+'" data-i="'+i+'">'+escapeHTML(c)+'</button>').join('')+'</div>';
  },
  'coach-answer':b=>{
    const item=saved.drills[b.dataset.key].item;
    const ok=item.choices[b.dataset.i]===item.answer;
    recordDrill(item,ok);saveProgress();
    const done=saved.drills[b.dataset.key].hits===2;
    coachRefresh((done?'You recalled it on two separate days. This one is mastered. ':ok?'Correct. I’ll bring this back tomorrow for a memory check. ':'The answer is '+item.answer+'. Walk through the reasoning before another try. ')+item.explanation);
  }
};

function heroArt(){
  return '<svg class="hero-art" viewBox="0 0 300 260" aria-hidden="true" focusable="false"><circle cx="226" cy="62" r="28" fill="#E9B949"/><path d="M0 200 70 96l40 48 60-104 60 88 32-36 38 56v112H0z" fill="#1B2A41"/><path d="m170 40 18 28-12-6-10 12-12-10z" fill="#FFFDF8"/><path d="m0 228 60-56 60 36 70-54 60 42 50-22v86H0z" fill="#B23A17"/><path d="M0 248q80-30 150-8t150-6v26H0z" fill="#E6DFD0"/><path d="M36 246c44-20 34-42 76-46s38-28 46-50 12-50 14-102" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="36" cy="246" r="9" fill="#FFFDF8" stroke="#B23A17" stroke-width="4"/><circle cx="112" cy="200" r="7" fill="#1B2A41" stroke="#FFFDF8" stroke-width="3"/><circle cx="158" cy="150" r="7" fill="#1B2A41" stroke="#FFFDF8" stroke-width="3"/><path d="M172 50V14" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/><path d="M173 15h38l-8 10 8 10h-38z" fill="#E9B949"/><text x="178" y="29" font-size="10" font-weight="700" font-family="ui-monospace,monospace" fill="#1B2A41">OFFER</text></svg>';
}
function todayStats(){
  const today=actIndia(Date.now());
  const focusToday=actDays(saved)[today]?.minutes||0;
  const studied=Object.entries(strands).reduce((n,[key,group])=>n+group.items.filter((_,i)=>saved.studied[key+i]).length,0);
  const topics=Object.values(strands).reduce((n,g)=>n+g.items.length,0);
  const tries=Object.values(saved.history).reduce((a,v)=>[a[0]+v.correct,a[1]+v.total],[0,0]);
  const s=streak();
  const tiles=[['flame','Streak',s+' day'+(s===1?'':'s'),'finished study days in a row','streak'],
    ['clock','Focus today',focusToday+' min','saved from the study timer','focus'],
    ['book-open','Topics studied',studied+' / '+topics,'lessons marked studied','topics'],
    ['check','Quiz accuracy',tries[1]?Math.round(tries[0]/tries[1]*100)+'%':'—',tries[1]?tries[0]+' of '+tries[1]+' answers correct':'finish a quiz to see this','accuracy']];
  return '<section class="today-stats" aria-label="Today at a glance">'+tiles.map(([ic,label,value,note,k])=>'<div class="stat '+k+'"><span class="stat-tile">'+icon(ic)+'</span><span><small>'+label+'</small><b>'+value+'</b><em>'+note+'</em></span></div>').join('')+'</section>';
}
function renderToday(){
  const d=plan[day];
  const rest=d.mode==='rest';
  const focus=rest?'Rest day':d.mode==='light'?'Light review':strands.technical.items[d.tech].title;
  return '<div class="date-bar"><span>'+dateLabel(d.date)+'</span><div class="actions"><button data-act="day" data-step="-1" aria-label="Previous day" '+(!day?'disabled':'')+'>‹</button><button data-act="jump-today">Today</button><button data-act="day" data-step="1" aria-label="Next day" '+(day===89?'disabled':'')+'>›</button></div></div>'+
    '<header class="hero"><div class="hero-copy"><p class="eyebrow">'+icon('flag')+' Day '+(day+1)+' / 90 · '+d.event+'</p><h1>'+escapeHTML(focus)+'</h1><p class="pace">'+icon('clock')+(rest?'Recharge for the next quest':d.minutes+' min · '+phases[d.phase][1])+'</p><a class="hero-action" href="'+(rest?'#plan':'#session')+'">'+(rest?'View plan':saved.completed[d.date]?'Review session':'Start quest')+icon('arrow-right')+'</a></div>'+heroArt()+'</header>'+todayStats()+
    coachPanel(d)+'<div id="feed">'+newsPanel(3)+'</div>'+weekPath(d)+'<div id="session" class="columns quest-grid">'+(rest?'<section class="panel"><h2>Enjoy '+d.event+'</h2><p>Your streak is protected.</p><button data-act="next-study">Next study day →</button></section>':'<div>'+dailyLessonPanel(d)+missions(d)+(day===todayIndex()?skillTodayPanel():'')+(day===todayIndex()&&d.minutes>=30?questPrompt(true):'')+'</div>')+
    '<div id="review">'+flashcards()+(rest?'':'<section class="panel timer">'+focusPanel()+'<p class="muted">'+sessionPace(d)+'</p></section>')+'</div></div>';
}
function renderPlan() {
  const data = phases[phase];
  const days = plan.filter(d => d.phase===phase);
  return screenTitle('90-DAY PLAN','Your study plan','15 December 2026 to 14 March 2027. Pick any day to open its notes and practice.')+
    '<div class="phase-list">'+phases.map(([date,title],i)=>'<button data-act="phase" data-index="'+i+'" aria-pressed="'+(phase===i)+'"><strong>'+title+'</strong><small>'+date+'</small></button>').join('')+'</div>'+
    '<section class="panel"><div class="row"><h2>'+data[1]+'</h2><span class="tag">'+data[0]+'</span></div><p>'+data[2]+'</p><div class="plan-list">'+days.map(d=>'<button data-act="open-day" data-index="'+d.i+'"><span>'+escapeHTML(dateLabel(d.date).split(',')[1]?.trim() || d.date)+'</span><strong>'+escapeHTML(d.mode==='rest' ? 'Rest · '+d.event : d.mode==='light' ? 'Review · '+d.event : strands.technical.items[d.tech].title)+'</strong><small>'+(saved.completed[d.date]?'✓ ': '')+d.minutes+' min</small></button>').join('')+'</div></section>';
}
function renderLibrary() {
  const lesson = strands[topicKey].items[topicIndex];
  const te = telugu[topicKey]?.[topicIndex];
  return screenTitle('LESSON LIBRARY','Study by topic','Read the method, work the example, then explain it without looking.')+
    '<div class="filters" aria-label="Topics">'+Object.entries(strands).map(([key,{label}])=>'<button data-act="filter" data-track="'+key+'" aria-pressed="'+(key===topicKey)+'">'+label+'</button>').join('')+'</div>'+
    '<div class="columns library"><section class="panel topic-list"><label for="topic-search">Find a topic</label><input id="topic-search" type="search" placeholder="Search '+escapeHTML(strands[topicKey].label)+'"><div id="topic-results">'+strands[topicKey].items.map((item,i)=>topicButton(topicKey,i)).join('')+'</div></section>'+
    '<article class="panel lesson"><p class="eyebrow">'+escapeHTML(strands[topicKey].label)+'</p><h2>'+escapeHTML(lesson.title)+'</h2><p>'+escapeHTML(lesson.note)+'</p>'+shortcut(quickMap[topicKey]?.[topicIndex])+'<h3>Worked example</h3><p class="example">'+escapeHTML(lesson.example)+'</p>'+
      '<div class="actions"><button class="primary" data-act="listen" data-lang="en">▶ Listen in English</button>'+(te?'<button data-act="listen" data-lang="te">▶ తెలుగు సారాంశం</button>':'')+'<button data-act="stop-audio">Stop audio</button></div><audio id="lesson-audio" controls hidden preload="none" aria-label="Lesson recording"></audio><p id="voice-status" role="status" class="muted">English recordings are available for every lesson. Telugu recordings cover aptitude and reasoning.</p>'+
      (te ? '<details><summary>తెలుగు సారాంశం</summary><p lang="te">'+te+'</p></details>' : '')+
      '<details><summary>Try a flashcard</summary><p>'+escapeHTML(lesson.front)+'</p><details><summary>Reveal answer</summary><p>'+escapeHTML(lesson.back)+'</p></details></details>'+
      (topicKey==='technical'?linkedLab(topicIndex):'')+
      libraryAdvice(topicKey,topicIndex)+notebook(topicKey+topicIndex)+'<button data-act="studied" aria-pressed="'+Boolean(saved.studied[topicKey+topicIndex])+'">'+(saved.studied[topicKey+topicIndex]?'✓ Studied':'Mark studied')+'</button><h3>Watch and read</h3><p class="muted">Topic videos are selected from Telugu, Hindi and English results, with Telugu first where available. Video titles come from YouTube.</p><ul class="resource">'+resources(topicKey,topicIndex).map(([label,url])=>'<li><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+' ↗</a></li>').join('')+'</ul></article></div>';
}
function buildMock(mode) {
  const indices = mode==='tcs' ? [2,4,6,8,10,13,14,16] : [0,1,3,5,7,9,11,12];
  const selected = indices.map((i,j) => quizFor(plan[i])[j%2]);
  if (mode==='tcs') return selected;
  return selected.concat([
    { question:'Which clause filters an aggregate after GROUP BY?', choices:['WHERE','HAVING','ORDER BY','DISTINCT'], answer:'HAVING', explanation:'WHERE filters rows before aggregation. HAVING filters the resulting groups.' },
    { question:'Which structure preserves FIFO order for BFS?', choices:['Queue','Heap','Stack','Hash set'], answer:'Queue', explanation:'Breadth-first search visits the earliest enqueued vertex first.' },
    { question:'Which resource is typically shared by threads of one process?', choices:['Program counter','Stack','Address space','Register values'], answer:'Address space', explanation:'Threads have independent execution state and share process memory.' },
    { question:'What system resolves a hostname to an IP address?', choices:['DHCP','ARP','TLS','DNS'], answer:'DNS', explanation:'DNS supplies address records. DHCP configures a client and ARP maps local IPv4 addresses to link addresses.' },
  ]);
}

function startQuiz(mode, round = 0) {
  clearInterval(clockId);
  quizMode = mode;
  quizRound = round;
  const subject=mode.startsWith('course')?courses[mode.slice(6)]:null;
  const recap=mode.startsWith('recap')?dailyUnits(plan,Number(mode.slice(5))):null;
  if(recap)quiz=dailyTest(plan,Number(mode.slice(5)),round);
  else if(subject)quiz=testQuestions(subject,round);
  else quiz=mode==='daily'?quizFor(plan[day],round):buildMock(mode);
  qIndex = 0;
  answer = '';
  quizResults = [];
  deadline = mode==='daily' || recap ? 0 : Date.now() + (subject ? subject.length*60000 : mode==='tcs' ? 480000 : 600000);
}

function finishQuiz() {
  if (!quiz || qIndex >= quiz.length) return;
  clearInterval(clockId);
  qIndex = quiz.length;
  const score = quizResults.filter(r => r.correct).length;
  const id = quizMode==='daily' ? plan[day].date : 'mock-'+quizMode;
  saved.history[Date.now()]={correct:score,total:quiz.length,mode:quizMode};
  const previous = saved.scores[id] || 0;
  saved.scores[id] = Math.max(previous, score);
  saved.xp += Math.max(0, score - previous)*10;
  saved.mistakes??={};
  saved.mistakes[Date.now()]=quizResults.filter(r=>!r.correct);
  saved.log = [...quizResults.filter(r=>!r.correct), ...saved.log].slice(0,30);
  saveProgress();
}

function renderPractice() {
  const courseMode=quizMode.startsWith('course')||quizMode.startsWith('recap');
  const examTitle=quizMode.startsWith('course')?quizMode.slice(6)+' assessment':'Daily assessment';
  const header=screenTitle('ASSESSMENTS',courseMode?examTitle:'Practice arena','Choose an answer to see the explanation.');
  const buttons = '<div class="filters"><button data-act="quiz" data-mode="daily" aria-pressed="'+(quizMode==='daily')+'">Daily story quest</button><button data-act="quiz" data-mode="deloitte" aria-pressed="'+(quizMode==='deloitte')+'">Deloitte-style sprint</button><button data-act="quiz" data-mode="tcs" aria-pressed="'+(quizMode==='tcs')+'">TCS-style sprint</button><button data-act="browse-course">Subject tests →</button></div>';
  if (!quiz) startQuiz('daily');
  const log = saved.log.length ? '<details class="panel error-log"><summary>Recent mistakes ('+saved.log.length+')</summary>'+saved.log.slice(0,10).map(x=>quickLabel(x.quick??quickId(x))+'<p><strong>'+escapeHTML(x.question)+'</strong><br>'+escapeHTML(x.explanation)+'</p>').join('')+'</details>' : '';
  const examNote = courseMode ? examTitle : quizMode === 'daily' ? 'Daily quest · '+escapeHTML(dateLabel(plan[day].date)) : 'Original mini-drill. These shortened questions are for practice.';
  if (qIndex >= quiz.length) {
    const count = quizResults.filter(r=>r.correct).length;
    return header+buttons+'<section class="panel quiz"><p class="eyebrow">ROUND COMPLETE</p><h2>'+count+' / '+quiz.length+' correct</h2><p>Your best score for this quest earns up to 10 XP per correct answer.</p>'+
      quizResults.map(x=>quickLabel(x.quick)+'<p><strong>'+(x.correct?'✓ ':'↻ ')+escapeHTML(x.question)+'</strong><br>'+escapeHTML(x.explanation)+'</p>').join('')+
      (courseMode?(count===quiz.length?'<h3>All answers correct</h3>':'<h3>Revisit missed topics</h3>')+quiz.filter(q=>q.unitId&&!quizResults.some(r=>r.unitId===q.unitId&&r.correct)).map(q=>unitButton(units.find(u=>u.id===q.unitId))).join('')+'<p><a href="#dashboard">View progress →</a></p>':'')+
      '<button class="primary" data-act="retry">'+(quizMode==='daily' ? 'Try a bonus round' : 'Restart sprint')+'</button></section>'+log;
  }
  const item = quiz[qIndex];
  const correct = answer && answer === item.answer;
  return header+buttons+'<section class="panel quiz"><div class="row"><span class="tag">Question '+(qIndex+1)+' / '+quiz.length+'</span><span id="timer"></span></div><p class="muted">'+examNote+'</p>'+
    quickLabel(quickId(item))+(item.context?'<details class="example" open><summary>Case to analyse</summary><p>'+escapeHTML(item.context)+'</p></details>':'')+
    '<h2 class="question">'+escapeHTML(item.question)+'</h2>'+
    (quickRules[quickId(item)]&&!answer?'<details class="quick-hint"><summary>Show formula and shortcut</summary>'+shortcut(quickId(item),false)+'</details>':'')+'<div class="choices">'+item.choices.map(choice=>'<button data-act="answer" data-choice="'+escapeHTML(choice)+'" '+(answer?'disabled':'')+' class="'+(answer && choice===item.answer ? 'correct' : answer===choice ? 'incorrect' : '')+'">'+escapeHTML(choice)+'</button>').join('')+'</div>'+
    (answer ? '<div role="status" class="checkpoint"><strong>'+(correct?'Correct · 10 potential XP':'Try this method')+'</strong><p>'+escapeHTML(item.explanation)+'</p>'+shortcut(quickId(item),false)+'</div><button class="primary" data-act="next-question">'+(qIndex===quiz.length-1?'See result':'Next question →')+'</button>' : '')+'</section>'+log;
}
function renderCareers() {
  return screenTitle('FRESHER ROADMAP','From study to applications','Build a shared foundation and use one finished project to show what you can do.')+
  questPrompt()+roadDashboard()+'<section class="panel"><h2>Placement assessment references</h2><p><strong>Deloitte NLA.</strong> Use your pasted engineering syllabus to practice verbal, aptitude, technical fundamentals and coding. Treat its 90-minute format, counts and navigation rules as a preparation estimate. Verify your invitation.</p><p><strong>TCS NQT hiring.</strong> TCS’s earlier All India hiring notice uses 75 minutes Foundation and 115 minutes Advanced, including 90 minutes Advanced Coding. The linked notice covered 2024–26 batches. A TCS iON scorecard product and an employer hiring drive can have different requirements.</p><div class="actions"><a class="text-link" href="https://www.deloitte.com/ui/en/careers/careers.html" target="_blank" rel="noopener noreferrer">Deloitte USI careers ↗</a><a class="text-link" href="https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring" target="_blank" rel="noopener noreferrer">TCS hiring notice ↗</a></div></section>'+
  '<section class="panel"><h2>Projects to build on</h2><p>Use the public IIITH multimodal emotion recognition repository for an ML interview walkthrough. Compare speech-only, text-only and fusion on the same split. Your README flags overlapping speakers and words. Compare the reported split with two leave-one-speaker-out runs and report each result separately. Explain what the two-speaker TESS dataset can tell you about generalization.</p><p>For NLP, choose one Elevvo exercise, turn it into a repeatable demo and add a compact error analysis. For a tabular ML or analyst role, use the EV charging demand project to show the evaluation split, a baseline and the size of the prediction error.</p><div class="actions"><a class="text-link" href="https://github.com/hemannayak/IIITH_RAP_Multimodal_Emotion_Recognition" target="_blank" rel="noopener noreferrer">IIITH project ↗</a><a class="text-link" href="https://github.com/hemannayak/ElevvoPathways-NLP-Projects" target="_blank" rel="noopener noreferrer">NLP projects ↗</a><a class="text-link" href="https://github.com/hemannayak/EV_Vehicle_Charge_Demand" target="_blank" rel="noopener noreferrer">EV charging project ↗</a></div></section>'+
  '<section class="role-grid" aria-label="Role requirements">'+roles.map(([role,purpose,skills,project,interview])=>'<article class="panel"><h2>'+role+'</h2><p>'+purpose+'</p><h3>Skills to learn</h3><p>'+skills+'</p><h3>Build as evidence</h3><p>'+project+'</p><h3>Interview prompt</h3><p>'+interview+'</p></article>').join('')+'</section>'+
  '<section class="panel"><h2>AI engineer project sequence</h2><ol><li><strong>Python and data.</strong> Read a dataset, validate inputs and write tested transformations.</li><li><strong>Classical ML.</strong> Compare to a dummy baseline, hold out representative data, and explain errors.</li><li><strong>LLM systems.</strong> Build retrieval with citations and test cases for abstention.</li><li><strong>Production basics.</strong> Package a versioned API, measure latency and document rollback.</li><li><strong>Application material.</strong> Pin a working repo, show results honestly and rehearse a two-minute walkthrough.</li></ol><p>Choose a project you can discuss publicly. Use the GitHub README to show setup, architecture and evidence. On LinkedIn, describe the problem, your specific contribution and the result.</p></section>';
}

const targets = [
  'Write three Python scripts and explain percentages without a calculator.',
  'Trace a dictionary, a function call and a sorting example. Correct two arithmetic mistakes.',
  'Explain one internship decision in 90 seconds and solve a probability problem.',
  'Trace a two-pointer pass and implement a fixed-size sliding window.',
  'Draw BFS and DFS on the same graph. Solve one SQL grouping problem.',
  'Finish the foundation rehearsal and log one weak area per section.',
  'Review during fest breaks and choose a dataset for the ML project.',
  'Define a target, train a baseline and save the validation result.',
  'Compare two models using one split. Inspect five mistakes.',
  'Trace one gradient update and describe your model’s limitations.',
  'Build a retrieval demo that cites sources and declines unsupported answers.',
  'Test the API and show a teammate how to reproduce your results.',
  'Rehearse a project interview, correct missed questions and tailor one application.',
];
const months = {
  '2026-12':'Establish an arithmetic baseline and save three tested Python scripts.',
  '2027-01':'Complete two placement sprints, a SQL exercise and an internship walkthrough.',
  '2027-02':'Document an ML baseline, evaluate a retrieval demo and prepare a model comparison.',
  '2027-03':'Finish the portfolio demo and rehearse one technical and one HR interview.',
};
function meter(label, count, total) {
  return '<div class="meter"><div class="row"><strong>'+escapeHTML(label)+'</strong><span>'+count+' / '+total+'</span></div><progress aria-label="'+escapeHTML(label)+'" value="'+count+'" max="'+Math.max(total,1)+'"></progress></div>';
}
function goalBlock(title, days, goal, key) {
  const active=days.filter(d=>d.mode!=='rest');
  return '<article class="panel"><p class="eyebrow">'+title+'</p>'+meter('Study days',active.filter(d=>saved.completed[d.date]).length,active.length)+'<label class="goal"><input type="checkbox" data-goal="'+key+'" '+(saved.goals[key]?'checked':'')+'>'+goal+'</label></article>';
}
function weeklyCoach(){
  const rows=Array.from({length:7},(_,i)=>{
    const n=stamp()-i;
    const iso=new Date(n*86400000).toISOString().slice(0,10);
    const onDay=([ts])=>Math.floor(Number(ts)/86400000+5.5/24)===n;
    const attempts=Object.entries(saved.history).filter(onDay);
    const total=attempts.reduce((sum,[,v])=>sum+v.total,0);
    const correct=attempts.reduce((sum,[,v])=>sum+v.correct,0);
    const focus=Object.entries(saved.focusSessions||{}).filter(onDay).reduce((sum,[,v])=>sum+v,0);
    const status=saved.completed[iso]?'✓ Finished':plan.find(d=>d.date===iso)?.mode==='rest'?'Rest':({short:'5 min',stuck:'Stuck',ready:'Ready'})[saved.checkins[iso]]||'—';
    return '<tr><th scope="row">'+(i?iso.slice(5).split('-').reverse().join('/'):'Today')+'</th><td>'+escapeHTML(status)+'</td><td>'+(total?correct+' / '+total:'—')+'</td><td>'+escapeHTML(focus)+' min</td></tr>';
  });
  return '<section class="panel"><div class="row"><h2>Last seven days</h2>'+syncButton()+'</div><p class="muted">India time · Quiz scores include completed rounds. Focus time counts finished timers.</p><table class="coach-week"><thead><tr><th>Day</th><th>Session</th><th>Correct</th><th>Focus</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></section>';
}

let hmSelected='';
const planModes=Object.fromEntries(plan.map(d=>[d.date,d.mode]));
function heatmapPanel(){
  const today=actIndia(Date.now()),days=actDays(saved);
  if(!hmSelected||hmSelected>today)hmSelected=today;
  const {current,longest,active}=actStreaks(days,today);
  const yearCount=Object.entries(days).filter(([d])=>Date.parse(today)-Date.parse(d)<366*86400000).reduce((n,[,v])=>n+v.items.length,0);
  const sel=days[hmSelected];
  return '<section class="panel heatmap" id="heatmap" aria-labelledby="hm-title"><div class="row"><h2 id="hm-title">Study activity</h2>'+syncButton()+'</div>'+
    '<p class="hm-stats"><span><b>'+yearCount+'</b> '+(yearCount===1?'activity':'activities')+' in the last year</span><span><b>'+active+'</b> active day'+(active===1?'':'s')+'</span><span><b>'+current+'</b>-day active streak</span><span><b>'+longest+'</b>-day longest active streak</span></p>'+
    actHeatmap(days,today,hmSelected,planModes)+
    '<div class="hm-detail" aria-live="polite"><h3>'+actDateLabel(hmSelected)+(sel?.minutes?' · '+sel.minutes+' focus min':'')+'</h3>'+actSummary(sel,20)+'</div>'+
    '<p class="muted">Each square is one India-time day. Hover, tap or use the arrow keys to see what you learned. Flashcards, skill lessons, quizzes, focus timers, studied lessons, labs and finished sessions all count. Updates instantly on every signed-in device.</p></section>';
}
function paintHeatmap(){
  const box=document.querySelector('#heatmap');
  if(!box)return;
  const focused=document.activeElement?.closest?.('#heatmap')?document.activeElement.dataset.date:null;
  const scroll=box.querySelector('.hm-scroll')?.scrollLeft;
  box.outerHTML=heatmapPanel();
  const next=document.querySelector('#heatmap');
  const sc=next.querySelector('.hm-scroll');
  sc.scrollLeft=scroll??sc.scrollWidth;
  if(focused)next.querySelector('[data-date="'+focused+'"]')?.focus({preventScroll:true});
}
const hmTip=Object.assign(document.createElement('div'),{id:'hm-tip',role:'tooltip',hidden:true});
document.body.append(hmTip);
function showTip(cell){
  const date=cell.dataset.date,day=actDays(saved)[date];
  hmTip.innerHTML='<strong>'+actDateLabel(date)+'</strong><small>'+(day?day.items.length+' activit'+(day.items.length===1?'y':'ies')+(day.minutes?' · '+day.minutes+' focus min':''):'No study recorded')+(planModes[date]==='rest'?' · rest day':'')+'</small>'+(day?actSummary(day,5):'');
  hmTip.hidden=false;
  const r=cell.getBoundingClientRect(),w=hmTip.offsetWidth,h=hmTip.offsetHeight;
  hmTip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
  hmTip.style.top=(r.top-h-10<8?r.bottom+10:r.top-h-10)+'px';
}
main.addEventListener('mouseover',e=>{const cell=e.target.closest?.('.hm-cell[data-date]');if(cell)showTip(cell);});
main.addEventListener('mouseout',e=>{if(e.target.closest?.('.hm-cell[data-date]'))hmTip.hidden=true;});
main.addEventListener('focusin',e=>{const cell=e.target.closest?.('.hm-cell[data-date]');if(cell)showTip(cell);else hmTip.hidden=true;});
main.addEventListener('scroll',()=>{hmTip.hidden=true;},true);
function selectDay(date){
  hmSelected=date;
  const box=document.querySelector('#heatmap');
  box.querySelectorAll('.hm-cell[data-date]').forEach(c=>{const on=c.dataset.date===date;c.tabIndex=on?0:-1;c.setAttribute('aria-pressed',String(on));});
  const day=actDays(saved)[date];
  box.querySelector('.hm-detail').innerHTML='<h3>'+actDateLabel(date)+(day?.minutes?' · '+day.minutes+' focus min':'')+'</h3>'+actSummary(day,20);
}
function renderDashboard() {
  const week=Math.floor(day/7);
  const month=plan[day].date.slice(0,7);
  const span=plan.slice(week*7,week*7+7);
  const tries=Object.values(saved.history);
  const totals=tries.reduce((a,v)=>[a[0]+v.correct,a[1]+v.total],[0,0]);
  const next=plan.find(d=>d.mode!=='rest'&&!saved.completed[d.date]);
  const weak=Object.entries(saved.review).filter(([,v])=>v.level===0).map(([id])=>id.split('-'));
  return screenTitle('Study dashboard','Your progress','Viewing targets for '+dateLabel(plan[day].date)+'. Select a day below to change the reporting period.')+
    heatmapPanel()+clockPanel()+'<div class="actions period"><button data-act="period" data-step="-7" '+(day===0?'disabled':'')+'>← Previous week</button><button data-act="jump-today">Today</button><button data-act="period" data-step="7" '+(day===89?'disabled':'')+'>Next week →</button></div>'+
    '<div class="role-grid">'+goalBlock('Week '+(week+1)+' · '+span[0].date.slice(5)+' to '+span.at(-1).date.slice(5),span,targets[week],'week'+week)+
    goalBlock(new Date(month+'-01').toLocaleDateString('en-IN',{month:'long',year:'numeric'}),plan.filter(d=>d.date.startsWith(month)),months[month],month)+'</div>'+
    weeklyCoach()+questPrompt()+'<section class="panel"><h2>Coach follow-ups</h2><p>'+coachState().due.length+' retries due · '+coachState().waiting+' scheduled · '+coachState().wins.length+' recalled on two separate days</p><p>Each missed question returns until you answer correctly on two different days. Coaching retries do not change your test scores.</p><button data-act="coach-home">Open today’s coaching →</button></section>'+roadDashboard()+'<section class="panel"><h2>Workshops</h2>'+pathMeter('ml',learningPath)+pathMeter('quantPath',arithmetic)+'<div class="actions"><a href="#math">Quant workshop →</a><a href="#ai">AI & ML →</a></div></section>'+subjectProgress()+awards()+'<section class="panel"><h2>Study calendar</h2><p>Green marks a completed session. Stripes mark rest days.</p><div class="calendar">'+plan.map(d=>'<button title="'+dateLabel(d.date)+'" aria-label="'+dateLabel(d.date)+'" data-act="open-day" data-index="'+d.i+'" class="'+(d.mode==='rest'?'rest':saved.completed[d.date]?'done':'')+'" aria-current="'+(day===d.i?'date':'false')+'">'+Number(d.date.slice(-2))+'</button>').join('')+'</div></section>'+
    '<div class="columns"><section class="panel"><h2>Topics studied</h2>'+Object.entries(strands).map(([key,group])=>meter(group.label,group.items.filter((_,i)=>saved.studied[key+i]).length,group.items.length)).join('')+
    meter('Guided Python labs',labs.filter((_,i)=>saved.passed[i]).length,labs.length)+
    '<p>Mark a lesson studied after explaining its example. Lab progress counts completed expression checks.</p></section>'+
    '<section class="panel"><h2>Practice results</h2>'+meter('Correct answers',...totals)+'<p>'+tries.length+' rounds recorded · '+saved.xp+' XP · '+dueDeck().length+' cards due</p>'+
    '<p>'+saved.focus+' completed focus minutes</p><h3>First review level</h3>'+weak.slice(0,4).map(([key,i])=>topicButton(key,Number(i))).join('')+
    (next?'<button class="primary" data-act="open-day" data-index="'+next.i+'">Resume · '+next.date+'</button>':'All sessions complete')+'</section></div>';
}

function studyAdvice(trap,practice){
  return '<aside class="advice"><div><strong>Common difficulty</strong><p>'+escapeHTML(trap)+'</p></div><div><strong>Coach’s suggestion</strong><p>'+escapeHTML(practice)+'</p></div></aside>';
}
function unitAdvice(u,i){
  const key=u.subject;
  const trap=foundations[key]?.[4].split('|')[i]||extraTraps[key][i];
  const exercise=subjectPractice[key]?.[i]||(key==='English'?englishPractice[i]:quickRules[quickMap[key][i]][2]);
  return studyAdvice(trap,exercise);
}
function libraryAdvice(key,i){
  const exercise=key==='english'?libraryEnglish[i]:key==='technical'?plan.find(d=>d.tech===i).task:quickRules[quickMap[key][i]][2];
  return studyAdvice(libraryTraps[key][i],exercise);
}
let labIndex=0;
const studyOrder=[13,14,17,9,10,15,1,16,8,18,19,20,0,23,2,4,3,21,22,24,5,25,26,27,6,30,28,29,31,32,33,34,35,36,37,11,7,38,39,12];
const patternOrder=['Number basics','Arrays & hashing','Strings & windows','Search & sort','Lists & stacks','Trees & graphs','DP & greedy'];
const orderedLabs=patternOrder.flatMap(group=>studyOrder.filter(i=>programGuides[i].group===group));
function labChooser(){
  const passed=labs.filter((_,i)=>saved.passed[i]).length;
  const next=orderedLabs.find(i=>!saved.passed[i]);
  return '<section class="panel lab-picker">'+meter('Python programs · expression checks',passed,labs.length)+
    '<div class="actions">'+(next!==undefined?'<a href="#coding/'+next+'">Next in study order · '+escapeHTML(labs[next][0])+' →</a>':'All expression checks passed. Rebuild a solution from memory.')+'</div>'+
    '<details id="program-directory"><summary>Browse '+labs.length+' programs by DSA pattern</summary>'+
    '<label for="lab-search">Search name or pattern</label><input id="lab-search" type="search" placeholder="Try BFS, binary search or stacks">'+
    '<div id="lab-list">'+patternOrder.map(group=>{
      const ids=orderedLabs.filter(i=>programGuides[i].group===group);
      return '<section><h3>'+group+' · '+ids.filter(i=>saved.passed[i]).length+'/'+ids.length+'</h3><div class="actions">'+ids.map(i=>'<button data-act="lab" data-index="'+i+'" aria-pressed="'+(labIndex===i)+'">'+(saved.passed[i]?'✓ ':'')+escapeHTML(labs[i][0])+'</button>').join('')+'</div></section>';
    }).join('')+'</div><p role="status" id="lab-empty" hidden>No results. Try a shorter word.</p></details></section>';
}
function traceFrame(i,index){
  const run=sampleRuns[i];
  const [line,state,result,fn]=run.steps[index];
  const before=run.steps[index-1];
  const code=partsFor(labs[i]).join('').split('\n')[line-1];
  const last=index===run.steps.length-1;
  const vars=state.map(([key,value])=>{
    const updated=before&&before[3]===fn&&!before[1].some(([k,v])=>k===key&&value===v);
    return '<div'+(updated?' class="var-change"':'')+'><dt>'+escapeHTML(key)+'</dt><dd>'+escapeHTML(value)+'</dd></div>';
  }).join('');
  return '<div class="row"><strong>Step '+(index+1)+' of '+run.steps.length+'</strong><small>'+escapeHTML(fn)+' · Line '+line+'</small></div>'+
    '<progress max="'+run.steps.length+'" value="'+(index+1)+'" aria-label="Trace step"></progress>'+
    '<pre>'+escapeHTML(code.trimStart())+'</pre><p>'+escapeHTML(programGuides[i].notes[line-1])+'</p>'+
    '<small>'+(result===null?'Local values before this line':'Local values at return')+'</small><dl>'+vars+'</dl>'+
    (result!==null?'<p class="trace-result">'+(last?'Final result':'Return to caller')+' <code>'+escapeHTML(result)+'</code></p>':'')+
    '<div class="actions"><button data-act="trace-step" data-step="'+(index-1)+'" '+(index===0?'disabled':'')+'>← Back</button>'+
    '<button class="primary" data-act="trace-step" data-step="'+(last?0:index+1)+'">'+(last?'Replay':'Next step →')+'</button>'+
    (last?'':'<button data-act="trace-step" data-step="'+(run.steps.length-1)+'">See result</button>')+'</div>';
}
function traceBox(i){
  return '<details class="trace-box"><summary>Step through an example</summary><p>This replay follows the reference solution. Watch the values before each line. Recursion switches between calls.</p><pre>'+escapeHTML(sampleRuns[i].call)+'</pre><div class="trace-frame" aria-live="polite">'+traceFrame(i,0)+'</div></details>';
}

function programWalkthrough(i,code){
  const info=programGuides[i];
  return '<details class="line-guide"><summary>Line-by-line explanation · '+info.notes.length+' lines</summary><p>Read one line, predict the next change, then compare it with the explanation.</p><ol>'+
    code.split('\n').map((line,n)=>'<li><code>'+escapeHTML(line)+'</code><p>'+escapeHTML(info.notes[n])+'</p></li>').join('')+'</ol></details>';
}
function renderCoding(){
  const [name,question,trace,algorithm,pseudo,code,cost,tests]=labs[labIndex];
  const info=programGuides[labIndex],position=orderedLabs.indexOf(labIndex);
  const chunks=partsFor(labs[labIndex]);
  const draft=saved.drafts[labIndex]||[];
  const solution=chunks.join('');
  const example=runnableProgram(labIndex,false).split('\n\n').at(-1);
  const related=resources('technical',info.skill).filter(([,url])=>url.includes('youtube.com')).slice(0,2);
  return screenTitle('Placement coding · Python','Code lab','Start with number problems, then work through arrays, strings, search, linked lists, trees, graphs and dynamic programming. Your drafts and notes save as you type.')+
    labChooser()+
    '<article class="panel lab-study"><p class="eyebrow">'+info.group+' · Program '+(position+1)+' of '+labs.length+'</p><h2>'+escapeHTML(name)+'</h2><h3>1 · Understand the question</h3><p>'+escapeHTML(question)+'</p><div class="example">'+escapeHTML(trace)+'</div>'+
    '<h3>2 · Choose an algorithm</h3><p>'+escapeHTML(algorithm)+'</p><h3>3 · Trace the pseudocode</h3><pre>'+escapeHTML(pseudo)+'</pre>'+
    studyAdvice(info.trap,info.practice)+
    '<h3>4 · Complete the Python</h3><p>Fill both expressions. If you get stuck, open the line guide below.</p><pre class="editor">'+chunks.map((part,i)=>i%2?'<input spellcheck="false" autocomplete="off" aria-label="Expression '+((i+1)/2)+'" data-blank="'+i+'" placeholder="Expression '+((i+1)/2)+'" value="'+escapeHTML(draft[i])+'">':escapeHTML(part)).join('')+'</pre>'+
    '<button class="primary" data-act="check-code">Check expressions</button><p id="code-result" role="status">Checks compare text with the reference expressions, ignoring spaces. Other correct solutions may differ.</p>'+
    '<h3>5 · Understand every line</h3>'+programWalkthrough(labIndex,solution)+traceBox(labIndex)+
    '<details><summary>Complete solution and complexity</summary><pre>'+escapeHTML(solution)+'</pre><p>'+escapeHTML(cost)+'</p></details>'+
    '<h3>6 · Test edge cases</h3><p>Predict each result before running the checks. An assertion stops the program if the actual answer differs.</p><pre>'+escapeHTML(example)+'</pre>'+
    '<div class="actions"><button data-act="download-program">Download annotated Python ↓</button>'+externalLink('Online Python editor','https://www.programiz.com/python-programming/online-compiler/')+'</div><p>Run the downloaded file with Python 3, or paste its contents into the editor. A successful run prints “Checks passed”.</p>'+
    notebook('lab'+labIndex)+'<h3>Related explanations</h3>'+topicButton('technical',info.skill)+'<ul class="resource">'+related.map(link=>'<li>'+externalLink(...link)+'</li>').join('')+'</ul>'+
    '<div class="actions">'+(position?'<a href="#coding/'+orderedLabs[position-1]+'">← Previous</a>':'')+(position+1<labs.length?'<a href="#coding/'+orderedLabs[position+1]+'">Next · '+escapeHTML(labs[orderedLabs[position+1]][0])+' →</a>':'<a href="#dashboard">Review progress →</a>')+'</div></article>'+
    '<section class="panel"><h2>Explore interview patterns</h2><p>Original practice problems. Start with digit sums, record highs and parity, then try arrays and hashing. These references do not establish company question frequencies.</p><div class="actions">'+externalLink('TCS NQT examples','https://prepinsta.com/tcs-nqt/placement-papers/coding-questions/')+externalLink('Deloitte preparation','https://prepinsta.com/deloitte/')+externalLink('HackerRank practice','https://www.hackerrank.com/interview/interview-preparation-kit')+externalLink('LeetCode 75','https://leetcode.com/studyplan/leetcode-75/')+externalLink('LeetCode interview plan','https://leetcode.com/studyplan/top-interview-150/')+'</div><details><summary>Live Python examples</summary><div id="coding-shelf">'+externalLink('Browse TheAlgorithms on GitHub','https://github.com/TheAlgorithms/Python/tree/master/searches')+'</div></details></section>';
}
const aiProjects=[
  ['Data preparation','Load a CSV and inspect missing labels. Remove duplicates before splitting. Preserve IDs for checking overlap, then exclude identifiers from features.','A student appears in two rows. If rows leak across the split, the model may recognize the student. Group by student ID.'],
  ['Baselines and splits','Write down what is known at prediction time. Reserve test data once. Fit a simple constant baseline and log its score.','If 90 of 100 tickets are valid, always predicting valid reaches 90% accuracy and catches zero invalid tickets.'],
  ['Learning a decision boundary','Fit logistic regression to scaled numeric features. Compare a shallow tree on the same validation examples. Tune the decision threshold using validation data.','If a score is 0.62, a threshold of 0.5 accepts it and 0.7 rejects it. Count both kinds of mistake before deciding.'],
  ['Evaluation and leakage','Build a confusion matrix. Compute class-level precision and recall, then macro F1. Inspect errors by speaker or source.','On your TESS project, hold out one speaker at a time. Retrain preprocessing and the model within each training split. Report both scores and the small sample limitation.'],
  ['Neural networks','Trace a forward pass, calculate loss and differentiate. Update parameters using the learning rate, then measure validation loss.','With gradient −8, weight 1 and learning rate 0.1, the updated weight is 1.8. Try 0.01 and compare the step.'],
  ['Transformers','Tokenize a short sentence. Map tokens to embeddings, add positions and compute attention using queries, keys and values. Trace a masked prediction.','In a causal decoder, position two can use positions one and two. Future positions are masked before softmax.'],
  ['Retrieval and language models','Split public notes by heading, embed passages and retrieve the closest three chunks. Ask for a cited answer and require abstention if no passage supports it.','If the correct passage is absent, test retrieval first. If present but the answer contradicts it, inspect generation and grounding.'],
  ['Evaluation and deployment','Build 20 fixed questions with expected sources. Track retrieval hits, citation accuracy, refusals and latency by version.','For 15 answerable queries with 12 correct passages in the top three, hit rate is 80%. Score the five unanswerable cases separately.'],
  ['Serving a model','Validate API inputs, load a versioned artifact, run prediction and return a typed response. Monitor p95 latency and feature drift.','Test malformed input, a missing field and a valid example. Save expected responses and rerun them before releasing a new version.'],
  ['Portfolio review','Reproduce the demo from a fresh environment. Record a baseline, a change, a measured result and a limitation.','Use your speech and text models as separate baselines. Show what fusion changes and where the result remains inconclusive.'],
];
function notebook(key){
  return '<label class="notebook">My notes<textarea rows="3" data-note="'+key+'" placeholder="Write the rule, your mistake and a new example…">'+escapeHTML(saved.studyNotes?.[key]||'')+'</textarea></label>';
}
function externalLink(label,url){
  return '<a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(url)+'">'+escapeHTML(label)+' ↗</a>';
}
function pathMeter(kind,list){
  return meter(kind==='ml'?'AI foundations':'Quant workshop',list.filter((_,i)=>saved.studied[kind+i]).length,list.length);
}
function workshopChapters(kind){
  const ai=kind==='ml';
  const rows=ai?learningPath:arithmetic;
  const refs=[8,1,1,8,0,4,2,3,7,10,5,6,5,6,6,3,11,12,13,14,9,9,11,16,15,15,14];
  const groups=ai?{0:'AI foundations',6:'Training and evaluation',12:'Model building',18:'Applied AI'}:{0:'Start here · core arithmetic',12:'Build speed · mixed problems',20:'Extend coverage · specialist topics'};
  return '<section class="panel">'+pathMeter(kind,rows)+rows.map(([title,idea,example,trap,formula,work,task],i)=>{
    const id=kind+i;
    const done=!!saved.studied[id];
    const links=ai?[[mlVideos[i][1],'https://www.youtube.com/watch?v='+mlVideos[i][0]]]:resources('quant',refs[i]);
    return (groups[i]?'<h2>'+groups[i]+'</h2>':'')+'<details class="chapter"><summary><span class="ordinal">'+(done?'✓':String(i+1).padStart(2,'0'))+'</span> '+escapeHTML(title)+'</summary>'+
      '<p>'+escapeHTML(idea)+'</p>'+(ai?'<pre>'+escapeHTML(formula)+'</pre>':shortcut(i))+'<h3>Work through it</h3><p>'+escapeHTML(example)+'</p>'+studyAdvice(trap,ai?task:quickRules[i][2])+
      (ai?'<h3>Python experiment</h3><pre>'+escapeHTML(work.replaceAll('\\n','\n'))+'</pre>':'<h3>Try it yourself</h3>'+quickLabel(i)+'<p>'+escapeHTML(work)+'</p><details><summary>Show answer and steps</summary><p>'+escapeHTML(task)+'</p></details>')+
      '<h3>Watch and read</h3><ul class="resource">'+links.map(pair=>'<li>'+externalLink(...pair)+'</li>').join('')+'</ul>'+notebook(id)+
      '<button data-act="chapter" data-id="'+id+'" data-num="'+(i+1)+'" aria-pressed="'+done+'">'+(done?'✓ Studied':'Mark studied')+'</button></details>';
  }).join('')+'</section>';
}
function renderMath(){
  return screenTitle('Quant workshop','Aptitude from scratch','Learn the method, solve the example again without looking, then check the practice answer.')+
  '<p>These priorities guide your study time. Official 2027 topic weights are unconfirmed. '+externalLink('PrepInsta quantitative practice','https://prepinsta.com/tcs-nqt/placement-papers/advance/quantitative-aptitude/')+'</p>'+quickSheet()+workshopChapters('quantPath')+'<a href="#practice">Take a practice test →</a>';
}
async function codingShelf(){
  const shelf=document.getElementById('coding-shelf');
  if(!shelf)return;
  const key='placement-search-examples';
  let data;
  try{data=JSON.parse(localStorage.getItem(key));}catch{}
  function display(){
    if(data?.links?.length)shelf.innerHTML='<p>Python searches · TheAlgorithms · Last checked '+escapeHTML(new Date(data.time).toLocaleString('en-IN'))+'</p><div class="actions">'+data.links.map(pair=>externalLink(...pair)).join('')+'</div>';
  }
  display();
  if(data?.time>Date.now()-3600000)return;
  try{
    const res=await fetch('https://api.github.com/repos/TheAlgorithms/Python/contents/searches',{signal:AbortSignal.timeout(10000)});
    if(!res.ok)return;
    const links=(await res.json()).filter(f=>f.name.endsWith('.py')&&!f.name.startsWith('_')&&f.html_url.startsWith('https://github.com/TheAlgorithms/Python/')).map(f=>[f.name.slice(0,-3).replaceAll('_',' '),f.html_url]);
    if(!links.length)return;
    data={links,time:Date.now()};display();localStorage.setItem(key,JSON.stringify(data));
  }catch{}
}
function renderAI() {
  return screenTitle('Engineering path','AI & machine learning','Work through the projects in order. Each stage links to the lesson, example, recording and videos.')+
  '<p><a href="#paths">Follow Python → GenAI and choose your role →</a></p><section class="panel"><h2>Prerequisites</h2>'+[0,2,3,4,14,21].map(i=>topicButton('technical',i)).join('')+'</section>'+
  workshopChapters('ml')+'<h2>Portfolio projects</h2><p>'+externalLink('Google ML exercises','https://developers.google.com/machine-learning/crash-course/exercises')+'</p>'+
  aiProjects.map(([title,steps,example],i)=>'<article class="panel"><p class="eyebrow">Stage '+(i+1)+(saved.studied['technical'+(22+i)]?' · Studied':'')+'</p><h2>'+title+'</h2><p>'+steps+'</p><div class="example">'+example+'</div>'+libraryAdvice('technical',22+i)+notebook('project-'+i)+topicButton('technical',22+i)+'</article>').join('');
}
let newsBusy=false;
let newsError=false;
let filterNews='All';
let lastFetch=0;
let watchFeed;
const newsURL='https://prnnjiqnqpldiexhrjti.supabase.co';
const newsKey='sb_publishable_fW5ieSVnZSEwauazubvAGg_AVCbrHlf';
function plain(value){
  const node=document.createElement('textarea');
  node.innerHTML=String(value||'').replaceAll('<','&lt;');
  return node.value.replace(/<[^>]*>/g,'').trim();
}
function newsPanel(limit) {
  const home=limit===3;
  const now=Date.now();
  const items=industryList(saved.feed?.items||[],now);
  const sourceSet=['All','AI & ML','Big Tech','Fortune 500 watch','Reporting','Saved',...new Set(items.map(item=>item.source))];
  const selected=items.filter(item=>filterNews==='All'||item.source===filterNews||
    (filterNews==='AI & ML'&&item.ai)||(filterNews==='Big Tech'&&item.big)||
    (filterNews==='Fortune 500 watch'&&item.company)||(filterNews==='Reporting'&&!item.official));
  const savedStories=Object.values(saved.bookmarks||{}).filter(item=>/^https:\/\//.test(item?.url));
  const visible=home?homeIndustry(items,now):filterNews==='Saved'?savedStories:selected;
  const when=saved.feed?.time?new Date(saved.feed.time).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}):'';
  const stale=when&&now-saved.feed.time>35*60000;
  const status=when?(stale?'Delayed · ':'')+'Last source check '+when+' IST':'Checking sources…';
  return '<section class="news"><div class="row"><h2>AI & industry briefing'+(when&&!stale&&!newsError?' <span class="live-badge">Live</span>':'')+'</h2><div class="actions">'+(home?'<a href="#news">All stories →</a>':'')+'<button data-act="fetch-news">'+(newsBusy?'Checking…':'Refresh')+'</button></div></div>'+
    '<p class="muted">Every 15 min · '+status+'</p>'+
    (newsError?'<p>Could not refresh. '+(when?'Showing cached results.':'Reconnect to load the news.')+'</p>':'')+
    (home?'':'<div class="filters">'+sourceSet.map(f=>'<button data-act="news-filter" aria-pressed="'+(f===filterNews)+'" data-filter="'+escapeHTML(f)+'">'+escapeHTML(f)+'</button>').join('')+'</div>'+
    (filterNews==='Fortune 500 watch'?'<p>Selected companies from the '+externalLink('2026 Fortune 500','https://fortune.com/ranking/fortune500/')+' · '+watchedCompanies.map(pair=>pair[0]).join(', ')+'. Includes subsidiaries and products.</p>':'')+
    (filterNews==='Saved'?'<p>Your saved stories include older editions.</p>':'<p>Ranked by relevance and recency · Past seven days. Company posts reflect the publisher’s perspective.</p>'))+
    '<div class="headlines">'+visible.map(item=>{
      const id=encodeURIComponent(item.url);
      const source=escapeHTML(item.source);
      const query=encodeURIComponent(item.title);
      const cover=/^https:\/\//.test(item.image)?'<img src="'+escapeHTML(item.image)+'" alt="" referrerpolicy="no-referrer" loading="lazy">':'';
      const date=item.timestamp?new Date(item.timestamp).toLocaleString('en-IN',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST':item.date;
      const label=item.official?'Company post':'Reporting';
      const descriptor=escapeHTML(item.category||'Saved story')+(item.company?' · '+escapeHTML(item.company):'');
      const summary=String(item.summary||'').replace(/\s+/g,' ').trim();
      const intro=summary.match(/^.{40,240}?[.!?](?=\s|$)/)?.[0]||summary;
      const practice=item.question&&/^(engineer|python|fde)\/[a-z]+\/[0-4]$/.test(item.lesson)?
        '<details class="industry-drill"><summary>Interview practice</summary><p>'+escapeHTML(item.question)+'</p><a href="#paths/'+item.lesson+'">Study the concept →</a></details>':'';
      return '<article class="headline"><a class="headline-link" target="_blank" rel="noopener noreferrer" href="'+escapeHTML(item.url)+'"><div class="photo"><span>'+source+'</span>'+cover+'</div><small>'+descriptor+'</small><h3>'+escapeHTML(item.title)+' ↗</h3></a>'+
        '<small>'+source+' · '+label+'<br>'+escapeHTML(date)+'</small><p>'+escapeHTML(home?intro:summary)+'</p>'+practice+
        '<div class="actions"><button data-act="bookmark" data-id="'+escapeHTML(id)+'">'+(saved.bookmarks?.[id]?'Unsave':'Save story')+'</button>'+
        (home?'':'<a target="_blank" rel="noopener noreferrer" href="https://www.reddit.com/search/?q='+query+'">Search Reddit ↗</a><a target="_blank" rel="noopener noreferrer" href="https://x.com/search?q='+query+'&amp;f=live">Search X ↗</a>')+'</div></article>';
    }).join('')+'</div>'+(!visible.length&&!newsBusy&&!newsError?(home?'<p>No qualifying headlines from the past 48 hours. <a href="#news">See the week’s coverage →</a></p>':'<p>No stories match this view yet.</p>'):'')+'</section>';
}
function renderNews() {
  return '<div id="feed">'+newsPanel(80)+'</div><section class="panel"><label for="brief-note">Today’s takeaway · What changed, who is affected and what would you test?</label><textarea rows="4" id="brief-note">'+escapeHTML(saved.briefs[stamp()]||'')+'</textarea></section>';
}
function paintFeed(){
  const container=document.querySelector('#feed');
  if(container)container.innerHTML=newsPanel(tab==='today'?3:80);
}
main.addEventListener('error',e=>{
  if(e.target.matches?.('.photo img'))e.target.remove();
},true);
async function refreshNews(force=false) {
  if(newsBusy)return;
  if(!watchFeed && window.StudyCloud){
    const client=StudyCloud.createClient(newsURL,newsKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'campus-news-read'}});
    let timer;
    watchFeed=client.channel('news-board').on('postgres_changes',{event:'*',schema:'public',table:'tech_editions'},()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>refreshNews(true),1500);
    }).subscribe();
  }
  const now=Date.now();
  if(!force&&now-lastFetch<55000)return;
  if(!force&&saved.feed?.edition && saved.feed.time>=Math.floor(now/900000)*900000&&now-lastFetch<300000){paintFeed();return;}
  newsBusy=true;
  newsError=false;
  lastFetch=now;
  paintFeed();
  try{
    const response=await fetch(newsURL+'/rest/v1/tech_editions?select=source,updated_at,stories',{headers:{apikey:newsKey},cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error();
    const rows=await response.json();
    const incoming=rows.flatMap(row=>row.stories.filter(story=>/^https:\/\//.test(story.url)).map(story=>{
      const timestamp=Date.parse(story.published)||0;
      return {source:row.source,title:plain(story.title),url:story.url,summary:plain(story.summary),
        image:/^https:\/\//.test(story.image)?story.image:null,timestamp,
        date:timestamp?new Date(timestamp).toLocaleDateString('en-IN',{month:'short',day:'numeric',timeZone:'Asia/Kolkata'}):'',
        checked:Date.parse(row.updated_at)};
    }));
    if(!incoming.length)throw Error();
    const history=industryList([...incoming,...(saved.feed?.items||[])]).slice(0,160);
    const items=history.map(({url,source,title,image,summary,timestamp,date,checked})=>({url,source,title,image,summary,timestamp,date,checked}));
    saved.feed={edition:true,time:Math.max(...rows.map(row=>Date.parse(row.updated_at))),items};
    saveProgress();
  }catch{ newsError=true; }
  finally{newsBusy=false;paintFeed();}
}
window.addEventListener('online',()=>refreshNews(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.querySelector('#feed'))refreshNews();});
const deviceName=()=>matchMedia('(pointer:coarse)').matches?'phone':'computer';
function clockState(){return saved.live?.clock||null;}
function setClock(next){saved.live??={};saved.live.clock=next?{...next,by:deviceName(),at:Date.now()}:null;saveProgress();paintClocks(true);}
function focusPanel() {
  const c=clockState();
  return '<div class="focus" data-clock-mini><strong><span class="mini-digits" data-clock-digits>'+(c?clockShown(c):'Focus session')+'</span></strong><div class="actions">'+
    (c?(c.startedAt?'<button data-act="clock-pause">Pause</button>':'<button data-act="clock-resume">Resume</button>')+'<a href="#dashboard">Timer →</a>'
      :'<button data-act="clock-start" data-mode="down" data-min="10">10 min</button><button data-act="clock-start" data-mode="down" data-min="25">25 min</button>')+'</div></div>';
}
function clockPanel(){
  const c=clockState(),running=Boolean(c?.startedAt);
  const todayMinutes=actDays(saved)[actIndia(Date.now())]?.minutes||0;
  const status=!c?'Ready. Choose a mode and press Start.':(running?'Running':'Paused')+(c.mode==='down'?' · '+c.minutes+'-minute focus':' · stopwatch')+' · started on '+(c.by==='phone'?'phone':'computer');
  return '<section class="panel clock-panel" id="study-clock" aria-labelledby="clock-title"><div class="row"><h2 id="clock-title">Study timer</h2>'+syncButton()+'</div>'+
    '<div class="digital'+(running?' running':'')+'" role="timer" aria-live="off" data-clock-digits>'+clockShown(c)+'</div>'+
    '<p class="clock-status" role="status" data-clock-status>'+escapeHTML(status)+'</p>'+
    (c?'<div class="actions clock-actions">'+(running?'<button class="primary" data-act="clock-pause">Pause</button>':'<button class="primary" data-act="clock-resume">Resume</button>')+
      (c.mode==='up'?'<button data-act="clock-save">Stop and save</button>':'')+'<button data-act="clock-reset">Reset without saving</button></div>'
     :'<div class="clock-modes" role="group" aria-label="Timer mode"><button data-act="clock-start" data-mode="up">Stopwatch</button><button data-act="clock-start" data-mode="down" data-min="25">25 min focus</button><button data-act="clock-start" data-mode="down" data-min="50">50 min deep work</button><label class="clock-custom">Custom<input type="number" id="clock-minutes" min="1" max="240" value="15" inputmode="numeric" aria-label="Custom minutes"></label><button data-act="clock-start" data-mode="down" data-custom="1">Start custom</button></div>')+
    '<p class="muted">'+todayMinutes+' focus minutes saved today · '+saved.focus+' in total. Sign in to Cloud sync and the same timer continues on your phone and computer.</p></section>';
}
let clockSignature='';
function paintClocks(force){
  const c=clockState();
  const signature=JSON.stringify(c);
  if(force||signature!==clockSignature){
    clockSignature=signature;
    document.querySelector('#study-clock')?.replaceWith(Object.assign(document.createElement('div'),{innerHTML:clockPanel()}).firstElementChild);
    document.querySelectorAll('[data-clock-mini]').forEach(el=>{el.outerHTML=focusPanel();});
  }
  document.querySelectorAll('[data-clock-digits]').forEach(el=>{el.textContent=c?clockShown(c):el.classList.contains('digital')?'00:00:00':'Focus session';});
}
function updateFocus() {
  const c=clockState();
  if(c?.mode==='down'&&c.startedAt&&clockLeft(c)<=0){
    const minutes=clockFinish(saved,c.minutes);
    saveProgress();
    paintClocks(true);
    const toast=document.createElement('div');
    toast.className='reward';toast.setAttribute('role','status');
    toast.textContent='Focus session saved · '+minutes+' min';
    document.body.append(toast);setTimeout(()=>toast.remove(),2600);
    return;
  }
  paintClocks(false);
}
const clockActions={
  'clock-start':b=>{
    let minutes=Number(b.dataset.min);
    if(b.dataset.custom){minutes=Math.round(Number(document.querySelector('#clock-minutes')?.value));if(!(minutes>=1&&minutes<=240)){document.querySelector('[data-clock-status]').textContent='Enter between 1 and 240 minutes.';return;}}
    setClock({id:Date.now(),mode:b.dataset.mode,minutes:b.dataset.mode==='down'?minutes:0,startedAt:Date.now(),elapsed:0});
    document.querySelector('#study-clock [data-act="clock-pause"]')?.focus();
  },
  'clock-pause':()=>{const c=clockState();if(c?.startedAt){setClock({...c,elapsed:clockElapsed(c),startedAt:null});document.querySelector('#study-clock [data-act="clock-resume"]')?.focus();}},
  'clock-resume':()=>{const c=clockState();if(c&&!c.startedAt){setClock({...c,startedAt:Date.now()});document.querySelector('#study-clock [data-act="clock-pause"]')?.focus();}},
  'clock-save':()=>{const c=clockState();if(!c)return;const m=clockFinish(saved,clockElapsed(c)/60000);saveProgress();paintClocks(true);document.querySelector('[data-clock-status]').textContent=m?'Saved '+m+' focus minutes.':'Under a minute, so nothing was saved.';},
  'clock-reset':()=>{setClock(null);document.querySelector('[data-clock-status]').textContent='Timer cleared. Nothing was saved.';}
};
setInterval(updateFocus,250);
setInterval(()=>{if(document.querySelector('#feed'))refreshNews();},60000);

/* ---------- Skill path (Duolingo-style) ---------- */
let skillCourse='quant',skillPick='',skillRun=null,skillGuide='';
const skillTitle=id=>id.startsWith('daily-')?'Daily challenge':skillLessons[id]?.title||id;
function skillNext(course){
  const open=skillUnlocked(saved.skills,course);
  const ids=Object.fromEntries(skillOrder)[course];
  return ids.find(id=>open.has(id)&&!(saved.skills[id]?.level>0))||ids.find(id=>(saved.skills[id]?.level||0)<skillMaxLevel)||ids[0];
}
function skillPips(level){
  return '<span class="sk-pips" aria-label="Level '+level+' of '+skillMaxLevel+'">'+Array.from({length:skillMaxLevel},(_,i)=>'<i class="'+(i<level?'lit':'')+'"></i>').join('')+'</span>';
}
function skillStart(id){
  const today=actIndia(Date.now());
  const daily=id==='daily';
  const record=saved.skills[daily?'daily-'+today:id];
  const level=Math.min(skillMaxLevel,(record?.level||0)+1);
  const questions=daily?skillDaily(today,saved.skills):skillQuestions(id,today+'|'+(record?.plays||0),level);
  skillRun={id:daily?'daily-'+today:id,title:daily?'Daily challenge':skillLessons[id].title,queue:questions.map(q=>({...q})),total:questions.length,pos:0,pick:null,order:[],checked:false,ok:false,
    missed:new Set(),retried:new Set(),correct:0,combo:0,best:0,start:Date.now(),done:false,ai:'',level};
  go('skills');
}
function skillPathView(){
  const course=skillCourses.find(c=>c.key===skillCourse);
  const open=skillUnlocked(saved.skills,course.key),next=skillNext(course.key);
  const today=actIndia(Date.now()),daily=saved.skills['daily-'+today];
  const totals=skillCourses.map(c=>{const ids=Object.fromEntries(skillOrder)[c.key];return [c,ids.filter(id=>saved.skills[id]?.level>0).length,ids.length];});
  return screenTitle('SKILL PATH','Aptitude, reasoning and English','Short lessons with instant feedback. Every answer shows why, a suggestion and a fresh worked example. Numbers change every day.')+
    '<section class="panel sk-daily"><div><p class="eyebrow">'+icon('flame')+' Daily challenge · '+actDateLabel(today)+'</p><h2>'+(daily?.done?'Done for today · best '+daily.best+'%':'10 mixed questions from your unlocked lessons')+'</h2><p class="muted">New questions every day at midnight India time. Finishing it adds 10 XP once per day.</p></div><button class="primary" data-act="skill-start" data-id="daily">'+(daily?.done?'Practise again':'Start daily challenge')+'</button></section>'+
    '<div class="sk-tabs" role="tablist" aria-label="Courses">'+totals.map(([c,done,all])=>'<button role="tab" data-act="skill-course" data-key="'+c.key+'" aria-selected="'+(c.key===skillCourse)+'" tabindex="'+(c.key===skillCourse?0:-1)+'"><strong>'+c.title+'</strong><small>'+done+' / '+all+' lessons</small></button>').join('')+'</div>'+
    '<div role="tabpanel" aria-label="'+course.title+'">'+course.units.map((unit,ui)=>'<section class="sk-unit"><header class="sk-unit-head"><div><p class="eyebrow">Unit '+(ui+1)+'</p><h2>'+unit.title+'</h2></div><span class="tag">'+unit.lessons.filter(l=>saved.skills[l.id]?.level>0).length+' / '+unit.lessons.length+'</span></header><ol class="sk-path">'+
      unit.lessons.map((l,li)=>{
        const rec=saved.skills[l.id],level=rec?.level||0,locked=!open.has(l.id),current=l.id===next;
        const node='<li class="sk-step sk-x'+(li%4)+'"><button class="sk-node'+(level>=skillMaxLevel?' gold':level?' done':'')+(current?' current':'')+'" data-act="skill-pick" data-id="'+l.id+'" '+(locked?'disabled aria-label="'+escapeHTML(l.title)+', locked. Finish the previous lesson first."':'aria-label="'+escapeHTML(l.title)+', level '+level+' of '+skillMaxLevel+(current?', next lesson':'')+'"')+' aria-expanded="'+(skillPick===l.id)+'">'+icon(locked?'lock':level>=skillMaxLevel?'trophy':level?'check':'zap')+'</button><span class="sk-name">'+escapeHTML(l.title)+(current?'<b>Next</b>':'')+'</span>'+skillPips(level);
        if(skillPick!==l.id)return node+'</li>';
        const sample=skillGuide===l.id?skillQuestions(l.id,'guide',Math.max(1,level))[0]:null;
        return node+'<div class="sk-pop"><h3>'+escapeHTML(l.title)+'</h3><p><strong>Rule.</strong> '+escapeHTML(l.rule)+'</p><p class="muted">'+(level?'Level '+level+' of '+skillMaxLevel+' · best '+(rec.best??0)+'% first-try accuracy':'Not started')+'</p>'+
          '<div class="actions"><button class="primary" data-act="skill-start" data-id="'+l.id+'">'+(level>=skillMaxLevel?'Practise (no XP)':level?'Level up · +10 XP':'Start · +10 XP')+'</button><button data-act="skill-guide" data-id="'+l.id+'" aria-expanded="'+Boolean(sample)+'">Guidebook</button></div>'+
          (sample?'<div class="sk-guide"><p class="eyebrow">Worked example</p>'+(sample.context?'<p class="muted">'+escapeHTML(sample.context)+'</p>':'')+'<p><strong>'+escapeHTML(sample.prompt)+'</strong></p>'+(sample.kind==='order'?'':'<p>Answer: <strong>'+escapeHTML(sample.answer)+'</strong></p>')+'<ol>'+sample.steps.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</ol><p><strong>Suggestion.</strong> '+escapeHTML(sample.tip)+'</p><p><strong>Another example.</strong> '+escapeHTML(sample.example)+'</p></div>':'')+'</div></li>';
      }).join('')+'</ol></section>').join('')+'</div>';
}
function skillLessonView(){
  const run=skillRun;
  if(run.done)return skillResultView();
  const q=run.queue[run.pos];
  const progress=Math.round(run.correct/run.total*100);
  const ready=q.kind==='order'?run.order.length>0:run.pick!=null;
  const body=q.kind==='order'
    ?'<div class="sk-answer" aria-label="Your answer">'+(run.order.length?run.order.map((t,i)=>'<button class="tile" data-act="skill-untile" data-i="'+i+'" '+(run.checked?'disabled':'')+'>'+escapeHTML(q.tiles[t])+'</button>').join(''):'<span class="muted">Tap the tiles below in order.</span>')+'</div>'+
      '<div class="sk-bank'+(q.topic==='Para jumbles'?' sentences':'')+'" aria-label="Word bank">'+q.tiles.map((t,i)=>'<button class="tile" data-act="skill-tile" data-i="'+i+'" '+(run.order.includes(i)||run.checked?'disabled':'')+'>'+escapeHTML(t)+'</button>').join('')+'</div>'
    :'<div class="sk-choices">'+q.choices.map((c,i)=>{
      const cls=run.checked?(c===q.answer?'correct':run.pick===c?'incorrect':''):'';
      return '<button class="sk-choice '+cls+'" data-act="skill-choose" data-i="'+i+'" aria-pressed="'+(run.pick===c)+'" '+(run.checked?'disabled':'')+'><kbd>'+(i+1)+'</kbd>'+escapeHTML(c)+'</button>';}).join('')+'</div>';
  const sheet=run.checked?'<div class="sk-sheet '+(run.ok?'good':'bad')+'" role="status" id="sk-sheet" tabindex="-1"><h2>'+(run.ok?(run.combo>=3?run.combo+' in a row! ':'')+'Correct':'Not quite')+'</h2>'+
    (run.ok?'':'<p>Correct answer: <strong>'+escapeHTML(q.answer)+'</strong></p>')+
    '<div class="sk-explain"><div><h3>Why</h3><ol>'+q.steps.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</ol></div><div><h3>Suggestion</h3><p>'+escapeHTML(q.tip)+'</p><h3>Example</h3><p>'+escapeHTML(q.example)+'</p><h3>Rule</h3><p>'+escapeHTML(q.rule)+'</p></div></div>'+
    '<div class="sk-ai" aria-live="polite">'+run.ai+'</div>'+
    '<div class="actions"><button class="primary" data-act="skill-continue">Continue</button><button data-act="skill-ai">'+icon('brain')+(tutorReady()?' Explain differently (AI)':' Set up AI tutor')+'</button>'+(run.ok?'':'<span class="muted">This question comes back at the end.</span>')+'</div></div>':'';
  return '<section class="sk-lesson" aria-labelledby="sk-q"><div class="sk-top"><button data-act="skill-quit" aria-label="Quit lesson">✕</button><progress max="100" value="'+progress+'" aria-label="Lesson progress '+progress+'%"></progress><span class="sk-combo" aria-label="Correct in a row">'+icon('flame')+run.combo+'</span></div>'+
    '<p class="eyebrow">'+escapeHTML(run.title)+(q.topic!==run.title?' · '+escapeHTML(q.topic):'')+(run.retried.has(q.id)&&run.missed.has(q.id)?' · retry':'')+'</p>'+
    (q.context?'<details class="example" open><summary>Read the passage</summary><p>'+escapeHTML(q.context)+'</p></details>':'')+
    '<h1 class="sk-prompt" id="sk-q" tabindex="-1">'+escapeHTML(q.prompt).replace(/\n/g,'<br>')+'</h1>'+body+
    (run.checked?'':'<div class="sk-foot"><button class="primary" data-act="skill-check" '+(ready?'':'disabled')+'>Check</button><span class="muted">'+(q.kind==='order'?'Tap the tiles in order · Enter checks':'Keys: 1–4 choose · Enter checks')+'</span></div>')+sheet+'</section>';
}
function skillResultView(){
  const run=skillRun,acc=Math.round((run.total-run.missed.size)/run.total*100);
  const secs=Math.round((run.end-run.start)/1000);
  return '<section class="panel sk-result" aria-labelledby="sk-done"><p class="eyebrow">'+icon('trophy')+' Lesson complete</p><h1 id="sk-done" tabindex="-1">'+escapeHTML(run.title)+'</h1>'+
    '<div class="sk-stats"><div><b>'+acc+'%</b><small>first-try accuracy</small></div><div><b>'+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+'</b><small>time</small></div><div><b>'+run.best+'</b><small>best streak</small></div><div class="gold"><b>+'+run.xp+'</b><small>XP '+(run.xp?'earned':'(already earned)')+'</small></div></div>'+
    (run.id.startsWith('daily-')?'':'<p>Level '+(saved.skills[run.id]?.level||0)+' of '+skillMaxLevel+' '+skillPips(saved.skills[run.id]?.level||0)+'</p>')+
    (run.missed.size?'<h2>Review your misses</h2><ul class="sk-misses">'+run.queue.filter((q,i,a)=>run.missed.has(q.id)&&a.findIndex(x=>x.id===q.id)===i).map(q=>'<li><strong>'+escapeHTML(q.prompt.split('\n').pop())+'</strong><br>Answer: '+escapeHTML(q.answer)+'<br><span class="muted">'+escapeHTML(q.tip)+'</span></li>').join('')+'</ul><p class="muted">Replay this lesson tomorrow to practise the same methods with new numbers.</p>':'<p>Every answer was right on the first try.</p>')+
    '<div class="actions"><button class="primary" data-act="skill-exit">Continue path</button><button data-act="skill-start" data-id="'+(run.id.startsWith('daily-')?'daily':run.id)+'">Practise again</button></div></section>';
}
function renderSkills(){return skillRun?skillLessonView():skillPathView();}
function skillPaint(focus){
  render();
  const target=focus==='sheet'?document.querySelector('#sk-sheet [data-act="skill-continue"]'):focus==='prompt'?document.querySelector('#sk-q'):focus==='done'?document.querySelector('#sk-done'):null;
  target?.focus({preventScroll:focus!=='sheet'});
  if(focus==='sheet')document.querySelector('#sk-sheet')?.scrollIntoView({block:'nearest',behavior:motionOK()?'smooth':'auto'});
}
function skillFinish(){
  const run=skillRun;
  run.done=true;run.end=Date.now();
  const acc=Math.round((run.total-run.missed.size)/run.total*100);
  const old=saved.skills[run.id];
  if(run.id.startsWith('daily-')){
    run.xp=old?.done?0:10;
    saved.skills[run.id]={done:true,best:Math.max(acc,old?.best||0),at:Date.now()};
  }else{
    const level=Math.min(skillMaxLevel,(old?.level||0)+1);
    run.xp=(level-(old?.level||0))*10;
    saved.skills[run.id]={level,best:Math.max(acc,old?.best||0),plays:(old?.plays||0)+1,at:Date.now()};
  }
  actAdd(saved,run.id.startsWith('daily-')?'daily':'skill',run.id,run.title+' · '+acc+'% first try',{acc});
  saveProgress();
}
const skillActions={
  'skill-course':b=>{skillCourse=b.dataset.key;skillPick='';skillGuide='';render();document.querySelector('.sk-tabs [aria-selected="true"]')?.focus();},
  'skill-pick':b=>{skillPick=skillPick===b.dataset.id?'':b.dataset.id;skillGuide='';render();document.querySelector('[data-act="skill-pick"][data-id="'+b.dataset.id+'"]')?.focus();},
  'skill-guide':b=>{skillGuide=skillGuide===b.dataset.id?'':b.dataset.id;render();document.querySelector('[data-act="skill-guide"]')?.focus();},
  'skill-start':b=>{skillStart(b.dataset.id);skillPaint('prompt');},
  'skill-quit':()=>{skillRun=null;render();},
  'skill-exit':()=>{skillRun=null;skillPick='';render();},
  'skill-choose':b=>{const q=skillRun.queue[skillRun.pos];skillRun.pick=q.choices[Number(b.dataset.i)];render();document.querySelector('.sk-choice[aria-pressed="true"]')?.focus();},
  'skill-tile':b=>{skillRun.order.push(Number(b.dataset.i));render();(document.querySelector('.sk-bank .tile:not(:disabled)')||document.querySelector('[data-act="skill-check"]'))?.focus();},
  'skill-untile':b=>{skillRun.order.splice(Number(b.dataset.i),1);render();document.querySelector('.sk-bank .tile:not(:disabled)')?.focus();},
  'skill-check':()=>{
    const run=skillRun,q=run.queue[run.pos];
    if(run.checked)return;
    const response=q.kind==='order'?run.order.map(i=>q.tiles[i]):run.pick;
    if(response==null||(Array.isArray(response)&&!response.length))return;
    run.checked=true;run.ok=skillCheck(q,response);
    if(run.ok){run.correct++;run.combo++;run.best=Math.max(run.best,run.combo);}
    else{run.combo=0;run.missed.add(q.id);if(!run.retried.has(q.id)){run.retried.add(q.id);run.queue.push({...q});}else run.correct++;}
    skillPaint('sheet');
  },
  'skill-continue':()=>{
    const run=skillRun;
    run.pos++;run.pick=null;run.order=[];run.checked=false;run.ai='';
    if(run.pos>=run.queue.length){skillFinish();skillPaint('done');}
    else skillPaint('prompt');
  },
  'skill-ai':async b=>{
    if(!tutorReady()){document.querySelector('#ai-dialog').showModal();return;}
    const run=skillRun,q=run.queue[run.pos],box=document.querySelector('.sk-ai');
    b.disabled=true;box.innerHTML='<p class="muted">Asking your AI tutor…</p>';
    const prompt='Topic: '+q.topic+'\n'+(q.context?'Passage: '+q.context+'\n':'')+'Question: '+q.prompt+'\n'+(q.choices?'Options: '+q.choices.join(' | ')+'\n':'')+'Correct answer: '+q.answer+'\nStudent answered: '+(q.kind==='order'?run.order.map(i=>q.tiles[i]).join(' '):run.pick)+'\nTextbook explanation: '+q.steps.join(' ')+'\nExplain it a different way so the student understands.';
    try{const {text,provider}=await tutorAsk(tutorSystem,prompt);run.ai='<div class="ai-answer"><p class="eyebrow">AI tutor · '+escapeHTML(provider)+'</p>'+escapeHTML(text).replace(/\n/g,'<br>')+'</div>';}
    catch(error){run.ai='<p class="muted">AI tutor unavailable ('+escapeHTML(error.message)+'). The built-in explanation above still applies. Change providers with the AI tutor button.</p>';}
    if(skillRun===run&&document.querySelector('.sk-ai')){document.querySelector('.sk-ai').innerHTML=run.ai;b.disabled=false;}
  }
};
function skillTodayPanel(){
  const today=actIndia(Date.now()),daily=saved.skills['daily-'+today];
  return '<section class="panel sk-today"><div class="row"><h2>Skill path</h2><a href="#skills">Open path →</a></div><p class="muted">Five-minute lessons with step-by-step explanations.</p><div class="sk-today-list">'+
    skillCourses.map(c=>{const id=skillNext(c.key);return '<button data-act="skill-start" data-id="'+id+'"><small>'+c.title+'</small><strong>'+escapeHTML(skillTitle(id))+'</strong>'+skillPips(saved.skills[id]?.level||0)+'</button>';}).join('')+
    '<button data-act="skill-start" data-id="daily" class="'+(daily?.done?'':'primary')+'"><small>Daily challenge</small><strong>'+(daily?.done?'✓ Done · '+daily.best+'%':'10 fresh questions')+'</strong></button></div></section>';
}
const pathKeys=Object.keys(tracks);
function roadCount(stage){
  return stage.lessons.filter((_,i)=>saved.studied['road-'+stage.id+'-'+i]).length;
}
function roadComplete(s){
  return roadCount(s)===s.lessons.length && saved.studied['gate-'+s.id];
}
function roadList(track){return roadStages.filter(s=>s.track===track);}
function roadNext(track){
  const list=roadList(track);
  return list.find(s=>!roadComplete(s))||list.at(-1);
}
function roadStats(track){
  const list=roadList(track);
  return meter(tab==='paths'?'Lessons studied':tracks[track][0],list.reduce((n,s)=>n+roadCount(s),0),list.length*5)+
    '<small>'+list.filter(roadComplete).length+' / '+list.length+' stages cleared · 5 lessons + checkpoint per stage</small>';
}
function roadDashboard(){
  return '<section class="panel"><h2>Engineering paths</h2><div class="road-metrics">'+pathKeys.map(t=>'<div>'+roadStats(t)+'<p><a href="#paths/'+t+'">Open path →</a></p></div>').join('')+'</div></section>';
}
function roadDaily(){
  const stage=roadStages.find(s=>!roadComplete(s));
  if(!stage)return '<a href="#paths">Review engineering paths →</a>';
  const i=stage.lessons.findIndex((_,i)=>!saved.studied['road-'+stage.id+'-'+i]);
  return '<p><a class="text-link" href="#paths/'+stage.track+'/'+stage.id+'">'+tracks[stage.track][0]+' · '+escapeHTML(stage.lessons[i]?.[0]||'Stage checkpoint')+' →</a></p>';
}
function roadQuiz(s){
  const [prompt,...choices]=s.check;
  const passed=!!saved.studied['gate-'+s.id];
  const order=[1,2,3];
  const shift=(roadStages.indexOf(s)*7+1)%3;
  order.push(...order.splice(0,shift));
  return '<h3>Checkpoint</h3><p>'+escapeHTML(prompt)+'</p><div class="choices">'+order.map(i=>'<button data-act="road-check" data-stage="'+s.id+'" data-choice="'+i+'">'+escapeHTML(choices[i-1])+'</button>').join('')+
    '</div><p class="checkpoint" role="status">'+(passed?'✓ Passed earlier. Try again from memory.':'Choose one answer. You can retry.')+'</p>';
}
function roadCatalog(track,s){
  return roadList(track).map((step,i)=>'<a class="road-step" href="#paths/'+track+'/'+step.id+'" '+(s===step?'aria-current="step"':'')+'><b>'+ (roadComplete(step)?'✓':String(i+1).padStart(2,'0'))+'</b><span>'+escapeHTML(step.title)+'</span><small>'+roadCount(step)+'/5</small></a>').join('');
}
function roadStepLesson(s,i,open){
  const [title,why,code,trap,exercise,answer]=s.lessons[i];
  const key='road-'+s.id+'-'+i;
  const done=!!saved.studied[key];
  return '<details class="chapter road-unit" '+(open?'open':'')+'><summary><span class="ordinal">'+(done?'✓':i+1)+'</span>'+escapeHTML(title)+'</summary>'+
    '<p>'+escapeHTML(why)+'</p><h3>Trace the example</h3><pre>'+escapeHTML(code)+'</pre>'+studyAdvice(trap,exercise)+
    '<details><summary>Compare your answer</summary><p>'+escapeHTML(answer)+'</p></details>'+
    notebook(key)+'<div class="actions"><button data-act="road-done" aria-pressed="'+done+'" data-stage="'+s.id+'" data-i="'+i+'">'+(done?'✓ Studied':'Mark studied')+'</button>'+
    '<button data-act="road-listen" data-stage="'+s.id+'" data-i="'+i+'">▶ Listen</button><button data-act="road-stop">Stop</button></div><small role="status"></small></details>';
}
function roadLab(s){
  const lab=roadLabs[s.id];
  if(!lab)return '';
  const [name,title,instruction,body]=lab;
  return '<section class="road-lab"><p class="eyebrow">Python lab · '+name+'.py</p><h3>'+title+'</h3><p>'+escapeHTML(instruction)+'</p><div class="actions"><button data-act="road-download" data-stage="'+s.id+'">Download .py ↓</button></div><pre>python '+name+'.py</pre><details><summary>Read the complete program</summary><pre>'+escapeHTML(body)+'</pre></details></section>';
}
function renderPaths(){
  const [,requested,id,target]=location.hash.split('/');
  const track=pathKeys.includes(requested)?requested:'python';
  const list=roadList(track);
  const s=list.find(x=>x.id===id)||roadNext(track);
  const idx=list.indexOf(s);
  const first=s.lessons.findIndex((_,i)=>!saved.studied['road-'+s.id+'-'+i]);
  const stageRef=track==='fde'?'Employer role example':'Reference guide';
  const references=[[stageRef,s.source],...(s.id==='agents'?[['Local chat API','https://docs.ollama.com/api/chat'],['Download evidence.py in the retrieval lab','#paths/python/rag/lab']]:[]),...resources('technical',s.video).filter(([,url])=>url.includes('youtube.com')).slice(0,3)];
  const employers=track==='engineer'?[['AI skills outline','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-102'],['Inference engineering in India','https://www.amazon.jobs/en-gb/jobs/10586505/software-development-engineer-alexa-llm-inference-capacity-efficiency']]:
    track==='fde'?[['Bengaluru FDE example',roadList('fde')[1].source],['New-grad example in Seoul',roadList('fde')[0].source]]:[['NumPy basics','https://numpy.org/doc/stable/user/absolute_beginners.html'],['Pipeline automation',mlOps]];
  return screenTitle('Engineering paths','Python to production','One shared foundation, then choose your role. Study at your own pace alongside the placement calendar.')+
    '<div class="road-tabs">'+pathKeys.map(t=>'<a href="#paths/'+t+'" '+(t===track?'aria-current="page"':'')+'>'+tracks[t][0]+'</a>').join('')+'</div>'+
    '<section class="panel road-intro"><div><p class="eyebrow">'+(track==='python'?'Shared foundation':'Specialization · after Python → GenAI')+'</p><h2>'+tracks[track][0]+'</h2><p>'+tracks[track][1]+'</p><a class="text-link" href="#paths/'+track+'/'+s.id+'/'+(first<0?'check':first)+'">'+(first<0?'Open checkpoint':'Start lesson '+(first+1))+' →</a></div><div id="road-stats">'+roadStats(track)+'</div></section>'+
    '<details class="panel"><summary>Project brief, pacing and sources</summary><p>'+tracks[track][2]+'</p><p>Plan one lesson per full study day, then a build and review session each week. This suggests 13 weeks for the shared path and 3 more per specialization. Use event days for rest. Stretch project weeks when needed.</p><p>Use Python 3.10+ in a virtual environment. For scientific examples install numpy, pandas and scikit-learn. Neural examples use PyTorch. Some traces are formulas or fragments. Downloadable labs are complete local scripts.</p><p>'+employers.map(pair=>externalLink(...pair)).join(' · ')+'</p><p>Role examples illustrate skills. Locations, hiring status and experience requirements vary.</p></details>'+
    '<div class="road-layout"><aside class="panel road-map"><details '+(window.innerWidth>900?'open':'')+'><summary>Stage map · '+list.length+'</summary><div id="road-list">'+roadCatalog(track,s)+'</div></details>'+
    '<details><summary>Find any lesson</summary><input type="search" id="road-search" placeholder="Try LoRA, scope or SQL" aria-label="Search engineering lessons"><div id="road-results"></div></details>'+
    '<details><summary>All Python labs · 7</summary>'+roadStages.filter(x=>roadLabs[x.id]).map(x=>'<p><a href="#paths/'+x.track+'/'+x.id+'/lab">'+roadLabs[x.id][1]+'</a></p>').join('')+'</details></aside>'+
    '<section class="panel road-study"><p class="eyebrow">Stage '+(idx+1)+' of '+list.length+'</p><h2>'+escapeHTML(s.title)+'</h2><p>'+escapeHTML(s.goal)+'</p>'+
    s.lessons.map((_,i)=>roadStepLesson(s,i,/^[0-4]$/.test(target)?i===Number(target):i===first)).join('')+roadLab(s)+
    '<h3>Read and watch</h3><p class="muted">Related videos from the study library, Telugu first where available.</p><ul class="resource">'+references.map(pair=>'<li>'+externalLink(...pair)+'</li>').join('')+'</ul>'+
    roadQuiz(s)+'<p id="road-status" role="status">'+roadStatus(s)+'</p><div class="actions">'+(idx?'<a href="#paths/'+track+'/'+list[idx-1].id+'">← Previous</a>':'')+
    (idx+1<list.length?'<a href="#paths/'+track+'/'+list[idx+1].id+'">Next stage →</a>':track==='python'?'<a href="#paths/engineer">AI Engineer →</a><a href="#paths/fde">FDE →</a>':'<a href="#careers">Application prep →</a>')+'</div></section></div>';
}
function roadStatus(s){
  return roadComplete(s)?'✓ Stage cleared':roadCount(s)+' of 5 studied · '+(saved.studied['gate-'+s.id]?'Checkpoint passed':'Checkpoint pending');
}
function roadUpdate(s){
  saveProgress();
  document.querySelector('#road-stats').innerHTML=roadStats(s.track);
  document.querySelector('#road-list').innerHTML=roadCatalog(s.track,s);
  document.querySelector('#road-status').textContent=roadStatus(s);
  const jump=document.querySelector('.road-intro a');
  const next=s.lessons.findIndex((_,i)=>!saved.studied['road-'+s.id+'-'+i]);
  jump.href='#paths/'+s.track+'/'+s.id+'/'+(next<0?'check':next);
  jump.textContent=next<0?'Open checkpoint':'Start lesson '+(next+1)+' →';
  if(location.hash.split('/').length<3)history.replaceState(null,'','#paths/'+s.track+'/'+s.id);
}
const pathActions={
  'road-check':b=>{
    const s=roadStages.find(x=>x.id===b.dataset.stage);
    const ok=b.dataset.choice==='1';
    if(ok)saved.studied['gate-'+s.id]=true;
    b.parentElement.nextElementSibling.textContent=(ok?'✓ Correct. ':'Try again. ')+s.check[4];
    roadUpdate(s);
  },
  'road-done':b=>{
    const s=roadStages.find(x=>x.id===b.dataset.stage);
    const key='road-'+s.id+'-'+b.dataset.i;
    const done=saved.studied[key]=!saved.studied[key];
    b.setAttribute('aria-pressed',String(done));
    b.textContent=done?'✓ Studied':'Mark studied';
    b.closest('.road-unit').querySelector('.ordinal').textContent=done?'✓':Number(b.dataset.i)+1;
    roadUpdate(s);
  },
  'road-download':b=>{
    const [name,,,code]=roadLabs[b.dataset.stage];
    saveExampleFile(name+'.py',code);
  },
  'road-stop':()=>stopAudio(),
  'road-listen':b=>{
    stopAudio();
    const msg=b.parentElement.nextElementSibling;
    if(!window.speechSynthesis){msg.textContent='Speech unavailable on this device.';return;}
    const [title,idea,,trap,question]=roadStages.find(x=>x.id===b.dataset.stage).lessons[b.dataset.i];
    const u=new SpeechSynthesisUtterance([title,idea,trap,question].join('. '));
    u.lang='en-IN';u.rate=0.9;
    u.onstart=()=>msg.textContent='Reading the explanation…';
    u.onend=()=>msg.textContent='';
    u.onerror=()=>msg.textContent='Stopped or voice unavailable.';
    window.speechSynthesis.speak(u);
  }
};

// Career quests use permanent first wins and a separate clock for spaced recall.
const careerRole=()=>Object.hasOwn(careerRoutes,saved.careerPrefs.role)?saved.careerPrefs.role:'placement';
const questOrder=()=>careerRoutes[careerRole()][1].split(' ');
const questPicks={placement:['problem_solving_basic','sql_intermediate','java_basic'],engineer:['python','ai','agents'],fde:['sql_intermediate','cloud-computing-fundamentals','agents']};
const questEarned=()=>freeCredentials.filter(c=>saved.credentials[c.id]?.earned);
const missionLinks=id=>freeCredentials.filter(c=>c.mission===id);
const missionProgress=id=>missionsById[id].steps.filter((_,i)=>saved.buildTasks[id+'-'+i]).length;
const questRoute=(id,i)=>'#quests/'+id+'/'+i;
function questChip(id){
 return '<span class="q-pips" aria-label="'+questScore(saved,id)+' of 3 solved">'+missionsById[id].checks.map((_,i)=>'<i class="'+(saved.questWins[id+'-'+i]?'lit':'')+'"></i>').join('')+'</span>';
}
function questPrompt(home=false){
 const next=questNext(saved,questOrder(),stamp());
 const m=missionsById[next.id];
 return '<section class="panel q-prompt"><div><p class="eyebrow">'+(home?'Optional · 2 min':'Career quests · '+questXP(saved)+' XP')+'</p><h2>'+m.name+'</h2><p>'+m.skill+' · '+(next.due?next.due+' due for recall':questScore(saved,next.id)===3?'Practice again':'Check '+(next.i+1)+' of 3')+'</p></div><div class="actions"><a href="'+questRoute(next.id,next.i)+'">Play →</a><a href="#quests/certificates">'+questEarned().length+' / '+freeCredentials.length+' credentials earned</a></div></section>';
}
function questMap(){
 const ids=questOrder(), next=questNext(saved,ids,stamp());
 const m=missionsById[next.id];
 const solved=ids.filter(id=>questScore(saved,id)===3).length;
 const built=ids.filter(id=>missionProgress(id)===3).length;
 return '<section class="panel q-feature"><div class="q-flex"><span class="eyebrow">'+(next.due?'Recall · '+next.due+' due':'Next challenge')+'</span><span class="q-gold">'+icon('zap')+questXP(saved)+' quest XP</span></div><h2>'+m.name+'</h2><p>'+m.brief+'</p><a class="q-go" href="'+questRoute(next.id,next.i)+'">'+(next.due?'Review now':solved===ids.length?'Replay':'Start check '+(next.i+1))+' '+icon('arrow-right')+'</a>'+
 '<div class="q-stats"><span><b>'+solved+' / 12</b> Missions solved</span><span><b>'+built+' / 12</b> Builds logged</span><span><b>'+questEarned().length+' / 12</b> Awards logged</span></div></section>'+
 '<h2>Skill map</h2><p class="muted">Play in any order. Each first solve earns 10 XP. Recall it after 1, 3 and then 7 days. Missed checks come back first.</p><div class="q-map">'+ids.map((id,n)=>{
  const m=missionsById[id],first=m.checks.findIndex((_,i)=>!saved.questWins[id+'-'+i]);
  return '<a class="q-tile '+(id===next.id?'current':'')+'" href="'+questRoute(id,first<0?0:first)+'"><div class="q-flex"><span class="q-number">'+(first<0?icon('trophy'):String(n+1).padStart(2,'0'))+'</span>'+questChip(id)+'</div><small>'+m.skill+'</small><strong>'+m.name+'</strong><small>'+questScore(saved,id)+' of 3 solved · '+missionProgress(id)+' of 3 build steps</small></a>';
 }).join('')+'</div>';
}
function questStudy(ref){
 const unit=units.find(u=>u.id===ref);
 if(unit)return '<button data-act="unit" data-unit="'+unit.id+'">'+(saved.studied[ref]?'✓ ':'')+escapeHTML(unit.title)+'</button>';
 const [kind,idx,slug]=ref.split('/');
 const stage=roadStages.find(s=>s.id===slug);
 const [label,done]=stage?[stage.title,roadComplete(stage)]:kind==='#coding'?[labs[idx][0],saved.passed[idx]]:[arithmetic[idx][0],saved.studied['quantPath'+idx]];
 return '<a href="'+ref+'">'+(done?'✓ ':'')+escapeHTML(label)+' →</a>';
}
let questFeedback=null;
function missionView(id,i){
 const m=missionsById[id], key=id+'-'+i;
 const [question,answers,correct,explanation]=m.checks[i];
 const feedback=questFeedback?.key===key?questFeedback:null;
 const next=questNext(saved,questOrder(),stamp());
 const replay=next.id===id&&next.i===i;
 const follow=feedback?.correct?replay?'#quests':questRoute(next.id,next.i):questRoute(id,i);
 const due=saved.questReviews[key]?.due-stamp();
 const certs=missionLinks(id);
 return '<div class="q-mission"><p class="eyebrow">'+m.skill+' · '+questScore(saved,id)+' / 3 solved</p><h1>'+m.name+'</h1><p>'+m.brief+'</p>'+
 '<div class="q-columns"><section class="panel q-play"><div class="q-tabs">'+m.checks.map((_,j)=>'<a href="'+questRoute(id,j)+'" '+(i===j?'aria-current="step"':'')+'>'+(saved.questWins[id+'-'+j]?'✓ ':'')+'Check '+(j+1)+'</a>').join('')+'</div>'+
 '<h2 tabindex="-1" id="quest-question">'+escapeHTML(question)+'</h2><div class="q-answers">'+answers.split('|').map((text,j)=>'<button data-act="quest-answer" data-id="'+id+'" data-i="'+i+'" data-j="'+j+'" '+(feedback?'disabled':'')+' class="'+(feedback?(j===correct?'right':j===feedback.j?'wrong':''):'')+'"><b>'+String.fromCharCode(65+j)+'</b> '+escapeHTML(text)+(feedback?(j===correct?' ✓':j===feedback.j?' ✕':''):'')+'</button>').join('')+'</div>'+
 (feedback?'<div class="q-result" role="status" tabindex="-1"><strong>'+(feedback.correct?(feedback.xp?'Correct · +10 XP':'Correct · replay'):'Try again · no XP lost')+'</strong><p>'+escapeHTML(explanation)+'</p>'+(feedback.correct?'<p class="muted">Recall in '+due+' day'+(due===1?'':'s')+'.</p>'+(questScore(saved,id)===3?'<p><strong>All three checks solved.</strong></p><p><button data-act="show-build">Open project · '+m.build+' ↓</button></p>':'')+'<a class="q-go" href="'+follow+'">'+(replay?'Skill map':'Next · '+missionsById[next.id].skill)+' →</a>':'<button data-act="quest-again">Try this check again</button>')+'</div>':'<p class="muted">'+(saved.questWins[key]?'Already solved · replay for recall':'First solve · +10 XP')+'</p>')+
 '</section><aside><section class="panel"><h2>Study the idea</h2><div class="q-study">'+m.study.map(questStudy).join('')+'</div><p class="muted">Return with Back to practise.</p></section>'+
 (certs.length?'<section class="panel"><h2>Free credentials</h2>'+certs.map(c=>'<p><a href="#quests/certificates/'+c.id+'">'+c.provider+' · '+c.title+' →</a></p>').join('')+'</section>':'')+'</aside></div>'+
 '<section class="panel q-build" tabindex="-1"><p class="eyebrow">Portfolio mission · '+missionProgress(id)+' / 3</p><h2>'+m.build+'</h2>'+m.steps.map((step,j)=>'<label><input type="checkbox" data-build="'+id+'-'+j+'" '+(saved.buildTasks[id+'-'+j]?'checked':'')+'><span>'+step+'</span></label>').join('')+
 '<h3>Interview follow-up</h3><p>'+m.ask+'</p>'+notebook('build-'+id)+'<p class="muted">Log your own demo link and measured result here. Keep course solutions private where required.</p><button data-act="brief-export" data-id="'+id+'">Download project brief & notes (.md)</button></section></div>';
}
function credentialCard(c){
 const val=saved.credentials[c.id]||{};
 const status=val.earned?'Earned':val.started?'In progress':'Explore';
 const m=missionsById[c.mission];
 return '<a class="q-tile" href="#quests/certificates/'+c.id+'"><div class="q-flex"><small>'+c.provider+'</small><span class="tag">'+status+'</span></div><strong>'+c.title+'</strong><small>'+c.kind+' · '+c.duration+'</small><span class="q-foot">'+m.skill+' →</span></a>';
}
function credentialDirectory(){
 const picks=questPicks[careerRole()];
 const all=freeCredentials.filter(c=>!picks.includes(c.id));
 const current=freeCredentials.filter(c=>saved.credentials[c.id]?.started&&!saved.credentials[c.id]?.earned);
 return '<p>Pick one credential that fits a vacancy and pair it with a working demo. Provider pages list a no-fee route. Check current terms before you start. External sites require internet.</p>'+
 (current.length?'<div class="panel"><h2>In progress</h2>'+current.map(c=>'<p><a href="#quests/certificates/'+c.id+'">'+c.title+' →</a></p>').join('')+'</div>':'')+
 '<h2>Top picks for '+careerRoutes[careerRole()][0]+'</h2><div class="q-map">'+picks.map(id=>credentialCard(freeCredentials.find(c=>c.id===id))).join('')+'</div>'+
 '<h2>More free options</h2><div class="q-map">'+all.map(credentialCard).join('')+'</div>';
}
function credentialDetail(c){
 const v=saved.credentials[c.id]||{},link=proofURL(v.url),m=missionsById[c.mission];
 return '<article><p class="eyebrow">'+c.provider+' · '+c.kind+'</p><h1>'+c.title+'</h1><p>'+c.duration+' · Free credential route</p><div class="q-columns"><div><section class="panel q-feature"><h2>Why choose it?</h2><p>'+c.fit+'</p><h3>What the provider requires</h3><p>'+c.criteria+'</p><div class="actions">'+externalLink('Open provider',c.start)+(c.start===c.terms?'':externalLink(c.id==='agents'?'Final challenge':'Check terms',c.terms))+'</div></section>'+
 '<section class="panel"><p class="eyebrow">Companion project · optional</p><h2>'+m.build+'</h2><p>'+m.steps[0]+'</p>'+meter('Practice checks',questScore(saved,c.mission),3)+meter('Build steps',missionProgress(c.mission),3)+'<a href="#quests/'+c.mission+'">Open mission & interview prompt →</a></section></div>'+
 '<section class="panel q-record"><h2>My record</h2><p class="muted">Only the provider can issue an award. Your record is self-reported and gives no XP.</p>'+
 '<button data-act="cred-track" data-id="'+c.id+'" aria-pressed="'+Boolean(v.started||v.earned)+'" '+(v.earned?'disabled':'')+'>'+(v.earned?'Earned ✓':v.started?'Tracking · stop tracking':'Start tracking')+'</button>'+
 '<label>Public proof URL<input id="q-url" type="url" placeholder="https://…" value="'+escapeHTML(v.url||'')+'" maxlength="1000"></label><label>Issue month (optional)<input id="q-month" type="month" max="'+new Date((stamp())*86400000).toISOString().slice(0,7)+'" value="'+escapeHTML(v.month||'')+'"></label>'+
 '<p class="muted">Use the public link issued by the provider. Never paste a login link or a private token. Records follow your progress sync settings.</p>'+
 '<div class="actions"><button class="primary" data-act="cred-save" data-id="'+c.id+'">'+(v.earned?'Update record':'Save as earned')+'</button>'+(v.earned?'<button data-act="cred-remove" data-id="'+c.id+'">Undo earned</button>':'')+'</div><p id="q-alert" role="status"></p>'+(v.earned&&link?externalLink('View proof',link):'')+'</section></div></article>';
}
function questPortfolio(){
 const records=questEarned(),builds=questOrder().filter(id=>missionProgress(id)||saved.studyNotes['build-'+id]);
 const report=resumeText(saved.credentials);
 return '<section class="panel"><p class="eyebrow">Self-reported · '+records.length+' earned</p><h2>Résumé draft</h2><p>Keep one or two relevant credentials. Open each public link in a signed-out window before applying. The app checks URL format only.</p>'+
 (report?'<pre class="q-report">'+escapeHTML(report)+'</pre><button data-act="cred-export">Download .txt</button>'+records.map(c=>'<p><a href="#quests/certificates/'+c.id+'">Edit '+c.title+' →</a></p>').join(''):'<a href="#quests/certificates">Explore free credentials →</a>')+
 '</section><section class="panel"><h2>Project notebook</h2><p>For each project, state the problem, your contribution, a measured result and a limitation. Include a link to the demo.</p>'+
 (builds.length?builds.map(id=>'<h3><a href="#quests/'+id+'">'+missionsById[id].build+' · '+missionProgress(id)+' / 3</a></h3><p class="q-report">'+escapeHTML(saved.studyNotes['build-'+id]||'Add your interview answer in the mission.')+'</p>').join(''):'<a href="#quests">Pick your first build →</a>')+'</section>';
}
function renderQuests(){
 const [,section,target]=location.hash.split('/');
 const mission=Object.hasOwn(missionsById,section),cert=section==='certificates'&&freeCredentials.find(c=>c.id===target);
 const area=section==='certificates'?section:section==='portfolio'?section:'map';
 const tabs='<div class="q-tabs q-nav">'+[['map','Skill map'],['certificates','Free credentials'],['portfolio','My résumé']].map(([id,label])=>'<a href="#quests'+(id==='map'?'':'/'+id)+'" '+(area===id?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</div>';
 if(cert)return tabs+credentialDetail(cert);
 if(mission){
  const i=missionsById[section].checks.findIndex((_,j)=>!saved.questWins[section+'-'+j]);
  return tabs+missionView(section,/^[012]$/.test(target)?Number(target):Math.max(0,i));
 }
 return screenTitle('Career quests',area==='map'?'Level up your skills':area==='certificates'?'Free credentials':'My résumé','')+tabs+
 (area==='portfolio'?questPortfolio():'<div class="actions q-role" role="group" aria-label="Role priorities">'+Object.entries(careerRoutes).map(([id,[name]])=>'<button data-act="quest-role" data-role="'+id+'" aria-pressed="'+(careerRole()===id)+'">'+name+'</button>').join('')+'</div>'+(area==='certificates'?credentialDirectory():questMap()));
}
function downloadCareerFile(name,content){
 const file=new Blob([content+'\n'],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const careerActions={
 'show-build':()=>{const target=main.querySelector('.q-build');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});},
 'brief-export':b=>downloadCareerFile('project-'+b.dataset.id+'.md',buildBrief(b.dataset.id,saved)),
 'quest-role':b=>{saved.careerPrefs.role=b.dataset.role;saveProgress();render();main.querySelector('[data-role="'+careerRole()+'"]').focus({preventScroll:true});},
 'quest-answer':b=>{
  const {id,i,j}=b.dataset;
  const result=markQuest(saved,id,Number(i),Number(j),stamp());
  questFeedback={...result,key:id+'-'+i,j:Number(j)};
  saveProgress();
  if(location.hash.split('/').length===2)history.replaceState(null,'',questRoute(id,i));
  render();
  main.querySelector('.q-result')?.focus();
 },
 'quest-again':()=>{questFeedback=null;render();main.querySelector('#quest-question')?.focus();},
 'cred-track':b=>{
  const id=b.dataset.id,v=saved.credentials[id]||{};
  saved.credentials[id]={...v,started:!v.started};saveProgress();
  b.textContent=v.started?'Start tracking':'Tracking · stop tracking';
  b.setAttribute('aria-pressed',String(!v.started));
 },
 'cred-save':b=>{
  const url=proofURL(main.querySelector('#q-url').value),input=main.querySelector('#q-month'),month=input.value;
  const status=main.querySelector('#q-alert');
  if(!url){status.textContent='Enter a public HTTPS link without sign-in details.';return;}
  if(!input.validity.valid||month&&(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month>input.max)){status.textContent='Use a past or current issue month.';return;}
  saved.credentials[b.dataset.id]={started:true,earned:true,url,month};saveProgress();render();
  main.querySelector('#q-alert').textContent=storageIssue?'Device storage full. Record may be lost.':'Added to My résumé.';
 },
 'cred-remove':b=>{saved.credentials[b.dataset.id]={started:true};saveProgress();render();},
 'cred-export':()=>downloadCareerFile('credentials.txt',resumeText(saved.credentials))
};

const renderers = { skills:renderSkills, quests:renderQuests, paths:renderPaths, math:renderMath, course:renderCourse, dashboard:renderDashboard, news:renderNews, coding:renderCoding, ai:renderAI, today:renderToday, plan:renderPlan, library:renderLibrary, practice:renderPractice, careers:renderCareers };

function tick() {
  const timer = document.querySelector('#timer');
  if (!timer || !deadline || qIndex>=quiz.length) return;
  const seconds = Math.max(0, Math.ceil((deadline-Date.now())/1000));
  timer.textContent = String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  if (seconds===0) {
    finishQuiz();
    render();
  }
}

function stopAudio() {
  document.querySelector('#lesson-audio')?.pause();
  window.speechSynthesis?.cancel();
}
function render() {
  stopAudio();
  clearInterval(clockId);
  main.innerHTML = playerBar()+renderers[tab]() + '<p id="storage-issue" role="status" '+(storageIssue?'':'hidden')+'>This browser could not save your progress.</p><footer>Campus to Code <span>'+syncButton()+'</span></footer>';
  if (tab==='practice' && deadline && qIndex<quiz.length) {
    clockId = setInterval(tick, 300);
    tick();
  }
  updateFocus();
  const hm=document.querySelector('.hm-scroll');if(hm)hm.scrollLeft=hm.scrollWidth;
  if(document.querySelector('#feed'))refreshNews();
  if(tab==='coding')codingShelf();
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash==='#'+tab) {
      a.setAttribute('aria-current','page');
      if (a.parentElement.scrollWidth>a.parentElement.clientWidth) {
        a.parentElement.scrollLeft=a.offsetLeft-a.parentElement.offsetLeft-12;
      }
    }
    else a.removeAttribute('aria-current');
  });
  updateRail();
}
function go(next) {
  if (location.hash==='#'+next) { render(); window.scrollTo(0,0); }
  else location.hash = next;
}
let enterTimer;
function onHash() {
  questFeedback=null;
  const [hash,chapterIndex] = location.hash.slice(1).split('/');
  if(hash==='coding'&&/^\d+$/.test(chapterIndex)&&labs[Number(chapterIndex)])labIndex=Number(chapterIndex);
  if (hash==='session' && tab==='today') {
    document.querySelector('#session')?.scrollIntoView({ block:'start', behavior:'smooth' });
    return;
  }
  stopAudio();
  tab = Object.hasOwn(renderers,hash) ? hash : 'today';
  render();
  window.scrollTo(0,0);
  // Animate only page changes, never the repaints that realtime sync triggers.
  main.classList.remove('enter');void main.offsetWidth;main.classList.add('enter');
  clearTimeout(enterTimer);enterTimer=setTimeout(()=>main.classList.remove('enter'),900);
  if(hash==='paths'){
    const target=location.hash.split('/')[3];
    const el=target==='check'?document.querySelector('.road-study .choices'):target==='lab'?document.querySelector('.road-lab'):/^[0-4]$/.test(target)?document.querySelectorAll('.road-unit')[Number(target)]:null;
    if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'start'});}
    else if(location.hash.split('/')[2])document.querySelector('.road-study')?.scrollIntoView({block:'start'});
  }
  if((hash==='ai'||hash==='math') && /^\d+$/.test(chapterIndex)){
    const item=document.querySelectorAll('.chapter')[Number(chapterIndex)];
    if(item){ item.open=true;item.scrollIntoView({block:'start'}); }
  }
  if (hash==='session') document.querySelector('#session')?.scrollIntoView({ block:'start' });
}
function resetDay(index) {
  day = Math.min(plan.length-1, Math.max(0,index));
  phase = plan[day].phase;
  flashIndex = 0;
  flashOpen = false;
  reviewOnly = false;
  startQuiz('daily');
}

async function speak(language) {
  const status = document.querySelector('#voice-status');
  const player = document.querySelector('#lesson-audio');
  window.speechSynthesis?.cancel();
  const clip=language+'-'+topicKey+'-'+topicIndex+'.mp3';
  player.src = globalThis.studyRecordings?.[clip] || './audio/'+clip;
  player.hidden = false;
  try {
    await player.play();
    status.textContent = language==='te' ? 'Playing the Telugu summary.' : 'Playing the English lesson.';
  } catch (error) {
    if (error.name==='AbortError' || !player.isConnected) return;
    player.hidden = true;
    speakDevice(language, status);
  }
}
function speakDevice(language, status) {
  if (!('speechSynthesis' in window)) {
    status.textContent = 'This browser has no read-aloud support. Use the lesson transcript.';
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const lesson = strands[topicKey].items[topicIndex];
  const text = language==='te' ? telugu[topicKey]?.[topicIndex] : lesson.title+'. '+lesson.note+' Worked example. '+lesson.example;
  const voice = synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(language));
  if (language==='te' && !voice) {
    status.textContent = 'A Telugu device voice is required. Open the Telugu summary below or use a linked video.';
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = language==='te' ? 'te-IN' : 'en-IN';
  utterance.rate = 0.88;
  utterance.onend = () => { status.textContent = 'Playback complete.'; };
  utterance.onerror = () => { status.textContent = 'Audio stopped or is unavailable. The transcript is above.'; };
  status.textContent = 'Playing lesson summary…';
  synth.speak(utterance);
}

const actions = {
  ...pathActions,...coachActions,...careerActions,...clockActions,...skillActions,
  'open-cloud':()=>document.querySelector('#cloud').showModal(),
  chapter:b=>{
    const id=b.dataset.id;
    const done=saved.studied[id]=!saved.studied[id];
    if(done)actAdd(saved,'study',id,b.closest('.chapter')?.querySelector('summary')?.textContent.replace(/^\s*[✓\d]+\s*/,'').trim()||'Workshop chapter');else actRemove(saved,'study',id);
    b.setAttribute('aria-pressed',String(done));
    b.textContent=done?'✓ Studied':'Mark studied';
    b.closest('.chapter').querySelector('.ordinal').textContent=done?'✓':b.dataset.num.padStart(2,'0');
    const ai=tab==='ai';
    b.closest('.panel').querySelector('.meter').outerHTML=pathMeter(ai?'ml':'quantPath',ai?learningPath:arithmetic);
    saveProgress();
  },
  'browse-course':()=>go('course'),
  unit:b=>{currentUnit=units.find(u=>u.id===b.dataset.unit);go('course');},
  subject:b=>{currentUnit=courses[b.dataset.key][0];go('course');},
  'unit-test':b=>{startQuiz(b.dataset.test);go('practice');},
  'unit-done':b=>{
    const id=currentUnit.id;
    saved.studied[id]=!saved.studied[id];
    if(saved.studied[id])actAdd(saved,'study',id,currentUnit.title);else actRemove(saved,'study',id);
    saveProgress();
    render();
  },
  'unit-rate':b=>{
    const id=currentUnit.id;
    const last=saved.review[id];
    const level=b.dataset.good==='1'?Math.min(4,(last?.level||0)+1):0;
    const days=[1,3,7,14,30][level];
    saved.review[id]={level,due:stamp()+days};
    saveProgress();
    document.querySelector('#unit-feedback').textContent='Review in '+days+' day'+(days===1?'':'s');
    b.closest('details').open=false;
  },
  'read-unit':()=>{
    const info=document.querySelector('#unit-speech');
    if(!window.speechSynthesis){info.textContent='Read-aloud is unavailable on this device.';return;}
    stopAudio();
    const speech=new SpeechSynthesisUtterance(currentUnit.method+' '+currentUnit.worked);
    speech.lang='en-IN';
    speech.rate=.9;
    speech.onerror=()=>{info.textContent='Playback stopped or device voice unavailable.';};
    speech.onend=()=>{info.textContent='Playback complete.';};
    info.textContent='Reading this lesson…';
    window.speechSynthesis.speak(speech);
  },
  'stop-unit':()=>stopAudio(),
  'show-cards':()=>document.querySelector('#review').scrollIntoView({block:'start'}),
  period: b=>{ resetDay(day+Number(b.dataset.step)); render(); },
  studied: b=>{
    const key=topicKey+topicIndex;
    saved.studied[key]=!saved.studied[key];
    if(saved.studied[key])actAdd(saved,'study',key,strands[topicKey].items[topicIndex].title);else actRemove(saved,'study',key);
    b.setAttribute('aria-pressed',String(saved.studied[key]));
    b.textContent=saved.studied[key]?'✓ Studied':'Mark studied';
    saveProgress();
  },
  'news-filter':b=>{filterNews=b.dataset.filter;paintFeed();},
  bookmark:b=>{
    saved.bookmarks??={};
    const key=b.dataset.id;
    saved.bookmarks[key]=saved.bookmarks[key]?null:industryList(saved.feed.items).find(item=>encodeURIComponent(item.url)===key);
    saveProgress();
    paintFeed();
  },
  'fetch-news':()=>refreshNews(true),
  'open-lab':b=>go('coding/'+b.dataset.index),
  lab:b=>go('coding/'+b.dataset.index),
  'trace-step':b=>{
    const box=b.closest('.trace-frame');
    box.innerHTML=traceFrame(labIndex,Number(b.dataset.step));
    box.querySelector('button.primary').focus({preventScroll:true});
  },
  'language-download':b=>{
    const key=b.dataset.key;
    saveExampleFile({Java:'Demo.java',Python:'demo.py',C:'demo.c'}[key],languageLabs[key][b.dataset.index].body);
  },
  'download-program':()=>saveExampleFile(labs[labIndex][0].toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.py',runnableProgram(labIndex)),
  'check-code':()=>{
    const values=partsFor(labs[labIndex]);
    const fields=[...main.querySelectorAll('[data-blank]')];
    const normalize=value=>value.trim().replace(/\s+/g,' ');
    const missing=[];
    fields.forEach((field,i)=>{
      const ok=normalize(field.value)===normalize(values[field.dataset.blank]);
      field.setAttribute('aria-invalid',String(!ok));
      if(!ok)missing.push(i+1);
    });
    document.querySelector('#code-result').textContent=missing.length?'Revisit expression '+missing.join(' and ')+'. Compare the pseudocode or reveal the solution.':'Both expressions match. Try the edge cases next.';
    if(!missing.length){
      if(!saved.passed[labIndex])actAdd(saved,'lab',labIndex,labs[labIndex][0]);
      saved.passed[labIndex]=true;
      saveProgress();
      main.querySelector('.lab-picker').outerHTML=labChooser();
    }
  },
  day: b => { resetDay(day+Number(b.dataset.step)); render(); },
  'jump-today': () => { resetDay(todayIndex()); render(); },
  'next-study': () => { const next=plan.find(d=>d.i>day && d.mode!=='rest'); if(next){resetDay(next.i);render();} },
  'open-day': b => { resetDay(Number(b.dataset.index)); go('today'); },
  phase: b => { phase=Number(b.dataset.index); render(); },
  lesson: b => { window.speechSynthesis?.cancel(); topicKey=b.dataset.track; topicIndex=Number(b.dataset.index); go('library'); },
  filter: b => { window.speechSynthesis?.cancel(); topicKey=b.dataset.track; topicIndex=0; render(); },
  flip: () => flipCard(),
  'next-card': () => { flashIndex++; flashOpen=false; render(); document.querySelector('#flash-card')?.focus({preventScroll:true}); },
  'toggle-review': () => { reviewOnly=!reviewOnly; flashIndex=0; flashOpen=false; render(); },
  rate: b => rateCard(b.dataset.card,b.dataset.know==='yes'),
  complete: () => { const date=plan[day].date; saved.completed[date]=!saved.completed[date]; saveProgress(); render();
    if(saved.completed[date]){
      const toast=document.createElement('div');
      toast.className='reward';
      toast.setAttribute('role','status');
      toast.textContent='Quest completed  ·  +40 XP';
      document.body.append(toast);
      setTimeout(()=>toast.remove(),2600);
    } },
  'start-practice': () => { startQuiz('daily'); go('practice'); },
  quiz: b => { startQuiz(b.dataset.mode); render(); },
  retry: () => { startQuiz(quizMode,quizRound+1); render(); },
  answer: b => {
    if(answer || qIndex>=quiz.length) return;
    answer=b.dataset.choice;
    const {question,explanation,answer:key}=quiz[qIndex];
    quizResults.push({question,explanation,quick:quickId(quiz[qIndex]),correct:answer===key,unitId:quiz[qIndex].unitId});
    recordDrill(quiz[qIndex],answer===key);
    if(quiz[qIndex].unitId && answer!==key){
      saved.review[quiz[qIndex].unitId]={level:0,due:stamp()};
    }
    saveProgress();
    render();
    document.querySelector('[data-act="next-question"]')?.focus();
  },
  'next-question': () => {
    if (!answer) return;
    if (qIndex===quiz.length-1) finishQuiz();
    else { qIndex++; answer=''; }
    render();
    document.querySelector('.choices button')?.focus();
  },
  listen: b => speak(b.dataset.lang),
  'stop-audio': () => {
    stopAudio();
    document.querySelector('#voice-status').textContent='Audio stopped.';
  },
};
main.addEventListener('click', event => {
  const button = event.target.closest('button[data-act]');
  if (button && !button.disabled) actions[button.dataset.act]?.(button);
});
main.addEventListener('input', event => {
  const input=event.target;
  if(input.id==='lab-search'){
    const q=input.value.toLowerCase().trim();
    let found=false;
    main.querySelectorAll('#lab-list section').forEach(group=>{
      const buttons=[...group.querySelectorAll('button')];
      buttons.forEach(b=>{
        const i=Number(b.dataset.index);
        b.hidden=![labs[i][0],programGuides[i].group,labs[i][1]].join(' ').toLowerCase().includes(q);
      });
      group.hidden=buttons.every(b=>b.hidden);
      if(!group.hidden)found=true;
    });
    main.querySelector('#lab-empty').hidden=found===true;
    return;
  }
  if(input.id==='quick-find'){
    const term=input.value.toLowerCase().trim();
    let count=0;
    main.querySelectorAll('.quick-row').forEach((row,i)=>{
      row.hidden=!quickRules[i].join(' ').toLowerCase().includes(term);
      if(!row.hidden)count++;
    });
    main.querySelector('#quick-count').textContent=count+' matching methods';
    return;
  }
  if(input.id==='road-search'){
    const q=input.value.trim().toLowerCase();
    const matches=roadStages.flatMap(s=>s.lessons.map(([label,idea],i)=>({s,label,idea,i}))).filter(x=>[x.s.title,x.label,x.idea].join(' ').toLowerCase().includes(q));
    document.querySelector('#road-results').innerHTML=q?matches.map(({s,label,i})=>'<p><a href="#paths/'+s.track+'/'+s.id+'/'+i+'">'+escapeHTML(label)+'</a></p>').join('')||'<p>No matching lessons.</p>':'';
    return;
  }
  if(input.dataset.build){
    saved.buildTasks[input.dataset.build]=input.checked;saveProgress();
    const id=input.dataset.build.split('-')[0];
    main.querySelector('.q-build .eyebrow').textContent='Portfolio mission · '+missionProgress(id)+' / 3';
    return;
  }
  if(input.dataset.note){saved.studyNotes[input.dataset.note]=input.value;saveProgress();return;}
  if(input.id==='unit-search'){
    const q=input.value.toLowerCase().trim();
    const results=q?units.filter(u=>[u.title,u.subject,u.method].join(' ').toLowerCase().includes(q)):courses[currentUnit.subject];
    document.querySelector('#unit-list').innerHTML=results.map(unitButton).join('')||'<p>Try another topic.</p>';
  }
  if(input.dataset.goal){saved.goals[input.dataset.goal]=input.checked;saveProgress();}
  if(input.dataset.task){
    saved.tasks[plan[day].date+'-'+input.dataset.task]=input.checked;
    const checks=main.querySelectorAll('[data-task]');
    const count=Array.from(checks).filter(box=>box.checked).length;
    document.querySelector('#quest-count').textContent=count+' / '+checks.length+' done';
    saveProgress();
  }
  if(input.id==='brief-note'){saved.briefs[stamp()]=input.value;saveProgress();}
  if(input.dataset.blank){
    saved.drafts[labIndex]??=[];
    saved.drafts[labIndex][input.dataset.blank]=input.value;
    saveProgress();
  }
  if (event.target.id==='english-note') {
    saved.notes[plan[day].date]=event.target.value;
    saveProgress();
  }
  if (event.target.id==='topic-search') {
    const search=event.target.value.trim().toLowerCase();
    const matches=strands[topicKey].items.flatMap((item,i)=>item.title.toLowerCase().includes(search)?[topicButton(topicKey,i)]:[]);
    document.querySelector('#topic-results').innerHTML=matches.join('')||'<p>No matching topics in this track.</p>';
  }
});
main.addEventListener('click',event=>{
  const card=event.target.closest('#flash-card');
  if(card&&!card.dataset.dragged)flipCard();
  delete card?.dataset.dragged;
  const cell=event.target.closest('.hm-cell[data-date]');
  if(cell)selectDay(cell.dataset.date);
});
main.addEventListener('keydown',event=>{
  const t=event.target;
  if(t.id==='flash-card'){
    if(event.key===' '||event.key==='Enter'){event.preventDefault();flipCard();}
    else if(flashOpen&&(event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();rateCard(t.dataset.card,event.key==='ArrowRight');}
    return;
  }
  if(t.matches?.('.hm-cell[data-date]')){
    const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7}[event.key];
    if(step){
      event.preventDefault();
      const date=new Date(Date.parse(t.dataset.date)+step*86400000).toISOString().slice(0,10);
      const next=document.querySelector('.hm-cell[data-date="'+date+'"]');
      if(next){selectDay(date);next.focus();next.scrollIntoView({block:'nearest',inline:'nearest'});}
    }
    return;
  }
  if(t.matches?.('.sk-tabs [role="tab"]')&&(event.key==='ArrowRight'||event.key==='ArrowLeft')){
    const tabs=[...document.querySelectorAll('.sk-tabs [role="tab"]')],i=tabs.indexOf(t);
    tabs[(i+(event.key==='ArrowRight'?1:tabs.length-1))%tabs.length].click();
    return;
  }
  if(tab==='skills'&&skillRun&&!skillRun.done&&!t.matches?.('input,textarea,select')){
    const q=skillRun.queue[skillRun.pos];
    if(!skillRun.checked&&q.kind==='choice'&&/^[1-4]$/.test(event.key)&&q.choices[Number(event.key)-1]){event.preventDefault();actions['skill-choose']({dataset:{i:String(Number(event.key)-1)}});}
    else if(event.key==='Enter'&&!t.matches?.('button')){event.preventDefault();actions[skillRun.checked?'skill-continue':'skill-check']();}
  }
});
// Swipe the flipped card: right = got it, left = again tomorrow.
let drag=null;
main.addEventListener('pointerdown',event=>{
  const card=event.target.closest('#flash-card');
  if(!card||event.button>0)return;
  drag={card,x:event.clientX,y:event.clientY,dx:0};
});
main.addEventListener('pointermove',event=>{
  if(!drag)return;
  drag.dx=event.clientX-drag.x;
  if(Math.abs(drag.dx)<8||Math.abs(event.clientY-drag.y)>Math.abs(drag.dx))return;
  drag.card.dataset.dragged='1';
  drag.card.classList.add('dragging');
  drag.card.style.transform='translateX('+drag.dx+'px) rotate('+drag.dx/22+'deg)'+(flashOpen?' rotateY(180deg)':'');
  drag.card.dataset.lean=drag.dx>40?'yes':drag.dx<-40?'no':'';
});
const endDrag=()=>{
  if(!drag)return;
  const {card,dx}=drag;drag=null;
  card.classList.remove('dragging');
  delete card.dataset.lean;
  if(card.dataset.dragged&&Math.abs(dx)>90&&flashOpen){rateCard(card.dataset.card,dx>0);return;}
  card.style.transform='';
  if(card.dataset.dragged&&Math.abs(dx)>90&&!flashOpen){const help=document.querySelector('#flash-help');if(help)help.textContent='Flip the card first, then swipe to rate it.';}
};
main.addEventListener('pointerup',endDrag);
main.addEventListener('pointercancel',endDrag);
window.addEventListener('hashchange', onHash);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt=event; });
async function installApp(){
  if (installPrompt) { await installPrompt.prompt(); installPrompt=undefined; }
  else document.querySelector('#install-dialog').showModal();
}
document.querySelectorAll('#install,[data-install]').forEach(b=>b.addEventListener('click',installApp));
if ('serviceWorker' in navigator && isSecureContext && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
onHash();

document.querySelector('#cloud-open').onclick=()=>document.querySelector('#cloud').showModal();
const sectionsPanel=document.querySelector('#all-sections');
const sectionToggles=[...document.querySelectorAll('[data-sections-toggle]')];
function setSections(open,returnFocus){
  sectionsPanel.hidden=!open;
  document.body.classList.toggle('sections-open',open);
  sectionToggles.forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if(open)sectionsPanel.querySelector('a[aria-current=page]')?.focus()||sectionsPanel.querySelector('a')?.focus();
  else if(returnFocus)returnFocus.focus();
}
sectionToggles.forEach(b=>b.addEventListener('click',()=>setSections(sectionsPanel.hidden,b)));
sectionsPanel.addEventListener('click',e=>{if(e.target.closest('a'))setSections(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sectionsPanel.hidden){const back=sectionToggles.find(b=>b.offsetParent);setSections(false,back);}});
document.addEventListener('click',e=>{if(!sectionsPanel.hidden&&!e.target.closest('#all-sections,[data-sections-toggle]'))setSections(false);});
window.addEventListener('hashchange',()=>{if(!sectionsPanel.hidden)setSections(false);});
const authForm=document.querySelector('#cloud-form');
function authMode(mode){
  const up=mode==='register';
  document.querySelectorAll('[data-auth]').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.auth===mode)));
  const submit=document.querySelector('#cloud-submit');
  submit.value=mode;submit.textContent=up?'Create account':'Sign in';
  authForm.elements.password.autocomplete=up?'new-password':'current-password';
  document.querySelector('#auth-note').textContent=up?'Create one account and use it on every device. Your streak, notes, timer and lessons stay the same on your phone and laptop.':'One account keeps your streak, notes, timer and lessons the same on your phone and laptop. Signing in merges this device’s progress into it.';
}
document.querySelectorAll('[data-auth]').forEach(t=>t.addEventListener('click',()=>authMode(t.dataset.auth)));
document.querySelector('.auth-tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const next=document.querySelector('[data-auth][aria-selected=false]');authMode(next.dataset.auth);next.focus();}});
const aiDialog=document.querySelector('#ai-dialog');
function paintTutorButton(){const b=document.querySelector('#ai-open');b.dataset.ready=String(tutorReady());b.setAttribute('aria-label','AI tutor settings, '+(tutorReady()?'provider configured':'not configured'));}
setupTutor(aiDialog,paintTutorButton);paintTutorButton();
document.querySelector('#ai-open').onclick=()=>aiDialog.showModal();
recordChange=setupSync(saved,saveProgress,()=>{
  if(document.activeElement.matches('input,textarea') || document.querySelector('audio:not([hidden])'))return;
  if(tab!=='practice')render();
},paintSync);
let lastDate=stamp();
setInterval(()=>{
  if(lastDate===stamp())return;
  lastDate=stamp();
  if(tab==='today' && !document.activeElement.matches('input,textarea')){
    resetDay(todayIndex());
    render();
  }
},30000);
