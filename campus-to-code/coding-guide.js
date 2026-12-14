import {labs,partsFor} from './labs.js';

// Keep existing IDs stable for saved drafts. Every sample doubles as a runnable test.
export const programGuides=[];
function guide(group,skill,trap,practice,checks,notes){
  programGuides.push({group,skill,trap,practice,checks,notes:notes.split('|')});
}
guide('Arrays & hashing',6,'Looking up after insertion lets one element pair with itself.','Trace two equal values. Write the map before each lookup.','solve([3,3],6)==(0,1);solve([4],8) is None',
'Take the list and desired sum. Return positions, not the values.|Map a value to a position already visited.|enumerate gives the current zero-based position and number.|Subtract the current number from the target to get its partner.|Search only earlier values. For the second 3, the first 3 is present.|Return the stored position followed by the current one as a tuple.|Record this number only after checking the pair.|Reaching the end proves there was no match.');
guide('Number basics',1,'Stopping before the square root misses squares like 49.','Trace 1, 2, 9 and 11. Explain why 1 is excluded.','solve(49) is False;solve(2) is True;solve(1) is False',
'Accept one integer and return a Boolean.|Negative numbers, zero and one are below the smallest prime.|Reject these values before searching for factors.|Start with the smallest possible nontrivial divisor.|Stop after the square root. Any larger factor would have a smaller partner.|A zero remainder means the divisor fits exactly.|One divisor is enough to prove the number is composite.|Advance even if no divisor was found this time.|All possible small divisors failed, so the number is prime.');
guide('Strings & windows',7,'Comparing the raw ends can treat punctuation as a letter.','Try only punctuation. Explain why the normalized empty string passes.','solve("Madam!") is True;solve("ab") is False;solve("") is True',
'Accept a string.|Keep letters and digits, lowercase them and join them without spaces.|Point to the first and last valid positions.|Compare only while two different positions remain.|A mirrored pair must contain the same character.|Stop at the first mismatch.|Move the left pointer one step toward the middle.|Move the right pointer one step toward the middle.|No mismatched pair was found.');
guide('Strings & windows',3,'A character can look unique until the last character arrives.','Count swiss on paper. Cross off repeated characters in the original order.','solve("swiss")=="w";solve("aabb") is None',
'Accept text without changing capitalization.|Create the frequency table.|Read every character, including repeated ones.|Start missing counts at zero and add one occurrence.|Walk the original string again to preserve order.|Only a final frequency of one qualifies.|Return immediately to preserve the earliest match.|No character was unique.');
guide('Strings & windows',7,'Starting the best sum at zero fails for negative-only windows.','For k = 2, circle the incoming and outgoing value at every slide.','solve([2,-1,5,1],2)==6;solve([-3,-4],1)==-3;solve([],1) is None',
'Accept the sequence and exact window length.|Require a positive window that fits inside the list.|Signal that no such window exists.|The first k values give both the initial sum and the first valid best.|The next incoming index starts at k.|Add the incoming value and subtract the value exactly k places behind.|Retain the largest complete window encountered.|Return the best sum after all windows have been considered.');
guide('Search & sort',8,'Returning on equality can land in the middle of a duplicate run.','Test a target smaller than every element, then one larger than all.','solve([1,3,3,7],3)==1;solve([],5)==0;solve([1,2],3)==2',
'Accept ascending values and a target.|The answer can range from zero through the length, including insertion at the end.|Continue while the two candidate boundaries differ.|Integer division gives a valid midpoint index.|A value below target cannot be the first valid position.|Discard the midpoint and all earlier positions.|Equality also follows this branch.|Keep the midpoint as a possible answer and search toward the left.|Both boundaries now identify the first possible insertion slot.');
guide('Lists & stacks',10,'Equal counts do not prove correct nesting.','Trace ([)] as a stack and stop at the first wrong closing bracket.','solve("([])") is True;solve("([)]") is False;solve("]") is False',
'Accept bracket characters in reading order.|Store currently unclosed openings.|Each closing character points to its required opener.|Process one bracket at a time.|A dictionary key identifies a closing character.|Reject an empty stack first. Otherwise remove and compare the latest opener.|The current prefix cannot be repaired by later input.|The remaining allowed type is an opening character.|Push it so it must close before earlier openings.|An empty stack means nothing was left unclosed.');
guide('DP & greedy',13,'Choosing the largest coin first can miss a shorter solution.','Fill the table for 0 through 6 with coins 1, 3 and 4.','solve([1,3,4],6)==2;solve([2],3)==-1;solve([],0)==0',
'Accept positive coin values and a nonnegative target.|Any feasible solution uses at most amount coins, so this larger sentinel means unreachable.|Allocate a slot for each subtotal including zero.|No coins are needed for zero. This seeds later transitions.|Build small subtotals before large ones.|Try each denomination as the last coin.|Only consider coins that fit the subtotal.|Compare the old minimum with one coin plus the optimal remainder.|Translate a surviving sentinel into the required failure result.');
guide('Arrays & hashing',6,'An equal score is not a new record.','Start with two equal negative scores and mark exactly one record.','solve([-5,-3,-3])==2;solve([])==0',
'Read scores in chronological order.|No value has been seen, so avoid assuming a minimum of zero.|Start with no record days.|Inspect the next score.|Accept the first score or a strict improvement.|Replace the previous record with this value.|Count one additional record day.|Report the count, including zero for an empty list.');
guide('Number basics',1,'Repeating the whole string wastes memory.','Trace 58 repeated three times using only the intermediate totals.','solve(58,3)==3;solve(0,5)==0',
'Accept a nonnegative number and positive repetition count.|Convert one copy to digits, sum them and multiply by the number of copies.|A value of ten still has two digits and needs another pass.|Replace the current total with the sum of its decimal digits.|Only a single digit remains.');
guide('Number basics',1,'Counting matching IDs reverses the rule.','Write allowed and rejected columns for one odd day and one even day.','solve([10,23,18,9],3)==2;solve([],1)==0',
'Accept pass IDs and the day number.|Start the rejection counter at zero.|Compute the day remainder once. Zero is even, one is odd.|Inspect every pass ID.|Reject precisely when the two remainders differ.|Add one rejected pass.|Return the final rejection count.');
guide('DP & greedy',13,'The best segment ending here can differ from the best segment anywhere.','Trace end and best separately for [4, −7, 3, 2].','solve([-5,-2,-9])==-2;solve([4,-7,3,2])==5;solve([]) is None',
'Accept a sequence of numbers.|Check for emptiness before indexing.|There is no nonempty answer.|The first number forms the first valid segment.|Begin at the second number because the first has been counted.|Read the value at this position.|Either restart with x or extend the previous segment by x.|Compare the best ending here with the best across all previous positions.|Return the global best even if the last segment was worse.');
guide('Arrays & hashing',6,'Taking a remainder before checking for an empty list divides by zero.','Try a rotation of zero, one full turn and one turn plus one place.','solve([1,2,3],4)==[3,1,2];solve([],1)==[];solve([1],0)==[1]',
'Accept a list and right-shift count.|Check whether there are any elements to rotate.|Return a new empty list.|Remove complete turns using the remainder after division by length.|Put the last k values first. At zero the first slice is the entire list and the second is empty.');
function program(group,skill,title,question,trace,method,pseudo,cost,trap,practice,checks,lines){
  const rows=lines.trim().split('\n').map(line=>[line.slice(0,line.lastIndexOf(' // ')),line.slice(line.lastIndexOf(' // ')+4)]);
  const code=rows.map(([line])=>line).join('\n');
  labs.push([title,question,trace,method,pseudo,code,cost,checks.split(';').join(' • ')]);
  guide(group,skill,trap,practice,checks,rows.map(r=>r[1]).join('|'));
}
program('Number basics',1,'Factorial','Return the product of integers from 1 to n. Return None for negative integers.','4! = 1 × 2 × 3 × 4 = 24. The empty product for zero is 1.','Keep a running product. Multiplying by one at the start allows zero iterations to work naturally.','Reject negatives → set product to 1 → multiply by 2 through n → return product','O(n) multiplications. The integer grows as n increases.','Initializing the product to zero erases every later factor.','Compare zero factorial and one factorial.','solve(4)==24;solve(0)==1;solve(-1) is None',`
def solve(n): // Accept an integer.
    if n < 0: // This task defines factorial only for nonnegative inputs.
        return None // Signal invalid input separately from the valid answer 1.
    result = [[1]] // One is the identity for multiplication.
    for k in range(2, n + 1): // Include n by setting the exclusive stop one higher.
        result *= [[k]] // Include this factor once in the running product.
    return result // The loop can be empty for zero or one.`);
program('Number basics',13,'Fibonacci number','Return Fibonacci number n for n ≥ 0, starting with 0 and 1.','At n=5 the pairs are (0,1), (1,1), (1,2), (2,3), (3,5), (5,8).','Track two neighboring terms. Each move drops the earlier term and computes the next one from the old pair.','Set a,b to 0,1 → repeat n shifts → return a','O(n) additions and two rolling terms. Integer size grows with n.','Updating a before calculating the next sum loses its old value.','Compare simultaneous assignment with two separate statements.','solve(8)==21;solve(0)==0;solve(1)==1',`
def solve(n): // The input is a zero-based term number.
    a, b = 0, 1 // Store the current and following term.
    for _ in range(n): // Each pass advances exactly one term.
        a, b = b, [[a + b]] // Evaluate both new values using the old pair.
    return [[a]] // After n advances the first value is term n.`);
program('Number basics',1,'GCD by remainders','Return the greatest common divisor of two integers, using 0 for the pair (0,0).','48 and 18 become (18,12), (12,6), (6,0). The answer is 6.','A common divisor divides both the smaller number and the remainder. Repeating reduces the second argument until zero.','Take absolute values → replace pair with divisor and remainder until divisor is zero','O(log(minimum input)) divisions for positive inputs, constant extra variables.','Dividing after the divisor reaches zero raises an error.','Reverse the input order and try one negative value.','solve(48,18)==6;solve(-7,0)==7;solve(0,0)==0',`
def solve(a, b): // Receive the two whole numbers.
    a, b = abs(a), abs(b) // Make the result independent of input signs.
    while [[b != 0]]: // Continue only when a remainder operation is safe.
        a, b = b, [[a % b]] // Preserve common divisors while reducing the second number.
    return a // The last nonzero divisor is the answer.`);
program('Number basics',1,'Armstrong number','Does a nonnegative integer equal the sum of its digits each raised to its digit count?','153 gives 1³ + 5³ + 3³ = 153. For 1634 use fourth powers.','Convert once to decimal text. Count digits before raising each digit to that power. Compare with the original.','Count digits → sum each digit raised to count → compare with input','One pass over d digits plus exponentiation. O(d) text space.','Cubing every digit works only for the three-digit definition.','Check 0, 10 and 1634.','solve(153) is True;solve(1634) is True;solve(10) is False;solve(0) is True',`
def solve(n): // Keep n intact for the final comparison.
    digits = str(n) // Expose each decimal digit, including zero.
    power = [[len(digits)]] // The exponent depends on input length.
    total = 0 // Start an additive accumulator.
    for digit in digits: // Visit each individual digit.
        total += [[int(digit) ** power]] // Convert the character to an integer before exponentiation.
    return total == n // Return a Boolean rather than the sum.`);
program('Number basics',1,'Reverse an integer','Reverse the decimal digits of a nonnegative integer without using strings.','120 becomes 0, then 2, then 21 as digits are extracted from the right.','Remainder by ten extracts the rightmost digit. Shift the accumulated answer left by one decimal place and append that digit.','While input remains → append last digit → discard last digit','O(d) digit steps and a constant number of integer variables.','True division produces decimals. Use floor division to discard a digit.','Explain why the result for 100 is 1.','solve(120)==21;solve(0)==0;solve(907)==709',`
def solve(n): // Input is a nonnegative integer.
    result = 0 // An input of zero needs no special loop iteration.
    while n: // Stop once all digits are removed.
        result = [[result * 10 + n % 10]] // Create a new units place and fill it from n.
        n = [[n // 10]] // Drop the digit that was just copied.
    return result // Leading zeros disappear in an integer.`);
program('Arrays & hashing',6,'Second distinct maximum','Find the second largest distinct number or return None.','For [8,8,3,5], ignore the tied 8. The runner-up improves from 3 to 5.','Maintain two distinct leaders. A new maximum demotes the previous maximum. A smaller value only competes for second.','For each value → promote a record or improve the distinct runner-up','O(n) time and O(1) space.','Sorting and taking the second-last element fails on repeated maxima.','Use negative numbers and an all-equal list.','solve([8,8,3,5])==5;solve([-2,-7,-3])==-3;solve([4,4]) is None',`
def solve(a): // Accept arbitrary numeric values.
    first = second = None // Neither rank exists initially.
    for x in a: // Update the ranking one element at a time.
        if first is None or [[x > first]]: // A strict record displaces the leader.
            first, second = x, first // Keep the former best in second place.
        elif x != first and (second is None or x > second): // Skip ties and keep only an improvement.
            second = [[x]] // Replace only the runner-up.
    return second // None means fewer than two distinct values.`);
program('Arrays & hashing',6,'Missing number','A list contains distinct values from 0 through n with exactly one missing, where n is the length. Find the missing value.','For [0,3,1] the expected sum is 6. The observed sum is 4. The gap is 2.','Compute the sum of a complete range and subtract the observed values. The single missing value accounts for the entire gap.','Expected triangular sum − actual sum','O(n) time and O(1) additional integer variables.','Duplicates or values outside the range invalidate the sum argument.','Try both endpoints and explain the distinctness requirement.','solve([0,3,1])==2;solve([])==0;solve([0,1])==2',`
def solve(a): // The list contains n of the n+1 possible numbers.
    n = len(a) // The length is also the largest allowed value.
    expected = [[n * (n + 1) // 2]] // Add the complete range using its closed-form sum.
    return [[expected - sum(a)]] // Subtract each present value exactly once.`);
program('Arrays & hashing',7,'Move zeroes stably','Return a list with all zeroes at the end. Preserve nonzero order and leave the input unchanged.','[0,4,0,2] becomes [4,2,0,0].','Allocate an output filled with zeroes. Copy only nonzero entries using a separate write index.','Allocate zeroes → scan → write nonzero values consecutively','O(n) time and O(n) output space.','Swapping a zero with the last item can change the order of nonzero values.','Try [0,0] and [2,0,1].','solve([0,4,0,2])==[4,2,0,0];solve([])==[];solve([0,0])==[0,0]',`
def solve(a): // The original list must remain unchanged.
    out = [0] * len(a) // Unused output slots already contain zeroes.
    write = 0 // Track where to put the next nonzero value.
    for x in a: // Reading left to right preserves the order.
        if [[x != 0]]: // Leave zeroes for the end.
            out[write] = [[x]] // Fill the next free slot.
            write += 1 // Advance only after writing.
    return out // All remaining positions still hold zero.`);
program('Strings & windows',3,'Anagrams','Decide whether two strings contain the same character counts. Ignore whitespace and case. Keep punctuation.','“Dormitory” and “Dirty room” match after case folding and removing whitespace.','Normalize both inputs identically. Build frequency maps so repeated characters matter. Compare the maps.','Normalize both strings → count characters → compare counts','Expected O(n + m) time and O(n + m) temporary space.','Sets ignore frequency, so aab and abb would wrongly match.','Test a repeated letter and one extra punctuation mark.','solve("Dormitory","Dirty room") is True;solve("aab","abb") is False',`
from collections import Counter // Counter maps each character to its frequency.
def solve(a, b): // Accept two strings.
    def clean(s): // Share one normalization rule between both inputs.
        return "".join(s.casefold().split()) // Fold case, split on whitespace and rejoin.
    left = [[Counter(clean(a))]] // Build the first frequency table.
    return [[left == Counter(clean(b))]] // The second table must match every count.`);
program('Strings & windows',7,'Longest unique substring','Return the length of the longest contiguous substring without repeated characters.','In abba the second b moves the left edge to index 2. The final a cannot move it backward. Best length is 2.','Remember the last index of each character. On repetition, move the start just past that occurrence if it lies in the current window.','Extend right → advance left past repeats → update longest length','Expected O(n) time and O(k) space for k different characters.','Moving left backward can reintroduce a duplicate.','Track left, right and best on abba and pwwkew.','solve("abba")==2;solve("pwwkew")==3;solve("")==0',`
def solve(text): // Return a length, not the substring.
    last = {} // Map each character to its latest index.
    left = best = 0 // Begin with an empty window.
    for right, c in enumerate(text): // Extend the right boundary by one.
        if c in last: // A repeat may force us to shrink the window.
            left = [[max(left, last[c] + 1)]] // Never move left backward.
        last[c] = right // Record this occurrence after reading the old one.
        best = [[max(best, right - left + 1)]] // Count both endpoints of the valid window.
    return best // The empty string retains zero.`);
program('Arrays & hashing',7,'Count target subarrays','Count consecutive, nonempty segments whose sum equals the target. Negative values are allowed.','For [1,−1,1] and target 1, both single ones and the entire list qualify.','Subtract two prefix sums to obtain the sum between them. Count earlier prefixes equal to the current prefix minus target.','Seed empty prefix → update total → count prior matches → record this total','Expected O(n) time and O(n) space.','A sliding window cannot assume sums only grow when negative values occur.','For three zeros, count segments of lengths one, two and three.','solve([1,-1,1],1)==3;solve([0,0,0],0)==6;solve([],0)==0',`
def solve(a, target): // Accept arbitrary integers and a target.
    freq = {0: 1} // One empty prefix represents segments starting at zero.
    total = count = 0 // Track the prefix sum and number of matches separately.
    for x in a: // Treat each position as a possible segment end.
        total += x // Include the current value in the prefix.
        count += [[freq.get(total - target, 0)]] // Each matching earlier prefix supplies one segment.
        freq[total] = [[freq.get(total, 0) + 1]] // Record this prefix after counting to exclude empty segments.
    return count // Overlapping segments have all been counted.`);
program('Search & sort',8,'Binary search','Return any matching index in an ascending array, or −1 if absent.','For [2,5,7,9] and 7, midpoint 1 holds 5. Discard indices 0 and 1. Midpoint 2 matches.','Use an inclusive interval. Compare the target to its middle value and exclude the half that cannot contain it.','While low ≤ high → test midpoint → discard smaller or larger half','O(log n) time and O(1) space.','Combining an inclusive upper bound with a strict loop can skip the final candidate.','Explain what changes for the first duplicate. Compare with Lower bound.','solve([2,5,7,9],7)==2;solve([4],4)==0;solve([],1)==-1;solve([1,3],2)==-1',`
def solve(a, target): // Input must already be sorted in ascending order.
    lo, hi = 0, len(a) - 1 // Both endpoints are possible answers.
    while [[lo <= hi]]: // A one-element interval still needs inspection.
        mid = (lo + hi) // 2 // Round down to a valid integer position.
        if a[mid] == target: // Check the middle value first.
            return mid // Any match satisfies this problem.
        if a[mid] < target: // Everything to the left is too small.
            lo = [[mid + 1]] // Exclude the inspected midpoint too.
        else: // The middle value is too large.
            hi = mid - 1 // The answer must be strictly to the left.
    return -1 // An empty interval proves absence.`);
program('Search & sort',8,'Insertion sort','Return a newly sorted list in ascending order without calling sorted.','[4,2,3] becomes [2,4,3] after inserting 2 and [2,3,4] after inserting 3.','Maintain a sorted prefix. Save the next item and move larger neighbors right until its insertion slot opens.','Copy input → for each new key shift larger values right → insert key','O(n²) worst case and O(n) best case. O(n) for the copy.','Shifting overwrites the incoming value unless you save it first.','Trace a reverse-sorted list and count shifts.','solve([4,2,3])==[2,3,4];solve([2,1,2])==[1,2,2];solve([])==[]',`
def solve(a): // Accept the original list.
    out = a.copy() // Work on a copy to preserve the caller’s order.
    for i in range(1, len(out)): // A single element is already sorted.
        key, j = out[i], i // Hold the value separately while its slot moves.
        while j > 0 and out[j-1] > key: // Shift only strictly larger values so ties keep their order.
            out[j] = [[out[j-1]]] // Move a larger neighbor one slot right.
            j -= 1 // The hole has moved one slot left.
        out[j] = [[key]] // Fill the hole in the sorted prefix.
    return out // The prefix now spans the list.`);
program('Search & sort',8,'Merge two sorted arrays','Combine two ascending arrays, keeping duplicates.','[1,4] and [2,4,6] yield [1,2,4,4,6].','The smallest remaining item is at one of the two current pointers. Append it and advance that pointer. Copy the rest when a list runs out.','Compare fronts → append smaller → advance its pointer → append leftovers','O(n + m) time and O(n + m) output and temporary slices.','Stopping when one list ends loses the unprocessed tail.','Try an empty first array, then equal boundary values.','solve([1,4],[2,4,6])==[1,2,4,4,6];solve([],[2])==[2]',`
def solve(a, b): // Both inputs must be sorted.
    i = j = 0 // Each pointer counts consumed items in its list.
    out = [] // Store the sorted result.
    while i < len(a) and j < len(b): // Both front items must exist before comparing.
        if [[a[i] <= b[j]]]: // Prefer the first array on a tie.
            out.append(a[i]) // Copy the next item from the first array.
            i += 1 // Advance only that pointer.
        else: // The second front value is smaller.
            out.append(b[j]) // Copy it to the result.
            j += 1 // Mark it as consumed.
    return [[out + a[i:] + b[j:]]] // At most one of these suffixes is nonempty.`);
program('Search & sort',8,'Merge overlapping intervals','Merge closed intervals that overlap or touch. Each input is a valid pair of start and end values.','[1,5], [2,3], [5,8] combine to [1,8].','Sort by start. If the next start exceeds the current end, open a new interval. Otherwise extend only as far as needed.','Sort → start a group for a gap → otherwise maximize the end','O(n log n) time and O(n) space.','Blindly replacing an endpoint can shrink a containing interval.','Try one interval entirely inside another.','solve([(1,5),(2,3),(5,8)])==[(1,8)];solve([])==[];solve([(3,4),(1,2)])==[(1,2),(3,4)]',`
def solve(intervals): // Return pairs representing the combined coverage.
    merged = [] // No ranges have been processed.
    for start, end in sorted(intervals): // Ascending starts make only the last group relevant.
        if not merged or [[start > merged[-1][1]]]: // A genuine gap begins another group.
            merged.append((start, end)) // Store the new interval separately.
        else: // The new interval overlaps or touches the last.
            a, b = merged[-1] // Retrieve its current boundaries.
            merged[-1] = a, [[max(b, end)]] // Preserve the left boundary and extend only if necessary.
    return merged // Every remaining pair is disjoint from the others.`);
program('Lists & stacks',10,'Reverse a linked list','Reverse a singly linked chain in place. Each node is a two-item list [value, next] ending in None. Return its new head.','1 → 2 → 3 becomes 3 → 2 → 1. After the first step, 1 points to None and 2 is still available.','Use previous for the reversed part and head for the untouched part. Save the next link before changing it.','Save next → redirect current link → advance previous and current','O(n) time and O(1) extra space. Input must be acyclic.','Changing the link before saving the successor disconnects the entire remainder.','Draw the two chains after each move.','solve([1,[2,[3,None]]])==[3,[2,[1,None]]];solve(None) is None',`
def solve(head): // head references the first node or None.
    prev = None // The original first node will become the tail.
    while head is not None: // Continue while an untouched node remains.
        nxt = [[head[1]]] // Save the original successor before overwriting its link.
        head[1] = [[prev]] // Point backward into the already reversed chain.
        prev = head // Promote this node to the front of the reversed chain.
        head = nxt // Resume from the saved successor.
    return prev // The original tail is now the head.`);
program('Lists & stacks',10,'Detect a linked-list cycle','Use nodes [value, next]. Decide whether following next eventually returns to a previously visited node.','In A → B → C → B, after two moves both pointers are at C.','Walk one pointer one link at a time and another two links at a time. Inside a cycle the faster pointer gains one position per move and must catch up.','While fast can move twice → advance both → compare identity','O(n) time and O(1) extra space.','Nodes with identical values can be different objects. Compare identity using is.','Create a self-loop and compare with two distinct nodes of value 1.','solve(None) is False;solve([1,[1,None]]) is False;cycle = [1,None];cycle[1] = cycle;solve(cycle) is True',`
def solve(head): // The list may be empty or cyclic.
    slow = fast = head // Begin at the same node. Compare only after moving.
    while fast is not None and fast[1] is not None: // Check both links before accessing the second.
        slow = slow[1] // Advance one link.
        fast = [[fast[1][1]]] // Advance two links in the same time.
        if [[slow is fast]]: // Identity proves both pointers reached the same object.
            return True // A moving pointer caught the other inside a cycle.
    return False // Reaching a missing successor proves there is an end.`);
program('Lists & stacks',10,'Next greater element','For each value return the first strictly larger value to its right, or None if absent.','[2,1,3,3] gives [3,3,None,None]. The first 3 resolves both earlier indices.','Keep indices whose answers are unknown. A larger incoming value resolves the smaller values at the top of the stack.','For each number → pop smaller waiting indices and fill answers → push index','O(n) time because each index enters and leaves the stack at most once. O(n) space.','An equal number is not greater. Keep equal values waiting.','Try a decreasing input and explain why nothing pops.','solve([2,1,3,3])==[3,3,None,None];solve([3,2])==[None,None];solve([])==[]',`
def solve(a): // Produce one answer for every input position.
    out = [None] * len(a) // Unresolved positions keep None.
    stack = [] // Store indices to distinguish repeated values.
    for i, value in enumerate(a): // Scan possible answers from left to right.
        while stack and [[a[stack[-1]] < value]]: // The newest waiting value has found a larger number.
            j = stack.pop() // Its first larger neighbor is the current value.
            out[j] = [[value]] // Fill the original position.
        stack.append(i) // The current position now awaits a future answer.
    return out // Leftover indices never found a greater value.`);
program('Trees & graphs',11,'Binary tree height','Return the number of nodes on the longest root-to-leaf path. A tree is None or a tuple (value, left, right).','A root with one child has height 2. The empty tree has height 0.','A nonempty path includes the root and whichever child has the longer path. Compute child heights recursively.','Empty → zero. Otherwise return one plus the larger child height.','O(n) visits and O(h) call stack for height h. Very deep trees can exceed Python’s recursion limit.','Counting edges instead of nodes changes every nonempty answer by one.','Draw a leaf, then a chain of three nodes.','solve((1,(2,None,None),None))==2;solve(None)==0',`
def solve(root): // The current root may represent a missing child.
    if root is None: // Stop recursion at an empty subtree.
        return [[0]] // A missing node contributes no height.
    _, left, right = root // Ignore the value because only the structure matters.
    return [[1 + max(solve(left), solve(right))]] // Count this node and the deeper child path.`);
program('Trees & graphs',11,'Search a binary search tree','Find a target in a strict binary search tree stored as (value, left, right). Missing children are None.','For root 8 with children 3 and 10, target 10 is larger than 8. Search only the right subtree.','All values on the left are smaller and all on the right are larger. Each comparison discards one side.','While node exists → return on equality → follow left or right','O(height) time and O(1) extra space. A skewed tree can take linear time.','Choosing a side by value is valid only with the search-tree ordering guarantee.','Compare a balanced tree with an increasing chain.','solve((8,(3,None,None),(10,None,None)),10) is True;solve(None,2) is False',`
def solve(root, target): // Receive an ordered tree and a search value.
    while root is not None: // A missing subtree contains no match.
        value, left, right = root // Expose the current node and its children.
        if [[value == target]]: // Check before discarding either branch.
            return True // A matching value is present.
        root = [[left if target < value else right]] // Follow the only subtree that could contain the target.
    return False // All candidate nodes have been eliminated.`);
program('Trees & graphs',11,'Kth largest with a heap','Find the kth largest number counting duplicates. Return None when k is outside the list.','For [4,1,7,5] with k=2, retain 4 and 7, then replace 4 with 5. The smaller retained value is 5.','Keep at most k items in a min-heap. Remove the smallest whenever the size exceeds k. The root becomes the kth largest.','Push each item → pop the minimum on overflow → read root','O(n log(k+1)) time and O(k) space.','The root is the smallest retained value. The rest of the heap is not fully sorted.','Compare k=1 and k equal to the list length.','solve([4,1,7,5],2)==5;solve([2,2],2)==2;solve([],1) is None',`
import heapq // Python provides min-heap operations on lists.
def solve(a, k): // k counts from one.
    if not 1 <= k <= len(a): // A rank outside this range cannot exist.
        return None // Separate an invalid request from a valid negative answer.
    heap = [] // Start with no retained values.
    for x in a: // Consider each candidate exactly once.
        heapq.heappush(heap, x) // Insert while preserving the heap property.
        if [[len(heap) > k]]: // There is one more candidate than we need.
            heapq.heappop(heap) // Remove the smallest retained value.
    return [[heap[0]]] // The weakest of the top k is the requested rank.`);
program('Trees & graphs',12,'Shortest path with BFS','In an unweighted graph stored as a dictionary of neighbor lists, find the fewest edges from start to goal. Return −1 if unreachable.','With 0 → 1, 0 → 2 and 2 → 3, the route 0 → 2 → 3 costs two edges.','Use a first-in, first-out queue so all vertices at one distance are processed before the next distance. Mark a vertex when it enters the queue.','Enqueue start at zero → pop front → enqueue unseen neighbors with distance plus one','O(V + E) time and O(V) extra space for V vertices and E edges.','Counting edges is insufficient for unequal travel costs. This solution assumes equal costs.','Draw queue contents after visiting each vertex, including a cycle.','solve({0:[1,2],2:[3]},0,3)==2;solve({0:[0]},0,2)==-1;solve({},2,2)==0',`
from collections import deque // Both ends of a deque support efficient removal.
def solve(graph, start, goal): // Neighbor lists describe the allowed directions.
    queue = deque([(start, 0)]) // The starting vertex costs zero edges.
    seen = {start} // Prevent a cycle from scheduling the start again.
    while queue: // Continue until no frontier remains.
        node, distance = queue.popleft() // Remove the oldest entry to preserve layer order.
        if node == goal: // The first arrival has the minimum edge count.
            return distance // Return the distance stored with this vertex.
        for other in graph.get(node, []): // A missing list represents no outgoing edges.
            if [[other not in seen]]: // Skip vertices already discovered.
                seen.add(other) // Mark before enqueueing to prevent duplicates.
                queue.append((other, [[distance + 1]])) // One edge leads from the current vertex to its neighbor.
    return -1 // The queue emptied before reaching the goal.`);
program('Trees & graphs',12,'Connected components with DFS','Count connected groups in an undirected graph with vertices 0 through n−1. Each undirected edge appears in both neighbor lists.','In a graph with edges 0–1 and 2–3, vertex 4 is isolated. The answer is three groups.','Start a depth-first traversal at every unvisited vertex. The stack explores all vertices in its group before the outer loop can count another.','For each unseen vertex → increment groups → use a stack to visit its component','O(V + E) time and O(V) extra space.','Iterating dictionary keys alone misses isolated vertices that have no entries.','Trace a triangle plus a single disconnected vertex.','solve(5,{0:[1],1:[0],2:[3],3:[2]})==3;solve(3,{})==3;solve(0,{})==0',`
def solve(n, graph): // n includes vertices with no neighbors.
    seen = set() // Share visited state across all traversals.
    groups = 0 // No components have been started yet.
    for start in range(n): // Consider isolated vertices as well.
        if start in seen: // A previous traversal reached this vertex.
            continue // Avoid counting its group again.
        groups += 1 // An unseen start proves a new component exists.
        stack = [start] // Push the first vertex of this group.
        seen.add(start) // Mark the starting vertex immediately.
        while stack: // Finish this entire component before starting another.
            node = [[stack.pop()]] // Remove the most recently pushed vertex.
            for other in graph.get(node, []): // Inspect each neighbor of the removed vertex.
                if [[other not in seen]]: // Undirected edges often point back to a visited node.
                    seen.add(other) // Schedule each vertex at most once.
                    stack.append(other) // Explore this branch later.
    return groups // Each traversal contributed exactly one count.`);
program('DP & greedy',9,'Subsets by backtracking','Given distinct numbers, list every subset including the empty one. Order the recursion by skipping each item before taking it.','[1,2] produces [], [2], [1], [1,2]. Each number is either present or absent.','At each index explore the branch that skips the value, then the branch that includes it. Reverse the mutation afterward so sibling branches see the original path.','At the end save a copy → otherwise skip, append, recurse and undo','O(n × 2ⁿ) time and output size. O(n) recursion and path space excluding output.','Saving the same mutable list makes all answers change together.','Draw the four leaves of the decision tree for two values.','solve([1,2])==[[],[2],[1],[1,2]];solve([])==[[]]',`
def solve(a): // Each input item has an independent include or skip decision.
    out, path = [], [] // Separate finished answers from the current partial answer.
    def visit(i): // i identifies the next undecided item.
        if i == len(a): // Every item now has a decision.
            out.append([[path.copy()]]) // Freeze this answer before path changes.
            return // Do not read beyond the list.
        visit(i + 1) // First explore all answers excluding the current value.
        path.append(a[i]) // Choose the current value for the second branch.
        visit(i + 1) // Complete the remaining decisions with this value included.
        [[path.pop()]] // Restore the path for the caller.
    visit(0) // Start before any decisions have been made.
    return out // The result contains one entry for every decision sequence.`);
program('DP & greedy',13,'Climbing stairs','Count the ordered ways to climb n steps using jumps of one or two. Use one empty way for zero steps.','For 3 steps the ways are 1+1+1, 1+2 and 2+1.','Partition the paths by their last jump. A final one-step jump comes from the previous stair. A two-step jump comes from two stairs back.','Start with ways for 0 and 1 → add previous two counts for every new stair','O(n) additions and two rolling counts.','The two paths 1+2 and 2+1 have the same jump sizes but different order.','Explain why the base case for zero is one.','solve(3)==3;solve(0)==1;solve(5)==8',`
def solve(n): // Accept a nonnegative stair count.
    prev, curr = 1, 1 // One way to stand still and one way to climb one stair.
    for _ in range(n): // Shift the pair until prev represents stair n.
        prev, curr = curr, [[prev + curr]] // Combine the disjoint last-jump cases.
    return [[prev]] // prev holds the requested count even for zero.`);
program('DP & greedy',13,'Best single trade','Given a list of daily prices, find the largest nonnegative difference from choosing an earlier buy and a later sale. Allow skipping the trade.','[7,1,5,3,6,4] gives 5 by buying at 1 and selling at 6.','For each possible selling day the lowest earlier price gives the best difference. Store that lowest price and update the best result as you scan.','Scan days → compare with cheapest past price → update minimum','O(n) time and O(1) extra space.','Subtracting the overall minimum from the overall maximum can reverse time.','Try a falling sequence and a maximum that appears before the minimum.','solve([7,1,5,3,6,4])==5;solve([5,4,1])==0;solve([])==0',`
def solve(prices): // The input order is chronological.
    low = None // There is no earlier price on day one.
    best = 0 // Skipping the trade gives a valid zero.
    for price in prices: // Treat each day as a candidate sale date.
        if low is not None: // A sale requires an earlier purchase.
            best = [[max(best, price - low)]] // Compare selling today with the best earlier plan.
        if low is None or price < low: // A cheaper entry can help future days.
            low = [[price]] // Store this price after considering today’s sale.
    return best // A declining series leaves the initial zero.`);
program('DP & greedy',13,'Maximum non-overlapping meetings','Select the maximum number of meetings in one room. Each pair has start smaller than finish. A meeting may start as another ends.','For (1,5), (2,3), (3,4), choose the last two. Starting earliest would give only one.','Sort by finishing time. The earliest compatible finish leaves at least as much room for later meetings as any other first choice. Repeat on the remaining options.','Sort by finish → accept if start is at or after previous finish → record end','O(n log n) time and O(n) sorting space.','Selecting by start time can let a long meeting block several short ones. This maximizes count, not weighted value.','Compare an earliest-start schedule with an earliest-finish schedule.','solve([(1,5),(2,3),(3,4)])==2;solve([])==0;solve([(-3,-2),(-2,-1)])==2',`
def solve(meetings): // Each meeting is a start and end pair.
    end = None // The first meeting faces no earlier constraint.
    count = 0 // Track the number accepted.
    for start, finish in sorted(meetings, key=lambda pair: pair[1]): // Consider the earliest finishing meeting first.
        if end is None or [[start >= end]]: // Touching endpoints are allowed.
            count += 1 // Accept this compatible meeting.
            end = [[finish]] // Future meetings must start no earlier than this time.
    return count // All remaining meetings overlapped an accepted one.`);

export function runnableProgram(i,annotate=true){
  const lab=labs[i],info=programGuides[i];
  const code=partsFor(lab).join('').split('\n').map((line,n)=>line+(annotate?'  # '+info.notes[n]:'')).join('\n');
  const checks=info.checks.split(';').map(c=>c.startsWith('solve(')?'assert '+c:c).join('\n');
  return '# '+lab[0]+'\n# '+lab[1]+'\n'+code+'\n\n'+checks+'\nprint("Checks passed")\n';
}
