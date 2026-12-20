# 10-Day Capgemini Exceller 2027 — Preparation Plan

**Time budget:** ≈3.5–4.5 hours/day (≈38–42 hours total)  
**Built for:** `dev_<commit>` (5.75/7.5 LPA) and `alpha_<stack>` (11 LPA) core OA; includes notes for the separate 13–16 LPA Alpha/Root paper.  
**Interactive version:** open `index.html` → **10-Day Plan** (checkboxes and progress save in your browser).

---

## Daily non-negotiables (10–15 min each)

1. **Error log:** end every block with 3 lines — concept, trap, rule.
2. **Timer discipline:** average ≤65 s per MCQ; long scenarios ≤90 s; flag and move.
3. **Read the full stem first:** 2026 options were deliberately close; one condition changes the answer.
4. **Prompt discipline:** every coding answer gets a 60–140 word prompt covering approach, data structure, I/O, constraints, complexity, edge cases and code-only.
5. **No new topics after Day 8:** repair weak modules, rehearse logistics, sleep.

---

## At-a-glance plan

| Day | Theme | Core work (≈ time) | Deliverable / check |
|---|---|---|---|
| **1** | Diagnose & build the AI base | Diagnostic 15 Q (25m); AI Foundations notes (45m); AI Foundations MCQs (40m); SQL/DBMS baseline MCQs (40m); start error log (15m) | Know your weakest AI module; explain LLM mechanics, hallucination, RAG vs fine-tuning |
| **2** | Prompting + arrays/hashing | Prompting notes + prompt formula (40m); Prompt MCQs (30m); DSA arrays/strings/hash/two pointers/sliding window notes (45m); DSA MCQs (40m); Prompt Coach: Minimum Category Replacements (25m) | Prompt ≥7/9 checks & ≤600 tokens; recognise hash/window patterns instantly |
| **3** | RAG & agents + SQL joins | RAG/embeddings/agents/guardrails notes (50m); RAG MCQs (35m); SQL joins/group/having/subqueries/rank/index notes (45m); Debug Lab: Oil Carts + Right Rotate (45m); Prompt Coach: Next Greater Element (30m) | Separate RAG vs fine-tune vs agent; explain two debugging bugs aloud |
| **4** | Responsible AI + OOP/C++ | Responsible AI + AI Dev/Testing notes (50m); Responsible AI + Dev/Testing MCQs (45m); OOP/C++ virtual, ctor/dtor, overloading notes (40m); Debug Lab: Circular Dial + First-Occurrence Binary Search (40m); Prompt Coach: Max Prime Subarray Sum (30m) | Spot XSS/PII/bias/eval traps; trace C++ virtual/dtors; write a constraints-first prompt |
| **5** | Technical breadth blitz | Networks/APIs/HTTP notes (40m); Modern engineering notes (40m); timed mixed Technical set (45m); Networks + Modern MCQs (40m); update error log + 5 flashcards (20m) | ≥75% on a 30–35 Q technical timed set; full formula/decision coverage |
| **6** | Debugging deep dive | Debugging battle plan + bug families (25m); timed: Equal Pair + Subarray [L,R] (45m); timed: Third Largest + Valid Parentheses + Number of Islands (55m); rewrite 2 fixes from memory (35m); write personal 20-min checklist (20m) | Solve 5 bugs under timer; reproduce two fixes without notes |
| **7** | PYQ vault + prompt lab | Read full PYQ Vault (40m); Prompt Coach: Category Replacements + Equal Pairs (45m); Prompt Coach: Next Greater Element + Prime Subarray (50m); study 13–16 LPA Alpha/Root extra pattern (30m); redo 10 recently missed MCQs (25m) | One-page summary of all recalled problems + caveats; 4 prompts saved |
| **8** | Full mock day | **Full 40-Q mock, 45 min, no notes**; review every question (45m); timed AI coding: Product Except Self + Group Anagrams (60m); cognitive strategy + 10 syllogisms (35m); readiness check (15m) | Real timed score; list of 3 weakest modules for Days 9–10 |
| **9** | Interview room | Fill Project Defense Canvas for 2 projects (50m); revise recalled interview questions: BFS/DFS, arrays, SQL, OOP, AI, puzzles (50m); flashcards + 4 puzzles (40m); record 60-s answers (30m); prepare 2 questions to ask (20m) | Every resume line defensible 2 levels deep; 60-s answers recorded |
| **10** | Sharpen, taper, execute | 15-Q mixed rapid fire from bookmarks/missed (20m); re-read AI traps + prompt checklist + debugging plan (30m); communication drill: 1 email + 1 project update + 2 speaking prompts (30m); logistics (15m) | No new topics; exam kit ready; 7–8 h sleep |

**Total ≈ 40 hours.** If you miss a day, do not shift everything — merge the missed day's **labs/prompts** into the next day and protect Days 7–8.

---

## Day-by-day detail

### Day 1 — Diagnose & build the AI base
- **Why:** The 40-Q AI Literacy + Technical MCQ round is the elimination gate. Start with a baseline so you don't waste time on what you already know.
- **Tasks:**
  1. Mock Arena → Diagnostic Test (15 Q, 15 min). Record score + weakest 2 modules.
  2. AI Literacy → AI Foundations & Generative AI notes: foundation models, tokens, embeddings, context window, temperature, hallucination, fine-tuning vs RAG vs prompting.
  3. Practice all 10 AI Foundations questions. For every miss, write the exact distractor logic.
  4. Technical MCQs → DBMS & SQL notes (joins, keys, WHERE vs HAVING, NULL, indexes) + drill SQL questions.
  5. Start error log.
- **Done when:** you can explain in 60 seconds why LLMs hallucinate and when to choose RAG over fine-tuning.

### Day 2 — Prompting + arrays/hashing
- **Tasks:**
  1. Prompt Engineering notes; memorise the prompt formula: **Role/Goal + I/O + Constraints + Approach/Data structure + Complexity + Edge cases + Output format**.
  2. Practice all Prompt Engineering questions.
  3. DSA notes: arrays, strings, hash maps/sets, two pointers, sliding window, complexity table.
  4. Practice 14 DSA questions.
  5. AI Coding Lab → Minimum Category Replacements: write prompt, hit ≥7/9 checks, ≤600 tokens, reveal solution and compare.
- **Done when:** you can derive `N − max frequency` from the problem statement and express it in a clean prompt.

### Day 3 — RAG & agents + SQL joins
- **Tasks:** RAG/embeddings/agents notes; RAG MCQs; SQL notes on LEFT JOIN + NULL, GROUP BY/HAVING, correlated subquery/window functions, DENSE_RANK, composite-index leftmost prefix, N+1; Debug Lab Oil Carts + Right Rotate; Prompt Coach Next Greater Element.
- **Done when:** you can pick RAG vs fine-tuning vs prompting vs deterministic code without hesitating, and debug inclusive-bound/reset bugs.

### Day 4 — Responsible AI + OOP/C++
- **Tasks:** Responsible AI notes (privacy, bias, prompt injection, human review, evals, drift, AI code risk) + AI Dev & Testing notes (test generation traps, Selenium/Playwright/TypeScript, flaky tests, coverage ≠ correctness, code review); drill both modules; OOP/C++ notes (virtual functions/destructor, ctor/dtor order, abstract class, overloading vs overriding); Debug Lab Circular Dial + Binary Search; Prompt Coach Max Prime Subarray Sum.
- **Done when:** you can explain batching `map` leaks, XSS from `innerHTML`, why `BDdb`, and why 98% accuracy can hide 30% fraud recall.

### Day 5 — Technical breadth blitz
- **Tasks:** Networks/APIs/HTTP notes (methods, 401/403/409, idempotency key, CORS, TLS, TCP/UDP); Modern engineering notes (Docker, Git revert/rebase, CI parallelisation, lock ordering, race condition/atomic, retries + jitter + circuit breaker, cloud models, secrets, cache invalidation); timed mixed Technical set; drill Networks + Modern questions; compress 5 riskiest facts into flashcards.
- **Done when:** you score ≥75% on a timed mixed set and can explain every wrong answer.

### Day 6 — Debugging deep dive
- **Tasks:** Read the debugging battle plan (read → reproduce → localise → minimal fix → re-test) and bug families. Solve timed (20 min each): Equal Pair Counter, Count Subarrays [L,R], Third Largest, Valid Parentheses, Number of Islands. Then rewrite two fixes from memory in your exam language. Write a personal one-page debugging checklist.
- **Done when:** you can spot missing reset, wrong comparison (`>` vs `>=`), missing state/visited marking, sentinel/overflow issues in under 3 minutes.

### Day 7 — PYQ vault + prompt lab
- **Tasks:** Read the entire PYQ Vault, including caveats on inconsistent recalls. Prompt Coach: Minimum Category Replacements, Equal Pairs, Next Greater Element, Max Prime Subarray — save prompt drafts, reveal model solutions, test edge cases by hand. Read the 13–16 LPA Alpha/Root track notes; decide whether your invite could be that paper. Redo 10 recently missed MCQs.
- **Done when:** you can describe each recalled problem's pattern and complexity, and your prompts are ≤600 tokens with 8–9/9 checks.

### Day 8 — Full mock day
- **Tasks:** Full 40-Q mock (45 min) in one sitting; review every question including lucky guesses; timed AI coding for Product of Array Except Self and Group Anagrams (30 min each); cognitive prep (Motion/Grid strategy, 10 syllogisms, behavioural consistency); update readiness.
- **Done when:** you have a real score, a time-per-question pattern, and a ranked list of 3 weak modules for Days 9–10.

### Day 9 — Interview room
- **Tasks:** Fill the Project Defense Canvas for two projects. Revise recalled interview questions: BFS/DFS (explain + code), Product of Array Except Self, Group Anagrams, 2nd/3rd largest distinct, SQL self-join, OOP four pillars, C++ virtual destructor, AI hallucination + mitigation. Flashcards + 4 puzzles (4L jug, 8 balls, number series, move-string coordinates). Record 60-second answers: tell me about yourself, why Capgemini, hardest bug, proudest project. Prepare 2 questions for the interviewer.
- **Done when:** every resume item can survive two “why?” follow-ups; your domain-fit answer is honest.

### Day 10 — Sharpen, taper, execute
- **Tasks:** 15-Q mixed rapid fire from bookmarks/missed; re-read AI traps + prompt checklist + debugging battle plan; communication drill (email + project update of 50–70 words; two 60–90 s speaking prompts recorded); logistics check.
- **No new topics.** Sleep 7–8 h.

---

## If you have less time (minimum viable prep)

- **2 days:** AI Literacy 4 pillars + Prompt Engineering + RAG/Agents + Responsible AI notes and 50 MCQs; SQL WHERE/HAVING/joins/indexes + DSA pattern sheet + 40 technical MCQs; solve 4 debugging problems; write 4 prompts; one full mock.
- **4 hours:** 45 min AI Literacy concept notes; 45 min SQL/DSA notes; 45 min debugging battle plan + 2 problems; 45 min prompt formula + 2 prompts; 40 min diagnostic + review; 20 min error log.
- **Must-memorise facts:** RAG = fresh docs/citations, fine-tune = stable behaviour/format, agent = plan/tool/observe/refine; WHERE filters rows, HAVING filters groups; LEFT JOIN + `IS NULL` for unmatched; dense_rank for ties; Docker shares host kernel; leaked key → revoke/rotate first; AI code → review + tests + least privilege; bug families: off-by-one/inclusive, reset, update, base/empty guard, overflow, visited.

---

## Exam-day runbook (core OA)

1. **Documents:** carry college ID + government ID (Aadhaar/PAN). For application/DigiLocker steps, use an active mobile linked to Aadhaar (per JD).
2. **Before MCQ:** deep breath; skim all rules on screen. Confirm language options for debugging/AI coding when those sections begin — do not assume Python if the dropdown doesn't show it.
3. **MCQ pacing (45 min / 40 Q):** first pass answer direct questions fast; flag long scenarios; never spend >100 s on one question. Read the last line of the stem first (the actual ask), then scan constraints.
4. **Debugging:** run the sample mentally, identify the variable that diverges, make the smallest fix, test boundaries (equality, 0, 1, n, duplicates, negatives, overflow).
5. **AI coding:** read problem → choose approach → verify language/signature → write 60–140 word prompt → inspect code → run samples + edges → one targeted follow-up if needed → submit only passing code. Explain your approach; don't churn tokens.
6. **Cognitive:** watch every tutorial to the end; plan before sliding in Motion; chunk positions in Grid; answer behavioural consistently and honestly.
7. **If a section feels hard:** everyone found the MCQ round hard. Keep calm and bank the sections you can control.

---

## Extra track: Alpha/Root 13–16 LPA project paper

If your invite points to the separate higher-package OA (reported 120-min HackerRank):

- **DSA (25 min):** medium arrays/hash/graph/2D grid; practice clear problem reading, function-only format, hidden test cases, `List<List<String>>` outputs.
- **Prompt writing (20 min):** read the required output format carefully; write instructions for parsing logs/data and returning exact CSV/structured output; include edge cases, ordering, strict format, no extra prose.
- **AI-assisted debugging (25–30 min):** get hands-on with one stack (React+Node, Django, Flask or Spring). Practice tracing a full-stack bug: form → API → DB; inspect network tab, server logs, schema/ORM, state. The built-in AI suggests files but is not reliable at finding the exact line.
- **Feature development (40–45 min):** practice extending an existing app end-to-end: pagination (API limit/offset + UI Prev/Next/page numbers), CRUD, search/filter, forms and validation. Keep changes minimal and test the flow.

---

## Sources

See `research/RESEARCH_BRIEF.md` and the website's **Research & Sources** page. All pattern claims are candidate-reported and labelled by confidence; your college/Superset instructions override anything here.
