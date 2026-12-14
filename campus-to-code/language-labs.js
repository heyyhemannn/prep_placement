// Each entry is a complete small program after the language-specific wrapper is applied.
const miniPrograms={
Python:[
['[1, 2] [1, 2]','Both names point to the same list. Replace b = a with b = a.copy() and predict the difference.',`a = [1]          # Create one list.
b = a            # Bind a second name to it.
b.append(2)      # Mutate that shared list.
print(a, b)      # Observe both references.`],
['12','split gives two strings. Conversion happens before addition. Without conversion the strings would concatenate.',`line = "10 2"                 # Stand in for a line of input.
x, y = line.split()           # Unpack two text tokens.
print(int(x) + int(y))        # Add their integer values.`],
['yth on nohtyP','The end index is exclusive. A negative step traverses the sequence backward.',`s = "Python"                # Six characters with indices 0 to 5.
middle = s[1:4]             # Read indices 1, 2 and 3.
tail = s[-2:]               # Start two characters from the end.
print(middle, tail, s[::-1]) # Reverse with a step of minus one.`],
['[4, 16]','The filter runs on each original value. Only the accepted values reach the square operation.',`nums = [1, 2, 3, 4]         # Source values.
even = [x for x in nums if x % 2 == 0]  # Keep only even numbers.
print([x*x for x in even])   # Square both survivors.`],
['2 3','A set keeps distinct values. The mapping keeps a frequency for every key.',`words = ["go", "go", "run", "go"]  # Four observations.
counts = {}                         # Begin with no keys.
for word in words:                  # Process one occurrence.
    counts[word] = counts.get(word, 0) + 1  # Increase its frequency.
print(len(set(words)), counts["go"]) # Distinct words and frequency of go.`],
['[1] [2]','The default None is shared safely. A fresh list is allocated in each call that omits a list.',`def add(x, items=None):     # Use None to signal missing input.
    if items is None:       # Keep caller-supplied lists intact.
        items = []          # Allocate only when absent.
    items.append(x)         # Mutate the selected list.
    return items            # Return a reference to it.
print(add(1), add(2))       # Compare independent calls.`],
['1 [4, 9] []','The first read consumes one item. The next read consumes the remainder. The generator does not restart.',`g = (n*n for n in [1, 2, 3])  # Create a lazy generator.
first = next(g)                # Request only the first square.
print(first, list(g), list(g)) # Drain it, then request more.`],
['bad number True','ValueError leaves the with block. Cleanup still closes the stream before the exception handler runs.',`from io import StringIO      # Simulate a file in memory.
try:                        # Handle a conversion failure.
    with StringIO("two") as f:  # Arrange automatic closing.
        int(f.read())       # This text is not an integer.
except ValueError:          # Catch only the expected error.
    print("bad number", f.closed) # Check cleanup.`],
['13','The inner function retains the original function. The decorator adds one to its result each time it is called.',`def add_one(fn):                 # Receive a function.
    def wrapper(x):              # Accept the future argument.
        return fn(x) + 1         # Run and adjust the answer.
    return wrapper               # Supply the replacement.
@add_one                         # Wrap triple at definition time.
def triple(x):                   # Define the initial computation.
    return 3*x                   # Triple the input.
print(triple(4))                 # Compute 12, then add one.`],
['9','When a file is run directly, its module name is __main__. Importing this file from another script skips the guarded call.',`from math import isqrt          # Import an integer square root.
def main():                     # Keep the entry point separate.
    print(isqrt(81))            # Largest integer whose square is at most 81.
if __name__ == "__main__":       # Only run when launched directly.
    main()                      # Start the example.`]
],
C:[
['12','The preprocessor expands TWICE before compilation. Parentheses keep the entire expression together.',`#define TWICE(x) (2 * (x))
int main(void) {
    int n = 5;             // Initialize an integer.
    printf("%d", TWICE(n + 1)); // Expand to 2 times (5 + 1).
    return 0;              // Exit successfully.
}`],
['2 2.5','Integer division completes before any later cast. Convert an operand before dividing to retain the fraction.',`int a = 5, b = 2;          // Both operands start as integers.
printf("%d ", a / b);     // Integer quotient.
printf("%.1f", (double)a / b); // Promote before division.`],
['6','Indices 0, 1 and 2 are valid. The test i < 3 prevents a read outside the array.',`int a[] = {1, 2, 3};       // Allocate three elements.
int total = 0;             // Start with an empty sum.
for (int i = 0; i < 3; ++i) { // Stop before index 3.
    total += a[i];         // Add the indexed value.
}
printf("%d", total);       // Print the accumulated result.`],
['7','The pointer holds the address of x. Assigning through *p changes x itself.',`int x = 4;                 // Allocate an integer.
int *p = &x;               // Store the address of x.
*p += 3;                   // Update the object at that address.
printf("%d", x);           // Read the original variable.`],
['20 20','Pointer arithmetic advances by elements. Dereferencing the second position produces the same value as indexing it.',`int a[] = {10, 20, 30};   // Contiguous integer elements.
int *p = a;                // Point to the first element.
printf("%d %d", *(p + 1), a[1]); // Two equivalent accesses.`],
['3 4','strlen counts visible bytes before the terminator. sizeof includes all four bytes of this local character array.',`char s[] = "cat";          // The compiler adds a zero byte.
printf("%zu ", strlen(s)); // Count bytes up to the first zero.
printf("%zu", sizeof s);   // Count storage occupied by the array.`],
['4 5','The first function receives a copied integer. The second receives a copy of its address and can change the original.',`int plus(int n) { return n + 1; } // Change only the returned value.
void bump(int *n) { ++*n; }       // Increment the pointed-to object.
int main(void) {
    int x = 4;                    // Set the caller’s value.
    plus(x);                      // Discard the returned 5.
    printf("%d ", x);             // The caller still has 4.
    bump(&x);                     // Supply the address of x.
    printf("%d", x);              // The caller now has 5.
    return 0;
}`],
['1 2','A static local is initialized once and keeps its value between calls. Separate statements guarantee call order.',`int visit(void) {
    static int count = 0;         // One counter for the program lifetime.
    return ++count;               // Increment before returning.
}
int main(void) {
    printf("%d ", visit());       // First call.
    printf("%d", visit());        // Second call uses the saved value.
    return 0;
}`],
['9','The success path writes and reads one allocated integer. On failure the program exits before dereferencing the pointer.',`int *p = malloc(sizeof *p); // Reserve storage for one integer.
if (!p) return 1;           // Stop safely if allocation failed.
*p = 9;                     // Initialize the allocated object.
printf("%d", *p);           // Read while the allocation is live.
free(p);                    // End ownership. Do not dereference p again.`],
['2 3 8','A structure keeps both fields. The two union members share storage, so the program reads only the most recently assigned member.',`struct Point { int x, y; } point = {2, 3}; // Independent fields.
union Value { int a, b; } data;            // Shared storage.
data.a = 7;                               // Write the first member.
data.b = 8;                               // Replace it using the second.
printf("%d %d %d", point.x, point.y, data.b); // Use the active member.`]
],
Java:[
['12','Compile Demo.java with javac Demo.java and run java Demo. The JVM invokes main and executes the compiled instructions.',`int x = 3;                       // Create an integer local.
System.out.println(x * 4);       // Multiply before printing.`],
['2.0 2.5','The first division is already truncated when assigned to double. The second starts with a floating-point operand.',`double a = 5 / 2;                 // Divide integers first.
double b = 5.0 / 2;               // Use floating-point division.
System.out.println(a + " " + b);  // Separate both results with a space.`],
['false 0','Short-circuit evaluation skips the right operand when the left operand of && is false.',`int n = 0;                        // Initialize the counter.
boolean ok = false && ++n > 0;    // The increment is skipped.
System.out.println(ok + " " + n); // Observe both variables.`],
['9','Each enhanced for-loop variable holds the current element. Empty arrays would execute zero iterations.',`int[] values = {2, 3, 4};         // Store three integers.
int total = 0;                    // Initialize the running sum.
for (int v : values) total += v;  // Add each element once.
System.out.println(total);        // Read the completed sum.`],
['false true','Two distinct objects can contain the same text. Compare the content of strings with equals.',`String a = new String("hi");              // Create a distinct object.
String b = new StringBuilder("h").append("i").toString(); // Build equal text.
System.out.println((a == b) + " " + a.equals(b)); // Identity then content.`],
['[7]','The final reference cannot be assigned a different list. The referenced list remains mutable.',`final java.util.List<Integer> a = new java.util.ArrayList<>(); // Fix the binding.
a.add(7);                       // Modify the list through that binding.
System.out.println(a);          // Display the updated contents.`],
['5','A copied array reference still reaches the shared array. Rebinding the parameter cannot rebind the caller’s reference.',`static void change(int[] a) {
    a[0]++;                     // Mutate the original first element.
    a = new int[]{99};          // Redirect only this local reference.
}
public static void main(String[] args) {
    int[] x = {4};              // Create the caller’s array.
    change(x);                  // Pass a copy of its reference.
    System.out.println(x[0]);   // Observe the mutation.
}`],
['[1, 7]','The primitive int selects removal by index. Integer.valueOf selects removal of the first equal object.',`var a = new java.util.ArrayList<>(java.util.List.of(1, 9, 1, 7)); // Copy into a mutable list.
a.remove(1);                     // Remove index one, the value 9.
a.remove(Integer.valueOf(1));     // Remove the first value equal to 1.
System.out.println(a);           // Two elements remain.`],
['invalid done','A failed parse transfers control to the matching catch. The finally block still executes.',`try {
    Integer.parseInt("three");       // Cannot parse this word.
} catch (NumberFormatException e) {
    System.out.print("invalid ");    // Handle the expected format error.
} finally {
    System.out.println("done");      // Always run this cleanup step.
}`],
['7','join waits for completion and makes the worker’s earlier writes visible to the joining thread. A sleep does not provide that guarantee.',`int[] box = {0};                           // Share a one-element array.
Thread worker = new Thread(() -> box[0] = 7); // Specify the update.
worker.start();                            // Start a separate thread.
worker.join();                             // Wait for that thread.
System.out.println(box[0]);                // Read after completion.`]
]};
export const languageLabs=Object.fromEntries(Object.entries(miniPrograms).map(([key,list])=>[key,list.map(([output,why,body])=>{
  const indent=s=>s.split('\n').map(x=>'    '+x).join('\n');
  if(key==='C')body='#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n'+(body.includes('int main(')?body:'int main(void) {\n'+indent(body)+'\n    return 0;\n}');
  if(key==='Java')body='public class Demo {\n'+indent(body.includes('void main(')?body:'public static void main(String[] args) throws Exception {\n'+indent(body)+'\n}')+'\n}';
  return {output,why,body};
})]));
