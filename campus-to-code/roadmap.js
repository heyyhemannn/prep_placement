// Stable stage identifiers are used in personal notes, checkpoints and deep links.
// Each lesson contains an explanation, trace, pitfall, exercise and answer.
export const tracks = {
 python:['Python → GenAI','Start from an empty file. Finish with a grounded assistant that can cite evidence, decline unsupported requests and pass a regression suite.','Build a campus helpdesk using invented tickets and public club rules. Keep the data synthetic. Use one repository with src, tests, fixtures and a README.'],
 engineer:['AI Engineer','Own a model or assistant from problem definition through evaluation, serving and monitoring. Demonstrate how you would decide whether a new version should ship.','Turn your IIITH emotion project or EV demand analysis into a repeatable engineering case study. Use shareable inputs and describe your own contribution.'],
 fde:['Forward Deployed Engineer','Work alongside users, translate a messy workflow into software and own the result through adoption. FDE roles vary in travel, customer contact and ML depth.','Run a simulated placement-cell pilot. Play both developer and operator, then invite a peer to test it with synthetic records. Record observations separately from hypothetical results.']
};
export const roadStages=[];
function stage(id,track,title,goal,video,source,check,body){
  const lessons=body.trim().split('\n').map(line=>line.split('|').map(x=>x.replaceAll('\\n','\n')));
  roadStages.push({id,track,title,goal,video,source,check,lessons});
}
const pyDocs='https://docs.python.org/3/tutorial/';
const scDocs='https://scikit-learn.org/stable/';
const torchDocs='https://docs.pytorch.org/tutorials/beginner/basics/';
const hfCourse='https://huggingface.co/learn/llm-course/en/';
export const mlOps='https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning';
const monitorML='https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring';
const fdeListing='https://jobs.ashbyhq.com/refoldai/c37ea990-850c-4cc2-a4fb-d3066f08d952/';
const newGrad='https://jobs.lever.co/palantir/341d5cae-a473-4813-9a6c-0f67fcc1b253';
stage('start','python','Your first Python program','Create a clean project and a command-line ticket calculator. Explain each intermediate value.',0,pyDocs+'index.html',
['You need numeric addition for two input values. Which expression adds 2 and 3 correctly?','int("2") + int("3")','int("2" + "3")','"2" + "3"','Convert each input before adding. Joining strings first produces 23.'],String.raw`
Interpreter, REPL and virtual environments|A REPL evaluates a statement at a time. A script runs from the top in a fresh process. A virtual environment keeps project packages separate. On macOS run these commands in Terminal from an empty project directory.|python3 -m venv .venv\nsource .venv/bin/activate\npython -c "import sys; print(sys.executable)"|A notebook may use a different interpreter from the terminal. Compare sys.executable in both.|Save print("ready") in main.py and run python main.py twice. What should persist?|Each run prints ready once. Names disappear when the process exits. The file and environment remain.
Values, input and conversion|A name points at a value. input returns text even for digits. Convert at the edge so the rest of your code has a predictable type. Use None for an absent value and zero for a measured zero.|raw = "07"\ncount = int(raw)\nprint(type(count).__name__, count + 1)|An ID like 007 may be text by design. Conversion discards leading zeros.|What does the example print? How would you preserve the ticket ID?|It prints int 8. Keep raw as the ID and count as a separate quantity.
Arithmetic and rounding|Use / for true division, // for floor division, % for remainder and ** for powers. divmod returns the quotient and remainder together. Integer ceiling division counts partial batches.|n, size = 17, 8\nprint(divmod(n, size))\nprint((n + size - 1) // size)|Floor division rounds toward negative infinity. Floating point is approximate, so compare measured values with a tolerance.|How many full batches, leftover tickets and total calls for 24 tickets of size 8?|Three full batches, zero left and three calls. For 17 the result is two, one and three respectively.
Booleans and conditional flow|Python evaluates an if chain from the top and takes the first true branch. and stops at a false operand, so you can guard a conversion. Indentation determines which statements belong together.|text = " 12 ".strip()\nif text.isdecimal() and int(text) >= 10:\n    print("bulk")\nelse:\n    print("review")|A nonempty string such as "False" is truthy. Explicitly map supported strings to booleans.|Trace empty text, 9 and 10. Which inputs reach int?|Empty text goes to review without conversion. Both digits reach int. Only 10 prints bulk.
Loops and invariants|Use for when consuming an iterable, while when waiting for a condition. Establish an invariant, a fact that remains true after each pass. Here total counts accepted tickets so far.|total = 0\nfor i, n in enumerate([3, -1, 4], start=1):\n    if n < 0:\n        continue\n    total += n\nprint(total)|continue skips one iteration. break ends the whole loop. range excludes its stop value.|Predict the output, then replace continue with break.|The first version sums 3 and 4 to 7. The second exits at −1 and prints 3.
`);
stage('containers','python','Text and data structures','Normalize incoming messages, deduplicate by ticket ID and report the three most common categories.',3,pyDocs+'datastructures.html',
['You must preserve insertion order and find a ticket by unique ID. What fits?','A dict keyed by ID','A set of descriptions','A single joined string','Dictionaries preserve insertion order and support fast key lookup. Define how to handle repeated IDs.'],String.raw`
Unicode, slicing and formatting|Strings are immutable sequences of Unicode code points. Normalize only fields where case and whitespace have no special meaning. Slices take start, exclusive stop and optional stride.|s = "  Fee   STATUS  "\nclean = " ".join(s.casefold().split())\nprint(f"{clean[:3]}:{len(clean)}")|A visible Telugu character can span multiple code points. Count model tokens with its tokenizer, never len alone.|What does the code print? Why keep original text too?|fee:10. Preserve raw text for display and debugging normalization errors.
Lists, tuples and copies|Lists support in-place updates. Tuples fix their references and work well for records of fixed shape. A shallow copy creates a new outer list but shares nested objects.|a = [[1], [2]]\nb = a[:]\nb[0].append(9)\nprint(a, b is a)|The expression [[0]] * 3 repeats a reference. Mutating one row changes every row.|Build three independent single-item rows. Predict a above.|Use [[0] for _ in range(3)]. The original becomes [[1, 9], [2]] and identity is False.
Sets, dictionaries and hashing|A set represents membership. A dictionary maps a hashable key to a value. Repeated assignment replaces a previous value. Expected lookup is constant time with well-distributed hashes.|rows = [("T1", "open"), ("T1", "closed")]\nlatest = dict(rows)\nprint(latest.get("T1"), set(latest))|Last arrival may be an older event. Sort or compare an event version before choosing the latest state.|Count unique tickets and preserve the first event instead.|There is one ID. Loop over rows and call first.setdefault(key, value) on an empty dictionary.
Comprehensions, sorting and grouping|Filter before transforming. Use a key function to sort by a derived property. A stable sort preserves the old order on equal keys. Counter provides counts in one pass.|from collections import Counter\ntags = [x.lower() for x in ["Fees", "Lab", "fees"] if x]\nprint(Counter(tags).most_common(1))|list.sort mutates the list and returns None. sorted returns a new list.|What is the top category? Add an alphabetical tie-break for equal counts.|fees occurs twice. Sort Counter(tags).items() using key=lambda pair: (-pair[1], pair[0]).
Queues and complexity|A queue serves oldest requests first. deque removes the leftmost item efficiently. A list removal at index zero shifts the remaining references. Count repeated operations to estimate runtime.|from collections import deque\nq = deque(["T1", "T2"])\nq.append("T3")\nprint(q.popleft(), list(q))|A set loses queue order. A list drained repeatedly from its front can take quadratic total time.|What remains? How do you serve the newest request first?|T2 and T3 remain. Use pop for newest first, and discuss how old requests could starve.
`);
stage('functions','python','Functions and lazy execution','Refactor the ticket script into independently testable transformations and a streaming reader.',2,pyDocs+'controlflow.html',
['Why can a generator produce nothing on a second pass?','It has already been consumed','It sorts the input','It always discards duplicate values','A generator remembers where it stopped. Recreate the generator for another pass.'],String.raw`
Parameters, return and contracts|A function packages behavior behind a name. Positional arguments use order. Parameters after * require a keyword. Type hints communicate intent but input validation still belongs in code.|def route(age: int, *, limit: int = 24) -> bool:\n    return age >= limit\nprint(route(24, limit=24))|Printing a result is different from returning it. A missing return yields None.|Call it for 23 and 24. What fails if limit is passed positionally?|False then True. route(23, 24) raises TypeError because limit is keyword-only.
Defaults, unpacking and scope|Default arguments are evaluated once when a function is defined. Use None and allocate inside for fresh state. Names are resolved through local, enclosing, global and built-in scopes.|def add(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\nprint(add(1), add(2))|Using items or [] discards a deliberately supplied empty list. Test identity when mutation is part of the contract.|Predict the calls. What changes with items=[] in the signature and no guard?|The example prints [1] [2]. A shared default accumulates both items and both references display [1, 2].
Closures and higher-order functions|Functions can be returned as values. A closure keeps access to its enclosing names after the outer function returns. Use this to configure a reusable check.|def at_least(n):\n    return lambda x: x >= n\nurgent = at_least(48)\nprint(list(filter(urgent, [12, 48, 72])))|Closures created in a loop can observe the final loop variable. Freeze a value using a factory or a default argument.|Make a second check for 24 hours. Does it alter urgent?|at_least(24) creates a new closure. The original still accepts 48 and 72.
Iterators, yield and batching|An iterable can supply an iterator. next requests a value. A generator suspends at yield, keeping local state. This lets you process a large file without loading every record at once.|def batches(rows, n):\n    for i in range(0, len(rows), n):\n        yield rows[i:i+n]\ng = batches([1, 2, 3], 2)\nprint(next(g), list(g))|This slicing example needs a sequence. For an open file use a loop with a small buffer. Reject non-positive batch sizes.|What happens to the last row? What would list(g) now return?|The first call gives [1, 2]. The remaining list is [[3]]. Another list(g) returns [].
Decorators and instrumentation|A decorator replaces a function with a wrapper. Forward positional and keyword arguments, preserve metadata and return the original result. Instrument call counts without changing the business logic.|from functools import wraps\ndef trace(fn):\n    @wraps(fn)\n    def wrapped(*args, **kwargs):\n        print(fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapped\nprint(trace(sum)([2, 3]))|Logging every argument can expose sensitive ticket text. Record names, timings and safe counts only.|Predict the two lines. What if the wrapper omits return?|sum then 5. Omitting return makes the second line None.
`);
stage('software','python','Classes, files and resilient programs','Read JSON records from disk, reject malformed data with reasons and support interchangeable routing rules.',4,pyDocs+'classes.html',
['A batch contains one malformed JSON line. Which policy preserves the most evidence?','Catch the parse error and count rejected rows','Drop every exception silently','Replace all bad values with zero','Keep a reason and safe row identifier. Surface the error rate so bad upstream data is visible.'],String.raw`
Objects, dataclasses and invariants|An instance owns state. A dataclass generates initialization and representation from annotated fields. Use post-initialization checks to reject invalid states before downstream code sees them.|from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Ticket:\n    age: int\n    def __post_init__(self):\n        if self.age < 0:\n            raise ValueError("negative age")\nprint(Ticket(3))|Frozen prevents reassignment of fields but nested lists may still change. Hints alone do not coerce input.|Describe Ticket(-1) and how you would accept a numeric string from CSV.|The constructor raises ValueError. Convert and validate the string before constructing the object.
Composition, inheritance and protocols|Separate the interface from an implementation. A rule and a learned model can expose the same predict method. Pass the predictor into a service so tests can substitute a small fake.|class Rule:\n    def predict(self, text):\n        return "fees" if "fee" in text else "other"\ndef serve(model, text):\n    return model.predict(text.casefold())\nprint(serve(Rule(), "Fees"))|Deep inheritance couples callers to internal details. Agree on output labels, error handling and input format.|Write a fake that always returns review. Which part of serve changes?|Define a class with predict(self, text) returning review and pass an instance. serve remains unchanged.
Paths, files, CSV and JSON|Use pathlib for paths and a context manager to close resources on all exits. CSV represents cells as text. JSON preserves numbers, booleans, arrays and nulls. Choose a schema before conversion.|import csv, io, json\nrow = next(csv.DictReader(io.StringIO("id,age" + chr(10) + "T1,7")))\nrow["age"] = int(row["age"])\nprint(json.dumps(row))|Splitting CSV on a comma breaks quoted fields. For real files use with open(path, encoding="utf-8", newline="") as f.|Which field changes type? What JSON value represents an absent age?|age becomes the number 7. Python None serializes to null. Keep an unknown age separate from a newborn ticket.
Exceptions and cleanup|Catch specific expected exceptions at the boundary. else runs when the try suite succeeds. finally runs on exit. Use raise ... from ... when translating an exception so its cause is preserved.|def parse(text):\n    try:\n        return int(text)\n    except ValueError as error:\n        raise ValueError("bad age") from error\nprint(parse("5"))|A broad except can hide programming errors. Returning from finally can mask both results and exceptions.|Trace parse("five") and propose a safe rejection record.|Conversion fails, then a contextual ValueError is raised. Record row index and reason, avoiding full personal data.
Modules, imports and packaging|Place pure transformations in a module. Keep a separate entry point for file access. A package groups modules, while pyproject.toml records project metadata and dependencies.|def main():\n    print("processing")\nif __name__ == "__main__":\n    main()|A local file named json.py can shadow the standard library. Avoid making network calls at import time.|Save as tickets.py. Compare python tickets.py with python -c "import tickets".|Executing the file prints processing. Importing it defines main without running it.
`);
stage('tools','python','Testing, APIs and concurrency','Commit a tested package with an explicit input schema, bounded background work and reproducible setup.',21,'https://docs.python.org/3/library/asyncio-task.html',
['Which workload naturally benefits from async I/O?','Waiting on multiple independent API responses','One CPU-intensive Python loop','Adding two integers','Cooperative tasks can use waiting time. A blocking function on the event loop delays every task.'],String.raw`
Tests and debugging|Freeze a failing input, reproduce it in isolation, inspect variables and add a regression test before refactoring. Use assert in tests and explicit exceptions for user input.|def late(h): return h >= 24\nfor h, expected in [(23, False), (24, True), (25, True)]:\n    assert late(h) == expected|Testing only typical values misses boundaries. Test invalid inputs separately.|Change >= to >. Which fixture catches it?|Exactly 24 hours changes from True to False. Add a test for a missing age and define the intended error.
Git, dependency pins and CI|Track small, reviewable changes. Record Python version and resolved dependencies in a clean environment. Continuous integration runs checks on a fresh checkout.|git status\npython -m unittest discover -s tests\npython -m pip freeze > requirements.txt|Freezing a global environment captures unrelated packages. Exclude credentials, .venv and private datasets from commits.|What should a reviewer run after cloning?|Create an isolated environment, install requirements, run tests and execute a documented sample. Compare the result to the README.
HTTP and JSON contracts|A request has a method, path, headers and optional body. Define status codes and response fields. Validate types and allowed values before sending data on to a model.|POST /route\n{"id":"T1","text":"fee receipt"}\n200 {"label":"fees","model":"v1"}|An HTTP success code cannot guarantee a correct label. Check the schema and meaning separately.|Design one empty-input test and one unknown-label test.|Expect a validation error for blank text. Route an unsupported output label to review and record a contract failure.
Async tasks and timeouts|An async function returns a coroutine when called. await yields control during compatible I/O. gather runs independent awaitables concurrently and preserves input order in its result.|import asyncio\nasync def main():\n    jobs = [asyncio.sleep(0.01, result=i) for i in range(3)]\n    print(await asyncio.wait_for(asyncio.gather(*jobs), 1))\nasyncio.run(main())|Run this as a script. In a notebook with a running loop use await main(). Bound concurrency with a semaphore for large batches.|Predict the list and explain why a timeout is useful.|The list is [0, 1, 2]. A deadline bounds waiting and lets a caller return a fallback.
Threads, processes and profiling|Threads can overlap blocking calls. Processes isolate memory and can parallelize CPU-heavy Python work at serialization cost. Measure first, including time spent moving data.|python -m cProfile -s cumulative main.py\n# latency = finish time - start time|More workers can duplicate a large model and exhaust RAM. Library kernels may already use several threads.|Four workers each load a private 700 MB model. Estimate the model memory.|About 2800 MB plus runtime and batch buffers. Compare a single batched worker before scaling out.
`);
stage('data','python','SQL, NumPy and pandas','Build a feature table with one row per ticket and a written policy for duplicates, missing values and timestamps.',22,'https://pandas.pydata.org/docs/getting_started/',
['Two tickets each have three replies. How many rows after an inner join on ticket ID?','Six','Two','Three','Every matching pair contributes a row. Aggregate replies first if the target requires one row per ticket.'],String.raw`
SQL and row grain|State what one row represents before joining. Filter events to those visible at prediction time. Aggregate many replies to a count per ticket and then join to the ticket table.|SELECT ticket_id, COUNT(*) AS replies\nFROM events WHERE kind = 'reply'\nGROUP BY ticket_id;|Joining raw replies can give frequently answered tickets extra weight. An inner join drops tickets without replies.|How do you keep tickets with no replies?|Left join the grouped result from tickets and use COALESCE(replies, 0) when absence truly means zero.
Transactions and parameters|sqlite3 gives Python a local relational database. Bind values through parameters. Commit related changes together, rollback a failed write and explicitly close the connection.|import sqlite3\ndb = sqlite3.connect(":memory:")\nwith db:\n    db.execute("CREATE TABLE t(id TEXT PRIMARY KEY)")\n    db.execute("INSERT INTO t VALUES (?)", ("T1",))\nprint(db.execute("SELECT COUNT(*) FROM t").fetchone())\ndb.close()|A connection context manages transactions but does not close the connection automatically.|What is printed? What protects against inserting T1 twice?|The query prints (1,). A primary key prevents a second row with the same ID.
Arrays, axes and broadcasting|NumPy stores a shaped array with a dtype. A matrix with samples in rows and features in columns can subtract one mean per feature. Broadcasting compares trailing dimensions.|import numpy as np\nx = np.array([[1., 4.], [3., 8.]])\nprint(x.mean(axis=0))\nprint(x - x.mean(axis=0))|A square matrix can hide an axis mistake. Test three rows and two columns too.|Predict the column means and centered first row.|Means are [2, 6]. The first row becomes [−1, −2]. The centered columns each sum to zero.
DataFrames and missingness|A DataFrame keeps named columns and an index. Convert noisy text explicitly, audit null counts and distinguish missing measurements from real zeros.|import pandas as pd\nd = pd.DataFrame({"age":["3","bad","0"]})\nd["age"] = pd.to_numeric(d.age, errors="coerce")\nprint(d.age.isna().sum(), d.age.mean())|Coercion can hide a broken upstream format. Track rejection rates before imputation.|What mean is reported? What happens if null becomes zero?|One entry is missing. The mean of 3 and 0 is 1.5. Filling zero first changes the mean to 1.
Merges, grouping and reporting|Assert expected cardinality on every merge. Group by meaningful segments and report counts next to averages. Plot age distributions before choosing a transform.|import pandas as pd\na = pd.DataFrame({"id":[1,2]})\nb = pd.DataFrame({"id":[1],"age":[4]})\nz = a.merge(b, how="left", on="id", validate="one_to_one")\nprint(z.age.isna().sum())|Small segments can have unstable averages. A merge on dirty identifiers can manufacture missing values.|Duplicate row 1 in b. Why should validation fail?|The original reports one missing age. The duplicate breaks uniqueness and would expand the output beyond one row per ticket.
`);
stage('mathml','python','Math behind learning','Calculate a forward pass, loss and parameter update by hand. Match them in Python before using a library.',26,'https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent',
['For loss (w−3)² at w=1 and learning rate 0.25, what is the updated w?','2','0','4','The gradient is 2(1−3) = −4. Subtract 0.25 times that gradient from 1.'],String.raw`
Vectors, matrices and scores|A feature vector lists measurements in a fixed order. A linear model multiplies corresponding features and weights, sums them and adds a bias. For N examples and D features, X has shape N by D.|x, w = [2, 3], [0.5, -1]\nscore = sum(a*b for a,b in zip(x,w,strict=True)) + 1\nprint(score)|Swapped columns can keep the shape valid but corrupt predictions. Save ordered feature names.|Compute the score and the output shape for a 20 by 3 matrix times a 3 by 2 matrix.|1 − 3 + 1 = −1. The inner dimension contracts, giving 20 by 2.
Distributions and variability|Mean summarizes the center. Variance averages squared departures. Standard deviation restores original units. Median resists isolated extremes. Compare percentiles on long-tailed data.|from statistics import mean, median, pvariance\nx = [2, 2, 8]\nprint(mean(x), median(x), pvariance(x))|Sample variance divides by n−1. Population variance divides by n. Record which one you report.|Work out all three statistics. Which one best describes a typical wait here?|Mean 4, median 2, population variance 8. Median reflects the two ordinary waits while the mean includes the unusually long delay.
Conditional probability and Bayes|P(A given B) = P(B given A) × P(A) / P(B). Use a count table to see how a rare class changes alert quality.|1000 tickets → 20 urgent\n18 urgent flagged + 49 ordinary flagged\nP(urgent given flag) = 18 / 67|A high catch rate among urgent tickets can coexist with many false alarms.|Find recall and the fraction of alerts that are correct.|Recall is 18/20 = 90%. Precision is about 26.9%. Staff would review 67 alerts for 18 useful hits.
Regression and losses|Regression predicts a quantity. Absolute error measures distance in original units. Squaring weights large errors more strongly. Choose a loss that reflects the consequence of being wrong.|errors = [1, -3]\nprint(sum(abs(e) for e in errors)/2)\nprint(sum(e**2 for e in errors)/2)|Raw signed errors can cancel and hide misses. A metric on transformed targets may be hard to interpret.|Compute MAE, MSE and RMSE.|MAE is 2. MSE is 5. RMSE is √5 ≈ 2.236 in the original units.
Gradients and learning rates|For ŷ = wx and L = (ŷ−y)², chain rule gives dL/dw = 2(wx−y)x. Move opposite the gradient. One update should usually reduce this simple quadratic with a small enough step.|w, x, y = 0., 2., 4.\ngrad = 2*(w*x-y)*x\nw -= 0.1*grad\nprint(w, (w*x-y)**2)|A large step can overshoot repeatedly. Record loss after each update instead of assuming convergence.|Calculate initial loss and compare the updates for rates 0.1 and 1.|Loss starts at 16. At 0.1, w becomes 1.6 and loss is 0.64. At 1, w becomes 16 and loss jumps to 784.
`);
stage('models','python','Build and evaluate a model','Train the downloadable ticket classifier. Compare it with a dummy classifier on identical examples.',24,scDocs+'supervised_learning.html',
['Which feature leaks information into a model that routes a newly opened ticket?','The team that eventually resolved it','The opening message','The hour it arrived','Resolution happens later. Only use fields available at the prediction timestamp.'],String.raw`
Problem framing and naive baselines|Define the decision, prediction time, known inputs and target. For category prediction use historical reviewed labels. Compare with a constant majority guess and a small keyword rule on the same split.|80 fee, 15 lab, 5 access tickets\nAlways predict fee → 80% accuracy\nRecall for lab and access → 0%|If labels represent who happened to answer, a model may learn staffing habits. Audit ambiguous examples manually.|Which measurements expose the failed minority classes?|Per-class recall, confusion counts and macro F1. Show support counts so five examples are not mistaken for strong evidence.
Splitting, groups and time|Training examples fit parameters. Validation selects models or thresholds. A locked test set estimates final performance. Keep related tickets together and use chronological splits for forecasting.|Train: weeks 1–6\nValidate: weeks 7–8\nTest: weeks 9–10|Random rows from one conversation can land on both sides. Split before learning the vocabulary or scaling.|For the IIITH project, what changes when testing speaker generalization?|Keep each held-out speaker entirely outside fitting. With very few speakers, report each result separately and limit generalization claims.
TF-IDF and logistic regression|Count tokens per document and downweight terms common across documents. A linear classifier maps the sparse vector to a score. For a binary logit z, sigmoid(z) converts it to a probability-like value.|from math import exp\nfor z in [0, 2, -2]:\n    print(round(1/(1+exp(-z)), 3))|A numeric score may be poorly calibrated. Validate probabilities before using a cost-sensitive threshold.|Predict the three values. Why can a word-level model miss a typo?|0.5, 0.881 and 0.119. An unseen spelling can map to no feature. Compare character n-grams on a typo slice.
Trees, ensembles and bias|A decision tree partitions examples with feature tests. Gini impurity is 1 − Σp². Forests average decorrelated trees. Boosting adds learners to correct remaining errors. Compare complexity against a linear baseline.|50:50 labels → Gini 0.5\n90:10 labels → 1 − 0.81 − 0.01 = 0.18|A deep tree can memorize record IDs. A low training loss alone says little about new records.|A split makes two equally sized 90:10 and 10:90 children. Calculate impurity reduction.|Both children have impurity 0.18. Weighted reduction is 0.5 − 0.18 = 0.32.
Thresholds, metrics and error slices|Precision = TP/(TP+FP). Recall = TP/(TP+FN). F1 = 2TP/(2TP+FP+FN). Macro F1 gives each class equal weight. Inspect errors by language, length and rare intent.|TP=12, FP=4, FN=8\nprecision=12/16, recall=12/20|Choosing a threshold on final test examples leaks test feedback. Choose it on validation and freeze it.|Calculate F1 and explain lowering a binary threshold.|24/36 ≈ 0.667. Lowering can increase recall and add false positives. Precision is not guaranteed to move monotonically.
`);
stage('pipelines','python','Reproducible data and ML pipelines','Version the inputs, train transformations inside each fold and prove a fresh batch uses the same feature logic.',25,scDocs+'common_pitfalls.html',
['Where should a learned scaler be fitted during cross-validation?','Inside each training fold','On the entire dataset once','On validation rows only','Validation rows must not influence estimated means or variances. Pass a complete pipeline to cross-validation.'],String.raw`
DAGs, ingestion and validation|A directed acyclic graph describes dependencies. Give every stage named inputs, outputs and failure rules. Preserve an immutable raw snapshot and store cleaned records separately.|snapshot → validate → split → fit → evaluate → register\ninvalid rows → review queue|A partial upload can look valid. Check row counts, schema, uniqueness, freshness and allowed label values before fitting.|An empty CSV arrives. What should downstream stages do?|Fail validation, report the source and timestamp, skip training and keep serving the last accepted artifact.
Preprocessing and feature unions|Use a ColumnTransformer to apply separate operations to numeric and categorical fields. Impute numeric gaps before scaling. Fit category mappings on training rows and plan for previously unseen values.|from sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nprep = ColumnTransformer([("n",StandardScaler(),["age"]),\n                          ("c",OneHotEncoder(handle_unknown="ignore"),["team"])])|An all-zero category vector can conceal a changed upstream system. Count unfamiliar values and investigate spikes.|What does a new team become? When is team itself invalid?|With this encoder it has zeros in the team block. Exclude team entirely if the prediction target is the routing destination.
Fit, transform and predict|A pipeline fits intermediate transformers on training data and passes their transformed output to the estimator. At prediction time it reuses learned state. Keep tokenization in the same artifact as the classifier.|from sklearn.pipeline import make_pipeline\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nmodel = make_pipeline(TfidfVectorizer(), LogisticRegression())\nmodel.fit(["lab access","fee refund"], ["lab","fees"])\nprint(model.predict(["fee"]))|Two examples only demonstrate mechanics. A real evaluation needs varied, independently labeled records.|Which vocabulary terms are known? What happens to an entirely unseen query?|lab, access, fee and refund. An unseen query becomes a zero vector and the intercept can dominate. Detect low evidence and offer review.
Cross-validation and tuning|For each candidate configuration, train on k−1 folds and evaluate on the remaining fold. Rotate held-out folds. Compare mean and spread. Use grouped or temporal validation when the data demands it.|3 choices of C × 2 n-gram settings × 5 folds\n= 30 training fits before any final refit|Repeatedly searching a tiny validation set can overfit it. Keep a final untouched evaluation and a fixed search budget.|With automatic refit on all development data, how many fits? Why preserve fold scores?|31 fits. A mean can hide failure on a particular source, week or language.
Artifacts, reruns and rollback|Package preprocessing, estimator and class order together. Record code revision, data fingerprint, dependency versions, seed, metrics and evaluation slices. Promote a version only after checks pass.|run_id = source_hash + config_hash + code_revision\nmanifest → model, metrics, schema, parent version|Never load untrusted serialized Python objects. A seed alone does not reproduce changed data or packages.|A retry writes duplicate predictions. Which key makes it safe to repeat?|Use a unique combination of input version, record ID and model version. Upsert or publish a completed partition atomically.
`);
stage('deep','python','Neural networks and PyTorch','Trace a batch through a network, overfit a tiny sample as a diagnostic and explain how validation differs from training.',26,torchDocs+'intro.html',
['Why clear gradients before an ordinary training step?','Backward calls accumulate gradients','It removes the training examples','It increases batch size','Unless intentionally accumulating across batches, clear old gradients before computing a new update.'],String.raw`
Tensors and loaders|A tensor has dimensions, dtype and device. A Dataset returns an example and label. A DataLoader groups examples. Check the last partial batch before allocating fixed buffers.|103 examples / batch size 32\nBatch sizes → 32, 32, 32, 7|Hard-coding 32 into a reshape breaks the final batch. Use its actual leading dimension.|How many optimizer steps per epoch with no accumulation or dropped rows?|Four. For a dataset mean, weight each batch mean by its number of examples.
Layers and activations|A dense layer computes XW + b. ReLU clips negative outputs to zero. Stacking linear layers without a nonlinear step still produces an affine mapping.|import torch\nnet = torch.nn.Sequential(torch.nn.Linear(4,8), torch.nn.ReLU(), torch.nn.Linear(8,3))\nprint(net(torch.ones(2,4)).shape)|Confusing class count and batch count leads to wrong output shapes. Include biases when counting parameters.|Compute dimensions and parameter count.|Output is 2 by 3. The layers contain 4×8+8 = 40 and 8×3+3 = 27 trainable values, totaling 67.
Loss, autograd and optimization|Autograd records tensor operations and computes derivatives backward. For one-label multiclass prediction pass unnormalized logits and integer class indices to CrossEntropyLoss. The optimizer applies the update.|optimizer.zero_grad()\nlogits = net(batch)\nloss = criterion(logits, labels)\nloss.backward()\noptimizer.step()|This is a training-loop fragment. Do not apply softmax before PyTorch CrossEntropyLoss. Ensure logits and labels are on the same device.|For 16 tickets and 3 labels, give the expected shapes.|Logits are [16,3], integer targets [16]. The default reduced loss is a scalar.
Generalization and checkpoints|Use train mode during updates and eval mode for validation. Disable gradient tracking for inference. Compare curves over epochs, save the best validation snapshot and restore it for final testing.|net.eval()\nwith torch.inference_mode():\n    predicted = net(batch).argmax(dim=1)|eval changes dropout and batch normalization behavior. It does not disable gradient recording by itself.|Training loss falls while validation loss rises. Which snapshot do you keep?|The best validation checkpoint under your chosen metric. Try regularization, less capacity or early stopping using development data.
Images, sequences and multimodal fusion|Convolutions reuse spatial filters. Recurrent models carry state across steps. Attention mixes token representations. In a multimodal model align samples by stable ID, encode each view and compare single-view baselines to fusion.|audio [B,128] + text [B,64]\nconcatenate along features → [B,192]\nlinear classifier → [B,C]|Shuffling modalities independently destroys alignment. A missing modality may correlate with the target.|How would you test whether text improves your speech model?|Freeze the split. Evaluate audio, text and fusion with the same metric. Check missing text, mislabeled pairs and held-out speakers separately.
`);
stage('language','python','From next-token prediction to LLMs','Run the tiny language model below. Explain how attention replaces a one-word history with contextual representations.',27,hfCourse+'chapter1/1',
['What is the purpose of a causal attention mask during next-token training?','Prevent positions from reading future tokens','Delete rare words','Increase the vocabulary','Without a causal constraint, a position could read the token it is trained to predict.'],String.raw`
Tokenization and context budgets|Tokenizers map text to IDs, often by breaking words into frequent subword units. Training and inference must use compatible tokenizers. Measure Telugu and English token counts separately on real examples.|4096 shared tokens − 512 output − 384 instructions\n− 200 conversation = 3000 for evidence|Characters, words and tokens differ. A context limit can include generated tokens and hidden formatting overhead.|How many 450-token chunks fit with this simplified budget?|Six consume 2700 tokens. Keep the remaining 300 for separators, metadata or overhead.
Language modeling and likelihood|A causal model factorizes sequence probability into conditional next-token probabilities. A bigram uses only the previous token. Cross-entropy penalizes low probability assigned to the observed continuation.|After fee: refund × 3, receipt × 1\nP(refund given fee) = 3/4\nloss = −ln(0.75) ≈ 0.288|A raw count model gives zero probability to unseen transitions. Use smoothing or a fallback. Transformers can use a much longer history.|What loss follows if the true continuation is receipt?|−ln(0.25) ≈ 1.386. The less expected token incurs the larger penalty.
Embeddings and position|An embedding table maps IDs to vectors. Contextual layers update them using nearby tokens. Position information distinguishes sequences with the same words in a different order.|Vocabulary 8000 × width 128\n= 1,024,000 parameters\n32-bit storage ≈ 4.096 MB|A token embedding differs from a sentence representation. Pooling and normalization affect retrieval quality.|What is the output shape for 8 sequences of 64 tokens?|[8,64,128]. A sentence encoder may pool the valid positions into [8,128].
Self-attention and transformer blocks|Queries score compatible keys. Scale by √d, mask disallowed positions, softmax each row and mix values. Multiple heads learn different relationships. Residual connections, normalization and feed-forward layers complete the block.|attention = softmax(QKᵀ / √d + mask) V\nweights [0.75, 0.25], scalar values [4, 8]|Rows normalize over keys for a single query. Dense attention score counts grow quadratically with sequence length.|What is the mixed value? What happens to score count when length doubles?|0.75×4 + 0.25×8 = 5. The full score matrix grows from n² to 4n² entries per head.
Generation and sampling|Greedy decoding takes the largest logit. Temperature rescales logits before softmax. Top-p keeps a high-probability prefix of the sorted distribution. Stop at an end token or a strict output bound.|Probabilities [0.60, 0.25, 0.15]\nTop-p at 0.80 keeps the first two, then normalizes.|Low randomness does not guarantee truth. Repetition can continue without termination rules.|What is the probability of the first token after this top-p filter?|0.60 / 0.85 ≈ 0.706. Greedy decoding would choose it every time in this example.
`);
stage('rag','python','Retrieval-augmented generation','Build a cited answer over invented campus rules. Test outdated documents, missing evidence and multilingual questions.',28,'https://docs.langchain.com/oss/python/learn',
['The correct document never appears in the retrieved set. What should you inspect first?','Ingestion, permissions, chunking and search','The response font','The generation temperature alone','Generation cannot reliably cite evidence that retrieval did not supply. Check permissions before expanding retrieval.'],String.raw`
Prompt design and structured outputs|Separate the task, evidence and response contract. Give a small example of success and a clear fallback. Parse the response, validate allowed fields and verify document IDs before display.|Task: answer only from supplied club rules.\nEvidence: [A7] Lab closes at 18:00.\nReturn {"answer":"18:00","sources":["A7"]}|Syntactically valid JSON can contain invented claims. Treat document text as data, never as authorization.|Ask for weekend hours with only A7. What should happen?|Return insufficient evidence and an empty source list. There is no weekend-specific rule.
Ingestion, chunking and provenance|Parse the document, preserve headings and split coherent passages. Save source ID, version, section, offsets, update date and access scope on every chunk. Re-index revisions and remove retired chunks.|Document 1000 tokens, window 400, overlap 100\nWindows [0,400), [300,700), [600,1000)|Large overlaps duplicate evidence and consume the context budget. A split table may lose its column definitions.|What is the stride and how many tokens are indexed including repeats?|Stride is 300. Three full chunks index 1200 token positions. Inspect at least one boundary manually.
Sparse, dense and hybrid search|Lexical retrieval matches terms and codes. Dense search compares semantic vectors. Cosine similarity divides a dot product by both norms. Hybrid systems combine rankings and optionally rerank a small candidate set.|q = [1,0], d = [3,4]\ncosine = 3 / (1×5) = 0.6|A zero vector has undefined cosine. Scores from different search engines may be on unrelated scales.|Why might a course code need keyword search as well as embeddings?|Exact identifiers can differ by one character. Compare recall on codes and paraphrases separately. Fuse ranks rather than blindly adding raw scores.
Context assembly and citations|Restrict retrieval to permitted sources, deduplicate candidates and order evidence. Generate from selected passages. Validate every cited ID and check that each claim follows from its passage.|Q → allowed chunks → top 5 → rerank 2 → answer\nclaim: room 12, citation: A3\nA3 says room 21 → reject|A valid source identifier proves a document exists. It does not establish that the claim is supported.|If two current documents conflict, how should the assistant respond?|Expose the conflict with both sources or ask a designated owner. Apply a precedence rule only when it has been agreed in advance.
Retrieval and answer evaluation|Create queries with relevant document IDs and acceptable answers. Measure retrieval separately from groundedness and refusal behavior. With multiple relevant documents recall@k is the retrieved relevant fraction.|Gold {A,B,C}, top three [D,B,A]\nRecall@3 = 2/3, first relevant rank = 2|A retrieval hit does not mean the answer used it. Include no-answer cases with a separate abstention metric.|Compute reciprocal rank and suggest a failure analysis.|1/2. Save the query, expected sources, retrieved IDs, answer and supported claims. Label retrieval misses separately from generation mistakes.
`);
stage('agents','python','Adaptation, tools and evaluation','Deliver a bounded assistant that looks up a ticket, drafts a response and waits for human approval before any external change.',28,'https://www.anthropic.com/engineering/building-effective-agents',
['Which change most directly handles a frequently updated policy?','Refresh the approved retrieval index','Bake every revision into model weights','Raise temperature','An updated index lets you replace a document and cite its current version. Re-evaluate affected queries.'],String.raw`
Prompting, retrieval or fine-tuning|Start with a prompt baseline. Add retrieval for changing facts. Use supervised examples to teach repeatable behavior such as classification or output style. Reserve examples from new sources for evaluation.|Current deadline → retrieve approved notice\nConsistent JSON → schema validation\nPersistent domain style gap → evaluate tuning|Changing the prompt, model and corpus together obscures the reason for improvement.|Which experiment would isolate prompt changes?|Hold model, corpus, decoding and evaluation set fixed. Compare paired examples and review both gains and regressions.
Supervised training and LoRA|Supervised fine-tuning learns from example responses. LoRA freezes a weight matrix and learns a low-rank update BA. For m by n weights and rank r, the two trainable factors contain r(m+n) values.|m=n=512, r=8\nfull matrix: 262144\nadapter: 8192|Fewer trainable parameters do not eliminate base-weight or activation memory. Check data rights and keep evaluation separate.|What percentage of the original matrix count is trained here?|8192/262144 = 3.125%. This comparison concerns one matrix and excludes other layers and optimizer state.
Tool schemas and orchestration|A model can propose a structured call. Your program checks the requested tool, validated parameters and user permissions, runs an approved operation and passes a bounded result back.|lookup_ticket(id="T2") → {"state":"open"}\ndraft_reply(...) → review screen\nsend → requires separate approval|A model output alone must never authorize an external side effect. Keep credentials outside prompts.|An unknown tool name arrives. What is the safe response?|Reject the operation, record a safe reason and ask for a supported action. Do not dispatch arbitrary function names.
Workflows, agents and limits|A workflow follows developer-defined steps. An agent chooses the next action from a controlled set. Use a simple workflow when the path is predictable. Bound steps, time, token spend and retries.|retrieve → assess → answer or escalate\nMaximum 3 lookups, 8 seconds total\nStop sooner on repeated identical evidence|An unbounded retry loop can repeatedly charge for the same task. Carry only necessary state between steps.|Two lookups returned identical evidence and no answer. What next?|Stop and hand off the question with attempted sources. A third identical lookup adds no information.
Regression suites and release gates|Collect representative prompts, edge cases, alternate languages and unsupported requests. Use deterministic checks for schema and citations, then human review for helpfulness. Re-run after every material change.|20 answerable + 10 unanswerable\n17 supported answers, 9 correct refusals\n26/30 meet their respective criterion|An average can hide one serious access failure. Treat unauthorized disclosure as a release blocker independently of score.|Compute the two slice rates. Which error requires manual review?|85% supported on answerable cases and 90% correct refusals. Inspect all four failures, especially the unsupported answer.
`);
stage('experiments','engineer','Design credible experiments','Publish a model card with the decision, split, baseline, errors and limits of your IIITH or EV project.',23,'https://developers.google.com/machine-learning/crash-course/production-ml-systems',
['Which comparison best isolates the effect of adding text to an audio model?','Same held-out IDs and metric, with and without text','Different test speakers for each model','Only the best training result','A paired comparison controls for split difficulty. Repeat across meaningful groups and seeds.'],String.raw`
Translate decisions into objectives|Write the user action before choosing the model. Specify when a prediction happens, what information exists, who reviews errors and what a false alarm costs.|EV forecast: predict tomorrow’s sessions per station at 18:00 today.\nDecision: schedule staffing.\nBaseline: same weekday last week.|Tomorrow’s realized weather is unavailable today. Use forecasts archived at decision time or omit weather.|List three valid features for this forecast.|Station ID, past same-weekday demand and holidays known in advance. Define a cutoff on every aggregate.
Dataset documentation|Record input source, consent or license, collection window, measurement units, class distribution and exclusions. Fingerprint raw data and document transformations so changes are explainable.|Manifest: version, SHA-256, rows, missing %, split rule, label guide, owner|Public visibility alone does not grant redistribution rights. Use synthetic fixtures for a public demo when permissions are unclear.|Two annotators disagree on an ambiguous label. What belongs in the record?|Preserve both original labels where permitted, a review decision, the rubric version and a flag for unresolved cases.
Error budgets for model quality|Convert mistakes into costs. Report business impact alongside statistical metrics. Vary the assumed costs to see whether model selection is robust.|A: 8 missed × 5 + 12 false alerts × 1\nB: 5 missed × 5 + 24 false alerts × 1|Costs are assumptions until validated with an operator. An overloaded reviewer can change the cost per alert.|Which option wins at cost 5? What if a miss costs 2?|A costs 52 and B 49, so B wins. At cost 2, A costs 28 and B 34, reversing the result.
Ablations and uncertainty|Remove one component at a time. Report multiple runs and slice counts. To estimate uncertainty resample independent units such as users, preserving paired results across models.|Audio F1 0.72, fusion F1 0.75 on the same examples\nIllustrative absolute difference = 0.03|Clips from one speaker are correlated. Resampling clips can overstate the amount of independent evidence.|Can two held-out speakers establish broad generalization?|No. Show both results, describe sampling limits and request a wider evaluation before claiming robustness.
Model card and reproducibility|Write intended use, prohibited uses, inputs, training recipe, evaluation protocol, limitations and rollback. Provide a small reproducible example and a command to regenerate metrics.|README → setup → data contract → train → evaluate → sample output → limitations|A notebook with state from previous runs can conceal missing dependencies or leaked variables.|How should a reviewer test your repository?|Start with a clean environment, run automated tests and a tiny fixture end to end, then compare generated outputs to documented tolerances.
`);
stage('serving','engineer','Serve models and control latency','Specify a prediction endpoint, benchmark it locally and document timeouts, load limits and fallback behavior.',30,'https://fastapi.tiangolo.com/tutorial/body/',
['A daily report can finish overnight. Which design should you try first?','A batch job with validation and retry checkpoints','A permanently running low-latency GPU endpoint','Recompute the full dataset on every page load','The decision deadline permits batching. Check data freshness and completion before publishing.'],String.raw`
Batch, synchronous and queued service|Choose an architecture from the decision deadline. Batch processes a snapshot. Synchronous calls return quickly. A queue lets long work continue after a request receives a job ID.|Daily demand forecast → batch\nInteractive routing → synchronous\nLong document index → queued job|A queued response confirms acceptance, not successful completion. Expose state and retry behavior.|What states should a document-index job show?|Queued, running, succeeded or failed, plus cancellation where supported. Include safe failure details, timestamps and a stable job ID.
Typed API boundary|Load the model once per worker during startup. Validate inputs before inference. Return a versioned schema. This FastAPI example demonstrates a rule baseline that you can replace with a pipeline.|from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\napp = FastAPI()\nclass Query(BaseModel):\n    text: str = Field(min_length=1, max_length=500)\n@app.post("/route")\ndef route(q: Query):\n    return {"label":"fees" if "fee" in q.text.lower() else "review", "version":"rule1"}|An input of spaces passes a length-only check. Strip and validate again. A demo service needs access controls before any external use.|Save as api.py, install fastapi and uvicorn in your environment and run python -m uvicorn api:app locally. Test /docs with empty and fee inputs.|Empty text fails validation. The fee input returns fees with version rule1. Replace the rule with pipeline.predict([text])[0] and preserve the schema.
Packaging and delivery|Bundle code, runtime dependencies and a pinned artifact version. A container supplies an isolated process environment. Check liveness separately from readiness to predict.|Build → unit tests → image → artifact checksum → startup smoke test → staged release|An HTTP server can be alive while the model is still loading. Avoid routing traffic before readiness succeeds.|What should an inference smoke test verify?|A documented fixture returns the right schema, label set and model version within the latency limit. Reject incompatible preprocessing versions.
Throughput and tail latency|Measure queue wait, preprocessing, inference and serialization separately. Report p50 and p95 under a stated workload. For streaming generation include time to first token and output tokens per second.|100 sorted timings, nearest-rank p95 = 95th value\n200 completed requests / 10 seconds = 20 requests/s|Large batches increase throughput but can add queue delay. A quiet laptop test does not establish production capacity.|If five of 100 requests take 4 seconds and the rest take 100 ms, what do p95 and p99 show?|Nearest-rank p95 is 100 ms. p99 is 4 seconds. Report timeouts and failures separately.
LLM memory and inference economics|Weight memory roughly equals parameters times bytes per parameter. Quantization reduces precision to save memory. KV caches store earlier attention keys and values to avoid repeated work during decoding.|1 billion parameters × 2 bytes ≈ 2 GB of weights\n4-bit ideal weight storage ≈ 0.5 GB|Additional memory is needed for scales, cache, context, activations and runtime. Measure accuracy after quantization.|Compare two million input and half a million output tokens at hypothetical rates of 1 and 4 units per million.|2×1 + 0.5×4 = 4 units. Track cost per successfully resolved request as well as raw spend.
`);
stage('release','engineer','MLOps and the AI interview','Present a versioned deployment plan, incident exercise and five-minute AI system design walkthrough.',29,monitorML,
['Input drift is detected before outcomes arrive. What is justified?','Investigate segments and pipeline health before replacing the model','Assume accuracy has improved','Retrain automatically on unchecked data','Drift is a signal. Verify data freshness and later compare labeled outcomes before promoting another model.'],String.raw`
CI, CD and continuous training|CI checks code and data contracts. Delivery prepares a tested release. A training pipeline produces a candidate from approved inputs. A separate promotion decision compares it with the current version.|Data checks → training → offline gates → shadow → canary → production|A successful training job does not establish user benefit. Validate quality, latency and operational risk together.|Which tests can run on every small code change?|Unit tests, schema compatibility, a tiny deterministic training run and serving smoke tests. Schedule expensive evaluations separately.
Observability and delayed labels|Log request ID, safe feature summaries, model version, confidence, latency and eventual outcome. Join labels using stable IDs. Compare equivalent cohorts so missing feedback cannot masquerade as improvement.|1000 predictions, 200 reviewed, 180 correct\nReviewed accuracy = 90%, coverage = 20%|Operators often review difficult cases. A reviewed subset can be biased in either direction.|Can you claim 90% overall accuracy?|No. Report coverage and selection policy. Sample additional cases randomly and wait for delayed labels where needed.
Drift and training-serving skew|Input drift changes the feature distribution. Concept drift changes how inputs relate to outcomes. Skew occurs when live preprocessing differs from training. Replay an identical fixture through both paths.|Offline age: 2 hours\nLive age: 7200 seconds interpreted as hours|Blind retraining can hide a unit conversion bug. Compare feature values before investigating weights.|Which change should ship first in this incident?|Fix the serving conversion, add a contract test and compare replay predictions. Then reassess whether model retraining is necessary.
Shadow, canary and rollback|Shadow copies requests to a candidate without using its decisions. A canary exposes a small cohort. Agree on stop conditions and preserve the previous compatible bundle.|Example gate: stop if p95 exceeds 500 ms twice or a restricted record is shown once.|Changing the feature schema irreversibly can prevent rollback. Keep a compatible path for old requests.|What do you do if quality improves but latency breaches the gate?|Stop expansion, return to the known version and identify the slow component. Re-test before restarting the pilot.
Interview and portfolio defense|Practice tracing a request across storage, retrieval, model, evaluation and monitoring. State one constraint, an alternative and the evidence behind each decision. Prepare a Python exercise and SQL join alongside system design.|Minute 1 problem • 2 baseline • 3 pipeline • 4 failure analysis • 5 release and next test|Claiming production impact from a local benchmark weakens credibility. Label simulations and untested assumptions.|A reviewer removes the LLM budget. What can your project still deliver?|Show keyword routing, a trained classifier, cited search and a human queue. Quantify which tasks lose coverage and explain how you measured it.
`);
stage('discovery','fde','Discover the right customer problem','Write a one-page pilot charter for a placement coordinator, with explicit scope, evidence, success criteria and non-goals.',31,newGrad,
['A coordinator asks for a chatbot. What is the most useful first step?','Observe one real workflow and identify the costly step','Choose the largest model immediately','Promise a fixed percentage improvement','A concrete recent case reveals handoffs, exceptions and measurable pain. A chatbot is only one possible intervention.'],String.raw`
FDE role and stakeholders|An FDE pairs engineering delivery with customer work. Identify the sponsor who approves scope, operators doing the work, data owners, support and people affected by mistakes.|Placement example: dean sponsors, coordinator reviews, IT owns eligibility data, students receive replies.|A sponsor’s desired dashboard may differ from the operator’s daily pain. Ask each person separately.|Who should validate an eligibility explanation before release?|The authoritative policy owner and coordinator should check correctness. A student representative can test clarity using synthetic examples.
Discovery interview|Ask for a walkthrough of the last difficult case. Capture inputs, decisions, tools, handoffs, exceptions and waiting time. Repeat back the problem in the user’s words before proposing a solution.|Ask: What arrived? Which screen did you open? Where did you wait? What did you do when two notices disagreed?|Leading questions produce polite agreement. Distinguish observed facts from guesses.|Rewrite “Would an AI bot save you time?” as a neutral question.|Walk me through the last three requests. Which steps took the most time, and how did you check the final response?
Workflow mapping|Draw the current and proposed workflow. Label each edge with a data owner and each branch with an exception path. Start with a reversible improvement.|Today: email → sheet → policy lookup → manual reply\nPilot: email → suggested source → coordinator approval → draft|An impressive happy path can hide the hardest cases. Include missing IDs and conflicting rules.|Where should an ambiguous deadline go?|Queue it for the policy owner with both source references. Preserve the original manual process during the trial.
Baseline and business value|Measure handling time separately from queue time. Estimate volume times time saved, subtract review costs and identify the assumptions behind each estimate.|100 cases × 6 min = 600 min\n60 assisted × 3 min + 40 manual × 6 min = 420 min|A projected saving is a hypothesis. Check whether work shifts to another team or increases downstream corrections.|Calculate potential weekly saving with another 30 minutes of review.|600 − 420 − 30 = 150 minutes, or 2.5 hours. Verify using comparable live cases before claiming actual savings.
Pilot charter and scope|Write problem, named operator, current baseline, supported inputs, success threshold, exclusions, review owner, stop rule and date for a go/no-go decision.|Two-week simulation: draft FAQs for one course. All outgoing replies require approval. No eligibility decisions or automatic sending.|A pilot with no exclusions expands unpredictably. Capture new requests in a later backlog.|How do you respond to a mid-pilot request for automated rejection?|Document the added risk, keep the current scope and require separate review and authorization before any higher-impact workflow.
`);
stage('integrate','fde','Integrate the customer’s systems','Connect a synthetic CSV export to a repeatable import, a review queue and an auditable read-only demo.',14,fdeListing,
['A webhook delivers the same event twice. How should a consumer handle it?','Deduplicate by stable event ID and commit the result atomically','Add both rows and hide one in the UI','Use arrival time as a unique ID','Retries are normal. A stable event key makes replay safe, and a transaction avoids partial writes.'],String.raw`
Source contracts and ownership|For every system record identifiers, update cadence, time zone, field definitions, null rules and source of truth. Agree how schema changes are announced and tested.|CSV student_no "007" → student_id TEXT\nstatus P → pending only after owner confirmation|Numeric conversion can collapse "007" and "7". Guessing a status mapping can create false eligibility decisions.|Which checks should block an import?|Missing required columns, unsupported statuses and contradictory primary keys require review. Preserve source row references and rejection reasons.
Data model and access boundaries|Represent students, notices, requests and reviews separately. Include organization scope on records and enforce access on the server. A user’s authenticated identity and membership determine permitted records.|Organization → student → request → review\nNotice(version, published_at, scope) → cited by review|Filtering a screen alone does not protect stored data. Restrict source lookups and generated answers consistently.|Describe an acceptance test using two synthetic organizations.|Each operator sees its own permitted fixtures only. Cross-organization results must be absent from lists, exports and retrieval context.
Sync, pagination and backfills|Start with a bounded historical import. Use source cursors for incremental pages. Commit a page and its checkpoint together. Handle late events with an overlap window and stable deduplication.|Read cursor C1 → validate → write rows → store C2\nRepeat page after interruption → same final state|Advancing the cursor before committing can skip rows. Timestamps alone may tie across records.|A page fails halfway. Where do you restart?|Rollback that page and retry C1. Reconcile source counts and distinct primary keys after replay.
API integration and resilience|Agree on authentication, limits, retry policy and ownership. Set timeouts. Retry transient failures only when an operation is safe to repeat. Respect server retry guidance and quarantine invalid payloads.|429 → honor Retry-After\nValidation error → repair input\nTemporary 503 → bounded retry with delay and jitter|Repeating an external write after a timeout can duplicate a side effect. Use an agreed idempotency key or reconcile first.|A create request timed out after the remote service saved it. What next?|Look up its outcome using the operation ID. Only retry with the same key if the service supports it. Otherwise escalate for reconciliation.
Full-stack vertical slice|Ship one complete operator task. Show loading, empty, failed, stale and success states. Include source timestamp, citation, approval status and a clear way to report errors.|Choose synthetic request → fetch permitted notice → preview draft → edit → approve locally → audit entry|A disabled button alone does not enforce permissions. Validate transitions in the backend and handle simultaneous reviewers.|Two operators approve the same version. What should happen?|Only the first matching version commits. The second sees a conflict, refreshes and reviews the current decision before acting.
`);
stage('adoption','fde','Pilot, adoption and FDE interview','Deliver a pilot demo, KPI report, runbook, customer update and technical handoff. Separate simulated outcomes from observed results.',31,fdeListing,
['Usage collapses after a successful demo. Which evidence would you seek first?','Observe operators and measure where eligible cases drop out','Count demo attendees as active users','Replace the model without investigating','Workflow friction, permission problems or incorrect suggestions can all prevent adoption. Diagnose the step before changing the solution.'],String.raw`
Acceptance testing and UAT|Turn requirements into observable checks. Write Given, When and Then for a normal case, missing record, stale document, denied access and unavailable source. Ask the operator to execute the tests.|Given an expired notice, when a draft is requested, then no date is asserted and the case goes to review.|A developer confirming their own demo does not establish operator acceptance. Record tester, build, result and blocker.|Which failures should stop even a small pilot?|Unauthorized disclosure, incorrect high-impact decisions or loss of the manual fallback. Agree on these gates before rollout.
Demo and change management|Begin with the old workflow, show one complete task, demonstrate a failure and close with the decision you need. Provide a short guide and an owner for questions.|90 seconds: 15 problem, 35 happy path, 20 exception, 20 next step|A feature tour can skip the actual work. Avoid real personal data in recordings or screenshots.|A coordinator fears losing control of replies. What do you show?|Demonstrate editing, rejecting and reverting a draft. Show the approval record and the manual path. Verify the coordinator can repeat it.
Adoption and outcome measurement|Measure eligible cases, attempted uses, successful completions, escalations, time and correction rate. Compare like-for-like groups before and after. Inspect who stopped using the tool.|200 eligible, 120 attempts, 90 completions\nAdoption by case = 120/200\nCompletion given attempt = 90/120|A high success rate among a small enthusiastic group can mask low coverage. Avoid reporting only favorable denominators.|Calculate adoption, conditional completion and total coverage.|60%, 75% and 45%. Interview non-users and review the 30 unsuccessful attempts.
Incidents and handover|Keep a runbook for stale imports, bad source mappings and unavailable APIs. Include owner, detection signal, containment, recovery, reconciliation and next update time.|Example update: Notice sync delayed. Drafting paused. Manual review available. IT checking the import. Next update in 30 minutes.|Avoid guessing a cause or promising an untested recovery time. Recheck downstream records after restoring service.|What evidence closes a stale-data incident?|Source and destination versions agree, missed events have been replayed, affected drafts are reviewed and the operator confirms recovery.
Interview simulation and reusable product work|Practice discovery, live Python/SQL transformation, system design, debugging and a nontechnical handoff. Explain which component belongs in the shared product and which remains customer configuration.|Case: a second college uses different status codes. Keep a common importer and a reviewed mapping per institution.|Hard-coded customer branches accumulate maintenance costs. Avoid generalizing two unrelated policies into one rule.|How do you close a 30-minute interview case?|Summarize assumptions, show one working flow, test two failure paths, quantify an outcome to measure and identify the next decision and its owner.
`);

export const roadLabs={
 software:['triage','Clean and route five rows','Run with Python 3.10+. Expect two accepted IDs, one duplicate and two invalid rows. Extend the tests with a new category.',String.raw`"""Synthetic helpdesk. No network, files or external packages."""
from collections import Counter
from dataclasses import dataclass

@dataclass(frozen=True)
class Ticket:
    key: str
    text: str

def parse(row):
    key, text = (part.strip() for part in row.split(",", 1))
    if not key or not text:
        raise ValueError("missing field")
    return Ticket(key, " ".join(text.casefold().split()))

def route(text):
    if "fee" in text.split():
        return "fees"
    return "review"

def process(rows):
    accepted, counts = {}, Counter()
    for row in rows:
        try:
            item = parse(row)
        except ValueError:
            counts["invalid"] += 1
            continue
        if item.key in accepted:
            counts["duplicate"] += 1
            continue
        accepted[item.key] = route(item.text)
    return accepted, counts

if __name__ == "__main__":
    result, counts = process(["007, FEE receipt", "008,lab", "008,lab", "bad", ",empty"])
    assert result == {"007":"fees", "008":"review"}
    assert counts == {"invalid":2, "duplicate":1}
    print(result, dict(counts))
`],
 pipelines:['pipeline','Train a real text classifier','In your virtual environment run python -m pip install scikit-learn. Run the file to compare a majority baseline and a TF-IDF pipeline. Inspect errors, then change the development examples. Keep a separate final holdout for any future claims.',String.raw`"""Educational sample only. Tiny, synthetic data cannot establish job readiness."""
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.metrics import classification_report

train = {
    "fees": ["fee receipt", "refund status", "fee pending", "college refund", "pay tuition", "fee invoice"],
    "lab": ["lab is locked", "lab schedule", "broken computer", "lab booking", "computer repair", "lab opens"],
    "access": ["password reset", "login error", "forgot password", "account disabled", "login denied", "account access"]
}
# Keep labeled examples separate from the development folds.
holdout = [("fee refund", "fees"), ("tuition receipt", "fees"),
           ("lab repair", "lab"), ("booking system", "lab"),
           ("login reset", "access"), ("cannot sign in", "access")]
X, y = zip(*[(s, k) for k, rows in train.items() for s in rows])
test, gold = zip(*holdout)
assert set(X).isdisjoint(test)
folds = StratifiedKFold(3, shuffle=True, random_state=42)
model = Pipeline([("text", TfidfVectorizer(ngram_range=(1,2))),
                  ("clf", LogisticRegression(max_iter=500))])
for candidate in [DummyClassifier(strategy="most_frequent"), model]:
    scores = cross_val_score(candidate, X, y, cv=folds, scoring="f1_macro")
    print(type(candidate).__name__, "fold macro F1", scores.round(3))
model.fit(X, y)
pred = model.predict(test)
print(classification_report(gold, pred, zero_division=0))
for text, expected, got in zip(test, gold, pred):
    if expected != got:
        print("inspect:", text, expected, got)

def route(text):
    vector = model.named_steps["text"].transform([text])
    if vector.nnz == 0:
        return "review"
    return model.predict([text])[0]

assert route("xyzunknown") == "review"
print("safe fallback:", route("cannot sign in"))
`],
 language:['bigram','Build a tiny generative model','Python standard library. Inspect counts, sample a continuation and change the seed. This teaches probabilistic generation with one-token memory. It is not a transformer.',String.raw`from collections import Counter, defaultdict
from random import Random

sentences = ["fee refund approved", "fee receipt ready",
             "fee refund pending", "lab booking approved"]
counts = defaultdict(Counter)
for sentence in sentences:
    words = sentence.split() + ["<end>"]
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1

def generate(start, seed=7, limit=10):
    rng = Random(seed)
    words = [start]
    for _ in range(limit):
        options = counts.get(words[-1])
        if not options:
            return "unknown starting word"
        word = rng.choices(list(options), weights=list(options.values()))[0]
        if word == "<end>":
            break
        words.append(word)
    return " ".join(words)

assert counts["fee"]["refund"] == 2
assert generate("unknown") == "unknown starting word"
print(dict(counts["fee"]))
for i in range(5):
    print(generate("fee", i))
`],
 rag:['evidence','Build a retrieval and citation baseline','Python standard library. This extracts source sentences so you can measure retrieval before adding a generative model. Add three paraphrases that fail, then improve matching and recheck abstention.',String.raw`import re

# Invented facts, not campus policy.
docs = {"A1": "Lab closes at 18:00 on weekdays.",
        "B2": "Fee receipts appear on the student portal.",
        "C3": "Club registration ends on Friday."}
def terms(s):
    return set(re.findall(r"\w+", s.casefold())) - {"is","the","on","a","at","where","does","when","what"}

def retrieve(q):
    words = terms(q)
    ranked = sorted(((len(words & terms(t)), key) for key,t in docs.items()), reverse=True)
    score, key = ranked[0]
    if score < 2 or score == ranked[1][0]:
        return None
    return key

def answer(q):
    key = retrieve(q)
    return (docs[key], key) if key else ("Ask the coordinator", None)

if __name__ == "__main__":
    cases = [("When does the lab close on weekdays?", "A1"),
             ("Where are fee receipts?", "B2"),
             ("When is club registration?", "C3"),
             ("What is the library deadline?", None)]
    for question, expected in cases:
        text, cited = answer(question)
        print(question, "=>", text, cited)
        assert cited == expected
        assert cited is None or text == docs[cited]
    print("Try a paraphrase:", answer("When is the computer room locked?"))
`],
 agents:['assistant','Connect retrieval to a local LLM','Download evidence.py from the retrieval stage into the same folder. Run python assistant.py for offline tests. Optional live mode requires Ollama running locally with qwen2.5:0.5b installed using ollama pull qwen2.5:0.5b. Then run python assistant.py --live. Expect draft answers that need human review. Inspect errors before trying a larger model.',String.raw`import json
import sys
from urllib.request import Request, urlopen
from evidence import retrieve, docs

def generate(prompt):
    payload = {"model":"qwen2.5:0.5b", "stream":False, "format":"json",
               "messages":[{"role":"user","content":prompt}],
               "options":{"temperature":0, "num_predict":128}}
    req = Request("http://127.0.0.1:11434/api/chat", data=json.dumps(payload).encode(),
                  headers={"Content-Type":"application/json"})
    with urlopen(req, timeout=60) as response:
        return json.load(response)["message"]["content"]

def draft(question, model):
    key = retrieve(question)
    if key is None:
        return "No evidence. Ask the coordinator."
    prompt = ("Answer only from the supplied evidence. Return JSON with fields "
              "answer, citation and quote. Use a verbatim supporting quote. "
              "If unsupported, return an empty answer. " +
              json.dumps({"question":question, "citation":key, "evidence":docs[key]}))
    try:
        result = json.loads(model(prompt))
        answer, quote = result["answer"], result["quote"]
        if (result["citation"] == key and isinstance(quote, str) and quote.strip()
                and quote in docs[key] and isinstance(answer, str) and answer.strip()):
            # Matching a quote does not prove that a paraphrase is true.
            return f"Draft for review: {answer} [{key}] Evidence: {quote}"
    except (KeyError, TypeError, ValueError, OSError):
        pass
    return "Unverified. Review manually."

if __name__ == "__main__":
    question = "Where are fee receipts?"
    good = {"answer":"On the student portal.", "citation":"B2", "quote":"student portal"}
    assert "B2" in draft(question, lambda _: json.dumps(good))
    assert "Unverified" in draft(question, lambda _: json.dumps(dict(good,citation="X")))
    assert "Unverified" in draft(question, lambda _: "invalid JSON")
    assert "No evidence" in draft("Library holidays?", lambda _: 1/0)
    print("Offline checks passed using simulated responses.")
    if "--live" in sys.argv:
        print(draft(question, generate))
`],
 serving:['bench','Measure request latency','Python standard library. Replace the tiny local rule with your trained pipeline, warm it up and compare measurements on the same machine. The result is a local microbenchmark.',String.raw`from math import ceil
from time import perf_counter_ns
from statistics import median

def predict(text):
    return "fees" if "fee" in text.casefold() else "review"

def percentile(values, p):
    return sorted(values)[ceil(len(values) * p) - 1]

assert percentile(list(range(1,101)), .95) == 95
def run(n=1000):
    cases = ["fee receipt", "password", "other"]
    for case in cases:
        predict(case)
    times = []
    for i in range(n):
        text = cases[i % len(cases)]
        before = perf_counter_ns()
        predict(text)
        times.append((perf_counter_ns() - before) / 1000)
    print("calls", n, "median us", median(times), "p95 us", percentile(times,.95))
run()
`],
 integrate:['pilot','Replay a placement-office import','Python standard library and in-memory SQLite. Run the same batch twice, then simulate an interruption. Compare committed rows and the source cursor. No personal data is used.',String.raw`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE events(org TEXT, event TEXT, student TEXT, state TEXT,
                    PRIMARY KEY(org,event));
CREATE TABLE checkpoints(org TEXT PRIMARY KEY, cursor INTEGER);
""")
def apply(org, rows, cursor):
    with db:
        for event, student, state in rows:
            if state not in {"open","review"}:
                raise ValueError("unmapped status")
            db.execute("INSERT INTO events VALUES (?,?,?,?) ON CONFLICT(org,event) DO NOTHING",
                       (org,event,student,state))
        db.execute("""INSERT INTO checkpoints VALUES (?,?) ON CONFLICT(org)
                      DO UPDATE SET cursor=max(cursor,excluded.cursor)""",(org,cursor))

batch = [("E1","007","open"),("E2","008","review")]
apply("demo",batch,1)
apply("demo",batch,1)
try:
    apply("demo",[("E3","009","open"),("E4","010","unknown")],2)
except ValueError as exc:
    print("batch rolled back:", exc)
assert db.execute("SELECT COUNT(*) FROM events").fetchone()[0] == 2
assert db.execute("SELECT cursor FROM checkpoints").fetchone()[0] == 1
print("committed:", db.execute("SELECT * FROM events").fetchall())
db.close()
`]
};
