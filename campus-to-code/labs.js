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
];
export function partsFor(lab) {
  return lab[5].split(/\[\[(.*?)\]\](?=[:\n)]|$)/g);
}
