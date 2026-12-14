// Hand-authored practice prompts follow the stable lesson order in course.js.
export const subjectPractice={
CN:`Trace a message from browser to router. Label the header added by each layer and the address each device needs.
Draw three switch ports. Send A to B and then B to A. Update the learned address table before choosing the output port.
For a /27 network mark boundaries every 32 addresses. Circle the block containing address 70, then identify the first and last usable hosts.
Expand 2001:db8::2 to eight groups. Count the omitted zero groups before compressing it again.
Sketch a local host and a remote web server. Label the destination MAC and IP on the first hop, then change only the MAC at the next router.
Trace Discover, Offer, Request and Acknowledge for a new laptop. Add a renewal before expiration.
Trace a lookup twice within the TTL, then again after expiry. Mark which resolver can answer each time.
Start a stream at sequence 100 and send 12 bytes. Mark bytes 100 through 111. The receiver next expects 112.
Compare a receive window of 20 KB with a congestion window of 8 KB. Explain why at most 8 KB can be outstanding under these limits.
Compare a late voice packet with a late file segment. Decide which application would prefer a retry and explain why.
Trace one valid request, one missing resource and one server fault. Match them to 200, 404 and 500 and inspect the response body.
Draw nested /8, /16 and /24 networks. Test a destination that matches all three and explain why the /24 route wins.`,
OS:`Compare formatting text in memory with writing it to a file. Identify where kernel services become necessary.
Draw ready, running and blocked. Trace a disk request followed by its completion and the next CPU dispatch.
List the program counter, stack and heap for two threads. Mark which state must be saved during a switch.
Plot arrival, start and finish in three columns. Add a late arrival that forces an idle CPU interval.
Compare a long job at time 0 and a short job at time 1. Draw both schedules and mark where preemption is allowed.
Use a two-unit quantum and three jobs. Write down the queue after each time slice, including new arrivals.
Interleave two read, add and write sequences starting from 4. Explain how both writers can store 5 instead of reaching 6.
Model three identical lab seats with a semaphore of 3. Contrast that with a single lock protecting a shared counter.
Use a work vector and mark a process that can finish. Add its allocation back and repeat before declaring a safe sequence.
With page size 1024, split address 2055 into page 2 and offset 7. Rebuild the address using frame 5.
Draw the lookup path through the TLB and page table. Give one example where the TLB misses but the page is already resident.
Trace 1, 2, 3, 1, 4 through three frames. Compare the eviction chosen by FIFO and LRU after the repeated 1.`,
DBMS:`Draw students and courses. Introduce enrollment and explain why its row represents one student and course pairing.
Write two candidate keys for a student. Remove one attribute at a time to test minimality.
Try two rows with the same determinant and different dependent values. Would the proposed business rule allow both?
Write an enrollment table with a composite key. Move student-only information to its own table and reconstruct the original with a join.
List the candidate keys, mark prime attributes and test each dependency for BCNF first, then 3NF.
Compare NULL, zero and an empty string. Predict which rows satisfy IS NULL, equality and inequality before running the query.
Create a parent with no children and another with two. Compare counts after inner and left joins.
Start with five sales. Filter individual rows, group the survivors and apply a minimum group total. Count rows after each stage.
Use EXISTS to test membership. Add a null to the subquery and contrast NOT EXISTS with NOT IN.
Rank scores 90, 90, 80. Write the three output columns for ROW_NUMBER, RANK and DENSE_RANK.
Trace a transfer with a failure between debit and credit. Explain what rollback restores, then consider a concurrent reader.
Compare a lookup returning one row with a filter returning most rows. Predict each plan and then inspect EXPLAIN.`,
OOPS:`Create two wallets and an alias of one. Deposit into the alias and predict all three balances.
Construct one valid and one invalid object. Decide which checks must finish before the object is usable.
Try to set a negative balance. Design an operation that protects the invariant and test both success and failure.
Write an interface for saving one note. Compare file and database implementations without changing the caller.
Replace the parent with each proposed child in a small test. Check that the promises made by the parent still hold.
Give a report object a formatter. Swap in a test formatter and show that the reporting code stays the same.
Write two Java methods with different parameter types. Predict which is chosen from the declared argument type.
Call an overridden method through a parent reference. Identify the runtime object that supplies the implementation.
Compare a shared payment contract with a base class that stores shared state. Explain what each design actually needs.
Insert two distinct but equal objects into a set. Test lookup and check that equal objects produce the same hash.`,
Java:`Compile Demo.java with javac and run java Demo. Identify the source file, class file and runtime in that order.
Compare 5 / 2, (double)(5 / 2) and 5.0 / 2. Trace when each operand is converted.
Trace false && check() and true || check(). Mark whether check executes in each expression.
Test a loop with zero, one and three elements. Write the last legal index before tracing its condition.
Construct two strings with identical content using new String. Compare == and equals, then append repeated text with StringBuilder.
Use a final list and try adding an element, then assigning a different list. Explain which operation the compiler rejects.
Draw the copied reference at method entry. Compare changing a field with assigning a new object to the parameter.
Use a List<Integer> containing 7, 1, 8. Compare removal by position with removal using Integer.valueOf.
Trace try-with-resources when the body throws. Identify which resource closes first when two are declared.
Write a two-thread timeline for incrementing a counter. Compare visibility of updates with atomic read-modify-write operations.`,
Python:`Draw arrows for b = a and c = a[:]. Compare appending a value with rebinding a to a fresh list.
Read the text 10 2 and compare the two strings before and after map(int, ...). Explain the ordering difference.
Number the letters of Python from both ends. Predict s[1:4], s[-2:] and s[::-1] before running them.
Rewrite a filtered comprehension as an explicit loop. Test an empty input and an input with duplicates.
Count repeated words with a dict, then use a set. Explain which question each representation can still answer.
Call a function with a mutable default twice. Replace the default with None and compare the two results.
Call next once, then list twice on the same iterator. Predict exactly which values each operation consumes.
Test a missing file separately from a malformed number. Identify the specific exception and the information needed to recover.
Build three callbacks in a loop. Compare capturing a shared name with freezing the current value in a default argument.
Print sys.executable in the terminal and notebook. Run python -m pip from the intended environment before importing the package.`,
C:`Draw the path from .c source through preprocessing, compilation, assembly and linking. Distinguish a missing declaration from a missing definition.
Compare 7 / 2 with 7.0 / 2. Save the result into a double and explain why the first division still loses the fraction.
Write the indices visited by i < n for n equal to 0, 1 and 3. Check the last access before changing the condition.
Draw a box for x and a pointer p holding its address. Trace *p = 7 and explain which object changed.
For int a[3], list valid pointers to elements. Compare a + 1 with the address one past the array without dereferencing the latter.
Draw four bytes for the string cat including its trailing zero. Compare the array size with the string length.
Compare a swap that receives two integers with a swap that receives their addresses. Trace what the caller observes.
Compare an automatic local and a static local across two function calls. Mark when each object begins and ends its lifetime.
Draw ownership from allocation to release. Trace the failure branch separately and check that every successful allocation has one matching release.
Compare a structure storing two fields with a union sharing storage. Use sizeof to inspect padding on your actual compiler.`
};
for(const subject in subjectPractice)subjectPractice[subject]=subjectPractice[subject].split('\n');

export const extraTraps={
Aptitude:`Adding discounts ignores the smaller second base.
Subtracting the increase percentage from the final price uses the wrong base.
The original ratio applies before the extra members arrive.
Averaging two averages equally assumes equally sized groups.
Adding completion times treats parallel work as sequential work.
Adding speeds is valid for approaching riders. A chase uses their difference.
The larger concentration gap belongs to the opposite ingredient.
Using the full population ignores the group specified by the condition.
Swapping two members of an unordered team does not create another team.
Percentage points measure a difference. Percentage change divides that difference by the original rate.`,
Reasoning:`One rule across the entire sequence hides two alternating sequences.
After Z the alphabet wraps to A. Do not restart the count one step early.
Turning right depends on the current facing direction.
A name alone does not determine a person’s gender or relationship.
Possible overlap does not imply necessary overlap.
Immediately left means adjacent. Somewhere left can leave a gap.
Left and right reverse when a person faces outward.
A single working example cannot prove a statement is sufficient.
Both ranks include the same person.
A condition that guarantees an outcome cannot simply be reversed.`,
English:`A nearby plural noun can distract you from a singular subject.
A completed event tied to yesterday normally takes simple past.
The first spoken sound controls the article, even for abbreviations.
Day, clock time and longer period take different prepositions.
Mixing infinitives and gerunds inside one list breaks parallel structure.
Changing voice must preserve the original tense and meaning.
A change of speaker can require changes to pronouns and time expressions.
A plausible real-world fact may be unsupported by the passage.
A pronoun or contrast word often depends on an earlier sentence.
Saying only “we built it” leaves your actual contribution unclear.`
};
for(const key in extraTraps)extraTraps[key]=extraTraps[key].split('\n');
export const englishPractice=[
'Cross out the phrase in “The list of tasks is long.” Replace list with lists and change the verb.',
'Compare “I finished it yesterday” and “I have finished it.” Identify which one gives a finished time.',
'Say “an hour”, “a university” and “an MBA” aloud. Listen to the first sound in each.',
'Rewrite a meeting invitation using at 9, on Friday and in January. Explain which unit of time follows each word.',
'Repair “I enjoy reading, coding and to run.” Make all three actions use the same form.',
'Turn “The team tested the API” into “The API was tested by the team.” Underline the tense marker.',
'Report “I will send it tomorrow” a week later. Use “she would send it the next day” and explain the shift.',
'Underline the sentence that supports your choice. Reject alternatives requiring an extra assumption.',
'Pair an introductory noun with its later pronoun. Then order cause before effect and read the paragraph aloud.',
'Record a 60-second answer. Give one sentence of context, one goal, two actions you took and one verifiable result.'
];
export const libraryTraps={
quant:`Applying a second change to the starting value gives the wrong base.
Adding denominators directly changes the size of the pieces.
More workers reduce time only if the work and individual rates stay fixed.
A replacement changes the sum but keeps the count fixed.
A sale below the marked price may still be above cost.
An outlet removes work, so its rate has a negative sign.
Combining metres and hours without conversion changes the answer.
The second compound period begins with the first period’s closing balance.
The time when repeated events coincide is a common multiple, not a common factor.
A negative exponent means a reciprocal. It does not make the number negative.
A simple average of strengths assumes equal volumes.
The sixth term is only five moves from the first term.
An ordered lineup counts swaps separately. A committee usually does not.
After drawing without replacement the next denominator changes.
The mean and the median react differently to an extreme observation.
Doubling a radius multiplies area by four, not two.
Counting the starting day as one shifts the answer by a day.`,
logic:`A constant gap is only one possibility. Try successive differences.
A word in reverse order can look like a complicated substitution.
The same person is included in both rankings.
Read the relationship chain from the named person’s perspective.
An overlap with a large group need not involve its smaller subset.
Rotating the whole circle can produce the same seating arrangement.
Two people exceeding the same score cannot be ranked against each other from that alone.
Changing orientation and alternating fill are independent patterns.`,
technical:`Comparing raw input strings orders 10 before 2.
An exclusive range stop can skip the last required value.
A printed value is not available to a caller unless returned.
A shallow copy keeps references to nested objects.
A broad exception handler can hide the first real error.
A class attribute can be shared across instances.
A hash lookup is fast on average but storing keys consumes memory.
A shrinking sum window may fail when negative values are present.
Binary search needs an ordering rule that makes one side safe to discard.
A recursive call that never reduces the remaining problem cannot reach its base case.
Discarding the next link too early loses the rest of a chain.
A heap is partially ordered. It does not store every item in sorted order.
Visiting only one source misses disconnected groups.
A local best choice requires a proof. It can fail for coin change.
A one-to-many join can inflate totals.
Grouping collapses rows while a window calculation keeps them.
Normalizing a table and creating an index solve different problems.
Threads sharing a heap can still hold separate stacks.
A TLB miss alone does not imply disk access.
A successful DNS lookup does not prove the application is responding.
A healthy process can still be unready to serve model predictions.
A transport success code does not validate response content.
A merge on repeated keys can duplicate training examples.
Training accuracy alone cannot establish a useful baseline.
A model score is not automatically a calibrated probability.
Scaling before splitting leaks validation information.
One extra batch dimension can silently change the result of broadcasting.
Padding positions can distort an average if they are included.
A correct citation ID can point to a passage that does not support the claim.
Average quality can hide failures in a small language group.
Training and serving with different feature order can silently corrupt predictions.
A demo without a reproducible setup is hard for another engineer to evaluate.`
};
for(const key in libraryTraps)libraryTraps[key]=libraryTraps[key].split('\n');
libraryTraps.english=[extraTraps.English[0],extraTraps.English[1],extraTraps.English[2],
'A sentence can be grammatically correct with a connector that reverses its meaning.',extraTraps.English[5],extraTraps.English[7],extraTraps.English[8],
'A familiar synonym may have the wrong part of speech for the blank.',extraTraps.English[9],
'Remembering a topic without the owner and deadline makes a summary hard to act on.'];
export const libraryEnglish=[englishPractice[0],englishPractice[1],englishPractice[2],
'Compare “It rained, so we stopped” with “Although it rained, we continued.” Identify cause and contrast.',
englishPractice[5],englishPractice[7],englishPractice[8],
'Read the words on both sides of the blank. Decide whether it needs a noun, verb or adjective before considering meaning.',
englishPractice[9],'Listen once for the decision and once for the owner and date. Write a two-sentence update without replaying it a third time.'];
