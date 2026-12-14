import { videos } from './videos.js';
import { quant, logic, english, technical } from './lessons.js';

export const phases = [
  ['Dec 15 – Jan 7', 'Build the basics', 'Python, arithmetic and reasoning in short internship sessions.'],
  ['Jan 8 – Jan 25', 'Practice for placements', 'DSA and core CS, with separate Deloitte-style and TCS-style drills.'],
  ['Jan 26 – Jan 31', 'Fest week', 'Three short review activities and three rest days.'],
  ['Feb 1 – Feb 21', 'Build an ML baseline', 'Data, validation, classical ML, math and a reproducible first model.'],
  ['Feb 22 – Mar 14', 'Ship and interview', 'LLMs, evaluation, APIs, a portfolio project and interviews.'],
];

const start = Date.UTC(2026, 11, 15);
const dateAt = offset => new Date(start + offset * 86400000).toISOString().slice(0, 10);

const internship = [0, 1, 2, 0, 1, 3, 4, 5, 6, 7, 8, 3, 9, 10, 4, 11, 12, 5, 6, 13, 14, 7, 15, 16];
const placements = [6, 7, 8, 10, 11, 12, 9, 13, 14, 15, 16, 17, 18, 19, 20, 21, 20, 13];
const fest = [8, 16, 14, 11, 19, 5];
const ml = [22, 22, 23, 23, 24, 24, 25, 25, 22, 23, 24, 25, 26, 26, 27, 26, 29, 30, 31, 25, 31];
const ship = [27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 30, 29, 31, 21, 31, 18, 31, 29, 31, 31, 31];
const schedule = [...internship, ...placements, ...fest, ...ml, ...ship];

const exercises = {
  0:'Run a script that reads two integers and prints their sum. Try a negative input and a zero.',
  1:'Print the multiples of 3 from 1 to 30, then trace the last two loop iterations on paper.',
  2:'Write is_prime(n). Test 0, 1, 2, 9 and 17. Explain why you can stop at √n.',
  3:'Count word frequencies, normalize case and print the top three. Test an empty string.',
  4:'Read a CSV using the standard library. Handle a missing file and one invalid numeric field.',
  5:'Model a ticket with a price and discount method. Add two ticket variants and explain the interface.',
  6:'Implement Two Sum with a dictionary. Test duplicate values and explain time and space costs.',
  7:'Implement fixed-window maximum sum and separately answer three range sums with a prefix array.',
  8:'Write lower_bound and test an empty list, duplicates and a value above the largest entry.',
  9:'Generate subsets for [1,2,3]. Trace two recursion levels and verify there are 8 results.',
  10:'Implement bracket matching and test ([{}]), ([)] and the empty string.',
  11:'Implement iterative in-order traversal and verify the sequence on a three-node BST.',
  12:'Run BFS over a small campus shuttle map and return the route using a parent map.',
  13:'Solve minimum coins for denominations 1,3,4 and amount 6. Return the actual coins and compare to greedy.',
  14:'Build departments and employees tables in SQLite. Return every department with its employee count.',
  15:'Use a CTE and DENSE_RANK to find the second distinct salary in each department.',
  16:'Sketch an event registration schema and explain one key, one index and one transaction boundary.',
  17:'Trace FCFS and round robin for bursts 5,3,2 and compute average waiting time.',
  18:'Draw two workers each holding a lock. Explain how a global lock order prevents the observed deadlock.',
  19:'Sketch a browser request from DNS to response. Explain what TCP, TLS and HTTP each contribute.',
  20:'Write three tests for a ticket API and map responsibility for the API under IaaS and PaaS.',
  21:'Create a branch, commit a small fix and write a bug report with expected and observed output.',
  22:'Profile a public tabular dataset. Report missingness, class balance, duplicates and join cardinality.',
  23:'Pick your prediction target, build a dummy baseline and define an honest split before preprocessing.',
  24:'Train a linear or logistic baseline and a tree. Compare on the same validation split and metric.',
  25:'Build a preprocessing pipeline, compute MAE or precision/recall as appropriate and inspect five mistakes.',
  26:'Compute one gradient descent step by hand, then print the loss for five steps in Python.',
  27:'Tokenize two sentences, compare token counts and draw a one-layer attention example.',
  28:'Index public campus FAQ excerpts. Return sources for three questions and abstain on one.',
  29:'Write a fixed evaluation set with a valid question, a misspelling, conflicting sources and an unanswerable case.',
  30:'Expose /health and /predict, validate one malformed request and measure latency over 20 local requests.',
  31:'Update your capstone README, run the demo from a clean environment and rehearse a two-minute walkthrough.',
};

const checkpoints = {
  6:'Redo your two hardest arithmetic problems without looking at the solution.',
  14:'Take a 20-minute mixed diagnostic. Write your top three recurring mistakes.',
  23:'Internship wrap. Draft a 90-second account of one task you can discuss publicly.',
  30:'Deloitte-style practice. Do 20 minutes of CS recall and 25 minutes of coding. Record mistakes by topic.',
  37:'TCS-style practice. Do 25 minutes advanced quant/reasoning, then a 45-minute coding set.',
  41:'Do a 75-minute foundation rehearsal using three 25-minute blocks. Build a correction sheet from mistakes.',
  48:'Post-fest reset. Review the error log and pick the smallest useful capstone.',
  55:'Publish a local baseline notebook with data source, metric and evaluation split documented.',
  62:'Mock interview. Explain one model failure, one SQL join and one network request aloud.',
  68:'Compare your most recent mock against your baseline. Rework the two weakest areas.',
  75:'Do a complete placement rehearsal if you have a question bank. Use the actual drive notice for timing when available.',
  82:'Ask someone to run your capstone README or try it yourself in a clean environment.',
  89:'Final review. Redo three missed questions, record your introduction and match your résumé to one live role.',
};

function modeFor(day) {
  if ([3, 4].includes(day)) return ['College MUN', 10, 'light'];
  if (day === 18) return ['SSG AER', 0, 'rest'];
  if (day >= 42 && day <= 47) return ['Annual fest', day % 2 === 0 ? 10 : 0, day % 2 === 0 ? 'light' : 'rest'];
  if (day < 24) return ['IIITH internship', 30, 'normal'];
  return ['Study session', [41, 75].includes(day) ? 75 : 65, 'normal'];
}

export const plan = schedule.map((tech, i) => {
  const [event, minutes, mode] = modeFor(i);
  const q = i % quant.length;
  const l = (i + Math.floor(i / logic.length)) % logic.length;
  const e = i % english.length;
  const phase = i < 24 ? 0 : i < 42 ? 1 : i < 48 ? 2 : i < 69 ? 3 : 4;
  return {
    date: dateAt(i), i, tech, q, l, e, phase, event, minutes, mode,
    task: exercises[tech],
    checkpoint: checkpoints[i],
    englishTask: [
      'Correct the flashcard sentence. Write one sentence about today and underline the subject and verb.',
      'Say what you did yesterday and what you have completed so far. Write both sentences.',
      'Describe three objects in your room using a, an and the. Read them aloud.',
      'Explain a project decision using because, although and therefore in separate sentences.',
      'Write one active sentence about your project and rewrite it in passive voice. Say which is clearer.',
      'Read the example twice. Write its main idea and one inference the text supports.',
      'Reorder the note’s example after shuffling its sentences. Explain what each connector refers to.',
      'Use the flashcard word, its synonym and an antonym in three project-related sentences.',
      'Record a 60-second STAR answer about one problem you solved. Include an observable result.',
      'Play this lesson’s audio once, then give a two-sentence English summary without reading.',
    ][e],
  };
});

export const strands = {
  quant: { label:'Quantitative aptitude', items:quant },
  logic: { label:'Logical reasoning', items:logic },
  english: { label:'English', items:english },
  technical: { label:'Python, CS & AI', items:technical },
};

const teApt = ['Vyoma TV · Telugu aptitude', 'https://www.youtube.com/watch?v=QrS6Xe3ursY'];
const teWork = ['Vamsi Bhavani · Telugu time & work', 'https://www.youtube.com/watch?v=onrZ9IXjCeE'];
const tePy = ['Vamsi Bhavani · Telugu Python', 'https://www.youtube.com/watch?v=Pmsq7h_9XN4'];
const hiPy = ['CodeWithHarry · Hindi Python series', 'https://www.youtube.com/watch?v=7wnove7K-ZQ'];
const teML = ['PythonLife · Telugu ML video course', 'https://www.youtube.com/watch?v=bFBDCVJGLtc'];
const teSQL = ['Vamsi Bhavani · Telugu SQL video course', 'https://www.youtube.com/watch?v=XEqTRwT9cW4'];
const hiML = ['CampusX · Hindi ML course and videos', 'https://sabaq.danixsoft.com/courses/100-days-of-machine-learning-hindi-campusx'];
const py = ['Python tutorial · English', 'https://docs.python.org/3/tutorial/'];
const mlcc = ['Google ML Crash Course · English with videos', 'https://developers.google.com/machine-learning/crash-course'];

export function resources(key, i) {
  const offset = { quant:0, logic:17, english:25, technical:35 }[key];
  const direct = videos[offset+i].map(([id,title])=>[title,'https://www.youtube.com/watch?v='+id]);
  const extras = readings(key,i);
  return [...direct, ...extras.filter(([,url])=>!direct.some(video=>video[1]===url))];
}
function readings(key,i) {
  if (key === 'quant') {
    const slug = ['percentage','decimal-fraction','ratio-and-proportion','average','profit-and-loss','time-and-work','time-and-distance','simple-interest','problems-on-hcf-and-lcm','surds-and-indices','alligation-or-mixture','numbers','permutation-and-combination','probability','','area','clock'][i];
    const videos = i === 5 ? [teWork] : [0,3,4,6,15].includes(i) ? [teApt] : [];
    return [...videos, ['IndiaBIX explanations and drills · English', 'https://www.indiabix.com/aptitude/' + (slug ? slug + '/' : 'questions-and-answers/')]];
  }
  if (key === 'logic') return [['IndiaBIX reasoning exercises · English', 'https://www.indiabix.com/logical-reasoning/questions-and-answers/']];
  if (key === 'english') return [...(i===1 ? [['ET Chat · Telugu explanation of tenses','https://www.youtube.com/watch?v=qPsSMNf9TiI']] : []), ['IndiaBIX verbal ability · English', 'https://www.indiabix.com/verbal-ability/questions-and-answers/']];
  if (i < 6) return [tePy, hiPy, py];
  if (i < 14) return [['Vamsi Bhavani · Telugu data structures introduction','https://www.youtube.com/watch?v=JhgSaEbOjyc'], ['Striver A2Z DSA Sheet · English', 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2']];
  const reading = {
    14:['SQLBolt interactive lessons · English','https://sqlbolt.com/'],
    15:['PostgreSQL window tutorial · English','https://www.postgresql.org/docs/current/tutorial-window.html'],
    16:['PostgreSQL constraints · English','https://www.postgresql.org/docs/current/ddl-constraints.html'],
    17:['Operating Systems: Three Easy Pieces · English','https://pages.cs.wisc.edu/~remzi/OSTEP/'],
    18:['Operating Systems: Three Easy Pieces · English','https://pages.cs.wisc.edu/~remzi/OSTEP/'],
    19:['MDN HTTP overview · English','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'],
    20:['OWASP Top Ten · English','https://owasp.org/www-project-top-ten/'],
    21:['Pro Git · English','https://git-scm.com/book/en/v2'],
    22:['Pandas getting started · English','https://pandas.pydata.org/docs/getting_started/index.html'],
    23:mlcc, 24:mlcc,
    25:['scikit-learn getting started · English','https://scikit-learn.org/stable/getting_started.html'],
    26:mlcc,
    27:['Hugging Face LLM course · English','https://huggingface.co/learn/llm-course/chapter1/1'],
    28:['Hugging Face LLM course · English','https://huggingface.co/learn/llm-course/chapter1/1'],
    29:mlcc,
    30:['FastAPI tutorial · English','https://fastapi.tiangolo.com/tutorial/'],
    31:['GitHub README guide · English','https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes'],
  };
  return [...(i >= 14 && i <= 16 ? [teSQL] : []), ...(i >= 22 && i <= 29 ? [teML, hiML] : []), reading[i]];
}

export const roles = [
  ['AI / GenAI engineer', 'Build use cases around models and make them reliable in production.', 'Python, APIs, SQL, ML evaluation, embeddings, RAG, data handling, Docker, observability.', 'Build a campus FAQ over public documents. Include citations, abstention, ≥20 evaluation questions and latency measurements.', 'Explain one failed retrieval, how you isolate it from failed generation and what you changed.'],
  ['ML engineer / intern', 'Train, serve and monitor models from messy data.', 'NumPy, pandas, scikit-learn or PyTorch, probability, validation, metrics, Git, containers.', 'Ship a prediction API with a baseline comparison, documented split, error analysis and reproducible setup.', 'Explain leakage, choosing a metric, model drift and a rollback plan.'],
  ['Software / backend engineer', 'Implement and test APIs, services and data flows.', 'Python or Java, DSA, OOP, SQL, HTTP, transactions, Git and testing. Pick one stack first.', 'Build a fest registration API with validation, SQLite/PostgreSQL, tests and setup docs.', 'Solve one array/hash problem and explain how you prevent duplicate registrations.'],
  ['Data analyst / BI associate', 'Answer business questions with clean data and clear visuals.', 'SQL joins and windows, spreadsheet skills, descriptive statistics, pandas, dashboards and communication.', 'Analyze event attendance with a dashboard, verified KPI definitions and a one-page findings memo.', 'Write a grouped query, explain missing data and avoid treating correlation as causation.'],
  ['QA / test engineer', 'Explore edge cases and automate regression checks.', 'Test design, HTTP/API basics, SQL, pytest or Playwright, Git and defect reporting.', 'Create API smoke tests and a regression suite for a registration flow, with three example defect reports.', 'Design boundary tests, give a reproducible bug report and explain test prioritization.'],
  ['Cloud / support associate', 'Diagnose service issues and support deployments.', 'Linux basics, networking, logs, permissions, cloud service models, monitoring and clear handoffs.', 'Containerize a small API, configure a health check and write a runbook for a failed deployment.', 'Walk through diagnosing a DNS or HTTP problem and when you would escalate.'],
];
