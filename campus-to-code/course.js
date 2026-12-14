// Each row contains a concept, method, worked explanation and retrieval check.
const chapters = {
CN: `
Layers and encapsulation|Follow the data down the stack. Application bytes become transport segments, IP packets and link frames. Each layer adds information for its peer.|A router reads the IP destination and chooses a next hop. It replaces the link header for the outgoing network. The destination IP normally stays the same across that hop.|Which address normally changes at a router hop?|Link-layer destination|Destination IP|Application port
Ethernet and switching|A switch learns the source MAC and ingress port. It looks up the destination in the VLAN forwarding table. An unknown unicast is flooded to eligible ports except the arrival port.|A sends to B before the switch knows either address. The switch learns A and floods. B replies, so the switch learns B and forwards specifically to A.|Which address teaches the switch a new mapping?|Source MAC|Destination MAC|DNS name
IPv4 subnet masks|A /n prefix reserves n network bits. Compute host bits as 32−n, then the block size as two raised to that count. Mask the address to find the network boundary.|192.168.1.70/26 has six host bits. Blocks begin at 0, 64, 128 and 192. The network is .64, broadcast .127 and ordinary hosts .65 to .126.|How many ordinary usable addresses in a /26?|62|64|126
IPv6 addressing|An IPv6 address has eight 16-bit groups. Remove leading zeros within each group. Compress one continuous zero run with a double colon.|2001:0db8:0000:0000:0000:0000:0000:0001 becomes 2001:db8::1. A second double colon would make expansion ambiguous.|How many bits are in an IPv6 address?|128|64|32
ARP and gateways|Compare your network prefix with the destination. For a local IPv4 peer resolve its MAC. For a remote peer resolve the next-hop router’s MAC.|Sending from a laptop to a remote server, the frame goes to the gateway. The packet still names the remote server as destination.|What does ARP resolve for an off-subnet packet on Ethernet?|Gateway MAC|Remote server MAC|DNS record
DHCP leases|A new client broadcasts Discover. Servers Offer configuration, the client Requests one offer and the server Acknowledges it. The client later renews the lease.|A laptop joins campus Wi-Fi. It can receive an address, prefix mask, gateway and DNS resolver in the configuration exchange.|What follows the offer in the usual four-message exchange?|Request|Acknowledge|Discover
DNS and caching|A stub resolver asks a recursive resolver for a record. On a cache miss the resolver may visit root, top-level domain and authoritative servers. TTL limits ordinary cache reuse.|A resolver caches an A record for 300 seconds. After 100 seconds about 200 seconds of TTL remain. AAAA records carry IPv6 addresses.|Which record holds an IPv4 address?|A|AAAA|MX
TCP handshake and ACKs|The client sends SYN with an initial sequence number. The server answers SYN-ACK. The client acknowledges it. TCP then tracks bytes using cumulative acknowledgments.|A SYN numbered 100 consumes one position. Data starts at 101. After receiving 20 consecutive bytes the peer expects 121.|What does ACK 121 ordinarily indicate?|Next expected byte is 121|121 packets arrived|Last received byte is 121
Flow and congestion control|The receive window protects the receiver’s buffer. The congestion window limits network load. A sender generally respects the smaller limit when counting outstanding data.|With a 32 KB receive window and 12 KB congestion window, at most 12 KB can be outstanding under those limits. If 5 KB is outstanding, 7 KB remains.|Which limit reflects receiver capacity?|Receive window|Congestion window|Time to live
UDP and latency|UDP preserves datagram boundaries. Delivery, ordering and retransmission depend on the application or a higher protocol. Consider how valuable late data is.|A voice app can skip a delayed frame and play the next one. A file transfer must reconstruct every missing piece before declaring success.|Which service does UDP itself provide?|Datagram boundaries|Ordered retransmission|Connection handshake
HTTP requests and status|Read method, path, headers and optional body. The server responds with status, headers and content. Distinguish resource creation from successful retrieval.|POST /tickets creates ticket 42. A server can return 201 and Location /tickets/42. GET on that URL can later return 200.|Which status conventionally indicates creation?|201|404|503
Routing and longest prefix|List all route prefixes matching the destination. Choose the longest matching prefix. The default route /0 applies when there is no more specific match.|For 10.1.2.3, both 10.0.0.0/8 and 10.1.0.0/16 match. The /16 fixes more leading bits and wins.|Which wins for 10.1.2.3?|10.1.0.0/16|10.0.0.0/8|0.0.0.0/0
`,
OS: `
System calls|A user program requests privileged work through a controlled kernel entry. The kernel checks the request, performs it and returns a result or error.|A read call can return immediately for cached data or block while the kernel waits for disk. Entering kernel mode alone need not switch processes.|Which operation normally requires a system call?|Opening a file|Adding two registers|Comparing two local integers
Process states|A ready process can run when selected. A running process may block for I/O, exit or be preempted. Completing I/O usually makes a blocked process ready.|A download waits for a packet. Other work runs. The packet arrives and the scheduler can select the downloader again.|What state follows a completed I/O wait before dispatch?|Ready|Terminated|Blocked
Threads and context switches|Threads within a process share heap and globals. Each has its own registers, stack and program counter. Switching saves and restores execution state.|Two threads call the same function. Each gets its own local call frame, but both can update the same object on the heap.|Which is normally private to a thread?|Call stack|Process heap|Global variables
FCFS and turnaround|Order jobs by arrival. Start each when both the processor and job are available. Turnaround equals finish minus arrival. Waiting equals turnaround minus CPU burst for a single burst.|A arrives at 0 and runs 4. B arrives at 1 and runs 2. B finishes at 6, so turnaround is 5 and waiting is 3.|How long did B wait?|3|5|2
SJF and SRTF|Shortest job first chooses the shortest available burst when idle. Shortest remaining time first can preempt when a shorter job arrives.|A runs for 8 from time 0. B arrives at 2 needing 2. Under SRTF, A has 6 left, so B runs from 2 to 4.|When does B finish under SRTF?|4|8|10
Round robin|Rotate through a FIFO ready queue. Run each job for at most the quantum and requeue unfinished work. Count switching costs separately when given.|A needs 5 and B needs 3, both ready in that order. Quantum 2 gives A2, B2, A2, B1, A1. B finishes at time 7.|When does A finish ignoring overhead?|8|5|7
Race conditions|A read-modify-write may span several operations. Interleaving two such sequences can lose an update. Use a shared lock over the entire operation or a suitable atomic primitive.|Both threads read counter 4. Each computes 5. Both store 5. Serial execution would have reached 6.|What is the observed lost-update result?|5|6|4
Mutexes and semaphores|A mutex has an owner and serializes a critical section. A counting semaphore tracks available permits. Acquire before entering and release on every exit path.|Three printers share a semaphore initialized to 3. Three workers acquire permits. A fourth waits until a permit returns.|How many permits remain after two successful acquisitions?|1|2|3
Deadlock and safe states|Check mutual exclusion, hold-and-wait, no preemption and circular wait. A global lock order breaks cycles. A safe state has a sequence that lets all tasks finish within declared needs.|With 2 free units, A needs 2 more and holds 1. Finish A first to release its held unit. The resulting 3 units can satisfy B needing 3.|Which task can finish first in this safe sequence?|A|B|Neither
Paging and address translation|Divide the virtual address by page size. The quotient is the virtual page number and the remainder is the offset. Translate the page through the page table, then reuse the offset.|Address 2055 with 1024-byte pages gives page 2 and offset 7. If page 2 maps to frame 5, physical address is 5120+7.|What is the physical address?|5127|2055|5120
TLB and page faults|A TLB caches recent translations. On a miss, look up the page table. A valid resident mapping can resolve the miss without storage I/O. A nonresident page may require the OS to fetch data.|The CPU loses a cached translation after switching tasks. The page remains in RAM, so a page-table walk can restore the mapping.|What does a TLB cache?|Address translations|File contents|CPU instructions only
Page replacement|FIFO evicts the earliest arrival. LRU evicts the page whose last access was longest ago. Update recency on hits when tracing LRU.|Three frames receive A, B, C, A, D. A was just reused. LRU removes B while FIFO removes A.|Which page does LRU evict?|B|A|C
`,
DBMS: `
Entities and cardinality|Define entities before tables. Identify the number of records possible on either side of each relationship. Represent many-to-many relationships using an association table.|Students join many events and events have many students. Registration stores student_id, event_id and registration time. The pair can uniquely identify each registration.|Where should registration time live?|Registration|Student only|Event only
Candidate and foreign keys|A superkey uniquely identifies rows. A candidate key is minimal. Pick one candidate as primary. A foreign key connects a row to a referenced unique key.|Both roll number and institutional email are unique and required. Each alone is a candidate. Their combination is unique but contains an unnecessary field.|How many candidate keys are specified here?|2|1|3
Functional dependencies|X determines Y when equal values of X always imply equal values of Y. Compute closure by adding attributes reachable from known dependencies until no more can be added.|If A determines B and B determines C, begin with A, add B, then C. A determines all three through transitivity.|What is the closure of A in this three-attribute relation?|ABC|AB|A
First and second normal form|Use one value per attribute for the chosen domain. Then check whether each non-prime attribute depends on an entire candidate key. Separate partial dependencies.|Registration has key student_id plus event_id. student_name depends only on student_id. Move it to Student and keep registration-specific information in Registration.|Which dependency violates 2NF here?|student_id determines student_name|Full key determines fee|Full key determines check-in time
3NF and BCNF|For each nontrivial dependency X determines A, 3NF permits a superkey determinant or a prime right-hand attribute. BCNF requires a superkey determinant.|Employee ID determines department ID, which determines department name. With employee ID as sole key, move department details into a separate table.|Which normal form requires every nontrivial determinant to be a superkey?|BCNF|1NF|2NF
NULL and three-valued logic|SQL compares unknown data using three-valued logic. WHERE keeps true rows. Test missing values with IS NULL. COUNT(column) counts only present values.|Scores 10, NULL, 20 give COUNT(*) of 3, COUNT(score) of 2 and AVG(score) of 15.|Which predicate finds missing scores?|score IS NULL|score = NULL|score <> NULL
Inner and outer joins|Match rows on the join predicate. INNER returns matching pairs. LEFT also emits unmatched left rows with NULL right values. A right-side filter in WHERE can remove those rows.|Keep every department and count active employees. Put active = true in ON, group by department and count employee_id. Empty departments then show zero.|Which clause keeps an unmatched department when filtering active employees?|ON|WHERE employee.active = true|HAVING COUNT(*) > 1
Grouping and HAVING|Filter individual rows with WHERE. Group surviving rows. Aggregate within each group and filter aggregate results with HAVING.|SELECT dept, COUNT(*) FROM staff WHERE active = true GROUP BY dept HAVING COUNT(*) >= 3 returns departments with at least three active staff.|Which clause filters the group count?|HAVING|WHERE|ORDER BY
Subqueries and EXISTS|An uncorrelated subquery can run independently. A correlated subquery refers to an outer row. EXISTS is true if at least one row satisfies the inner condition.|Return students with a registration using WHERE EXISTS (SELECT 1 FROM registration r WHERE r.student_id = s.id). Three matches still keep one outer student row.|What happens if the inner query finds zero matches?|EXISTS is false|EXISTS is true|Outer row repeats
Window ranking|Partition rows, order each partition and choose a ranking function. ROW_NUMBER assigns distinct positions. RANK leaves gaps after ties. DENSE_RANK uses consecutive ranks.|For salaries 90, 90, 80 in descending order, RANK gives 1,1,3. DENSE_RANK gives 1,1,2. Filter in an outer query for second distinct salary.|Which salary is dense rank 2?|80|90|No salary
Transactions and ACID|Atomicity groups operations into one outcome. Consistency preserves defined constraints. Isolation limits interference. Durability preserves committed results after recovery.|Reserve a seat and create its ticket in one transaction. If ticket creation fails, rolling back also releases the seat.|Which property prevents a partial commit?|Atomicity|Durability|Indexing
Indexes and query plans|B-tree indexes maintain ordered keys and help equality or range searches. Composite indexes commonly support a leading prefix. Maintaining indexes adds writes and storage.|An index on (department, salary) suits a fixed department plus a salary range. Use EXPLAIN to check the chosen access plan on representative data.|Which predicate directly uses the leading key?|department = 4|salary > 500 only|name IS NULL
`,
OOPS: `
Classes and objects|A class specifies behavior and state. An object is a runtime instance with identity. Distinguish a variable holding a reference from the instance it identifies.|Create two Student objects with equal marks. Updating one leaves the other unchanged unless they share mutable state. Assigning b = a instead makes both names refer to one object.|After b = a in Java, how many objects does that assignment create?|Zero|One|Two
Fields and constructors|A constructor establishes a valid starting state. Check required values and initialize instance fields. Use this in Java to distinguish fields from same-named parameters.|In Ticket(int price), this.price = price copies the argument into the field. Assigning price = price leaves the field untouched.|What does this.price refer to?|Instance field|Local parameter|Class name
Encapsulation|Group data with operations that preserve rules. Hide representation and expose a narrow public interface. Validate every change at the boundary.|A Wallet keeps balance private. withdraw(amount) checks that amount is positive and affordable before reducing balance. A public setter could bypass the rule.|Which method protects the invariant?|Validated withdraw|Unrestricted setBalance|Public balance field
Abstraction|Specify what a caller needs to know and leave internal details behind the contract. Include possible failures in that contract.|A storage client calls save(file). A disk adapter and cloud adapter can both implement save. The caller still needs a clear result when storage fails.|What must callers rely on?|The save contract|A specific disk path|Private helper names
Inheritance|Use inheritance for genuine substitutability. A subtype should honor the guarantees of the parent. Override operations where implementation differs.|If a base Bird promises fly(), a penguin cannot satisfy that promise. Move flight into a separate capability for flying species.|Which design supports non-flying birds?|Separate Flyable interface|Throw from every penguin flight|Force every bird to fly
Composition|Build behavior by holding another object. Pass a collaborator into a constructor to let tests substitute a predictable implementation.|ReportService has a Clock. A real clock supplies current time. A fixed clock makes the date in test output reproducible.|Which relationship is illustrated?|Has-a|Is-a|Recursive call
Overloading|Multiple methods share a name with different parameter lists. Java picks a compatible signature using compile-time argument types. Return type alone cannot distinguish overloads.|Methods print(int n) and print(String s) can coexist. Calling print(3) selects the integer overload.|What distinguishes these methods?|Parameter types|Return value alone|Body length
Overriding and dispatch|A subclass supplies a compatible implementation of an inherited instance method. Runtime dispatch selects the implementation for the actual object.|Animal a = new Dog() stores a Dog behind an Animal reference. If Dog overrides speak(), a.speak() invokes Dog’s method.|Which implementation runs?|Dog.speak|Animal.speak always|Both automatically
Interfaces and abstract classes|An interface defines a capability. An abstract class can also hold shared instance state and construction logic. A Java class can implement multiple interfaces.|A PDF report can implement Printable and Exportable while extending one common Report base. Shared metadata belongs in the base if the hierarchy fits.|How many direct class superclasses can a Java class have at most?|One|Two|Unlimited
Equality and hashing|Value equality compares relevant state. Equal objects must have equal hashes. Make fields used as hash keys stable while stored.|Two UserId objects represent 42. If equals returns true but their hashes differ, a hash table may look in a different bucket and miss the entry.|What must equal keys share?|Hash code|Identity|Memory address
`,
Java: `
JDK, JVM and bytecode|Compile source with javac. The JVM loads class files and executes bytecode, often compiling frequently used code to native instructions. The JDK includes development tools.|Compile Main.java using javac Main.java, then run java Main from the classpath root. The launcher locates the class and invokes its entry point.|What does javac normally produce?|Class files|A database|Only source text
Primitives and conversion|Java has byte, short, int, long, float, double, char and boolean primitives. Widen before arithmetic when the operation needs greater range or precision.|double d = 5 / 2 performs integer division first and stores 2.0. Writing 5.0 / 2 makes the operation floating-point and yields 2.5.|What is (double)(7 / 2)?|3.0|3.5|4.0
Operators and control flow|Use brackets to make precedence explicit. Short-circuit AND skips its right operand when the left is false. Check safety conditions first.|In a != null && a.length > 0 the second expression runs only for a non-null array. Reversing the checks can throw.|Which operator short-circuits when the left side is false?|&&|&|+
Arrays and loops|Arrays have fixed length and zero-based indices. Use i < a.length. Enhanced for loops read each element value without exposing an index.|For int[] a = {2,4,6}, valid indices are 0,1,2. Starting sum at zero and adding each value gives 12.|Which index is invalid for this array?|3|2|0
Strings and StringBuilder|String values are immutable. Compare contents with equals. Use a builder for repeated edits and convert the final result to a String.|String s = "go". Calling s.toUpperCase() returns a new value. Without assigning that return value, s still contains go.|What does s contain after the ignored call?|go|GO|An empty string
Static and final|A static field belongs to the class. An instance field belongs to each object. A final reference can be assigned once, while its mutable target may still change.|A final ArrayList can accept add(3). Assigning a different list to the same final variable is prohibited.|Which operation is legal on a final mutable list?|Add an element|Reassign the variable|Declare the same local twice
Pass by value|Every Java parameter receives a copy. For objects the copied value is a reference. Mutating the target can be visible to the caller. Reassigning the parameter changes only the copy.|A method sets a[0] = 9, then assigns a = new int[2]. The original array retains 9 at index zero.|What does the caller see at index zero?|9|0|The new array reference
Collections and generics|List keeps positions and duplicates. Set represents unique values. Map associates keys with values. Generic types let the compiler check element use.|Use Map<String,Integer> counts and counts.merge(word,1,Integer::sum) for each word. Two equal words update one key.|Which collection represents distinct IDs without counts?|Set|List with duplicates|Array of counts
Exceptions and cleanup|Checked exceptions must be handled or declared. Catch a specific type at a point where recovery is possible. Try-with-resources closes AutoCloseable resources even on failure.|A file reader opened in try parentheses closes when parsing throws. Report the bad line separately from an I/O failure.|Which Java construct closes the reader automatically?|Try-with-resources|A plain if statement|A return type
Threads and visibility|Calling start schedules a new thread. A direct run call executes in the current thread. Synchronize compound updates or use atomic types.|A volatile counter offers visibility but counter++ still reads, adds and writes. Two simultaneous increments can lose an update. AtomicInteger.incrementAndGet performs an atomic increment.|Which method schedules a Thread to run independently?|start()|run() directly|toString()
`,
Python: `
Names and mutability|Assignment binds names to objects. A list can change in place. Integers and strings produce new values when transformed. Trace references before predicting output.|a = [1], b = a, b.append(2). Both names now see [1,2]. Creating b = a.copy() first separates the outer lists.|What does a contain after the shared append?|[1,2]|[1]|[2]
Input and unpacking|input returns a string. split separates tokens and map applies a conversion lazily. Unpacking requires the expected count of values.|For input 8 12, a, b = map(int, input().split()) binds two integers. Printing a+b gives 20. A third token causes unpacking to fail.|What exception does int("two") raise?|ValueError|IndexError|KeyError
Slicing and negative indices|The start is inclusive, stop is exclusive and step controls direction. Negative indices count from the end. A list slice creates a shallow copy.|For s = "campus", s[1:5:2] uses indices 1 and 3. Trace each letter carefully. Index 1 is a and index 3 is p, so the result is ap.|What does s[-1] return?|s|u|c
Iteration and comprehensions|Use enumerate when index and value matter. Use zip to pair streams. A comprehension evaluates the filter before producing its output element.|[x*x for x in range(5) if x%2] keeps 1 and 3, then squares them to 1 and 9.|What does range(3) yield?|0,1,2|1,2,3|0,1,2,3
Dictionaries and sets|Dictionary keys must be hashable. Use get(key, default) for missing keys. A set provides fast average membership tests without storing associated counts.|Starting from {}, update d[c] = d.get(c,0)+1 for each letter in tea. Each key ends with count 1.|Which built-in is unsuitable as a dictionary key?|list|str|int
Arguments and scope|Defaults are evaluated when a function is defined. Use None and create a list inside the function for independent calls. Names resolve through local, enclosing, global and built-in scopes.|A function appending 1 to a default empty list returns [1] on its first call and [1,1] on its second unless a new list is supplied.|When is a default expression normally evaluated?|Function definition|Every return|Only at program exit
Iterators and generators|An iterable supplies an iterator. next advances it. A generator pauses at yield and preserves local state between requests.|For g = (x*x for x in range(3)), the first two next calls return 0 and 1. Converting the remaining iterator to a list consumes the final value.|What does list(g) return after those two calls?|[4]|[0,1,4]|[1,4]
File handling and exceptions|Use with open to ensure cleanup. Catch conversion failures around the smallest operation that can fail. Decide whether to skip, report or reject each invalid record.|When converting lines 10, bad, 30, count one invalid line and average the two valid ones. Their sum is 40 and the denominator is 2.|What is the valid-only average?|20|13.33|40
Decorators and closures|A function can return another function that remembers enclosing variables. A decorator receives a callable and returns the callable to use under the decorated name.|A wrapper logs the function name, calls the original with supplied arguments and returns its result. Omitting return changes the caller’s result to None.|What preserves the wrapped result?|Return the original call result|Print the result only|Delete the wrapper
Modules and environments|Organize reusable definitions into modules. Guard command-line actions with the main-name check. Use a project environment to isolate versions.|Importing helpers.py should expose solve without reading stdin. Put the interactive call under if __name__ == "__main__".|What runs when the file is imported normally?|Top-level definitions|The guarded main block|No module code
`,
C: `
Compilation and headers|Preprocessing expands includes and macros. Compilation translates source, assembly produces objects and linking resolves external definitions. Headers usually supply declarations.|A file declares int add(int,int) and calls it. Compiling may succeed, but linking fails if no object supplies add.|Which stage resolves external symbols?|Linking|Preprocessing|Formatting
Types and integer division|Choose types for the required range. Integer division truncates toward zero in modern C. Cast an operand before division to keep a fraction.|For int a=7,b=2, double x=a/b stores 3.0. Using (double)a/b computes 3.5.|What is -7 / 2 in modern C?|-3|-4|-3.5
Loops and boundaries|Initialize a counter, test the condition, run the body and update. A do-while checks its condition after the first iteration.|For i=0 through i<4 the loop visits 0,1,2,3. Reading a[4] for an array of length four is outside bounds.|Which loop always enters the body once when reached?|do-while|while|for with false condition
Pointers and addresses|A pointer stores an address. The address operator obtains an object’s location. Dereferencing a valid pointer accesses its object. Never dereference a null or expired pointer.|int x=4; int *p=&x; *p=7; changes x because p refers to x. Reassigning p itself would change which object it points to.|What is x after the store?|7|4|The address of p
Arrays and pointer arithmetic|An array expression usually converts to a pointer to its first element. Adding one advances by one element. The one-past pointer may be formed but cannot be dereferenced.|int a[]={5,8,9}; *(a+1) reads a[1]. In the declaring scope sizeof a / sizeof a[0] gives the element count.|What does *(a+1) read?|8|5|9
Strings and terminators|A C string ends at a null character. Reserve room for that extra byte. strlen counts characters before the terminator and sizeof measures the whole array here.|char s[]="cat" stores c, a, t and a terminating zero. strlen(s) is 3 and sizeof s is 4.|How many bytes does this array occupy?|4|3|2
Functions and parameters|C passes arguments by value. To update caller-owned data pass a pointer to the relevant object. Use a prototype that matches the definition.|void bump(int *p) increments *p. Passing &x allows the function to update x. Incrementing a copied integer parameter leaves x unchanged.|Which argument passes the address of x?|&x|x|sizeof x
Storage duration|An automatic local usually lasts for one block execution. A static local persists between calls. Scope determines where a name is visible, while lifetime determines when storage exists.|A function declares static int count=0 and returns ++count. Two sequential calls return 1 and then 2.|What does the third call return?|3|1|0
Dynamic memory|Allocate enough space for the number of elements, check for allocation failure, initialize values, then free owned memory exactly once. Pointers to freed storage become invalid.|For positive bounded n, allocate n * sizeof *p bytes for n objects of the pointed-to type. A null result requires an error path before writing anything.|Which function releases malloc storage?|free|close|strlen
Structures and unions|A struct stores separate members, possibly with alignment padding. A union shares storage among alternatives. Use a tag to record which member represents the current value.|A record needs an ID and a score simultaneously, so use a struct. A value that can be either an integer or a float can use a tagged union.|Which stores independent members simultaneously?|struct|union sharing storage|enum alone
`,
Aptitude: `
Successive discounts|Identify the original amount. Convert each discount to the fraction left. Multiply those fractions before computing total savings.|A ₹1,000 laptop repair gets 20% off and then 10% off. First pay 800, then subtract 80. The final 720 saves 280 out of 1,000.|What is the effective discount?|28%|30%|18%
Reverse percentage|A final amount after an increase equals original times the increase factor. Recover the original by dividing by that factor.|A fest budget became ₹1,500 after a 25% increase. Divide 1,500 by 1.25. Check that adding 300 to the result returns 1,500.|What was the original budget?|₹1,200|₹1,125|₹1,875
Ratio changes|Write each share as a multiple of one unknown. Apply the change only to the affected share, then solve the new proportion.|Two clubs have 2x and 3x members. Adding 6 to the smaller makes them equal. Thus 2x+6=3x, giving x=6.|How many members did the smaller club start with?|12|18|6
Weighted averages|Convert each average back into a total. Add totals and divide by the full count. Check that the answer lies between the group averages.|A lab has 10 scores averaging 60 and 30 averaging 80. Add 600 and 2,400 and divide by 40.|What is the combined mean?|75|70|72
Work rates|Pick total work equal to a common multiple of solo times. Convert each worker to units per hour. Divide total units by combined rate.|Two volunteers finish a booth in 6 and 9 hours. Choose 18 units. Rates are 3 and 2 per hour, so together they need 18/5 hours.|How long is that in hours and minutes?|3 h 36 min|3 h 6 min|4 h 30 min
Relative speed|Draw both directions. Add speeds for opposite motion and subtract for same-direction pursuit. Convert units before dividing distance by speed.|Two cyclists approach at 12 and 18 km/h from 15 km apart. Closing speed is 30 km/h. Divide 15 by 30 to obtain half an hour.|How many minutes until they meet?|30|45|60
Alligation|Find the distance from the desired strength to each input strength. Assign the opposite distance to each quantity and simplify the ratio.|Mix 10% and 40% concentrate to get 20%. The low-strength share is 40−20=20 parts and the high-strength share is 20−10=10 parts.|What is the low to high ratio?|2:1|1:2|1:1
Conditional probability|Restrict the sample space to cases satisfying the condition. Count favorable outcomes inside this restricted group.|Among 40 applicants, 16 know Java and 10 of those know Python. Given that a random applicant knows Java, the denominator becomes 16.|What is the chance they also know Python?|5/8|1/4|2/5
Counting without repetition|Decide whether roles are interchangeable. For distinct roles multiply decreasing choices. For a group divide by the number of internal arrangements.|From 8 volunteers choose 3 equal team members. There are 8×7×6 ordered choices. Each group appears 3×2×1 times.|How many distinct teams?|56|336|24
Data interpretation|Read units and identify the correct denominator. Compare rates using equal bases. A percentage-point difference and a relative change answer different questions.|A mock pass rate rises from 40% to 50%. The difference is 10 percentage points. Relative to 40%, that gain is 10/40.|What is the relative increase?|25%|10%|20%
`,
Reasoning: `
Alternating sequences|Separate odd and even positions. Look for a consistent operation within each stream, then identify which stream supplies the missing term.|In 2, 20, 4, 17, 6, 14, the odd positions increase by 2 and even positions decrease by 3. Position seven is odd.|What is the seventh term?|8|11|12
Letter shifts|Map letters to positions and track wraparound. Check the same rule against every letter of a known pair.|With a shift of two, Y becomes A and Z becomes B. To encode ZAP, shift Z to B, A to C and P to R.|What is the encoded word?|BCR|BCQ|ABQ
Direction turns|Keep separate records of position and facing direction. Rotate from the current facing direction before each move.|Facing north, walk 4 m. Turn right and walk 3 m. Turn right again and walk 4 m. The two vertical moves cancel.|Where are you relative to the start?|3 m east|3 m west|4 m south
Family trees|Draw one generation per row and connect each stated relationship. Track exactly whose relative the question asks for.|Asha is Priya’s mother. Dev is Asha’s father. Dev is one generation above Asha and two above Priya.|How is Dev related to Priya?|Maternal grandfather|Paternal grandfather|Brother
Set deductions|Translate all into containment and none into disjoint sets. A conclusion must hold in every diagram satisfying the premises.|All interns are students. Some students are athletes. The athletes may all be outside the intern subset, or some may overlap.|Must any intern be an athlete?|Cannot be determined|Always yes|Always no
Linear seating|Number slots from a fixed viewpoint. Place definite clues first. Distinguish immediately left from somewhere left.|Five students face north. P is in slot 3, Q immediately left of P and R immediately left of Q. Q takes slot 2 and R takes the next slot left.|Which slot holds R?|1|4|5
Circular seating|Fix one person as a reference to remove rotations. For people facing inward, left is clockwise and right is anticlockwise. Reverse for outward facing.|A sits at the top of a circular table facing the center. A faces south. A’s left points east on the page.|Which side of the page is that?|Right|Left|Top
Data sufficiency|Test each statement alone. Combine only if neither is sufficient. A unique yes or a unique no both answer a yes/no question.|Is integer n even? Statement one says n is divisible by 4. Statement two says n is greater than 10. The first forces evenness. The second permits 11 or 12.|Which evidence is sufficient?|First alone|Second alone|Both required
Ranking and overlap|Include the ranked person once. Add ranks from opposite ends and subtract one when ranks are unique.|Meera is seventh from the front and ninth from the back. Six stand before her and eight behind her. Include Meera once.|How many people are in line?|15|16|14
Logical conditions|For a rule P implies Q, the contrapositive is also valid. Observing Q alone cannot establish P when other causes are possible.|Every accepted submission gets a receipt. Anu received no receipt. Under the stated rule, acceptance would contradict this observation.|What follows?|Anu’s submission was not accepted|Anu submitted late|Anu was accepted
`,
English: `
Agreement with intervening phrases|Find the head noun. Temporarily remove the prepositional phrase between subject and verb. Match the verb to the head noun.|The quality of the reports has improved. Remove of the reports to hear the singular subject quality. The plural noun inside the phrase does not control the verb.|The list of tasks ___ ready.|is|are|were
Present perfect versus past|Use simple past for a finished time such as yesterday. Use present perfect for a past event with present relevance when no finished time is specified.|I sent the file yesterday names a completed time. I have sent the file emphasizes that it is available now.|I ___ the client last Friday.|called|have called|will call
Articles by sound|Choose a or an from the next pronounced sound. Use the when both people can identify the referent.|An hour starts with a vowel sound because h is silent. A university starts with a consonant sound like the y in yes.|She built ___ API.|an|a|some
Prepositions of time|Use at for a clock time, on for a day or date and in for a month or longer span. Check the time expression immediately following the blank.|The interview is at 10 on Monday in January. Each preposition fits a different level of time detail.|The assessment starts ___ 9 AM.|at|in|on
Parallel structure|Find coordinated actions and give them matching grammatical forms. Read each item with the introductory phrase to check it independently.|The role involves testing, debugging and documenting. Each item is an activity ending in ing and fits after involves.|We enjoy designing, coding and ___.|testing|to test|tested
Active and passive voice|Locate the object in the active sentence. Make it the new subject. Preserve tense using the correct form of be and the past participle.|The team reviewed the patch becomes The patch was reviewed by the team. Both sentences describe the same completed event.|The engineers fixed the bugs. The bugs ___ fixed.|were|was|are being
Reported speech|Identify who spoke and when. For a past report, adjust pronouns and usually move the tense back if the time perspective has shifted.|Riya said, “I am ready.” Reporting that moment later gives Riya said that she was ready. The pronoun now points to Riya.|Riya said that ___ was ready.|she|they|we
Reading inference|Underline the directly supported claim. Reject answers that add an untested cause or generalize beyond the sample.|A team tested caching on two endpoints. Both became faster. Other endpoints were untested. The evidence supports a limited result.|What does the passage establish?|Both tested endpoints improved|All endpoints improved|Caching always improves speed
Paragraph ordering|Locate the sentence that introduces the subject. Follow references like this issue back to their antecedents. Place the resolution after the cause.|A. This reduced latency. B. We observed slow queries. C. We added an index. The observation motivates the action, which produces the result.|What is the coherent order?|B C A|A B C|C A B
Interview storytelling|Name the situation and your responsibility briefly. Spend most of your answer on your decision and action. End with a measured result and one limitation.|For a slow model, identify the bottleneck, explain the change and compare latency under the same workload. Use figures from your own measurements.|Which detail best supports an improvement claim?|Before and after measurements|Team size alone|A list of adjectives
`
};
export const courses=Object.fromEntries(Object.entries(chapters).map(([subject,source])=>[
  subject,source.trim().split('\n').map((row,i)=>{
    const [title,method,worked,prompt,answer,...others]=row.split('|');
    return {id:subject+'-'+i,subject,title,method,worked,prompt,answer,others};
  })
]));
export const units=Object.values(courses).flat();

const coreSequence=['Python','C','OOPS','Java','DBMS','OS','CN'].flatMap(subject=>courses[subject]);
export function dailyUnits(schedule,index) {
  const dayInfo=schedule[index];
  if(dayInfo.mode==='rest')return [];
  const before=schedule.slice(0,index);
  const coreIndex=before.filter(item=>item.mode==='normal').length;
  const activeIndex=before.filter(item=>item.mode!=='rest').length;
  const practice=[courses.Aptitude[activeIndex%10],courses.Reasoning[activeIndex%10],courses.English[activeIndex%10]];
  return dayInfo.mode==='light' ? [practice[0],practice[2]] : [coreSequence[coreIndex%coreSequence.length],...practice];
}

export function testQuestions(list,seed=0){
  return list.map((unit,index)=>{
    const choices=[unit.answer,...unit.others];
    const offset=(seed+index*2+unit.title.length)%3;
    return {
      question:unit.prompt,
      context:unit.context,
      answer:unit.answer,
      choices:[...choices.slice(offset),...choices.slice(0,offset)],
      explanation:unit.method+' '+unit.worked,
      unitId:unit.id
    };
  });
}

// Supply the problem data without revealing the worked solution during recall.
const cases={
  CN:{3:'',8:'',11:'Match 10.1.2.3 using longest prefix routing.'},
  OS:{3:'A arrives at time 0 for 4 units. B arrives at time 1 for 2. Use FCFS.',4:'A arrives at 0 needing 8 units. B arrives at 2 needing 2.',5:'A needs 5, B needs 3. Both arrive in that order at time 0. Quantum is 2.',6:'Two threads read 4 before either writes. Each increments its local copy once and stores it.',7:'A semaphore starts at 3.',8:'Two units are free. A needs 2 more and holds 1. B needs 3 more.',9:'With 1024-byte pages, translate address 2055 when page 2 maps to frame 5.',11:'Trace A, B, C, A, D using three initially empty frames.'},
  DBMS:{0:'Students attend many events and events have many students. Registration links each student to an event.',8:'Consider WHERE EXISTS (SELECT 1 FROM registration r WHERE r.student_id = s.id).',1:'Roll number and institutional email are both required and independently unique.',2:'A determines B and B determines C.',3:'Registration has composite key (student_id,event_id), with a non-key student_name.',7:'Filter departments by employee count.',9:'Salaries descending are 90, 90, 80.',11:'A composite B-tree index covers (department, salary).'},
  OOPS:{2:'A Wallet must keep its balance non-negative.',3:'A file storage adapter exposes save(file).',4:'Some birds cannot fly.',5:'ReportService holds a Clock supplied through its constructor.',6:'Compare print(int n) and print(String s) in Java.',7:'Animal a = new Dog(). Dog overrides the inherited instance method speak(). Call a.speak().'},
  Java:{3:'int[] a = {2,4,6}.',4:'String s = "go". Call s.toUpperCase() without assignment.',6:'A method sets a[0] = 9, then reassigns a to a new array.'},
  Python:{0:'a = [1], b = a, then b.append(2).',2:'s = "campus".',6:'g = (x*x for x in range(3)). Call next(g) twice.',7:'Convert 10, bad and 30, skipping invalid rows.'},
  C:{3:'int x=4; int *p=&x; *p=7;',4:'int a[]={5,8,9};',5:'char s[]="cat";',7:'A function declares static int count=0 and returns ++count on each call.'},
  Aptitude:['Apply discounts of 20% and then 10% to ₹1,000.','After a 25% increase, the budget is ₹1,500.','Two clubs have a 2:3 membership ratio. Adding six to the smaller makes them equal.','Ten students average 60 and thirty average 80.','Two people take 6 and 9 hours separately. They work together at constant rates.','Two cyclists 15 km apart approach at 12 and 18 km/h.','Mix 10% and 40% solutions to make 20%.','Of 40 applicants, 16 know Java and 10 of those know Python. Pick a Java applicant randomly.','Choose three equal team members from eight people.','Pass rate rises from 40% to 50%.'],
  Reasoning:['2, 20, 4, 17, 6, 14. Continue the alternating arithmetic sequences.','Shift each letter of ZAP forward by two, wrapping after Z.','Walk north 4 m, turn right and walk 3 m, then right again for 4 m.','Asha is Priya’s mother. Dev is Asha’s father.','All interns are students. Some students are athletes.','Five people face north. P is third from left. Q is immediately left of P and R immediately left of Q.','A sits at the top facing the center. Find A’s left.','Is n even? First, n is divisible by 4. Second, n is greater than 10.','Meera is seventh from the front and ninth from the back.','Every accepted entry receives a receipt. Anu received none.'],
  English:{6:'Riya said, “I am ready.”',7:'A team tested caching on two endpoints. Both became faster. Other endpoints were untested.',8:'A. This reduced latency. B. We observed slow queries. C. We added an index.'}
};
for(const [key,group] of Object.entries(courses)){
  group.forEach((unit,i)=>{unit.context=cases[key]?.[i]||'';});
}

// The same method returns on a later study day with fresh numbers or clues.
export function dailyTest(schedule,index,seed=0){
  const list=dailyUnits(schedule,index);
  const questions=testQuestions(list,seed);
  const n=2+index+seed;
  const practice=[
    ['A ₹'+(100*n)+' fest pass is discounted by 10% and then 20%. How many rupees do you pay?',72*n,70*n,80*n,'Pay 90% and then 80% of that. Multiply the marked price by 0.72.'],
    ['After a 25% increase, a club has ₹'+(125*n)+'. What was the original amount in rupees?',100*n,95*n,110*n,'Divide the new amount by 1.25 to find the base.'],
    ['Teams have a 2:3 ratio. Adding '+n+' people to the smaller team equalizes them. How many were in the larger team?',3*n,2*n,5*n,'The one-part difference equals the number added. The larger group has three parts.'],
    ['Ten scores average '+n+' and thirty average '+(n+8)+'. What is the combined average?',n+6,n+4,n+2,'There are 40 scores. Three quarters of them are 8 above the lower mean. Add 6 to the lower mean.'],
    ['A team can finish in '+(2*n)+' hours. A second identical team joins at the start. How many hours together?',n,2*n,4*n,'Two identical teams double the work rate, so halve the time.'],
    ['Cyclists approach at 12 and 18 km/h from '+(30*n)+' km apart. How many hours until they meet?',n,2*n,5*n,'Add their speeds. Divide the starting distance by 30 km/h.'],
    ['A café combines 10% and 40% juice to make '+(3*n)+' litres at 20%. How many litres of the weaker juice?',2*n,n,3*n,'The low-to-high ratio is (40−20):(20−10), or 2:1. Two thirds of the total is the weaker juice.'],
    ['Of '+(5*n)+' applicants, '+(4*n)+' know Java and '+n+' know both Java and Python. Among Java applicants, what percentage know Python?',25,20,80,'Use the Java count as denominator. The fraction is one quarter.'],
    ['Choose two equal team members from '+n+' volunteers. How many unordered pairs?',n*(n-1)/2,n*(n-1),n*(n+1)/2,'Select one person and then another. Divide the product by two because reversed pairs represent the same team.'],
    ['Registration increased from '+(10*n)+' to '+(13*n)+'. What is the percentage increase?',30,23,13,'Divide the increase by the original number, then multiply by 100.']
  ];
  list.forEach((unit,i)=>{
    if(unit.subject!=='Aptitude')return;
    const [question,correct,wrong1,wrong2,method]=practice[courses.Aptitude.indexOf(unit)];
    const answers=[correct,wrong1,wrong2].map(String);
    const cut=(index+seed+1)%3;
    questions[i]={question,answer:String(correct),choices:[...answers.slice(cut),...answers.slice(0,cut)],unitId:unit.id,explanation:method+' Answer: '+correct+'.'};
  });
  return questions;
}

const subjectVideos = {
  "CN-0": [
    "DxVxqVg21Cg",
    "OSI model in Networks in Telugu"
  ],
  "CN-1": [
    "mERUdj0rDU8",
    "Networking Full Course in Telugu with Animations | మన తెలుగు లో"
  ],
  "CN-2": [
    "-lFLee7L7XM",
    "Subnetting in Telugu Day 4"
  ],
  "CN-3": [
    "irhS0ASkvy8",
    "IPv6 Addresses Explained | Cisco CCNA"
  ],
  "CN-4": [
    "mERUdj0rDU8",
    "Networking Full Course in Telugu with Animations | మన తెలుగు లో"
  ],
  "CN-5": [
    "mxfksbjHKYM",
    "What is DHCP in Telugu | Advantages of DHCP Server | Networking Tutorial in Telugu Part 8"
  ],
  "CN-6": [
    "BYZeUyPsAL0",
    "DNS in Computer Networks || Computer Networks Classes in Telugu"
  ],
  "CN-7": [
    "_VpFzvhLGXk",
    "TCP Connection in Computer Networks|| CN classes in Telugu"
  ],
  "CN-8": [
    "dw8tvxQxP9c",
    "Congestion Control in networking || Computer Networks in Telugu"
  ],
  "CN-9": [
    "mERUdj0rDU8",
    "Networking Full Course in Telugu with Animations | మన తెలుగు లో"
  ],
  "CN-10": [
    "K5cm374iDAE",
    "Hyper text transfer protocol (HTTP) in telugu || computer networks"
  ],
  "CN-11": [
    "Q4P7x3R01Gc",
    "Forwarding in Datagram Networks - Longest Prefix Matching"
  ],
  "OS-0": [
    "eZtUn8oomlo",
    "System Call in Os | Operating System in Telugu | Operating System tutorials in Telugu"
  ],
  "OS-1": [
    "lKAn9JIOns4",
    "OS in Telugu || Process States || Process State Transition Diagram || Process Life Cycle States"
  ],
  "OS-2": [
    "mdPf5iJWyVk",
    "OS in Telugu || Context Switching In Operating System || Process Management In Operating Systems"
  ],
  "OS-3": [
    "Xt-nbcIL8WU",
    "FCFS Scheduling Algorithm || Gantt Chart || Operating Systems || Telugu #os #cse #btech"
  ],
  "OS-4": [
    "0w5B7CEL9lk",
    "OS in Telugu || SJF in Telugu || Shortest Job First Scheduling Algorithm || Shortest Process Next"
  ],
  "OS-5": [
    "qxfUmlQEXeo",
    "RR Algorithm || Round Robin Scheduling Algorithm || Gantt Chart || Telugu #os #cse #btech"
  ],
  "OS-6": [
    "1Qx6OoVaPA8",
    "OS in Telugu || Producer Consumer Problem || Process Synchronization Background || Race Condition"
  ],
  "OS-7": [
    "YFkbzIcou-o",
    "Semaphores in os in Depth in Telugu #semaphores"
  ],
  "OS-8": [
    "j-itUVMvwgI",
    "OS in Telugu || Deadlock Avoidance: Banker's Algorithm with example || Safety Algorithm || in Telugu"
  ],
  "OS-9": [
    "Sp7YIvZ9dKg",
    "Paging | COMPUTER BASICS | TELUGU"
  ],
  "OS-10": [
    "3CC7WOwDjac",
    "Virtual Memory or Demand Paging or Page Faults in operating systems"
  ],
  "OS-11": [
    "EU0JiLl4_N0",
    "OS in Telugu || FIFO Page Replacement Algorithm in Telugu || Operating Systems in Telugu"
  ],
  "DBMS-0": [
    "xP0bE47l0_I",
    "DBMS||Cardinality Of a Relationship &ItsTypes||DBMS Both in Telugu And English||Telugu Scit Tutorial"
  ],
  "DBMS-1": [
    "dsdQ6FJ-siY",
    "Keys in SQL | Telugu | Primary Key, Foreign Key"
  ],
  "DBMS-2": [
    "ZMOV-vFSJXU",
    "DBMS||Functional Dependency in DataBase||DBMS Both in Telugu And English||Telugu Scit Tutorial"
  ],
  "DBMS-3": [
    "kJ_lLSLNZsA",
    "1nf | 2nf | 3nf |  bcnf  | DBMS in Telugu | DBMS Tutorials in Telugu"
  ],
  "DBMS-4": [
    "kJ_lLSLNZsA",
    "1nf | 2nf | 3nf |  bcnf  | DBMS in Telugu | DBMS Tutorials in Telugu"
  ],
  "DBMS-5": [
    "u2Kdw1raQJ4",
    "Nulls and Three Valued Logic in SQL Programming"
  ],
  "DBMS-6": [
    "0kM2GjPAsKQ",
    "Joins in SQL | Telugu | Inner Join, Left Join, Right Join, Full Join in Telugu"
  ],
  "DBMS-7": [
    "EJmBVnJHIeA",
    "#13 SQL GROUP BY & Having Clause in Telugu | SQL Full Course in Telugu| Group BY & Having Clause SQL"
  ],
  "DBMS-8": [
    "JmJIOLvhbQ8",
    "Sub Query in SQL Telugu | Nested Query Explained | MYSQL Full Course in Telugu "
  ],
  "DBMS-9": [
    "6sHyer2Ye-U",
    "SQL Window Functions Tutorial in Telugu | ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD"
  ],
  "DBMS-10": [
    "HATjOlvj2lk",
    "Day 8 Transactions in Telugu | ACID Properties in Telugu | DBMS in Telugu | Vamsi Bhavani"
  ],
  "DBMS-11": [
    "A9FfFREor9g",
    "Indexes In Sql in Telugu | DBMS Tutorial | MySQL"
  ],
  "OOPS-0": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "OOPS-1": [
    "Y_wq2Rwc_kw",
    "Java Constructor | Telugu"
  ],
  "OOPS-2": [
    "XbSWhilnFwk",
    "OOPS Explained in 4 minutes 🔥 [Telugu] | Vamsi Bhavani"
  ],
  "OOPS-3": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "OOPS-4": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "OOPS-5": [
    "XbSWhilnFwk",
    "OOPS Explained in 4 minutes 🔥 [Telugu] | Vamsi Bhavani"
  ],
  "OOPS-6": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "OOPS-7": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "OOPS-8": [
    "q3r3U2BUFTY",
    "Abstract Class and Abstract Method in Java"
  ],
  "OOPS-9": [
    "K1He4MC0nxs",
    "OOPs concept in Telugu | Object Oriented Programming in Telugu | Inheritance, Classes and Objects |"
  ],
  "Java-0": [
    "CgRnQQXlKvY",
    "JDK, JRE and JVM in JAVA | Difference Between JDK,JRE and JVM | Java Programming | Telugu"
  ],
  "Java-1": [
    "CPk8pffKV64",
    "#8 Type Conversion in Java"
  ],
  "Java-2": [
    "GEmkzPZ9hx8",
    "#17 Operators in Java in Telugu | Types of Operators Explained | Core Java"
  ],
  "Java-3": [
    "IaNIEwOyYmU",
    "Loops Explained in Telugu | For, While, Do-While with Real-Life Examples"
  ],
  "Java-4": [
    "WQ4aA4-MESE",
    "StringBuffer and StringBuilder in Java"
  ],
  "Java-5": [
    "-sJ-z9SBdgs",
    "#30 Static and Non Static in Java in Telugu | Memory Concept Explained | Core Java"
  ],
  "Java-6": [
    "-5NC5_sI-vQ",
    "Java is always pass by value"
  ],
  "Java-7": [
    "JO3wG50A_1o",
    "Collections Framework in Java in Telugu | Complete Tutorial - ArrayList to Iterator | Core Java"
  ],
  "Java-8": [
    "yFtK0KA1NcE",
    "Exception Handling FULL Tutorial in Telugu from Scratch || Real-Time Examples"
  ],
  "Java-9": [
    "KuvkahVyY9E",
    "#85 Threads in Java"
  ],
  "Python-0": [
    "-R6kL7PsrQI",
    "Introduction to Lists in Python: Ordered, Mutable, Duplicate values in Lists in Telugu 2025"
  ],
  "Python-1": [
    "rCrEpy_x-fc",
    "Day 4 : Input Output | Python Course in Telugu | Vamsi Bhavani"
  ],
  "Python-2": [
    "i-f4gaf98Yk",
    "#14 String Indexing & Slicing In Python In Telugu | String Negative Indexing | Python In Telugu"
  ],
  "Python-3": [
    "5i04diK2jbo",
    "Python Full Course in Telugu | List Comprehension in Python | Video 15"
  ],
  "Python-4": [
    "gS05stoDtvM",
    "Dictionary in Python | Python Dictionary | Dictionary Methods | Python in Telugu"
  ],
  "Python-5": [
    "SLU10rsEE6s",
    "#80 Types of Arguments in Python | Function Arguments in Python | Python Tutorial in Telugu"
  ],
  "Python-6": [
    "EDc7w27BX7M",
    "Python Iterators & Generators Explained in Telugu | iter() & next() | Python Tutorial"
  ],
  "Python-7": [
    "CCLq1mE0-08",
    "File Handling in Python | Python Tutorials in Telugu | Python in Telugu"
  ],
  "Python-8": [
    "uA-emIlaj6I",
    "Python Decorators in Telugu | Srk Codes!"
  ],
  "Python-9": [
    "wNqFD669JuA",
    "How to Create Virtual Environment in Python  | Explained in Telugu"
  ],
  "C-0": [
    "_FOkG5D4NBo",
    "Execution Process of a C Program"
  ],
  "C-1": [
    "2AzgYOC8qCk",
    "Operators in telugu | C language in telugu GATE CS | Types of operators in telugu | Vamsi Bhavani"
  ],
  "C-2": [
    "t2hXlhjEW-c",
    "loops in c Language Telugu"
  ],
  "C-3": [
    "aAuREmtyraM",
    "The ULTIMATE Pointers Guide 💻 | C Language for Beginners (Telugu)"
  ],
  "C-4": [
    "edQAXriX2Gc",
    "Pointers Arithmetic Operations in C | Telugu | Increment | Decrement | Addition | Subtraction"
  ],
  "C-5": [
    "F2PxGkiMLP8",
    "Strings Functions in C Language Explained in Telugu by telugutechcave"
  ],
  "C-6": [
    "0qeddd52DCE",
    "Functions in C Programming Language explained in telugu by telugutechcave"
  ],
  "C-7": [
    "CR8JxQZl0-U",
    "Memory Layout of C Program Explained | Telugu | Memory Segments of C Program"
  ],
  "C-8": [
    "3YSTjYRncB8",
    "Dynamic Memory Allocation in C in Telugu | Vamsi Bhavani"
  ],
  "C-9": [
    "e4jFDmhhrrg",
    "C LANGUAGE IN TELUGU PART 13 - STRUCTURE AND UNION"
  ],
  "Aptitude-0": [
    "1G1-1_QlxSE",
    "RRB NTPC 2026 Maths Telugu | Discount Best Tricks 🔥 Short Tricks | Day 9 LIVE | 40 Days Marathon"
  ],
  "Aptitude-1": [
    "IB9x00456NI",
    "Class 26 // Percentage // Aptitude Classes #malleswari_reasoning_classes_telugu"
  ],
  "Aptitude-2": [
    "X3sk21rM6rg",
    "Ratio and Proportion Part 1 | Ratio Basics, Parts Method & A:B:C Shortcut | Aptitude in Telugu"
  ],
  "Aptitude-3": [
    "JcxCzbDujRE",
    "Average Short Tricks in Telugu I 1 Trick for All type of Questions I Aptitude Made Easy I Ramesh Sir"
  ],
  "Aptitude-4": [
    "UbJRSEnGEOg",
    "Top 10 Models in Time and Work Questions | Aptitude Classes in Telugu | Shortcuts, Tricks"
  ],
  "Aptitude-5": [
    "ucd_RJR9fhs",
    "TRAINS Problems with tricks and shortcuts | Math by Sudheer Sir | Quantitative Aptitude in Telugu"
  ],
  "Aptitude-6": [
    "jQbk0GSV0BM",
    "Alligation and Mixtures · Aptitude in Telugu"
  ],
  "Aptitude-7": [
    "5jQPPjfJlhk",
    "Conditional Probability | Probability | Statistics | Machine learning in Telugu "
  ],
  "Aptitude-8": [
    "ETiRE7N7pEI",
    "Permutation and Combination · Placement tests"
  ],
  "Aptitude-9": [
    "FvxeosJmCXo",
    "Data Interpretation shortcut techniques in telugu || aptitude data interpretation basics in telugu"
  ],
  "Reasoning-0": [
    "EdMc6uzdkdc",
    "Reasoning Alphanumeric Symbol Sequence Class In Telugu - Easy And Simple Reasoning Tips"
  ],
  "Reasoning-1": [
    "Odu0GnBgavg",
    "Problems on Alphabets in Telugu | Reasoning Classes | Simple & Easy Tips"
  ],
  "Reasoning-2": [
    "PA9X0bnOyfs",
    "Directions & Distances I Reasoning Tricks in Telugu I Useful to NMMS, NTSE & All Exams I Ramesh Sir"
  ],
  "Reasoning-3": [
    "YwqGav3cwVI",
    "Best Reasoning Tricks in Telugu I Blood Relation |రక్త సంబంధాలు| Part -1 I For All Competitive Exams"
  ],
  "Reasoning-4": [
    "RBUE5ys-764",
    "Statement and Conclusions I Best Reasoning Tricks in Telugu I For all Competitive Exams I Ramesh Sir"
  ],
  "Reasoning-5": [
    "dcTDEQD1PGE",
    "Liner Seating Arrangement Reasoning Tricks in Telugu for IBPS RRB PO 2023 Bank Exam"
  ],
  "Reasoning-6": [
    "gNVdLKBDw50",
    "Fastest Method to Solve Circular Seating Arrangement | Exam Shortcut | In Telugu "
  ],
  "Reasoning-7": [
    "oNt2MlIIYVY",
    "Data Sufficiency in Telugu || Reasoning Ability || Reasoning Tricks || Reasoning Classes  in Telugu"
  ],
  "Reasoning-8": [
    "e6p3zufXFVI",
    "ర్యాంకింగ్ టెస్ట్ | Ranking Test | Reasoning Tricks | SIDDU SIR | Ranking Concepts in Telugu"
  ],
  "Reasoning-9": [
    "8r3DCPAuZ74",
    "🔥 UGC NET Paper 1: Logical Reasoning One Shot Marathon | Concepts + MCQs | Telugu Explanation 🎯"
  ],
  "English-0": [
    "YdsHwRTkGSg",
    "TS TET ENGLISH GRAMMAR CLASSES IN TELUGU | PHRASES , CLAUSES AND SENTENCES AND QUESTIONSEXPLANATION"
  ],
  "English-1": [
    "EF0bUfP0Hb8",
    "Difference Between Present perfect tense and Simple past tense in Telugu | Madhavi Vemuri #tenses"
  ],
  "English-2": [
    "6Mwv4c0KZFU",
    "Articles in English | English Grammar in Telugu #jansenglishacademy"
  ],
  "English-3": [
    "fVmGhPZmy9U",
    "తెలుగులో prepositions of time || usage of At On and In in telugu || spoken english in telugu"
  ],
  "English-4": [
    "fojkyh3qfHI",
    "PARALLEL STRUCTURE | English Lesson"
  ],
  "English-5": [
    "L8O64FlZzk8",
    "Active voice and passive voice in telugu || Active and passive voice in telugu || vashista 360"
  ],
  "English-6": [
    "Uf2R4GMvbtU",
    "Direct and Indirect speech in Telugu| English grammar| Madhavi Vemuri #reportedspeech #spokenenglish"
  ],
  "English-7": [
    "m_duQRmq674",
    "Inference, Assumption and Central Idea in CSAT Reading Comprehension |by Suresh Sir in Telugu | CSAT"
  ],
  "English-8": [
    "ns4i8inpdV4",
    "Banking English Classes in Telugu | Paragraph Arrangement | Bank Exam 2026 English | By Sampath Sir"
  ],
  "English-9": [
    "QkgW5TWmOBM",
    "Storytelling Techniques For Presentation: Nikhil Podcast In Telugu For Business Project Presentation"
  ]
};
for(const unit of units)unit.video=subjectVideos[unit.id];
