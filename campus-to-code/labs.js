// Each double-bracketed expression is a checkpoint in the guided editor.
export const labs = [
['Pair sum','Given a list and target, return two different indices whose values add to the target. Return None when no pair exists.','[3, 2, 4], target 6 → (1, 2). The second 3 in [3, 3] must pair with the first.','A double loop checks every pair. Instead, store earlier values and their indices. For each new number, look up the missing value before inserting the current number.','seen ← empty map\nFOR each index i and value x\n  IF target − x in seen THEN return its index and i\n  store x → i\nRETURN no pair',`def solve(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = [[target - x]]
        if need in seen:
            return [[seen[need], i]]
        seen[x] = i
    return None`,'Average O(n) time and O(n) space. Checking first prevents reuse of one index.', '([3,3],6) → (0,1) • ([4],8) → None'],
['Prime check','Return whether an integer is prime. A prime has exactly two positive divisors.','For 25, try 2, 3, 4 and 5. The final divisor matters because 5 × 5 = 25.','Reject values below 2. For any factor pair, at least one factor is at most the square root. Stop once the square exceeds n.','IF n < 2 return false\nd ← 2\nWHILE d² ≤ n\n  IF d divides n return false\n  increment d\nRETURN true',`def solve(n):
    if n < 2:
        return False
    d = 2
    while [[d * d <= n]]:
        if [[n % d == 0]]:
            return False
        d += 1
    return True`,'O(√n) time, O(1) space. The inclusive bound catches perfect squares.','1 → False • 2 → True • 49 → False'],
['Palindrome','Ignore case and non-alphanumeric characters. Does the remaining text read the same backwards?','“Madam!” becomes madam. Compare m with m, then a with a.','Normalize the text. Compare opposite ends. A single mismatch disproves symmetry. Stop when the pointers meet.','clean ← lowercase letters and digits\nWHILE left < right\n  IF ends differ return false\n  move both inward\nRETURN true',`def solve(text):
    s = ''.join(c.lower() for c in text if c.isalnum())
    left, right = 0, len(s) - 1
    while [[left < right]]:
        if s[left] != s[right]:
            return False
        left += 1
        right [[-= 1]]
    return True`,'O(n) time and O(n) space for normalization.','"A1a" → True • "ab" → False • "" → True'],
['First unique character','Find the first character appearing once in a case-sensitive string. Return None if every character repeats.','swiss → w. We need the first unique character in input order.','Count all characters before choosing. The first s looks unique until a later s appears. Scan the string again to preserve order.','FOR character in text increment its count\nFOR character in text\n  IF count equals one return character\nRETURN None',`def solve(text):
    counts = {}
    for c in text:
        counts[c] = [[counts.get(c, 0) + 1]]
    for c in text:
        if [[counts[c] == 1]]:
            return c
    return None`,'O(n) time, O(k) space for k unique characters.','"aabb" → None • "z" → z'],
['Best fixed window','Return the maximum sum of exactly k adjacent numbers. Return None for invalid k.','[2, −1, 5, 1], k=2 gives 1, 4, 6. The answer is 6.','Sum the first window once. Each move adds one incoming value and removes one outgoing value. Initialize the best sum from real data so negative inputs work.','sum ← first k entries\nbest ← sum\nFOR i from k to n−1\n  add incoming, subtract outgoing\n  update best\nRETURN best',`def solve(a, k):
    if not 1 <= k <= len(a):
        return None
    total = best = sum(a[:k])
    for i in range(k, len(a)):
        total += [[a[i] - a[i-k]]]
        best = [[max(best, total)]]
    return best`,'O(n) time. Python’s initial slice uses O(k) temporary space.','([-3,-4],1) → -3 • ([],1) → None'],
['Lower bound','Find the first position at which a target could be inserted in a sorted list, before any equal values.','[1,3,3,7] with target 3 → 1. A matching index of 2 is too far right.','Use a half-open search interval. Discard the left half only if the midpoint is strictly smaller than the target. Otherwise keep the midpoint as a possible boundary.','lo ← 0, hi ← length\nWHILE lo < hi\n  mid ← floor of average\n  IF a[mid] < target advance lo past mid\n  ELSE set hi to mid\nRETURN lo',`def solve(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = [[(lo + hi) // 2]]
        if a[mid] < target:
            lo = [[mid + 1]]
        else:
            hi = mid
    return lo`,'O(log n) time and constant additional space.','([],5) → 0 • ([1,2],3) → 2'],
['Balanced brackets','Decide whether a string containing only brackets has correct matching and nesting.','([)] fails because the most recent opening bracket is [ when ) appears.','Use a stack of openings. Each closing bracket must match the most recent unclosed opening. Check that no opening remains.','FOR c in input\n  IF opening push c\n  ELSE reject if stack empty or pop mismatches\nRETURN stack empty',`def solve(s):
    stack = []
    pairs = {')':'(', ']':'[', '}':'{'}
    for c in s:
        if c in pairs:
            if not stack or [[stack.pop() != pairs[c]]]:
                return False
        else:
            stack.append(c)
    return [[not stack]]`,'O(n) time and O(n) worst-case stack size.','"[]" → True • "(" → False • "]" → False'],
['Minimum coins','Given positive coin denominations with unlimited copies, return the fewest coins needed for a nonnegative amount, or −1 if impossible.','Coins 1, 3, 4 and amount 6. Greedy picks 4+1+1. The optimum is 3+3.','Create a table for amounts up to the target. Seed zero with zero coins. For each possible last coin, add one to the best solution for the remainder.','dp[0] ← 0, others ← infinity\nFOR each amount x from 1 to target\n  FOR each coin c ≤ x\n    dp[x] ← min(dp[x], 1 + dp[x−c])\nRETURN result or −1',`def solve(coins, amount):
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = [[0]]
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x:
                dp[x] = min(dp[x], [[1 + dp[x-c]]])
    return dp[amount] if dp[amount] < inf else -1`,'O(amount × coin count) time, O(amount) space.','([2],3) → -1 • ([3],0) → 0'],
['Record highs','A training group logs daily scores. Count days that strictly beat all previous scores. Count the first score if present.','[4, 4, 2, 7, 6, 9] → 3. Record days have scores 4, 7 and 9.','Keep the largest earlier score. Count an entry only when it exceeds that maximum. Use an empty sentinel so a negative first score works.','best ← none, count ← 0\nFOR score in scores\n  IF no record OR score > best\n    set best and increment count\nRETURN count',`def solve(scores):
    best = None
    count = 0
    for score in scores:
        if best is None or [[score > best]]:
            best = [[score]]
            count += 1
    return count`,'O(n) time and O(1) extra space. Equal scores are ties. A starting maximum of zero would miss negative records.','[-5,-3,-3] → 2 • [] → 0'],
['Repeated digit sum','Take a nonnegative integer n and positive integer r. Imagine its decimal digits repeated r times. Keep summing digits until just one remains.','For n=58, r=3, the first sum is (5+8)×3=39. Then 3+9=12 and 1+2=3.','Avoid constructing a huge repeated string. Sum one copy and multiply by the repeat count. Reduce the result until it is below ten.','s ← digit sum of n times r\nWHILE s ≥ 10\n  s ← digit sum of s\nRETURN s',`def solve(n, r):
    total = sum(map(int, str(n))) * [[r]]
    while [[total >= 10]]:
        total = sum(map(int, str(total)))
    return total`,'Work scales with the digits processed. String conversion uses temporary space. Stop at a single digit, including zero.','(0,5) → 0 • (9,3) → 9 • (58,3) → 3'],
['Parity filter','A shuttle allows passes ending in a digit matching the day’s parity. Count rejected passes from a list of integer IDs.','On day 3, [10,23,18,9] rejects 10 and 18. The count is 2.','An integer and its last decimal digit have the same parity. Compare each remainder with the day remainder and accumulate mismatches.','parity ← day modulo 2\nFOR each id\n  IF remainders differ increment rejected\nRETURN rejected',`def solve(ids, day):
    rejected = 0
    parity = [[day % 2]]
    for number in ids:
        if [[number % 2 != parity]]:
            rejected += 1
    return rejected`,'O(n) time and constant auxiliary space. A matching ID is allowed, so count only mismatches.','([0,2,8],2) → 0 • ([1,3],2) → 2'],
['Maximum subarray','Find the largest sum of a nonempty consecutive segment. Return None on empty input.','[-3, 4, -1, 2, -5] gives 5 from [4,-1,2]. At each step compare extending and restarting.','Maintain the best sum ending exactly here. A negative running prefix can be discarded. Save the largest ending sum seen so far.','start with the first value\nFOR each remaining x\n  end ← max(x, end+x)\n  best ← max(best,end)\nRETURN best',`def solve(nums):
    if not nums:
        return None
    end = best = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        end = [[max(x, end + x)]]
        best = [[max(best, end)]]
    return best`,'O(n) time and O(1) auxiliary space. Initializing to zero incorrectly permits an empty answer on all-negative input.','[-5,-2,-9] → -2 • [4,-2,3] → 5'],
['Rotate an array','Return a new list shifted right by k positions, including k larger than the length.','Right-rotate [1,2,3,4] by 6. Two complete positions remain after subtracting 4, so the result is [3,4,1,2].','Handle the empty input before modulo. Reduce the shift and join the suffix to the prefix. Python negative zero behaves like zero.','IF empty return []\nk ← k modulo n\nRETURN suffix of length k followed by prefix',`def solve(a, k):
    if not a:
        return []
    k = [[k % len(a)]]
    return [[a[-k:] + a[:-k]]]`,'O(n) time and O(n) output space. Pay attention to left versus right rotation.','([1,2,3],0) → [1,2,3] • ([],1) → []'],
];
export function partsFor(lab) {
  return lab[5].split(/\[\[(.*?)\]\](?=[:\n)]|$)/g);
}
