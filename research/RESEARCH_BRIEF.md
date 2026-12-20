# Capgemini Exceller 2027 (Campus) — Research Brief

**Prepared:** 20 December 2026  
**Scope:** Software Engineer campus role for the 2027 batch — `dev_<commit>` and `alpha_<stack>` tracks, as described in the attached PSIT job description and six PDFs.  
**Method:** Read all six attached PDFs + three PSIT portal screenshots; analysed public first-hand candidate write-ups from drives held September–December 2026; cross-checked three secondary prep guides and two public question compilations. No official Capgemini blueprint is public, so findings are graded by evidence strength. Nothing here is a leaked paper.

---

## 1. Confidence labels

| Label | Meaning |
|---|---|
| **High** | Repeated across multiple candidates / colleges / dates, or directly visible in the attached brief |
| **Medium** | One detailed first-hand account (can be accurate but unverified) |
| **Low / conflicting** | Recall is internally inconsistent, or reports conflict by slot/college |

Always follow your own Superset/college instruction sheet if it differs. Timings, counts, package bands and language options vary by college and slot.

---

## 2. What the drive looked like in 2026 (2027 batch)

### 2.1 Core Exceller OA — `dev_<commit>` 5.75/7.5 LPA and `alpha_<stack>` 11 LPA

Reported sequence (usually one sitting at college after a home communication round; total ≈2.5–3.5 h):

1. **English Communication** — from home, ≈30 min, AI-proctored through Safe Exam Browser; LSRW: listening, speaking, reading, writing. Described as non-eliminatory, but candidates were eliminated. A detailed report lists six parts:
   - short statement–conclusion questions;
   - two reading passages, ≈5 questions each;
   - listening tasks with MCQs;
   - two image-comparison speaking tasks (≈60–90 s each);
   - ten sentence-correction questions;
   - two writing tasks: an email and a project/stakeholder update.
2. **AI Literacy + Technical MCQs** — **the elimination gate**. 40 applied MCQs (20 AI Literacy + 20 Technical) in ≈45–50 min. Question stems are often 2–3 lines; some slots gave a 6–8 line paragraph followed by 4–5 linked questions. Options are close, separated by one condition. Two candidates called it the hardest round.
3. **Debugging Assessment** — 1 task, ≈20–25 min. You get a problem statement, existing buggy code and test cases; fix the code, do not build from scratch. Language chosen on screen (C / C++ / Java most consistently listed; Python allowed on some slots, conflicting reports elsewhere). It is a scored section, not the main elimination gate.
4. **AI-Assisted Coding** — 1 DSA-style task with a built-in coding assistant and a reported **≈2,000-token budget** for the round. Graded on understanding, prompt quality, chosen approach/data structure, complexity, use of the assistant, and review/verification. Not simply “does the final code run”.
5. **Cognitive + Behavioural** — four modules, each with a tutorial:
   - Motion Challenge — sliding-block puzzle, planning; reported 6 min.
   - Grid Challenge — remember flashed positions / spatial attention; reported 12 min.
   - Logical Reasoning — statement/syllogism MCQs; reported ≈25 min; one candidate had 10 questions with ≈2.5 min each.
   - Behavioural (ADEPT-15 style) — ≈100 forced-choice questions, 20 pages × 5, strongly agree ↔ strongly disagree; one candidate reported no per-question time limit.

### 2.2 Alpha / Root high-package OA — 13–16 LPA at colleges offering it

At colleges with 13/16 LPA roles, candidates reported a **separate 100% project-oriented HackerRank OA** (≈120 min), not the 40-MCQ AI Literacy paper. One candidate noted “AI literacy is for 7–11 package”. Sections unlock sequentially and switch between them is blocked:

| Section | Time (reported) | What it tested |
|---|---|---|
| DSA coding | ≈25 min | LeetCode-style function. Recalled: `products` with `[name, year, price]` + queries Type1=year, Type2=price > x, Type3=price < x → names per query; also 2D grid/BFS (Number-of-Islands-like), array manipulation, graph BFS. |
| Prompt Engineering | ≈20 min | Write a prompt for an AI to process system/security logs, identify records with highest error frequency, and output strict format `{error code},{date (YYYY-DD-MM)},{server code},{endpoint}`; another slot used banking/customer scenarios. |
| AI-Assisted Debugging | ≈25–30 min | Existing repo — choose React / Django / Node / Flask / Spring etc. Recalled: e-commerce delivery address not saved/displayed; config/README locked; built-in assistant identifies candidate files but is unreliable at pinpointing the bug. One hidden test. |
| AI-Assisted Feature Development | ≈40–45 min | Extend the same repo. Recalled: wallet app transaction history on one page → add pagination, max 10/page, Prev/Next, page numbers, API + frontend changes. |

At one Bengaluru college: 500 sat the 7.5/11 OA → 13 interview shortlists (8 for 7.5, 5 for 11) → 9 final selections across 7.5/11/13/16. For the 13/16 paper: ≈70–75 shortlisted for OA → 5 shortlisted for interview. One candidate who got 16 LPA had solved DSA + prompt engineering and passed some project test cases; two 11 LPA shortlists solved DSA + prompt only. Treat as one-campus observation, not a formula.

**Package bands visible in your screenshots:** `dev_<commit>` 5.75 LPA and 7.5 LPA; `alpha_<stack>` 11 LPA and 13 LPA (with 10 LPA + 1 LPA one-time bonus / 12 LPA + 1 LPA bonus structure mentioned in the PSIT image). Attached experience guide and other campus reports mention 4.25, 5.75, 7.5, 11 and 13 LPA; one campus also reported 16 LPA Root_Mind. Confirm your own offer structure.

---

## 3. Recalled 2026 questions (candidate-reported, not official)

### 3.1 AI Literacy — topics and style

Exact stems are not public, but candidates consistently reported **applied scenario MCQs**, not definitions:

- **Generative AI / LLM foundations:** hallucination, limitations, what a model can/cannot know, why answers vary, fine-tuning vs prompting vs RAG, context limits.
- **Prompting & token discipline:** prompt quality, output format, handling ambiguity, not pasting “solve this”, budgeting ≈2,000 tokens.
- **RAG / agents / advanced systems:** why RAG for changing docs with citations, stale index after document update, irrelevant retrieval, agentic multi-step workflows and guardrails.
- **Responsible AI & evaluation:** output validation, bias in screening, PII/API-key leakage, hallucinated SQL / destructive commands, human-in-the-loop, AI code review and security.
- **AI-assisted development & testing (surprise topic at one college):** Selenium, TypeScript testing frameworks, automated testing, cross-platform inconsistencies, choosing the right tool/approach in AI-assisted development.
- **Style:** 2–3 line stems, sometimes a 6–8 line passage with 4–5 questions; options often one sentence long and very close.

### 3.2 Technical MCQs — topics

- Heavily reported: **DBMS and SQL** — joins, indexing, ranking, query optimization, database-based situations. One candidate estimated DBMS at ~50% of the technical portion.
- **DSA as MCQs** (not coding): arrays, complexity, BFS/DFS, etc.
- **Other CS:** programming logic/pseudocode, OOP & C++ (constructors/destructors, virtual functions), computer networks, operating systems, REST APIs/HTTP, cloud, Git, DevOps/Docker basics, testing/security awareness, AI-assisted development.
- A 12 Nov candidate said the MCQ section was “hard AF” and spent ~20 min on AI Literacy, ~25 min on technical before passing. An LPU candidate estimated 35–40% did not clear the elimination round.

### 3.3 Debugging — recalled problem families

| Recalled problem | Date / source | What was reported |
|---|---|---|
| Battery pods from both ends | 5 Oct, 2 candidates | `front = K/2`, `back = (K+1)/2`; consume pods from left/right until quota exhausted or pointers meet; count processed pods. **Flag:** candidate’s own reconstruction yields 4 for the reported sample (would expect 5), so treat the exact original spec as uncertain. Pattern: two-pointer two-end quotas. |
| Circular arrangement 1..N clockwise only | 5 Oct | Numbers 1..N in a circle, move clockwise only, cost 1/step; given target sequence, total cost. Two bugs: wrong clockwise distance, missing current-position update. Example: N=5, 4→1 costs 2. |
| Oil carts window in [L, R] | 12 Nov | Contiguous groups of carts whose total consumption lies in [L, R] inclusive. Bugs: running total not reset; `total > L` instead of `total >= L`. Debugging time that slot: 25 min. |
| Clock dial / array rotation | 14 Oct | Recalled as “array rotation” / “clock dial distance”; candidate solved fully. |

Reported successful fixes took only a few line changes. Common bug families: off-by-one/inclusive bound, wrong sign/direction, missing reset per iteration, missing pointer/state update, missing empty/base guard, overflow, 1-based vs 0-based. Difficulty is usually moderate, though hard/secondary reports exist (graphs/DP) — breadth of bug patterns matters more than exotic algorithms.

### 3.4 AI-Assisted Coding — recalled problems

| Recalled problem | Date / source | Key idea / notes |
|---|---|---|
| Minimum Category Replacements (values 1/2/3) | 5 Oct (two recalls) | Make all elements the same category with minimum replacements → `N − max frequency`. Sample: 5 / `1 3 2 3 3` → 2. O(N), O(1); candidates used ≈400–550 tokens, one finished in ≈15 min. |
| Equal pairs / “pairs of shoes” | 12 Nov | Count disjoint pairs of equal values in positive-int array. Use hash-map frequencies (`sum floor(freq/2)`) or sort + two pointers. Candidate used ≈800 tokens because the assistant returned C code when the selector was C instead of C++. |
| Next Greater Element | 14 Oct | First strictly greater element to the right, stack. Candidate used ≈1,000 tokens and cleared the round. |
| Largest prime from a subarray | 12 Oct | Recalled as “largest prime number formed by subarray”. Likely max prime subarray sum; a public problem bank separately lists “Largest Prime Subarray Sum” (Dec 2026). Candidate used 3 prompts, ≈350 tokens, all tests passed first try. |
| Group students 1/2/3 with minimum swaps | Oct, LPU | Recalled sample 9 / `1 3 2 2 2 1 1 2 3` → 5. Cannot reproduce output from simple frequency logic; operation unclear (adjacent swaps? arbitrary swaps? replacements?). Treat as low-confidence. |

**Prompt pattern that worked (candidate-reported):** explain the problem yourself, specify variables/data structures/logic, input/output format, constraints, target complexity, edge cases and “output only code”. Do not expect the assistant to infer your approach or fix things magically. Check the language selector and function signature. Verify with samples and edge cases.

### 3.5 Interview — recalled questions

| Package | Reported questions |
|---|---|
| 5.75 LPA `dev_<commit>` (SAP domain) | Resume + multi-level project cross-questions, core fundamentals, “how will you fit SAP without SAP experience?” (honesty + willingness to learn accepted), general/HR. |
| 11 LPA `alpha_<stack>` | Panel 1: projects only — proudest project, challenges, why team collaboration, disagreements/resolution, your contribution; MCP question; why MongoDB vs relational; strengths/weaknesses; explain a concept to a layperson. Panel 2: Sudoku Solver, explain + implement BFS/DFS and difference, projects, number series `4, 9, 20, 43, ?` → 90. Panel 3: projects + Why Capgemini + HR. |
| 13 LPA `alpha_<stack>` | C++ polymorphism with example; AI hallucination and mitigation; daily AI use; **Product of Array Except Self**; 4L jug (3L & 5L); 8 balls heavier-ball puzzle; SQL concept (no query). Another candidate: **Group Anagrams**, second minimum in O(N), final coordinates from L/R/U/D string, 4 pillars of OOP, self-join concept, 3L/5L jug, recent movie story, what do you know about Capgemini. |
| General recurring | 2nd/3rd largest element, reverse string, arrays, SQL joins/GROUP BY/duplicates/nth salary, project architecture/database design, hardest bug, why Capgemini, strengths/weaknesses, hobbies, relocation. |

---

## 4. What is uncertain or conflicting (do not overfit)

- **Official pattern/cutoffs:** none published. Anecdotal MCQ cutoff guesses range from “more than 50%” to “45–60%”. Aim for 75%+ in practice.
- **Python availability:** 5 Oct and 12 Oct candidates reported Python/C++/C/Java options in AI coding; a 12 Nov candidate mentioned C++/Python/Java in debugging; other colleges/guides list only C/C++/Java. Check your screen; prepare C++ or Java as the safe default.
- **Selection formula:** candidates who solved both debugging and AI coding with 100% test cases were sometimes not shortlisted, while some who solved only AI coding received a 5.75 LPA interview call. Possible contributors include cognitive game performance, English, behavioural consistency, MCQ score and package fit. Do not assume one section guarantees a call; do not assume a conspiracy either.
- **Debugging difficulty:** most reports say easy–moderate arrays/strings; one commenter mentioned DP/graphs being hard. Cover bug families broadly, not just one problem.
- **Boss/round labels:** some colleges run English first from home and the rest same day; others slot differently. Total durations vary (2.5–3.5+ h). A 20 Dec report describes cognitive → behavioural ordering; the exact order inside the cognitive block may vary.
- **Group-swaps and battery-pods recalls:** internally inconsistent as written above; use only as pattern inspiration.
- **Results timeline:** ~8–16 days from OA to interview list, often 2–4 weeks to final list/LOI, college-dependent.

---

## 5. What this means for preparation (10-day priorities)

1. **Days 1–5 — secure the elimination gate.** AI Literacy concepts (foundations, prompting, RAG/agents, responsible AI, AI dev/testing) + SQL/DBMS and DSA MCQs. Practice applied scenario options, not definitions.
2. **Days 6–7 — bank the lab marks.** Nine 20-minute debugging drills in the site + eight AI-coding prompt drills with the live Prompt Coach. Memorise the prompt formula and verify edge cases.
3. **Day 8 — simulate.** Full 40-Q mock in 45 minutes, then review every question; two timed AI-coding tasks.
4. **Day 9 — interview.** Project Defense Canvas, recalled C++/OOP, AI, DSA, SQL, puzzles, HR; 60-second spoken answers.
5. **Day 10 — taper.** Flashcards, prompt/debugging checklists, communication drill, logistics, sleep. No new topics.

For the separate 13–16 LPA paper, add medium LeetCode in 25-minute sets, strict-format prompt writing, and actual React/Node/Django/Flask project debugging/feature practice (pagination, forms, CRUD, API integration).

---

## 6. Key sources

**Attached:** Software Engineer JD (alpha_<stack>, dev_<commit>); Capgemini Exceller Campus Recruitment Experience Guide; Technical Assessment Practice Set; Logical Reasoning Practice Paper; English Communication Practice Set 1; Cognitive Assessment Table; PSIT ERP screenshots (20 Dec 2026).

**First-hand candidate threads (Reddit, 2026 drives):**
- 5 Oct: `r/TechInterviewsIndia/comments/1wy3nr9` and `r/Capgemini_india/comments/1wy4f3a`
- Oct: `r/Capgemini_india/comments/1wz0lih` (circular debugging, categories)
- 12 Oct: `r/Capgemini_india/comments/1x47u7h` (prime subarray, debugging test failures)
- 13 Oct: `r/Capgemini_india/comments/1x4qxjt` (Alpha/Root 13–16 OA: products queries, logs prompt, React bug, wallet pagination)
- 14 Oct: `r/Capgemini_india/comments/1x6kb5x` and `comments/1x0kf3i` (LPU testing AI Literacy, group-swap recall)
- 12 Nov: `r/Capgemini_india/comments/1y062d6` (oil carts, equal pairs, 25-min debugging)
- 20 Dec: `r/Capgemini_india/comments/1ype893` (7.5/11 pattern and 13/16 separate OA)
- 2 days ago: `r/Capgemini_india/comments/1ynwpiv` (campus process breakdown)
- Interviews: `comments/1y48apw` (5.75 selected), `comments/1xchnpo` (11 LPA), `comments/1xcha2v` (13 LPA)
- Communication: FastPrep experience guide (`fastprep.io/experience/capgemini-exceller-2027-assessment-guide-0hvk3jyc3j`)

**Secondary cross-checks:** FACE Prep framework guide (Aug 2026); Tech6Sense exam pattern (5 Nov 2026); TechKala Exceller 2027 guide; OnlineStudy4U technical assessment guide; public 200-question scenario compilation shared on Reddit; GitHub community compilation.

Full clickable URLs and annotations are in the website’s **Research & Sources** view and in `assets/js/data-core.js` → `sources`.
