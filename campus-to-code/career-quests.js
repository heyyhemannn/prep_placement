// All tasks are original practice. Provider requirements are separate from the local game.
export const careerRoutes = {
  placement:['Placement prep','numbers py dsa sql java c systems english ml eval agent field'],
  engineer:['AI engineer','py sql ml eval agent dsa field systems english numbers java c'],
  fde:['Forward deployed','english sql py field systems agent eval ml dsa numbers java c']
};
export const missionsById = {
 numbers:{
  name:'The campus sale', skill:'Quant & reasoning', study:['#math/4','Reasoning-4','Reasoning-7'],
  brief:'The fest team is buying T-shirts. Check a deal and challenge a claim before the team spends its budget.',
  checks:[
   ['The seller raises a ₹500 quote by 20%, then offers 20% off. What do you pay?', '₹500|₹480|₹460',1,'20% of ₹500 is ₹100. The discount applies to ₹600, so subtract ₹120. Shortcut for equal opposite percentages: square the rate and divide by 100 to find the loss percent. Here 20 × 20 ÷ 100 = 4% of ₹500.'],
   ['Four helpers pack 96 shirts in 3 hours at a constant rate. How many can six pack in 2 hours?', '96|144|64',0,'Compare helper-hours first. Both teams work 12 helper-hours. Each helper packs 96 ÷ 12 = 8 per hour, so 12 × 8 = 96. This assumes identical rates and no bottleneck.'],
   ['Every sponsor gets a pass. Some pass holders are volunteers. Which conclusion must follow?', 'Some sponsors volunteer|No sponsors volunteer|A person without a pass cannot be a sponsor',2,'Draw sponsors entirely inside pass holders. The volunteer circle might miss every sponsor. The one safe inference reverses and negates both parts of the original rule.']
  ],
  build:'Write a quote checker', steps:['Accept an initial price and two signed percentage changes. Apply them in order.','Test ₹500 at +20% then −20%, a zero change and a full discount. Explain how you round to paise.','Compare the answer with simply adding the rates. Write down one input where that shortcut fails.'],
  ask:'Why can two equal percentage changes leave a loss? Give a numeric example without a calculator.'
 },
 py:{
  name:'Repair the importer',skill:'Python',study:['#paths/python/start','#paths/python/containers','#paths/python/functions','#paths/python/software'],
  brief:'Your placement tracker imports a CSV. A repeated row, a missing value and a mysterious shared list have broken the counts.',
  checks:[
   ['The file contains the string "0". Which conversion treats this as a zero count?', 'bool("0")|int("0")|len("0")',1,'Every nonempty string is truthy, even "0". Its length is 1. Strip whitespace, handle empty fields separately, then convert valid numeric text with int. Catch ValueError for bad rows.'],
   ['After a = [1], b = a and b.append(2), what is a?', '[1]|[2]|[1, 2]',2,'Assignment copies a reference. Both names reach one mutable list. Use a.copy() for an independent outer list. If a contains mutable rows, they will still be shared.'],
   ['def add(x, seen=[]): seen.append(x) followed by return seen. After add(3), what does add(4) return?', '[3, 4]|[4]|None',0,'Python builds the default once when defining the function. That list survives the first call. Default to None and create a list inside when seen is None. Test two calls in the same process.']
  ],
  build:'Build a placement CSV validator',steps:['Create five synthetic rows with a duplicate ID, a blank score, a zero score and a malformed value. Define your duplicate policy.','Split parsing, validation and reporting into separate functions. Return a reason and row number for every rejected record.','Run automated tests twice in one process. Publish the test command, sample input and expected counts.'],
  ask:'How would you process a file larger than memory? Explain which state still grows when you stream rows.'
 },
 dsa:{
  name:'Find the missing pair',skill:'DSA & complexity',study:['#coding/0','#coding/4','#coding/5'],
  brief:'A recruiter gives you three versions of an array question. Identify the invariant before writing code.',
  checks:[
   ['You need two different indices that sum to 10. When scanning [5, 5], how do you avoid using the same index twice?', 'Store this index, then check|Check earlier values, then store|Remove all duplicates',1,'At index 0, the map is empty. Store 5 → 0. At index 1 the complement 10 − 5 is already present. The invariant is that the map contains only earlier indices. Expected time O(n), extra space O(n).'],
   ['A window of size 3 slides once in [4, −2, 5, 1]. Its old sum was 7. What is its new sum?', '8|3|4',2,'Subtract the outgoing 4 and add the incoming 1. The new sum is 7 − 4 + 1 = 4. Even with negative numbers this works for a fixed window. Track the best separately.'],
   ['In [2, 4, 4, 9], find the first index with value at least 4. With a half-open search interval, what if the middle value equals 4?', 'Move high to mid|Return mid immediately|Move low to mid + 1',0,'Index 2 matches but index 1 comes first. Keep mid as the candidate boundary and search to its left. Exit when low equals high. An answer of n means every value was smaller.']
  ],
  build:'Create an algorithm comparison lab',steps:['Implement pair sum with two loops, then a dictionary. Specify what happens when there is no pair.','Check repeated values, negatives, an empty list and a single half-target. Compare against the slow version on small generated inputs.','Count comparisons or lookups as you double n. Explain the extra memory and why a timing alone cannot prove complexity.'],
  ask:'What changes if the input is already sorted and you are allowed only constant extra space?'
 },
 sql:{
  name:'Fix the hiring report',skill:'SQL & DBMS',study:['DBMS-5','DBMS-6','DBMS-7','DBMS-11'],
  brief:'A report dropped students with zero applications and inflated the interview total. Reconstruct the result one join at a time.',
  checks:[
   ['Students A and B have two and zero applications. After a LEFT JOIN from students, what do COUNT(*) and COUNT(app.id) give for B?', '0 and 0|1 and 1|1 and 0',2,'The outer join keeps one row for B with NULL application columns. COUNT(*) counts that row. COUNT(app.id) ignores NULL. Count the non-null key on the child side.'],
   ['Keep students with no accepted offers. Where should app.status = “accepted” go when counting accepted offers per student?', 'In the LEFT JOIN condition|In WHERE after the join|In ORDER BY',0,'Filter the right-hand matches in ON. WHERE runs after the join and removes rows whose status is NULL. A student with only rejected offers also needs the missing-match row.'],
   ['Now show only departments with at least five distinct applicants. Which clause filters the grouped count?', 'WHERE COUNT(*) >= 5|HAVING COUNT(DISTINCT student_id) >= 5|LIMIT 5',1,'WHERE selects input rows. GROUP BY creates one group per department. HAVING tests the result of aggregation. DISTINCT stops multiple submissions by one student from inflating the count.']
  ],
  build:'Publish a hiring analytics database',steps:['Model students, companies, applications and rounds with keys. Seed a student with no applications and one with two rounds.','Write a conversion report with a stated denominator. Check it by hand, including the zero-offer group.','Compare the query plan before and after indexing a filter column. Save schema, fixtures, queries and observations in a README.'],
  ask:'How can a one-to-many join double a number? Walk through the exact rows and explain your correction.'
 },
 java:{
  name:'Debug the notification queue',skill:'Java & OOP',study:['Java-4','Java-6','OOPS-7','OOPS-9'],
  brief:'An interview reminder service sends duplicate messages. Decide what counts as equal and what code actually runs.',
  checks:[
   ['Two separately constructed new String("mail") objects should count as the same channel. Which comparison tests the text?', 'a == b|a.equals(b)|a.length() == b.length()',1,'For objects, == tests reference identity. String.equals checks character content. Same length is insufficient. Use Objects.equals(a, b) if either reference might be null.'],
   ['Notifier n = new Email(). Both define the same overridable instance method send(). Which implementation runs on n.send()?', 'Email|Notifier|Both automatically',0,'The declared type determines available signatures. Dynamic dispatch selects the override on the runtime object. An override must explicitly call super.send() if the parent logic is also needed.'],
   ['You override equals to compare reminder IDs. What must also hold for HashSet deduplication?', 'Every distinct ID must have a unique hash|All IDs must be strings|Equal objects must have equal hash codes',2,'Hashing selects a bucket before equality compares entries. Different objects can collide. Implement hashCode with the same equality fields and keep those fields stable while stored.']
  ],
  build:'Implement a reminder dispatcher',steps:['Define a Notifier interface and two fake outputs that collect messages in memory.','Deduplicate immutable reminder IDs. Test identical IDs in different objects and two distinct IDs with the same text.','Add one failure and a retry. Show how you avoid sending twice and where a process restart would lose state.'],
  ask:'Where would you put the deduplication rule if you added a third delivery channel?'
 },
 c:{
  name:'Read the memory trace',skill:'C & systems basics',study:['C-1','C-4','C-5','C-7'],
  brief:'A tiny sensor program misreports averages and sometimes prints garbage. Reason about types, bounds and lifetime.',
  checks:[
   ['With int sum = 7 and int n = 2, which expression gives 3.5?', '(double)(sum / n)|sum / n|(double)sum / n',2,'Divide two integers and C truncates toward zero before any later cast. Converting one operand first promotes the arithmetic. Guard n against zero.'],
   ['How many char slots hold the string "CODE" including its terminator?', '5|4|8',0,'Four visible bytes plus one zero byte make five. strlen reports four. For char s[] = "CODE", sizeof s is five in that scope. A pointer parameter loses the array extent.'],
   ['A function returns a pointer to its automatic local array. Why is reading it after return unsafe?', 'The array becomes read-only|Its lifetime has ended|The pointer always becomes NULL',1,'The local array exists during that call. A leftover address does not extend its lifetime. Pass a caller-owned buffer and capacity, or document ownership for dynamically allocated memory.']
  ],
  build:'Write a small score summarizer',steps:['Read a bounded line into a caller-owned array. Detect truncated lines and invalid integers.','Compute a floating-point average and explicitly handle empty input. Test 7 divided by 2.','Build with compiler warnings enabled. Include boundary tests and a diagram of where each buffer lives.'],
  ask:'Why can a program appear to work in one run when it reads past a buffer?'
 },
 systems:{
  name:'Trace a slow request',skill:'OS & networks',study:['CN-6','CN-7','CN-10','OS-6','OS-7'],
  brief:'Students opening a placement portal see intermittent delays and a wrong visit count. Trace each layer before guessing.',
  checks:[
   ['A cold browser needs an IP address for the portal hostname. Which service resolves it?', 'TCP|DNS|HTTP status codes',1,'A resolver looks up the hostname, often using a cache. Timing this separately from connection setup helps locate the slow step. Cached results can hide a slow first lookup.'],
   ['The server responds with HTTP 503. What do you know for sure?', 'An HTTP responder reported unavailability|DNS failed|The database is down',0,'A server or gateway replied. The status does not identify the failed dependency. Compare request IDs and service logs before attributing the outage to storage.'],
   ['Two threads read 7, each adds one, each writes 8. What protects the shared counter?', 'Sleep before writing|Lock only the final write|Make the whole increment atomic',2,'The read, update and write must be one protected operation. A write-only lock still allows both reads of 7. Use a shared mutex around all three steps or an atomic increment.']
  ],
  build:'Instrument a local API',steps:['Add a request ID and log start, finish, status and elapsed time without personal data.','Simulate a slow dependency and two simultaneous updates. Record expected versus observed counts.','Fix the counter and repeat. Draw the request path and describe which timing you still cannot see.'],
  ask:'How would your counter change if two processes handled requests on separate machines?'
 },
 english:{
  name:'Give a clear handoff',skill:'English & interviews',study:['English-0','English-7','English-9','#paths/fde/discovery'],
  brief:'A recruiter wants a short project explanation. A teammate needs the same facts in a handover.',
  checks:[
   ['Choose the correct sentence.', 'The list of failed runs are ready.|The list of failed runs is ready.|The list of failed runs were ready.',1,'The subject is the singular “list”. Temporarily remove “of failed runs” and read “The list is ready.” The nearest plural noun often distracts you.'],
   ['Accuracy rose on a sample of 50 messages. Which statement keeps the claim within the evidence?', 'The model is better on all messages.|The model will always improve.|Accuracy rose on these 50 messages.',2,'Limit the claim to the tested set. Add the baseline and new score if measured. Future performance needs fresh evidence, especially if you tuned on these examples.'],
   ['Which finish to an incident update makes the next step clearest?', 'I’ll rerun the two failed tests by 4 pm IST and post results here.|We will see soon.|Work is happening.',0,'Name an owner, a specific action, a time zone and a channel. When the outcome is uncertain, commit to an update you control.']
  ],
  build:'Record a one-minute project demo',steps:['Spend ten seconds on the user and their problem, then name your responsibility.','Explain one decision and one alternative. Use a measured outcome or describe a failed test.','Transcribe the recording. Cut vague adjectives, add the next action and repeat without reading.'],
  ask:'Explain your project to a recruiter in plain language. Now explain the hardest trade-off to an engineer.'
 },
 ml:{
  name:'Catch the data leak',skill:'ML foundations',study:['#paths/python/data','#paths/python/mathml','#paths/python/models','#paths/python/pipelines'],
  brief:'Your emotion classifier gets a surprisingly high score on familiar speakers. Decide whether it will work for a new voice.',
  checks:[
   ['You need to predict emotions for unseen speakers. Which split most directly tests that goal?', 'Random frames|Random clips per speaker|Hold out whole speakers',2,'Frames and clips from one speaker share voice characteristics. Group by speaker before training. With very few speakers, show each held-out result separately and describe the uncertainty.'],
   ['When should you fit a scaler for each fold?', 'On that fold’s training rows only|On the entire dataset|On the held-out rows only',0,'The mean and spread are learned parameters. Fit them on training data and reuse them unchanged on validation data. Put preprocessing inside the pipeline so cross-validation refits it each time.'],
   ['Of 100 clips, 95 are neutral. A classifier always predicts neutral. What is recall for the other five clips as a positive class?', '95%|0%|5%',1,'Recall means detected positives divided by actual positives. None of the five is detected, so 0 ÷ 5 = 0. High accuracy hides this. Compare per-class recall and inspect the confusion matrix.']
  ],
  build:'Audit an emotion classifier',steps:['Document the prediction target and the unit of independence. Use public or permitted data and record speaker counts per split.','Train a majority baseline and one simple model with identical grouped folds. Keep transformations inside the training pipeline.','Show per-class recall and sample counts for each fold. Describe one error and why the results may change with new speakers.'],
  ask:'What does your current split measure, and which deployment claim would require a different test?'
 },
 eval:{
  name:'Choose a release',skill:'AI engineering',study:['#paths/engineer/experiments','#paths/engineer/serving','#paths/engineer/release'],
  brief:'A new screening model is faster on average. Check its mistakes and tail latency before recommending a rollout.',
  checks:[
   ['The model flagged 20 items, 15 correctly. How often was a flag correct?', '75%|15%|You need the total number of actual positives',0,'Precision asks about the predicted set. Divide 15 correct flags by 20 total flags. Actual positives would be needed for recall. Choose the metric based on the cost of a false alarm versus a miss.'],
   ['A service has a 100 ms median but 900 ms p95. What does p95 describe?', '95% accuracy|The average time for all requests|A latency boundary around the 95th percentile',2,'Sort observed response times. About 95% are at or below that boundary. Slow requests can be invisible in the median. Compare identical workloads and report sample size.'],
   ['New model errors spike during a limited rollout. What makes a rollback reproducible?', 'Keep only the newest weights|Version the old model, feature code, schema and configuration together|Change the dashboard threshold',1,'Restoring weights alone can leave incompatible input transformations. Keep a tested previous bundle and define the rollback trigger before sending traffic. Confirm recovery on the same metrics.']
  ],
  build:'Create a release decision report',steps:['Freeze a small evaluation set. Compare a baseline and a candidate on identical examples and log both versions.','Measure quality and latency over repeated runs. State the hardware, warm-up policy, sample size and limits.','Choose a release threshold and simulate a rollback. Record what would make you change your decision.'],
  ask:'If accuracy rises and response time doubles, how would you decide whether to ship?'
 },
 agent:{
  name:'Ground the assistant',skill:'GenAI & agents',study:['#paths/python/language','#paths/python/rag','#paths/python/agents'],
  brief:'A campus FAQ assistant invents closing dates. Separate retrieval failures from generation failures before changing the model.',
  checks:[
   ['The official notice never appears in the top five retrieved chunks. Which experiment addresses this first?', 'Increase answer length|Check chunk boundaries and retrieval recall|Ask for more confident wording',1,'Label a small query set with the expected evidence. Inspect the top results before generation. If an answer spans two chunks, compare overlap or section-based splits and measure retrieval again.'],
   ['Two notices conflict and neither has a revision date. Which behavior is best?', 'Pick the longer document|Average the dates|Cite both and ask for authoritative clarification',2,'A citation lets the reader inspect evidence. It does not resolve conflicting sources. Preserve uncertainty and route the case for review. Test this separately from missing evidence.'],
   ['A tool repeatedly returns the same error. What bounds the agent run?', 'A step limit, timeout and clear fallback|A larger context window|Repeating until success',0,'Give the run a finite budget. Retry only transient failures when repetition is safe. Track the attempts, stop when no progress is made and tell the user what remains unresolved.']
  ],
  build:'Build a citation-backed FAQ demo',steps:['Create ten fictional placement notices and twelve questions. Include missing, contradictory and updated facts.','Implement a local keyword baseline. Return source IDs and abstain when evidence is insufficient. Compare a second retriever.','Report top-three retrieval hit rate on answerable items and abstention on unsupported ones. Show one failed trace and your next fix.'],
  ask:'How can an answer cite a real document and still be wrong? Demonstrate a failing case.'
 },
 field:{
  name:'Deliver a pilot',skill:'FDE & cloud',study:['#paths/fde/discovery','#paths/fde/integrate','#paths/fde/adoption'],
  brief:'A placement officer wants an automated shortlist tool. Turn the request into a small pilot with a measurable outcome and human review.',
  checks:[
   ['What should you learn before choosing the stack?', 'The most popular framework|How many slides to prepare|Who reviews cases, what takes time and what counts as success',2,'Observe one real workflow. Record a baseline and the decision owner. Agree on an outcome and a guardrail such as manual review of all exclusions. That makes the pilot testable.'],
   ['An import times out after the server may have saved it. How can you retry without creating a duplicate?', 'Use a stable import key and enforce uniqueness at the destination|Generate a new key for every attempt|Wait ten seconds and send again',0,'A timeout gives an unknown outcome. Reuse the logical operation ID. Commit it atomically with the write, detect changed payloads and return the prior result on safe retries.'],
   ['The demo succeeded. What best measures whether it helps week to week?', 'Slide views|Time per reviewed case plus correction rate and adoption|Number of source files',1,'Use the same workflow and comparable cases before and after. Count eligible users alongside active users. Faster processing can hide extra corrections, so measure both and collect feedback.']
  ],
  build:'Ship a pilot handover kit',steps:['Map a manual intake process. State the user, baseline measurement, success criterion and a stop condition.','Import a synthetic CSV through a local API. Test a duplicate request, a bad row and a timeout. Keep human approval in the loop.','Record a three-minute demo. Include setup, a recovery checklist, ownership and a measurement plan. Clearly label simulated results.'],
  ask:'What would make you stop this pilot even if the demo impressed the customer?'
 }
};

const csCredential=(id,mission,title,weeks,work,fit)=>({
 id,mission,title,provider:'CS50',kind:'Course certificate',duration:weeks+' units of weekly material',fit,
 start:'https://cs50.harvard.edu/'+id+'/',terms:'https://cs50.harvard.edu/'+id+'/certificate/',
 criteria:'Earn at least 70% on '+work+'. Follow the current gradebook and deadline instructions. Choose the free CS50 certificate. The edX verified option costs extra.',
});
const rankCredential=(id,mission,title,duration,fit)=>({
 id,mission,title,duration,fit,provider:'HackerRank',kind:'Skill test',
 start:'https://www.hackerrank.com/skills-verification/'+id,terms:'https://help.hackerrank.com/articles/2563639100-introduction-to-certification',
 criteria:'Sign in and pass the timed assessment independently under the displayed rules. Check the current timer before starting. Save the public certificate link from your account.'
});
const ibmCredential=(id,mission,title,duration,fit)=>({
 id,mission,title,duration,fit,provider:'IBM SkillsBuild',kind:'Digital badge',
 start:'https://skillsbuild.org/digital-credentials#:~:text='+encodeURIComponent(title),terms:'https://www.credly.com/org/ibm-skillsbuild/badge/'+id,
 criteria:'Find “'+title+'” in the IBM catalogue. Select Start learning, register and complete the required course plan. Accept the issued badge in Credly and copy its public link.'
});
export const freeCredentials=[
 rankCredential('problem_solving_basic','dsa','Problem Solving (Basic)','90 min','Start here for campus coding rounds if you can already solve array and string problems without hints. Show how you tested the edge cases.'),
 rankCredential('sql_intermediate','sql','SQL (Intermediate)','35 min','A short skills check for analyst, backend and FDE applications. Prepare joins, grouped reports and subqueries first.'),
 csCredential('python','py','Introduction to Programming with Python',10,'each problem and the final project','Choose this for a structured Python foundation. A tested command-line tool demonstrates more than completing syntax exercises.'),
 rankCredential('python_basic','py','Python (Basic)','90 min','A shorter option if you already use Python. Pick one Python credential and use the remaining time to build.'),
 rankCredential('java_basic','java','Java (Basic)','60 min','Use for Java screening rounds when the job mentions classes and collections. Pair with a tested example of polymorphism.'),
 csCredential('sql','sql','Introduction to Databases with SQL',7,'each problem and the final project','A longer route for backend or data roles. Prefer it when you need practice designing a database from scratch.'),
 csCredential('x','c','Introduction to Computer Science',11,'each problem set and the final project','A full foundations route if you need C, memory, algorithms and web basics. Allow multiple weeks.'),
 ibmCredential('artificial-intelligence-fundamentals','ml','Artificial Intelligence Fundamentals','10+ hours · Hindi available','A first pass through ML, NLP, vision and ethics. Skip ahead to a model evaluation project if you can already explain these ideas.'),
 csCredential('ai','eval','Introduction to Artificial Intelligence with Python',7,'each project','For confident Python programmers ready to implement search, reasoning and learning algorithms. Follow the course rules about sharing solutions.'),
 {id:'agents',mission:'agent',title:'AI Agents Course',provider:'Hugging Face',kind:'Completion certificate',duration:'4 core units',fit:'Useful for applied AI and FDE demos once you understand retrieval, tool calls and evaluation. Budget compute separately. Prefer local models or free quotas.',
 start:'https://huggingface.co/learn/agents-course/unit0/introduction',terms:'https://huggingface.co/learn/agents-course/unit4/introduction',
 criteria:'For completion, finish Unit 1, a use-case assignment and the final challenge with a benchmark score of at least 30%. The Unit 1 fundamentals certificate is a separate award. Model and hosting services may have usage limits.'},
 ibmCredential('cloud-computing-fundamentals','field','Cloud Computing Fundamentals','10 hours','Useful before your first deployment. Connect the service model to your actual choices about operation, reliability and cost.'),
 {id:'efset',mission:'english',title:'EF SET English Certificate',provider:'EF SET',kind:'Language assessment',duration:'90 min · 4 skills',fit:'For client-facing roles where language level matters. List the actual CEFR result only when relevant. Check employer requirements separately.',
 start:'https://www.efset.org/english-certificate/',terms:'https://www.efset.org/english-certificate/',
 criteria:'Choose the four-skill test. Complete reading, listening, speaking and writing in a quiet place with a microphone. Save your personalized result URL. The shorter test covers only two skills.'}
];
export function proofURL(value){
 try {
  const u=new URL(String(value).trim());
  if(u.protocol==='https:' && !u.username && !u.password && u.hostname.includes('.'))return u.href;
 }catch{}
 return '';
}
export function resumeText(records){
 return freeCredentials.flatMap(c=>{
   const rec=records[c.id];
   const link=proofURL(rec?.url);
   if(!rec?.earned||!link)return [];
   return [c.title+' — '+c.provider+' ('+c.kind+')'+(/^\d{4}-(0[1-9]|1[0-2])$/.test(rec.month)?' · '+rec.month:'')+'\n'+link];
 }).join('\n\n');
}
export function questScore(state,id){
 return missionsById[id].checks.reduce((n,_,i)=>n+Number(Boolean(state.questWins[id+'-'+i])),0);
}
export function questXP(state){
 return Object.keys(missionsById).reduce((n,k)=>n+questScore(state,k)*10,0);
}
export function questNext(state,order,today){
 const items=order.flatMap(id=>missionsById[id].checks.map((_,i)=>({id,i,key:id+'-'+i})));
 const due=items.filter(x=>state.questReviews[x.key]?.due<=today).sort((a,b)=>state.questReviews[a.key].due-state.questReviews[b.key].due);
 return {...(due[0]||items.find(x=>!state.questWins[x.key])||items[today%items.length]),due:due.length};
}
export function markQuest(state,id,i,choice,today){
 const key=id+'-'+i;
 const correct=missionsById[id].checks[i][2]===choice;
 const first=!state.questWins[key];
 const prev=state.questReviews[key];
 if(correct){
  state.questWins[key]=true;
  if(!prev||prev.due<=today){
   const stage=Math.min(3,(prev?.stage||0)+1);
   state.questReviews[key]={stage,due:today+[0,1,3,7][stage]};
  }
 }else state.questReviews[key]={stage:0,due:today};
 return {correct,xp:first&&correct?10:0};
}

export function buildBrief(id,progress){
 const m=missionsById[id];
 return ['# '+m.build,'','## Problem',m.brief,'','## Acceptance checklist',
  ...m.steps.map((step,i)=>'- ['+(progress.buildTasks[id+'-'+i]?'x':' ')+'] '+step),
  '','## Demo','- Input or starting scenario','- How to reproduce','- Expected result','- Observed result','- One edge case and how I handled it',
  '','## Evidence','- Link to my work','- Baseline and result on the same examples','- Limitations and next experiment',
  '','## Interview question',m.ask,'','## My working notes',progress.studyNotes?.['build-'+id]||'',
  '','Review this draft before sharing. Remove personal details, confidential information and restricted coursework.'].join('\n');
}
