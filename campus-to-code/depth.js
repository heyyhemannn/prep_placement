// Topic | concept | example | stumbling block | expression | Python experiment | exercise
const mlNotes=String.raw`
AI, machine learning and deep learning|An AI system takes inputs and chooses an action or prediction. A rule engine follows conditions written by people. A learned model estimates parameters from examples. Deep networks learn several layers of representations.|For ticket triage, route messages containing “refund” with a rule. Compare it to a classifier trained on labeled tickets. Save the exact test messages so both methods see the same examples.|A high training score only measures performance on familiar data. Include typos, new phrases and messages with two intents in a held-out set.|prediction = f(input, parameters)|def route(text):\n    return "billing" if "refund" in text.lower() else "general"\nprint(route("Refund status"))|Write three inputs the rule mishandles and label the correct destination.
Learning paradigms and feedback|Supervised learning maps examples to labels. Unsupervised learning finds structure without target labels. Reinforcement learning chooses actions whose consequences may be delayed. A state describes the situation, a policy selects actions and a reward scores outcomes.|Predict attendance from labeled registrations, cluster events by turnout patterns, or learn a sequence of revision choices using later recall as reward.|A cluster number has no inherent meaning. Inspect examples in every cluster before naming it. Rewarding clicks can encourage opening lessons without understanding them.|discounted return = r₀ + γr₁ + γ²r₂ + …|rewards = [1, 0, 4]\nprint(sum(r * 0.5**i for i,r in enumerate(rewards)))|Compute the return again with discount 1. Explain why the later reward matters more.
Vectors, matrices and shapes|Represent each example by a row of features. A dot product multiplies corresponding components and sums them. Matrix multiplication applies this to all rows. Record shapes before doing arithmetic.|For features [2,3] and weights [4,−1], compute 2×4 + 3×(−1) = 5. A bias of 2 gives score 7. A batch of five such examples has shape (5,2).|Broadcasting can accidentally turn an (n,1) prediction minus an (n,) target into an n by n matrix. Print both shapes and align them first.|X[n,d] @ w[d] + b → y[n]|x, w = [2, 3], [4, -1]\nassert len(x) == len(w)\nprint(sum(a*b for a,b in zip(x,w)) + 2)|Add a third feature and adjust the weight vector. Explain the output shape.
Cleaning, missing values and scaling|Check schema, duplicates, units and impossible values. Split the data before fitting an imputer or scaler. Fit statistics on training rows and reuse them on validation and test rows. One-hot encoding creates a column for each learned category.|Training values 2,4,6 have mean 4. With population standard deviation √(8/3), the scaled value of 6 is about 1.225. A validation value of 8 must use the same training statistics.|A constant column has zero standard deviation. Drop it or use a transformer that handles zero variance. Decide how unseen categories will be encoded.|z = (x − μtrain) / σtrain|from statistics import mean, pstdev\nx = [2,4,6]\nprint((8-mean(x))/pstdev(x))|Replace 8 with a very large outlier. Compare the training mean before and after.
Linear regression and error|Regression predicts a continuous quantity. A line has a slope and intercept. For each example compute the residual. Squaring residuals penalizes large misses heavily. MAE reports typical absolute error in the original units.|True values 3 and 7 with predictions 2 and 9 have absolute errors 1 and 2. MAE is 1.5. MSE is (1+4)/2 = 2.5. Compare against predicting the training mean.|An impressive R² can hide poor predictions for one subgroup. Plot residuals by time and by predicted value. Extrapolation beyond the observed range needs separate validation.|ŷ = wx + b · MSE = Σ(y−ŷ)² / n|actual, predicted = [3,7], [2,9]\nerrors = [a-p for a,p in zip(actual,predicted)]\nprint(sum(e**2 for e in errors)/len(errors))|Add an error of 10. Explain why MSE changes more than MAE.
Gradient descent and learning rate|A gradient tells you how loss changes locally as parameters move. Compute it on a batch, subtract a scaled gradient, then recompute loss. An epoch covers the training dataset once.|For L=(w−3)², start at w=1. The derivative is −4. With step size 0.1 move to 1.4. The loss drops from 4 to 2.56.|A large learning rate can jump across the minimum repeatedly. A tiny rate can make progress look frozen. Record loss and parameter values together.|w ← w − η ∂L/∂w|w = 1.0\nfor _ in range(5):\n    w -= 0.1 * 2*(w-3)\n    print(w, (w-3)**2)|Try learning rates 0.01, 0.5 and 1.1. Identify convergence and divergence.
Logistic regression and thresholds|A linear combination of features gives a logit. The sigmoid maps the logit to a probability estimate. Binary cross-entropy penalizes assigning low probability to the correct class. A decision threshold converts a score into an action.|At logit 0 the probability is 0.5. At logit 2 it is about 0.881. With a 0.9 threshold the second example is still classified negative.|Probability and class labels answer different questions. Select a threshold on validation data using the cost of false alarms and misses. Check calibration before interpreting probabilities literally.|p = 1/(1+e⁻ᶻ) · loss = −y log p − (1−y) log(1−p)|from math import exp, log\np = 1/(1+exp(-2))\nprint(p, -log(p), p >= 0.9)|Compute the loss when the true class is 0 using −log(1−p).
Confusion matrix, F1 and class imbalance|Fix the positive class before counting. Precision asks what fraction of positive predictions are correct. Recall asks what fraction of real positives were detected. Macro F1 averages per-class F1 scores equally.|With 8 true positives, 2 false positives and 4 false negatives, precision is 0.8 and recall is 2/3. The combined F1 is 16/22, about 0.727.|Swapping the axes of a confusion matrix reverses the roles of false positives and false negatives. Include axis labels. Specify how zero denominators are handled.|F1 = 2TP / (2TP + FP + FN)|tp, fp, fn = 8, 2, 4\nprint(tp/(tp+fp), tp/(tp+fn), 2*tp/(2*tp+fp+fn))|For your seven-emotion classifier report the per-class recall and macro F1 alongside accuracy.
Validation, leakage and regularization|Reserve a final test set. Split remaining examples into folds. Fit preprocessing inside each training fold. Choose hyperparameters from mean validation scores. Refit once and evaluate on the untouched test set.|In your two-speaker speech project, train on speaker A and test on B, then reverse. Report the two results separately. Scoring known speakers answers a different deployment question.|Choosing the best model after repeatedly checking test scores leaks information. With just two speakers, a wide generalization claim needs more evidence. L2 regularization discourages large weights.|objective = training loss + λ Σw²|folds = [0.71, 0.83]\nprint(sum(folds)/len(folds), max(folds)-min(folds))|Write the split rule and list features that could accidentally reveal the label.
Decision trees and impurity|A tree routes samples through feature tests. For a candidate split, compute each child’s class distribution. Weight child impurity by its sample count and choose a large reduction. Leaves predict from their training examples.|A balanced binary node has Gini 0.5. Splitting into two pure groups reduces weighted impurity to zero. Real splits rarely separate perfectly.|A very deep tree can memorize individual records. Tune maximum depth and minimum leaf size. Compare validation error before growing further.|Gini = 1 − Σpᵢ²|def gini(counts):\n    return 1-sum((n/sum(counts))**2 for n in counts)\nprint(gini([5,5]), gini([9,1]))|Compare a split into [4,1] and [1,4] with a balanced parent.
Bagging, forests and boosting|Bagging trains models on resampled datasets. Random forests also sample candidate features at each split. Boosting adds learners sequentially to correct previous errors using loss gradients.|Three trees estimate probabilities 0.2, 0.6 and 0.7. Their average is 0.5. In squared-error boosting, a current prediction of 6 for target 10 leaves residual 4.|Correlated trees make similar errors. Adding more identical learners gives little improvement. In boosting, tune learning rate and number of rounds together.|ensemble mean = Σprediction / tree count|pred = [0.2,0.6,0.7]\nprint(sum(pred)/len(pred))\nprint(6 + 0.1*(10-6))|Compare a single tree and a forest on the same folds. Record fit time and variance.
K-means clustering|Choose k starting centroids. Assign each point to its nearest centroid, recompute the mean of each group and repeat until assignments stabilize. The objective measures within-cluster squared distance.|Starting at 1 and 9, points 1,3,8,10 form groups [1,3] and [8,10]. The next centroids are 2 and 9.|Distance is sensitive to units and initialization. Scale meaningful features, repeat with several seeds and inspect cluster stability. Empty clusters need a restart or reassignment rule.|inertia = Σ‖xᵢ − μcluster(i)‖²|x = [1,3,8,10]\ncenters = [1,9]\ngroups = [[v for v in x if min(centers,key=lambda c:abs(c-v))==m] for m in centers]\nprint([sum(g)/len(g) for g in groups])|Add 100 as an outlier. Trace which centroid it pulls away.
PCA and dimension reduction|Center the training matrix. Principal components are perpendicular directions ordered by variance. Project rows onto selected directions and use the same fitted transform for held-out rows.|If covariance eigenvalues are 9, 3 and 1, the first two components retain 12/13, or about 92.3% of variance. This measures feature variation.|Low-variance directions can carry predictive signal. Check downstream validation after reducing dimensions. Fit PCA only on training data.|variance retained = sum of selected eigenvalues / sum of all eigenvalues|var = [9,3,1]\nprint(sum(var[:2])/sum(var))|Compare one and two components and explain why retained variance differs from accuracy.
Neurons, layers and activations|A dense neuron computes a weighted sum plus bias and applies an activation. ReLU passes positive inputs and clips negative inputs. A stack of linear maps alone can collapse to one affine map.|Four inputs feeding three units need 12 weights and three biases. Applying ReLU to [−2,0,3] gives [0,0,3].|A permanently negative preactivation has zero ReLU gradient. Inspect activation distributions, initialization and learning rate when many units are inactive.|ReLU(z)=max(0,z) · parameters=(inputs+1)×outputs|values=[-2,0,3]\nprint([max(0,x) for x in values])\nprint((4+1)*3)|Count parameters for a 4→3→2 network including all biases.
Backpropagation and optimization|First compute the prediction and scalar loss. Traverse the computational graph backward. Multiply local derivatives along paths and add contributions that reach the same parameter. An optimizer uses those gradients to update weights.|For prediction wx with w=1, x=2 and y=4, the loss is 4. The loss derivative with respect to prediction is −4. Multiply by x to get −8 for the weight.|In frameworks that accumulate gradients, clear them between independent updates. Check a tiny example numerically before trusting a large training loop.|∂(wx−y)²/∂w = 2(wx−y)x|loss=lambda w:(w*2-4)**2\neps=1e-5\nprint((loss(1+eps)-loss(1-eps))/(2*eps))|Compare the finite difference with the analytic result and explain rounding.
Convolution, stride and padding|Slide a small weight grid over local neighborhoods. Multiply aligned entries and sum them. Sharing weights lets a filter respond in multiple positions. Stride controls movement and padding adds border cells.|A 5×5 input with a 3×3 filter, stride 1 and no padding produces a 3×3 output. With one cell of zero padding it produces 5×5.|Keep input channels separate from spatial size. Each regular filter spans every input channel. In speech, identify the time and frequency axes before choosing a kernel.|output width = floor((W + 2P − K)/S) + 1|def width(w,k,p,s):\n    return (w+2*p-k)//s+1\nprint(width(5,3,0,1),width(5,3,1,1))|Compute output width for W=32, K=3, P=1 and S=2.
Sequences, RNNs and LSTMs|An RNN updates hidden state from the previous state and current input. LSTMs add a cell state and gates for retention, input and output. A bidirectional model reads both temporal directions.|If the old cell is 4, forget gate 0.5, input gate 0.25 and candidate 0.8, the new cell is 2.2. The output gate controls the exposed state.|Bidirectional context requires later frames. Discuss latency when proposing it for live speech. Padding must be masked when sequences have unequal length.|cₜ = fₜcₜ₋₁ + iₜgₜ|old, forget, update, candidate = 4, .5, .25, .8\nprint(forget*old + update*candidate)|Compare processing a complete utterance with predicting after the first 200 ms.
Tokens and context windows|A tokenizer encodes strings into vocabulary IDs. Subword tokenizers can split uncommon words into pieces. Context budgets include instructions, examples, retrieved passages and generated output.|For a 4096-token limit, reserving 512 for output and 384 for instructions leaves 3200 for content. Four 900-token passages exceed it.|Whitespace word counts are unreliable estimates, especially across Telugu and English. Count with the actual model tokenizer, including separators and templates.|content budget = context limit − instructions − reserved output|budget=4096-512-384\nprint(budget, budget//900)|Compare token counts for the same short message in Telugu and English using one tokenizer.
Attention and transformers|Project token states to queries, keys and values. Compare each query with keys, scale scores, apply masks and normalize via softmax. The weighted sum of values becomes contextual information.|Scores 0 and ln(3) have exponential weights 1 and 3. Normalization gives 0.25 and 0.75. Values 2 and 6 yield weighted output 5.|A causal model must block future positions before normalization. Dense attention forms a sequence-length squared score matrix. Doubling tokens quadruples that matrix.|Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V|from math import exp,log\ns=[0,log(3)]\nw=[exp(x-max(s)) for x in s]\nprint(sum(a*b for a,b in zip(w,[2,6]))/sum(w))|Mask the second value and recompute the first position’s output.
Embeddings and similarity|An encoder maps text into vectors. Cosine similarity measures directional agreement by dividing the dot product by both lengths. Compare queries and passages embedded in a compatible space.|Vectors [1,0] and [3,4] have dot product 3 and lengths 1 and 5. Similarity is 0.6. Scaling the second vector by two leaves cosine unchanged.|A zero vector has undefined cosine. Nearness can reflect topic while missing negation. Include contradictory FAQ pairs in retrieval tests.|cos(a,b) = (a·b)/(‖a‖‖b‖)|from math import hypot\na,b=[1,0],[3,4]\nprint(sum(x*y for x,y in zip(a,b))/(hypot(*a)*hypot(*b)))|Try a perpendicular vector and then the opposite vector.
RAG, chunking and retrieval|Split public documents by heading. Store text, source URL and date. Embed chunks, retrieve candidates and optionally rerank. Pass selected evidence to the model. Require citations and decline unsupported questions.|For 20 questions, 15 have an answer in the corpus. If 12 of those have relevant evidence in the top three, hit rate is 80%. Check the other five for correct abstention.|When a wrong answer appears, inspect retrieved passages first. Missing evidence is a retrieval issue. A contradiction despite correct evidence needs a generation or prompting check.|hit@k = answerable queries with a relevant top-k passage / answerable queries|gold={"q1":"a","q2":"c"}\nhits={"q1":["b","a"],"q2":["d","e"]}\nprint(sum(doc in hits[q] for q,doc in gold.items())/len(gold))|Create five Telugu queries about your campus and inspect which source passages match.
Fine-tuning and low-rank adapters|Fine-tuning adjusts weights using training examples. LoRA freezes a base matrix and trains two thinner matrices whose product approximates a weight update. Choose rank using validation performance and memory limits.|For a 100 by 100 weight matrix, rank 4 adapters need 4×100 plus 100×4 parameters, or 800 compared with 10,000 base entries.|Memorizing answer formats can look like better reasoning. Keep a held-out set with unseen templates. Frequently changing facts usually need a refreshed source corpus.|ΔW = BA · adapter parameters = r(input + output)|d_in,d_out,r=100,100,4\nprint(r*(d_in+d_out),d_in*d_out)|Estimate the parameter count at rank 8 and describe the tradeoff.
Inference APIs and latency|Specify a request schema and a versioned response. Validate types and bounds before inference. Load model artifacts once per worker. Separate model inference time from request processing and queue time.|In 20 sorted timings the nearest-rank p95 is the 19th observation. A mean can hide a slow tail that matters to interactive users.|Benchmark after warm-up and report concurrency, device and model version. Treat malformed inputs as validation failures rather than model predictions.|nearest-rank p95 = sorted values at position ceil(0.95n)|from math import ceil\nms=sorted([22,25,31,34,83])\nprint(ms[ceil(.95*len(ms))-1])|Write an example request, a valid response and two malformed requests for a prediction service.
Monitoring, drift and rollback|Record model version, latency and aggregate input statistics. Compare new traffic with reference windows. Input drift changes the feature distribution. Concept drift changes the relationship between inputs and outcomes.|A speech model trained in a studio begins receiving noisy phone audio. Measure noise levels now and compare accuracy when labeled examples become available.|An input shift alone cannot prove a quality drop. Check label availability, subgroup performance and pipeline changes before retraining. Keep a tested rollback version.|error rate = incorrect labeled predictions / labeled predictions|before,after=4/100,9/100\nprint(round(100*(after-before),2),"percentage points")|Design a monitoring table with time window, sample count, model version, quality and latency.
`;
export const learningPath=mlNotes.trim().split('\n').map(line=>line.split('|'));

export const mlVideos=[
  [
    "hiBcJwpF5jg",
    "🔥 AI vs ML vs DL — What’s the Difference? 🤯 | Detailed Explanation | AI Zero to Hero Day-2"
  ],
  [
    "D9-UGlvWbaA",
    "Machine Learning in Telugu | Supervised Unsupervised Reinforced in Telugu | Artificial Intelligence"
  ],
  [
    "ZjEaeRXRrXY",
    "Vectors Dot Product & Problems | JEE 2024 | EAMCET 2024 | Bridge Course | Rama Ma'am"
  ],
  [
    "3Z8H8iicZ8c",
    "Tutorial-19:What is feature scaling? | Standardization | Telugu | Machine Learning"
  ],
  [
    "gb_wN-2esjU",
    "Linear regression With  In-Depth Intuition In Telugu | Trignanam | Machine Learning Series In Telugu"
  ],
  [
    "8vcSaZt-HhE",
    "Gradient Descent Explained in Telugu | Learning Rate + Intuition (Full Tutorial) | Sangeeth"
  ],
  [
    "Q88R83S02fQ",
    "Sigmoid Derivation In Logistic Regression Explained In Telugu | ML Series | Trignanam"
  ],
  [
    "P8m664iFNNQ",
    "Confusion Matrix in Telugu || Machine Learning in Telugu"
  ],
  [
    "KHGTyEm_NW0",
    "Cross-Validation Types in Telugu || Machine Learning in Telugu"
  ],
  [
    "SvCULf2FuwA",
    "#4. Decision Tree Using Gini Index | Regression Tree in Machine Learning by Vidya Mahesh Huddar"
  ],
  [
    "eNyUfpGBLts",
    "Ensemble Learning Techniques Voting Bagging Boosting Random Forest Stacking in ML by  Mahesh Huddar"
  ],
  [
    "aR4yt5fBc_g",
    "K means Clustering algorithm in Data Mining | Telugu | Giridhar"
  ],
  [
    "vIybRCvyQ7s",
    "Principal Component Analysis (Theory) Clearly Explained | Machine Learning in Telugu | PCA in Telugu"
  ],
  [
    "b_K9rRIdt60",
    "37. Activation Functions Explained | ReLU, Sigmoid, Softmax & More"
  ],
  [
    "fzbynWNusTU",
    "36. Backpropagation Explained in Telugu | How Neural Networks Learn  | Deep Learning"
  ],
  [
    "bQTGFZgH5Pw",
    "Convolutional Neural Network || CNN Architecture in Telugu || Part-1 || Deep Learning"
  ],
  [
    "YLb1HJDTtHA",
    "10. LSTM Architecture Explained in Telugu | Deep Learning Made Easy"
  ],
  [
    "_eK75OLdk44",
    "Tokenization using Natural Language Processing in Telugu   Tokenization Types in Telugu"
  ],
  [
    "R-TiAGq5ZQ4",
    "Transformers Explained in Telugu | Self-Attention, Encoder-Decoder, GPT, LLMs Full Guide | Codenetra"
  ],
  [
    "e9U0QAFbfLI",
    "Cosine Similarity, Clearly Explained!!!"
  ],
  [
    "e_vyfzNtyIM",
    "RAG in Telugu | What is Retrieval-Augmented Generation | Vamsi Bhavani"
  ],
  [
    "nmrefVGhX74",
    "35. LoRA FineTuning Explained Clearly in Telugu | PEFT for LLMs"
  ],
  [
    "Lu8lXXlstvM",
    "FastAPI for Beginners - Python Web Framework"
  ],
  [
    "k_GN1KeVQtM",
    "MLOps Explained in Telugu 🔥 | Complete MLOps in Less Than 40 Minutes | #ai #machinelearning"
  ]
];
export const arithmetic=String.raw`
Number system and counting multiples|A multiple is a number in a times table. For “from 20 through 60”, include either endpoint if it appears in the table.|Count multiples of 7 from 20 through 60. Start at 21 and end at 56. Subtract to get 35. Divide by 7 to get 5 jumps, then add 1. The six numbers are 21, 28, 35, 42, 49 and 56.|Forgetting to include the first term loses one value.|Count = (last multiple − first multiple) ÷ gap + 1|Count multiples of 4 from 12 through 28.|12, 16, 20, 24, 28. Four jumps connect five numbers. (28 − 12) ÷ 4 + 1 = 5.
Fractions and decimals|Reduce using common factors. Compare positive fractions by cross multiplication. For addition first align the denominators.|Compare 5/8 with 7/12. The products are 60 and 56, so 5/8 is greater. Adding them gives (15+14)/24.|Adding denominators directly changes the unit of measurement.|Percentage = top number ÷ bottom number × 100|Convert 7/8 to a percentage.|7 out of 8 means one eighth is missing. 100% − 12.5% = 87.5%.
Divisibility and remainders|Use digit sums for 3 and 9. Use the last two digits for 4 and last three for 8. For a product, use the remainders to keep the numbers small.|Find the remainder when 37 × 44 is divided by 5. The remainders are 2 and 4. Multiply to get 8, then reduce again to 3.|A final remainder must be smaller than the positive divisor.|Remainder = what is left after removing complete groups of the divisor|What remainder do you get when you divide 43 × 22 by 5?|43 leaves 3 and 22 leaves 2 when divided by 5. Multiply 3 × 2 = 6. Remove one group of 5 to leave 1.
HCF and LCM|Factor numbers. Use smallest prime exponents for HCF and largest for LCM. Grouping equally uses HCF. Repeated events use LCM.|18=2×3² and 24=2³×3. HCF=6 and LCM=72. Bells starting together will coincide again after 72 minutes if periods are 18 and 24 minutes.|The product identity applies directly to two positive integers.|LCM = first number ÷ highest common factor × second number|What is the LCM of 12 and 30?|12 and 30 share a highest factor of 6. Divide 12 by 6 to get 2. Then 2 × 30 = 60.
Percentage change|Find the base named by the question. Change equals final minus original. Express change relative to the original amount.|₹400 becomes ₹500, a 25% rise. Returning from ₹500 to ₹400 is a 20% fall because the denominator changed.|A rise and an equal percentage fall generally leave a loss.|Percentage change = (final value − starting value) ÷ starting value × 100|A 10% rise then a 10% fall gives what net change?|100 rises to 110. The next 10% is 11, so you end at 99. That is a 1% loss.
Cost, selling price and discount|Find cost price, marked price and the actual selling price separately. Apply any discount to the marked price, then compute profit on cost.|Cost 600, marked 900, discount 20%. Selling price is 720. Profit is 120, so 120/600 gives 20%.|A profit margin uses sales as denominator. A markup uses cost.|Profit % = (selling price − cost price) ÷ cost price × 100|Cost 500 and selling price 575. Find the profit percentage.|575 − 500 = 75 profit. 10% of 500 is 50 and 5% is 25. Together they give 75, so profit is 15%.
Ratios and partnership|For a shared amount add the parts and divide once. When investment periods differ multiply each investment by its duration before comparing.|A invests 5,000 for 12 months. B invests 8,000 for 5 months. Their weighted values are 60,000 and 40,000. Split ₹10,000 as ₹6,000 and ₹4,000.|Equal capital does not imply equal profit when durations differ.|One part = total ÷ sum of ratio parts. Share = one part × requested parts.|Divide 840 in the ratio 3:4. Find the larger part.|3 + 4 = 7 parts. Each part is 840 ÷ 7 = 120. The larger share is 4 × 120 = 480.
Average and replacement|Convert the average to a sum. Subtract the departing value and add the incoming value. Divide by the unchanged group count.|Eight scores average 50. Replace 40 with 64. The total rises by 24, so the new average is 53.|When an item is added without replacement, the count changes too.|Change in average = (incoming value − outgoing value) ÷ group size|Replace 60 with 35 among five scores. How much does the mean drop?|The score falls by 60 − 35 = 25. Spread that drop across five scores. 25 ÷ 5 = 5 points lower.
Simple and compound interest|Write the annual rate as a fraction. SI uses the original principal each period. CI applies the factor to the accumulated balance.|₹2,000 at 10% for two years earns ₹400 simple interest. Compounding gives ₹2,420 total and ₹420 interest. The extra ₹20 is interest on first-year interest.|Use a half-year rate and twice the periods for nominal annual rates compounded semiannually.|Simple interest = original amount × annual rate (%) × years ÷ 100. Compound interest = final balance − original amount.|Find the annual compound interest on 1000 at 5% for two years.|5% of ₹1,000 is ₹50. Two years give ₹100 plus 5% of ₹50, which is ₹2.50. Total interest is ₹102.50.
Mixture replacement|Track the amount of original ingredient after each removal. For a well-mixed vessel each round keeps the same fraction of what remained.|A 20 L milk container loses 5 L and is refilled with water twice. Each step keeps 3/4 of the milk. Milk left is 20×9/16 = 11.25 L.|The second draw contains water too. Subtracting 5 L of pure milk twice overstates the loss.|Original liquid left after one round = amount still present × percentage kept ÷ 100|Replace 10% of a 100 L tank twice. How much original liquid remains?|Start at 100 L. Keep 90% to get 90 L. Keep 90% of 90 L to get 81 L.
Time and work|Represent one job by a convenient common multiple of individual times. Divide units by hours for rates. Add rates only while people work together.|A needs 8 hours and B needs 12. Use 24 units. A completes 6 units alone in two hours. Both finish the remaining 18 at 5 per hour, requiring another 3.6 hours.|Keep elapsed time separate from the remaining duration.|Together time = (first time × second time) ÷ (first time + second time)|A and B need 10 and 15 hours individually. Find the joint time.|10 × 15 = 150. Divide by 10 + 15 = 25. They finish in 6 hours, faster than either alone.
Speed and average speed|Draw the journey as legs. Find distance and elapsed time for each leg. Divide totals once. For equal distances the slower leg consumes more time.|Travel 60 km at 30 km/h and return at 60 km/h. Total time is 2+1 hours and distance is 120 km, so average is 40 km/h.|The arithmetic mean of speeds applies to equal durations.|Average speed = total distance ÷ total time. For two equal distances use 2 × first speed × second speed ÷ (first speed + second speed).|Equal distances at 40 and 60 km/h give which average?|2 × 40 × 60 ÷ (40 + 60) = 4,800 ÷ 100 = 48 km/h.
Pipes and leaks|Treat inflow as positive and outflow as negative. Combine only simultaneous rates. Check the sign before taking a reciprocal.|An inlet fills in 4 hours and a leak drains in 12. Net rate is 3/12−1/12=1/6 of a tank per hour.|If water leaves as fast as it enters, the tank will never fill.|Fill time = tank capacity ÷ (units entering per hour − units leaking per hour)|A 6-hour inlet and a 9-hour drain run together. Find fill time.|Imagine an 18-unit tank. The inlet adds 3 per hour, the leak removes 2. Only 1 stays each hour, so it takes 18 hours.
Trains and platforms|Convert km/h to m/s by multiplying by 5/18. Complete crossing starts when the front reaches the object and ends when the back clears it.|A 150 m train crosses a 250 m platform at 72 km/h. It must travel 400 m at 20 m/s. Time is 20 seconds.|Crossing a pole uses only train length. Crossing another train uses both lengths and relative speed.|Speed in metres per second = distance in metres ÷ seconds. Multiply by 3.6 to get km/h.|A 120 m train passes a pole in 6 seconds. Find speed in km/h.|120 ÷ 6 = 20 m/s. Multiply by 3.6 to get 72 km/h.
Boats and streams|Add current to still-water speed downstream. Subtract it upstream. Solve the two simultaneous equations by addition and subtraction.|Downstream speed 18 and upstream 12 give boat speed 15 and current 3. A 36 km upstream journey takes 3 hours.|Use speeds in the equations. Convert times to speeds first.|Current speed = (downstream speed − upstream speed) ÷ 2. Boat speed in still water = their average.|Downstream speed is 24 km/h and upstream speed is 16 km/h. Find the current speed.|24 − 16 = 8. Half the difference is 4 km/h.
Ages and equations|Define present ages. Translate every time shift for both people and keep age difference constant.|A is twice B. In 6 years their ages total 48. Present sum is 36, so 3B=36. B is 12 and A is 24.|A ratio generally changes with time even though the age difference stays fixed.|Older age = (total ages + age gap) ÷ 2. Younger age = (total ages − age gap) ÷ 2.|A is 8 years older than B. Their sum is 40. Find A.|Half of 40 is 20. Half the gap is 4. The ages are 24 and 16. Check that they sum to 40.
Linear and quadratic algebra|Move terms using the same operation on both sides. For a monic quadratic look for two factors whose product is the constant and sum is the linear coefficient.|x²−7x+12=(x−3)(x−4). Either factor may vanish. Substitute 3 and 4 to check both roots.|Dividing by x can discard a root of zero. Factor before canceling.|For x² − (sum × x) + product = 0, look for two numbers with that sum and product.|Find both roots of x² − 5x + 6 = 0.|For x² − 5x + 6 = 0, the positive factor pairs are 1 and 6, or 2 and 3. Only 2 + 3 = 5, so the roots are 2 and 3.
Permutations and combinations|Decide whether positions matter and whether repetition is allowed. Count ordered slots first and divide by the number of internal rearrangements for unordered groups.|From 7 people choose a captain and deputy in 7×6=42 ways. A two-person committee has 42/2=21 possibilities.|Two identical roles should not be counted in multiple orders.|Teams of three = people × (people − 1) × (people − 2) ÷ 6|How many three-person teams can six students form?|6 × 5 × 4 counts 120 orders. Each team appears in 6 orders, so 120 ÷ 6 = 20 teams.
Probability and complements|Identify equally likely outcomes. For at least one, often count the opposite event first. Adjust the denominator after drawing without replacement.|Three fair independent flips have eight outcomes. Only TTT has no heads. Probability of at least one head is 7/8.|Multiplying marginal probabilities requires independence. For dependent events use the conditional probability.|Chance of both = chance of first success × chance of second success after the first|A bag holds 4 red and 2 blue balls. What is the chance of drawing two reds without replacement?|First draw gives 4 red out of 6. Then 3 red remain out of 5. Multiply 4/6 × 3/5 and simplify to 2/5.
Tables and charts|Check the units, years and whether columns show counts or percentages. Normalize groups when denominators vary.|Branch A places 60 of 80 students. B places 72 of 120. A reaches 75%, B reaches 60%. The combined rate is 132/200 = 66%.|A larger placed count can coexist with a lower placement rate.|Count = total × percentage ÷ 100. Rate (%) = count ÷ total × 100.|A chart shows 25% of 360 students. Find the count.|25% of 360 is one quarter. Halve 360 to get 180, then halve again to get 90.
Powers and surds|Combine exponents when multiplying equal bases. Factor perfect squares out of positive square roots before adding like radicals.|√72+√8 = 6√2+2√2 = 8√2. Meanwhile 2³×2⁴=2⁷.|Square roots cannot generally be distributed over addition.|Square root of a product = square root of each factor multiplied together, for nonnegative factors.|Simplify √50−√8.|50 = 25 × 2 and 8 = 4 × 2. So √50 − √8 = 5√2 − 2√2 = 3√2.
Logarithms|Convert a logarithm to an exponent statement. Check that the base is positive and unequal to one and that the argument is positive.|log₂32 = 5 since 2⁵=32. For log₁₀2 + log₁₀5 combine arguments by multiplication to get log₁₀10=1.|A logarithm of a sum cannot be split into a sum of logarithms.|The log answer is the power needed to turn the base into the target.|Find log₃81.|Starting from 1, multiply by 3 to get 3, 9, 27, 81. Four multiplications give the answer 4.
Arithmetic and geometric progressions|Compare differences first, then ratios. The index starts at one so the nth term uses n−1 steps.|AP 4,7,10 gives tenth term 31. Its first ten terms sum to 10×(4+31)/2=175. GP 4,8,16 reaches 64 on term five.|Check the index before applying a power.|For a fixed gap, add gap × (position − 1) to the first term. For a fixed multiplier, multiply the first term by that factor once per gap.|Find the sixth term of 3,9,27,…|Multiply by 3 each time. The six terms are 3, 9, 27, 81, 243, 729.
Clocks and calendars|The hour hand moves half a degree each minute. Compare angles, then take the smaller separation. For dates divide elapsed days by seven and keep the remainder.|At 4:20, hour position is 130° and minute position 120°, leaving 10°. Seventeen days after Monday is Thursday.|Counting the starting date as day one shifts weekday answers by one.|Hour hand = 30 × hour + 0.5 × minutes. Minute hand = 6 × minutes. Find the positive gap. If over 180°, subtract it from 360°.|What is the smaller angle at 6:30?|At 6:30 the minute hand is at 180°. The hour hand is at 180° + 15° = 195°. The gap is 15°.
Geometry and coordinates|Draw a right triangle from coordinate differences. The perpendicular height determines triangle area. Check each length has the same unit.|Between (2,1) and (8,9), horizontal and vertical differences are 6 and 8. The distance is 10 and the corresponding right triangle area is 24.|A slanted side cannot serve as height without perpendicularity.|Distance = square root of (horizontal gap squared + vertical gap squared). Triangle area = base × perpendicular height ÷ 2.|Find the distance between (0,0) and (5,12).|The gaps are 5 and 12. Recognize 5–12–13, or add 25 + 144 = 169 and take its square root to get 13.
Mensuration and scale|Identify whether a question asks for a length, surface or volume. Square a linear scale factor for areas and cube it for volume.|A cylinder of radius 3 and height 5 has volume 45π. Doubling only the radius multiplies volume by four. Doubling every dimension multiplies it by eight.|Diameter is twice the radius. Substituting diameter for radius quadruples circle area.|Area multiplier = length factor × length factor. Volume multiplier = area multiplier × length factor when all dimensions scale equally.|A cube side increases from 2 to 6. What is the volume multiplier?|The side grows from 2 to 6, a factor of 3. Volume grows by 3 × 3 × 3 = 27 times.
Statistics and spread|Sort values for the median. Mean uses every observation. Population variance averages squared distances from the mean. Use n−1 for the usual unbiased sample variance.|For 1,3,5 the mean is 3. Squared deviations are 4,0,4. Population variance is 8/3. Sample variance is 4.|Variance has squared units. Standard deviation returns to the original unit.|Median = middle value after sorting. With an even count, average the two middle values.|Find the median of 3,6,8,20.|Remove 3 and 20. The middle values are 6 and 8. Their average is (6 + 8) ÷ 2 = 7.
`.trim().split('\n').map(line=>line.split('|'));

// History, mental model, runnable example, trace and lesson-specific error checks.
export const foundations={
CN:['The 1969 ARPANET connected different computers. TCP/IP later let independent networks exchange packets. The web is one application on this infrastructure.',
'Start at a browser. DNS supplies an address, routing picks the next hop, transport carries bytes or datagrams and HTTP gives the messages meaning. Draw the two endpoints and each router before reasoning about addresses.',
`from ipaddress import ip_interface
host = ip_interface("192.168.1.70/26")
print(host.network)
print(host.network.broadcast_address)
print(host.network.num_addresses)`,
'A /26 leaves six host bits. Blocks begin at 0, 64, 128 and 192. Address 70 belongs to 64–127, giving 64 addresses and normally 62 usable hosts. Change the prefix to /27 and predict 64–95.',
'Do not count every header as application payload.|Learn from the source MAC, forward by destination MAC.|Subtract two only for conventional host subnets. A /31 point-to-point link differs.|Use :: only once or the missing group lengths become ambiguous.|For remote hosts resolve the gateway MAC, keeping the remote IP as destination.|A lease can renew before expiry. Do not assign it permanently.|A cached address can outlive a server change until its TTL expires.|An ACK of 101 means byte 101 is expected next.|The receive window protects the receiver. The congestion window limits network load.|UDP has no built-in retry. An application can still implement recovery.|A 200 response can contain a business error. Read the body.|Choose the most specific matching prefix before comparing equal-prefix costs.'],
OS:['Batch computers processed queued jobs. Time-sharing systems let users interact concurrently. Unix grew out of this era and popularized small tools connected through files and pipes.',
'Think of an OS as a resource manager. A process owns a virtual address space, a thread supplies an execution path and the kernel schedules work. Trace what changes when an operation blocks.',
`# FCFS with idle time, in arrival order
clock = 0
for arrival, burst in [(0,3),(1,2),(8,1)]:
    start = max(clock, arrival)
    clock = start + burst
    print(start-arrival, clock-arrival)`,
'The rows show waiting time and turnaround. They are (0,3), (2,4) and (0,1). The CPU idles from 5 to 8. A formula that assumes continuous work would produce a negative wait.',
'A library call can complete without entering the kernel.|Ready means waiting for CPU time. Blocked means waiting for an event.|Threads share a heap but have separate stacks and registers.|Subtract arrival from completion before subtracting burst.|Select only from processes that have already arrived.|Put unfinished work at the queue tail and account for arrivals.|A single source line can contain several interruptible operations.|A counting semaphore can admit multiple threads. A mutex has ownership.|An unsafe state means no guaranteed safe sequence, not necessarily current deadlock.|Only the page number changes during translation. Preserve the offset.|A TLB miss can hit the page table without a page fault.|On a hit update LRU recency. FIFO insertion order stays fixed.'],
DBMS:['In 1970 E. F. Codd described the relational model. It separates logical relations from physical file layout so a database can change its access path without changing the query.',
'Define the grain first. One row per student differs from one row per attempt. Pick keys, describe relationships, add constraints and only then write the query. Check intermediate row counts after every join.',
`WITH attempts(student, score) AS (
  VALUES ('A',70), ('A',90), ('B',NULL)
)
SELECT student, COUNT(*), COUNT(score), AVG(score)
FROM attempts GROUP BY student
ORDER BY student;`,
'A has two rows, two scores and average 80. B has one row, zero known scores and NULL average. Add HAVING COUNT(score) > 0 after GROUP BY to keep only A.',
'For many-to-many data introduce a junction table.|A foreign key may repeat across child rows.|A sample can disprove a dependency but agreement in a small sample cannot establish it.|Check partial dependencies against every candidate key.|BCNF requires every nontrivial determinant to be a superkey. 3NF also permits a prime dependent attribute.|NULL = NULL is unknown. Use IS NULL.|A right-table filter in WHERE can remove unmatched left rows.|WHERE filters individual rows before aggregation. HAVING filters groups.|NOT IN with a NULL can silently exclude results. Trace NOT EXISTS instead.|ROW_NUMBER breaks ties. Add a stable tie-breaker when exact order matters.|Atomicity covers all-or-nothing changes. Isolation concerns concurrent visibility.|A sequential scan can be cheaper when most rows qualify.'],
OOPS:['Simula introduced classes for modeling simulations. Smalltalk developed the idea of objects exchanging messages. Modern languages support different combinations of these ideas.',
'Choose an object with an invariant. Hide its state, expose operations that preserve the invariant and allow alternative implementations behind a common contract.',
`class Wallet:
    def __init__(self):
        self._balance = 0
    def deposit(self, n):
        if n <= 0:
            raise ValueError("positive deposit required")
        self._balance += n
        return self._balance
a, b = Wallet(), Wallet()
print(a.deposit(5), b.deposit(2), a.deposit(1))`,
'The result is 5, 2, 6. Each instance owns its balance. An underscore signals a convention in Python. Try a negative deposit and verify that validation happens before mutation.',
'A class describes instances. Two names may point to one instance.|Mutable class attributes can leak state across instances.|A setter without checks can still violate invariants.|Expose the operation the caller needs without exposing storage layout.|Check substitutability before extending a type.|A contained object can be shared. Document ownership.|Java chooses an overload from compile-time types.|Only overridden instance methods dispatch dynamically in Java.|A Java interface can include default behavior. Instance fields belong on the class.|Changing a key after insertion can break hash lookups.'],
Java:['Java appeared publicly in 1995. The JVM model separates compiled bytecode from the processor that executes it.',
'Compile a source file with javac and run the class with java. Distinguish the declared type, the runtime object and the value copied into a method parameter.',
`class Demo {
  static void change(int[] a) {
    a[0]++;
    a = new int[]{99};
  }
  public static void main(String[] args) {
    int[] x = {4};
    change(x);
    System.out.println(x[0]);
  }
}`,
'Save Demo.java and run javac Demo.java then java Demo. The first write changes the shared array to 5. Reassignment changes only the local parameter, so the caller prints 5.',
'The compiler emits bytecode. The JVM loads and executes it.|Casting after integer division cannot recover a discarded fraction.|Short-circuit evaluation can skip a method call on the right.|The last valid array index is length minus one.|Use equals for string contents. Reference identity can appear to work with interned literals.|A final reference can still point to a mutable object.|A copied reference can mutate its object without rebinding the caller variable.|List<Integer>.remove(1) removes by index. Use Integer.valueOf(1) to remove by value.|A return in finally can suppress an exception.|Volatile visibility alone does not make increment atomic.'],
Python:['Guido van Rossum began Python in 1989 and released it publicly in 1991. Today use Python 3 and a separate environment per project.',
'Names bind to objects. Before predicting output, draw arrows for aliases and label each operation as a mutation or a new binding. Distinguish a lazy iterator from a stored collection.',
`rows = [[1], [2]]
copy = rows[:]
copy[0].append(3)
copy[1] = [9]
print(rows)
print(copy)`,
'The outer lists differ, but the first inner list remains shared. Expect [[1, 3], [2]] and [[1, 3], [9]]. Repeat with [r[:] for r in rows] to copy each inner list too.',
'Assignment creates another binding, not a deep copy.|input returns text. Convert tokens before comparing numbers.|Slice stops are exclusive, even with a negative step.|Avoid deleting elements from the list you are traversing.|An empty pair of braces creates a dictionary. Use set() for an empty set.|Default argument objects are created once. Use None and allocate inside.|The second traversal of an exhausted generator yields nothing.|Catch the specific exception and use with to close files.|Loop closures can all read the last value. Bind it at definition time if required.|Install packages with the same interpreter that runs the script.'],
C:['Dennis Ritchie developed C at Bell Labs in the early 1970s alongside Unix. Its memory model makes storage, lifetimes and array boundaries explicit concerns.',
'Start with declarations and expressions. Then trace each object’s lifetime, the address passed to a function and the count of valid elements. Compile with warnings enabled.',
`#include <stdio.h>
#include <stddef.h>
int sum(const int *a, size_t n) {
    int s = 0;
    for (size_t i = 0; i < n; ++i) s += a[i];
    return s;
}
int main(void) {
    int a[] = {2, 4, 6};
    printf("%d\\n", sum(a, sizeof a / sizeof a[0]));
    return 0;
}`,
'Run cc -std=c17 -Wall -Wextra demo.c -o demo then ./demo. The running sum is 2, 6, 12. Compute length in main because the function receives a pointer.',
'A header declaration alone does not supply a linked definition.|5/2 gives 2. Convert an operand before division to get 2.5.|An unsigned counter cannot become negative to end a reverse loop.|A pointer must refer to a live object before dereferencing.|A one-past pointer is useful for comparison only. Do not dereference it.|Reserve room for the terminating zero byte.|A pointer parameter is itself passed by value.|Returning the address of an automatic local leaves a dangling pointer.|Check allocation failure and free owned storage once.|Structure padding means field sizes may sum to less than sizeof the structure.']
};

// Each question links to a method, never to an answer choice.
export const quickRules = [
  ["Counting multiples",arithmetic[0][4],"Find the first and last numbers in the range that divide exactly. Count the jumps, then add one for the starting number. If there is no multiple, the count is zero."],
  ["Fractions to percentages",arithmetic[1][4],"Memorize one eighth as 12.5%. For seven eighths, subtract the missing eighth from 100%. For quarters, use 25% each."],
  ["Remainders of products",arithmetic[2][4],"Replace each factor by its remainder. Multiply the smaller numbers, then remove complete groups again. For division by 5, only the last digit matters."],
  ["Least common multiple",arithmetic[3][4],"For two positive numbers, divide before multiplying. Use LCM when events repeat together and HCF when splitting into the largest equal groups."],
  ["Successive percentage changes",arithmetic[4][4],"When no amount is given, start with 100. For the same percentage up then down, square the percentage number and divide by 100 to get the percentage loss."],
  ["Profit percentage",arithmetic[5][4],"Use cost price as the base for profit. For a discount, use the marked price. Build 15% mentally as 10% plus half of 10%."],
  ["Dividing in a ratio",arithmetic[6][4],"Add the parts before dividing. For partnership over different periods, first multiply each investment by its duration."],
  ["Average after replacement",arithmetic[7][4],"With one replacement, divide only the difference by the number of people. You never need the old total."],
  ["Compound interest for two years",arithmetic[8][4],"For two years at a fixed annual rate, double the first year’s interest and add the interest earned on that first year’s interest."],
  ["Repeated replacement",arithmetic[9][4],"If you replace 10%, you keep 90%. Apply the keep percentage again after every refill, assuming thorough mixing."],
  ["Two people working together",arithmetic[10][4],"For two constant workers doing the same job together, use product over sum. For more workers, take an LCM-sized job and add units finished per hour."],
  ["Average speed over equal distances",arithmetic[11][4],"Use twice the product over the sum only when the distances match. For equal travel times, simply average the speeds."],
  ["Filling a tank with a leak",arithmetic[12][4],"Pick a tank capacity divisible by both times. Add inlets and subtract outlets. If the net rate is zero or negative, the empty tank cannot fill."],
  ["Train crossing a pole",arithmetic[13][4],"For a pole, use only the train length. For a platform, add both lengths. To convert km/h to m/s, divide by 3.6."],
  ["Speed of the current",arithmetic[14][4],"The current helps once and slows the boat once. That is why the speed gap equals twice the current."],
  ["Ages from a sum and a gap",arithmetic[15][4],"Split the total equally first, then give the older person half the gap extra and take half the gap from the younger one."],
  ["Factoring a quadratic",arithmetic[16][4],"For a leading coefficient of 1, list factor pairs of the last number. Pick the pair whose sum matches the opposite of the middle coefficient."],
  ["Choosing an unordered team",arithmetic[17][4],"For pairs divide the ordered count by 2. For triples divide by 6. If the positions are different jobs, like captain and deputy, keep the ordered count."],
  ["Probability without replacement",arithmetic[18][4],"For each successful draw without replacement, reduce both the favorable count and the total count by one. For “at least one”, subtract the chance of none from 1."],
  ["Percentage of a total",arithmetic[19][4],"Use familiar fractions first. 50% is half, 25% is a quarter, 20% is a fifth and 12.5% is an eighth."],
  ["Simplifying square roots",arithmetic[20][4],"Pull out the largest perfect square. Combine only terms with the same square root left inside."],
  ["Finding a logarithm",arithmetic[21][4],"For whole-number powers, keep multiplying by the base from 1. Count the multiplications. Start counting at zero."],
  ["Finding a term in a sequence",arithmetic[22][4],"Try subtraction first. If differences vary, check whether each number is the previous one times the same factor. Count gaps, not terms."],
  ["Clock angles",arithmetic[23][4],"At half past, the minute hand is at 6 and the hour hand has moved 15° past its hour mark. For weekdays, skip complete weeks."],
  ["Distance between two points",arithmetic[24][4],"Remember the right-triangle families 3–4–5, 5–12–13 and 8–15–17. They also work when every side is multiplied by the same factor."],
  ["Scaling a solid",arithmetic[25][4],"For a cube, divide the new side by the old side first. Multiply that factor by itself three times. No need to compute both volumes."],
  ["Finding the median",arithmetic[26][4],"Cross out the smallest and largest numbers in pairs until one or two middle values remain."],
  ["Average of a group", "Average = sum of all values ÷ number of values", "Pick a convenient middle value. Add the signed differences from it, divide by the count and adjust your starting value."],
  ["Weighted mixture", "Final strength = sum of (each strength × its parts) ÷ total parts", "Start at the weaker strength. Add the strength gap multiplied by the fraction coming from the stronger liquid."],
  ["Arithmetic progression", "Required term = first term + (position − 1) × common gap", "The first row is already present. Count only the jumps to your target row."],
  ["Choosing a pair", "Number of pairs = people × (people − 1) ÷ 2", "Halve the even factor before multiplying. Do not divide by two for distinct roles."],
  ["Single-draw probability", "Probability = favorable outcomes ÷ total equally likely outcomes", "Add every color to find the total. Put only the requested color on top and simplify."],
  ["Triangle area", "Area = base × perpendicular height ÷ 2", "Halve the even length first, then multiply by the other length."],
  ["Weekday shifts", "Days to move = days left after removing whole weeks", "Cross off groups of 7. Count the next day as step one."],
  ["Successive discounts", "Final price = marked price × first percentage kept ÷ 100 × second percentage kept ÷ 100", "Take each discount off the balance. For the total discount, subtract the final price from the original and divide by the original, then multiply by 100."],
  ["Reverse percentage", "Original = final amount × 100 ÷ (100 + percentage increase)", "After a 25% increase the new value is five quarters of the original. Divide by 5 and multiply by 4. For a decrease, use 100 minus the percentage instead."],
  ["Ratio equalization", "Value of one part = amount added to make groups equal ÷ difference in ratio parts", "If only the smaller group grows, the extra people exactly cover the gap. Multiply the one-part value by the original requested share."],
  ["Weighted average", "Combined mean = sum of each group’s total ÷ total number of people", "If the groups are in a 1 to 3 ratio, start at the smaller group’s average and move three quarters of the way toward the larger group’s average."],
  ["Relative speed", "Meeting time = starting distance ÷ closing speed", "When moving toward each other, add speeds. For a faster traveler catching a slower one in the same direction, subtract. Convert hours to minutes by multiplying by 60."],
  ["Alligation", "Weak parts = strong percentage − target. Strong parts = target − weak percentage.", "Write weak, target and strong in increasing order. Subtract diagonally. The larger share belongs to the strength closer to the target."],
  ["Conditional probability", "Probability = number meeting both conditions ÷ number meeting the given condition", "After “given” or “among”, focus on that smaller group. Multiply by 100 only if a percentage is requested."],
  ["Finding a percentage", "Percentage = part ÷ whole × 100", "Reduce the fraction before multiplying. A quarter is 25%, three quarters are 75%, and an eighth is 12.5%."],
  ["Fraction remaining", "Fraction remaining = (total − used) ÷ total", "Subtract first. Simplify by dividing the top and bottom by their largest common factor."],
  ["Time with more workers", "New time = original time × original worker count ÷ new worker count", "For the same work and equal productivity, double the workers and halve the time."],
  ["Speed conversion", "Metres per second = kilometres per hour ÷ 3.6", "For quick mental division, divide the km/h value by 18 and multiply by 5."],
  ["Negative powers", "A negative power means 1 divided by the same nonzero base raised to the positive power.", "First compute the positive power, then flip it into the denominator."],
  ["Arranging distinct items", "Arrangements = number of items × next smaller number × … × 1", "Fill one position at a time. Each distinct item can be used once, so the choices drop by one each time."],
  ["Population variance", "Variance = sum of squared gaps from the mean ÷ count", "For a symmetric list the center is the mean. Equal gaps on opposite sides contribute the same square, so compute one and double it."],
  ["Alternating sequences", "Split positions into two rows of odd and even positions.", "Check each row separately for a fixed jump. Use the row containing the missing position."],
  ["Number series", "Gap = next number − current number", "Write the gaps below the series. If the gaps grow evenly, extend that pattern and add the new gap to the last value."],
  ["Letter shifts", "New letter = original letter moved by the given number of steps", "Use a circular alphabet. Moving forward one place from Z gives A."],
  ["Directions and distance", "Net movement = forward distance − opposite distance along each axis", "Cancel north against south and east against west. For two remaining perpendicular distances use a right triangle."],
  ["Family trees", "Parents are one level above, children one below and siblings on the same level.", "Draw the named person first. Follow one relationship at a time and use only the gender information given."],
  ["Syllogisms", "All means inside, no means separate and some means at least one shared member.", "Draw circles. If you can draw even one valid diagram where a conclusion fails, it is not guaranteed."],
  ["Linear seating", "Mark fixed positions first, then add immediate neighbors.", "For a north-facing row, left is your left. Use one numbered box per person and eliminate filled slots."],
  ["Circular seating", "For people facing the center, left is clockwise and right is anticlockwise.", "Fix one seat at the top. Imagine looking toward the middle before applying left and right. Reverse the rule for outward-facing seats."],
  ["Data sufficiency", "One statement is sufficient when every valid case gives the same answer.", "Test each statement separately before combining them. Two valid cases with different answers prove insufficiency."],
  ["Ranking", "Total people = rank from front + rank from back − 1", "When both ranks refer to the same person, subtract one to avoid counting them twice."],
  ["Logical conditions", "If a condition guarantees a result, absence of that result rules out the condition.", "A result alone cannot prove its cause. Try a second possible cause before accepting the reverse claim."],
  ["Inequalities", "Follow a chain of comparisons pointing in the same direction.", "If one link is strict, the overall comparison is strict. A chain that reverses direction may leave the endpoints unordered."],
  ["Visual rotation", "Number of turns = target frame − starting frame", "Four quarter turns return to the start. Discard complete groups of four turns."],
];
quickRules.push(
  ['Train crossing time','Time in seconds = crossing distance in metres ÷ speed in metres per second','For a pole use just the train length. For a platform add its length. To change km/h into m/s, divide by 18 and multiply by 5.'],
  ['Finding a percentage of a number','Required amount = total × percentage ÷ 100','Find 10% by dividing by 10. Halve that for 5%, add both for 15%, or divide the total by 4 for 25%.'],
  ['Coding and decoding','Compare each letter’s position before and after the change.','Try reversing the word before checking individual shifts. Apply exactly the same operation to the new word.'],
  ['Pipes working together','Time to fill = tank capacity ÷ net units added each hour','Choose a common multiple of the times as tank capacity. Add the hourly inflows and subtract the hourly outflows.'],
  ['Circle area','Area = π × radius × radius, where π is about 3.14.','When the radius changes, square its growth factor to find the area multiplier.'],
  ['Finding a square’s side','Side length = square root of area','Factor out the biggest perfect square. For example, √18 = √9 × √2 = 3√2.'],
  ['Profit after discount','Selling price = marked price − discount. Profit = selling price − cost price.','A discount is measured against the marked price. Compare what the customer actually pays with what the seller originally paid.']
);
export const quickMap={
  quant:[4,1,43,7,67,64,44,8,3,45,28,22,46,18,47,65,33],
  logic:[49,63,57,52,53,55,59,60],
  Aptitude:[34,35,36,37,10,38,39,40,17,4],
  Reasoning:[48,50,51,52,53,54,55,56,57,58],
  story:[41,42,6,27,5,10,61,8,3,66,28,29,30,31,26,32,33],
  puzzle:[49,50,51,52,53,54,59,60]
};
