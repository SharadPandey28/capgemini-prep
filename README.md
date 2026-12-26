# Exceller/27 Prep Lab

An offline, single-page preparation hub for the **Capgemini Exceller 2027 campus drive** — built around the 2026 drives for the 2027 batch and the `dev_<commit>` / `alpha_<stack>` role brief.

> **Independent project. Not affiliated with, endorsed by, or connected to Capgemini.** All pattern claims are synthesised from your attached PDFs, PSIT portal screenshots and public candidate write-ups. No official or leaked question papers are included.

## Open it

Open **`index.html`** in Chrome or Edge (double-click it). No server, build step or internet connection is needed.

- *Recommended:* open the `index.html` file directly in your own browser so progress (`localStorage`) persists between sessions.
- The OpenCode in-app preview gives each reload a fresh origin, so saved progress may reset inside that preview; it will not reset when you open the file normally in Chrome/Edge.
- Use **Dashboard → Exam date** to set your actual drive date; the countdown updates automatically.

## What's inside

| Section | What it does |
|---|---|
| **Dashboard** | Readiness score, exam countdown, next best actions, 2026 drive pattern, module mastery, candidate-review findings |
| **10-Day Plan** | 49 tickable tasks across 10 days with time boxes, outcomes and direct links to the exact notes/lab/prompt/mock |
| **Communication (Round 1)** | Dedicated English Communication studio: reported pattern + exact 2026 recalls, 38-question MCQ drill (16 grammar, 10 situational, 6 reading, 6 listening), Writing Lab (6 prompts with live word count + model answers), Speaking Studio (8 prompts with 15s/60s/90s timer + model answers), 30-minute timed simulation and 7-day micro-plan |
| **AI Literacy** | Concept notes for 5 modules (Foundations, Prompting, RAG/Agents, Responsible AI, AI-Assisted Dev & Testing) + 51 applied, scenario-based MCQs with explanations and trap notes |
| **Technical MCQs** | Concept notes + 60 applied MCQs across Logic/Pseudocode, DSA, DBMS/SQL, OOP/C++, Networks/APIs/HTTP, Cloud/Git/DevOps/Security |
| **PYQ Vault** | 19 candidate-recalled entries from Sep–Dec 2026 drives: AI Literacy/technical topic clusters, debugging problems, AI-coding problems, cognitive, higher-package 13–16 LPA paper, selection reality and interviews. Confidence labels + caveats for inconsistent recalls |
| **Debugging Lab** | 9 timed C++17 debugging challenges with buggy code, hints, fixes, bug explanations, edge-case test tables and progress tracking |
| **AI Coding Lab** | 8 coding problems (6 from reported 2026 patterns + 2 interview favourites) with a live **Prompt Coach**: 9-point prompt checklist, token estimate/budget bar, feedback, draft saving, model prompt + C++17 reference solution |
| **Mock Arena** | Full 40-Q / 45-min drive mock, 15-Q diagnostic, 20-Q AI sectional, 20-Q Technical sectional, 15-Q rapid mixed, timed with palette/flags/auto-submit; full answer review; attempt history |
| **Interview Room** | Recalled 5.75 / 11 / 13 LPA panel questions, saved Project Defense Canvas, 28 rapid-fire flashcards with deck filter/shuffle, 5 puzzles, HR bank |
| **Research & Sources** | Evidence-graded findings, core vs 13–16 LPA comparison, myths vs evidence, full source list, export/reset progress |

### Question bank at a glance

- **10-day plan**, **Communication Round studio** (38 MCQs + 6 writing + 8 speaking prompts + timers), **111 original applied MCQs** — 51 AI Literacy + 60 Technical
- **66 MCQs** tagged as "PYQ-style concept" where the underlying concept was reported in 2026 candidate reviews (not leaked stems)
- **9 debugging problems**, **8 AI-coding problems**, **28 flashcards**, **5 puzzles**, **19 PYQ-vault entries**
- Every answer includes **why it is correct** and **the trap/rule to remember**

### Keyboard shortcuts during quizzes

- `1`–`4` or `A`–`D`: choose an option
- `Enter`: next question / finish practice
- `←` / `→`: previous / next in timed mocks
- Practice mode locks an answer once selected and shows the explanation immediately; timed mocks allow changes until submission.

## Files

```
capgemini-prep/
├─ index.html                     # app shell
├─ assets/
│  ├─ css/style.css               # full design system + responsive + print
│  └─ js/
│     ├─ data-core.js             # pattern, concepts, 10-day plan, PYQ vault, labs, interview, sources
│     ├─ data-ai-questions.js     # 51 AI Literacy MCQs
│     ├─ data-tech-questions.js   # 60 Technical MCQs
│     └─ app.js                   # router, quiz engine, prompt coach, timer, progress
├─ research/
│  ├─ RESEARCH_BRIEF.md           # full research synthesis, confidence labels, sources
│  └─ 10_DAY_PLAN.md              # printable plan + exam-day runbook
└─ README.md
```

> **GitHub Pages distribution:** the public repo contains `index.html`, `assets/`, `README.md`, `render.yaml` and the two research write-ups (`research/RESEARCH_BRIEF.md`, `research/10_DAY_PLAN.md`). Raw extracted PDFs and QA screenshots stay local only.

## Progress & privacy

- All progress is stored **only in your browser** under `localStorage` key `cg27_prep_lab_v1` (plan ticks, per-question stats, bookmarks, attempts, prompt drafts, project canvas, exam date).
- Nothing is uploaded anywhere; the site has no backend, analytics or external scripts.
- **Research & Sources → Your data** lets you export a JSON backup or reset everything.

## How the content was built

1. Extracted text from all six attached PDFs (JD, candidate experience guide, technical practice set, logical reasoning paper, English practice set, cognitive table).
2. Read 15 first-hand 2026 drive/interview threads across `r/Capgemini_india` and `r/TechInterviewsIndia`, plus a same-day campus breakdown, and cross-checked with FastPrep, FACE Prep, Tech6Sense, TechKala and OnlineStudy4U guides.
3. Flagged contradictions and unreliable recalls (e.g., battery-pods sample output, group-swaps output, Python availability, cutoffs, package-mapping) instead of flattening them into false certainty.
4. Authored original applied questions and explanations mapped to the reported topic list; labelled confidence on every recalled item.
5. Built and browser-tested the offline app (quiz flows, timer auto-submit, prompt coach, storage, PYQ filters, responsive layouts).

## Disclaimer

Capgemini has not published an official 2027 assessment blueprint. Section counts, timing, languages allowed, package bands and selection criteria can change by college, slot, track and cycle. Always treat your college/Superset instructions as final. Candidate anecdotes are not proof of any selection formula or bias. Prepare broadly, apply widely and keep backup options.
