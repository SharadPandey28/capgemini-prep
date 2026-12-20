/* Technical question bank — 60 applied MCQs across logic, DSA, DBMS/SQL, OOP, networks/APIs and modern engineering. */
window.CG_TECH_QUESTIONS = [
  /* ---------------- PROGRAMMING LOGIC & PSEUDOCODE ---------------- */
  {
    id: "tech-logic-01", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "What is the final value of sum after this code runs?\n\nint sum = 0;\nfor (int i = 0; i < 5; i++) {\n    if (i % 2 == 0) sum += i;\n}",
    opts: ["4", "6", "10", "15"],
    ans: 1,
    exp: "i takes 0,1,2,3,4. The even values are 0, 2, 4 → 0 + 2 + 4 = 6. i < 5 excludes 5.",
    trap: "‘i % 2 == 0’ is true for 0 too (0 is even), but adding 0 changes nothing."
  },
  {
    id: "tech-logic-02", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "How many times does the loop body execute?\n\nint x = 20, count = 0;\nwhile (x > 1) {\n    x = x / 2;   // integer division\n    count++;\n}",
    opts: ["3", "4", "5", "6"],
    ans: 1,
    exp: "Trace: 20→10 (count 1), 10→5 (2), 5→2 (3, integer division truncates 2.5), 2→1 (4). Loop stops because x is 1, not > 1.",
    trap: "Integer division truncates: 5/2 is 2, not 2.5. Do not count the final failing check as an iteration."
  },
  {
    id: "tech-logic-03", mod: "tech-logic", diff: "Medium", pyq: false,
    q: "What is printed?\n\nint count = 0;\nfor (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= 3; j++) {\n        if (j == 2) break;\n        count++;\n    }\n}\ncout << count;",
    opts: ["3", "6", "9", "0"],
    ans: 0,
    exp: "For each outer i, the inner loop runs j=1 (count++), then j=2 triggers break before count++. So each outer iteration adds 1 → 3 total. break exits only the inner loop; the outer loop continues.",
    trap: "A single break does not escape nested loops. To exit both, use a flag/return/goto or loop condition."
  },
  {
    id: "tech-logic-04", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "What does f(5) return?\n\nint f(int n) {\n    if (n <= 1) return 1;\n    return n * f(n - 1);\n}",
    opts: ["24", "60", "120", "720"],
    ans: 2,
    exp: "f(5)=5×f(4)=5×4×f(3)=5×4×3×f(2)=5×4×3×2×f(1)=5×4×3×2×1=120. The base case returns 1 at n=1 and also for n=0/negative.",
    trap: "The base case is n <= 1, so f(1)=1 and f(0)=1 as well — no infinite recursion for 0."
  },
  {
    id: "tech-logic-05", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "What does this program print?\n\nvoid swap(int a, int b) { int t = a; a = b; b = t; }\nint main() {\n    int x = 3, y = 7;\n    swap(x, y);\n    cout << x << y;\n}",
    opts: ["73", "37", "33", "77"],
    ans: 1,
    exp: "C++ passes these arguments by value: swap receives copies. Swapping copies leaves x=3 and y=7 unchanged → 37. Pass by reference (int &a, int &b) or pointers would change the caller’s variables.",
    trap: "Objects/references can behave differently depending on signature; always check the function parameters, not the function name."
  },
  {
    id: "tech-logic-06", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "What does this code print?\n\nint d = 0;\nif (d != 0 && 10 / d > 2) cout << \"A\";\nelse cout << \"B\";",
    opts: ["A", "B", "Compilation error", "Runtime division-by-zero crash"],
    ans: 1,
    exp: "&& short-circuits: when d != 0 is false, the right operand 10 / d is never evaluated, so no division by zero. The condition is false → prints B.",
    trap: "Bitwise & (or a non-short-circuit operator) evaluates both sides and could divide by zero. Check the operator."
  },
  {
    id: "tech-logic-07", mod: "tech-logic", diff: "Medium", pyq: false,
    q: "An int factorial function returns a negative number for 20!. Which fix is most appropriate?",
    opts: ["Change int to float so it can hold larger integer values exactly.", "Change the accumulator/return type to a 64-bit integer such as long long (20! ≈ 2.43×10^18 fits in signed 64-bit). For larger n, use arbitrary-precision arithmetic or compute modulo as required.", "Add 1 to the result before returning.", "Use unsigned int, which holds up to 10^18."],
    ans: 1,
    exp: "32-bit signed int max is ≈2.15×10^9; 20! is ≈2.43×10^18, so it overflows and wraps to a negative value. long long (≥64-bit signed, max ≈9.22×10^18) holds 20!. 21! overflows 64-bit, so bigger n needs BigInteger/big ints or modular computation.",
    trap: "unsigned int is still 32-bit (max ≈4.29×10^9), and floating point loses exact integer precision."
  },
  {
    id: "tech-logic-08", mod: "tech-logic", diff: "Easy", pyq: false,
    q: "How many times does the inner statement execute when n = 5?\n\nfor (int i = 0; i < n; i++)\n    for (int j = i; j < n; j++)\n        count++;",
    opts: ["10", "15", "20", "25"],
    ans: 1,
    exp: "i=0 → 5 iterations, i=1 → 4, i=2 → 3, i=3 → 2, i=4 → 1. Sum = 5+4+3+2+1 = 15 = n(n+1)/2. Asymptotically O(n²), but the exact count is 15, not 25.",
    trap: "If j started at 0, it would be 25. Always check the inner loop’s starting value."
  },

  /* ---------------- DSA ---------------- */
  {
    id: "tech-dsa-01", mod: "tech-dsa", diff: "Easy", pyq: true,
    q: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
    opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    ans: 1,
    exp: "Each comparison halves the remaining search interval, so after k steps the interval is n/2^k; it becomes 1 when k ≈ log₂ n. O(log n) time; O(1) iterative space.",
    trap: "O(log n) assumes random-access sorted data. On a linked list, finding the middle costs O(n), changing the total."
  },
  {
    id: "tech-dsa-02", mod: "tech-dsa", diff: "Easy", pyq: true,
    q: "You need average O(1) membership checks over up to 2×10^5 integers while scanning a stream. Which structure fits best?",
    opts: ["Sorted array with binary search", "Hash set (unordered_set)", "Singly linked list", "Min-heap"],
    ans: 1,
    exp: "Hash set insert/contains are O(1) average. Sorted array lookup is O(log n) plus O(n) insertion; linked-list search is O(n); a heap is for min/max, not membership (O(n) search).",
    trap: "O(1) is average; adversarial hash collisions can degrade to O(n). For untrusted integer keys, splitmix64/custom hash can help."
  },
  {
    id: "tech-dsa-03", mod: "tech-dsa", diff: "Easy", pyq: true,
    q: "Which traversal of a binary search tree prints keys in non-decreasing sorted order?",
    opts: ["Preorder (root, left, right)", "Inorder (left, root, right)", "Postorder (left, right, root)", "Level order (BFS)"],
    ans: 1,
    exp: "BST invariant: all keys in the left subtree are smaller, all in the right are larger. Inorder visits left subtree, node, right subtree → sorted order. Preorder is useful for copying/serialisation; postorder for deletion/evaluation; level order for BFS.",
    trap: "This property is for BSTs, not arbitrary binary trees."
  },
  {
    id: "tech-dsa-04", mod: "tech-dsa", diff: "Easy", pyq: true,
    q: "In an unweighted graph, you need the fewest number of edges from a source to every other vertex. Which algorithm is the natural choice?",
    opts: ["Depth-first search", "Breadth-first search", "Dijkstra with a max-heap", "Bubble sort on adjacency lists"],
    ans: 1,
    exp: "BFS explores vertices in increasing distance (edge count) from the source, so the first time it discovers a vertex is via a shortest path in an unweighted graph. It uses a queue and runs in O(V+E).",
    trap: "DFS does not generally find shortest paths. For weighted graphs use Dijkstra (non-negative weights), 0-1 BFS for 0/1 weights, or Bellman-Ford with negative edges."
  },
  {
    id: "tech-dsa-05", mod: "tech-dsa", diff: "Easy", pyq: true,
    q: "Which condition is required for standard Dijkstra’s algorithm to be correct?",
    opts: ["All edge weights are non-negative", "The graph must be a tree", "The vertices must be sorted alphabetically", "Edge weights must all be equal"],
    ans: 0,
    exp: "Dijkstra finalises the closest unsettled vertex; a negative edge can later reduce a distance to an already-finalised vertex, breaking correctness. Non-negative weights are required (0-1 BFS for 0/1 weights, Bellman-Ford for negatives).",
    trap: "Dijkstra works on cyclic graphs and need not have equal weights. Equal weights are just a special case."
  },
  {
    id: "tech-dsa-06", mod: "tech-dsa", diff: "Medium", pyq: false,
    q: "When does quicksort hit its worst-case O(n²) time?",
    opts: ["When the array is empty", "When pivots repeatedly split off 0 or n−1 elements, e.g., already-sorted input with first/last pivot", "When the recursion uses a median pivot", "When all values are stored in an array"],
    ans: 1,
    exp: "Highly unbalanced partitions reduce the problem by only 1 each step → ≈n + (n−1) + … = O(n²) comparisons. Classic trigger: sorted/reverse-sorted input with first/last pivot. Randomised or median-of-three pivots make this unlikely; merge sort guarantees O(n log n) worst case.",
    trap: "Worst-case O(n²) does not mean quicksort is ‘slow’ — its average is O(n log n) with good constants."
  },
  {
    id: "tech-dsa-07", mod: "tech-dsa", diff: "Easy", pyq: false,
    q: "Which data structure most directly verifies that brackets in a string like ‘{[()]}’ are balanced and correctly nested?",
    opts: ["Queue", "Stack", "Min-heap", "Binary search tree"],
    ans: 1,
    exp: "Closing brackets must match the most recent unmatched opening bracket — LIFO order, which is a stack. Push openings; on a closing bracket, check non-empty and matching top, then pop; at the end the stack must be empty. O(n).",
    trap: "A queue would check FIFO order, which fails on nested brackets. Always handle empty-stack pop and leftover openings."
  },
  {
    id: "tech-dsa-08", mod: "tech-dsa", diff: "Medium", pyq: true,
    q: "You need the length of the longest substring without repeating characters in an array/string of length n ≤ 10^5. What is the optimal pattern?",
    opts: ["Nested loops checking every substring — O(n²)", "Sliding window with a last-seen index map: move left past the previous occurrence, O(n)", "Sort the string and count runs, O(n log n)", "Binary search on the answer with a fixed window"],
    ans: 1,
    exp: "Maintain a window [left, right] with unique characters and a map char → last index. When s[right] was seen at index p ≥ left, set left = p + 1; update answer = max(answer, right − left + 1). Each index moves once → O(n) time, O(min(alphabet, n)) space.",
    trap: "The ‘sort and count runs’ idea ignores contiguity. Binary search does not apply directly because the property is about a window with moving boundaries."
  },
  {
    id: "tech-dsa-09", mod: "tech-dsa", diff: "Medium", pyq: true,
    q: "For each element of an array, you must find the first strictly greater element to its right. Which approach is O(n)?",
    opts: ["For each i, scan j = i+1..n−1 until a greater element appears — O(n²)", "Monotonic decreasing stack, scanning right to left; pop elements ≤ current before reading the top — O(n)", "Sort the array and take the next distinct value — O(n log n)", "Prefix maximum array — O(n)"],
    ans: 1,
    exp: "Right-to-left: pop stack tops ≤ arr[i] (they cannot be the next greater for i or anything earlier), then the remaining top is the nearest greater to the right; push i. Each index enters and leaves once → O(n). Equal elements must be popped for STRICTLY greater.",
    trap: "Prefix max gives the max to the left, not the next greater to the right; sorting loses index order."
  },
  {
    id: "tech-dsa-10", mod: "tech-dsa", diff: "Medium", pyq: false,
    q: "To return the K most frequent elements in an array of n values, which approach gives O(n log K) average time after counting frequencies?",
    opts: ["Sort all n elements, then count pairs — O(n²)", "Maintain a min-heap of size K keyed by frequency while iterating over the frequency map; pop when size exceeds K", "Use binary search over the value range and return the first K elements", "Reverse the array and return the first K elements"],
    ans: 1,
    exp: "Count with a hash map O(n). For each (value, freq), push into a min-heap; if size > K, pop the smallest frequency. Heap size never exceeds K → O(n log K) time, O(n) for the frequency map + O(K) heap. Bucket sort by frequency achieves O(n) when frequencies ≤ n.",
    trap: "Sorting all distinct values by frequency is O(n log n) — acceptable but not the requested O(n log K). Ties need a defined rule if the problem asks."
  },
  {
    id: "tech-dsa-11", mod: "tech-dsa", diff: "Easy", pyq: false,
    q: "Given intervals [start, end], you must merge all overlapping intervals (touching intervals like [1,3] and [3,5] count as overlapping). What is the standard O(n log n) approach?",
    opts: ["Sort by start; scan and extend the last merged interval while the next start ≤ last end", "Sort by end and pick every second interval", "Insert all endpoints into a hash set and count gaps", "Use a min-heap of intervals and pop two at a time"],
    ans: 0,
    exp: "Sort by start (O(n log n)). Keep a current merged interval; for each next interval, if its start ≤ current end, update end = max(end, next.end); otherwise push current and start a new one. Tie handling for [1,3] and [3,5] uses ≤.",
    trap: "Sorting by end does not give the same guarantee. If only strict overlap counts (end < start), use < instead of ≤."
  },
  {
    id: "tech-dsa-12", mod: "tech-dsa", diff: "Medium", pyq: true,
    q: "Which approach correctly finds the third largest DISTINCT value in one O(n) pass for arrays that may contain negatives and duplicates?",
    opts: ["Initialise first = second = third = 0 and update on x > first / x > second / x > third", "Sort and return nums[n−3] without any checks", "Maintain first, second, third initialised to a sentinel; skip values equal to existing maxima; shift only on strict greater comparisons; return −1 if third remains unfilled", "Push all values into a max-heap and pop three times"],
    ans: 2,
    exp: "Sentinels (LLONG_MIN) handle negatives. Skipping duplicates ensures distinct ranks. Strict > comparisons shift first→second→third correctly. If third is still the sentinel, fewer than 3 distinct values existed → return −1.",
    trap: "Popping a max-heap three times without deduplication returns duplicates. Initialising maxima to 0 fails on all-negative inputs. Sorting is O(n log n), not O(n)."
  },
  {
    id: "tech-dsa-13", mod: "tech-dsa", diff: "Medium", pyq: true,
    q: "For Product of Array Except Self (answer[i] = product of all nums[j], j ≠ i) with n up to 10^5 and possible zeros, you may not use division. Which solution is optimal?",
    opts: ["For every i, loop over all j ≠ i and multiply — O(n²)", "Compute the total product once and divide by nums[i] for each i", "Store prefix products in ans; sweep right-to-left with a running suffix product, multiplying ans[i] by suffix and then suffix by nums[i] — O(n) time, O(1) extra space", "Sort the array, then multiply the first and last elements"],
    ans: 2,
    exp: "The prefix+suffix method uses no division, handles zero or multiple zeros, and needs only the output array plus one long long variable. O(n) time and O(1) extra space excluding the output.",
    trap: "Total product / nums[i] fails when any element is zero and violates the no-division constraint."
  },
  {
    id: "tech-dsa-14", mod: "tech-dsa", diff: "Medium", pyq: false,
    q: "A naive recursive solution for counting ways to climb n stairs (1 or 2 steps at a time) recomputes the same smaller values many times. Which property pair makes dynamic programming appropriate?",
    opts: ["Sorted input and unique values", "Overlapping subproblems and optimal substructure", "Balanced tree and O(1) hash lookups", "Negative edge weights and no cycles"],
    ans: 1,
    exp: "The recurrence ways(n) = ways(n−1) + ways(n−2) repeats the same subproblems (overlapping), and an optimal count for n is built from optimal counts for smaller n (optimal substructure). Memoise or tabulate → O(n) time; O(1) space with two rolling variables.",
    trap: "Divide-and-conquer also splits problems, but usually into independent subproblems (e.g., merge sort) with no overlap — DP is unnecessary there."
  },

  /* ---------------- DBMS & SQL ---------------- */
  {
    id: "tech-db-01", mod: "tech-db", diff: "Easy", pyq: true,
    q: "You must return every row from orders, including orders whose user record is missing, with NULLs for the missing user columns. Which join is correct?",
    opts: ["INNER JOIN users ON orders.user_id = users.id", "LEFT JOIN users ON orders.user_id = users.id (orders on the left)", "CROSS JOIN users", "RIGHT JOIN users ON orders.id = users.user_id"],
    ans: 1,
    exp: "A LEFT JOIN keeps all rows from the left table (orders) and fills right-side columns with NULL when there is no match. INNER JOIN drops unmatched orders; CROSS JOIN is a Cartesian product; RIGHT JOIN preserves all users, not all orders.",
    trap: "Putting a right-table condition in WHERE (e.g., users.active = 1) after a LEFT JOIN removes the NULL-extended rows and effectively turns it into an INNER JOIN. Put such filters in ON if you need to preserve all orders."
  },
  {
    id: "tech-db-02", mod: "tech-db", diff: "Easy", pyq: true,
    q: "Which constraint is enforced by a PRIMARY KEY?",
    opts: ["Values may repeat as long as they are not NULL.", "Values must be unique and NOT NULL, uniquely identifying each row.", "It can only be defined on a VARCHAR column.", "It automatically encrypts the column."],
    ans: 1,
    exp: "A primary key = unique + non-null (in standard SQL; most engines also require NOT NULL for PK columns). It is usually backed by a unique index. A table has at most one primary key (which may be composite).",
    trap: "UNIQUE allows NULLs in many engines (and multiple NULLs vary by DB); PK does not. Foreign keys enforce referential integrity, not row identity."
  },
  {
    id: "tech-db-03", mod: "tech-db", diff: "Easy", pyq: true,
    q: "A read-heavy orders table is slow on `WHERE customer_id = ?`. You add an index. Which trade-off should you expect?",
    opts: ["Reads get faster, but inserts/updates/deletes become slower and the index uses extra storage.", "All operations become faster with no cost.", "Writes get faster, but reads slow down.", "The database no longer needs backups."],
    ans: 0,
    exp: "Indexes speed lookups/joins/ordering but must be maintained on every write and stored on disk/in memory. Over-indexing hurts write throughput and cache efficiency. Choose indexes based on actual queries and check execution plans.",
    trap: "An index on a low-selectivity column (e.g., boolean) may never be used. Composite indexes follow the leftmost-prefix rule."
  },
  {
    id: "tech-db-04", mod: "tech-db", diff: "Easy", pyq: true,
    q: "You need departments whose average salary exceeds 80,000. Where does the condition on AVG(salary) belong?",
    opts: ["In WHERE before GROUP BY", "In HAVING after GROUP BY", "In ORDER BY only", "In the FROM clause"],
    ans: 1,
    exp: "WHERE filters individual rows before grouping and cannot contain aggregate functions. GROUP BY dept_id forms groups; HAVING AVG(salary) > 80000 filters those groups after aggregation.",
    trap: "To filter individual rows by salary (e.g., salary > 50000) before averaging, use WHERE; to filter the computed average, use HAVING."
  },
  {
    id: "tech-db-05", mod: "tech-db", diff: "Medium", pyq: true,
    q: "A table has 10 employees; 3 have NULL in manager_id. What does `SELECT COUNT(*), COUNT(manager_id) FROM employees;` return?",
    opts: ["10 and 10", "10 and 7", "7 and 10", "7 and 7"],
    ans: 1,
    exp: "COUNT(*) counts rows regardless of NULLs → 10. COUNT(column) counts non-NULL values in that column → 7. Use COUNT(*) for row counts; use COUNT(col) intentionally for non-null counts.",
    trap: "AVG(col) and SUM(col) also ignore NULLs. `col = NULL` is never true — use `col IS NULL`."
  },
  {
    id: "tech-db-06", mod: "tech-db", diff: "Medium", pyq: true,
    q: "You want employees whose salary is greater than the average salary of their own department. Which SQL is correct?",
    opts: ["SELECT * FROM employees WHERE salary > AVG(salary) GROUP BY dept_id;", "SELECT e.* FROM employees e JOIN (SELECT dept_id, AVG(salary) AS avg_sal FROM employees GROUP BY dept_id) d ON e.dept_id = d.dept_id WHERE e.salary > d.avg_sal;", "SELECT * FROM employees ORDER BY dept_id HAVING salary > AVG(salary);", "SELECT dept_id, AVG(salary) FROM employees WHERE salary > salary;"],
    ans: 1,
    exp: "Compare each employee’s salary with a per-department aggregate. Either a derived table/CTE grouped by dept_id joined back, or a window function: `SELECT * FROM (SELECT e.*, AVG(salary) OVER (PARTITION BY dept_id) avg_sal FROM employees e) t WHERE salary > avg_sal;`.",
    trap: "Aggregating in the same SELECT without GROUP BY/window yields one row for the whole table, and WHERE cannot hold AVG directly."
  },
  {
    id: "tech-db-07", mod: "tech-db", diff: "Medium", pyq: true,
    q: "You need the second highest salary, with ties counted once (salaries 9000, 9000, 8000, 7000 → answer 8000). Which approach handles this correctly?",
    opts: ["Use DISTINCT salaries sorted descending with LIMIT 1 OFFSET 1, or DENSE_RANK() = 2 in a subquery/CTE", "SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1 (without DISTINCT)", "Filter WHERE RANK() = 2 using RANK() OVER (ORDER BY salary DESC)", "SELECT AVG(salary) FROM employees"],
    ans: 0,
    exp: "DENSE_RANK gives 9000 → rank 1, 8000 → rank 2 (no gaps regardless of duplicates). Alternatively DISTINCT salaries sorted descending with LIMIT 1 OFFSET 1 returns 8000. Without DISTINCT, OFFSET 1 returns 9000 again; RANK() gives 9000→1 and 8000→3, so no row has rank 2; AVG is unrelated.",
    trap: "Reported SQL questions often probe RANK vs DENSE_RANK ties. RANK would give 9000→1, 8000→3; DENSE_RANK → 8000→2."
  },
  {
    id: "tech-db-08", mod: "tech-db", diff: "Easy", pyq: true,
    q: "You want to delete all rows from a large table quickly while keeping the table structure for future inserts. Which command fits best?",
    opts: ["DROP TABLE", "TRUNCATE TABLE", "ALTER TABLE DROP COLUMN", "UPDATE table SET id = NULL"],
    ans: 1,
    exp: "TRUNCATE removes all rows efficiently (typically deallocates pages, minimal logging, resets identity in many engines) and keeps the table definition. DELETE removes rows one by one with WHERE support and triggers/logging; DROP removes the table itself.",
    trap: "TRUNCATE cannot be filtered with WHERE and may be restricted by foreign-key references/transaction semantics. It is DDL and often not rollback-friendly — use carefully."
  },
  {
    id: "tech-db-09", mod: "tech-db", diff: "Easy", pyq: false,
    q: "A transaction commits, and immediately afterwards the database server loses power. After restart, the committed change is still present. Which ACID property is this?",
    opts: ["Atomicity", "Consistency", "Isolation", "Durability"],
    ans: 3,
    exp: "Durability guarantees committed transactions survive crashes (usually write-ahead logging/fsync). Atomicity = all-or-nothing; Consistency = valid state/constraints; Isolation = concurrent transactions do not interfere.",
    trap: "A crash mid-transaction (before commit) is rolled back thanks to atomicity/undo logging; durability applies to committed work."
  },
  {
    id: "tech-db-10", mod: "tech-db", diff: "Medium", pyq: true,
    q: "A table EMP(emp_id PK, dept_id, dept_location) has dept_location determined by dept_id, not by the whole key emp_id. Which normal form does this violate?",
    opts: ["1NF only", "2NF only", "3NF (transitive dependency: emp_id → dept_id → dept_location)", "No normal form — it is already BCNF"],
    ans: 2,
    exp: "Assuming atomic columns (1NF) and emp_id is a single-column PK (so no partial dependency on part of a composite key → 2NF), dept_location depends on non-key dept_id, which depends on emp_id: a transitive dependency. 3NF removes it by storing dept_location in a DEPT(dept_id, location) table.",
    trap: "If the PK were composite (emp_id, dept_id) with dept_location dependent only on dept_id, that would be a partial dependency → 2NF violation."
  },
  {
    id: "tech-db-11", mod: "tech-db", diff: "Medium", pyq: true,
    q: "A composite index is created on orders(dept_id, salary). Which query is most likely to use it efficiently?",
    opts: ["SELECT * FROM orders WHERE salary > 60000", "SELECT * FROM orders WHERE dept_id = 5 AND salary > 60000", "SELECT * FROM orders WHERE salary + 0 = 60000", "SELECT * FROM orders WHERE dept_id * 2 = 10"],
    ans: 1,
    exp: "B-tree composite indexes follow the leftmost prefix: equality on the leading column (dept_id) then a range on the next (salary) is ideal. A predicate on salary alone cannot seek the index; wrapping columns in functions/arithmetic prevents normal index use.",
    trap: "Column order in the composite index matters, not the order of predicates in WHERE. (dept_id, salary) and (salary, dept_id) serve different queries."
  },
  {
    id: "tech-db-12", mod: "tech-db", diff: "Medium", pyq: true,
    q: "A page lists 100 posts. For each post, the ORM runs one extra query to fetch its author, causing 101 queries and slow loading. What is this called and how do you fix it?",
    opts: ["N+1 query problem; use a JOIN, eager loading/prefetch (e.g., include/select_related) or a single batched IN query for the authors", "Deadlock; add more indexes on posts", "Normalization; split the author table further", "Cache stampede; disable the ORM logging"],
    ans: 0,
    exp: "One query for the parent list + N queries for associations = N+1. Eager-load the relation in one JOIN or a batched `WHERE author_id IN (...)` query. Check SQL logs/query counts and paginate the base list.",
    trap: "Lazy loading is fine when the relation is rarely used; N+1 hurts when each parent needs the association."
  },
  {
    id: "tech-db-13", mod: "tech-db", diff: "Medium", pyq: true,
    q: "The employees table has (emp_id, name, salary, manager_id) where manager_id references emp_id. Which query lists employees earning more than their own manager?",
    opts: ["SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;", "SELECT e.name FROM employees e JOIN employees m ON e.emp_id = m.emp_id WHERE e.salary > m.salary;", "SELECT name FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);", "SELECT e.name FROM employees e CROSS JOIN departments d WHERE e.salary > d.budget;"],
    ans: 0,
    exp: "A self-join aliases the same table as e (employee) and m (manager), joining e.manager_id to m.emp_id, then compares salaries. Employees with NULL manager_id drop out of the inner join (as expected).",
    trap: "Joining e.emp_id = m.emp_id compares each row with itself. Use aliases to keep the two roles straight."
  },

  /* ---------------- OOP & C++ ---------------- */
  {
    id: "tech-oop-01", mod: "tech-oop", diff: "Easy", pyq: true,
    q: "A BankAccount class keeps `balance` private and exposes `deposit()`/`withdraw()` methods that validate amounts and update the balance. Which pillar does this best demonstrate?",
    opts: ["Encapsulation", "Inheritance", "Method overloading", "Polymorphism through templates"],
    ans: 0,
    exp: "Encapsulation bundles state (balance) with behaviour and hides state behind a controlled interface that enforces invariants (no negative deposits, no overdraft unless allowed). Abstraction hides implementation details; inheritance reuses/extends a class; polymorphism gives one interface many forms.",
    trap: "Simply making fields private without meaningful invariants is data hiding, not a full encapsulation design."
  },
  {
    id: "tech-oop-02", mod: "tech-oop", diff: "Medium", pyq: true,
    q: "What does this program print?\n\nstruct Base { void show() { cout << \"Base\"; } };\nstruct Derived : Base { void show() { cout << \"Derived\"; } };\nBase* p = new Derived();\np->show();",
    opts: ["Base", "Derived", "Compilation error", "Undefined behaviour"],
    ans: 0,
    exp: "Without `virtual` in the base class, show() is resolved at compile time from the pointer’s static type (Base*), so Base::show() runs. Add `virtual void show()` in Base to get Derived via runtime dispatch.",
    trap: "Overriding without virtual is name hiding, not runtime polymorphism. Use `override` in C++11+ to catch signature mistakes."
  },
  {
    id: "tech-oop-03", mod: "tech-oop", diff: "Easy", pyq: true,
    q: "In C++, a class declares `virtual void draw() = 0;` and has no implementation for draw. Which statement is true?",
    opts: ["The class is abstract and cannot be instantiated directly; concrete derived classes must implement draw().", "The class can be instantiated, and draw() simply does nothing.", "The compiler automatically generates draw() using cout.", "Only structs can have pure virtual functions."],
    ans: 0,
    exp: "`= 0` makes draw() a pure virtual function, so the class is abstract. Pointers/references to it are allowed, but instantiation requires a derived class that overrides all pure virtual functions. Functions that want to force an interface use this.",
    trap: "An abstract class may still have data members, constructors and implemented methods — only pure virtuals make it abstract."
  },
  {
    id: "tech-oop-04", mod: "tech-oop", diff: "Medium", pyq: true,
    q: "A class Base has virtual functions and a non-virtual destructor. A Derived object is created with `new` and deleted through a `Base*`. What is the main problem?",
    opts: ["Nothing — the derived destructor always runs.", "Undefined behaviour: only Base’s destructor is called; Derived’s resources (memory, file handles) may leak.", "The compiler automatically makes the destructor virtual if a class has virtual functions.", "The object becomes abstract."],
    ans: 1,
    exp: "Deleting through a base pointer with a non-virtual destructor is undefined behaviour; the derived destructor is not dispatched, so derived cleanup can be skipped. Polymorphic base classes should declare `virtual ~Base() = default;`.",
    trap: "Making a destructor virtual is about correct destruction, not about allowing derived classes to have destructors."
  },
  {
    id: "tech-oop-05", mod: "tech-oop", diff: "Medium", pyq: true,
    q: "What is the output?\n\nstruct B { B(){cout<<\"B\";} virtual ~B(){cout<<\"b\";} };\nstruct D : B { D(){cout<<\"D\";} ~D(){cout<<\"d\";} };\nint main(){ B* p = new D(); delete p; }",
    opts: ["BDdb", "BDBd", "DBbd", "BDbd"],
    ans: 0,
    exp: "Construction: base first, then derived → B D. Destruction through virtual destructor: derived first, then base → d b. Total: BDdb.",
    trap: "If ~B were not virtual, the output would be only Bb or undefined behaviour — the derived destructor wouldn’t be called."
  },
  {
    id: "tech-oop-06", mod: "tech-oop", diff: "Easy", pyq: false,
    q: "A class defines `int add(int a, int b)` and `double add(double a, double b)`. Which statement is correct?",
    opts: ["This is function overriding resolved at runtime via a vtable.", "This is function overloading resolved at compile time based on argument types.", "This is illegal because two functions cannot share a name in C++.", "This is encapsulation."],
    ans: 1,
    exp: "Same name, different parameter lists, same scope = overloading, resolved at compile time by the static argument types. Overriding requires inheritance + virtual + identical signature and is resolved at runtime.",
    trap: "Changing only the return type is NOT valid overloading in C++/Java; the parameter list must differ."
  },
  {
    id: "tech-oop-07", mod: "tech-oop", diff: "Medium", pyq: false,
    q: "In Java, two classes need the same fields (id, createdAt), a shared audit helper method, and each must implement its own process() method. Which design is most suitable?",
    opts: ["An interface with fields and implemented methods", "An abstract class with the shared fields/helper and an abstract process() method", "A final concrete class with empty process()", "Four unrelated classes with duplicated code"],
    ans: 1,
    exp: "Abstract classes can hold instance fields, constructors and shared implemented methods while declaring an abstract method subclasses must implement. Interfaces describe a contract (constants, default/static methods, abstract methods) but cannot hold per-object state like id/createdAt.",
    trap: "Prefer interfaces for capability contracts and abstract classes for shared partial implementation/state. Composition may be better still if the shared state is really a separate responsibility."
  },

  /* ---------------- NETWORKS, APIS & HTTP ---------------- */
  {
    id: "tech-net-01", mod: "tech-net", diff: "Easy", pyq: false,
    q: "Before a browser connects to `https://api.example.com`, it resolves the hostname to an IP address. Which system does this?",
    opts: ["DNS", "DHCP only", "TLS", "HTTP 301"],
    ans: 0,
    exp: "DNS (Domain Name System) maps hostnames to IP addresses through recursive resolvers and cached records. TLS then secures the connection/handshake; HTTP carries the request/response; DHCP assigns local network configuration.",
    trap: "DNS is usually over UDP port 53 (with TCP fallback for large responses/zone transfers) and can be cached at browser, OS and resolver levels."
  },
  {
    id: "tech-net-02", mod: "tech-net", diff: "Medium", pyq: true,
    q: "A client sends `PUT /accounts/42` with `version: 7` in the body, but another user has already updated the account to version 8. The server rejects the request because the client’s state is stale. Which status code is most appropriate?",
    opts: ["200 OK", "401 Unauthorized", "409 Conflict", "502 Bad Gateway"],
    ans: 2,
    exp: "The request is well-formed and authenticated, but it conflicts with the current state/version of the resource (optimistic concurrency failure). 409 Conflict signals that; the client should re-fetch and retry. (If the client used an `If-Match` precondition header specifically, 412 Precondition Failed is the precise choice — but 409 is the standard state-conflict answer.)",
    trap: "409 is not just for duplicate usernames; state/version collisions are a core meaning. 401 is about missing/bad authentication."
  },
  {
    id: "tech-net-03", mod: "tech-net", diff: "Easy", pyq: true,
    q: "A user is logged in with a valid session but tries to open an admin-only endpoint as a normal user. Which response is most accurate?",
    opts: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "302 Found"],
    ans: 1,
    exp: "401 means authentication is missing or invalid (“who are you?”). 403 means the server understood the identity but refuses access (“I know you, but you may not do this”). 404 hides existence; 302 redirects.",
    trap: "Names are confusing: 401 is ‘Unauthorized’ but is really about authentication. 403 is about authorization/permission."
  },
  {
    id: "tech-net-04", mod: "tech-net", diff: "Medium", pyq: true,
    q: "An API lets a client replace an entire user profile resource at a known URL and safely retry the request if the network times out. Which method fits best?",
    opts: ["POST /users", "PUT /users/42 with the complete representation", "PATCH /users/42 with one field", "GET /users/42"],
    ans: 1,
    exp: "PUT replaces the resource at a known URI and is idempotent: repeating the same request yields the same state. POST to a collection usually creates a new resource each time; PATCH is a partial update and not necessarily idempotent; GET must not modify state.",
    trap: "PUT replaces the whole resource (omitted fields may be reset); PATCH updates only supplied fields."
  },
  {
    id: "tech-net-05", mod: "tech-net", diff: "Medium", pyq: true,
    q: "A mobile app times out waiting for `POST /orders`, retries automatically, and sometimes creates duplicate orders. What is the standard fix?",
    opts: ["Switch the endpoint to GET so it can be retried.", "Require a client-generated Idempotency-Key per order attempt; store the key and result server-side with a uniqueness constraint, and return the original result on retries.", "Increase the client timeout and remove all retries only for some users.", "Return 200 OK before saving the order to make it faster."],
    ans: 1,
    exp: "The client may not know whether the first request succeeded. An idempotency key lets the server recognise retries of the same logical operation and avoid duplicate side effects. Combine with a unique DB constraint, request hash and stored response.",
    trap: "Retries are not safe just because the request ‘looks the same’ — POST creates a new resource unless the server implements idempotency."
  },
  {
    id: "tech-net-06", mod: "tech-net", diff: "Medium", pyq: true,
    q: "A browser app at `https://app.example.com` calls `fetch('https://api.other.com/data')`, but the console blocks reading the response with a CORS error, although the API works in Postman. What is the correct fix?",
    opts: ["Rewrite the frontend fetch syntax; CORS is a JavaScript bug.", "Configure the API server to send appropriate Access-Control-Allow-Origin (and related) headers and handle OPTIONS preflight for the app’s origin; proxy through the same origin if needed.", "Disable HTTPS on the frontend.", "Ask users to clear localStorage."],
    ans: 1,
    exp: "CORS is enforced by the browser; the server must permit the origin, methods and headers. Postman/curl don’t enforce browser same-origin policy. If you don’t control the API, call it via a same-origin backend proxy.",
    trap: "`Access-Control-Allow-Origin: *` with credentials is invalid; you must echo a specific allowed origin and set Allow-Credentials appropriately."
  },
  {
    id: "tech-net-07", mod: "tech-net", diff: "Easy", pyq: false,
    q: "What security properties does HTTPS (HTTP over TLS) provide?",
    opts: ["Encryption, integrity and server authentication of the transport; it does not by itself prevent SQL injection or fix broken app authorization.", "Automatic input validation and protection from XSS.", "Guaranteed business-logic correctness.", "Database encryption at rest."],
    ans: 0,
    exp: "TLS protects data in transit from eavesdropping/tampering and authenticates the server via its certificate. Application-layer vulnerabilities (SQLi, XSS, IDOR/broken access control, CSRF) still need input handling, authorization and secure coding.",
    trap: "HTTPS protects the pipe, not the code running behind it."
  },
  {
    id: "tech-net-08", mod: "tech-net", diff: "Easy", pyq: false,
    q: "A real-time multiplayer game and voice call can tolerate occasional dropped packets but need low latency; a bank file upload must arrive complete and in order. Which transport choice fits each?",
    opts: ["TCP for both", "UDP for the game/voice and TCP for the file upload", "UDP for both", "HTTP for the game/voice and UDP for the file upload"],
    ans: 1,
    exp: "UDP is connectionless and does not retransmit/order packets, so it avoids head-of-line delays for time-sensitive media/games. TCP provides reliable, ordered delivery and retransmission, suitable for file transfer. (QUIC/HTTP3 builds reliability selectively over UDP, but the classic mapping is UDP for real-time, TCP for reliable transfer.)",
    trap: "DNS, DHCP, VoIP and games commonly use UDP; HTTP/1.1–2, SMTP, SSH and file transfer use TCP."
  },

  /* ---------------- MODERN ENGINEERING ---------------- */
  {
    id: "tech-mod-01", mod: "tech-modern", diff: "Easy", pyq: true,
    q: "Which statement best describes what a Docker container provides?",
    opts: ["A full virtual machine with its own guest OS kernel", "A portable unit packaging application code with its dependencies that shares the host OS kernel and is isolated via namespaces/cgroups", "A hardware security module", "A cloud database service"],
    ans: 1,
    exp: "Containers package an app + libraries/config and run as isolated processes sharing the host kernel. They start fast and are portable across environments. VMs virtualise hardware and include a full guest OS.",
    trap: "Containers improve packaging/isolation but don’t guarantee zero vulnerabilities; a kernel exploit can affect the host."
  },
  {
    id: "tech-mod-02", mod: "tech-modern", diff: "Medium", pyq: true,
    q: "Why is `git rebase` risky on a shared public branch like `main` that teammates have pulled?",
    opts: ["It deletes the repository from the server.", "It rewrites commit hashes/history; everyone else’s branch diverges and they must force-push or re-sync, causing confusion and lost work.", "It automatically merges every open pull request.", "It converts Git into a centralised-only system."],
    ans: 1,
    exp: "Rebase recreates commits on a new base, changing their hashes. Rewriting shared history breaks others’ clones. Use merge (or squash merge) on shared branches; rebase your own private feature branch before opening/updating a PR when team policy allows.",
    trap: "Rebase gives a linear history on feature branches; the danger is rewriting commits others depend on."
  },
  {
    id: "tech-mod-03", mod: "tech-modern", diff: "Easy", pyq: true,
    q: "A bad commit was already pushed to shared `main`. Which command safely undoes its changes without rewriting shared history?",
    opts: ["git reset --hard HEAD~1 followed by force-push", "git revert <commit> (creates a new commit that inverses the bad one)", "git clean -fd", "Delete the main branch and recreate it from your laptop"],
    ans: 1,
    exp: "git revert adds a new commit applying the inverse diff — teammates can pull normally, history is preserved, and auditability remains. reset --hard + force-push rewrites shared history and can destroy others’ commits.",
    trap: "If a secret was committed, reverting is not enough: revoke/rotate the secret immediately and purge it from history with the team’s incident process."
  },
  {
    id: "tech-mod-04", mod: "tech-modern", diff: "Medium", pyq: true,
    q: "CI takes 23 minutes: build 2 min, tests 19 min, deploy 2 min. Which is the best first improvement?",
    opts: ["Increase test timeouts and keep the pipeline as is.", "Measure slow tests and parallelise/shard the suite, cache dependencies, and run only impacted tests on PRs while keeping a full nightly run; preserve quality gates.", "Skip deploy checks and alerts to save 2 minutes.", "Delete slow tests permanently."],
    ans: 1,
    exp: "The test stage is 83% of the pipeline time. Parallelisation/sharding, caching, removing redundant sleeps and impacted-test selection attack the bottleneck while keeping coverage. Skipping gates trades speed for risk.",
    trap: "Flaky retries and more powerful runners might help, but first profile where the 19 minutes goes — often a few slow integration tests or serial execution."
  },
  {
    id: "tech-mod-05", mod: "tech-modern", diff: "Medium", pyq: false,
    q: "Two transactions each hold a lock the other needs and wait forever. Which is the most practical prevention?",
    opts: ["Acquire locks in a consistent global order, keep transactions short, and use lock timeouts/deadlock detection with retry.", "Add more indexes to every table.", "Disable transactions for all writes.", "Sleep longer before each query."],
    ans: 0,
    exp: "Deadlocks occur with circular wait. Consistent lock ordering prevents cycles; short transactions reduce contention; timeouts and DB deadlock detection with bounded retry recover when one occurs.",
    trap: "A deadlock is not the same as a race condition (lost updates) or starvation; the fix is about ordering/wait management."
  },
  {
    id: "tech-mod-06", mod: "tech-modern", diff: "Easy", pyq: true,
    q: "Two threads execute `counter++` 100,000 times each on a shared int counter with no synchronization. The final value is often less than 200,000. What is the bug and the fix?",
    opts: ["Memory leak; free the threads after use.", "Race condition: ++ is a non-atomic read-modify-write; protect it with a mutex or use std::atomic<int> / AtomicInteger.", "Stack overflow; increase the recursion limit.", "SQL injection; use prepared statements."],
    ans: 1,
    exp: "Two threads can read the same old value before either writes, losing an increment. A mutex serialises the critical section; an atomic fetch-add performs the operation indivisibly. Long-term, prefer immutable/thread-confined state or higher-level concurrency.",
    trap: "volatile (Java) or volatile (C++) does not make ++ atomic; it only affects visibility/ordering."
  },
  {
    id: "tech-mod-07", mod: "tech-modern", diff: "Medium", pyq: true,
    q: "A downstream service slows down, and client retries immediately in a tight loop make the outage worse. Which combination best addresses this?",
    opts: ["Retry every 10 ms forever on every layer.", "Bounded retries with exponential backoff and jitter, request timeouts/deadlines, and a circuit breaker that fails fast when the dependency is unhealthy.", "Remove all monitoring so retries are not visible.", "Increase thread pool size without limit."],
    ans: 1,
    exp: "Backoff with jitter spreads retry load and avoids synchronised thundering herds; timeouts release resources; circuit breakers stop calls during failure and allow controlled recovery. Only retry idempotent operations or use idempotency keys.",
    trap: "Retries amplify load. Cap total attempts and total request deadline across the whole call chain, not per layer independently."
  },
  {
    id: "tech-mod-08", mod: "tech-modern", diff: "Easy", pyq: false,
    q: "A team wants to rent virtual machines, networking and storage from a cloud provider while still managing the guest OS, runtime and application itself. Which service model fits?",
    opts: ["IaaS", "PaaS", "SaaS", "FaaS only"],
    ans: 0,
    exp: "IaaS provides compute/storage/network infrastructure; the customer manages OS, middleware, runtime, app and data. PaaS manages the OS/runtime (you deploy code); SaaS delivers a finished app; FaaS runs individual functions.",
    trap: "Auto-scaling, load balancers and managed databases exist across cloud models; match the model by who manages the OS/runtime."
  },
  {
    id: "tech-mod-09", mod: "tech-modern", diff: "Medium", pyq: false,
    q: "A developer accidentally commits an AWS secret key to a public GitHub repository, then deletes the file in a new commit. What is the correct response?",
    opts: ["Rename the key variable and continue; deleting the file is enough.", "Immediately revoke/rotate the exposed key, audit usage for abuse, move secrets to a secret manager/env vars, purge history with the incident process, and add secret scanning/pre-commit checks.", "Wait for GitHub to delete the repository automatically.", "Make the repository private; the key is then safe."],
    ans: 1,
    exp: "Once pushed, a secret must be treated as compromised — bots scan public repos within seconds and forks/caches retain history. Revoke/rotate first, then clean history and add prevention. Deleting the file in a later commit leaves the key in earlier commits.",
    trap: "Rewriting history does not undo copies already cloned or scraped; rotation is the only reliable containment."
  },
  {
    id: "tech-mod-10", mod: "tech-modern", diff: "Medium", pyq: false,
    q: "Users see stale profile data after an update. The app uses a cache with a 24-hour TTL and does not invalidate on write. What is the best fix?",
    opts: ["Disable the database and read only from cache.", "Write through/update or invalidate the affected cache key after a successful DB commit, and use a sensible TTL/versioned keys; verify consistency requirements before choosing.", "Increase TTL to 7 days so stale data is cached longer.", "Store the cache inside the browser only."],
    ans: 1,
    exp: "Caching adds a second copy of data; writes must update/invalidate it (write-through, write-invalidate, or versioned cache keys) and TTLs bound staleness. Use cache-aside with delete-on-write after commit + TTL as a common default.",
    trap: "Invalidate/update after commit (not before) to avoid caching uncommitted or re-populating old data during a race."
  }
];
