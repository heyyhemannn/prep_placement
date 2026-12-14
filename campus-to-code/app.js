import {setupSync} from './sync.js';
import { labs, partsFor } from './labs.js';
import { plan, phases, strands, resources, roles } from './plan.js';
import { quizFor, telugu } from './practice.js';

const main = document.querySelector('main');
const defaults = () => ({ completed:{}, tasks:{}, goals:{}, passed:{}, drafts:{}, studied:{}, history:{}, briefs:{}, focus:0, review:{}, notes:{}, scores:{}, xp:0, log:[] });
const stateKey = 'campus-to-code-v1';
function readProgress() {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(stateKey) || '{}') }; }
  catch { return defaults(); }
}
const saved = readProgress();
let storageIssue = false;
const formatter = new Intl.DateTimeFormat('en-IN', { dateStyle:'full', timeZone:'Asia/Kolkata' });
const indiaDate = new Intl.DateTimeFormat('en-CA', { dateStyle:'short', timeZone:'Asia/Kolkata' });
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
function saveProgress() {
  recordChange?.();
  try { localStorage.setItem(stateKey, JSON.stringify(saved)); }
  catch { storageIssue = true; }
  updateRail();
  const issue = document.querySelector('#storage-issue');
  if (issue) issue.hidden = !storageIssue;
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const dateLabel = date => formatter.format(new Date(date + 'T12:00:00Z'));
const badge = track => ({ quant:'Quant', logic:'Reasoning', technical:'Technical', english:'English' })[track];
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
  if (d.mode === 'light') return cards.slice(0,2);
  if (d.mode === 'rest') return cards.filter(([track, i]) => saved.review[track+'-'+i]?.due <= stamp());
  return cards;
}
function dueDeck() {
  return Object.entries(saved.review).filter(([, record]) => record.due <= stamp()).map(([id]) => {
    const [track, index] = id.split('-');
    return [track, Number(index)];
  }).filter(([track, index]) => strands[track]?.items[index]);
}
let reviewOnly = false;

function screenTitle(kicker, title, intro) {
  return '<header class="page-head"><p class="eyebrow">'+kicker+'</p><h1>'+title+'</h1><p>'+intro+'</p></header>';
}
function flashcards() {
  const deck = reviewOnly ? dueDeck() : getDeck();
  if (!deck.length) return '<div class="panel"><h2>Flashcards</h2><p>No cards are due. Open the library to read any topic.</p><a class="text-link" href="#library">Browse lessons →</a></div>';
  flashIndex %= deck.length;
  const [track, index] = deck[flashIndex];
  const card = strands[track].items[index];
  return '<section class="panel flash" aria-label="Flashcards"><div class="row"><h2>'+(reviewOnly ? 'Due for review' : 'Flashcards')+'</h2><span class="tag">'+(flashIndex+1)+' / '+deck.length+'</span></div><p class="eyebrow">'+badge(track)+'</p><p class="question">'+escapeHTML(flashOpen ? card.back : card.front)+'</p>'+
    (flashOpen ? '<div class="actions"><button data-act="rate" data-card="'+track+'-'+index+'" data-know="no">Again tomorrow</button><button class="primary" data-act="rate" data-card="'+track+'-'+index+'" data-know="yes">Got it</button></div>' : '<button data-act="flip" class="primary">Reveal answer</button>')+
    '<div class="actions"><button data-act="next-card">Next card →</button>'+(reviewOnly || dueDeck().length ? '<button data-act="toggle-review">'+(reviewOnly ? 'Daily deck' : 'Review due ('+dueDeck().length+')')+'</button>' : '')+'</div></section>';
}
function topicButton(track, index) {
  return '<button class="topic" data-act="lesson" data-track="'+track+'" data-index="'+index+'"><span>'+escapeHTML(strands[track].items[index].title)+'</span><span aria-hidden="true">↗</span></button>';
}
function linkedLab(i) {
  const lab={1:1,2:1,3:3,6:0,7:4,8:5,9:2,10:6,13:7}[i];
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
  const points=saved.xp+finished*40+labsDone*25;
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
  return '<section class="panel"><div class="row"><h2>Achievement shelf</h2><span class="tag">Level '+level+'</span></div><p>'+points+' XP collected · '+(200-points%200)+' XP to level '+(level+1)+'</p><div class="medals">'+medals.map(([symbol,title,n,goal,unit])=>'<div class="'+(n>=goal?'won':'')+'">'+icon(symbol)+'<strong>'+title+'</strong><small>'+Math.min(n,goal)+' / '+goal+' '+unit+'</small></div>').join('')+'</div><p class="muted">Earn 40 XP per study day, 25 per guided lab and 10 for each new correct answer in your best quiz scores.</p></section>';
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
function renderToday(){
  const d=plan[day];
  const rest=d.mode==='rest';
  const focus=rest?'Rest day':d.mode==='light'?'Light review':strands.technical.items[d.tech].title;
  return '<div class="date-bar"><span>'+dateLabel(d.date)+'</span><div class="actions"><button data-act="day" data-step="-1" aria-label="Previous day" '+(!day?'disabled':'')+'>‹</button><button data-act="jump-today">Today</button><button data-act="day" data-step="1" aria-label="Next day" '+(day===89?'disabled':'')+'>›</button></div></div>'+
    '<header class="hero"><div class="hero-copy"><p class="eyebrow">'+icon('flag')+' Day '+(day+1)+' / 90 · '+d.event+'</p><h1>'+escapeHTML(focus)+'</h1><p class="pace">'+icon('clock')+(rest?'Recharge for the next quest':d.minutes+' min · '+phases[d.phase][1])+'</p><a class="hero-action" href="'+(rest?'#plan':'#session')+'">'+(rest?'View plan':saved.completed[d.date]?'Review session':'Start quest')+icon('arrow-right')+'</a></div></header>'+
    weekPath(d)+'<div id="session" class="columns quest-grid">'+(rest?'<section class="panel"><h2>Enjoy '+d.event+'</h2><p>Your streak is protected.</p><button data-act="next-study">Next study day →</button></section>':missions(d))+
    '<div id="review">'+flashcards()+(rest?'':'<section class="panel timer">'+focusPanel()+'<p class="muted">'+sessionPace(d)+'</p></section>')+'<div id="feed">'+newsPanel(3)+'</div></div></div>';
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
    '<article class="panel lesson"><p class="eyebrow">'+escapeHTML(strands[topicKey].label)+'</p><h2>'+escapeHTML(lesson.title)+'</h2><p>'+escapeHTML(lesson.note)+'</p><h3>Worked example</h3><p class="example">'+escapeHTML(lesson.example)+'</p>'+
      '<div class="actions"><button class="primary" data-act="listen" data-lang="en">▶ Listen in English</button>'+(te?'<button data-act="listen" data-lang="te">▶ తెలుగు సారాంశం</button>':'')+'<button data-act="stop-audio">Stop audio</button></div><audio id="lesson-audio" controls hidden preload="none" aria-label="Lesson recording"></audio><p id="voice-status" role="status" class="muted">English recordings are available for every lesson. Telugu recordings cover aptitude and reasoning.</p>'+
      (te ? '<details><summary>తెలుగు సారాంశం</summary><p lang="te">'+te+'</p></details>' : '')+
      '<details><summary>Try a flashcard</summary><p>'+escapeHTML(lesson.front)+'</p><details><summary>Reveal answer</summary><p>'+escapeHTML(lesson.back)+'</p></details></details>'+
      (topicKey==='technical'?'<h3>Apply it</h3><p>'+escapeHTML(plan.find(d=>d.tech===topicIndex).task)+'</p>'+linkedLab(topicIndex):'')+
      '<button data-act="studied" aria-pressed="'+Boolean(saved.studied[topicKey+topicIndex])+'">'+(saved.studied[topicKey+topicIndex]?'✓ Studied':'Mark studied')+'</button><h3>Watch and read</h3><p class="muted">Topic videos are selected from Telugu, Hindi and English results, with Telugu first where available. Video titles come from YouTube.</p><ul class="resource">'+resources(topicKey,topicIndex).map(([label,url])=>'<li><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+' ↗</a></li>').join('')+'</ul></article></div>';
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
  quiz = mode === 'daily' ? quizFor(plan[day], round) : buildMock(mode);
  qIndex = 0;
  answer = '';
  quizResults = [];
  deadline = mode === 'daily' ? 0 : Date.now() + (mode==='tcs' ? 480000 : 600000);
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
  const header = screenTitle('APTITUDE ARCADE','Practice arena','Solve first, then use the explanation to check your method.');
  const buttons = '<div class="filters"><button data-act="quiz" data-mode="daily" aria-pressed="'+(quizMode==='daily')+'">Daily story quest</button><button data-act="quiz" data-mode="deloitte" aria-pressed="'+(quizMode==='deloitte')+'">Deloitte-style sprint</button><button data-act="quiz" data-mode="tcs" aria-pressed="'+(quizMode==='tcs')+'">TCS-style sprint</button></div>';
  if (!quiz) startQuiz('daily');
  const log = saved.log.length ? '<details class="panel error-log"><summary>Recent mistakes ('+saved.log.length+')</summary>'+saved.log.slice(0,10).map(x=>'<p><strong>'+escapeHTML(x.question)+'</strong><br>'+escapeHTML(x.explanation)+'</p>').join('')+'</details>' : '';
  const examNote = quizMode === 'daily' ? 'Daily quest · '+escapeHTML(dateLabel(plan[day].date)) : 'Original mini-drill. These shortened questions are for practice.';
  if (qIndex >= quiz.length) {
    const count = quizResults.filter(r=>r.correct).length;
    return header+buttons+'<section class="panel quiz"><p class="eyebrow">ROUND COMPLETE</p><h2>'+count+' / '+quiz.length+' correct</h2><p>Your best score for this quest earns up to 10 XP per correct answer.</p>'+
      quizResults.map(x=>'<p><strong>'+(x.correct?'✓ ':'↻ ')+escapeHTML(x.question)+'</strong><br>'+escapeHTML(x.explanation)+'</p>').join('')+
      '<button class="primary" data-act="retry">'+(quizMode==='daily' ? 'Try a bonus round' : 'Restart sprint')+'</button></section>'+log;
  }
  const item = quiz[qIndex];
  const correct = answer && answer === item.answer;
  return header+buttons+'<section class="panel quiz"><div class="row"><span class="tag">Question '+(qIndex+1)+' / '+quiz.length+'</span><span id="timer"></span></div><p class="muted">'+examNote+'</p>'+
    '<h2 class="question">'+escapeHTML(item.question)+'</h2><div class="choices">'+item.choices.map(choice=>'<button data-act="answer" data-choice="'+escapeHTML(choice)+'" '+(answer?'disabled':'')+' class="'+(answer && choice===item.answer ? 'correct' : answer===choice ? 'incorrect' : '')+'">'+escapeHTML(choice)+'</button>').join('')+'</div>'+
    (answer ? '<div role="status" class="checkpoint"><strong>'+(correct?'Correct · 10 potential XP':'Try this method')+'</strong><p>'+escapeHTML(item.explanation)+'</p></div><button class="primary" data-act="next-question">'+(qIndex===quiz.length-1?'See result':'Next question →')+'</button>' : '')+'</section>'+log;
}
function renderCareers() {
  return screenTitle('FRESHER ROADMAP','From study to applications','Build a shared foundation and use one finished project to show what you can do.')+
  '<section class="panel"><h2>Placement assessment references</h2><p><strong>Deloitte NLA.</strong> Use your pasted engineering syllabus to practice verbal, aptitude, technical fundamentals and coding. Treat its 90-minute format, counts and navigation rules as a preparation estimate. Verify your invitation.</p><p><strong>TCS NQT hiring.</strong> TCS’s earlier All India hiring notice uses 75 minutes Foundation and 115 minutes Advanced, including 90 minutes Advanced Coding. The linked notice covered 2024–26 batches. A TCS iON scorecard product and an employer hiring drive can have different requirements.</p><div class="actions"><a class="text-link" href="https://www.deloitte.com/ui/en/careers/careers.html" target="_blank" rel="noopener noreferrer">Deloitte USI careers ↗</a><a class="text-link" href="https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring" target="_blank" rel="noopener noreferrer">TCS hiring notice ↗</a></div></section>'+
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
function renderDashboard() {
  const week=Math.floor(day/7);
  const month=plan[day].date.slice(0,7);
  const span=plan.slice(week*7,week*7+7);
  const tries=Object.values(saved.history);
  const totals=tries.reduce((a,v)=>[a[0]+v.correct,a[1]+v.total],[0,0]);
  const next=plan.find(d=>d.mode!=='rest'&&!saved.completed[d.date]);
  const weak=Object.entries(saved.review).filter(([,v])=>v.level===0).map(([id])=>id.split('-'));
  return screenTitle('Study dashboard','Your progress','Viewing targets for '+dateLabel(plan[day].date)+'. Select a day below to change the reporting period.')+
    '<div class="actions period"><button data-act="period" data-step="-7" '+(day===0?'disabled':'')+'>← Previous week</button><button data-act="jump-today">Today</button><button data-act="period" data-step="7" '+(day===89?'disabled':'')+'>Next week →</button></div>'+
    '<div class="role-grid">'+goalBlock('Week '+(week+1)+' · '+span[0].date.slice(5)+' to '+span.at(-1).date.slice(5),span,targets[week],'week'+week)+
    goalBlock(new Date(month+'-01').toLocaleDateString('en-IN',{month:'long',year:'numeric'}),plan.filter(d=>d.date.startsWith(month)),months[month],month)+'</div>'+
    awards()+'<section class="panel"><h2>Study calendar</h2><p>Green marks a completed session. Stripes mark rest days.</p><div class="calendar">'+plan.map(d=>'<button title="'+dateLabel(d.date)+'" aria-label="'+dateLabel(d.date)+'" data-act="open-day" data-index="'+d.i+'" class="'+(d.mode==='rest'?'rest':saved.completed[d.date]?'done':'')+'" aria-current="'+(day===d.i?'date':'false')+'">'+Number(d.date.slice(-2))+'</button>').join('')+'</div></section>'+
    '<div class="columns"><section class="panel"><h2>Topics studied</h2>'+Object.entries(strands).map(([key,group])=>meter(group.label,group.items.filter((_,i)=>saved.studied[key+i]).length,group.items.length)).join('')+
    meter('Guided Python labs',labs.filter((_,i)=>saved.passed[i]).length,labs.length)+
    '<p>Mark a lesson studied after explaining its example. Lab progress counts completed expression checks.</p></section>'+
    '<section class="panel"><h2>Practice results</h2>'+meter('Correct answers',...totals)+'<p>'+tries.length+' rounds recorded · '+saved.xp+' XP · '+dueDeck().length+' cards due</p>'+
    '<p>'+saved.focus+' completed focus minutes</p><h3>First review level</h3>'+weak.slice(0,4).map(([key,i])=>topicButton(key,Number(i))).join('')+
    (next?'<button class="primary" data-act="open-day" data-index="'+next.i+'">Resume · '+next.date+'</button>':'All sessions complete')+'</section></div>';
}

let labIndex=0;
function renderCoding() {
  const [name,question,trace,algorithm,pseudo,code,cost,tests]=labs[labIndex];
  const chunks=partsFor(labs[labIndex]);
  const draft=saved.drafts[labIndex]||[];
  const solution=chunks.join('');
  return screenTitle('Guided Python practice','Code lab','Read the prompt, work an example by hand and fill in the missing expressions.')+
    '<div class="filters">'+labs.map(([title],i)=>'<button data-act="lab" data-index="'+i+'" aria-pressed="'+(labIndex===i)+'">'+(saved.passed[i]?'✓ ':'')+title+'</button>').join('')+'</div>'+
    '<article class="panel"><h2>'+name+'</h2><h3>1 · Understand the question</h3><p>'+question+'</p><div class="example">'+trace+'</div>'+
    '<h3>2 · Choose an algorithm</h3><p>'+algorithm+'</p><h3>3 · Trace the pseudocode</h3><pre>'+escapeHTML(pseudo)+'</pre>'+
    '<h3>4 · Complete the Python</h3><p>Type the missing expressions. Your draft saves as you work.</p><pre class="editor">'+chunks.map((part,i)=>i%2?'<input spellcheck="false" autocomplete="off" aria-label="Expression '+((i+1)/2)+'" data-blank="'+i+'" placeholder="Expression '+((i+1)/2)+'" value="'+escapeHTML(draft[i])+'">':escapeHTML(part)).join('')+'</pre>'+
    '<button class="primary" data-act="check-code">Check expressions</button><p id="code-result" role="status">Checks match the reference expressions, ignoring spacing. Equivalent solutions can differ.</p>'+
    '<details><summary>Hint and complete solution</summary><p>'+cost+'</p><pre>'+escapeHTML(solution)+'</pre></details><h3>5 · Test edge cases</h3><p>'+escapeHTML(tests)+'</p><p>Copy the function into the Python editor. Print solve(...) with each test input and compare results.</p><a href="https://www.programiz.com/python-programming/online-compiler/" target="_blank" rel="noopener noreferrer">Run Python on Programiz ↗</a></article>';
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
function renderAI() {
  return screenTitle('Engineering path','AI & machine learning','Work through the projects in order. Each stage links to the lesson, example, recording and videos.')+
  '<section class="panel"><h2>Prerequisites</h2>'+[0,2,3,4,14,21].map(i=>topicButton('technical',i)).join('')+'</section>'+
  aiProjects.map(([title,steps,example],i)=>'<article class="panel"><p class="eyebrow">Stage '+(i+1)+(saved.studied['technical'+(22+i)]?' · Studied':'')+'</p><h2>'+title+'</h2><p>'+steps+'</p><div class="example">'+example+'</div>'+topicButton('technical',22+i)+'</article>').join('');
}
let newsBusy=false;
let newsError=false;
function newsPanel(limit) {
  const feed=saved.feed;
  const items=(feed?.items||[]).slice(0,limit);
  const stampText=feed ? 'Updated '+new Date(feed.time).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST' : 'Daily tech headlines';
  const categories=['AI & ML','Engineering','Technology'];
  const counts=categories.map(kind=>kind+' · '+items.filter(item=>item.kind===kind).length);
  const trends=limit>3 && items.length?'<p class="example">In the latest headlines<br>'+counts.join(' &nbsp; ')+'</p>':'';
  return '<section class="panel news"><div class="row"><h2>Tech briefing</h2><button data-act="fetch-news">'+(newsBusy?'Loading…':'Refresh')+'</button></div><p class="muted">'+stampText+' · Hacker News via Algolia</p>'+
    (newsError?'<p>Live feed unavailable. '+(items.length?'Showing saved headlines.':'Open the source below or refresh when connected.')+'</p>':'')+
    trends+items.map(item=>'<a class="story" href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer"><small>'+escapeHTML(item.kind)+' · '+escapeHTML(item.date)+'</small><strong>'+escapeHTML(item.title)+' ↗</strong></a>').join('')+
    '<a href="'+(limit===3?'#news':'https://news.ycombinator.com/')+'">'+(limit===3?'See all stories →':'Open Hacker News ↗')+'</a></section>';
}
function renderNews() {
  return screenTitle('Daily reading','Tech news & trends','Read one story. Explain the change, who it affects and one thing you would test.')+'<div id="feed">'+newsPanel(12)+'</div><section class="panel"><label for="brief-note">Today’s takeaway</label><textarea rows="4" id="brief-note">'+escapeHTML(saved.briefs[stamp()]||'')+'</textarea></section>';
}
function paintFeed() {
  const container=document.querySelector('#feed');
  if(container) container.innerHTML=newsPanel(tab==='today'?3:12);
}
async function refreshNews(force=false) {
  if(newsBusy || (!force && Date.now()-(saved.feed?.time||0)<3600000))return;
  newsBusy=true;
  newsError=false;
  paintFeed();
  try {
    const from=Math.floor(Date.now()/1000)-86400*2;
    const url='https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=40&numericFilters=created_at_i%3E'+from;
    const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw Error();
    const {hits}=await response.json();
    const items=hits.filter(h=>h.title && /^https?:\/\//.test(h.url)).slice(0,12).map(h=>({
      title:h.title,url:h.url,date:new Date(h.created_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'}),
      kind:/\b(ai|ml|llm|gpt|model|inference|claude|openai|transformer)\b/i.test(h.title)?'AI & ML':/python|sql|github|compiler|linux|rust|javascript|database/i.test(h.title)?'Engineering':'Technology'
    }));
    if(!items.length)throw Error();
    saved.feed={time:Date.now(),items};
    saveProgress();
  } catch {newsError=true;}
  finally {newsBusy=false;paintFeed();}
}
function focusPanel() {
  return '<div class="focus"><strong id="focus-time">Focus session</strong><div class="actions">'+(saved.timer?'<button data-act="stop-focus">End timer</button>':'<button data-act="focus" data-min="10">10 min</button><button data-act="focus" data-min="25">25 min</button>')+'</div></div>';
}
function updateFocus() {
  const el=document.querySelector('#focus-time');
  if(!saved.timer)return;
  const left=Math.ceil((saved.timer.end-Date.now())/1000);
  if(left<=0){
    saved.focusSessions??={};
    saved.focusSessions[saved.timer.end]=saved.timer.minutes;
    saved.focus+=saved.timer.minutes;
    saved.timer=null;
    saveProgress();
    if(el)el.parentElement.outerHTML=focusPanel();
    if(tab==='dashboard')render();
  }else if(el)el.textContent='Focus · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
setInterval(updateFocus,1000);
setInterval(()=>{if(document.querySelector('#feed'))refreshNews();},300000);

const renderers = { dashboard:renderDashboard, news:renderNews, coding:renderCoding, ai:renderAI, today:renderToday, plan:renderPlan, library:renderLibrary, practice:renderPractice, careers:renderCareers };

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
  main.innerHTML = playerBar()+renderers[tab]() + '<p id="storage-issue" role="status" '+(storageIssue?'':'hidden')+'>This browser could not save your progress.</p><footer>Campus to Code <span>Study progress stays in this browser.</span></footer>';
  if (tab==='practice' && deadline && qIndex<quiz.length) {
    clockId = setInterval(tick, 300);
    tick();
  }
  updateFocus();
  if(document.querySelector('#feed'))refreshNews();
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
function onHash() {
  const hash = location.hash.slice(1);
  if (hash==='session' && tab==='today') {
    document.querySelector('#session')?.scrollIntoView({ block:'start', behavior:'smooth' });
    return;
  }
  stopAudio();
  tab = Object.hasOwn(renderers,hash) ? hash : 'today';
  render();
  window.scrollTo(0,0);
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
  'show-cards':()=>document.querySelector('#review').scrollIntoView({block:'start'}),
  period: b=>{ resetDay(day+Number(b.dataset.step)); render(); },
  studied: b=>{
    const key=topicKey+topicIndex;
    saved.studied[key]=!saved.studied[key];
    b.setAttribute('aria-pressed',String(saved.studied[key]));
    b.textContent=saved.studied[key]?'✓ Studied':'Mark studied';
    saveProgress();
  },
  'fetch-news':()=>refreshNews(true),
  focus:b=>{
    const minutes=Number(b.dataset.min);
    saved.timer={minutes,end:Date.now()+minutes*60000};
    saveProgress();
    render();
  },
  'stop-focus':()=>{saved.timer=null;saveProgress();render();},
  'open-lab':b=>{labIndex=Number(b.dataset.index);go('coding');},
  lab:b=>{labIndex=Number(b.dataset.index);render();},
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
      saved.passed[labIndex]=true;
      saveProgress();
      const current=main.querySelector('[data-act=lab][aria-pressed=true]');
      current.textContent='✓ '+labs[labIndex][0];
    }
  },
  day: b => { resetDay(day+Number(b.dataset.step)); render(); },
  'jump-today': () => { resetDay(todayIndex()); render(); },
  'next-study': () => { const next=plan.find(d=>d.i>day && d.mode!=='rest'); if(next){resetDay(next.i);render();} },
  'open-day': b => { resetDay(Number(b.dataset.index)); go('today'); },
  phase: b => { phase=Number(b.dataset.index); render(); },
  lesson: b => { window.speechSynthesis?.cancel(); topicKey=b.dataset.track; topicIndex=Number(b.dataset.index); go('library'); },
  filter: b => { window.speechSynthesis?.cancel(); topicKey=b.dataset.track; topicIndex=0; render(); },
  flip: () => { flashOpen=!flashOpen; render(); document.querySelector('.flash [data-act="rate"]')?.focus(); },
  'next-card': () => { flashIndex++; flashOpen=false; render(); document.querySelector('.flash [data-act="flip"]')?.focus(); },
  'toggle-review': () => { reviewOnly=!reviewOnly; flashIndex=0; flashOpen=false; render(); },
  rate: b => {
    const levels=[1,3,7,14,30];
    const known=b.dataset.know==='yes';
    const current=saved.review[b.dataset.card];
    const level=known && current ? Math.min(current.level+1,levels.length-1) : 0;
    saved.review[b.dataset.card]={level,due:stamp()+levels[level]};
    saveProgress();
    if (!reviewOnly) flashIndex++;
    flashOpen=false;
    render();
    document.querySelector('.flash [data-act="flip"]')?.focus();
  },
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
    quizResults.push({question,explanation,correct:answer===key});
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
window.addEventListener('hashchange', onHash);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt=event; });
document.querySelector('#install').addEventListener('click', async () => {
  if (installPrompt) { await installPrompt.prompt(); installPrompt=undefined; }
  else document.querySelector('#install-dialog').showModal();
});
if ('serviceWorker' in navigator && isSecureContext && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
onHash();

document.querySelector('#cloud-open').onclick=()=>document.querySelector('#cloud').showModal();
recordChange=setupSync(saved,saveProgress,()=>{
  if(document.activeElement.matches('input,textarea') || document.querySelector('audio:not([hidden])'))return;
  if(tab!=='practice')render();
});
let lastDate=stamp();
setInterval(()=>{
  if(lastDate===stamp())return;
  lastDate=stamp();
  if(tab==='today' && !document.activeElement.matches('input,textarea')){
    resetDay(todayIndex());
    render();
  }
},30000);
