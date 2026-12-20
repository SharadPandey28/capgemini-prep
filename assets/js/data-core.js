/* Exceller/27 Prep Lab — core data (pattern, plan, concepts, PYQ vault, labs, interview, sources) */
window.CG_CORE = {
  meta: {
    title: "Exceller/27 Prep Lab",
    updated: "20 Dec 2026",
    disclaimer: "Independent, candidate-built preparation hub. Not affiliated with, endorsed by, or connected to Capgemini. Question counts, timings and package bands vary by college, slot and track — your Superset/college instructions are final."
  },

  modules: {
    ai: [
      { id: "ai-found", name: "AI Foundations & Generative AI", short: "Foundations", color: "#0f9d8a", desc: "Foundation models, LLMs, tokens, embeddings, sampling, context windows, hallucination, limits." },
      { id: "ai-prompt", name: "Prompt Engineering & AI Productivity", short: "Prompting", color: "#e58a2b", desc: "Structure, context, examples, output contracts, iteration, token discipline." },
      { id: "ai-systems", name: "RAG, Embeddings & Agentic AI", short: "RAG & Agents", color: "#5b6ee1", desc: "Retrieval pipelines, chunking, vector search, grounding, tool use, multi-step workflows." },
      { id: "ai-responsible", name: "Responsible AI & Evaluation", short: "Responsible AI", color: "#d4536b", desc: "Bias, privacy, prompt injection, human review, evals, drift, monitoring, safe code." },
      { id: "ai-dev", name: "AI-Assisted Development & Testing", short: "AI Dev & Testing", color: "#7a5bd6", desc: "Coding assistants, test generation, Selenium/Playwright/TypeScript scenarios, flaky tests, code review." }
    ],
    tech: [
      { id: "tech-logic", name: "Programming Logic & Pseudocode", short: "Logic & Pseudocode", color: "#0f9d8a", desc: "Tracing, loops, recursion, pass-by-value, short-circuiting, overflow." },
      { id: "tech-dsa", name: "Data Structures & Algorithms", short: "DSA", color: "#5b6ee1", desc: "Complexity, arrays, strings, hashing, two pointers, stacks, trees, graphs, heaps, DP." },
      { id: "tech-db", name: "DBMS & SQL", short: "DBMS & SQL", color: "#e58a2b", desc: "Joins, grouping, subqueries, keys, indexes, ACID, normalization, query optimization." },
      { id: "tech-oop", name: "OOP & C++ Concepts", short: "OOP", color: "#d4536b", desc: "Pillars, overloading vs overriding, virtual functions, constructors/destructors, abstract classes." },
      { id: "tech-net", name: "Networks, APIs & HTTP", short: "Networks & APIs", color: "#2d8fc9", desc: "DNS, TCP/UDP, TLS, HTTP methods and status codes, idempotency, CORS, REST." },
      { id: "tech-modern", name: "Cloud, Git, DevOps & Security", short: "Modern Engineering", color: "#7a5bd6", desc: "Containers vs VMs, CI/CD, Git recovery, concurrency, retries, cloud models, secrets." }
    ]
  },

  concepts: {
    ai: {
      "ai-found": {
        tagline: "What an LLM actually is — and why it fails confidently.",
        bigIdea: "An LLM learns statistical patterns from massive data and generates one token at a time. It models plausibility, not truth. Everything else — hallucination, context limits, temperature, RAG, verification — follows from that one sentence.",
        know: [
          "AI ⊃ ML ⊃ Deep Learning ⊃ Generative AI. ML learns patterns from data; deep learning uses multi-layer neural networks; GenAI creates new content.",
          "Foundation model: broadly pre-trained, adaptable to many tasks. Base model predicts continuations; instruction-tuned/chat models are trained to follow instructions and refuse unsafe asks.",
          "Tokens are sub-word chunks (~0.75 words each in English). Context window = input + history + output tokens the model can attend to in one call.",
          "Temperature / top-p control sampling randomness. Low temperature = more repeatable; high temperature = more varied, not more truthful.",
          "Embeddings map meaning to vectors; similar meanings land close. Fine-tuning changes stable behaviour/format; RAG supplies fresh knowledge; prompting supplies task instructions.",
          "Hallucination = fluent, confident fabrication (fake API, citation, number). Causes: no truth lookup, gaps/outdated training data, pressure to answer."
        ],
        traps: [
          "“Fine-tune the model whenever a document changes” is almost always wrong — use RAG/index refresh instead.",
          "LLMs cannot count on training memory for exact arithmetic or live facts. Route those to code, SQL or retrieval.",
          "Same prompt → different output is usually sampling, not a broken model or retraining."
        ],
        rules: [
          "Knowledge problem (fresh, private, cited) → RAG. Behaviour/format problem → prompting then fine-tuning. Deterministic computation → normal code/tools.",
          "Verification is a system step: compile, test, cite-check, cross-check — not a polite sentence in the prompt."
        ]
      },
      "ai-prompt": {
        tagline: "A prompt is a spec. Vague spec in, plausible garbage out.",
        bigIdea: "The model cannot guess your hidden constraints. A strong prompt supplies role/context, exact task, input/output contract, constraints, examples when needed, and what to do on ambiguity. Iteration and verification are part of prompting.",
        know: [
          "Zero-shot = no examples; few-shot = 2–5 labelled examples inside the prompt; system prompt = persistent role/rules for the session.",
          "Context setting: give domain, audience, relevant snippets, prior decisions, and constraints (language, length, schema, libraries, complexity target).",
          "Structured output: specify exact schema/format, say what to return on missing data, and validate programmatically. For code, specify function signature, I/O format and language.",
          "Prompt chaining: plan first → confirm approach → generate code → test → paste exact failing input/expected/actual for a minimal fix.",
          "Long unstructured prompts bury key constraints. Headers, numbered requirements and a clear final instruction beat raw length.",
          "Chain-of-thought / ‘explain your approach’ can improve multi-step tasks, but the reasoning can still be wrong. Check the conclusion and test."
        ],
        traps: [
          "Repeating the same failed prompt without new information wastes tokens and time.",
          "‘Write clean code’ is not a constraint. ‘O(N log N), no external libraries, read from stdin, print one integer’ is.",
          "In the AI-Assisted Coding round, asking the assistant to do everything in one vague shot is graded poorly even if the code eventually runs."
        ],
        rules: [
          "Prompt formula: Role + Goal + Input/Output + Constraints + Approach/Data structure + Edge cases + Output format.",
          "If output fails: isolate the exact failing case, state expected vs actual, ask for a minimal patch — do not restart the whole conversation."
        ]
      },
      "ai-systems": {
        tagline: "RAG grounds answers; agents take multi-step actions. Both add failure points.",
        bigIdea: "RAG = retrieve relevant chunks → put them in context → generate with citations. It improves freshness and grounding without retraining, but retrieval quality caps answer quality. Agents add planning, tools and loops; loops need guardrails.",
        know: [
          "RAG pipeline: ingest → chunk → embed → vector index → retrieve top-k (often hybrid keyword + vector) → rerank → generate with citations → evaluate.",
          "Chunking trade-off: too large = diluted context/noise; too small = missing surrounding meaning. Overlap preserves boundary context.",
          "Stale index / ingestion lag is the classic cause of outdated RAG answers after a source update. A model or prompt change is not the first suspect.",
          "Irrelevant retrieval → answer grounded in wrong docs. Fixes: better chunking, metadata filters, hybrid search, query rewriting, reranking, refusal when evidence is insufficient.",
          "Agent loop: plan → choose/use tool → observe result → reflect/refine → stop when goal met. Add max-step limits, retries, timeouts, cost limits and human approval for risky actions.",
          "Context window limits mean you cannot paste a 100-page PDF blindly. Use chunking + retrieval or staged map-reduce summaries.",
          "Prompt injection: untrusted content (web page, email, PDF) can contain instructions. Never give an agent raw access to secrets or destructive tools without allowlists and human gates."
        ],
        traps: [
          "RAG does not guarantee correctness — it reduces hallucination but can retrieve wrong/outdated chunks or be ignored by the model.",
          "Fine-tuning is for stable behaviour/format, not fast-changing facts. RAG is for knowledge.",
          "A chatbot answers one turn; an agent plans and executes steps with tools toward a goal."
        ],
        rules: [
          "If the question mentions citations + changing docs + no retraining → RAG.",
          "If the answer cites a source that does not support the claim → grounding failure; require quotes/citations and validate."
        ]
      },
      "ai-responsible": {
        tagline: "Assume the model can be wrong, biased, leaked or hijacked — design for it.",
        bigIdea: "Responsible AI is engineering discipline: minimise sensitive data, ground and validate outputs, keep humans accountable for high-impact actions, measure quality with representative evals, and monitor after deployment.",
        know: [
          "Privacy: never paste customer PII, credentials or API keys into public LLM tools. Use approved enterprise tools, redact/mask, and check retention/training terms.",
          "Bias: models learn historical imbalances. Audit training/eval data, remove proxy features, test outcomes across groups, keep human review for hiring/credit/medical decisions.",
          "Prompt injection / insecure output handling: treat model output as untrusted input. Validate schemas, encode output, never let an LLM directly concatenate SQL or shell commands with user input.",
          "Human-in-the-loop: humans review/approve high-impact steps. It does not mean typing every line or having no automation.",
          "Evals: a few happy-path examples prove nothing. Use a representative golden set + edge cases + adversarial cases + regression tests; track accuracy, faithfulness, safety and latency.",
          "Post-deployment drift: user mix, policies or data sources change. Monitor failures, feedback, refusals and retrieval freshness; re-index and re-evaluate.",
          "AI-generated code risks: hallucinated packages (slopsquatting), insecure defaults, licence issues, subtle logic bugs, over-broad permissions. Review, pin dependencies, run SAST/tests and least-privilege credentials."
        ],
        traps: [
          "‘Add a warning telling the model not to hallucinate’ is not a mitigation ladder. Ground + validate + human review are.",
          "High confidence / fluent tone is not correctness — same tone for right and wrong answers.",
          "AI does not get held accountable. The team shipping it does."
        ],
        rules: [
          "Safety ladder: minimise data → ground with trusted sources → constrain output → validate/verify → human approval for high impact → monitor.",
          "For generated SQL/file operations: read-only or dry-run first, scope permissions, use transactions/backups, review before execute."
        ]
      },
      "ai-dev": {
        tagline: "How to work with a coding assistant without outsourcing your judgment.",
        bigIdea: "AI coding tools are fast draft generators, not accountable engineers. You own problem framing, approach, review, tests and security. The assessment grades how you steer the assistant — not whether you paste a magic prompt.",
        know: [
          "Understand before prompting: restate input/output, constraints, target complexity, edge cases. Pick the algorithm yourself; use AI to implement, explain or critique.",
          "Token budget (~2000 in reported drives): one compact structured prompt (~300–600 tokens), then targeted follow-ups only for real failures. Always check the selected language and function signature first.",
          "Test generation: AI writes good first drafts, but may assert current buggy behaviour, over-mock, or use brittle selectors. Review assertions and add boundary/negative cases.",
          "UI automation (Selenium/Playwright/TypeScript): prefer role/test-id selectors over layout-coupled XPath/CSS; use explicit waits, not sleeps; run across browsers; isolate test data; avoid shared state.",
          "Cross-platform/browser inconsistencies: timing, rendering, fonts, touch vs mouse, network. Flaky tests should be diagnosed/quarantined, not blindly retried or deleted.",
          "Code review red flags: hard-coded secrets, raw string-built SQL, innerHTML with user input, missing auth checks, swallowed exceptions, unbounded loops/retries, unused/typosquatted dependencies, licence-unclear snippets.",
          "Coverage ≠ correctness: 100% line coverage with weak assertions still ships bugs."
        ],
        traps: [
          "If AI output fails hidden tests, do not rewrite the prompt from scratch. Show exact input, expected output, actual output and the minimal code region.",
          "If a test fails after a code change, never ‘fix’ the test by changing expected output unless the requirement changed.",
          "An AI assistant that ‘looks at the repo’ may find candidate files, not the root cause — verify with your own trace."
        ],
        rules: [
          "AI-assisted coding loop: read problem → choose approach → prompt with spec → inspect code → run both samples + edge cases → patch minimally → submit only what passes.",
          "In the answer, be able to explain every line and its complexity; that is what the interview will probe."
        ]
      }
    },
    tech: {
      "tech-logic": {
        tagline: "Trace, don’t guess. Pseudocode rewards discipline.",
        bigIdea: "Most logic MCQs test careful execution: loop bounds, integer division, short-circuit evaluation, pass-by-value vs reference, recursion depth and overflow. Write small variable tables instead of doing it in your head.",
        know: [
          "for / while: check initialization, condition, update, and whether the update is skipped by continue. Dry-run boundary values 0, 1, n−1, n.",
          "Integer division truncates toward zero in C/C++/Java (20/2 → 10; 5/2 → 2). Modulo with negatives differs from Python.",
          "Short-circuit: `i != 0 && 10 / i > 1` skips the division when i is 0; `&` (non-short-circuit) would not.",
          "Pass-by-value copies primitives/object references; pass-by-reference (C++ `&`) or mutating an object changes the caller’s value.",
          "Recursion needs a shrinking input + reachable base case; otherwise stack overflow. Count the calls, not just the loop.",
          "Fixed-width integers overflow: 32-bit signed int max ~2.1×10^9. Use long long / int64 / BigInteger for large products/sums."
        ],
        traps: [
          "Nested loops with j starting at i do n(n+1)/2 iterations, not n². Read the inner start.",
          "`if (j == 2) break;` breaks only the inner loop — the outer loop continues.",
          "Post-increment `a[i++]` uses old i for indexing, then increments."
        ],
        rules: [
          "Pseudocode: make a table of iteration → variables → output. If recursion, draw the call tree for n=4 or 5.",
          "If code uses multiplication/addition repeatedly, check the declared type before doing arithmetic."
        ]
      },
      "tech-dsa": {
        tagline: "Recognise the pattern, name the data structure, state the complexity.",
        bigIdea: "For MCQs and coding rounds, the highest-yield patterns are frequency maps, two pointers, sliding window, stacks for next-greater/valid-parentheses, BFS/DFS on grids/graphs, sorting + intervals, and prefix/suffix products. Match pattern to constraints.",
        know: [
          "Complexities: hash lookup O(1) average; binary search O(log n) on sorted data; balanced BST O(log n); heap push/pop O(log n); BFS/DFS O(V+E); sort O(n log n).",
          "Binary search needs sorted (or monotonic-predicate) data; use `mid = lo + (hi - lo)/2` to avoid overflow; be precise about inclusive vs exclusive bounds.",
          "BFS (queue) = shortest path in an unweighted graph/grid by edge count. DFS (stack/recursion) = reachability, components, backtracking. Dijkstra requires non-negative weights; use a min-heap.",
          "Quicksort average O(n log n), worst O(n²) with repeatedly unbalanced pivots; merge sort always O(n log n) but uses O(n) extra space.",
          "Inorder traversal of a BST yields sorted order. A heap gives min/max at root but is not fully sorted.",
          "Sliding window works when the property is monotonic under window shrink/grow (e.g., longest substring without repeats, sum ≥ target with positives).",
          "Monotonic stack solves next greater/smaller element and largest rectangle in O(n); equal values pop/keep according to strict vs non-strict requirement.",
          "Top K frequent: frequency map + min-heap of size k = O(n log k), or bucket sort = O(n).",
          "Prefix/suffix products solve Product of Array Except Self in O(n) without division and without extra division-by-zero issues.",
          "DP needs overlapping subproblems + optimal substructure. Define state, transition, base case, and iteration order; memoisation is top-down, tabulation is bottom-up."
        ],
        traps: [
          "Hash map O(1) is average; worst-case adversarial collisions O(n).",
          "Arrays are not always sorted — binary search on unsorted data is wrong unless a monotonic predicate exists.",
          "Dijkstra with negative edges fails; use Bellman-Ford (or SPFA without worst-case guarantees)."
        ],
        rules: [
          "Constraints hint: n ≤ 20 → exponential/backtracking; n ≤ 2000 → O(n²); n ≤ 2×10^5 → O(n log n) or O(n); huge values → use 64-bit.",
          "If asked ‘must be true’ after code, test the smallest counterexample first."
        ]
      },
      "tech-db": {
        tagline: "SQL is applied logic. Know what each clause does to rows and groups.",
        bigIdea: "The reported technical MCQs lean heavily on DBMS/SQL: joins, indexing, ranking and query optimization. For coding answers, be fluent in WHERE vs HAVING, outer joins, subqueries/CTEs, window functions and composite-index order.",
        know: [
          "Logical order: FROM/JOIN → WHERE (filters rows) → GROUP BY → HAVING (filters groups) → SELECT → ORDER BY → LIMIT. You cannot use an aggregate in WHERE; use HAVING or a subquery.",
          "INNER JOIN returns matches only. LEFT JOIN returns all left rows + NULLs for missing right side. Find unmatched rows with `WHERE right.id IS NULL`.",
          "Primary key = unique + NOT NULL per table. Foreign key enforces referential integrity. UNIQUE allows NULLs (in most engines) and a table can have multiple UNIQUE constraints.",
          "Index: speeds reads/lookups/joins/order by; costs write speed, memory/disk, maintenance. Composite index (a, b, c) helps predicates on a, (a,b), (a,b,c) — not b alone (leftmost prefix).",
          "Query optimization: check EXPLAIN/execution plan, avoid SELECT *, avoid functions on indexed columns in WHERE, fix N+1 queries, add covering/composite indexes, paginate keyset-style for large offsets.",
          "NULL: `col = NULL` is unknown; use `IS NULL`. COUNT(col) ignores NULLs; COUNT(*) counts rows. NOT IN with NULLs returns no rows — use NOT EXISTS.",
          "DELETE is DML, row-by-row, can be rolled back and triggers fire; TRUNCATE is DDL, removes all rows quickly, resets auto-increment in many engines; DROP removes the table structure.",
          "ACID: Atomicity (all-or-nothing), Consistency (valid state/constraints), Isolation (concurrent transactions don’t corrupt each other), Durability (committed survives crash).",
          "Normalization: 1NF atomic values; 2NF remove partial dependencies on part of a composite key; 3NF remove transitive dependencies (non-key → non-key). Denormalize deliberately for read performance.",
          "Ranking: ROW_NUMBER (unique, arbitrary ties), RANK (same rank then gap), DENSE_RANK (same rank, no gap). For nth highest salary, DENSE_RANK = n handles ties."
        ],
        traps: [
          "LEFT JOIN with a right-table filter in WHERE behaves like an INNER JOIN unless the filter allows NULLs or is in the ON clause.",
          "Adding an index on every column slows writes and can be unused. Index the predicates/joins you actually run.",
          "`WHERE salary > AVG(salary)` is invalid — aggregate cannot be used like that in WHERE."
        ],
        rules: [
          "‘All X even if no matching Y’ → LEFT JOIN (or RIGHT depending on direction). ‘No matching Y’ → LEFT JOIN … WHERE y.key IS NULL.",
          "‘Filter groups after COUNT/SUM/AVG’ → HAVING. ‘Filter rows before grouping’ → WHERE."
        ]
      },
      "tech-oop": {
        tagline: "The C++/OOP questions candidates actually reported.",
        bigIdea: "Know the four pillars with examples, and be able to trace constructors/destructors and virtual dispatch. In C++, virtual functions give runtime polymorphism through a base pointer/reference; a virtual destructor is required when deleting derived objects via a base pointer.",
        know: [
          "Encapsulation: bundle data + methods, hide invariants behind a public interface. Abstraction: expose essential behaviour, hide implementation. Inheritance: is-a reuse/extend. Polymorphism: one interface, many forms.",
          "Compile-time polymorphism: function/operator overloading and templates. Runtime polymorphism: virtual functions overridden in derived classes, called through base pointer/reference.",
          "Overloading = same name, different parameter list, resolved at compile time. Overriding = same signature in derived class with `virtual` in base, resolved at runtime.",
          "Constructors run base → derived; destructors run derived → base. A base class with virtual functions should have a virtual destructor.",
          "Abstract class: has at least one pure virtual function (`virtual void f() = 0;`), cannot be instantiated. Interface-like contract; derived class must implement or stay abstract.",
          "Composition (has-a) is often safer than inheritance when you only need to reuse behaviour; it reduces tight coupling."
        ],
        traps: [
          "`Base* p = new Derived(); p->show();` calls Base::show only if show is not virtual (or not overridden properly).",
          "Deleting Derived through Base* without `virtual ~Base()` is undefined behaviour; Derived destructor may not run.",
          "Default argument values are resolved statically by the pointer/reference type, not dynamically."
        ],
        rules: [
          "If a question shows a base-class pointer/reference calling an overridden method → ask ‘is it virtual?’.",
          "If a question deletes through a base pointer → check for `virtual ~Base()` immediately."
        ]
      },
      "tech-net": {
        tagline: "HTTP semantics + the failure scenario behind the status code.",
        bigIdea: "APIs are tested through situations: retries creating duplicates, wrong status codes, CORS, auth failures, caching and idempotency. Learn the method/status semantics and one real example for each.",
        know: [
          "DNS resolves hostnames to IP addresses; HTTPS adds TLS encryption, integrity and server authentication — it does not stop SQL injection or fix authorization.",
          "HTTP methods: GET read (safe, idempotent); POST create/process (not idempotent by default); PUT full replace (idempotent); PATCH partial update (not necessarily idempotent); DELETE remove (idempotent); HEAD metadata; OPTIONS CORS preflight.",
          "Statuses: 2xx success (200 OK, 201 Created, 204 No Content); 3xx redirect (301 permanent, 302 temporary, 304 not modified); 400 bad request, 401 unauthenticated, 403 forbidden/not authorised, 404 not found, 405 method not allowed, 409 conflict/state collision, 422 validation, 429 rate limited; 500 server error, 502 bad gateway, 503 unavailable, 504 gateway timeout.",
          "Retrying a timed-out POST can duplicate orders/payments. Fix with an idempotency key (client-generated unique key stored server-side) or design the operation as naturally idempotent (PUT).",
          "CORS is a browser same-origin protection: the server must send appropriate Access-Control-Allow-* headers (and answer preflight OPTIONS). Front-end code alone cannot bypass it.",
          "TCP: connection-oriented, ordered, reliable (web/HTTP, file transfer, email). UDP: connectionless, lower overhead, no delivery guarantee (real-time games, voice/video, DNS often).",
          "REST: resources identified by URIs, stateless requests, uniform interface, standard HTTP methods/status codes, cacheable where appropriate. Auth via session cookies, API keys, OAuth2/JWT access tokens scoped to permissions.",
          "API key vs token: an API key identifies an app/project and is long-lived; an access token is time-limited, scoped and presented to authorise a user/client action. Neither should be committed to source control."
        ],
        traps: [
          "401 = who are you? (missing/invalid authentication). 403 = I know who you are, but you are not allowed.",
          "PUT is idempotent, POST usually is not. PATCH is partial and only conditionally idempotent.",
          "HTTPS encrypts transport; it does not validate business inputs or enforce role-based access."
        ],
        rules: [
          "Create duplicate on retry → idempotency key. Version conflict → 409 + ETag/If-Match. Browser blocked cross-origin response → server CORS headers.",
          "Real-time loss-tolerant media → UDP; reliable API/file → TCP/TLS/HTTP."
        ]
      },
      "tech-modern": {
        tagline: "The 'modern engineering awareness' layer: containers, CI/CD, Git, concurrency, cloud.",
        bigIdea: "Expect scenario MCQs where one option reduces blast radius or fixes the actual bottleneck. Learn what each tool guarantees, what it costs, and what it does not fix.",
        know: [
          "Container (Docker) packages app + dependencies and shares the host OS kernel — lightweight, portable, isolated processes. A VM includes a full guest OS and needs a hypervisor; stronger isolation, heavier.",
          "Cloud models: IaaS (VMs, storage, networking; you manage OS/runtime), PaaS (provider manages OS/runtime; you deploy app), SaaS (provider runs the whole application). Auto-scaling adds/removes instances with load; load balancers spread traffic; replication improves fault tolerance.",
          "Git: commit = local snapshot; push/pull sync with remote; branch isolates work; merge preserves history; rebase rewrites commits onto a new base (never rebase shared public branches you do not own). `git revert` safely undoes a commit on shared history by adding a new commit; `reset --hard` rewrites local history and discards work.",
          "CI/CD: automate build, test, security scan, deploy. A 19-minute test stage is best fixed by parallelising/sharding, caching dependencies, only running impacted tests per PR, or running full suites nightly — not by skipping alerts or deleting tests.",
          "Concurrency: `count++` is read-modify-write, not atomic; two threads can lose updates (race condition). Use a mutex/lock, atomic type, or avoid shared mutable state. Deadlocks happen with circular waits; mitigation = consistent lock ordering, timeouts/try-lock, smaller critical sections.",
          "Resilience: retries must use exponential backoff + jitter and a cap/retry budget; pair with timeouts and circuit breakers so a failing service is not hammered (retry storm/cascading failure).",
          "Caching improves latency but introduces staleness. Use TTLs, write-through/write-invalidate, cache-aside with invalidation on updates; cache stampede needs request coalescing/locks.",
          "Observability: structured logs (request ID, timestamp, severity), metrics (rate, errors, duration), traces. Never log secrets/PII. Secrets go in a secret manager; if leaked, revoke/rotate immediately and purge from history — renaming is useless."
        ],
        traps: [
          "Containers are not tiny VMs: they share the host kernel, so a kernel exploit can affect the host. They do not guarantee zero vulnerabilities.",
          "A green build does not mean safe deploy. Keep tests, add security scans, and use canary/feature flags for rollout.",
          "Adding more retries without backoff makes outages worse."
        ],
        rules: [
          "Bottleneck question → find the biggest stage first (tests 19m of 23m) and parallelise/cache it.",
          "Shared branch history → use revert, not reset/rebase. Leaked secret → revoke/rotate first, then clean history."
        ]
      }
    }
  },

  patternTracks: {
    core: {
      name: "Core Exceller OA · dev_<commit> & alpha_<stack> (≈4.25–11 LPA)",
      subtitle: "Reported across Sep–Dec 2026 drives: 5 online stages, usually one sitting at college after a home communication round.",
      stages: [
        { n: "0", name: "English Communication", time: "≈30 min · from home", format: "AI-proctored LSRW: listening, 60–90 sec speaking, reading, sentence correction, email + update writing", note: "Called non-eliminatory, but candidates were eliminated. Take it seriously." },
        { n: "1", name: "AI Literacy + Technical MCQs", time: "40 Q · ≈45–50 min", format: "20 AI Literacy + 20 Technical · scenario-based MCQs", note: "THE elimination gate. Long (2–6 line) stems, close options. AI Literacy is half the section." },
        { n: "2", name: "Debugging Assessment", time: "1 task · ≈20–25 min", format: "Problem statement + buggy code + test cases; choose language", note: "Fix the existing code. C/C++/Java most reported; Python allowed on some slots — check your screen." },
        { n: "3", name: "AI-Assisted Coding", time: "1 task · ≈30–45 min", format: "Built-in AI assistant, ≈2000-token budget", note: "Graded on approach, prompt quality, token discipline and review — not just final output." },
        { n: "4", name: "Cognitive + Behavioural", time: "4 modules · ≈45–60 min", format: "Motion Challenge · Grid Challenge · Logical Reasoning · 100-Q behavioural", note: "Tutorial before each module. Reported as a real differentiator in shortlisting." }
      ]
    },
    high: {
      name: "Alpha / Root high-package OA (≈13–16 LPA)",
      subtitle: "Separate HackerRank OA reported for 13 & 16 LPA: project-style, no AI Literacy MCQ gate in this paper. Confirm which paper your invite links to.",
      stages: [
        { n: "1", name: "DSA Coding", time: "1 problem · ≈25 min", format: "LeetCode-style function; medium; graphs/BFS, arrays, product queries, 2D grid, frequency/array", note: "Reported examples: products & queries, Number of Islands-style BFS, 2D array/grid." },
        { n: "2", name: "Prompt Engineering", time: "≈20 min", format: "Write a prompt for a business scenario with strict output format", note: "Reported: parse error logs and return highest-frequency records as strict CSV; banking customer scenarios." },
        { n: "3", name: "AI-Assisted Debugging", time: "≈25–30 min", format: "Existing repo (React, Django, Node, Flask, Spring etc.) with a real bug; AI helper unreliable", note: "Reported: e-commerce delivery address not saved/displayed; locked config/README; one hidden test." },
        { n: "4", name: "AI-Assisted Feature Development", time: "≈40–45 min", format: "Extend the same repo with a specified feature", note: "Reported: add pagination (10 transactions/page, prev/next, page numbers, API + UI) to a wallet app." },
        { n: "5", name: "Cognitive", time: "≈20–30 min", format: "Motion, Grid, Logical Reasoning (some slots also mention aptitude)", note: "Shortlisting leaned on DSA + Prompt Engineering + partial project progress in one campus report." }
      ]
    },
    note: "No official cutoff or pattern PDF exists in public. The PSIT job page lists five stages (English, Technical, Cognitive, Debugging, AI-assisted Coding); candidate reports from Oct–Dec 2026 consistently describe the cognitive/behavioural block as the final section after debugging and AI coding. Everything above is synthesised from multiple 2026 candidate reports; exact counts/timings/languages vary by slot and college."
  },

  plan: [
    {
      day: 1, title: "Diagnose & build the AI base", theme: "Foundations + SQL baseline", hours: "≈3.5 hrs",
      outcome: "You know your weakest AI module and can explain tokens, context windows, embeddings, hallucination, RAG vs fine-tuning.",
      tasks: [
        { id: "d1t1", label: "Diagnostic: take the 15-Q mixed diagnostic in Mock Arena; note score + weak modules", mins: 25, link: "#/mock", linkLabel: "Mock Arena" },
        { id: "d1t2", label: "Read AI Foundations concept notes (LLM mechanics, sampling, context, embeddings, hallucination)", mins: 45, link: "#/ai", linkLabel: "AI Literacy" },
        { id: "d1t3", label: "Practice all AI Foundations MCQs; read every explanation, including why distractors are wrong", mins: 40, link: "#/ai?tab=practice&mod=ai-found", linkLabel: "Practice" },
        { id: "d1t4", label: "SQL baseline: joins, WHERE vs HAVING, keys, NULLs + practice DBMS/SQL MCQs", mins: 50, link: "#/tech?tab=practice&mod=tech-db", linkLabel: "Technical MCQs" },
        { id: "d1t5", label: "Start your error log: 3 missed concepts + the exact reason you missed them", mins: 15, link: "#/dashboard", linkLabel: "Dashboard" }
      ]
    },
    {
      day: 2, title: "Prompting + arrays/hashing", theme: "AI Prompting & DSA patterns", hours: "≈4 hrs",
      outcome: "You can write a complete coding prompt from a blank page and recognise array/string/hash patterns in O(n).",
      tasks: [
        { id: "d2t1", label: "Study Prompt Engineering notes + prompt formula; memorise good vs bad prompt traits", mins: 40, link: "#/ai?tab=concepts&mod=ai-prompt", linkLabel: "Prompt notes" },
        { id: "d2t2", label: "Practice all Prompt Engineering MCQs", mins: 30, link: "#/ai?tab=practice&mod=ai-prompt", linkLabel: "Practice" },
        { id: "d2t3", label: "DSA notes: arrays, strings, hashing, two pointers, sliding window + complexity table", mins: 45, link: "#/tech?tab=concepts&mod=tech-dsa", linkLabel: "DSA notes" },
        { id: "d2t4", label: "Practice 14 DSA MCQs (focus on complexity and ‘best data structure’)", mins: 40, link: "#/tech?tab=practice&mod=tech-dsa", linkLabel: "Practice" },
        { id: "d2t5", label: "Prompt Coach drill: write a prompt for Minimum Category Replacements; hit ≥7/9 checks and ≤600 tokens", mins: 25, link: "#/ai-coding?p=ac1", linkLabel: "AI Coding Lab" }
      ]
    },
    {
      day: 3, title: "RAG & agents + SQL joins", theme: "Advanced AI systems + DBMS", hours: "≈4 hrs",
      outcome: "You can separate RAG vs fine-tuning vs agents, spot stale-index/retrieval failures, and write joins/aggregations confidently.",
      tasks: [
        { id: "d3t1", label: "Study RAG, embeddings, agents, guardrails and prompt injection notes", mins: 50, link: "#/ai?tab=concepts&mod=ai-systems", linkLabel: "RAG & Agents" },
        { id: "d3t2", label: "Practice all RAG & Agentic AI MCQs", mins: 35, link: "#/ai?tab=practice&mod=ai-systems", linkLabel: "Practice" },
        { id: "d3t3", label: "SQL deep dive: LEFT JOIN + NULL filter, GROUP BY/HAVING, subqueries, DENSE_RANK, indexes", mins: 45, link: "#/tech?tab=concepts&mod=tech-db", linkLabel: "SQL notes" },
        { id: "d3t4", label: "Debug Lab: solve Oil Carts Window and Right Rotate Array; explain each bug out loud", mins: 45, link: "#/debug", linkLabel: "Debugging Lab" },
        { id: "d3t5", label: "Prompt Coach drill: Next Greater Element (monotonic stack) — ≤600 tokens, test all edge cases", mins: 30, link: "#/ai-coding?p=ac3", linkLabel: "AI Coding Lab" }
      ]
    },
    {
      day: 4, title: "Responsible AI + OOP/C++", theme: "Safety/evaluation + OOP traps", hours: "≈4 hrs",
      outcome: "You can answer bias/privacy/eval scenarios and trace virtual functions, constructors/destructors like a compiler.",
      tasks: [
        { id: "d4t1", label: "Study Responsible AI + AI-Assisted Dev & Testing notes (privacy, bias, evals, Selenium/TS testing traps)", mins: 50, link: "#/ai?tab=concepts&mod=ai-responsible", linkLabel: "Responsible AI" },
        { id: "d4t2", label: "Practice AI Dev & Testing + Responsible AI MCQs", mins: 45, link: "#/ai?tab=practice&mod=ai-responsible", linkLabel: "Practice" },
        { id: "d4t3", label: "OOP/C++ notes: virtual functions, virtual destructor, ctor/dtor order, overloading vs overriding", mins: 40, link: "#/tech?tab=concepts&mod=tech-oop", linkLabel: "OOP notes" },
        { id: "d4t4", label: "Debug Lab: Circular Dial Steps + First Occurrence Binary Search", mins: 40, link: "#/debug", linkLabel: "Debugging Lab" },
        { id: "d4t5", label: "Prompt Coach drill: Max Prime Subarray Sum — state brute force vs optimized constraints explicitly", mins: 30, link: "#/ai-coding?p=ac4", linkLabel: "AI Coding Lab" }
      ]
    },
    {
      day: 5, title: "Technical breadth blitz", theme: "Networks, APIs, modern engineering, timed MCQs", hours: "≈4 hrs",
      outcome: "You cover the full technical MCQ syllabus and have a fresh error list for the second half of the sprint.",
      tasks: [
        { id: "d5t1", label: "Study Networks/APIs/HTTP notes: methods, 401/403/409, idempotency, CORS, TCP/UDP, TLS", mins: 40, link: "#/tech?tab=concepts&mod=tech-net", linkLabel: "Networks notes" },
        { id: "d5t2", label: "Study Modern Engineering notes: Docker, Git, CI/CD, races, deadlocks, retries, cloud models, secrets", mins: 40, link: "#/tech?tab=concepts&mod=tech-modern", linkLabel: "Modern Eng notes" },
        { id: "d5t3", label: "Timed set: 14 DSA + 12 DBMS/SQL + 8 Logic MCQs; target ≥75% in 30 min", mins: 45, link: "#/tech?tab=practice", linkLabel: "Technical MCQs" },
        { id: "d5t4", label: "Practice Networks + Modern Engineering MCQs and review every miss", mins: 40, link: "#/tech?tab=practice&mod=tech-modern", linkLabel: "Practice" },
        { id: "d5t5", label: "Update error log; pick your 5 riskiest facts and make one-page flashcards", mins: 20, link: "#/dashboard", linkLabel: "Dashboard" }
      ]
    },
    {
      day: 6, title: "Debugging deep dive", theme: "Bug patterns + timed fixes", hours: "≈4 hrs",
      outcome: "You have a repeatable 20-minute debugging routine: read examples → trace → localise → minimal fix → test edges.",
      tasks: [
        { id: "d6t1", label: "Read the 6 bug families in Debugging Lab and the 20-minute battle plan; memorise the template", mins: 25, link: "#/debug", linkLabel: "Debugging Lab" },
        { id: "d6t2", label: "Timed (20 min each): Equal Pair Counter + Count Subarrays in [L, R] debugging tasks", mins: 45, link: "#/debug?p=dbg-pair", linkLabel: "Debugging Lab" },
        { id: "d6t3", label: "Timed: Third Largest Element + Valid Parentheses + Number of Islands debugging tasks", mins: 55, link: "#/debug?p=dbg-third", linkLabel: "Debugging Lab" },
        { id: "d6t4", label: "Rewrite 2 fixes from memory in your exam language (C++ or Java) without looking", mins: 35, link: "#/debug", linkLabel: "Debugging Lab" },
        { id: "d6t5", label: "Write your own 20-min debugging checklist on paper; note 3 mistakes you made", mins: 20, link: "#/dashboard", linkLabel: "Dashboard" }
      ]
    },
    {
      day: 7, title: "PYQ vault + prompt lab", theme: "Recalled 2026 questions + token discipline", hours: "≈4 hrs",
      outcome: "You can solve every recalled AI-assisted coding pattern and explain why the recalled debugging samples behave the way they do.",
      tasks: [
        { id: "d7t1", label: "Read the full PYQ Vault (AI Literacy, Technical, Debugging, AI Coding, Interview) and mark surprises", mins: 40, link: "#/pyq", linkLabel: "PYQ Vault" },
        { id: "d7t2", label: "Prompt Coach: solve Minimum Category Replacements + Count Equal Pairs under 600 tokens each", mins: 45, link: "#/ai-coding?p=ac1", linkLabel: "AI Coding Lab" },
        { id: "d7t3", label: "Prompt Coach: Next Greater Element + Max Prime Subarray Sum; verify sample + edge cases", mins: 50, link: "#/ai-coding?p=ac3", linkLabel: "AI Coding Lab" },
        { id: "d7t4", label: "Read the 13–16 LPA Alpha/Root track panel: DSA, prompt writing, repo bug fix, feature build", mins: 30, link: "#/pyq", linkLabel: "High-package track" },
        { id: "d7t5", label: "Re-attempt your 10 most recently missed MCQs from Dashboard review list", mins: 25, link: "#/mock", linkLabel: "Review" }
      ]
    },
    {
      day: 8, title: "Full mock day", theme: "Exam simulation + weak-area repair", hours: "≈4.5 hrs",
      outcome: "You have a real timed score, an honest time-per-question pattern, and a plan for the final two days.",
      tasks: [
        { id: "d8t1", label: "Full 40-Q Drive Mock in one sitting (45 min, no notes, no pausing)", mins: 45, link: "#/mock", linkLabel: "Mock Arena" },
        { id: "d8t2", label: "Review every mock question; update error log with concept + trap (not just the answer)", mins: 45, link: "#/mock", linkLabel: "Mock Arena" },
        { id: "d8t3", label: "Two timed AI-coding tasks from scratch: Product of Array Except Self + Group Anagrams (30 min each)", mins: 60, link: "#/ai-coding?p=ac6", linkLabel: "AI Coding Lab" },
        { id: "d8t4", label: "Cognitive prep: 10 syllogisms, Motion/Grid strategy notes, start behavioural consistency rule", mins: 35, link: "#/plan", linkLabel: "Plan" },
        { id: "d8t5", label: "Check readiness dashboard; list the 3 weakest modules and schedule them for Day 9/10", mins: 15, link: "#/dashboard", linkLabel: "Dashboard" }
      ]
    },
    {
      day: 9, title: "Interview room", theme: "Projects, DSA, SQL, OOP, puzzles, HR", hours: "≈4 hrs",
      outcome: "You can defend every resume line two levels deep and answer the most-reported 5.75 / 11 / 13 LPA interview questions.",
      tasks: [
        { id: "d9t1", label: "Fill the Project Defense Canvas for your top 2 projects (problem, architecture, your code, hardest bug, improvement)", mins: 50, link: "#/interview", linkLabel: "Interview Room" },
        { id: "d9t2", label: "Revise recalled interview questions: BFS/DFS, Product Except Self, Group Anagrams, 2nd/3rd largest, self-join, OOP pillars", mins: 50, link: "#/interview", linkLabel: "Interview Room" },
        { id: "d9t3", label: "Rapid-fire flashcards (all decks) + solve 4 puzzles: 4L jug, 8 balls, series, clock angle", mins: 40, link: "#/interview", linkLabel: "Flashcards" },
        { id: "d9t4", label: "Record 60-sec answers: Tell me about yourself, Why Capgemini, hardest bug, project you are proud of", mins: 30, link: "#/interview", linkLabel: "Interview Room" },
        { id: "d9t5", label: "Read Alpha 11 vs 13 LPA panel differences and prepare 2 thoughtful questions for the interviewer", mins: 20, link: "#/pyq", linkLabel: "PYQ Vault" }
      ]
    },
    {
      day: 10, title: "Sharpen, taper, execute", theme: "Light revision + exam logistics", hours: "≈2.5 hrs",
      outcome: "You walk in with formulas and traps fresh, no new topics, and a clear exam-day routine.",
      tasks: [
        { id: "d10t1", label: "15-Q mixed rapid-fire from your bookmarked/incorrect pool; stop adding new topics", mins: 20, link: "#/mock", linkLabel: "Mock Arena" },
        { id: "d10t2", label: "Re-read AI Literacy traps + prompt checklist + debugging battle plan", mins: 30, link: "#/ai", linkLabel: "AI traps" },
        { id: "d10t3", label: "Communication drill: 1 email + 1 project update (50–70 words each), 2 speaking prompts recorded", mins: 30, link: "#/plan", linkLabel: "Day 10" },
        { id: "d10t4", label: "Logistics check: college ID + govt ID, Aadhaar/DigiLocker, language list on screen, what-if rules", mins: 15, link: "#/pyq", linkLabel: "Exam-day notes" }
      ]
    }
  ],

  pmNotes: {
    nonNegotiables: [
      "Every study block ends with 3 lines in the error log: concept, trap, rule to remember.",
      "Practice MCQs with a timer — average ≤65 seconds/question; long scenarios ≤90 seconds.",
      "Read the full question before looking at options. Options are often close by one condition.",
      "Prompt practice counts only if you state approach, data structure, complexity, edge cases and output format.",
      "No new topic after Day 8. Repair weak modules, sleep, and rehearse logistics."
    ],
    minimumViable: [
      "AI Literacy 4 pillars: hallucination/limits, prompting structure, RAG vs fine-tuning vs agents, responsible AI/evals.",
      "SQL: LEFT JOIN + NULL, WHERE vs HAVING, GROUP BY, DENSE_RANK, indexes, ACID.",
      "DSA: hash maps, two pointers, sliding window, monotonic stack, BFS/DFS, binary search, complexity table, prefix/suffix products.",
      "Debugging: off-by-one, wrong comparison/operator, missing reset/update, base case, overflow, pointer crossing.",
      "AI coding prompt template: Role + I/O + constraints + approach/data structure + complexity + edge cases + code only.",
      "Communication: 60-sec structured speaking (point → example → takeaway) and a 60-word professional update."
    ]
  },

  timeline: [
    { date: "28 Sep 2026", label: "First reported OA slot", text: "Several colleges began OAs; some English rounds were rescheduled. Pattern: 40 MCQs → debugging → AI coding → cognitive." },
    { date: "5 Oct 2026", label: "Highest-detail candidate reports", text: "40 Q (20+20) in ≈45 min; battery-pod debugging; circular clockwise cost; minimum category replacements; 2000-token AI coding." },
    { date: "12–14 Oct 2026", label: "More debugging + AI coding recalls", text: "Oil carts window later; 12 Oct: prime subarray sum AI coding; 14 Oct: array rotation debugging, next greater element AI coding." },
    { date: "13 Oct 2026", label: "Alpha / Root 13–16 LPA OA", text: "Separate HackerRank 120-min paper: DSA + prompt writing + AI-assisted React bug fix + wallet pagination feature." },
    { date: "26 Oct 2026", label: "Late-October drives", text: "Same core structure; interviews reported 30–40 min, projects + BFS/DFS + SQL + OOP." },
    { date: "12 Nov 2026", label: "Last-month drive", text: "MCQ 40 Q / 45 min; debugging 25 min (oil carts prefix sum, total reset + > L bug); AI coding count equal pairs; cognitive 100-Q behavioural." },
    { date: "19–28 Nov 2026", label: "Interviews & interim offers", text: "dev_<commit> 5.75 LPA offers confirmed; TPO lists, interim offers, then LOIs. Some candidates reported selection surprises." },
    { date: "20 Dec 2026", label: "Newest reported paper", text: "7.5/11 LPA: 40 MCQs (AI, LLM, DBMS, OS, basic DSA) → debugging (C++/Python/Java) → AI coding (stack) → cognitive → behavioural. 13/16 LPA separate OA." }
  ],

  pyq: [
    {
      id: "pyq-ai-format", type: "AI Literacy", title: "AI Literacy: format & topic cluster from the Oct 5 and Nov 12 drives", date: "5 Oct & 12 Nov 2026", pkg: "Core OA", confidence: "High · multiple recalls",
      summary: "Not definition trivia: 2–6 line applied scenarios with close options. Nov 12 candidate: a 7–8 line paragraph followed by 4–5 questions.",
      recall: "Reported topics: RAG, Generative AI, AI-based situational questions, hallucination, prompt quality, RAG vs fine-tuning, responsible AI, output validation. Two candidates called the combined MCQ round the hardest part; one (LPU) saw testing/development scenarios: Selenium, TypeScript testing frameworks, automated testing, cross-platform inconsistencies and AI-assisted development choices.",
      approach: "Train the decision rule behind each concept, not the definition. For every scenario ask: What is the failure? Which layer fixes it (prompt, retrieval, model, tool, human review, test)? Which option is strongest and least risky?",
      note: "Exact question stems are not publicly released. The quiz bank on this site uses applied variants of these reported concepts and labels them PYQ-style, not leaked originals.",
      source: { label: "Reddit · 5 Oct experience", url: "https://www.reddit.com/r/TechInterviewsIndia/comments/1wy3nr9/capgemini_exceller_2027_experience_with_ques/" }
    },
    {
      id: "pyq-ai-testing", type: "AI Literacy", title: "AI Literacy surprise: testing & AI-assisted development scenarios", date: "Oct 2026 · LPU report", pkg: "Core OA", confidence: "Medium · single detailed recall",
      summary: "AI Literacy questions went beyond GenAI definitions into software testing and AI-assisted development workflows.",
      recall: "Topics recalled: Selenium, TypeScript testing frameworks, automated testing, cross-platform inconsistencies, AI-assisted development scenarios, GenAI concepts, choosing the appropriate approach/tool for a situation. Options were very close.",
      approach: "Know: stable selectors vs layout-coupled XPath; explicit waits vs sleeps; cross-browser flakiness; what AI-generated tests get wrong; 100% coverage ≠ correctness; AI code review red flags (secrets, XSS, SQLi, typosquatted packages).",
      note: "This is why the site includes a dedicated ‘AI-Assisted Development & Testing’ module — most generic AI guides skip it.",
      source: { label: "Reddit · On-campus OA experience (LPU)", url: "https://www.reddit.com/r/Capgemini_india/comments/1x0kf3i/capgemini_oncampus_oa_experience_2026/" }
    },
    {
      id: "pyq-tech-mcq", type: "Technical MCQ", title: "Technical MCQs: SQL/DBMS heavy + DSA as MCQs (not coding)", date: "Oct–Nov 2026", pkg: "Core OA", confidence: "High · multiple recalls",
      summary: "Candidates repeatedly named SQL joins, indexing, ranking, query optimization, DBMS situations and DSA-based MCQs.",
      recall: "5 Oct: SQL joins, indexing, ranking, query optimization, database-based situations, DSA MCQs + other technical concepts; candidate explicitly noted DSA was MCQ, not debugging. One resource-sharing candidate said DBMS was around half of the technical portion. 20 Dec report: theory on AI, LLMs, DBMS, OS, basic DSA.",
      approach: "Prioritise: LEFT JOIN and unmatched rows, WHERE vs HAVING, GROUP BY, DENSE_RANK vs RANK, composite index leftmost prefix, N+1, ACID, normalization, BFS/DFS, binary search, hash maps, complexity, C++ virtual functions, HTTP statuses.",
      note: "Also reported: pseudocode interpretation (2 days ago report), CN, OOP, OS, cloud/API basics, AI-assisted development. Breadth beats depth on exotic topics.",
      source: { label: "Reddit · 5 Oct experience", url: "https://www.reddit.com/r/Capgemini_india/comments/1wy4f3a/capgemini_2026_placement_experience_5_oct_ai/" }
    },
    {
      id: "pyq-dbg-pods", type: "Debugging", title: "Debugging: battery pods processed from both ends of a queue", date: "5 Oct 2026", pkg: "Core OA", confidence: "High recall · sample inconsistency flagged",
      summary: "Given N battery pods and target K: take K/2 units from the front and (K+1)/2 from the back; count pods fully emptied before either quota runs out or pointers meet.",
      recall: "Candidate reconstructed corrected C++ code: front = K/2, back = (K+1)/2, two pointers, while (left <= right), consume from left if front >= a[left], then if left > right break, consume from right if back >= a[right]. Reported sample: N=5, K=10, pods [2,1,3,2,2] → 5.",
      approach: "Simulate the two ends with two quotas. Important: dry-run the candidate’s own reconstruction — it actually outputs 4 for that sample (front consumes 2+1, back consumes 2+2; the middle 3 exceeds either remaining quota). So treat the exact original statement as uncertain, but the pattern (two-pointer two-end quota) as high-value.",
      note: "Lab version uses the clearly defined spec and outputs 4 for the sample; the exam’s hidden tests govern there. Always test the given examples instead of trusting a recalled answer.",
      source: { label: "Reddit · 5 Oct questions", url: "https://www.reddit.com/r/TechInterviewsIndia/comments/1wy3nr9/capgemini_exceller_2027_experience_with_ques/" }
    },
    {
      id: "pyq-dbg-circular", type: "Debugging", title: "Debugging: numbers 1..N in a circle, clockwise-only movement cost", date: "Oct 2026 · 5 Oct report", pkg: "Core OA", confidence: "High · two reports agree on pattern",
      summary: "Numbers 1..N arranged in a circle; move only clockwise; moving one position costs 1; given a target sequence, compute total movement cost. Two bugs were planted.",
      recall: "Reported bugs: (1) incorrect clockwise distance formula; (2) missing/incorrect update of current position after reaching a target. Example: N=5, moving 4 → 1 costs 2 (4→5→1). Another candidate described the same puzzle as a clock-dial distance.",
      approach: "Distance 0-indexed: (target - cur + N) % N. Update cur = target after adding. If 1-indexed, convert to 0-indexed on input or use (target - cur + N) % N on 1..N values (with cur and target in 1..N, the formula still works). Check same target → 0, wrap 4→1 → 2.",
      note: "Classic bug family: wrong sign, missing update, off-by-one on wrap, 1-based vs 0-based confusion.",
      source: { label: "Reddit · 5 Oct questions", url: "https://www.reddit.com/r/Capgemini_india/comments/1wz0lih/capgemini_2027_assessment_experience_ai_technical/" }
    },
    {
      id: "pyq-dbg-oil", type: "Debugging", title: "Debugging: contiguous carts whose total oil is in [L, R]", date: "12 Nov 2026", pkg: "Core OA", confidence: "Medium · single detailed recall",
      summary: "Each cart consumes oil; count contiguous groups of carts whose total consumption is within [L, R] inclusive. Buggy sliding-window / nested-loop code was given.",
      recall: "25 minutes. Candidate recalled two bugs: the running total was not reset between windows, and the lower-bound check used `total > L` instead of `total >= L`. All test cases passed after the fix.",
      approach: "Reset sum inside each start index (or correctly move the sliding window). Inclusive bounds mean `sum >= L && sum <= R`. Dry-run single-element subarrays and both endpoints L and R.",
      note: "Reported time for debugging on 12 Nov was 25 minutes (vs ≈20 earlier).",
      source: { label: "Reddit · 12 Nov experience", url: "https://www.reddit.com/r/Capgemini_india/comments/1y062d6/capgemini_2026_placement_experience_12_nov_al/" }
    },
    {
      id: "pyq-dbg-rotate", type: "Debugging", title: "Debugging: array rotation / clock dial", date: "14 Oct 2026", pkg: "Core OA", confidence: "Medium · single recall",
      summary: "Candidate reported an array-rotation debugging question (also described as clock-dial distance) and solved it fully.",
      recall: "“The debugging question was an array rotation question.” Another candidate: “Debug was a clock dial question needed to find distance between numbers.”",
      approach: "Right rotation by K: normalise K %= n; reverse whole array, reverse first K, reverse rest (or use extra array). Watch k=0, k≥n, empty array, and off-by-one reverse bounds.",
      note: "Could be a rotation simulation or circular-distance variant; both are covered in Debugging Lab.",
      source: { label: "Reddit · solved both, not shortlisted", url: "https://www.reddit.com/r/Capgemini_india/comments/1x6kb5x/capgemini_2027_oncampus_drive_cleared_the_mcq/" }
    },
    {
      id: "pyq-ac-replacements", type: "AI-Assisted Coding", title: "AI-Assisted Coding: Minimum Category Replacements (1, 2, 3)", date: "5 Oct 2026", pkg: "Core OA", confidence: "High · two independent recalls",
      summary: "Array of N students, each in category 1, 2 or 3. In one operation replace any element’s category. Minimum replacements so all elements share one category.",
      recall: "Sample: N=5, [1 3 2 3 3] → 2. Answer = N − maximum frequency = 5 − 3 = 2. O(N) time, O(1) extra space (three counters). 2000-token limit; candidates used ≈400–550 tokens; one candidate solved it in ≈15 minutes.",
      approach: "Count frequencies, take max, return N − max. Prompt should specify: read N then N ints; values only 1,2,3; output single integer; use three counters; O(N) time/O(1) space; no sorting needed; handle N=1.",
      note: "Also reported again in November as a categories/grouping variant.",
      source: { label: "Reddit · 5 Oct questions", url: "https://www.reddit.com/r/TechInterviewsIndia/comments/1wy3nr9/capgemini_exceller_2027_experience_with_ques/" }
    },
    {
      id: "pyq-ac-pairs", type: "AI-Assisted Coding", title: "AI-Assisted Coding: count pairs of equal integers (‘pairs of shoes’)", date: "12 Nov 2026", pkg: "Core OA", confidence: "Medium · single detailed recall",
      summary: "Given an array of positive integers, count how many pairs of equal integers you can form.",
      recall: "Candidate used a hash map, ≈800 tokens. The assistant returned ~90 lines of C code because the language selector was still C instead of C++. All test cases passed after handling that. Answer = sum over values of floor(freq/2).",
      approach: "Frequency map: pairs += freq[x] / 2 at the end, or online `freq[x]++; if (freq[x] % 2 == 0) pairs++;`. Alternatively sort and count runs. Prompt should fix the language + signature first.",
      note: "Great example of token waste from a wrong language setting, not a hard algorithm.",
      source: { label: "Reddit · 12 Nov experience", url: "https://www.reddit.com/r/Capgemini_india/comments/1y062d6/capgemini_2026_placement_experience_12_nov_al/" }
    },
    {
      id: "pyq-ac-nge", type: "AI-Assisted Coding", title: "AI-Assisted Coding: Next Greater Element using a stack", date: "14 Oct 2026", pkg: "Core OA", confidence: "Medium · single recall",
      summary: "For each element, find the next element to its right that is strictly greater (or -1 if none).",
      recall: "Candidate solved it with the optimal approach using ≈1000 tokens and cleared the round. “AI assist was a next greater element question using stack.”",
      approach: "Traverse right-to-left; pop while stack top ≤ current; answer = stack top or -1; push current. Strictly greater means pop ≤ current. O(N) time, O(N) space. State this approach explicitly in the prompt.",
      note: "If the platform asks for the next greater to the left or circular variant, adjust direction; read the output format carefully.",
      source: { label: "Reddit · solved both, not shortlisted", url: "https://www.reddit.com/r/Capgemini_india/comments/1x6kb5x/capgemini_2027_oncampus_drive_cleared_the_mcq/" }
    },
    {
      id: "pyq-ac-prime", type: "AI-Assisted Coding", title: "AI-Assisted Coding: largest prime number from a subarray", date: "12 Oct 2026", pkg: "Core OA", confidence: "Medium · single recall",
      summary: "Candidate recalled an array/subarray problem: find the largest prime number formed by a subarray.",
      recall: "“Array and subarray… find the largest prime number formed by subarray.” Candidate gave 3 prompts, used ≈350 tokens, all test cases passed in first attempt. A public Capgemini problem bank separately lists ‘Largest Prime Subarray Sum’ (reported Dec 2026).",
      approach: "Likely interpreted as maximum sum of a contiguous subarray that is prime. For positive arrays with N up to a few thousand: sieve primes up to total sum; prefix sums; try lengths from N downward (or all i,j) and return the largest prime sum. If N is 1e5, the intended solution would need a different observation — read constraints on screen before committing.",
      note: "Because the exact statement is uncertain, the lab problem fixes clear constraints (N ≤ 2000, positive ints) so your prompt states the brute-force + pruning complexity honestly.",
      source: { label: "Reddit · 12 Oct technical assessment", url: "https://www.reddit.com/r/Capgemini_india/comments/1x47u7h/my_capgemini_technical_assessment_experience_12th/" }
    },
    {
      id: "pyq-ac-groups", type: "AI-Assisted Coding", title: "AI-Assisted Coding: grouping 1,2,3 students with minimum swaps (unclear recall)", date: "Oct 2026 · LPU report", pkg: "Core OA", confidence: "Low · ambiguous recall",
      summary: "Students from three groups (1, 2, 3) stand in random order; rearrange so same-group students are together using minimum swaps.",
      recall: "Reported sample: N=9, [1 3 2 2 2 1 1 2 3] → 5. One commenter says they had the same question for AI coding. The stated output could not be reproduced by simple frequency logic, so the exact operation (adjacent swaps? arbitrary swaps? replacements?) is uncertain.",
      approach: "Do not memorise ‘5’. If you see a grouping/swap variant, read the exact operation and constraints, work out a small example, and ask the assistant for a brute-force checker on small N to validate your greedy/formula.",
      note: "Flagged in the Vault as a lesson in verifying candidate reconstructions. The lab includes a clearly-specified grouping variant instead.",
      source: { label: "Reddit · On-campus OA experience (LPU)", url: "https://www.reddit.com/r/Capgemini_india/comments/1x0kf3i/capgemini_oncampus_oa_experience_2026/" }
    },
    {
      id: "pyq-cognitive", type: "Cognitive", title: "Cognitive + behavioural: 4 modules, tutorials before each", date: "Oct–Dec 2026", pkg: "Core OA", confidence: "High · multiple recalls",
      summary: "Motion Challenge (sliding block puzzle, planning), Grid Challenge (remember flashed positions / spatial attention), Logical Reasoning (syllogisms/statement MCQs), Behavioural (≈100 forced-choice questions, 20 pages × 5).",
      recall: "One candidate reached level 12 on Motion. Syllogism/reasoning ≈10 Q with about 2.5 minutes each. Behavioural has no fixed time limit per candidate report but is long. One candidate noted the games were a plot twist in shortlisting after solving both coding sections.",
      approach: "Read every tutorial fully. For Motion, plan the target piece’s path before sliding. For Grid, chunk positions into patterns (rows/columns/shapes). For behavioural, answer honestly and consistently — don’t chase a ‘perfect’ profile.",
      note: "Some candidates say the cognitive round matters for shortlisting; others solved coding and were skipped. Treat every stage as scored.",
      source: { label: "Reddit · 5 Oct cognitive details", url: "https://www.reddit.com/r/Capgemini_india/comments/1wy4f3a/capgemini_2026_placement_experience_5_oct_ai/" }
    },
    {
      id: "pyq-high-package", type: "Higher Packages", title: "Alpha / Root 13–16 LPA: separate project-heavy HackerRank OA", date: "13 Oct & 20 Dec 2026", pkg: "alpha_<stack> 13 / root_mind 16", confidence: "High · multiple detailed recalls",
      summary: "120 minutes, four sections, sequential unlock: DSA → Prompt Engineering → AI-Assisted Debugging → AI-Assisted Feature Development.",
      recall: "DSA (≈25 min): given products [name, year, price] and queries Type1=year, Type2=price strictly greater, Type3=price strictly less, return list of matching product names per query; another slot had a 2D grid/graph BFS (Number-of-Islands-like) and an array-manipulation problem. Prompt (≈20 min): system/security logs, identify records with highest error frequency, strict CSV {code},{date},{server},{endpoint}; another slot used banking/customer scenarios. AI debugging (≈25–30 min): choose React/Django/Node/Flask/Spring; fix e-commerce delivery address not saving/displaying; config/README locked; AI helper only suggests files. Feature dev (≈40–45 min): add pagination (10 transactions/page, prev/next, page numbers, API + frontend) to a wallet app.",
      approach: "For this track, practice medium LeetCode in 25 minutes, writing strict-format prompts, and actually building/debugging a small full-stack feature (React + API). In one campus report, DSA + Prompt Engineering carried the shortlist; partial project progress helped the 16 LPA candidate.",
      note: "The 13/16 LPA paper is separate from the 40-MCQ AI Literacy path at several colleges. Alpha 11 LPA sits in the core 40-MCQ path in most reports — verify your invite.",
      source: { label: "Reddit · Root_mind/Alpha_stack 13–16 LPA OA", url: "https://www.reddit.com/r/Capgemini_india/comments/1x4qxjt/capgemini_root_mind_alpha_stack_1316_lpa/" }
    },
    {
      id: "pyq-selection", type: "Selection Reality", title: "Candidate review: solving everything is not an official guarantee", date: "Oct–Nov 2026", pkg: "All tracks", confidence: "Common theme · anecdotal",
      summary: "Several candidates who cleared MCQs and reported 100% coding test cases were not interview-shortlisted; others who solved only AI coding got a 5.75 LPA interview call.",
      recall: "14 Oct candidate: 20+ MCQs correct, debugging solved, AI coding optimal with ≈1000 tokens, cognitive ‘fine’ — not shortlisted. Comments: similar cases; some say cognitive games/English/behavioural or package-fit affected the composite list; one commenter who solved only AI coding got a 5.75 LPA call. Another campus: 900+ sat, 221 interview calls (≈24%).",
      approach: "Do not optimise one section only. Aim for strong MCQ (≥30/40 practice target), 100% debugging, clean low-token AI coding, full English, and focused cognitive games. Apply broadly and keep backup offers — selection also depends on openings, package band and college.",
      note: "Anecdotes are not proof of any bias or fixed formula. No official cutoff exists; avoid conspiracy rabbit holes and control what you can.",
      source: { label: "Reddit · solved both, not shortlisted", url: "https://www.reddit.com/r/Capgemini_india/comments/1x6kb5x/capgemini_2027_oncampus_drive_cleared_the_mcq/" }
    },
    {
      id: "pyq-int-dev", type: "Interview", title: "Interview: 5.75 LPA dev_<commit> (SAP domain) — resume cross-questioning", date: "28 Oct 2026 · selected", pkg: "dev_<commit>", confidence: "High · first-hand selected",
      summary: "1-on-1 in-person, smooth conversation; interviewer went through the resume and asked multi-level cross-questions on projects and core fundamentals.",
      recall: "Asked how the candidate would fit an SAP role without SAP background — honesty + willingness to learn was accepted (“we don't expect a fresher to know everything”). General questions, then result at the end. OA was around 19 Nov? (candidate mentions MCQ/AI rounds around 19 Nov; timeline details vary by college queue).",
      approach: "Never list a technology you cannot defend 2 levels deep. Prepare a ‘domain switch’ answer: transferable fundamentals + quick learner proof + curiosity about the domain.",
      note: "Results to TPO can take ~2–4 weeks. Interim offer confirmed later.",
      source: { label: "Reddit · 5.75 LPA selected", url: "https://www.reddit.com/r/Capgemini_india/comments/1y48apw/capgemini_oncampus_interview_experience_575_lpa/" }
    },
    {
      id: "pyq-int-alpha11", type: "Interview", title: "Interview: 11 LPA alpha_<stack> — projects first, panel-dependent DSA", date: "22 Oct 2026", pkg: "alpha_<stack> 11 LPA", confidence: "High · multiple candidates",
      summary: "At one Bengaluru college: 500 shortlisted for OA, 13 shortlisted for interview (8 for 11 LPA + 5 for 7 LPA). Panels varied enormously: some asked zero DSA, others asked BFS/DFS code.",
      recall: "Candidate 1: projects only — proudest project, challenges, why team collaboration, disagreements and resolution, contribution; MCP question; MongoDB choice vs relational. Candidate 2: Sudoku Solver, explain + implement BFS/DFS, difference; projects; number series 4, 9, 20, 43, ? → 90. Candidate 3: projects + Why Capgemini + HR. Duration 30–40 min.",
      approach: "Be able to explain your project architecture, why each technology, what you personally coded, hardest bug, and team conflict resolution. Revise BFS/DFS, arrays, and be ready to write code live.",
      note: "An AI/agent project on the resume invites MCP/RAG/agent questions — know it properly.",
      source: { label: "Reddit · 11 LPA alpha stack interview", url: "https://www.reddit.com/r/Capgemini_india/comments/1xchnpo/capgemini_exceller_program_2027_11_lpa_oncampus/" }
    },
    {
      id: "pyq-int-alpha13", type: "Interview", title: "Interview: 13 LPA alpha_<stack> — C++, AI, DSA, puzzles, SQL", date: "22 Oct 2026", pkg: "alpha_<stack> 13 LPA", confidence: "High · two candidate accounts",
      summary: "≈70 shortlisted for OA, 5 shortlisted for interview (4 for 13 LPA, 1 for 16 LPA); interviews ≈30–35 min.",
      recall: "Candidate 1: projects; polymorphism in C++ with example; AI hallucination + mitigation; how you use AI daily; LeetCode Product of Array Except Self; 4L jug puzzle; 8 balls heavier-ball puzzle; SQL exposure (no query). Candidate 2: Group Anagrams; second minimum in O(N); final coordinates from moves string L/R/U/D; four pillars of OOP; self-join concept; 3L/5L jug; recent movie story; what do you know about Capgemini.",
      approach: "Prepare C++ OOP with examples, AI literacy answers spoken aloud, array/string mediums, SQL self-joins, and classic puzzles. Communication/confidence is scored through general questions.",
      note: "13 LPA candidates may be considered for lower bands if the interview is weaker — package is not guaranteed by shortlist.",
      source: { label: "Reddit · 13 LPA alpha stack interview", url: "https://www.reddit.com/r/Capgemini_india/comments/1xcha2v/capgemini_exceller_program_2027_13_lpa_oncampus/" }
    },
    {
      id: "pyq-comm", type: "Communication", title: "English Communication first round: 6 parts, LSRW, from home", date: "Sep–Oct 2026", pkg: "Core OA", confidence: "Medium · detailed candidate report",
      summary: "≈30 min, online from home, Safe Exam Browser, camera/mic/screen recorded. One reported structure: 6 parts.",
      recall: "Statement–conclusion questions; 2 reading passages with ≈5 Qs each; listening tasks with MCQs; 2 image-comparison speaking tasks (60–90 seconds each); 10 sentence-correction questions; 2 writing tasks (email + project update for stakeholders). One overall timer.",
      approach: "Practise speaking aloud on a random image/topic with a 60–90 second timer (point → detail → example → close). Write 50–70 word emails/updates with a clear subject, status, blocker/risk, next step, ETA. Proofread agreement/tense/parallelism.",
      note: "Described as non-eliminatory at some colleges but candidates were eliminated. Do not skip preparation.",
      source: { label: "FastPrep · Capgemini Exceller 2027 guide", url: "https://www.fastprep.io/experience/capgemini-exceller-2027-assessment-guide-0hvk3jyc3j" }
    }
  ],

  debugging: [
    {
      id: "dbg-circular", title: "Circular Dial Steps", badge: "2026 recall pattern", diff: "Medium", lang: "C++17", time: "20 min",
      hint: "Simulate N=5 and targets [4,1] by hand. Check both the direction formula and whether cur changes inside the loop.",
      statement: "Numbers 1 to N are placed around a circle in clockwise order. A pointer starts at 1. You are given Q targets. Moving the pointer one position clockwise costs 1. For each target, move clockwise from the current position to the target, add the cost, then set the current position to the target. Return the total cost. Constraints: 1 ≤ N ≤ 10^9, 1 ≤ Q ≤ 2×10^5, targets in [1, N].",
      input: "N = 5, targets = [4, 1]", output: "5",
      sampleWhy: "1 → 4 costs 3 (1→2→3→4). 4 → 1 costs 2 (4→5→1). Total = 5.",
      buggy: `long long totalCost(long long n, vector<long long>& targets) {
    long long cur = 1, total = 0;
    for (long long t : targets) {
        // BUG 1: wrong direction (counter-clockwise)
        long long dist = (cur - t + n) % n;
        total += dist;
        // BUG 2: current position is never updated
    }
    return total;
}`,
      fix: `long long totalCost(long long n, vector<long long>& targets) {
    long long cur = 1, total = 0;
    for (long long t : targets) {
        long long dist = (t - cur + n) % n; // clockwise
        total += dist;
        cur = t;                            // update after reaching target
    }
    return total;
}`,
      bugs: [
        "Direction bug: (cur - t + n) % n measures counter-clockwise steps. Clockwise is (t - cur + n) % n.",
        "State bug: cur is never assigned t, so every move starts from 1. Two bugs, exactly as recalled from the 5 Oct drive."
      ],
      howToSpot: [
        "Hand-simulate 4 → 1 on N=5. Clockwise must be 2; the buggy formula gives (4−1+5)%5 = 3.",
        "Scan for state that should change inside a loop. If cur is declared but never modified, every iteration is independent."
      ],
      complexity: "O(Q) time, O(1) extra space. Use long long: Q × N can exceed 32-bit int (2×10^5 × 10^9 = 2×10^14).",
      tests: [
        { in: "N=5, targets=[4,1]", out: "5", note: "Wrap-around" },
        { in: "N=5, targets=[1,1]", out: "0", note: "Same position" },
        { in: "N=1, targets=[1,1,1]", out: "0", note: "Single node, modulo by 1" }
      ]
    },
    {
      id: "dbg-oil", title: "Oil Carts Window", badge: "12 Nov recall pattern", diff: "Easy–Medium", lang: "C++17", time: "20 min",
      hint: "Two bugs: where is sum declared/reset, and does the lower bound include L itself?",
      statement: "There are N carts; cart i consumes oil[i] units. Count how many contiguous groups of carts have total consumption between L and R, inclusive (L ≤ total ≤ R). Constraints: 1 ≤ N ≤ 2000, 1 ≤ oil[i] ≤ 10^4, 0 ≤ L ≤ R.",
      input: "oil = [1, 2, 3], L = 3, R = 4", output: "2",
      sampleWhy: "Valid contiguous groups: [3] (sum 3) and [1,2] (sum 3). Sum 4? [1,3] is not contiguous; [1,2,?]. So 2.",
      buggy: `long long countGroups(vector<int>& oil, long long L, long long R) {
    long long ans = 0;
    long long sum = 0;                     // BUG 1: must be reset for every start index
    for (int i = 0; i < (int)oil.size(); i++) {
        for (int j = i; j < (int)oil.size(); j++) {
            sum += oil[j];                 // carries totals from the previous i
            if (sum > L && sum <= R)       // BUG 2: excludes sum == L
                ans++;
        }
    }
    return ans;
}`,
      fix: `long long countGroups(vector<int>& oil, long long L, long long R) {
    long long ans = 0;
    for (int i = 0; i < (int)oil.size(); i++) {
        long long sum = 0;                    // reset for every start index
        for (int j = i; j < (int)oil.size(); j++) {
            sum += oil[j];
            if (sum >= L && sum <= R)         // inclusive lower bound
                ans++;
        }
    }
    return ans;
}`,
      bugs: [
        "Reset bug: sum is declared outside the outer loop, so totals from start index i leak into i+1. On the sample, after i=0 sum=6 and every later window overflows R — the buggy function returns 0 instead of 2. Reset sum = 0 inside the outer loop (the 12 Nov recall: ‘total wasn't being reset’).",
        "Boundary bug: sum > L excludes valid groups whose total equals L. Inclusive [L, R] needs sum >= L && sum <= R."
      ],
      howToSpot: [
        "Check every threshold with equality: [L, R] inclusive needs >= and <=; ‘greater than’ wording needs >.",
        "Find variables that must start fresh per outer iteration (sum, count, visited). Move/reset them deliberately."
      ],
      complexity: "Nested loop is O(N²) time, O(1) extra space — fine for N ≤ 2000. For larger N, use prefix sums + binary search or sliding window (positive values).",
      tests: [
        { in: "oil=[1,2,3], L=3, R=4", out: "2", note: "Lower bound equality" },
        { in: "oil=[2,2], L=4, R=4", out: "1", note: "Whole array hits R" },
        { in: "oil=[5,5], L=1, R=4", out: "0", note: "No valid groups" }
      ]
    },
    {
      id: "dbg-rotate", title: "Right Rotate Array by K", badge: "14 Oct recall pattern", diff: "Easy–Medium", lang: "C++17", time: "20 min",
      hint: "Test k larger than n. What should k become before reversing ranges?",
      statement: "Given an array nums of N integers and a non-negative integer K, rotate the array to the right by K steps and return it. Constraints: 1 ≤ N ≤ 10^5, 0 ≤ K ≤ 10^9, nums[i] can be negative.",
      input: "nums = [1,2,3,4,5], K = 2", output: "[4,5,1,2,3]",
      sampleWhy: "Right rotate by 1: [5,1,2,3,4]; by 2: [4,5,1,2,3].",
      buggy: `void reverseRange(vector<int>& a, int l, int r) {
    while (l < r) swap(a[l++], a[r--]);
}
void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    // BUG 1: k is not reduced modulo n (k can be 1e9 or > n)
    reverseRange(nums, 0, n - 1);
    reverseRange(nums, 0, k - 1);       // BUG 2: bounds wrong when k > n / k == 0
    reverseRange(nums, k, n - 1);
}`,
      fix: `void reverseRange(vector<int>& a, int l, int r) {
    while (l < r) swap(a[l++], a[r--]);
}
void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    if (n == 0) return;
    k %= n;                              // normalise: k in [0, n-1]
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}`,
      bugs: [
        "No modulo normalisation: k can be up to 1e9. For N=5, K=7 the effective rotation is 2, but the buggy code calls reverseRange(nums, 0, 6) and reverseRange(nums, 7, 4) with indices past the array — undefined behaviour/wrong result.",
        "Even k = n only works by accident (it reverses the whole array twice); k > n reads/writes out of bounds. Normalise k %= n first, guard n == 0, then apply the three-reversal method."
      ],
      howToSpot: [
        "Any K up to 1e9 with N up to 1e5 is a modulo hint: K %= N.",
        "Sketch the 3-reverse method with N=5, K=2: reverse all → [5,4,3,2,1]; reverse first 2 → [4,5,3,2,1]; reverse rest → [4,5,1,2,3]."
      ],
      complexity: "O(N) time, O(1) extra space with three reversals (or O(N) extra with a new array).",
      tests: [
        { in: "nums=[1,2,3,4,5], k=2", out: "[4,5,1,2,3]", note: "Normal case" },
        { in: "nums=[1,2,3], k=3", out: "[1,2,3]", note: "k == n → k%=n = 0" },
        { in: "nums=[1,2,3,4,5], k=7", out: "[4,5,1,2,3]", note: "k > n — exposes the un-normalised k bug" },
        { in: "nums=[1], k=1000000000", out: "[1]", note: "Large k, single element" }
      ]
    },
    {
      id: "dbg-pair", title: "Equal Pair Counter", badge: "12 Nov recall drill", diff: "Easy", lang: "C++17", time: "15 min",
      hint: "Test four identical values [5,5,5,5]. The answer must be 2 ? trace what the buggy running total adds.",
      statement: "Given an array of positive integers, count the number of disjoint pairs of equal values. Each index can be used at most once. Constraints: 1 ≤ N ≤ 10^5, 1 ≤ arr[i] ≤ 10^9.",
      input: "arr = [1, 2, 1, 1, 3, 3]", output: "2",
      sampleWhy: "Value 1 appears 3 times → 1 pair (with 1 leftover). Value 2 appears once → 0. Value 3 appears twice → 1 pair. Total 2.",
      buggy: `long long countPairs(vector<int>& arr) {
    unordered_map<int, int> freq;
    long long pairs = 0;
    for (int x : arr) {
        freq[x]++;
        pairs += freq[x] / 2;   // BUG: adds 1 on 2nd, 1 on 3rd, 2 on 4th...
    }
    return pairs;
}`,
      fix: `long long countPairs(vector<int>& arr) {
    unordered_map<int, int> freq;
    long long pairs = 0;
    for (int x : arr) {
        freq[x]++;
        if (freq[x] % 2 == 0) pairs++;   // a new pair completes at counts 2, 4, 6...
    }
    return pairs;
}
// Alternative: after counting all frequencies:
// for (auto& [val, c] : freq) pairs += c / 2;`,
      bugs: [
        "Online overcount: freq[x] / 2 adds 1 at count 2, another 1 at count 3 (wrong — still 1 pair), another 2 at count 4. For four equal values it adds 0+1+1+2 = 4 instead of 2.",
        "Fix by counting pairs only when a new even occurrence completes: freq[x] % 2 == 0, or sum c/2 once at the end."
      ],
      howToSpot: [
        "Test four identical elements: [5,5,5,5] must give 2. A count of 4 signals a running-total double count.",
        "For ‘pairs/triples’ problems, prefer post-loop aggregation of frequencies — simpler to verify."
      ],
      complexity: "O(N) average time, O(N) extra space. arr[i] up to 1e9 rules out a direct frequency array — use unordered_map or sort.",
      tests: [
        { in: "arr=[1,2,1,1,3,3]", out: "2", note: "Odd count leaves one unpaired" },
        { in: "arr=[5,5,5,5]", out: "2", note: "Catches running-total overcount" },
        { in: "arr=[7]", out: "0", note: "Single element" }
      ]
    },
    {
      id: "dbg-binary", title: "First Occurrence Binary Search", badge: "Bug-family drill", diff: "Medium", lang: "C++17", time: "20 min",
      hint: "With duplicates [1,2,2,2,3], which index does the buggy search return? To find the FIRST occurrence, which half must you keep searching after a match?",
      statement: "Given a sorted array nums (non-decreasing, may contain duplicates) and a target, return the smallest index where target appears, or -1 if absent. Constraints: 0 ≤ N ≤ 10^5, must run in O(log N).",
      input: "nums = [1,2,2,2,3,4], target = 2", output: "1",
      sampleWhy: "Target 2 appears at indices 1, 2, 3. The smallest is 1.",
      buggy: `int firstOccurrence(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    int ans = -1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (nums[mid] == target) {
            ans = mid;
            lo = mid + 1;        // BUG 1: goes right (finds last, not first)
        } else if (nums[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return ans;
}`,
      fix: `int firstOccurrence(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    int ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // overflow-safe
        if (nums[mid] == target) {
            ans = mid;
            hi = mid - 1;               // search left half for earlier index
        } else if (nums[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return ans;
}`,
      bugs: [
        "On a match, lo = mid + 1 searches the right half and returns the LAST occurrence. For the first occurrence, record ans and set hi = mid - 1.",
        "mid = (lo + hi) / 2 can overflow for very large indices; use lo + (hi - lo) / 2 (minor here, but good practice and a common planted bug in larger ranges)."
      ],
      howToSpot: [
        "Identify whether the task wants first, last, any, or count. ‘First’ means keep searching left after a match.",
        "Test with all duplicates: [2,2,2], target=2. A first-occurrence function must return 0."
      ],
      complexity: "O(log N) time, O(1) space. Works even with duplicates because we keep halving after a match.",
      tests: [
        { in: "nums=[1,2,2,2,3,4], target=2", out: "1", note: "Duplicates" },
        { in: "nums=[2,2,2], target=2", out: "0", note: "All equal" },
        { in: "nums=[], target=5", out: "-1", note: "Empty array" },
        { in: "nums=[1,3,5], target=4", out: "-1", note: "Absent target" }
      ]
    },
    {
      id: "dbg-third", title: "Third Largest Distinct Element", badge: "Interview + debugging drill", diff: "Medium", lang: "C++17", time: "20 min",
      hint: "Test [-1,-2,-3,-4] and [5,1,9,9,3,7]. Watch the initial values, the duplicate 9, and an array with fewer than 3 distinct values.",
      statement: "Return the third largest DISTINCT element in an integer array. If fewer than three distinct values exist, return -1. Values can be negative. Constraints: 1 ≤ N ≤ 10^5, values in [-10^9, 10^9].",
      input: "nums = [5, 1, 9, 9, 3, 7]", output: "5",
      sampleWhy: "Distinct values descending: 9, 7, 5, 3, 1. Third largest is 5. Duplicate 9 must not occupy multiple ranks.",
      buggy: `int thirdLargest(vector<int>& nums) {
    int first = 0, second = 0, third = 0;   // BUG 1: 0 breaks for negatives
    for (int x : nums) {
        if (x > first) {
            third = second; second = first; first = x;
        } else if (x > second) {            // BUG 2: duplicates of first shift in
            third = second; second = x;
        } else if (x > third) {
            third = x;
        }
    }
    return third;                           // BUG 3: never detects < 3 distinct values
}`,
      fix: `int thirdLargest(vector<int>& nums) {
    long long first = LLONG_MIN, second = LLONG_MIN, third = LLONG_MIN;
    for (int x : nums) {
        long long v = x;
        if (v == first || v == second) continue;   // ignore duplicates
        if (v > first) {
            third = second; second = first; first = v;
        } else if (v > second) {
            third = second; second = v;
        } else if (v > third) {
            third = v;
        }
    }
    return third == LLONG_MIN ? -1 : (int)third;
}`,
      bugs: [
        "Initialising top values to 0 fails for arrays of negatives (e.g., [-1,-2,-3] would return 0). Use LLONG_MIN / sentinel optional flags.",
        "No duplicate guard: a second 9 enters ‘else if (x > second)’ and corrupts second/third. Skip v == first / v == second.",
        "No count/sentinel check: an array with fewer than 3 distinct values still returns a number. Return -1 if third was never filled."
      ],
      howToSpot: [
        "Always test: negatives, duplicates, exactly 2 distinct values, N < 3.",
        "When a problem says DISTINCT, explicitly reject values equal to existing top slots before ranking."
      ],
      complexity: "O(N) time, O(1) space. Alternative: sort descending and scan for 3 distinct values — O(N log N), simpler but slower.",
      tests: [
        { in: "nums=[5,1,9,9,3,7]", out: "5", note: "Duplicates ignored" },
        { in: "nums=[-1,-2,-3,-4]", out: "-2", note: "Negative values" },
        { in: "nums=[1,2]", out: "-1", note: "Fewer than 3 distinct" },
        { in: "nums=[2,2,2]", out: "-1", note: "Only one distinct" }
      ]
    },
    {
      id: "dbg-parentheses", title: "Valid Parentheses", badge: "Stack bug drill", diff: "Easy–Medium", lang: "C++17", time: "15 min",
      hint: "Trace '(]' and '))'. Check the stack before top()/pop() and whether the closing bracket type is actually compared.",
      statement: "Given a string s containing only the characters '(', ')', '{', '}', '[' and ']', return true if the brackets are valid: every opening bracket is closed by the same type in the correct order. Constraints: 1 ≤ |s| ≤ 10^4.",
      input: "s = \"([{}])\" → true; s = \"(]\" → false", output: "true / false",
      sampleWhy: "([{}]) closes in LIFO order: { } then [ ] then ( ). For (], the closing ] does not match the top (.",
      buggy: `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            // BUG 1: no empty-stack check before top()
            char top = st.top();
            if (c == ')' ) st.pop();          // BUG 2: only checks some types? see fix
            else if (c == '}') st.pop();
            else if (c == ']') st.pop();
            (void)top;                         // top computed but never compared
        }
    }
    return st.empty();
}`,
      fix: `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            if (st.empty()) return false;      // closing bracket with nothing open
            char top = st.top();
            if ((c == ')' && top != '(') ||
                (c == '}' && top != '{') ||
                (c == ']' && top != '[')) return false;
            st.pop();
        }
    }
    return st.empty();                         // unclosed openings remain → false
}`,
      bugs: [
        "No empty-stack check: input “)” calls st.top() on an empty stack → undefined behaviour/crash. Return false immediately.",
        "It pops for any closing bracket without checking that the type matches the top. “(]” would wrongly become valid."
      ],
      howToSpot: [
        "For stack problems, check the two classic edges: empty stack on pop/top, and leftover elements at the end.",
        "Trace “(]”: push (; closing ] must compare top '(' with '[' and reject."
      ],
      complexity: "O(N) time, O(N) worst-case space (all opening brackets).",
      tests: [
        { in: "s=\"([{}])\"", out: "true", note: "Nested valid" },
        { in: "s=\"(]\"", out: "false", note: "Type mismatch" },
        { in: "s=\"))\"", out: "false", note: "Empty-stack pop" },
        { in: "s=\"((\"", out: "false", note: "Unclosed openings" }
      ]
    },
    {
      id: "dbg-subarray", title: "Count Subarrays in [L, R] (Prefix/Sliding Bug)", badge: "Window bug drill", diff: "Medium", lang: "C++17", time: "20 min",
      hint: "Inclusive [L, R] = atMost(R) minus atMost(L - 1). Also test a single element larger than X: can left pass right?",
      statement: "Given an array of positive integers and L, R, count contiguous subarrays whose sum lies in [L, R]. This is the same family as the 12 Nov oil-carts recall, but written with a two-pointer window for larger constraints: N ≤ 2×10^5.",
      input: "arr = [1, 2, 3], L = 3, R = 4", output: "2",
      sampleWhy: "[3] and [1,2] have sums 3; [1,2,?] no; [3] + next is 6 > 4 and positives let the window shrink. Count = 2.",
      buggy: `// countAtMost(X): number of subarrays with sum <= X, assuming all arr[i] > 0
long long countAtMost(vector<int>& arr, long long X) {
    if (X < 0) return 0;
    int n = arr.size(), left = 0;
    long long sum = 0, ans = 0;
    for (int right = 0; right < n; right++) {
        sum += arr[right];
        while (sum > X) {                // shrink until sum <= X
            sum -= arr[left];
            left++;                      // BUG 1: what if left passes right?
        }
        ans += right - left + 1;
    }
    return ans;
}
long long countInRange(vector<int>& arr, long long L, long long R) {
    return countAtMost(arr, R) - countAtMost(arr, L);   // BUG 2: should be L-1
}`,
      fix: `long long countAtMost(vector<int>& arr, long long X) {
    if (X < 0) return 0;
    int n = arr.size(), left = 0;
    long long sum = 0, ans = 0;
    for (int right = 0; right < n; right++) {
        sum += arr[right];
        while (left <= right && sum > X) {
            sum -= arr[left++];
        }
        // after loop, left <= right + 1; if left > right, window empty → adds 0
        ans += right - left + 1;         // when left == right+1, adds 0
    }
    return ans;
}
long long countInRange(vector<int>& arr, long long L, long long R) {
    return countAtMost(arr, R) - countAtMost(arr, L - 1);  // inclusive [L, R]
}`,
      bugs: [
        "When a single element exceeds X, the while loop can shrink left past right. With the condition left <= right, it stops with an empty window (left = right+1), and right - left + 1 = 0. Without that guard, sum may go negative and left can pass right — subtle wrong counts.",
        "Range [L, R] = (sum ≤ R) − (sum < L) = countAtMost(R) − countAtMost(L − 1). Using L instead of L−1 drops all subarrays whose sum equals L."
      ],
      howToSpot: [
        "Inclusive lower bound L means subtract sums ≤ L−1, never sums ≤ L. Test with L=3 on [1,2,3]: countAtMost(3)=3 ([1],[2],[3],[1,2]? actually [1,2]=3 so 4) etc. — just test equality endpoints.",
        "For sliding-window shrink loops, test an element larger than the threshold (e.g., arr=[5], X=1) to see whether left crosses right."
      ],
      complexity: "Each pointer moves at most N times → O(N) time, O(1) extra space (same array, no prefix array needed) for positive numbers.",
      tests: [
        { in: "arr=[1,2,3], L=3, R=4", out: "2", note: "Boundary L=3 included" },
        { in: "arr=[5], L=1, R=4", out: "0", note: "Single element > R" },
        { in: "arr=[2,2], L=4, R=4", out: "1", note: "Whole array inclusive upper" }
      ]
    },
    {
      id: "dbg-islands", title: "Number of Islands (BFS Bug)", badge: "13–16 LPA pattern drill", diff: "Medium", lang: "C++17", time: "20 min",
      hint: "Find the visited mechanism. Without flipping cells to '0' (or using a visited array), what happens when two land cells look at each other?",
      statement: "Given an m × n grid of '1' (land) and '0' (water), count the number of islands. An island is connected 4-directionally (up/down/left/right) and surrounded by water or grid edges. Constraints: 1 ≤ m, n ≤ 300.",
      input: "grid = [[\"1\",\"1\",\"0\"],[\"0\",\"1\",\"0\"],[\"1\",\"0\",\"1\"]]", output: "3",
      sampleWhy: "Top-left island has (0,0),(0,1),(1,1). Bottom-middle (2,0) is separate; bottom-right (2,2) is separate. Total 3.",
      buggy: `int numIslands(vector<vector<char>>& grid) {
    int m = grid.size(), n = grid[0].size(), count = 0;
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            queue<pair<int,int>> q;
            q.push({r, c});
            while (!q.empty()) {
                auto [cr, cc] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = cr + dr[d], nc = cc + dc[d];
                    if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                    if (grid[nr][nc] == '1') {
                        q.push({nr, nc});       // BUG 1: never marks visited
                        // BUG 2: no marking on push → cycles / infinite loop
                    }
                }
            }
        }
    }
    return count;
}`,
      fix: `int numIslands(vector<vector<char>>& grid) {
    if (grid.empty() || grid[0].empty()) return 0;
    int m = grid.size(), n = grid[0].size(), count = 0;
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            queue<pair<int,int>> q;
            q.push({r, c});
            grid[r][c] = '0';               // mark visited when enqueued
            while (!q.empty()) {
                auto [cr, cc] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = cr + dr[d], nc = cc + dc[d];
                    if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                    if (grid[nr][nc] == '1') {
                        grid[nr][nc] = '0'; // mark before pushing
                        q.push({nr, nc});
                    }
                }
            }
        }
    }
    return count;
}`,
      bugs: [
        "Never marks visited cells. Neighbours keep seeing '1' and push each other forever (or explode memory).",
        "Mark a cell '0' (or keep a visited array) at the moment you enqueue it, not when you pop it. Marking on pop still allows duplicates in the queue."
      ],
      howToSpot: [
        "Any BFS/DFS on a graph or grid needs a visited mechanism. If you cannot find one, that is the bug.",
        "For BFS shortest paths, marking on enqueue preserves level-order correctness. For DFS, mark on entry."
      ],
      complexity: "O(m×n) time, O(m×n) worst-case queue/recursion space. Each land cell is enqueued once.",
      tests: [
        { in: "grid=[[\"1\",\"1\",\"0\"],[\"0\",\"1\",\"0\"],[\"1\",\"0\",\"1\"]]", out: "3", note: "Mixed shapes" },
        { in: "grid=[[\"1\",\"1\"],[\"1\",\"1\"]]", out: "1", note: "One connected block" },
        { in: "grid=[[\"0\"]]", out: "0", note: "No land" }
      ]
    }
  ],

  aiCoding: [
    {
      id: "ac1", title: "Minimum Category Replacements", source: "2026 drive · recalled twice (5 Oct, Nov)", diff: "Easy", time: "20 min",
      statement: "Given N students and an array of N categories where each category is 1, 2 or 3, in one operation you may replace any element with any category. Find the minimum number of replacements needed so that all elements belong to the same category. Print one integer.",
      constraints: ["1 ≤ N ≤ 10^5", "arr[i] ∈ {1, 2, 3}", "Function or stdin/stdout depending on the platform — read the format on screen"],
      examples: [{ input: "5\n1 3 2 3 3", output: "2", why: "Category 3 occurs 3 times (max). Replace the other two → N − 3 = 2." }],
      hint: "To minimise replacements, keep the category that already appears most often. You only need the maximum frequency.",
      insight: "Answer = N − max(freq[1], freq[2], freq[3]). One pass with three counters. O(N) time, O(1) extra space. No sorting or extra array needed.",
      approach: ["Count occurrences of 1, 2, 3 in one pass.", "Keep the maximum count.", "Return N − maxCount."],
      complexity: "Time O(N) · Space O(1)",
      prompt: "You are implementing a C++17 function. Read N, then N integers where each value is 1, 2 or 3. Keep the category with the maximum frequency; every other element must be replaced once. Return N minus the maximum frequency. Use a single pass and three counters, O(N) time and O(1) extra space. Handle N = 1. Output only the required code, no explanations.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; 
    if (!(cin >> n)) return 0;
    int cnt[4] = {0, 0, 0, 0};
    for (int i = 0; i < n; ++i) { int x; cin >> x; ++cnt[x]; }
    cout << n - max({cnt[1], cnt[2], cnt[3]}) << '\\n';
    return 0;
}`
    },
    {
      id: "ac2", title: "Count Equal Pairs (‘Pairs of Shoes’)", source: "2026 drive · 12 Nov recall", diff: "Easy", time: "20 min",
      statement: "Given an array of positive integers, count how many disjoint pairs of equal values you can form. Each array element can be used in at most one pair. Print the number of pairs.",
      constraints: ["1 ≤ N ≤ 10^5", "1 ≤ arr[i] ≤ 10^9", "Values are large → unordered_map or sorting, not a direct array frequency table"],
      examples: [{ input: "6\n1 2 1 1 3 3", output: "2", why: "1 occurs 3 times → 1 pair; 3 occurs 2 times → 1 pair; 2 occurs once → 0. Total 2." }],
      hint: "For each distinct value with frequency f, it contributes floor(f/2) pairs. Sum this over all values.",
      insight: "Count frequencies then sum f/2; or online, increment pairs whenever the new frequency is even. O(N) average time, O(N) space. Remember to select the right language before prompting.",
      approach: ["Count frequencies of each value in an unordered_map.", "Sum freq[x] / 2 over all keys (or count when freq[x] % 2 == 0 online).", "Print total pairs as long long."],
      complexity: "Time O(N) average · Space O(N)",
      prompt: "Write a C++17 program. Input: N, then N positive integers up to 1e9. Count disjoint pairs of equal values; each index can be used once. Use an unordered_map<int,int> to count frequencies, then sum f/2 for every value. Use long long for the answer. O(N) average time, O(N) space. Handle N = 1. Read from stdin and print one integer. Output code only.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    unordered_map<int,int> freq;
    freq.reserve(n * 2);
    long long pairs = 0;
    for (int i = 0; i < n; ++i) {
        int x; cin >> x;
        if (++freq[x] % 2 == 0) ++pairs;
    }
    cout << pairs << '\\n';
    return 0;
}`
    },
    {
      id: "ac3", title: "Next Greater Element (to the right)", source: "2026 drive · 14 Oct recall", diff: "Medium", time: "25 min",
      statement: "Given an array arr of N integers, for every index i find the first element to the right (j > i) that is strictly greater than arr[i]. If no such element exists, the answer for i is -1. Return the array of answers.",
      constraints: ["1 ≤ N ≤ 2×10^5", "|arr[i]| ≤ 10^9", "Target complexity O(N); an O(N²) scan will time out"],
      examples: [{ input: "4\n4 5 2 25", output: "5 25 25 -1", why: "4→5, 5→25, 2→25, 25→none (-1)." }, { input: "3\n2 2 3", output: "3 3 -1", why: "Strictly greater: the second 2 is skipped for the first 2 because it is equal, not greater." }],
      hint: "Process from right to left with a stack of candidates that are strictly greater. Pop everything ≤ current before answering.",
      insight: "Monotonic decreasing stack (from bottom to top). Right-to-left: while stack top ≤ arr[i], pop; answer = top or -1; push i. Each index enters/leaves once → O(N).",
      approach: ["Create stack of indices and answer array initialised to -1.", "Iterate i from N−1 down to 0.", "While stack non-empty and arr[stack.top()] ≤ arr[i], pop.", "If stack non-empty, ans[i] = arr[stack.top()]; push i.", "Print ans."],
      complexity: "Time O(N) · Space O(N)",
      prompt: "Solve Next Greater Element in C++17. Input: N, then N integers. For each i, output the first element to the right strictly greater than arr[i], otherwise -1. N up to 2e5. Use a monotonic stack scanning from right to left: pop while top value <= current, answer with top or -1, then push the current index. O(N) time, O(N) space. Handle duplicates as strictly greater, and N = 1. Output only the complete code.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    vector<long long> ans(n, -1);
    vector<int> st; st.reserve(n);
    for (int i = n - 1; i >= 0; --i) {
        while (!st.empty() && a[st.back()] <= a[i]) st.pop_back();
        if (!st.empty()) ans[i] = a[st.back()];
        st.push_back(i);
    }
    for (int i = 0; i < n; ++i) cout << ans[i] << (i + 1 == n ? '\\n' : ' ');
    return 0;
}`
    },
    {
      id: "ac4", title: "Maximum Prime Subarray Sum", source: "2026 drive · 12 Oct recall (‘largest prime from subarray’)", diff: "Medium–Hard", time: "30 min",
      statement: "Given an array of N positive integers, find the maximum sum of a contiguous subarray such that the sum is a prime number. If no subarray has a prime sum, print -1. (Lab constraints fix the ambiguity in the recall: N ≤ 2000, arr[i] ≤ 200; read the real constraints carefully on exam day.)",
      constraints: ["1 ≤ N ≤ 2000", "1 ≤ arr[i] ≤ 200", "Total sum ≤ 4×10^5 → sieve up to total sum"],
      examples: [{ input: "6\n1 2 3 4 5 1", output: "13", why: "Subarray [3,4,5,1] has sum 13 (prime). No contiguous subarray has a larger prime sum (total 16; 5-element windows sum 15; 4-element sums include 14, 10, 13, 11? [4,5,1]? that is 3 elements = 10; [2,3,4,5]=14; [3,4,5,1]=13)." }],
      hint: "Use prefix sums to get any subarray sum in O(1), sieve primes up to the total sum, then check subarrays from longest/highest sum and track the best prime.",
      insight: "Brute force all O(N²) subarrays with O(1) sum lookup. Precompute prime sieve up to total sum. Prune: if current sum ≤ best, skip (positive values). With N ≤ 2000, ~2M checks is fine. If the real exam has N = 1e5, stop and re-read: a different observation is intended.",
      approach: ["Compute prefix sums and total sum.", "Sieve of Eratosthenes up to total sum.", "For each start i, accumulate sum for j = i..N−1; if prime, update best.", "Print best or -1 if none."],
      complexity: "Time O(N² + S log log S) · Space O(N + S), S = total sum",
      prompt: "Write a C++17 solution. Input N (<= 2000), then N positive integers (<= 200). Find the maximum sum of a contiguous subarray whose sum is prime; print -1 if none. Use prefix sums + Sieve of Eratosthenes up to the total sum, check all O(N^2) subarrays. Use long long for sums. Do not use sorting or a sliding window because primality is not monotonic. Output code only with the required stdin/stdout format.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<int> a(n);
    long long total = 0;
    for (int &x : a) { cin >> x; total += x; }
    vector<bool> isPrime(total + 1, true);
    if (total >= 0) isPrime[0] = false;
    if (total >= 1) isPrime[1] = false;
    for (long long p = 2; p * p <= total; ++p)
        if (isPrime[p])
            for (long long q = p * p; q <= total; q += p) isPrime[q] = false;
    long long best = -1;
    for (int i = 0; i < n; ++i) {
        long long sum = 0;
        for (int j = i; j < n; ++j) {
            sum += a[j];
            if (sum > best && isPrime[sum]) best = sum;
        }
    }
    cout << best << '\\n';
    return 0;
}`
    },
    {
      id: "ac5", title: "Circular Route Cost (Bridge from Debugging)", source: "Lab drill · 5 Oct debugging family", diff: "Easy–Medium", time: "20 min",
      statement: "A pointer starts at position 1 on a circle of N positions numbered 1..N. You are given Q target positions. For each target, move clockwise only; one step costs 1. After reaching it, the next move starts from that target. Print the total cost.",
      constraints: ["1 ≤ N ≤ 10^9", "1 ≤ Q ≤ 2×10^5", "Use 64-bit integers for the total"],
      examples: [{ input: "5 2\n4 1", output: "5", why: "1→4 = 3 clockwise steps; 4→1 = 2 steps; total 5." }],
      hint: "Clockwise distance from cur to target is (target − cur + N) % N. Update cur after each target.",
      insight: "One pass, O(Q), O(1) space. The two bugs in the exam version were the wrong direction formula and not updating cur.",
      approach: ["Set cur = 1, total = 0.", "For each target: total += (target − cur + N) % N; cur = target.", "Print total."],
      complexity: "Time O(Q) · Space O(1)",
      prompt: "Write C++17 code. Input: N and Q, then Q target positions (1..N). The pointer starts at 1 and moves only clockwise on a circle of size N; one step costs 1. For each target, add (target - cur + N) % N to total and set cur = target. Use long long. O(Q) time, O(1) space. Output one integer. Code only.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n, q; cin >> n >> q;
    long long cur = 1, total = 0;
    while (q--) {
        long long t; cin >> t;
        total += (t - cur + n) % n;
        cur = t;
    }
    cout << total << '\\n';
    return 0;
}`
    },
    {
      id: "ac6", title: "Product of Array Except Self", source: "13 LPA interview recall · LeetCode 238", diff: "Medium", time: "25 min",
      statement: "Given an integer array nums of length N, return an array answer where answer[i] is the product of all elements of nums except nums[i]. Do not use division. Solve in O(N) time. (Follow-up: do it with O(1) extra space excluding the output array.)",
      constraints: ["2 ≤ N ≤ 10^5", "−30 ≤ nums[i] ≤ 30", "The product of any prefix/suffix fits in a 32-bit integer per problem guarantee; use long long to be safe"],
      examples: [{ input: "5\n-1 1 0 -3 2", output: "0 0 6 0 0", why: "There is one zero at index 2: every product except nums[2] includes that zero → 0. Except index 2: (-1)(1)(-3)(2) = 6." }],
      hint: "Prefix products on the left × suffix products on the right. You can store prefix in the answer array, then sweep from right maintaining one suffix variable.",
      insight: "O(N) with prefix and suffix products. No division → handles zeros naturally. Explain the two-pass invariant in your prompt.",
      approach: ["Initialize ans with prefix products: ans[i] = product of nums[0..i−1].", "Sweep right to left with variable suffix = product of nums[i+1..N−1]; ans[i] *= suffix; update suffix *= nums[i].", "Return ans."],
      complexity: "Time O(N) · Space O(1) extra (output array not counted)",
      prompt: "Write C++17 code for Product of Array Except Self. Input N and N integers. Return an array where ans[i] is the product of all elements except nums[i]. Do not use division. Use the O(N) prefix/suffix method: store prefix products in ans, then sweep right-to-left with a running suffix variable. O(N) time, O(1) extra space excluding ans. Use long long internally. Handle zeros. Output code only.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n), ans(n, 1);
    for (auto &x : a) cin >> x;
    long long pref = 1;
    for (int i = 0; i < n; ++i) { ans[i] = pref; pref *= a[i]; }
    long long suff = 1;
    for (int i = n - 1; i >= 0; --i) { ans[i] *= suff; suff *= a[i]; }
    for (int i = 0; i < n; ++i) cout << ans[i] << (i + 1 == n ? '\\n' : ' ');
    return 0;
}`
    },
    {
      id: "ac7", title: "Group Anagrams", source: "13 LPA interview recall · LeetCode 49", diff: "Medium", time: "25 min",
      statement: "Given an array of N lowercase strings, group the anagrams together. An anagram uses exactly the same letters with the same counts, in any order. Return the groups in any order.",
      constraints: ["1 ≤ N ≤ 10^4", "0 ≤ words[i].length ≤ 100", "Lowercase English letters"],
      examples: [{ input: "6\neat tea tan ate nat bat", output: "[eat,tea,ate] [tan,nat] [bat]", why: "eat/tea/ate share sorted signature aet; tan/nat share ant; bat → abt." }],
      hint: "Two words are anagrams iff their character-count signature (or sorted string) is equal. Use that signature as a hash-map key.",
      insight: "For each word build a frequency signature (26 counts or sorted string), map signature → list of words. O(total characters) with counting key, O(L log L) per word with sort. Too slow to compare pairwise O(N²·L).",
      approach: ["Create unordered_map<string, vector<string>>.", "For each word, compute sorted copy (simplest) or 26-count key.", "Append word to groups[key].", "Collect all vectors."],
      complexity: "Time O(N·L log L) with sorting key (or O(N·L) with count key) · Space O(N·L)",
      prompt: "Write C++17 code for Group Anagrams. Input N and N lowercase strings. Group words that are anagrams. Use an unordered_map keyed by the sorted form of each word (or a 26-count signature). N up to 1e4, length up to 100. O(N*L log L) time with sorting, O(N*L) space. Handle empty strings. Output each group on its own line. Code only.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    unordered_map<string, vector<string>> groups;
    for (int i = 0; i < n; ++i) {
        string w; cin >> w;
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    for (auto &[key, vec] : groups) {
        for (size_t i = 0; i < vec.size(); ++i) cout << vec[i] << (i + 1 == vec.size() ? '\\n' : ' ');
    }
    return 0;
}`
    },
    {
      id: "ac8", title: "Top K Frequent Elements", source: "Lab drill · FastPrep reports", diff: "Medium", time: "25 min",
      statement: "Given an integer array nums and an integer K, return the K most frequent elements. You may return the answer in any order. Aim for better than O(N log N) when K is small.",
      constraints: ["1 ≤ N ≤ 10^5", "K is in [1, number of distinct elements]", "Values can be negative"],
      examples: [{ input: "6 2\n1 1 1 2 2 3", output: "1 2", why: "1 appears 3 times, 2 appears 2 times, 3 appears once. Top 2 = 1, 2." }],
      hint: "Frequency map + min-heap of size K, or bucket sort by frequency.",
      insight: "unordered_map counts; min-heap (frequency, value) size K gives O(N log K). If asked for O(N), bucket sort frequencies: buckets[f] = values with frequency f, scan from N down.",
      approach: ["Count frequencies.", "Push (freq, value) into a min-heap; if size > K pop smallest.", "Extract heap values."],
      complexity: "Time O(N log K) average with heap · Space O(N)",
      prompt: "Write C++17 code. Input N and K, then N integers (can be negative). Print the K most frequent elements. Build an unordered_map frequency table, then use a min-heap of size K keyed by frequency: for each (value, freq), push and if heap size > K pop the minimum frequency. O(N log K) average time, O(N) space. Output K values separated by spaces. Code only.",
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k; cin >> n >> k;
    unordered_map<int,int> freq;
    for (int i = 0; i < n; ++i) { int x; cin >> x; ++freq[x]; }
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    for (auto &[val, f] : freq) {
        pq.push({f, val});
        if ((int)pq.size() > k) pq.pop();
    }
    while (!pq.empty()) { cout << pq.top().second << ' '; pq.pop(); }
    cout << '\\n';
    return 0;
}`
    }
  ],

  interview: {
    recalls: [
      {
        pkg: "5.75 LPA · dev_<commit>", role: "Software Engineer (SAP domain)", date: "28 Oct 2026 · in-person", tag: "Selected",
        points: [
          "Resume walkthrough then multiple cross-questions on projects + core fundamentals — depth over breadth.",
          "Domain-fit check: no SAP background → honest answer about transferable fundamentals and willingness to learn was accepted.",
          "General/HR questions; interviewer typed notes, handshake, result at the end.",
          "Lesson: every resume line is fair game two levels deep. Do not fake a domain."
        ]
      },
      {
        pkg: "11 LPA · alpha_<stack>", role: "Software Engineer · Bengaluru", date: "22 Oct 2026 · panel of 3 candidates", tag: "Panel-dependent",
        points: [
          "C1: projects only — proudest project, challenges, why team collaboration, disagreements + resolution, contribution; MCP question; why MongoDB vs relational; strengths/weaknesses; explain a technical concept to a layperson. No DSA.",
          "C2: Sudoku Solver; explain + code BFS and DFS and their difference; projects; reasoning series 4, 9, 20, 43, ? → 90 (×2 +1, +2, +3, +4).",
          "C3: projects, Why Capgemini?, general HR. 30–40 min.",
          "Lesson: projects + communication are highest yield; still be ready to write BFS/DFS and basic DSA."
        ]
      },
      {
        pkg: "13 LPA · alpha_<stack>", role: "Software Engineer · Bengaluru", date: "22 Oct 2026 · 2 candidates", tag: "Technical + puzzles",
        points: [
          "C1: C++ polymorphism with example; AI hallucination + how to reduce it; how you use AI daily; Product of Array Except Self; 4-litre jug puzzle (3L & 5L); 8 balls heavier-ball puzzle; SQL exposure (conceptual, no query).",
          "C2: Group Anagrams; second minimum element in O(N); final coordinates from moves L/R/U/D; four pillars of OOP; self-join concept; 3L/5L jug; recent movie story; what do you know about Capgemini.",
          "Projects asked in both; ~30–35 min.",
          "Lesson: C++ OOP + AI answers + array/string mediums + SQL self-join + classic puzzles + clear communication."
        ]
      },
      {
        pkg: "Core / 4–7.5 LPA (general reports)", role: "Developer roles", date: "Oct–Nov 2026", tag: "Recurring themes",
        points: [
          "Third largest / second largest element in O(N); reverse a string; arrays.",
          "SQL queries: joins, GROUP BY, self-join, find duplicates, nth highest salary.",
          "Projects: explain architecture, database design, your exact contribution, hardest bug.",
          "HR: introduce yourself, why Capgemini, strengths/weaknesses, hobbies, teamwork/conflict, willingness to relocate/shift/learn."
        ]
      }
    ],
    projectQuestions: [
      "What problem does the project solve, and who is the user?",
      "Draw/describe the architecture: frontend → API → database → external services.",
      "Why did you choose each major technology (e.g., MongoDB vs SQL, React vs plain JS, framework X)?",
      "Which files/modules did YOU write, and roughly how many lines?",
      "What is the hardest bug you fixed? How did you trace it?",
      "How did you handle authentication, validation and errors?",
      "What happens under 10× traffic? What is the bottleneck?",
      "What are the top 2 limitations or security risks of your project?",
      "What would you change if you rebuilt it?",
      "Tell me about a disagreement in the team and how you resolved it.",
      "How did you test it? What edge cases did you cover?",
      "If I change one requirement (e.g., add pagination / multi-tenancy), how would you modify it?"
    ],
    flashcards: [
      { tag: "AI", q: "What is hallucination, and what are the top mitigations?", a: "Fluent, confident false/fabricated output. Mitigate with grounding (RAG + citations), validation/tests, lower temperature when repeatability helps, constrained output formats, and human review. Prompting alone cannot eliminate it." },
      { tag: "AI", q: "RAG vs fine-tuning — when do you choose which?", a: "RAG for fresh/private/citable knowledge without retraining (docs change, need citations). Fine-tuning for stable style/format/behaviour on plenty of examples. Deterministic math/code → tools, not the LLM." },
      { tag: "AI", q: "What is an embedding and why use a vector database?", a: "Embedding = numeric vector representing meaning; similar meanings are close in vector space. Vector DB indexes embeddings for fast nearest-neighbour semantic search (RAG retrieval, dedup, recommendations)." },
      { tag: "AI", q: "How does an AI agent loop work, and what guardrails does it need?", a: "Plan → call tool/act → observe → refine → stop when goal met. Guardrails: max steps, timeouts/retries, cost limits, least-privilege tools, validation, human approval for risky or irreversible actions." },
      { tag: "AI", q: "What is prompt injection?", a: "Untrusted text (web page, document, email) contains instructions that hijack the model. Treat external content as data, separate instructions from content, restrict tool permissions, validate outputs, require human approval for sensitive actions." },
      { tag: "AI", q: "Why can the same prompt give different answers?", a: "Sampling randomness (temperature/top-p) at generation time — the model samples from a probability distribution over next tokens. Not retraining; set low temperature/seed for repeatability where supported." },
      { tag: "AI", q: "How do you evaluate an LLM feature before shipping?", a: "Representative golden set + edge/adversarial cases + regression suite; measure task accuracy, faithfulness/groundedness, safety/refusal, latency and cost. Monitor real traffic after release." },
      { tag: "DSA", q: "BFS vs DFS — data structures, complexity, use cases?", a: "BFS uses a queue; explores level by level; shortest path in unweighted graphs/grids; O(V+E) time, O(V) space. DFS uses recursion/stack; reachability, components, cycle detection, backtracking; O(V+E) time, O(V) worst-case space." },
      { tag: "DSA", q: "How do you find the second/third largest distinct element in O(N)?", a: "Maintain three variables initialised to a sentinel (not 0). For each x: skip duplicates of first/second; shift first→second→third when x > first; else shift second→third when x > second; else if x > third set third. Return -1 if third unfilled." },
      { tag: "DSA", q: "Product of Array Except Self in O(N) without division?", a: "ans[i] = prefix product before i; then right-to-left sweep with suffix product: ans[i] *= suffix; suffix *= nums[i]. O(N) time, O(1) extra space excluding output. Handles zeros." },
      { tag: "DSA", q: "Group Anagrams — optimal approach?", a: "Hash map keyed by sorted word (O(L log L) per word) or 26-letter frequency signature (O(L) per word). Append words to buckets. O(N·L) / O(N·L log L) time, O(N·L) space." },
      { tag: "DSA", q: "When is a monotonic stack the right tool?", a: "Next/previous greater or smaller element, stock span, largest rectangle in histogram, trapping rain water. Each index is pushed and popped once → O(N). Decide strictly greater vs greater-or-equal by what you pop." },
      { tag: "DSA", q: "Quicksort worst case and how to avoid it?", a: "Worst case O(n²) when pivots repeatedly split 0 / n−1 (e.g., sorted input with first/last pivot). Randomised or median-of-three pivot + smaller-side recursion / tail call gives expected O(n log n) and O(log n) stack." },
      { tag: "SQL", q: "Difference between WHERE and HAVING?", a: "WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY/aggregates. You cannot use COUNT/SUM directly in WHERE (use a subquery) and HAVING can use aggregate functions." },
      { tag: "SQL", q: "How do you find orders with no matching user, and users with no orders?", a: "No matching user: SELECT o.* FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE u.id IS NULL. Users with no orders: reverse the tables (users LEFT JOIN orders … WHERE o.id IS NULL)." },
      { tag: "SQL", q: "ROW_NUMBER vs RANK vs DENSE_RANK?", a: "ROW_NUMBER: unique 1,2,3,4 regardless of ties. RANK: ties share rank then gap (1,1,3). DENSE_RANK: ties share rank, no gap (1,1,2). Use DENSE_RANK for nth highest salary with ties." },
      { tag: "SQL", q: "Why can an index slow down a system despite speeding up reads?", a: "Every INSERT/UPDATE/DELETE must maintain indexes, using extra disk/memory and write latency. Too many indexes or unused indexes hurt. Composite index (a,b,c) only helps leftmost prefixes (a, a+b, a+b+c)." },
      { tag: "SQL", q: "Explain ACID in one line each.", a: "Atomicity: all-or-nothing transaction. Consistency: valid state/constraints preserved. Isolation: concurrent transactions don’t corrupt each other. Durability: committed data survives crashes." },
      { tag: "OOP", q: "Four pillars of OOP with one-line examples?", a: "Encapsulation: private balance + public deposit methods. Abstraction: interface exposing pay() but hiding gateway details. Inheritance: SavingsAccount extends Account. Polymorphism: Base* p; p->show() calls the derived override at runtime." },
      { tag: "OOP", q: "Why does a polymorphic base class need a virtual destructor?", a: "Deleting a Derived object through Base* calls only ~Base() if ~Base() is non-virtual → Derived resources leak/undefined behaviour. virtual ~Base() ensures Derived::~Derived() then Base::~Base()." },
      { tag: "OOP", q: "Overloading vs overriding?", a: "Overloading: same function name, different parameter types/count, compile-time resolution. Overriding: derived class redefines a virtual function with the same signature, runtime dispatch through base pointer/reference." },
      { tag: "CN", q: "What does HTTPS add over HTTP? What does it not solve?", a: "TLS gives confidentiality, integrity and server authentication. It does not prevent SQL injection, XSS, broken authorization or business-logic bugs." },
      { tag: "CN", q: "401 vs 403 vs 409 — one line each?", a: "401 Unauthorized: not authenticated / invalid credentials. 403 Forbidden: authenticated but not permitted. 409 Conflict: request conflicts with current state (duplicate/version collision)." },
      { tag: "CN", q: "How do you make a create-order API safe to retry?", a: "Require an Idempotency-Key header generated per client operation; server stores key → response/status and returns the original result on retry; unique DB constraint on the key prevents duplicates. PUT is naturally idempotent when replacing a known resource." },
      { tag: "Modern", q: "Container vs VM — key difference?", a: "Container packages app + deps and shares the host OS kernel (lightweight, fast, portable). VM runs a full guest OS on a hypervisor (heavier, stronger isolation). Containers do not guarantee zero vulnerabilities." },
      { tag: "Modern", q: "How do you safely undo a bad commit on a shared branch?", a: "git revert <commit> creates a new commit that inverses the change — no history rewrite. Avoid git reset --hard or rebasing shared public branches. For leaked secrets, revoke/rotate first, then purge history." },
      { tag: "Modern", q: "How do you fix a CI pipeline where tests take 19 of 23 minutes?", a: "Measure; parallelise/shard tests, cache dependencies, run impacted tests on PRs with nightly full suite, remove redundant/flaky tests. Keep quality gates and alerts." },
      { tag: "Modern", q: "How do you prevent retry storms and cascading failures?", a: "Bounded retries with exponential backoff + jitter, per-request deadlines/timeouts, circuit breakers, bulkheads, idempotency and load shedding. Never retry blindly in a tight loop." }
    ],
    puzzles: [
      { q: "Measure exactly 4 litres using only a 3-litre and a 5-litre jug (unlimited water, no markings).", a: "Fill 5L → pour into 3L (5L has 2, 3L full) → empty 3L → pour 2 from 5L into 3L → fill 5L → top up 3L (needs 1L) → 4L left in 5L.", steps: ["Fill 5L: (5, 0)", "Pour 5→3: (2, 3)", "Empty 3L: (2, 0)", "Pour 5→3: (0, 2)", "Fill 5L: (5, 2)", "Pour 5→3 until 3L full: (4, 3)"] },
      { q: "8 identical-looking balls; one is heavier. Find it in 2 weighings on a balance scale.", a: "Weigh 3 vs 3. If one side is heavier, the heavy ball is among those 3; if balanced, it is among the remaining 2. Second weighing: for 3 candidates weigh 1 vs 1 (heavier wins; if equal, the third is heavy). For 2 candidates weigh 1 vs 1.", steps: ["Split 3 / 3 / 2.", "Weigh 3 vs 3.", "If unbalanced: take the heavier group of 3, weigh 1 vs 1 → heavier or leftover.", "If balanced: weigh the remaining 2 → heavier."] },
      { q: "Find the next number: 4, 9, 20, 43, ?", a: "90. Pattern: ×2 + 1, ×2 + 2, ×2 + 3, ×2 + 4 → 43×2 + 4 = 90.", steps: ["4×2+1=9", "9×2+2=20", "20×2+3=43", "43×2+4=90"] },
      { q: "A string of moves starts at (0,0): L(−1,0), R(+1,0), U(0,+1), D(0,−1). Where do you end after UURDDL?", a: "Start (0,0): U→(0,1), U→(0,2), R→(1,2), D→(1,1), D→(1,0), L→(0,0). Final position (0, 0).", steps: ["Track x and y separately.", "Count: R=1, L=1 → x=0; U=2, D=2 → y=0.", "Final (0,0)."] },
      { q: "What is the angle between the hour and minute hands at 3:15?", a: "7.5°. At 3:15, minute hand = 15×6 = 90°. Hour hand = 3×30 + 15×0.5 = 97.5°. Difference = 7.5°.", steps: ["Minute hand: 6° per minute → 90°.", "Hour hand: 30° per hour + 0.5° per minute → 90° + 7.5° = 97.5°.", "|97.5 − 90| = 7.5°."] }
    ],
    hr: [
      "Tell me about yourself (60–90 sec: present → past highlight → why this role).",
      "Why Capgemini? Why this role / this track?",
      "Strengths and a real weakness + what you are doing about it.",
      "Explain a technical concept to a non-technical person (e.g., API, cloud, RAG).",
      "Hardest bug you fixed; a failure and what you learned.",
      "Team conflict or disagreement — how did you resolve it?",
      "How do you handle deadlines / multiple priorities?",
      "Are you willing to relocate, work in any technology/domain, and adapt to shift demands?",
      "Where do you see yourself in 3–5 years?",
      "Do you have any questions for us? (Ask about team/project/learning path.)"
    ]
  },

  sources: [
    {
      group: "Attached brief & JD (primary for this drive)",
      items: [
        { label: "Software Engineer JD – Regular (alpha_<stack>, dev_<commit>)", detail: "Eligibility, role expectations, values, DigiLocker/Aadhaar requirement; 2 pages." },
        { label: "Capgemini Exceller Campus Recruitment Experience Guide", detail: "One candidate’s drive experience: 40 MCQs, debugging, AI coding, cognitive, interview, ≈120 LOIs; packages 4.25–13 LPA." },
        { label: "Capgemini Technical Assessment Practice Set", detail: "40 curated MCQs: 20 AI Literacy + 20 technical; used as a baseline, not treated as leaked PYQs." },
        { label: "Capgemini Logical Reasoning Practice Paper", detail: "20 statement-based MCQs: syllogisms, conditional logic, assumptions, courses of action." },
        { label: "English Communication Practice Set 1", detail: "Grammar, business writing, situational chat/email, reading, listening, speaking prompts." },
        { label: "Cognitive Assessment Table", detail: "Motion Challenge (6 min), Grid Challenge (12 min), Logical Reasoning (25 min), Behavioural/ADEPT-15 (25 min)." },
        { label: "PSIT ERP screenshots (20 Dec 2026)", detail: "Job description shows dev_<commit> 5.75/7.5 LPA and alpha_<stack> 11/13 LPA; assessment journey: English, Technical, Cognitive, Debugging, AI-assisted Coding." }
      ]
    },
    {
      group: "Candidate experience threads (2027 batch, 2026 drives)",
      items: [
        { label: "5 Oct 2026 · AI Literacy, Technical, Debugging, AI-Assisted Coding & Cognitive (detailed Qs)", url: "https://www.reddit.com/r/TechInterviewsIndia/comments/1wy3nr9/capgemini_exceller_2027_experience_with_ques/" },
        { label: "5 Oct 2026 · Placement experience (same candidate, Reddit r/Capgemini_india)", url: "https://www.reddit.com/r/Capgemini_india/comments/1wy4f3a/capgemini_2026_placement_experience_5_oct_ai/" },
        { label: "Oct 2026 · 2027 assessment experience: circular debugging + category replacements", url: "https://www.reddit.com/r/Capgemini_india/comments/1wz0lih/capgemini_2027_assessment_experience_ai_technical/" },
        { label: "12 Oct 2026 · Technical assessment: prime subarray AI coding", url: "https://www.reddit.com/r/Capgemini_india/comments/1x47u7h/my_capgemini_technical_assessment_experience_12th/" },
        { label: "12 Nov 2026 · Oil carts debugging + equal pairs AI coding + 25-min debugging", url: "https://www.reddit.com/r/Capgemini_india/comments/1y062d6/capgemini_2026_placement_experience_12_nov_al/" },
        { label: "Oct 2026 · LPU OA: Selenium/TypeScript AI Literacy surprise + group-swaps recall", url: "https://www.reddit.com/r/Capgemini_india/comments/1x0kf3i/capgemini_oncampus_oa_experience_2026/" },
        { label: "14 Oct 2026 · Cleared MCQ, solved both coding, not shortlisted (next greater element, array rotation)", url: "https://www.reddit.com/r/Capgemini_india/comments/1x6kb5x/capgemini_2027_oncampus_drive_cleared_the_mcq/" },
        { label: "13 Oct 2026 · Alpha/Root 13–16 LPA HackerRank OA: products queries, prompt, React bug, wallet pagination", url: "https://www.reddit.com/r/Capgemini_india/comments/1x4qxjt/capgemini_root_mind_alpha_stack_1316_lpa/" },
        { label: "Alpha (13 LPA) / Root (16 LPA) AI-assisted coding round experience", url: "https://www.reddit.com/r/Capgemini_india/comments/1x56qou/capgemini_alpha_13_lpa_root_16_lpa_aiassisted/" },
        { label: "Nov 2026 · 5.75 LPA dev_<commit> selected interview experience (SAP)", url: "https://www.reddit.com/r/Capgemini_india/comments/1y48apw/capgemini_oncampus_interview_experience_575_lpa/" },
        { label: "11 LPA alpha_<stack> interview experience (3 candidates)", url: "https://www.reddit.com/r/Capgemini_india/comments/1xchnpo/capgemini_exceller_program_2027_11_lpa_oncampus/" },
        { label: "13 LPA alpha_<stack> interview experience (2 candidates)", url: "https://www.reddit.com/r/Capgemini_india/comments/1xcha2v/capgemini_exceller_program_2027_13_lpa_oncampus/" },
        { label: "20 Dec 2026 · Newest OA experience: 7.5/11 LPA core and 13/16 LPA separate papers", url: "https://www.reddit.com/r/Capgemini_india/comments/1ype893/capgemini_exceller_oa_experience_75_11_13_16_lpa/" },
        { label: "2 days ago · Campus recruitment process breakdown (40 MCQs, debugging, AI coding, cognitive, behavioural)", url: "https://www.reddit.com/r/Capgemini_india/comments/1ynwpiv/capgemini_campus_recruitment_process_my/" }
      ]
    },
    {
      group: "Secondary guides & public compilations (cross-checks only)",
      items: [
        { label: "FastPrep · Capgemini Exceller 2027 Assessment Guide", url: "https://www.fastprep.io/experience/capgemini-exceller-2027-assessment-guide-0hvk3jyc3j", detail: "Track triage, 6-part communication round report, debugging/score advice, root_mind 16 LPA interviewer report." },
        { label: "FACE Prep · Capgemini Exceller Assessment Framework 2026", url: "https://faceprep.in/article/capgemini-exceller-assessment-framework-2026-complete-guide/", detail: "Five-stage framework, elimination rule, package-tier context." },
        { label: "Tech6Sense · Capgemini Exceller 2027 Exam Pattern (5 Nov 2026)", url: "https://tech6sense.com/placement-prep/capgemini", detail: "Stage timings and what changed from 2026; explicitly caveated as candidate-compiled." },
        { label: "TechKala · Capgemini Exceller 2027 guide", url: "https://techkala.tech/capgemini-exceller-2027", detail: "Stage-by-stage guide with worked examples; commercial prep materials; treat claims like debugging topics as reported, not official." },
        { label: "OnlineStudy4U · Technical Assessment 2027 guide", url: "https://onlinestudy4u.in/capgemini-exceller-technical-assessment-2027/", detail: "Topic list: AI Literacy + programming logic, DSA, OOP, DBMS, SQL, APIs, Git, networks, cloud, security." },
        { label: "Reddit-compiled 200 hard scenario MCQs (Google Drive PDF)", url: "https://drive.google.com/file/d/1PyYGs6ljJkI24LF6-1oyrw0x0v--OurX/view", detail: "Public candidate-compiled practice bank; questions repeat and are not verified exam questions. Used only to sense-check topic phrasing." },
        { label: "GitHub · Capgemini Exceller 2027 pattern notes", url: "https://github.com/2KRISHNAYADAV/Capgemini-exceller-2027-complete", detail: "Community compilation; cross-checked against candidate threads; not treated as an official source." }
      ]
    }
  ]
};
