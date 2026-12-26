/* Exceller/27 Prep Lab — application logic (vanilla JS, offline, localStorage) */
(function () {
  'use strict';

  const CORE = window.CG_CORE;
  const AI = window.CG_AI_QUESTIONS;
  const TECH = window.CG_TECH_QUESTIONS;
  const ALL = [...AI, ...TECH];
  const QMAP = Object.fromEntries(ALL.map(q => [q.id, q]));
  const AI_MODS = CORE.modules.ai;
  const TECH_MODS = CORE.modules.tech;
  const MODMAP = Object.fromEntries([...AI_MODS, ...TECH_MODS].map(m => [m.id, m]));
  const AI_MOD_IDS = AI_MODS.map(m => m.id);
  const TECH_MOD_IDS = TECH_MODS.map(m => m.id);
  const STORAGE_KEY = 'cg27_prep_lab_v1';
  const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);

  const elView = document.getElementById('view');
  const elSidebar = document.getElementById('sidebar');
  const elScrim = document.getElementById('sidebar-scrim');
  const elToast = document.getElementById('toast');
  const elModal = document.getElementById('modal-root');

  /* ---------------- date helpers ---------------- */
  function isoDate(d) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function addDays(d, n) { const c = new Date(d.getTime()); c.setDate(c.getDate() + n); return c; }
  function parseDate(str) { if (!str) return null; const [y, m, d] = str.split('-').map(Number); if (!y || !m || !d) return null; const dt = new Date(y, m - 1, d); dt.setHours(0, 0, 0, 0); return dt; }
  function daysToExam() { const d = parseDate(state.examDate); if (!d) return null; return Math.round((d - TODAY) / 86400000); }
  function fmtDate(ts) { const d = new Date(ts); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function fmtDateTime(ts) { const d = new Date(ts); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
  function fmtExamDate(str) { const d = parseDate(str); return d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set'; }
  function fmtDuration(sec) { sec = Math.max(0, Math.round(sec || 0)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; }
  function fmtTimeLong(sec) { sec = Math.max(0, Math.round(sec || 0)); const m = Math.floor(sec / 60), s = sec % 60; if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`; return `${m}m ${String(s).padStart(2, '0')}s`; }

  /* ---------------- state ---------------- */
  function defaultState() {
    return {
      examDate: isoDate(addDays(TODAY, 10)),
      tasks: {},
      qStats: {},
      attempts: [],
      solvedDebug: {},
      solvedCoding: {},
      prompts: {},
      canvas: {},
      commWriting: {},
      activeQuiz: null,
      lastResult: null
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, { tasks: parsed.tasks || {}, qStats: parsed.qStats || {}, attempts: parsed.attempts || [], solvedDebug: parsed.solvedDebug || {}, solvedCoding: parsed.solvedCoding || {}, prompts: parsed.prompts || {}, canvas: parsed.canvas || {}, commWriting: parsed.commWriting || {} });
    } catch (e) { return defaultState(); }
  }
  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { showToast('Could not save progress (storage full or blocked).'); } }

  const viewState = {
    pyqType: 'All', pyqQuery: '',
    debugId: null, revealDebug: { id: null, hint: false, fix: false },
    codingId: null, revealCoding: { id: null, hint: false, fix: false },
    resultId: null,
    flash: { deck: 'All', idx: 0, show: false, order: null, orderDeck: 'All' },
    puzzleReveal: {},
    comm: { quiz: null, revealWriting: {}, revealSpeaking: {}, speakId: 'sp1', sim: { remaining: 1800, running: false, deadline: null } }
  };
  let quizTimer = null;
  let pendingConfirm = null;
  let toastTimer = null;

  /* ---------------- tiny utilities ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }
  function showToast(msg) {
    if (!elToast) return;
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 2300);
  }
  function statOf(qid) {
    if (!state.qStats[qid]) state.qStats[qid] = { seen: false, correctCount: 0, wrongCount: 0, last: null, lastSelected: null, bookmarked: false };
    return state.qStats[qid];
  }
  function modQuestions(cat, mod) {
    const src = cat === 'ai' ? AI : cat === 'tech' ? TECH : ALL;
    return mod ? src.filter(q => q.mod === mod) : src;
  }
  function statusPool(cat, mod, status) {
    let pool = modQuestions(cat, mod);
    if (status === 'unseen') pool = pool.filter(q => !(state.qStats[q.id] && state.qStats[q.id].seen));
    else if (status === 'bookmarked') pool = pool.filter(q => state.qStats[q.id] && state.qStats[q.id].bookmarked);
    else if (status === 'missed') pool = pool.filter(q => state.qStats[q.id] && state.qStats[q.id].wrongCount > 0);
    return pool;
  }
  function activeCount(cat, mod, status) { return statusPool(cat, mod, status).length; }
  function catLabel(cat) { return cat === 'ai' ? 'AI Literacy' : cat === 'tech' ? 'Technical' : 'Mixed'; }
  function moduleTagClass(mod) {
    if (mod.startsWith('ai-found') || mod.startsWith('tech-logic')) return 'badge-teal';
    if (mod.startsWith('ai-prompt') || mod.startsWith('tech-db')) return 'badge-amber';
    if (mod.startsWith('ai-systems') || mod.startsWith('tech-dsa') || mod.startsWith('tech-modern')) return 'badge-violet';
    if (mod.startsWith('ai-responsible') || mod.startsWith('tech-oop')) return 'badge-coral';
    if (mod.startsWith('ai-dev') || mod.startsWith('tech-net')) return 'badge-blue';
    return 'badge-ghost';
  }
  function diffClass(d) { if (/easy/i.test(d)) return 'badge-green'; if (/hard/i.test(d)) return 'badge-coral'; return 'badge-amber'; }
  function typeBadgeClass(type) {
    return ({ 'AI Literacy': 'badge-teal', 'Technical MCQ': 'badge-amber', 'Debugging': 'badge-coral', 'AI-Assisted Coding': 'badge-violet', 'Higher Packages': 'badge-blue', 'Interview': 'badge-green', 'Cognitive': 'badge-amber', 'Communication': 'badge-blue', 'Selection Reality': 'badge-coral' }[type] || 'badge-ghost');
  }

  /* ---------------- readiness & progress ---------------- */
  function computeReadiness() {
    const totalTasks = CORE.plan.reduce((s, d) => s + d.tasks.length, 0);
    const doneTasks = CORE.plan.reduce((s, d) => s + d.tasks.filter(t => state.tasks[t.id]).length, 0);
    const planPct = pct(doneTasks, totalTasks);
    let answered = 0, correct = 0, seen = 0;
    ALL.forEach(q => { const s = state.qStats[q.id]; if (!s) return; if (s.seen) seen++; answered += (s.correctCount || 0) + (s.wrongCount || 0); correct += (s.correctCount || 0); });
    const accuracy = pct(correct, answered);
    const debugDone = CORE.debugging.filter(d => state.solvedDebug[d.id]).length;
    const debugPct = pct(debugDone, CORE.debugging.length);
    const codingDone = CORE.aiCoding.filter(c => state.solvedCoding[c.id]).length;
    const codingPct = pct(codingDone, CORE.aiCoding.length);
    const fullMocks = state.attempts.filter(a => a.type === 'full' && a.mode === 'mock');
    const bestMock = fullMocks.length ? Math.max(...fullMocks.map(a => a.pct)) : 0;
    const readiness = Math.round(planPct * 0.25 + accuracy * 0.30 + debugPct * 0.15 + codingPct * 0.15 + bestMock * 0.15);
    return { totalTasks, doneTasks, planPct, answered, correct, accuracy, seen, debugDone, debugPct, codingDone, codingPct, fullMocks: fullMocks.length, bestMock, readiness, totalQ: ALL.length };
  }
  function bestForType(type) {
    const arr = state.attempts.filter(a => a.type === type);
    if (!arr.length) return null;
    return arr.reduce((best, a) => (a.pct > best.pct ? a : best), arr[0]);
  }
  function ringSvg(pctVal, size, stroke) {
    size = size || 176; stroke = stroke || 11;
    const r = (size - stroke) / 2 - 8, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pctVal)) / 100);
    return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"/><circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>`;
  }

  /* ---------------- chrome ---------------- */
  function parseHash() {
    const raw = (location.hash || '#/dashboard').replace(/^#\/?/, '');
    const [p, qs] = raw.split('?');
    const path = (p || 'dashboard').replace(/\/+$/, '') || 'dashboard';
    return { path, params: new URLSearchParams(qs || '') };
  }
  function navigate(hash) {
    if (location.hash === hash) renderRoute(false); else location.hash = hash;
  }
  function updateChrome() {
    const { path } = parseHash();
    const navPath = path === 'quiz' ? 'mock' : path;
    document.querySelectorAll('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.nav === navPath));
    const r = computeReadiness();
    const planPill = document.getElementById('nav-plan-pill'); if (planPill) planPill.textContent = r.planPct + '%';
    const dbgPill = document.getElementById('nav-debug-pill'); if (dbgPill) dbgPill.textContent = `${r.debugDone}/${CORE.debugging.length}`;
    const days = daysToExam();
    const sDate = document.getElementById('sidebar-date'); if (sDate) sDate.textContent = fmtExamDate(state.examDate);
    const sDays = document.getElementById('sidebar-days');
    if (sDays) {
      if (days === null) sDays.textContent = 'Set a date on Dashboard';
      else if (days > 1) sDays.textContent = `${days} days to go`;
      else if (days === 1) sDays.textContent = 'Tomorrow — sharpen & sleep';
      else if (days === 0) sDays.textContent = 'Exam day — execute calmly';
      else sDays.textContent = 'Date passed — update it';
    }
    const top = document.getElementById('top-countdown');
    if (top) top.textContent = days === null ? '—' : days > 0 ? `D-${days}` : days === 0 ? 'TODAY' : 'PAST';
  }
  function closeSidebar() { elSidebar.classList.remove('open'); elScrim.classList.remove('show'); }
  function openSidebar() { elSidebar.classList.add('open'); elScrim.classList.add('show'); }

  /* ---------------- modal ---------------- */
  function openConfirm(title, body, confirmLabel, onConfirm, danger) {
    pendingConfirm = onConfirm;
    elModal.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">
      <h3>${esc(title)}</h3><p>${body}</p>
      <div class="modal-actions"><button class="btn btn-ghost" data-action="modal-close">Cancel</button><button class="btn ${danger ? 'btn-primary' : 'btn-dark'}" data-action="modal-confirm">${esc(confirmLabel || 'Confirm')}</button></div>
    </div></div>`;
  }
  function closeModal() { elModal.innerHTML = ''; pendingConfirm = null; }

  /* ================================================================
     VIEW: DASHBOARD
     ================================================================ */
  function nextPlanDay() {
    for (const d of CORE.plan) { const inc = d.tasks.filter(t => !state.tasks[t.id]); if (inc.length) return { day: d, pending: inc }; }
    return null;
  }
  function moduleMasteryHtml(cat) {
    const mods = cat === 'ai' ? AI_MODS : TECH_MODS;
    const linkBase = cat === 'ai' ? '#/ai' : '#/tech';
    return `<div class="stack-sm">${mods.map(m => {
      const qs = modQuestions(cat, m.id);
      let seen = 0, c = 0, a = 0;
      qs.forEach(q => { const s = state.qStats[q.id]; if (s) { if (s.seen) seen++; c += s.correctCount || 0; a += (s.correctCount || 0) + (s.wrongCount || 0); } });
      const acc = pct(c, a);
      const w = a > 0 ? acc : 0;
      return `<div class="module-row" title="${esc(m.name)}: ${seen}/${qs.length} seen, ${a} answers, ${a ? acc + '% accuracy' : 'no answers yet'}">
        <a class="mname" href="${linkBase}?tab=concepts&mod=${m.id}">${esc(m.short)}</a>
        <div class="bar"><div class="bar-fill" style="width:${w}%;background:${m.color}"></div></div>
        <div class="mval">${seen}/${qs.length}${a ? ' · ' + acc + '%' : ''}</div>
      </div>`;
    }).join('')}</div>`;
  }
  function viewDashboard() {
    const r = computeReadiness();
    const days = daysToExam();
    const next = nextPlanDay();
    const nextDayNum = next ? next.day.day : 10;
    const nextTitle = next ? next.day.title : 'All 10 days complete — stay sharp';
    const nextTasks = next ? next.pending.slice(0, 3) : [];
    const totalTasks = r.totalTasks, doneTasks = r.doneTasks;
    const fullAttempts = state.attempts.filter(a => a.type === 'full');
    const lastFull = fullAttempts[0];
    const weakMod = (() => {
      let worst = null;
      [...AI_MODS, ...TECH_MODS].forEach(m => {
        const cat = AI_MODS.includes(m) ? 'ai' : 'tech';
        const qs = modQuestions(cat, m.id);
        let seen = 0, a = 0, c = 0;
        qs.forEach(q => { const s = state.qStats[q.id]; if (s) { if (s.seen) seen++; a += (s.correctCount || 0) + (s.wrongCount || 0); c += s.correctCount || 0; } });
        const score = a > 0 ? pct(c, a) : -1;
        const rank = a > 0 ? score : (-1 + (seen / Math.max(1, qs.length)) * 0.5); // no answers first, least-seen first
        if (!worst || rank < worst.rank) worst = { m, cat, score, seen, total: qs.length, rank };
      });
      return worst;
    })();
    const moves = [];
    if (next) moves.push({ kicker: `NEXT UP · DAY ${next.day.day}`, title: next.pending[0].label, meta: `${next.pending[0].mins} min · ${next.day.title}`, href: '#/plan', cta: 'Open plan' });
    else moves.push({ kicker: 'MAINTENANCE', title: 'Take one full timed mock and review every miss', meta: '45 min · no notes', href: '#/mock', cta: 'Mock Arena' });
    moves.push({ kicker: 'WEAKEST / LEAST PRACTISED', title: weakMod.m.name, meta: weakMod.score >= 0 ? `${weakMod.score}% practice accuracy · ${weakMod.seen}/${weakMod.total} seen` : `${weakMod.seen}/${weakMod.total} questions seen — start here`, href: `#/${weakMod.cat}?tab=concepts&mod=${weakMod.m.id}`, cta: 'Study notes' });
    if (lastFull) moves.push({ kicker: 'LAST FULL MOCK', title: `${lastFull.correct}/${lastFull.total} · ${lastFull.pct}%`, meta: `${fmtDateTime(lastFull.date)} · review wrong + guessed answers`, href: '#/mock', cta: 'Review attempt' });
    else moves.push({ kicker: 'BASELINE', title: 'Take the 15-Q diagnostic or a full 40-Q mock', meta: 'Timed · 20 AI + 20 Tech in the real mix', href: '#/mock', cta: 'Start mock' });

    const stageCards = CORE.patternTracks.core.stages.map((s, i) => `<div class="stage-card ${i === 1 || i === 3 ? 'hot' : ''}">
      <div class="row between"><span class="stage-num">${s.n}</span>${i === 1 || i === 3 ? '<span class="badge badge-amber">High leverage</span>' : ''}</div>
      <h4>${esc(s.name)}</h4><div class="stage-time">${esc(s.time)}</div><p>${esc(s.format)}</p>
    </div>`).join('');

    return `
    <section class="hero">
      <div>
        <div class="eyebrow">2027 BATCH · 2026 DRIVE INTEL · 10-DAY SPRINT</div>
        <h1 class="hero-title">Turn the <em>AI-first OA</em> into your advantage.</h1>
        <p class="hero-sub">The 2026 drives replaced rote aptitude with 40 applied MCQs (half AI Literacy), a debugging fix, and a prompt-driven AI coding task. This lab drills exactly those — plus the separate project-heavy Alpha/Root 13–16 LPA paper.</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="#/plan">${next ? 'Continue 10-day plan' : 'Revisit the plan'} <span aria-hidden="true">→</span></a>
          <button class="btn btn-amber btn-lg" data-action="start-quiz" data-type="full">Start full 40-Q mock</button>
          <a class="btn btn-ghost btn-lg" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#eef5fb" href="#/pyq">Open 2026 PYQ vault</a>
        </div>
        <div class="hero-meta">
          <span class="hero-chip"><b>40</b> applied MCQs · 45 min gate</span>
          <span class="hero-chip"><b>1</b> debugging fix · 20–25 min</span>
          <span class="hero-chip"><b>1</b> AI-assisted coding · ≈2000 tokens</span>
          <span class="hero-chip"><b>4</b> cognitive/behavioural modules</span>
        </div>
      </div>
      <div class="hero-side">
        <div class="ring-wrap">${ringSvg(r.readiness, 176, 11)}<div class="ring-center"><div class="ring-num">${r.readiness}<small>%</small></div><div class="ring-label">READINESS</div></div></div>
        <div class="hero-date-row"><label for="exam-date">Exam date</label><input class="date-input" type="date" id="exam-date" value="${esc(state.examDate || '')}" /></div>
        <div class="hero-countdown">${days === null ? 'Set your date' : days > 0 ? `<b>${days}</b> days to go` : days === 0 ? '<b>Exam day</b> — execute' : 'Date passed — update date'}</div>
      </div>
    </section>

    <div class="stat-row">
      <div class="stat-card"><div class="stat-label">Questions practised</div><div class="stat-value">${r.seen}<small> / ${r.totalQ}</small></div><div class="stat-note">${r.answered} answers recorded</div></div>
      <div class="stat-card"><div class="stat-label">Practice accuracy</div><div class="stat-value">${r.answered ? r.accuracy + '<small>%</small>' : '—'}</div><div class="stat-note">${r.correct} correct · ${r.answered - r.correct} wrong</div></div>
      <div class="stat-card"><div class="stat-label">Full mocks taken</div><div class="stat-value">${r.fullMocks}</div><div class="stat-note">${r.fullMocks ? 'Best: ' + r.bestMock + '%' : 'Target: 30+/40 before Day 9'}</div></div>
      <div class="stat-card"><div class="stat-label">10-day plan done</div><div class="stat-value">${doneTasks}<small> / ${totalTasks} tasks</small></div><div class="stat-note">${r.planPct}% complete</div></div>
    </div>

    <div class="dash-grid">
      <div class="card card-pad today-card">
        <div class="today-head">
          <div><div class="today-day">${next ? `DAY ${next.day.day} · ${esc(next.day.hours)}` : 'SPRINT COMPLETE'}</div><h3 class="today-title">${esc(nextTitle)}</h3></div>
          <span class="badge badge-teal">Next best action</span>
        </div>
        <p class="small muted mt-8">${next ? esc(next.day.outcome) : 'Switch to maintenance: one full timed mock, review weak modules, and keep the prompt/debugging habits warm.'}</p>
        <div class="mt-12">
          ${nextTasks.map((t, i) => `<div class="mini-task"><div class="num">0${i + 1}</div><div class="body"><div>${esc(t.label)}</div><div class="meta"><span class="mins">${t.mins} min</span>${t.link ? `<a href="${t.link}">${esc(t.linkLabel || 'Open')} →</a>` : ''}</div></div></div>`).join('')}
        </div>
        <div class="mt-12"><a class="btn btn-dark btn-block" href="#/plan">Open Day ${nextDayNum} in the plan <span aria-hidden="true">→</span></a></div>
      </div>

      <div class="card card-pad">
        <div class="section-head" style="margin-bottom:10px"><div><div class="eyebrow">Your next 3 moves</div><h3 class="section-title" style="font-size:19px;margin-top:3px">Do these before anything else</h3></div><span class="badge badge-ghost">Readiness weights: plan 25 · accuracy 30 · labs 30 · mock 15</span></div>
        <div class="grid grid-3" style="gap:10px">
          ${moves.map(m => `<div class="intel-card"><div class="eyebrow muted">${esc(m.kicker)}</div><div class="big">${esc(m.title)}</div><p>${esc(m.meta)}</p><div class="mt-8"><a class="task-link" href="${m.href}">${esc(m.cta)} →</a></div></div>`).join('')}
        </div>
        <div class="callout mt-16"><b>Read this first:</b> the first 40-Q MCQ round is the only reported elimination gate at most colleges. Everything after it — debugging, AI coding, cognitive — still feeds your shortlist and package band. Don’t skip the labs just because they feel “non-eliminatory”.</div>
      </div>
    </div>

    <div class="mt-24">
      <div class="section-head"><div><div class="eyebrow">Core Exceller OA · dev_&lt;commit&gt; / alpha_&lt;stack&gt; (≈4.25–11 LPA)</div><h2 class="section-title" style="margin-top:4px">The five-stage gauntlet reported in 2026 drives</h2></div><div class="row wrap"><a class="btn btn-primary btn-sm" href="#/comm">Round 1 · Communication guide →</a><a class="btn btn-soft btn-sm" href="#/research">Why we believe this →</a></div></div>
      <div class="pattern-strip">${stageCards}</div>
      <div class="track-banner">
        <div><b>Alpha / Root 13–16 LPA uses a separate project-heavy paper:</b> 120 min — DSA (≈25 min) → prompt writing (≈20 min) → AI-assisted bug fix in a React/Django/Node repo (≈25–30 min) → feature development, e.g. wallet pagination (≈40–45 min).</div>
        <a class="badge badge-amber" href="#/pyq">Read the 13 Oct &amp; 20 Dec recalls →</a>
      </div>
    </div>

    <div class="grid grid-2 mt-24" style="align-items:start">
      <div class="card card-pad">
        <div class="section-head" style="margin-bottom:6px"><div><div class="eyebrow">Module mastery</div><h3 class="section-title" style="font-size:19px;margin-top:3px">Where your marks are leaking</h3></div><a class="btn btn-ghost btn-sm" href="#/mock">Timed sectional →</a></div>
        <div class="grid grid-2" style="gap:18px">
          <div><div class="eyebrow muted mb-8">AI LITERACY · 51 Q</div>${moduleMasteryHtml('ai')}</div>
          <div><div class="eyebrow muted mb-8">TECHNICAL · 60 Q</div>${moduleMasteryHtml('tech')}</div>
        </div>
      </div>
      <div class="stack">
        <div class="card card-pad">
          <div class="eyebrow">Candidate review · what surprises people</div>
          <h3 class="section-title" style="font-size:19px;margin-top:3px">Five findings that shape this plan</h3>
          <div class="stack-sm mt-12">
            <div class="finding"><div class="fnum">1</div><div><h4>AI Literacy is the hard half, not trivia.</h4><p>Multiple candidates called the combined MCQ round the hardest. Expect 2–6 line scenarios, a paragraph with 4–5 linked questions, and options separated by one condition (RAG vs fine-tune, stale index, validation, testing).</p></div></div>
            <div class="finding"><div class="fnum">2</div><div><h4>Debugging and AI coding are the most learnable marks.</h4><p>Recurring bugs: off-by-one/inclusive bounds, missing reset, missing state update, wrong direction, overflow. AI coding rewards a compact approach-first prompt (successful candidates used ≈350–800 of ≈2000 tokens).</p></div></div>
            <div class="finding"><div class="fnum">3</div><div><h4>Token discipline is part of the test.</h4><p>Check the selected language/signature before prompting. One candidate got 90 lines of C because the selector was still C; another used 800 tokens after a language mismatch. Explain approach, data structure, complexity, edge cases and output format — then verify.</p></div></div>
            <div class="finding"><div class="fnum">4</div><div><h4>Selection is composite — and noisy.</h4><p>Some candidates who solved both coding sections were not shortlisted; some who solved only AI coding got a 5.75 LPA call. Cognitive games and behavioural answers appear to matter. No official cutoff exists — aim high everywhere and don’t obsess over anecdotes.</p></div></div>
            <div class="finding"><div class="fnum">5</div><div><h4>Thirteen-plus LPA is a different assessment.</h4><p>At colleges with 13/16 LPA roles, the OA was a separate HackerRank paper focused on DSA, prompt writing, repo debugging and feature development (React/Django/Node). Confirm which paper your invite links to.</p></div></div>
          </div>
        </div>
        <div class="callout teal"><b>Minimum viable prep if you run out of time:</b> AI Literacy 4 pillars → SQL joins/WHERE vs HAVING/indexes → DSA pattern sheet → debugging bug families → one 600-token prompt template → 3 timed mocks. All six are in the <a href="#/plan">10-day plan</a>.</div>
      </div>
    </div>`;
  }

  /* ================================================================
     VIEW: 10-DAY PLAN
     ================================================================ */
  function viewPlan() {
    const r = computeReadiness();
    return `
    <div class="page-head">
      <div><div class="eyebrow">Sprint plan · ≈3.5–4.5 hrs/day</div><h1 class="page-title">The 10-Day Exceller Sprint</h1><p class="page-sub">Built backwards from the six things that decide the offer: applied AI Literacy, SQL/DBMS + DSA MCQs, a clean 20-minute bug fix, a low-token AI-coding prompt, the communication gate, and a project-deep interview. Tick tasks as you go — progress saves in this browser.</p></div>
      <div class="row"><span class="badge badge-teal">${r.doneTasks}/${r.totalTasks} tasks</span><span class="badge badge-amber">${r.planPct}% complete</span></div>
    </div>

    <div class="plan-top">
      <div class="plan-progress-card">
        <div class="eyebrow" style="color:#6fe3d1">SPRINT PROGRESS</div>
        <h3>${r.doneTasks === r.totalTasks ? 'Plan complete — now execute.' : r.doneTasks === 0 ? 'Start with Day 1. Momentum beats marathons.' : 'Keep the streak alive.'}</h3>
        <p>Each day ends with a concrete output: solved questions, a timer run, or a written prompt/project answer. Tick tasks only when you actually finish them.</p>
        <div class="plan-progress-num">${r.planPct}%</div>
        <div class="plan-progress-bar"><i style="width:${r.planPct}%"></i></div>
        <div class="row wrap mt-12"><span class="badge badge-dark">≈ ${Math.round(r.doneTasks / 4.9)} / 49 tasks</span><span class="badge badge-dark">${Math.max(0, 10 - Math.floor(r.doneTasks / 4.9))} active days left</span><span class="badge badge-dark">Readiness ${r.readiness}%</span></div>
      </div>
      <div class="plan-tips">
        <div class="eyebrow">Non-negotiables</div>
        <ul class="mt-8">${CORE.pmNotes.nonNegotiables.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="callout mb-16"><b>How to use the links:</b> each task opens the exact concept note, question bank, lab problem or mock. If a link includes a module/prompt, the site lands directly on it. Checkboxes are stored locally; use <a href="#/research">Research &amp; Sources → Your data</a> to export a backup.</div>

    ${CORE.plan.map(d => {
      const done = d.tasks.filter(t => state.tasks[t.id]).length, all = d.tasks.length, full = done === all;
      return `<div class="day-card ${full ? 'complete' : ''}">
        <div class="day-head">
          <div class="day-num"><small>DAY</small><b>${String(d.day).padStart(2, '0')}</b></div>
          <div class="day-title-wrap"><div class="day-title">${esc(d.title)}</div><div class="day-theme"><span class="badge badge-ghost">${esc(d.theme)}</span><span class="mins">${esc(d.hours)}</span></div></div>
          <div class="day-progress">${done}/${all} done${full ? ' · complete' : ''}</div>
        </div>
        <div class="day-body">
          <div class="day-outcome"><b>Outcome by end of day:</b> ${esc(d.outcome)}</div>
          <div class="task-list">
            ${d.tasks.map(t => { const dn = !!state.tasks[t.id]; return `<div class="task-item ${dn ? 'done' : ''}">
              <button class="task-check" data-action="toggle-task" data-id="${t.id}" aria-label="${dn ? 'Mark incomplete' : 'Mark complete'}" aria-pressed="${dn}"><svg viewBox="0 0 24 24"><path d="M9.2 16.6 4.9 12.3l-1.4 1.4 5.7 5.7L20.5 8.1l-1.4-1.4z"/></svg></button>
              <div class="task-body"><div class="task-label">${esc(t.label)}</div><div class="task-meta"><span class="mins">${t.mins} min</span>${t.link ? `<a class="task-link" href="${t.link}">${esc(t.linkLabel || 'Open')} →</a>` : ''}</div></div>
            </div>`; }).join('')}
          </div>
        </div>
      </div>`;
    }).join('')}

    <div class="callout teal mt-20"><b>Short on time?</b> Do Day 1, Day 3, Day 6, Day 7 and Day 8 first — they cover the elimination MCQ gate, the debugging fix, the AI-coding prompt and a full mock. Add Day 9 for interviews. If your drive is the 13–16 LPA Alpha/Root paper, also do the extra track on the <a href="#/pyq">PYQ Vault</a> and the <a href="#/interview">Interview Room</a>.</div>`;
  }

  /* ================================================================
     VIEW: AI LITERACY / TECHNICAL SECTION
     ================================================================ */
  function moduleStats(cat, modId) {
    const qs = modQuestions(cat, modId); let seen = 0, a = 0, c = 0;
    qs.forEach(q => { const s = state.qStats[q.id]; if (s) { if (s.seen) seen++; a += (s.correctCount || 0) + (s.wrongCount || 0); c += s.correctCount || 0; } });
    return { total: qs.length, seen, answered: a, correct: c, acc: pct(c, a) };
  }
  function startBtnAttrs(cat, mod, mode, status, count, label) {
    return `data-action="start-quiz" data-cat="${cat || 'all'}"${mod ? ` data-mod="${mod}"` : ''} data-mode="${mode || 'practice'}" data-status="${status || 'all'}"${count ? ` data-count="${count}"` : ''}${label ? ` data-label="${esc(label)}"` : ''}`;
  }
  function viewSection(cat, params) {
    const isAI = cat === 'ai';
    const mods = isAI ? AI_MODS : TECH_MODS;
    const modIds = isAI ? AI_MOD_IDS : TECH_MOD_IDS;
    const allQ = isAI ? AI : TECH;
    const tab = params.get('tab') === 'practice' ? 'practice' : 'concepts';
    let modId = params.get('mod');
    if (!modId || !modIds.includes(modId)) modId = mods[0].id;
    const base = isAI ? '#/ai' : '#/tech';
    const title = isAI ? 'AI Literacy' : 'Technical MCQs';
    const sub = isAI
      ? 'Half of the elimination round (20 of 40 Qs). 2026 candidates faced long, applied scenarios — RAG, prompting, agents, responsible AI, and a surprise layer of AI-assisted development/testing. Learn the decision rule, then drill until the trap options feel obvious.'
      : 'The other 20 Qs: programming logic & pseudocode, DSA, DBMS/SQL, OOP/C++, networks/APIs, and modern engineering. SQL/DBMS and DSA were the most repeatedly reported areas in 2026 drives.';
    const totalDone = allQ.filter(q => state.qStats[q.id] && state.qStats[q.id].seen).length;

    const tabs = `<div class="tabs" role="tablist">
      <a class="tab ${tab === 'concepts' ? 'active' : ''}" href="${base}?tab=concepts&mod=${modId}">Concept notes</a>
      <a class="tab ${tab === 'practice' ? 'active' : ''}" href="${base}?tab=practice">MCQ practice <span class="count">${allQ.length}</span></a>
    </div>`;

    let body = '';
    if (tab === 'concepts') {
      const m = MODMAP[modId], c = CORE.concepts[cat][modId], st = moduleStats(cat, modId);
      const list = mods.map(mm => {
        const s = moduleStats(cat, mm.id);
        return `<a class="module-tile ${mm.id === modId ? 'active' : ''}" href="${base}?tab=concepts&mod=${mm.id}">
          <div class="module-tile-top"><span class="module-dot" style="background:${mm.color}"></span><span class="module-tile-name">${esc(mm.name)}</span></div>
          <div class="module-tile-desc">${esc(mm.desc)}</div>
          <div class="module-tile-meta"><span>${s.total} MCQs · ${s.seen} seen</span><span>${s.answered ? s.acc + '% acc' : 'new'}</span></div>
        </a>`;
      }).join('');
      body = `<div class="concept-layout">
        <div class="module-list">${list}</div>
        <div class="concept-detail">
          <div class="eyebrow">${isAI ? 'AI LITERACY' : 'TECHNICAL'} · MODULE ${modIds.indexOf(modId) + 1} OF ${mods.length}</div>
          <h3>${esc(m.name)}</h3>
          <p class="concept-tagline">${esc(c.tagline)}</p>
          <div class="big-idea"><b>THE ONE BIG IDEA</b>${esc(c.bigIdea)}</div>
          <div class="concept-section-title">Know this cold</div>
          <ul class="know-list">${c.know.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
          <div class="concept-cols">
            <div><div class="concept-section-title">Exam traps / close options</div><div class="trap-box"><ul>${c.traps.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div></div>
            <div><div class="concept-section-title">Decision rules &amp; memory hooks</div><div class="rule-box"><ul>${c.rules.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div></div>
          </div>
          <div class="concept-actions">
            <button class="btn btn-primary" ${startBtnAttrs(cat, modId, 'practice', 'all', null, 'Practice · ' + m.short)}>Practice this module (${st.total} Q)</button>
            <button class="btn btn-soft" ${startBtnAttrs(cat, null, 'practice', 'unseen', null, 'Unseen · ' + catLabel(cat))}>Unseen only (${activeCount(cat, null, 'unseen')})</button>
            <button class="btn btn-dark" data-action="start-quiz" data-type="${isAI ? 'sectional-ai' : 'sectional-tech'}">Timed ${isAI ? 'AI Literacy' : 'Technical'} sectional · 20 Q</button>
            <a class="btn btn-ghost" href="#/pyq">2026 drive recalls →</a>
          </div>
          <div class="row wrap mt-16" style="gap:6px">
            ${mods.map(mm => `<a class="chip ${mm.id === modId ? 'active' : ''}" href="${base}?tab=concepts&mod=${mm.id}">${esc(mm.short)}</a>`).join('')}
          </div>
        </div>
      </div>`;
    } else {
      const unseen = activeCount(cat, null, 'unseen'), marked = activeCount(cat, null, 'bookmarked'), missed = activeCount(cat, null, 'missed');
      const recId = params.get('mod'); const recMod = recId && modIds.includes(recId) ? MODMAP[recId] : null;
      const recStats = recMod ? moduleStats(cat, recMod.id) : null;
      body = `
      ${recMod ? `<div class="callout teal mb-16"><div class="row wrap between"><div><b>Recommended for your current plan task:</b> ${esc(recMod.name)} · ${recStats.total} questions · ${recStats.seen} seen${recStats.answered ? ' · ' + recStats.acc + '% accuracy' : ''}</div><div class="row"><a class="btn btn-ghost btn-sm" href="${base}?tab=concepts&mod=${recMod.id}">Read notes</a><button class="btn btn-primary btn-sm" ${startBtnAttrs(cat, recMod.id, 'practice', 'all', null, 'Practice · ' + recMod.short)}>Start ${esc(recMod.short)} drill →</button></div></div></div>` : ''}
      <div class="practice-grid">
        <div class="start-card featured">
          <div class="meta-row"><span>PRACTICE MODE</span><span>·</span><span>INSTANT EXPLANATIONS</span></div>
          <h3>Practice all ${esc(title)} questions</h3>
          <p>All ${allQ.length} questions in a shuffled set, one at a time, with immediate “why correct / why this trap” feedback. Your accuracy and bookmarks are tracked per module.</p>
          <div class="actions"><button class="btn btn-primary" ${startBtnAttrs(cat, null, 'practice', 'all', null, 'Practice · ' + catLabel(cat))}>Start practice (${allQ.length} Q)</button>
          <button class="btn btn-ghost" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#eaf4fc" ${startBtnAttrs(cat, null, 'practice', 'unseen', null, 'Unseen · ' + catLabel(cat))}>Unseen only (${unseen})</button></div>
        </div>
        <div class="start-card">
          <div class="meta-row"><span>TIMED MODE</span><span>·</span><span>EXAM-STYLE</span></div>
          <h3>${isAI ? 'AI Literacy' : 'Technical'} sectional · 20 Q</h3>
          <p>20 random questions from this half with a 22-minute timer, question palette, flags and a full review after submission. Closest simulation of the real 20+20 split.</p>
          <div class="actions"><button class="btn btn-dark" data-action="start-quiz" data-type="${isAI ? 'sectional-ai' : 'sectional-tech'}">Start timed sectional · 22 min</button></div>
        </div>
      </div>

      <div class="card card-pad mt-16">
        <div class="section-head" style="margin-bottom:10px"><div><div class="eyebrow">Targeted practice</div><h3 class="section-title" style="font-size:18px;margin-top:3px">Choose a module</h3></div><span class="small muted">Seen ${totalDone}/${allQ.length} · bookmarked ${marked} · previously missed ${missed}</span></div>
        <div class="mod-practice-list">
          ${mods.map(m => { const s = moduleStats(cat, m.id); return `<div class="mod-practice-row">
            <div><div class="name">${esc(m.name)}</div><div class="sub">${s.total} Q · ${s.seen} seen · ${s.answered ? s.acc + '% accuracy' : 'not started'}</div></div>
            <div class="row" style="gap:5px"><a class="btn btn-ghost btn-sm" href="${base}?tab=concepts&mod=${m.id}">Notes</a><button class="btn btn-soft btn-sm" ${startBtnAttrs(cat, m.id, 'practice', 'all', null, 'Practice · ' + m.short)}>Drill</button></div>
          </div>`; }).join('')}
        </div>
      </div>

      <div class="grid grid-3 mt-16">
        <div class="start-card"><div class="meta-row">ERROR REPAIR</div><h3 style="font-size:16px">Redo previously missed</h3><p>Questions you have answered wrong at least once. Use after each mock.</p><div class="actions"><button class="btn btn-ghost btn-sm" ${missed ? startBtnAttrs(cat, null, 'practice', 'missed', null, 'Missed · ' + catLabel(cat)) : 'disabled'}>Practice missed (${missed})</button></div></div>
        <div class="start-card"><div class="meta-row">SAVED QUESTIONS</div><h3 style="font-size:16px">Bookmarked questions</h3><p>Tap the bookmark icon on any practice question to save it here.</p><div class="actions"><button class="btn btn-ghost btn-sm" ${marked ? startBtnAttrs(cat, null, 'practice', 'bookmarked', null, 'Bookmarked · ' + catLabel(cat)) : 'disabled'}>Practice bookmarks (${marked})</button></div></div>
        <div class="start-card"><div class="meta-row">FRESH QUESTIONS</div><h3 style="font-size:16px">Unseen only</h3><p>Skip anything you have already attempted and cover new ground fast.</p><div class="actions"><button class="btn btn-ghost btn-sm" ${unseen ? startBtnAttrs(cat, null, 'practice', 'unseen', null, 'Unseen · ' + catLabel(cat)) : 'disabled'}>Practice unseen (${unseen})</button></div></div>
      </div>

      <div class="callout teal mt-16"><b>Practice target:</b> finish every module at ≥75% accuracy, then take timed sectionals. In timed mode, aim for ~60 seconds per MCQ and never spend more than 100 seconds on one question — flag it and move. There is no official cutoff; strong candidates report needing well over half of the 40 Qs.</div>`;
    }

    return `
    <div class="page-head">
      <div><div class="eyebrow">${isAI ? 'Section 1 · 20 of 40 MCQs' : 'Section 2 · 20 of 40 MCQs'}</div><h1 class="page-title">${title}</h1><p class="page-sub">${sub}</p></div>
      <div class="row">${tabs}</div>
    </div>
    ${body}`;
  }

  /* ================================================================
     VIEW: PYQ VAULT
     ================================================================ */
  function pyqCardHtml(p) {
    return `<article class="pyq-card">
      <div class="pyq-card-top"><span class="badge ${typeBadgeClass(p.type)}">${esc(p.type)}</span><span class="badge badge-ghost">${esc(p.date)}</span><span class="badge badge-ghost">${esc(p.pkg)}</span></div>
      <h3 class="pyq-title">${esc(p.title)}</h3>
      <p class="pyq-summary">${esc(p.summary)}</p>
      <div class="pyq-block"><b>What candidates recalled</b>${esc(p.recall)}</div>
      <div class="pyq-block"><b>How to attack it</b>${esc(p.approach)}</div>
      ${p.note ? `<div class="pyq-note"><b>Lab note / caveat:</b> ${esc(p.note)}</div>` : ''}
      <div class="pyq-foot"><span class="badge badge-ghost">Confidence: ${esc(p.confidence)}</span>${p.source && p.source.url ? `<a href="${esc(p.source.url)}" target="_blank" rel="noopener">${esc(p.source.label)} ↗</a>` : `<span>${esc(p.source ? p.source.label : '')}</span>`}</div>
    </article>`;
  }
  function filteredPyq() {
    const q = viewState.pyqQuery.trim().toLowerCase();
    return CORE.pyq.filter(p => {
      const typeOk = viewState.pyqType === 'All' || p.type === viewState.pyqType;
      const qOk = !q || [p.title, p.summary, p.recall, p.approach, p.type, p.pkg, p.note].join(' ').toLowerCase().includes(q);
      return typeOk && qOk;
    });
  }
  function pyqListHtml() {
    const arr = filteredPyq();
    return arr.length ? arr.map(pyqCardHtml).join('') : `<div class="empty-state" style="grid-column:1/-1"><b>No recall matches that filter.</b>Clear the search or switch type.</div>`;
  }
  function updatePyqList() {
    const host = document.getElementById('pyq-list'); if (host) host.innerHTML = pyqListHtml();
    const cnt = document.getElementById('pyq-count'); if (cnt) cnt.textContent = `${filteredPyq().length} of ${CORE.pyq.length} recollections`;
  }
  function viewPyq() {
    const types = ['All', ...Array.from(new Set(CORE.pyq.map(p => p.type)))];
    return `
    <div class="page-head">
      <div><div class="eyebrow">2026 drives · 2027 batch · candidate recalls</div><h1 class="page-title">PYQ Vault &amp; Drive Recalls</h1><p class="page-sub">Every entry here is reconstructed from public candidate write-ups across drives held Sep–Dec 2026. Capgemini does not release official papers, so exact numbers can differ. We label confidence and flag every inconsistency instead of selling “100% real questions”.</p></div>
      <div class="row wrap"><span class="badge badge-teal">High = repeated / detailed</span><span class="badge badge-amber">Medium = single recall</span><span class="badge badge-coral">Low = ambiguous</span></div>
    </div>

    <div class="callout mb-16"><b>Honesty rule:</b> “recalled” means a candidate remembered it afterwards, not that this is an official paper. Where a recollection is internally inconsistent (battery pods sample output; group-swaps output), we say so and teach the verifiable pattern. Use this vault to recognise question families, then practise on the <a href="#/ai">AI Literacy</a>, <a href="#/tech">Technical</a>, <a href="#/debug">Debugging</a> and <a href="#/ai-coding">AI Coding</a> labs.</div>

    <div class="section-head" style="margin-bottom:10px"><div><div class="eyebrow">Drive timeline</div><h2 class="section-title" style="font-size:20px;margin-top:3px">How the 2026 season unfolded</h2></div></div>
    <div class="timeline">${CORE.timeline.map(t => `<div class="tl-item"><div class="tl-date">${esc(t.date)}</div><div class="tl-label">${esc(t.label)}</div><div class="tl-text">${esc(t.text)}</div></div>`).join('')}</div>

    <div class="filter-bar">
      <div class="chip-row">${types.map(t => `<button class="chip ${viewState.pyqType === t ? 'active' : ''}" data-action="pyq-filter" data-type="${esc(t)}">${esc(t)} <span class="count">${t === 'All' ? CORE.pyq.length : CORE.pyq.filter(p => p.type === t).length}</span></button>`).join('')}</div>
      <div class="row"><span class="small muted" id="pyq-count">${filteredPyq().length} of ${CORE.pyq.length} recollections</span><input class="search-input" id="pyq-search" type="search" placeholder="Search: RAG, SQL, debugging, React…" value="${esc(viewState.pyqQuery)}" aria-label="Search recalls" /></div>
    </div>
    <div class="pyq-grid" id="pyq-list">${pyqListHtml()}</div>

    <div class="callout mt-20"><b>What is NOT in this vault:</b> exact original stems or a leaked question dump. We also deliberately exclude “predicted question papers” sold as certainties. The numbered MCQs in this site are original applied questions mapped to the reported topic list — tagged <span class="badge badge-teal" style="padding:1px 6px">PYQ-style</span> where the concept was reported by candidates.</div>`;
  }

  /* ================================================================
     VIEW: DEBUGGING LAB
     ================================================================ */
  function codeBlock(code, lang, title) {
    const lines = String(code).split('\n').map((l, i) => `<span class="ln">${i + 1}</span>${esc(l)}`).join('\n');
    return `<div class="code-wrap"><div class="code-head"><span>${esc(title || lang || 'code')}</span><button class="copy-btn" data-action="copy-code">COPY</button></div><pre class="code"><code>${lines}</code></pre></div>`;
  }
  function viewDebug(params) {
    const id = params.get('p');
    if (id && CORE.debugging.some(d => d.id === id)) { if (viewState.debugId !== id) { viewState.debugId = id; viewState.revealDebug = { id, hint: false, fix: false }; } }
    if (!viewState.debugId) viewState.debugId = CORE.debugging[0].id;
    const p = CORE.debugging.find(d => d.id === viewState.debugId) || CORE.debugging[0];
    if (!viewState.revealDebug || viewState.revealDebug.id !== p.id) viewState.revealDebug = { id: p.id, hint: false, fix: false };
    const rev = viewState.revealDebug;
    const solvedCount = CORE.debugging.filter(d => state.solvedDebug[d.id]).length;
    const idx = CORE.debugging.findIndex(d => d.id === p.id);
    const next = CORE.debugging[(idx + 1) % CORE.debugging.length];
    const solved = !!state.solvedDebug[p.id];

    return `
    <div class="page-head">
      <div><div class="eyebrow">Stage 3 · one buggy codebase · 20–25 minutes</div><h1 class="page-title">Debugging Lab</h1><p class="page-sub">You get a problem statement, existing buggy code and test cases — then fix it, not rewrite it. Reported 2026 bugs were mostly arrays, two pointers, circular indexing, inclusive bounds, resets and missing state updates. Here are 9 timed drills in C++17; the bug patterns are language-agnostic (translate to Java/C on exam day).</p></div>
      <div class="row"><span class="badge badge-teal">${solvedCount} / ${CORE.debugging.length} solved</span><span class="badge badge-ghost">C++17 patterns</span></div>
    </div>

    <div class="card card-pad mb-16">
      <div class="section-head" style="margin-bottom:4px"><div><div class="eyebrow">20-minute battle plan</div><h3 class="section-title" style="font-size:18px;margin-top:3px">Read → reproduce → localise → minimal fix → re-test</h3></div><span class="badge badge-amber">Don’t rewrite the whole program</span></div>
      <div class="lab-steps">
        <div class="lab-step"><span class="n">01 · 3 MIN</span><b>Read &amp; pin the contract</b>Input/output, constraints, inclusive vs exclusive, 1-based vs 0-based, duplicates allowed?</div>
        <div class="lab-step"><span class="n">02 · 4 MIN</span><b>Trace the sample</b>Run the given sample by hand through the buggy code. Note the variable that first diverges from expected.</div>
        <div class="lab-step"><span class="n">03 · 4 MIN</span><b>Localise the bug family</b>Off-by-one, wrong operator, missing reset, missing update, empty/base case, overflow. Don’t edit yet.</div>
        <div class="lab-step"><span class="n">04 · 5 MIN</span><b>Apply the minimal fix</b>Change the smallest number of lines. Keep the signature and complexity. Re-run the sample and edge cases.</div>
        <div class="lab-step"><span class="n">05 · 4 MIN</span><b>Edge sweep &amp; submit</b>n=1, all equal, negatives, zeros, max constraints, wrap-around. Check overflow with long long.</div>
      </div>
      <div class="pill-row mt-12"><span class="badge badge-coral">Off-by-one / inclusive bound</span><span class="badge badge-coral">Missing reset per iteration</span><span class="badge badge-coral">Missing state update</span><span class="badge badge-coral">Wrong direction / sign / modulo</span><span class="badge badge-coral">Missing base or empty-stack guard</span><span class="badge badge-coral">32-bit overflow / sentinel = 0</span><span class="badge badge-coral">No visited marking in BFS/DFS</span></div>
    </div>

    <div class="lab-layout">
      <div class="lab-list">
        ${CORE.debugging.map((d, i) => `<a class="lab-item ${d.id === p.id ? 'active' : ''} ${state.solvedDebug[d.id] ? 'solved' : ''}" href="#/debug?p=${d.id}">
          <div class="lab-item-top"><span class="lab-item-title">${String(i + 1).padStart(2, '0')} · ${esc(d.title)}</span>${state.solvedDebug[d.id] ? '<span class="badge badge-green">✓</span>' : ''}</div>
          <div class="lab-item-sub"><span class="badge ${diffClass(d.diff)}">${esc(d.diff)}</span><span>${esc(d.time)}</span><span>${esc(d.badge)}</span></div>
        </a>`).join('')}
      </div>
      <div class="lab-detail">
        <div class="pill-row"><span class="badge badge-coral">${esc(p.badge)}</span><span class="badge ${diffClass(p.diff)}">${esc(p.diff)}</span><span class="badge badge-ghost">${esc(p.lang)}</span><span class="badge badge-ghost">${esc(p.time)}</span>${solved ? '<span class="badge badge-green">Marked solved</span>' : ''}</div>
        <h2>${esc(p.title)}</h2>
        <div class="statement">${esc(p.statement)}</div>
        <div class="grid grid-2 mt-12" style="gap:10px">
          <div><div class="eyebrow muted">Sample input</div><div class="example-box mt-8"><div class="eh">INPUT</div><pre>${esc(p.input)}</pre></div></div>
          <div><div class="eyebrow muted">Expected output</div><div class="example-box mt-8"><div class="eh">OUTPUT</div><pre>${esc(p.output)}</pre></div></div>
        </div>
        <p class="example-why"><b>Why:</b> ${esc(p.sampleWhy)}</p>

        <h3>Buggy code — find &amp; fix it</h3>
        ${codeBlock(p.buggy, p.lang, 'buggy.cpp')}
        <div class="lab-actions">
          <button class="btn btn-soft" data-action="debug-hint">${rev.hint ? 'Hide hint' : 'Show hint'}</button>
          <button class="btn btn-dark" data-action="debug-fix">${rev.fix ? 'Hide fix & explanation' : 'Reveal fix & explanation'}</button>
          <button class="btn ${solved ? 'btn-primary' : 'btn-ghost'}" data-action="debug-solved" data-id="${p.id}">${solved ? '✓ Solved — click to undo' : 'Mark as solved'}</button>
          <a class="btn btn-ghost" href="#/debug?p=${next.id}">Next problem →</a>
        </div>
        ${rev.hint ? `<div class="coach-tip"><b>Hint (try for 3 minutes before opening):</b> ${esc(p.hint || (p.howToSpot && p.howToSpot[0]) || 'Trace the sample input and compare with the expected output.')}</div>` : ''}

        ${rev.fix ? `
          <h3>What was wrong</h3>
          <div class="bug-list">${p.bugs.map((b, i) => `<div class="bug-item"><span class="n">0${i + 1}</span><span>${esc(b)}</span></div>`).join('')}</div>
          <h3>Fixed code</h3>
          ${codeBlock(p.fix, p.lang, 'fixed.cpp')}
          <div class="grid grid-2 mt-16" style="align-items:start">
            <div><div class="eyebrow muted">How to spot it next time</div><ul class="know-list mt-8">${p.howToSpot.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
            <div><div class="eyebrow muted">Complexity</div><div class="callout teal mt-8">${esc(p.complexity)}</div></div>
          </div>
          <h3>Test sweep (check these before submitting)</h3>
          <table class="test-table"><thead><tr><th>Input</th><th>Expected</th><th>Why this case</th></tr></thead><tbody>${p.tests.map(t => `<tr><td>${esc(t.in)}</td><td>${esc(t.out)}</td><td>${esc(t.note)}</td></tr>`).join('')}</tbody></table>
        ` : ''}
      </div>
    </div>`;
  }

  /* ================================================================
     VIEW: AI-ASSISTED CODING LAB + PROMPT COACH
     ================================================================ */
  const COACH_ITEMS = [
    { key: 'task', label: 'Clear task verb', re: /\b(write|implement|create|solve|find|count|return|compute|build|generate)\b/i, tip: 'Start with a precise verb: “Write a C++17 program that…” / “Implement the function…”' },
    { key: 'lang', label: 'Language / version', re: /\b(c\+\+|cpp|cxx|java|python|c#|javascript|typescript|go|kotlin)\b/i, tip: 'Name the language/version explicitly — and check the language selector on screen before prompting.' },
    { key: 'io', label: 'Input / output format', re: /\b(input|output|stdin|stdout|print|return|signature|first line|read|format|example)\b/i, tip: 'State what is read, what is printed/returned, and the exact format (e.g., “read N, then N integers; print one integer”).' },
    { key: 'constraints', label: 'Constraints / limits', re: /(\d+\s*[<≤]=?\s*\d|10\^|1e\d|constraint|up to|at most|at least|per element|values?\s+(are|in)|≤|≥)/i, tip: 'Include the constraint that determines the algorithm (e.g., N ≤ 2e5, values up to 1e9, time limit).' },
    { key: 'approach', label: 'Approach / data structure', re: /(hash|unordered_map|map\b|set\b|stack|queue|two[- ]pointer|sliding window|prefix|suffix|monotonic|binary search|dynamic programming|\bdp\b|sort|frequency|count(er|s)?|greedy|\bbfs\b|\bdfs\b)/i, tip: 'Name the data structure/pattern you chose (hash map, monotonic stack, prefix/suffix, sliding window, BFS) so the AI implements YOUR plan.' },
    { key: 'complexity', label: 'Time / space complexity', re: /(o\([^)]*\)|time complexity|space complexity|linear time|log\s*n|constant space)/i, tip: 'Give the target complexity, e.g., “O(N) time, O(1) extra space” or “O(N log N)”.' },
    { key: 'edge', label: 'Edge cases', re: /(edge|empty|n\s*=\s*[01]|single|duplicate|negative|zero|overflow|boundary|null|base case|all (same|equal))/i, tip: 'List 1–3 edge cases: N=1, empty, duplicates, negatives, zeros, overflow.' },
    { key: 'format', label: 'Output-only instruction', re: /(only (the )?(required )?code|code only|no explanation|without explanation|return only|print one|single integer|function only)/i, tip: 'Ask for only the required code, no essay — it saves tokens and keeps the answer copy-ready.' },
    { key: 'verify', label: 'Guardrails / verification', re: /(step[- ]by[- ]step|explain|before (writing )?code|verify|dry run|test|handle|use long long|no external libraries|no unnecessary|do not use division)/i, tip: 'Add a guardrail: “use long long”, “no external libraries”, “do not use division”, or ask for a one-line complexity check.' }
  ];
  function computeCoach(text) {
    const clean = (text || '').trim();
    const words = clean ? clean.split(/\s+/).length : 0;
    const tokens = Math.ceil(words * 1.35);
    const items = COACH_ITEMS.map(it => ({ label: it.label, pass: it.re.test(clean), tip: it.tip }));
    const passed = items.filter(i => i.pass).length;
    const score = Math.round(passed / items.length * 100);
    let budget, meterClass;
    if (tokens === 0) { budget = 'No prompt yet'; meterClass = ''; }
    else if (tokens <= 600) { budget = 'Lean — room for output + a follow-up'; meterClass = ''; }
    else if (tokens <= 900) { budget = 'Healthy — keep an eye on output tokens'; meterClass = ''; }
    else if (tokens <= 1400) { budget = 'Heavy — trim prose before sending'; meterClass = 'warn'; }
    else { budget = 'Too heavy — at/over a typical 2000-token round budget'; meterClass = 'over'; }
    const firstFail = items.find(i => !i.pass);
    let tip, tipClass = '';
    if (!clean) { tip = 'Paste or write your prompt. Aim for 60–150 words covering the 9 checks without fluff.'; }
    else if (!firstFail && tokens <= 900) { tip = 'Strong prompt: complete, concise and implementation-ready. Now check the language selector and verify the code on samples + edge cases.'; tipClass = 'good'; }
    else if (firstFail) { tip = 'Missing: ' + firstFail.label + '. ' + firstFail.tip; }
    else { tip = 'All nine elements are present, but the prompt is long. Cut repeated context and keep the spec, constraints and approach.'; }
    return { words, tokens, items, passed, score, budget, meterClass, tip, tipClass, width: Math.min(100, tokens / 2000 * 100) };
  }
  function coachHtml(text) {
    const c = computeCoach(text);
    return `<div class="coach-head"><div><div class="eyebrow">Prompt Coach · live</div><div class="coach-score"><b>${c.score}%</b><span>${c.passed}/${COACH_ITEMS.length} checks · ${c.words} words · ≈${c.tokens} prompt tokens</span></div></div><span class="badge ${c.tokens === 0 ? 'badge-ghost' : c.tokens <= 900 ? 'badge-green' : c.tokens <= 1400 ? 'badge-amber' : 'badge-coral'}">${esc(c.budget)}</span></div>
      <div class="token-meter ${c.meterClass}"><i style="width:${c.width}%"></i></div>
      <div class="check-grid">${c.items.map(i => `<div class="check-item ${i.pass ? 'pass' : ''}"><span class="mark">${i.pass ? '✓' : '·'}</span><span>${esc(i.label)}</span></div>`).join('')}</div>
      <div class="coach-tip ${c.tipClass}"><b>Coach:</b> ${esc(c.tip)}</div>
      <p class="tiny muted" style="margin-top:7px">Estimator covers your prompt text only (~1.35 tokens/word). The assistant’s generated code and every follow-up also consume the round’s ≈2000-token budget. Target: a complete prompt in 60–140 words, then at most 1–2 surgical follow-ups.</p>`;
  }
  function updateCoach() {
    const host = document.getElementById('coach-area'); if (!host) return;
    const p = CORE.aiCoding.find(x => x.id === viewState.codingId);
    const ta = document.getElementById('prompt-input');
    host.innerHTML = coachHtml(ta ? ta.value : '');
  }
  function viewAiCoding(params) {
    const id = params.get('p');
    if (id && CORE.aiCoding.some(c => c.id === id)) { if (viewState.codingId !== id) { viewState.codingId = id; viewState.revealCoding = { id, hint: false, fix: false }; } }
    if (!viewState.codingId) viewState.codingId = CORE.aiCoding[0].id;
    const p = CORE.aiCoding.find(c => c.id === viewState.codingId) || CORE.aiCoding[0];
    if (!viewState.revealCoding || viewState.revealCoding.id !== p.id) viewState.revealCoding = { id: p.id, hint: false, fix: false };
    const rev = viewState.revealCoding;
    const solvedCount = CORE.aiCoding.filter(c => state.solvedCoding[c.id]).length;
    const idx = CORE.aiCoding.findIndex(c => c.id === p.id);
    const next = CORE.aiCoding[(idx + 1) % CORE.aiCoding.length];
    const solved = !!state.solvedCoding[p.id];
    const draft = state.prompts[p.id] || '';
    const coach = coachHtml(draft);

    return `
    <div class="page-head">
      <div><div class="eyebrow">Stage 4 · 1 DSA problem + built-in AI assistant · ≈2000 tokens</div><h1 class="page-title">AI-Assisted Coding Lab</h1><p class="page-sub">The grader watches how you steer: did you understand the problem, frame a clean prompt, choose a sensible data structure, state complexity, and verify the result? Successful 2026 candidates spent only ≈350–800 tokens when they prepared their approach first. Write your prompt below; the live coach checks the 9 essentials.</p></div>
      <div class="row"><span class="badge badge-teal">${solvedCount} / ${CORE.aiCoding.length} solved</span><span class="badge badge-ghost">≈2000-token budget</span></div>
    </div>

    <div class="card card-pad mb-16">
      <div class="section-head" style="margin-bottom:4px"><div><div class="eyebrow">Prompt formula</div><h3 class="section-title" style="font-size:18px;margin-top:3px">Role + Goal + I/O + Constraints + Approach + Complexity + Edge cases + Code only</h3></div><span class="badge badge-amber">Total prompt 60–140 words</span></div>
      <div class="prompt-formula">
        <div class="pf-pill"><small>01</small>Task verb</div><div class="pf-pill"><small>02</small>Language</div><div class="pf-pill"><small>03</small>Input / output</div><div class="pf-pill"><small>04</small>Constraints</div><div class="pf-pill"><small>05</small>Approach</div><div class="pf-pill"><small>06</small>Complexity</div><div class="pf-pill"><small>07</small>Edge + code only</div>
      </div>
      <div class="grid grid-3 mt-12" style="gap:10px">
        <div class="callout teal"><b>Before you type:</b> pick the algorithm yourself, check the selected language + function signature, and decide the 1–2 edge cases you will verify.</div>
        <div class="callout"><b>After it replies:</b> run the sample AND your edge cases. If it fails, send the exact failing input, expected and actual — not “try again”.</div>
        <div class="callout coral"><b>Don’t:</b> paste the problem with “solve this”, ask for long explanations, chit-chat, or burn 1,500 tokens before seeing any code.</div>
      </div>
    </div>

    <div class="lab-layout">
      <div class="lab-list">
        ${CORE.aiCoding.map((c, i) => `<a class="lab-item ${c.id === p.id ? 'active' : ''} ${state.solvedCoding[c.id] ? 'solved' : ''}" href="#/ai-coding?p=${c.id}">
          <div class="lab-item-top"><span class="lab-item-title">${String(i + 1).padStart(2, '0')} · ${esc(c.title)}</span>${state.solvedCoding[c.id] ? '<span class="badge badge-green">✓</span>' : ''}</div>
          <div class="lab-item-sub"><span class="badge ${diffClass(c.diff)}">${esc(c.diff)}</span><span>${esc(c.time)}</span>${c.source.includes('2026') ? '<span class="badge badge-teal">Drive recall</span>' : ''}</div>
        </a>`).join('')}
      </div>
      <div class="lab-detail">
        <div class="pill-row"><span class="badge badge-violet">${esc(p.source)}</span><span class="badge ${diffClass(p.diff)}">${esc(p.diff)}</span><span class="badge badge-ghost">Target ${esc(p.time)}</span>${solved ? '<span class="badge badge-green">Marked solved</span>' : ''}</div>
        <h2>${esc(p.title)}</h2>
        <div class="statement">${esc(p.statement)}</div>
        <div class="constraints mt-12">${p.constraints.map(c => `<div class="constraint">${esc(c)}</div>`).join('')}</div>
        ${p.examples.map((ex, i) => `<div class="mt-12"><div class="eyebrow muted">Example ${p.examples.length > 1 ? i + 1 : ''}</div><div class="example-grid">
          <div class="example-box"><div class="eh">INPUT</div><pre>${esc(ex.input)}</pre></div>
          <div class="example-box"><div class="eh">OUTPUT</div><pre>${esc(ex.output)}</pre></div>
        </div><p class="example-why"><b>Why:</b> ${esc(ex.why)}</p></div>`).join('')}

        <div class="lab-actions"><button class="btn btn-soft btn-sm" data-action="coding-hint">${rev.hint ? 'Hide hint' : 'Show algorithm hint'}</button><span class="small muted">Try writing your own prompt before revealing the model prompt.</span></div>
        ${rev.hint ? `<div class="coach-tip"><b>Hint:</b> ${esc(p.hint)}</div>` : ''}

        <h3>Your prompt <span class="small muted" style="font-weight:400">— saved automatically for this problem</span></h3>
        <textarea class="prompt-area" id="prompt-input" data-prompt-id="${p.id}" placeholder="Write your prompt to the built-in assistant… e.g. Write a C++17 program. Input: N, then N integers in {1,2,3}. Find the minimum replacements so all elements have the same value…">${esc(draft)}</textarea>
        <div class="coach-box" id="coach-area">${coach}</div>

        <div class="lab-actions mt-16">
          <button class="btn btn-dark" data-action="coding-fix">${rev.fix ? 'Hide model prompt & solution' : 'Reveal model prompt & solution'}</button>
          <button class="btn ${solved ? 'btn-primary' : 'btn-ghost'}" data-action="coding-solved" data-id="${p.id}">${solved ? '✓ Solved — click to undo' : 'Mark as solved'}</button>
          <a class="btn btn-ghost" href="#/ai-coding?p=${next.id}">Next problem →</a>
        </div>

        ${rev.fix ? `
          <h3>How to think about it</h3>
          <div class="callout teal">${esc(p.insight)}</div>
          <div class="grid grid-2 mt-12" style="align-items:start">
            <div><div class="eyebrow muted">Approach steps</div><ol class="know-list mt-8" style="list-style:decimal;padding-left:18px">${p.approach.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
            <div><div class="eyebrow muted">Complexity target</div><div class="callout mt-8">${esc(p.complexity)}</div></div>
          </div>
          <h3>Model prompt (≈${computeCoach(p.prompt).tokens} tokens)</h3>
          ${codeBlock(p.prompt, 'prompt', 'prompt.txt')}
          <h3>Reference solution · C++17</h3>
          ${codeBlock(p.code, 'cpp', 'solution.cpp')}
          <div class="callout mt-12"><b>Exam-day reminder:</b> the reference solution is for learning the pattern. In the real round, read the exact input/output format and constraints; if they differ, adapt the approach — don’t paste memorised code.</div>
        ` : ''}
      </div>
    </div>`;
  }

  /* ================================================================
     QUIZ ENGINE
     ================================================================ */
  function pickQuestions(cat, mod, n) {
    const pool = modQuestions(cat, mod);
    return pickN(pool, Math.min(n, pool.length));
  }
  function buildQuizFromConfig(cfg) {
    let qs = [], timeLimit = cfg.time || null, mode = cfg.mode || 'practice', label = cfg.label || '';
    if (cfg.type === 'full') {
      qs = [...pickQuestions('ai', null, 20), ...pickQuestions('tech', null, 20)]; qs = shuffle(qs);
      mode = 'mock'; timeLimit = 45 * 60; label = 'Full Drive Mock · 40 Q';
    } else if (cfg.type === 'sectional-ai') {
      qs = pickQuestions('ai', null, 20); mode = 'mock'; timeLimit = 22 * 60; label = 'AI Literacy Sectional · 20 Q';
    } else if (cfg.type === 'sectional-tech') {
      qs = pickQuestions('tech', null, 20); mode = 'mock'; timeLimit = 22 * 60; label = 'Technical Sectional · 20 Q';
    } else if (cfg.type === 'rapid') {
      const aiN = 8, techN = 7; qs = [...pickQuestions('ai', null, aiN), ...pickQuestions('tech', null, techN)]; qs = shuffle(qs);
      mode = 'mock'; timeLimit = 15 * 60; label = 'Rapid Mixed · 15 Q';
    } else if (cfg.type === 'diagnostic') {
      const picks = [];
      AI_MODS.forEach(m => picks.push(...pickQuestions('ai', m.id, 1)));
      TECH_MODS.forEach(m => picks.push(...pickQuestions('tech', m.id, 1)));
      picks.push(...pickQuestions('ai', 'ai-systems', 1), ...pickQuestions('ai', 'ai-responsible', 1), ...pickQuestions('tech', 'tech-db', 1), ...pickQuestions('tech', 'tech-dsa', 1));
      qs = shuffle(picks); mode = 'mock'; timeLimit = 15 * 60; label = 'Diagnostic · 15 Q';
    } else {
      // custom practice
      let pool = statusPool(cfg.cat || 'all', cfg.mod || null, cfg.status || 'all');
      pool = shuffle(pool);
      const count = cfg.count ? Number(cfg.count) : pool.length;
      qs = pool.slice(0, count);
      mode = 'practice'; timeLimit = null;
      const modName = cfg.mod ? MODMAP[cfg.mod].short : catLabel(cfg.cat || 'all');
      const st = cfg.status && cfg.status !== 'all' ? ` (${cfg.status})` : '';
      label = cfg.label || `Practice · ${modName}${st}`;
    }
    return { qs, mode, timeLimit, label };
  }
  function startQuiz(cfg) {
    const built = buildQuizFromConfig(cfg);
    if (!built.qs.length) { showToast('No questions match that filter yet. Try another set.'); return; }
    state.activeQuiz = {
      id: 'q' + Date.now(), type: cfg.type || 'practice', config: cfg, mode: built.mode, label: built.label,
      qids: built.qs.map(q => q.id), answers: {}, flags: {}, current: 0,
      startedAt: Date.now(), deadline: built.timeLimit ? Date.now() + built.timeLimit * 1000 : null,
      timeLimitSec: built.timeLimit || 0
    };
    viewState.resultId = null;
    saveState();
    // If already on quiz route, render; else navigate
    if (parseHash().path === 'quiz') renderRoute(false); else navigate('#/quiz');
  }
  function startQuizFromDataset(ds) {
    const cfg = { type: ds.type || 'practice', cat: ds.cat || 'all', mod: ds.mod || null, mode: ds.mode || 'practice', status: ds.status || 'all', count: ds.count ? Number(ds.count) : null, label: ds.label || null };
    if (state.activeQuiz) {
      openConfirm('A quiz is already in progress', 'Starting a new quiz will discard the unfinished attempt. Continue?', 'Discard & start new', () => { closeModal(); state.activeQuiz = null; saveState(); startQuiz(cfg); });
    } else startQuiz(cfg);
  }
  function recordPracticeAnswer(qid, selectedIdx, correct) {
    const s = statOf(qid);
    s.seen = true; s.last = Date.now(); s.lastSelected = selectedIdx;
    if (correct) s.correctCount = (s.correctCount || 0) + 1; else s.wrongCount = (s.wrongCount || 0) + 1;
    saveState();
  }
  function practiceMountStats(qid) {
    // If user jumps into a practice question and never answers, no answer recorded; fine.
  }
  function currentQuizQuestion() {
    const quiz = state.activeQuiz; if (!quiz) return null;
    const qid = quiz.qids[quiz.current]; return { q: QMAP[qid], idx: quiz.current };
  }
  function ensureQuizTimer() {
    if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
    const quiz = state.activeQuiz;
    if (!quiz || quiz.mode !== 'mock' || !quiz.deadline) return;
    const tick = () => {
      const q = state.activeQuiz; if (!q || q.mode !== 'mock' || !q.deadline) { if (quizTimer) clearInterval(quizTimer); quizTimer = null; return; }
      const remaining = Math.max(0, Math.ceil((q.deadline - Date.now()) / 1000));
      document.querySelectorAll('.js-timer').forEach(el => { el.textContent = '⏱ ' + fmtDuration(remaining); el.classList.toggle('warn', remaining <= 300); });
      if (remaining <= 0) { clearInterval(quizTimer); quizTimer = null; gradeQuiz(true); }
    };
    tick();
    quizTimer = setInterval(tick, 500);
  }
  function quitQuiz() {
    openConfirm('Leave this quiz?', 'Your current answers will be discarded. Practice attempts are saved only when you finish; mock attempts only on submit.', 'Discard quiz', () => { closeModal(); if (quizTimer) clearInterval(quizTimer); state.activeQuiz = null; saveState(); navigate('#/mock'); }, true);
  }
  function gradeQuiz(auto) {
    const quiz = state.activeQuiz; if (!quiz) return;
    if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
    const total = quiz.qids.length;
    const items = quiz.qids.map(qid => {
      const q = QMAP[qid], sel = quiz.answers[qid];
      return { qid, selected: sel === undefined ? null : sel, correct: sel === q.ans };
    });
    items.forEach(it => {
      if (it.selected === null) return;
      const s = statOf(it.qid); s.seen = true; s.last = Date.now(); s.lastSelected = it.selected;
      if (it.correct) s.correctCount = (s.correctCount || 0) + 1; else s.wrongCount = (s.wrongCount || 0) + 1;
    });
    const answered = items.filter(i => i.selected !== null).length, correct = items.filter(i => i.correct).length;
    const wrong = answered - correct, unanswered = total - answered;
    const byMod = {};
    items.forEach(it => { const mod = QMAP[it.qid].mod; if (!byMod[mod]) byMod[mod] = { total: 0, correct: 0, answered: 0 }; byMod[mod].total++; if (it.correct) byMod[mod].correct++; if (it.selected !== null) byMod[mod].answered++; });
    const p = quiz.mode === 'mock' ? pct(correct, total) : pct(correct, answered);
    const attempt = {
      id: quiz.id, type: quiz.type, config: quiz.config || { type: quiz.type }, mode: quiz.mode, label: quiz.label, date: Date.now(),
      startedAt: quiz.startedAt, durationSec: Math.min(quiz.timeLimitSec || 36000, Math.round((Date.now() - quiz.startedAt) / 1000)),
      total, answered, correct, wrong, unanswered, pct: p, byMod, items, autoSubmitted: !!auto, timeLimitSec: quiz.timeLimitSec
    };
    state.attempts.unshift(attempt);
    state.attempts = state.attempts.slice(0, 40);
    state.lastResult = attempt.id;
    state.activeQuiz = null;
    viewState.resultId = attempt.id;
    saveState();
    if (parseHash().path === 'quiz') renderRoute(false); else navigate('#/quiz');
  }
  function findAttempt(id) { return state.attempts.find(a => a.id === id); }
  function renderQuiz() {
    // If no active quiz, show result if lastResult exists, else redirect to mock
    if (!state.activeQuiz) {
      const att = findAttempt(viewState.resultId) || findAttempt(state.lastResult);
      if (att) return renderResult(att);
      return `<div class="empty-state card card-pad"><b>No active quiz.</b>Start a mock or practice set from the Mock Arena.<div class="mt-12"><a class="btn btn-dark" href="#/mock">Open Mock Arena</a></div></div>`;
    }
    const quiz = state.activeQuiz;
    const total = quiz.qids.length, idx = Math.max(0, Math.min(quiz.current, total - 1));
    quiz.current = idx;
    const q = QMAP[quiz.qids[idx]];
    const mod = MODMAP[q.mod];
    const isPractice = quiz.mode === 'practice';
    const selected = quiz.answers[q.id];
    const answered = selected !== undefined;
    const flagged = !!quiz.flags[q.id];
    const optLetters = ['A', 'B', 'C', 'D'];
    const optsHtml = q.opts.map((opt, i) => {
      let cls = 'option';
      if (isPractice) {
        if (answered) {
          cls += ' disabled';
          if (i === q.ans) cls += ' correct';
          else if (i === selected) cls += ' wrong';
        }
      } else if (selected === i) cls += ' selected';
      return `<button class="${cls}" data-action="${isPractice && answered ? 'noop' : (isPractice ? 'practice-answer' : 'mock-answer')}" data-idx="${i}" ${isPractice && answered ? 'disabled' : ''}><span class="letter">${optLetters[i]}</span><span>${nl2br(opt)}</span></button>`;
    }).join('');

    const side = `<div class="quiz-side">
      <div class="palette-card">
        <div class="palette-title">QUESTION PALETTE · ${total} Q</div>
        <div class="palette">${quiz.qids.map((qid, i) => { const ans = quiz.answers[qid] !== undefined, fl = !!quiz.flags[qid]; return `<button class="palette-btn ${ans ? 'answered' : ''} ${fl ? 'flagged' : ''} ${i === idx ? 'current' : ''}" data-action="quiz-jump" data-idx="${i}" title="Question ${i + 1}${fl ? ' · flagged' : ''}">${i + 1}</button>`; }).join('')}</div>
        <div class="legend"><span><i class="ans"></i>answered</span><span><i class="flag"></i>flagged</span><span><i></i>unseen</span></div>
      </div>
      ${isPractice
        ? `<div class="palette-card side-note"><div class="palette-title">PRACTICE MODE</div><p class="small muted">Immediate feedback. Read the explanation before moving on. Finish to save the attempt.</p></div>`
        : `<div class="palette-card side-note"><div class="palette-title">TIMED MODE</div><p class="small muted">Answers can be changed until you submit. The timer keeps running if you leave this page.</p><button class="btn btn-danger-ghost btn-sm btn-block mt-8" data-action="quiz-submit">Submit test</button></div>`}
    </div>`;

    let body;
    if (isPractice) {
      const isLast = idx === total - 1;
      const exp = answered ? `<div class="explain">
        <div class="explain-block why ${selected === q.ans ? '' : 'wrong'}"><b>${selected === q.ans ? 'CORRECT' : 'NOT QUITE — CORRECT ANSWER: ' + optLetters[q.ans]}</b>${esc(q.exp)}</div>
        <div class="explain-block trap"><b>TRAP / RULE TO REMEMBER</b>${esc(q.trap)}</div>
      </div>` : '';
      body = `<div class="practice-only">
        <div class="quiz-top"><div class="quiz-meta"><span class="badge badge-teal">${esc(quiz.label)}</span><span class="badge badge-ghost">${esc(mod.short)}</span><span class="badge ${diffClass(q.diff)}">${esc(q.diff)}</span>${q.pyq ? '<span class="badge badge-amber">PYQ-style concept</span>' : ''}</div><div class="quiz-meta"><span class="quiz-progress-text">Question ${idx + 1} of ${total}</span><button class="btn btn-ghost btn-sm" data-action="quiz-quit">Quit</button></div></div>
        <div class="quiz-card">
          <div class="q-tags"><span class="badge ${moduleTagClass(q.mod)}">${esc(mod.name)}</span>${q.pyq ? '<span class="badge badge-amber">Reported 2026 concept</span>' : '<span class="badge badge-ghost">Applied practice</span>'}<button class="btn btn-ghost btn-sm" data-action="bookmark-toggle" data-id="${q.id}" title="Bookmark this question">${state.qStats[q.id] && state.qStats[q.id].bookmarked ? '★ Bookmarked' : '☆ Bookmark'}</button></div>
          <div class="q-text">${esc(q.q)}</div>
          <div class="options">${optsHtml}</div>
          ${exp}
          <div class="quiz-footer">
            <div class="row"><button class="btn btn-ghost btn-sm" data-action="quiz-prev" ${idx === 0 ? 'disabled' : ''}>← Previous</button>${!answered ? `<button class="btn btn-ghost btn-sm" data-action="quiz-skip">Skip for now →</button>` : ''}</div>
            <div class="row">${isLast ? `<button class="btn btn-dark" data-action="finish-quiz">${answered ? 'Finish & see summary' : 'Finish practice'} <span aria-hidden="true">→</span></button>` : `<button class="btn btn-primary" data-action="quiz-next">${answered ? 'Next question' : 'Next'} <span aria-hidden="true">→</span></button>`}</div>
          </div>
        </div>
        <p class="small muted mt-12" style="text-align:center">Keyboard: <span class="kbd">1</span>–<span class="kbd">4</span> select · <span class="kbd">Enter</span> next · answered questions lock until the next attempt.</p>
      </div>`;
    } else {
      const isLast = idx === total - 1, answeredCount = Object.keys(quiz.answers).length;
      body = `<div class="quiz-top"><div class="quiz-meta"><span class="badge badge-violet">${esc(quiz.label)}</span><span class="badge badge-ghost">${esc(mod.short)}</span><span class="badge ${diffClass(q.diff)}">${esc(q.diff)}</span>${q.pyq ? '<span class="badge badge-amber">PYQ-style concept</span>' : ''}</div><div class="quiz-meta"><span class="quiz-progress-text">${answeredCount}/${total} answered</span><span class="timer js-timer">⏱ --:--</span><button class="btn btn-ghost btn-sm" data-action="quiz-quit">Quit</button></div></div>
      <div class="quiz-layout">
        <div class="quiz-card">
          <div class="q-tags"><span class="badge ${moduleTagClass(q.mod)}">${esc(mod.name)}</span><span class="badge badge-ghost">Question ${idx + 1} of ${total}</span><button class="btn btn-ghost btn-sm" data-action="quiz-flag" data-id="${q.id}">${flagged ? '⚑ Flagged — unflag' : '⚐ Flag for review'}</button></div>
          <div class="q-text">${esc(q.q)}</div>
          <div class="options">${optsHtml}</div>
          <div class="quiz-footer">
            <button class="btn btn-ghost btn-sm" data-action="quiz-prev" ${idx === 0 ? 'disabled' : ''}>← Previous</button>
            <div class="row">${isLast ? `<button class="btn btn-primary" data-action="quiz-submit">Review &amp; submit →</button>` : `<button class="btn btn-dark" data-action="quiz-next">Next →</button>`}</div>
          </div>
        </div>
        ${side}
      </div>`;
    }
    return `<div class="quiz-shell">${body}</div>`;
  }
  function optionText(q, idx) { return (idx === null || idx === undefined || !q.opts[idx]) ? '—' : `${['A', 'B', 'C', 'D'][idx]}. ${q.opts[idx]}`; }
  function renderResult(att) {
    const isMock = att.mode === 'mock';
    const title = att.autoSubmitted ? 'Time up — auto-submitted' : isMock ? 'Mock submitted' : 'Practice complete';
    let verdict;
    if (isMock) {
      if (att.pct >= 80) verdict = 'Excellent. This is comfortably in strong-shortlist territory for practice — keep the streak and drill weak modules.';
      else if (att.pct >= 70) verdict = 'Strong. You are above the practice target of 30/40 (75%). Tighten the weakest module and re-test.';
      else if (att.pct >= 55) verdict = 'Getting there. You are around the practice target band — every missed question below has a concept to repair before the next mock.';
      else if (att.pct >= 40) verdict = 'Foundation gap. Re-read the concept notes for your two weakest modules, then redo their question drills before your next full mock.';
      else verdict = 'Do not panic — this is a diagnostic. Go back to Day 1–4 concepts and module practice; full mocks only help after fundamentals are fixed.';
      verdict += ' (No official cutoff exists; treat 30+/40 as a personal practice target.)';
    } else {
      if (att.answered === 0) verdict = 'No questions answered yet. Try a 10-question practice set and read each explanation.';
      else if (att.pct >= 80) verdict = 'Good accuracy on attempted questions. Move to timed sectionals to work on speed and mixed retrieval.';
      else if (att.pct >= 65) verdict = 'Decent. Read why the missed options were tempting, then redo missed questions in a fresh set.';
      else verdict = 'Slow down on the concept notes for the missed modules — accuracy first, then timed speed.';
    }
    const weakMods = Object.entries(att.byMod || {}).map(([mod, s]) => ({ mod, ...s, acc: pct(s.correct, s.total) })).sort((a, b) => a.acc - b.acc);
    const statLabels = isMock ? [['Correct', att.correct], ['Incorrect', att.wrong], ['Unanswered', att.unanswered], ['Time used', fmtTimeLong(att.durationSec)]] : [['Attempted', att.answered + '/' + att.total], ['Correct', att.correct], ['Incorrect', att.wrong], ['Time used', fmtTimeLong(att.durationSec)]];
    return `<div class="quiz-shell">
      <div class="result-hero">
        <div class="score-ring">${ringSvg(att.pct, 132, 10)}<div class="ring-center"><div class="ring-num">${att.pct}<small>%</small></div><div class="ring-label">${isMock ? 'SCORE' : 'ACCURACY'}</div></div></div>
        <div style="flex:1;min-width:260px">
          <div class="eyebrow" style="color:#f6b45a">${isMock ? 'TIMED MOCK · ' + esc(att.label) : 'PRACTICE SUMMARY'}</div>
          <h2>${title}</h2>
          <p>${isMock ? `${att.correct} of ${att.total} correct · ${att.pct}%` : `${att.correct} correct out of ${att.answered} attempted (${att.total} shown) · ${att.pct}% accuracy on attempted`}. ${esc(verdict)}</p>
        </div>
      </div>
      <div class="result-stats">${statLabels.map(x => `<div class="result-stat"><div class="n">${esc(String(x[1]))}</div><div class="l">${x[0]}</div></div>`).join('')}</div>
      <div class="grid grid-2 mt-16" style="align-items:start">
        <div class="card card-pad">
          <div class="eyebrow">Module breakdown</div>
          <div class="stack-sm mt-8">${weakMods.map(w => `<div class="module-row" style="grid-template-columns:140px 1fr 82px"><span class="mname">${esc(MODMAP[w.mod] ? MODMAP[w.mod].short : w.mod)}</span><div class="bar"><div class="bar-fill" style="width:${w.acc}%;background:${w.acc >= 70 ? 'var(--teal)' : w.acc >= 50 ? 'var(--amber)' : 'var(--coral)'}"></div></div><span class="mval">${w.correct}/${w.total} · ${w.acc}%</span></div>`).join('')}</div>
        </div>
        <div class="card card-pad">
          <div class="eyebrow">Your next move</div>
          <div class="stack-sm mt-8">
            ${weakMods.slice(0, 2).map(w => `<div class="callout teal"><b>Repair ${esc(MODMAP[w.mod] ? MODMAP[w.mod].name : w.mod)}:</b> ${w.acc}% here. <a href="#/${w.mod.startsWith('ai') ? 'ai' : 'tech'}?tab=concepts&mod=${w.mod}">Open notes →</a> · <button class="btn btn-ghost btn-sm" ${startBtnAttrs(w.mod.startsWith('ai') ? 'ai' : 'tech', w.mod, 'practice', 'missed', null, 'Missed · ' + (MODMAP[w.mod] ? MODMAP[w.mod].short : ''))}>Redo missed →</button></div>`).join('')}
            <div class="row wrap"><button class="btn btn-primary btn-sm" data-action="retake-attempt" data-id="${att.id}">Retake this set</button><a class="btn btn-soft btn-sm" href="#/mock">Back to Mock Arena</a><button class="btn btn-ghost btn-sm" data-action="review-attempt" data-id="${att.id}">Stay on review</button></div>
          </div>
        </div>
      </div>
      <div class="section-head mt-24" style="margin-bottom:6px"><div><div class="eyebrow">Answer review</div><h2 class="section-title" style="font-size:21px;margin-top:3px">Every question, your answer, and the rule</h2></div><span class="badge badge-ghost">${att.total} questions · ${fmtDateTime(att.date)}</span></div>
      <div class="review-list">${att.items.map((it, i) => {
        const q = QMAP[it.qid], mod = MODMAP[q.mod];
        const status = it.selected === null ? 'unanswered' : it.correct ? 'correct' : 'wrong';
        const label = status === 'correct' ? '✓ Correct' : status === 'unanswered' ? '— Skipped / unanswered' : '✕ Incorrect';
        return `<div class="review-item ${status}">
          <div class="review-head"><div class="row wrap" style="gap:6px"><span class="badge badge-ghost">Q${i + 1}</span><span class="badge ${moduleTagClass(q.mod)}">${esc(mod.short)}</span><span class="badge ${diffClass(q.diff)}">${esc(q.diff)}</span>${q.pyq ? '<span class="badge badge-amber">PYQ-style</span>' : ''}<span class="badge ${status === 'correct' ? 'badge-green' : status === 'wrong' ? 'badge-coral' : 'badge-ghost'}">${label}</span></div><button class="btn btn-ghost btn-sm" data-action="bookmark-toggle" data-id="${q.id}">${state.qStats[q.id] && state.qStats[q.id].bookmarked ? '★ Saved' : '☆ Save'}</button></div>
          <div class="review-q">${esc(q.q)}</div>
          <div class="review-line ${status === 'correct' ? 'good' : 'bad'}">Your answer: <b>${it.selected === null ? 'Not answered' : esc(optionText(q, it.selected))}</b></div>
          ${status !== 'correct' ? `<div class="review-line good">Correct answer: <b>${esc(optionText(q, q.ans))}</b></div>` : ''}
          <div class="review-exp"><b>Why:</b> ${esc(q.exp)}<br><b style="color:#8b5a1f">Trap:</b> ${esc(q.trap)}</div>
        </div>`;
      }).join('')}</div>
      <div class="row wrap mt-20" style="justify-content:center"><button class="btn btn-primary" data-action="retake-attempt" data-id="${att.id}">Retake this set</button><a class="btn btn-soft" href="#/mock">Back to Mock Arena</a><a class="btn btn-ghost" href="#/plan">Open 10-day plan →</a></div>
    </div>`;
  }

  /* ================================================================
     VIEW: MOCK ARENA
     ================================================================ */
  function viewMock() {
    const last = state.lastResult ? findAttempt(state.lastResult) : null;
    const mockCards = [
      { type: 'full', icon: '🎯', title: 'Full Drive Mock', desc: 'The real mix: 20 AI Literacy + 20 Technical applied MCQs, shuffled, 45 minutes, question palette + flags + full solution review.', meta: '40 Q · 45 min · elimination simulation', cls: 'featured' },
      { type: 'sectional-ai', icon: '🧠', title: 'AI Literacy Sectional', desc: '20 random AI Literacy questions in 22 minutes. Tests RAG, prompting, agents, responsible AI and dev/testing scenarios.', meta: '20 Q · 22 min' },
      { type: 'sectional-tech', icon: '⌨️', title: 'Technical Sectional', desc: '20 random technical questions in 22 minutes: logic, DSA, SQL, OOP, networks/APIs, modern engineering.', meta: '20 Q · 22 min' },
      { type: 'diagnostic', icon: '🩺', title: 'Diagnostic Test', desc: '15-question fast baseline covering every AI Literacy and technical module. Best first step on Day 1.', meta: '15 Q · 15 min · all modules' },
      { type: 'rapid', icon: '⚡', title: 'Rapid Mixed', desc: '15 mixed questions in 15 minutes — one minute per question. Great final-week speed drill.', meta: '15 Q · 15 min' },
      { type: 'custom', icon: '🔖', title: 'Review saved / missed', desc: 'A no-timer practice set from your bookmarks or previously wrong questions.', meta: `${activeCount('all', null, 'bookmarked')} bookmarked · ${activeCount('all', null, 'missed')} missed` }
    ];
    const attempts = state.attempts.slice(0, 20);
    return `
    <div class="page-head">
      <div><div class="eyebrow">Timed simulation · diagnostic history · no official cutoff</div><h1 class="page-title">Mock Arena</h1><p class="page-sub">The MCQ gate is 40 questions in about 45 minutes on the real drive — that is ~67 seconds per question for long, applied stems. Use these timed sets to train pacing, triage and stamina. Every submission gets a full explanation review and feeds your readiness score.</p></div>
      <div class="row"><span class="badge badge-teal">Practice target: 30+/40</span><span class="badge badge-ghost">No official cutoff published</span></div>
    </div>

    ${state.activeQuiz ? `<div class="track-banner mb-16"><div><b>Quiz in progress:</b> ${esc(state.activeQuiz.label)} · ${Object.keys(state.activeQuiz.answers || {}).length}/${state.activeQuiz.qids.length} answered${state.activeQuiz.mode === 'mock' ? ' · the timer keeps running until you submit' : ''}</div><a class="btn btn-amber btn-sm" href="#/quiz">Resume quiz →</a></div>` : ''}
    <div class="callout mb-16"><b>How to sit a mock:</b> one sitting, no notes, no pausing, calculator only if the real interface allows it. If a question takes more than ~100 seconds, pick your best answer, flag it, move on. At the end, read <em>every</em> explanation — including questions you got right by guessing. Your answers are saved only when you submit (or finish a practice set).</div>

    <div class="mock-grid">
      ${mockCards.map(c => {
        if (c.type === 'custom') {
          const marked = activeCount('all', null, 'bookmarked'), missed = activeCount('all', null, 'missed');
          return `<div class="mock-card"><div class="row between"><div class="mock-icon" style="background:var(--violet-soft)">${c.icon}</div><span class="badge badge-ghost">PRACTICE · UNTIMED</span></div><h3>${c.title}</h3><p>${c.desc}</p><div class="mock-meta"><span>${c.meta}</span></div><div class="actions"><button class="btn btn-soft btn-sm" ${marked ? startBtnAttrs('all', null, 'practice', 'bookmarked', null, 'Bookmarked review') : 'disabled'}>Bookmarks (${marked})</button><button class="btn btn-soft btn-sm" ${missed ? startBtnAttrs('all', null, 'practice', 'missed', null, 'Missed review') : 'disabled'}>Missed (${missed})</button></div></div>`;
        }
        const best = bestForType(c.type), runs = state.attempts.filter(a => a.type === c.type).length;
        if (c.type === 'full') {
          return `<div class="mock-card featured">
            <div class="mock-art"><b>40</b><span>20 AI + 20 TECH</span><span style="margin-top:6px">45:00</span></div>
            <div style="flex:1">
              <div class="row wrap" style="gap:6px"><span class="badge badge-dark">PRIMARY SIMULATION</span><span class="badge badge-dark">ELIMINATION GATE</span></div>
              <h3 class="mt-8">${c.title}</h3>
              <p>${c.desc}</p>
              <div class="row wrap mt-12"><span class="badge badge-dark">40 questions</span><span class="badge badge-dark">45 minutes</span><span class="badge badge-dark">20 AI Literacy + 20 Technical</span>${best ? `<span class="badge badge-teal">Best: ${best.correct}/${best.total} · ${best.pct}% · ${runs} run${runs > 1 ? 's' : ''}</span>` : '<span class="badge badge-dark">No attempt yet</span>'}</div>
              <div class="actions"><button class="btn btn-primary" data-action="start-quiz" data-type="full">Start full mock · 45 min</button>${last && last.type === 'full' ? `<button class="btn btn-ghost btn-sm" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#eef5fb" data-action="review-attempt" data-id="${last.id}">Review last attempt</button>` : ''}</div>
            </div>
          </div>`;
        }
        return `<div class="mock-card">
          <div class="row between"><div class="mock-icon">${c.icon}</div><span class="badge badge-ghost">TIMED</span></div>
          <h3>${c.title}</h3><p>${c.desc}</p>
          <div class="mock-meta"><span>${c.meta}</span></div>
          <div class="actions"><button class="btn btn-dark btn-sm" data-action="start-quiz" data-type="${c.type}">Start · ${c.meta.split('·')[1].trim()}</button>${best ? `<span class="last-score">Best ${best.correct}/${best.total} (${best.pct}%) · ${runs} run${runs > 1 ? 's' : ''}</span>` : '<span class="last-score" style="color:var(--muted)">Not attempted</span>'}</div>
        </div>`;
      }).join('')}
    </div>

    <div class="card card-pad mt-20">
      <div class="section-head" style="margin-bottom:4px"><div><div class="eyebrow">Attempt history</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Your runs &amp; reviews</h2></div><span class="small muted">${state.attempts.length} saved attempt${state.attempts.length === 1 ? '' : 's'} (most recent 20 shown)</span></div>
      ${attempts.length ? `<div style="overflow-x:auto"><table class="attempt-table"><thead><tr><th>When</th><th>Attempt</th><th>Mode</th><th>Score</th><th>%</th><th>Time</th><th></th></tr></thead><tbody>
        ${attempts.map(a => `<tr><td class="nowrap">${fmtDateTime(a.date)}</td><td><b>${esc(a.label)}</b>${a.autoSubmitted ? ' <span class="badge badge-coral">auto-submit</span>' : ''}</td><td><span class="badge ${a.mode === 'mock' ? 'badge-violet' : 'badge-ghost'}">${a.mode === 'mock' ? 'Timed' : 'Practice'}</span></td><td class="attempt-score">${a.correct}/${a.total}${a.mode === 'practice' && a.answered !== a.total ? ` <span class="muted" style="font-weight:400">(${a.answered} attempted)</span>` : ''}</td><td class="attempt-score">${a.pct}%</td><td class="nowrap">${fmtTimeLong(a.durationSec)}</td><td class="nowrap"><button class="btn btn-ghost btn-sm" data-action="review-attempt" data-id="${a.id}">Review</button></td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty-state"><b>No attempts yet.</b>Start with the 15-question diagnostic, or go straight to the full 40-question simulation.<div class="mt-12"><button class="btn btn-dark" data-action="start-quiz" data-type="diagnostic">Start diagnostic · 15 min</button></div></div>`}
    </div>`;
  }

  /* ================================================================
     VIEW: INTERVIEW ROOM
     ================================================================ */
  function currentFlashDeck() {
    const f = viewState.flash;
    let cards = CORE.interview.flashcards.map((c, i) => ({ ...c, _gi: i }));
    if (f.deck !== 'All') cards = cards.filter(c => c.tag === f.deck);
    if (f.order && f.orderDeck === f.deck) cards = f.order.map(i => ({ ...CORE.interview.flashcards[i], _gi: i })).filter(c => f.deck === 'All' || c.tag === f.deck);
    return cards;
  }
  function viewInterview() {
    const f = viewState.flash;
    const deck = currentFlashDeck();
    if (!deck.length) { f.idx = 0; }
    const idx = ((f.idx % (deck.length || 1)) + (deck.length || 1)) % (deck.length || 1);
    const card = deck[idx];
    const decks = ['All', 'AI', 'DSA', 'SQL', 'OOP', 'CN', 'Modern'];
    const canvasFields = [
      ['project', 'Project 1 · problem, user & why you built it'], ['architecture', 'Architecture & tech choices (why this stack / DB / API?)'], ['contribution', 'What YOU coded (files/modules, rough LOC, hardest part)'], ['bug', 'Hardest bug: symptom → trace → fix → verification'], ['limits', 'Testing, security, auth, edge cases, performance limits'], ['improve', 'What you would rebuild + a team conflict & how you resolved it']
    ];
    return `
    <div class="page-head">
      <div><div class="eyebrow">After the OA · 30–40 min · panel-dependent</div><h1 class="page-title">Interview Room</h1><p class="page-sub">The 2026 interviews were wildly panel-dependent: one 11 LPA candidate got zero DSA and only project cross-questions; another was asked to implement BFS/DFS live. Every reported panel probed projects deeply. Prepare projects first, then C++/OOP, arrays/strings, SQL, AI Literacy spoken answers, puzzles and HR.</p></div>
      <div class="row"><span class="badge badge-teal">Projects first</span><span class="badge badge-amber">Expect 2-level follow-ups</span></div>
    </div>

    <div class="section-head"><div><div class="eyebrow">First-hand recalls · 2027 batch</div><h2 class="section-title" style="margin-top:3px">What interviewers actually asked</h2></div><a class="btn btn-soft btn-sm" href="#/pyq">Full source notes in PYQ Vault →</a></div>
    <div class="recall-grid">
      ${CORE.interview.recalls.map(r => `<div class="recall-card"><div class="row wrap" style="gap:6px"><span class="badge badge-teal">${esc(r.pkg)}</span><span class="badge badge-ghost">${esc(r.date)}</span><span class="badge badge-amber">${esc(r.tag)}</span></div><h3>${esc(r.role)}</h3><div class="recall-meta">${esc(r.tag)} · candidate-reported</div><ul>${r.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}
    </div>

    <div class="card card-pad mt-20">
      <div class="section-head" style="margin-bottom:6px"><div><div class="eyebrow">Portable across every panel</div><h2 class="section-title" style="font-size:21px;margin-top:3px">Project Defense Canvas</h2><p class="small muted" style="margin-top:5px">Write this for your top two projects. It saves automatically in this browser. If you cannot answer two random “why?” follow-ups for a resume line, remove or study it.</p></div><span class="badge badge-green">Saved locally</span></div>
      <div class="canvas-grid mt-12">
        ${canvasFields.map(([key, label]) => `<div class="field"><label for="canvas-${key}">${esc(label)}</label><textarea id="canvas-${key}" data-canvas-key="${key}" rows="3" placeholder="Be specific: names, numbers, trade-offs, your exact work…">${esc(state.canvas[key] || '')}</textarea></div>`).join('')}
      </div>
      <div class="grid grid-3 mt-16" style="gap:10px">
        <div class="callout teal"><b>Answer structure:</b> Context (1 line) → Problem/constraint → Options considered → What you built & why → Result + what you’d improve.</div>
        <div class="callout"><b>Domain switch:</b> If asked about an unfamiliar domain (e.g., SAP), do not bluff. Say what transfers, show learning speed with an example, and express curiosity.</div>
        <div class="callout coral"><b>No fake metrics:</b> Don’t claim “90% faster” unless measured. Say what you measured, or describe qualitative impact honestly.</div>
      </div>
    </div>

    <div class="grid grid-2 mt-20" style="align-items:start">
      <div class="card card-pad">
        <div class="section-head" style="margin-bottom:8px"><div><div class="eyebrow">Rapid-fire · ${CORE.interview.flashcards.length} cards</div><h2 class="section-title" style="font-size:21px;margin-top:3px">Say it out loud before revealing</h2></div><span class="badge badge-ghost">${idx + 1}/${deck.length}</span></div>
        <div class="chip-row mb-12">${decks.map(d => `<button class="chip ${f.deck === d ? 'active' : ''}" data-action="flash-deck" data-deck="${d}">${d} <span class="count">${d === 'All' ? CORE.interview.flashcards.length : CORE.interview.flashcards.filter(c => c.tag === d).length}</span></button>`).join('')}</div>
        ${card ? `<div class="flashcard"><div class="row between"><span class="badge badge-teal">${esc(card.tag)}</span><span class="badge badge-ghost">${idx + 1} / ${deck.length}</span></div><div class="flash-q">${esc(card.q)}</div>${f.show ? `<div class="flash-a">${esc(card.a)}</div>` : `<p class="small muted">Think of your 20-second answer first, then reveal. If you miss a keyword, mark the card for a second pass tonight.</p>`}</div>
        <div class="flash-controls"><div class="row"><button class="btn btn-ghost btn-sm" data-action="flash-prev">← Prev</button><button class="btn btn-ghost btn-sm" data-action="flash-next">Next →</button></div><div class="row"><button class="btn btn-primary btn-sm" data-action="flash-reveal">${f.show ? 'Hide answer' : 'Reveal answer'}</button><button class="btn btn-soft btn-sm" data-action="flash-shuffle">Shuffle deck</button></div></div>` : '<div class="empty-state">No cards in this deck.</div>'}
      </div>
      <div class="stack">
        <div class="card card-pad">
          <div class="eyebrow">Classic puzzles & reasoning</div><h2 class="section-title" style="font-size:21px;margin-top:3px">Reported in 11–13 LPA panels</h2>
          <div class="mt-12">${CORE.interview.puzzles.map((p, i) => `<div class="puzzle-card"><div class="row between" style="align-items:flex-start;gap:10px"><div class="puzzle-q">${i + 1}. ${esc(p.q)}</div><button class="btn btn-ghost btn-sm" data-action="puzzle-toggle" data-idx="${i}">${viewState.puzzleReveal[i] ? 'Hide' : 'Show'}</button></div>${viewState.puzzleReveal[i] ? `<div class="puzzle-a"><b>Answer:</b> ${esc(p.a)}<ol>${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}</div>`).join('')}</div>
          <p class="small muted mt-12">Also know: number series (×2+1, ×2+2…), directions from a move string, and a simple general question can be a communication test (e.g., “explain the story of the last movie you watched”).</p>
        </div>
        <div class="card card-pad">
          <div class="eyebrow">HR &amp; communication bank</div><h2 class="section-title" style="font-size:21px;margin-top:3px">Answer in 45–75 seconds, with one concrete example</h2>
          <div class="hr-list mt-12">${CORE.interview.hr.map((q, i) => `<div class="hr-item"><span>${String(i + 1).padStart(2, '0')}</span><div>${esc(q)}</div></div>`).join('')}</div>
          <div class="callout teal mt-12"><b>60-second answer formula:</b> Point (1 sentence) → Example with a specific action (2–3 sentences) → Result/what you learned (1 sentence). Pause instead of filling with “umm”.</div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-20">
      <div class="section-head" style="margin-bottom:8px"><div><div class="eyebrow">Before you walk in</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Interview-day checklist</h2></div></div>
      <div class="grid grid-4" style="gap:10px">
        <div class="callout teal"><b>Resume:</b> Every skill/tool/project defensible 2 levels deep. Remove anything you can’t discuss.</div>
        <div class="callout"><b>Laptop:</b> Some panels asked candidates to show project source code. Carry your laptop charged, with the repo runnable offline if instructed.</div>
        <div class="callout"><b>Core quickies:</b> 4 OOP pillars with examples, virtual dtor, BFS vs DFS, 2nd/3rd largest, Product Except Self, Group Anagrams, SQL self-join, HTTPS, 100-Q behavioural honesty.</div>
        <div class="callout coral"><b>Questions to ask:</b> “What does a new engineer’s first 3 months look like on this team?” · “Which tech stack/domain would I join?” (Ask 1–2.)</div>
      </div>
    </div>`;
  }

  /* ================================================================
     VIEW: RESEARCH & SOURCES
     ================================================================ */
  function viewResearch() {
    const findings = [
      ['The core OA is five sequential stages in one sitting.', 'English Communication is from home (~30 min, LSRW, AI-proctored). At college: 40 MCQs (20 AI Literacy + 20 Technical, ~45–50 min) → debugging (1 task, ~20–25 min) → AI-assisted coding (1 task, ~30–45 min) → cognitive + behavioural (4 modules). Reported total ≈2.5–3.5 hours, with big college/slot variance.'],
      ['The MCQ round is the only reliable elimination gate — and it is hard.', 'Candidates repeatedly called AI Literacy + Technical the hardest section. Questions are applied: 2–3 line scenarios, sometimes a 6–8 line paragraph with several linked questions, close options. Reported topics: RAG, GenAI, AI situations, prompting, SQL joins, indexing, ranking, query optimization, DBMS, DSA MCQs, plus testing/AI-assisted dev scenarios.'],
      ['Debugging is a fix-the-code task, not a blank-editor coding round.', 'Problem statement + existing buggy code + visible test cases. Candidates could choose C, C++, Java (Python allowed on some slots — verify on screen). Recalled problems: battery pods from both ends, circular clockwise cost, oil carts contiguous sum in [L,R], array rotation/clock dial. Common bugs: comparison/boundary, missing reset, missing update, off-by-one, base/empty-stack guard, overflow.'],
      ['AI-Assisted Coding grades how you direct the assistant under a token cap.', 'Reported ≈2000-token limit. Successful candidates used ≈350–1000 tokens by stating approach, variables, data structures, I/O, constraints, complexity and output format. Recalled tasks: minimum category replacements (1/2/3), equal pairs, next greater element, largest prime subarray sum. One campus also recalled a grouping/min-swaps variant (output inconsistent in the recall).'],
      ['The 13–16 LPA Alpha/Root paper is separate and project-heavy.', 'HackerRank, 120 min, sequentially unlocked: DSA (≈25 min; products/queries or graph BFS/2D grid) → prompt writing (≈20 min; strict output format from logs/banking scenarios) → AI-assisted debugging in a real repo (React/Django/Node/Flask/Spring; e.g., delivery address not saving) → AI-assisted feature development (e.g., wallet pagination 10/page with API + UI). In one campus, DSA + prompt carried shortlisting.'],
      ['Cognitive + behavioural are scored; selection is composite and noisy.', 'Motion Challenge (sliding-block puzzle, 6 min), Grid Challenge (memory/spatial, 12 min), Logical Reasoning (~25 min), Behavioural ADEPT-15 (≈100 forced-choice questions, ~25 min), with a tutorial before each. Some candidates who solved both coding rounds were not shortlisted; others who solved only AI coding got a 5.75 LPA call. No official cutoff exists — strong performance across all stages is the only robust strategy.'],
      ['Interviews are panel-dependent; projects are the one constant.', '5.75 LPA (SAP domain): resume + project cross-questions + honest domain-fit answer. 11 LPA alpha_stack: some panels projects-only, others Sudoku Solver + live BFS/DFS + series. 13 LPA: C++ polymorphism, AI hallucination + mitigation, Product of Array Except Self, Group Anagrams, 2nd minimum, move-string coordinates, OOP pillars, self-join concept, 4L jug, 8 balls, HR/movie story.']
    ];
    const myths = [
      ['“AI Literacy is just definitions like ‘What is RAG?’”', '<b>Evidence:</b> No. Candidates described applied 2–8 line scenarios and options differing by one condition. Learn decision rules and failure modes.'],
      ['“Python is definitely allowed — or definitely banned.”', '<b>Evidence:</b> Reports conflict by college/slot. 5 Oct/12 Oct candidates used C/C++/Java/Python choices; some colleges showed only C/C++/Java. Check the dropdown on screen; prepare C++ or Java as your safe default.'],
      ['“Solve both coding problems and you’re guaranteed an interview call.”', '<b>Evidence:</b> Several candidates reported 100% test cases but no shortlist, while others with partial coding were shortlisted. English, MCQ, cognitive games, behavioural consistency and package fit may all contribute. Control your performance; don’t rely on one section.'],
      ['“There is a fixed cutoff like 65% in MCQs.”', '<b>Evidence:</b> No official cutoff is published. Anecdotal guesses range from “more than half” to 45–60%. Aim for 75%+ in practice.'],
      ['“The 13–16 LPA paper is the same 40-MCQ test.”', '<b>Evidence:</b> At colleges offering 13/16 LPA roles, candidates reported a separate 120-min HackerRank project-based OA. Alpha 11 LPA was in the common 40-MCQ path in most reports. Verify your invite.'],
      ['“Leave the English round for later; it’s non-eliminatory.”', '<b>Evidence:</b> Colleges called it non-eliminatory, yet candidates were eliminated. It is also the first impression and includes speaking/writing tasks — practise both.']
    ];
    let srcNum = 0;
    return `
    <div class="research-hero">
      <div class="eyebrow">DEEP RESEARCH · AS OF 20 DEC 2026</div>
      <h1>What the 2026 drives actually tested — and how confident we are</h1>
      <p>This lab synthesises your six attached PDFs, three PSIT portal screenshots, 15 detailed 2026 drive/interview threads, a same-day campus breakdown and three secondary guides. Capgemini publishes no official 2027 question blueprint, so every claim is graded by evidence quality. No official or leaked question papers are included.</p>
      <div class="legend-row"><span class="badge badge-dark">High = repeated across colleges/dates</span><span class="badge badge-dark">Medium = detailed single recall</span><span class="badge badge-dark">Low = ambiguous/conflicting</span><span class="badge badge-dark">Not affiliated with Capgemini</span></div>
    </div>

    <div class="grid grid-2 mt-20" style="align-items:start">
      <div class="card card-pad">
        <div class="eyebrow">Executive summary</div><h2 class="section-title" style="margin-top:4px">Seven findings that drive the prep plan</h2>
        <div class="finding-list mt-12">${findings.map((f, i) => `<div class="finding"><div class="fnum">${i + 1}</div><div><h4>${esc(f[0])}</h4><p>${esc(f[1])}</p></div></div>`).join('')}</div>
      </div>
      <div class="stack">
        <div class="card card-pad">
          <div class="eyebrow">Track comparison</div><h2 class="section-title" style="margin-top:4px">Core OA vs Alpha/Root 13–16 LPA</h2>
          <div style="overflow-x:auto" class="mt-12"><table class="track-table"><thead><tr><th>Stage</th><th>Core (dev_commit 5.75/7.5 · alpha 11)</th><th>Alpha/Root high package (13–16)</th></tr></thead><tbody>
            <tr><td>Start</td><td>English Communication (home, LSRW)</td><td>Shortlist by TPO/resume; English assessment + separate HackerRank OA</td></tr>
            <tr><td>MCQ gate</td><td>20 AI Literacy + 20 Technical (~45 min) — elimination</td><td>Not in the reported 13/16 paper (one candidate: “AI literacy is for 7–11 package”)</td></tr>
            <tr><td>Coding / build</td><td>1 debugging fix + 1 AI-assisted coding task</td><td>DSA (~25 min) → prompt writing (~20 min) → repo bug fix (~25–30 min) → feature build (~40–45 min)</td></tr>
            <tr><td>Tech stack</td><td>Language choice; DSA array/string/hash/stack/window</td><td>React/Django/Node/Flask/Spring options for project sections; prompt format strictness</td></tr>
            <tr><td>After</td><td>Cognitive (4 modules) + behavioural → interview</td><td>Cognitive + behavioural → interview; shortlist weighted to DSA + prompt + project progress (one campus)</td></tr>
          </tbody></table></div>
          <div class="callout mt-12"><b>How packages are allocated:</b> no official formula. Screenshots from PSIT show dev_&lt;commit&gt; at 5.75/7.5 LPA and alpha_&lt;stack&gt; at 11/13 LPA (the experience guide also mentions 4.25 and 13 LPA, and one campus mentions 16 LPA Root_Mind). Interview performance can move a candidate to a lower band; one 5.75 selected candidate said “you may get low package” if the interview is weak.</div>
        </div>
        <div class="card card-pad">
          <div class="eyebrow">Your data</div><h2 class="section-title" style="margin-top:4px">Backup or reset progress</h2>
          <p class="small muted mt-8">Everything (plan ticks, answers, attempts, prompt drafts, project canvas) is stored only in this browser’s localStorage. Export a JSON backup before switching devices or clearing browser data.</p>
          <div class="row wrap mt-12"><button class="btn btn-soft btn-sm" data-action="export-data">Export progress JSON</button><button class="btn btn-danger-ghost btn-sm" data-action="reset-data">Reset all progress</button></div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-20">
      <div class="eyebrow">Myths vs evidence</div><h2 class="section-title" style="margin-top:4px">Six things candidates get wrong before the drive</h2>
      <div class="myth-grid mt-12">${myths.map(m => `<div class="myth"><div class="m">Myth: ${esc(m[0])}</div><div class="e">${m[1]}</div></div>`).join('')}</div>
    </div>

    <div class="card card-pad mt-20">
      <div class="eyebrow">Second half of the process</div><h2 class="section-title" style="margin-top:4px">Outcomes, timelines &amp; what to expect after the OA</h2>
      <div class="grid grid-3 mt-12" style="gap:12px">
        <div class="callout teal"><b>Results lag:</b> Interview shortlists were reported ~8–16 days after the OA (college-dependent). Final selected lists/LOIs often took another 2–4 weeks. One 5.75 candidate: interview 28 Oct → selected list 24 Nov → LOI later. Keep applying elsewhere while waiting.</div>
        <div class="callout"><b>Selection numbers are noisy:</b> one college: 900+ sat → 221 interview calls; another: 500 → 13 interviews (8 for 7.5 + 5 for 11) → 9 final selections; one LPU report: ~6,000 → ~140 interviews → 28 selected. Your college’s openings, package mix and CGPA pool matter.</div>
        <div class="callout coral"><b>Offer realism:</b> Some 2025–26 batch candidates reported long waiting/bench/onboarding issues and revoked or delayed offers. This site is for clearing the drive; also evaluate the offer, bond/domain, location and joining timeline critically.</div>
      </div>
    </div>

    <div class="card card-pad mt-20">
      <div class="eyebrow">Sources &amp; audit trail</div><h2 class="section-title" style="margin-top:4px">Every source behind this lab</h2>
      <p class="small muted mt-8">Primary weight goes to first-hand candidate reports from drives after August 2026 and your attached documents. Secondary guides are cross-checks only; where they conflict with candidate reports (e.g., fixed cutoffs, Python availability, debugging topics), candidate reports and explicit uncertainty win.</p>
      ${CORE.sources.map(g => `<div class="source-group"><h3>${esc(g.group)}</h3><div class="source-list">${g.items.map(it => { srcNum++; return `<div class="source-item"><span class="num">${String(srcNum).padStart(2, '0')}</span><div>${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.label)} ↗</a>` : `<b>${esc(it.label)}</b>`}${it.detail ? `<span class="detail">${esc(it.detail)}</span>` : ''}</div></div>`; }).join('')}</div></div>`).join('')}
      <div class="callout mt-16"><b>Research limitations:</b> Reddit/YouTube recollections are unverified, self-selected and sometimes duplicate the same candidate across subreddits. We de-duplicated those (e.g., 5 Oct post appears on two subreddits and in the Studocu summary). Question wording is reconstructed; exact numbers and cutoffs are not official. Verify your own Superset/college instructions before the test. If any official pattern differs, follow the official instructions.</div>
    </div>`;
  }

  /* ================================================================
     VIEW: ENGLISH COMMUNICATION (ROUND 1)
     ================================================================ */
  const COMM = window.CG_COMM || { meta:{}, facts:[], recalls:[], modules:[], grammarRules:[], writingTemplate:[], speakingFrames:[], mcqs:[], writing:[], speaking:[], simulation:[], tips:[], plan7:[] };
  const COMMMAP = Object.fromEntries(COMM.mcqs.map(q => [q.id, q]));
  let commSpeakTimer = null, commSimTimer = null;
  function countWords(s) { const t = (s || '').trim(); return t ? t.split(/\s+/).length : 0; }
  function commTypeLabel(t) { return ({ grammar: 'Grammar', situational: 'Situational', reading: 'Reading', listening: 'Listening' }[t] || t); }
  function commTypeBadge(t) { return ({ grammar: 'badge-teal', situational: 'badge-amber', reading: 'badge-violet', listening: 'badge-blue' }[t] || 'badge-ghost'); }
  function commFullContext(q) {
    if (!q.context) return '';
    if (/^Same remote-work passage/i.test(q.context)) { const src = COMM.mcqs.find(x => x.id === 'comm-r04'); return src ? src.context.replace(/^Passage:\s*/i, '') : q.context; }
    if (/^Same script/i.test(q.context)) { const src = COMM.mcqs.find(x => x.id === (['comm-l02', 'comm-l03'].includes(q.id) ? 'comm-l01' : 'comm-l04')); return src ? src.context.replace(/^Listening script[^:]*:\s*/i, '') : q.context; }
    return q.context.replace(/^(Passage|Listening script[^:]*):\s*/i, '');
  }
  function viewComm(params) {
    const tab = ['guide', 'mcqs', 'writing', 'speaking', 'sim'].includes(params.get('tab')) ? params.get('tab') : 'guide';
    const c = viewState.comm;
    const tabs = [['guide', 'Round guide'], ['mcqs', `MCQ drill (${COMM.mcqs.length})`], ['writing', `Writing lab (${COMM.writing.length})`], ['speaking', `Speaking studio (${COMM.speaking.length})`], ['sim', 'Timed simulation']];
    const tabBar = `<div class="tabs" role="tablist">${tabs.map(([id, label]) => `<a class="tab ${tab === id ? 'active' : ''}" href="#/comm?tab=${id}">${label}</a>`).join('')}</div>`;
    const head = `<div class="page-head"><div><div class="eyebrow">Round 1 · English Communication · online from home</div><h1 class="page-title">Communication Round</h1><p class="page-sub">The first gate before the college technical day: LSRW (Listening, Speaking, Reading, Writing), grammar, workplace situations and email writing. Reported 30–60 minutes, AI-proctored, and <b>not safely skippable</b> — some colleges called it non-eliminatory, yet candidates were dropped after it. Use this studio to learn the format, rehearse the exact 2026 recalls, and drill under time.</p></div><div>${tabBar}</div></div>`;
    let body = '';
    if (tab === 'guide') {
      body = `
      <div class="stat-row" style="margin-top:0">
        <div class="stat-card"><div class="stat-label">Reported duration</div><div class="stat-value" style="font-size:22px">30–60 <small>min</small></div><div class="stat-note">Usually one overall timer</div></div>
        <div class="stat-card"><div class="stat-label">Speaking</div><div class="stat-value" style="font-size:22px">2 <small>prompts</small></div><div class="stat-note">60–90 sec each · image compare also reported</div></div>
        <div class="stat-card"><div class="stat-label">Writing</div><div class="stat-value" style="font-size:22px">Email <small>+ update</small></div><div class="stat-note">50–100 words · cover every bullet</div></div>
        <div class="stat-card"><div class="stat-label">MCQ modules</div><div class="stat-value" style="font-size:22px">4 <small>types</small></div><div class="stat-note">Grammar · Reading · Listening · Situational</div></div>
      </div>
      <div class="callout mt-16"><b>Exam reality check:</b> ${esc(COMM.meta.mode)}. ${esc(COMM.meta.weight)}. Module order and exact counts vary by slot — some candidates saw six parts (grammar, RC, listening, speaking, email/update, situational), others had a narrower set. ${esc(COMM.meta.sourceNote)}</div>
      <div class="section-head mt-24"><div><div class="eyebrow">What candidates actually asked · 2026</div><h2 class="section-title" style="margin-top:3px">Recalled questions &amp; task formats</h2></div><span class="badge badge-teal">First-hand reports · order and counts vary</span></div>
      <div class="recall-grid">${COMM.recalls.map(r => `<div class="recall-card"><div class="row wrap" style="gap:6px"><span class="badge badge-teal">${esc(r.tag)}</span><span class="badge badge-ghost">Recalled</span></div><h3>${esc(r.title)}</h3><ul>${r.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="section-head mt-24"><div><div class="eyebrow">Six modules · what to do &amp; traps</div><h2 class="section-title" style="margin-top:3px">How each part is built</h2></div></div>
      <div class="grid grid-2">${COMM.modules.map(m => `<div class="card card-pad"><div class="row" style="align-items:center;gap:9px"><span style="font-size:22px">${m.icon}</span><div><div class="eyebrow muted">${esc(m.id)}</div><h3 style="font-size:18px;margin-top:2px">${esc(m.name)}</h3></div></div><p class="small muted mt-8">${esc(m.what)}</p><div class="concept-section-title" style="margin-top:12px">Do this</div><ul class="know-list">${m.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="concept-section-title" style="margin-top:12px">Traps / close options</div><div class="trap-box"><ul>${m.traps.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}</div>
      <div class="grid grid-2 mt-20" style="align-items:start">
        <div class="card card-pad"><div class="eyebrow">Grammar rules that repeat</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Ten rules to revise in 10 minutes</h2><div class="stack-sm mt-12">${COMM.grammarRules.map(([t, d]) => `<div class="finding"><div class="fnum">✓</div><div><h4>${esc(t)}</h4><p>${esc(d)}</p></div></div>`).join('')}</div></div>
        <div class="stack">
          <div class="card card-pad"><div class="eyebrow">Writing blueprint</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Six-line professional email / update</h2><div class="tpl-box mt-12">${COMM.writingTemplate.map(([k, v]) => `<div class="tpl-row"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div>
          <div class="card card-pad"><div class="eyebrow">Speaking frames</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Never freeze for 60–90 seconds</h2><div class="stack-sm mt-12">${COMM.speakingFrames.map(([t, f]) => `<div class="pyq-block"><b>${esc(t)}</b>${esc(f)}</div>`).join('')}</div></div>
        </div>
      </div>
      <div class="grid grid-2 mt-20" style="align-items:start">
        <div class="card card-pad"><div class="eyebrow">7-day micro-plan</div><h2 class="section-title" style="font-size:20px;margin-top:3px">One focused block a day</h2><div class="stack-sm mt-12 comm-plan">${COMM.plan7.map(([d, x]) => `<div class="mini-task" style="border-top:1px dashed var(--line)"><div class="num">${esc(d)}</div><div class="body">${esc(x)}</div></div>`).join('')}</div><div class="mt-12"><button class="btn btn-primary btn-sm" data-action="go" data-href="#/comm?tab=sim">Try the timed simulation →</button></div></div>
        <div class="card card-pad"><div class="eyebrow">Tricks &amp; exam-day tips</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Score more with the same English</h2><div class="stack-sm mt-12">${COMM.tips.map((t, i) => `<div class="mini-task" style="border-top:1px dashed var(--line)"><div class="num">${String(i + 1).padStart(2, '0')}</div><div class="body">${esc(t)}</div></div>`).join('')}</div></div>
      </div>`;
    } else if (tab === 'mcqs') {
      if (c.quiz) {
        const z = c.quiz, total = z.ids.length;
        if (z.idx >= total) {
          const correct = z.ids.filter(id => z.answers[id] === COMMMAP[id].ans).length, attempted = Object.keys(z.answers).length;
          body = `<div class="result-hero"><div class="score-ring">${ringSvg(pct(correct, total), 132, 10)}<div class="ring-center"><div class="ring-num">${pct(correct, total)}<small>%</small></div><div class="ring-label">SCORE</div></div></div><div style="flex:1;min-width:260px"><div class="eyebrow" style="color:#f6b45a">COMMUNICATION DRILL · ${esc(z.label)}</div><h2>Drill complete</h2><p>${correct} of ${total} correct (${attempted} attempted). Review the explanations below, then retry only the missed type or run the timed simulation.</p></div></div>
            <div class="row wrap mt-16"><button class="btn btn-primary btn-sm" data-action="comm-start" data-set="${esc(z.set)}">Retry this set</button><button class="btn btn-soft btn-sm" data-action="comm-exit">Back to drill menu</button><a class="btn btn-ghost btn-sm" href="#/comm?tab=sim">Timed simulation →</a></div>
            <div class="review-list mt-16">${z.ids.map((id, i) => { const q = COMMMAP[id], sel = z.answers[id], ok = sel === q.ans; return `<div class="review-item ${sel === undefined ? 'unanswered' : ok ? 'correct' : 'wrong'}"><div class="review-head"><div class="row wrap" style="gap:6px"><span class="badge badge-ghost">Q${i + 1}</span><span class="badge ${commTypeBadge(q.type)}">${esc(commTypeLabel(q.type))}</span><span class="badge badge-ghost">${esc(q.topic)}</span><span class="badge ${ok ? 'badge-green' : sel === undefined ? 'badge-ghost' : 'badge-coral'}">${sel === undefined ? 'Skipped' : ok ? '✓ Correct' : '✕ Incorrect'}</span></div></div>${q.context ? `<div class="pyq-block mb-8">${esc(commFullContext(q))}</div>` : ''}<div class="review-q">${esc(q.q)}</div><div class="review-line ${ok ? 'good' : 'bad'}">Your answer: <b>${sel === undefined ? 'Not answered' : esc(optionText(q, sel))}</b></div>${!ok ? `<div class="review-line good">Correct answer: <b>${esc(optionText(q, q.ans))}</b></div>` : ''}<div class="review-exp"><b>Why:</b> ${esc(q.exp)}</div></div>`; }).join('')}</div>`;
        } else {
          const q = COMMMAP[z.ids[z.idx]], sel = z.answers[q.id], answered = sel !== undefined;
          const opts = q.opts.map((o, i) => { let cls = 'option'; if (answered) { cls += ' disabled'; if (i === q.ans) cls += ' correct'; else if (i === sel) cls += ' wrong'; } return `<button class="${cls}" data-action="${answered ? 'noop' : 'comm-answer'}" data-idx="${i}" ${answered ? 'disabled' : ''}><span class="letter">${['A', 'B', 'C', 'D'][i]}</span><span>${esc(o)}</span></button>`; }).join('');
          body = `<div class="practice-only"><div class="quiz-top"><div class="quiz-meta"><span class="badge badge-teal">${esc(z.label)}</span><span class="badge ${commTypeBadge(q.type)}">${esc(commTypeLabel(q.type))}</span><span class="badge badge-ghost">${esc(q.topic)}</span></div><div class="quiz-meta"><span class="quiz-progress-text">Question ${z.idx + 1} of ${total}</span><button class="btn btn-ghost btn-sm" data-action="comm-exit">Exit drill</button></div></div>
            <div class="quiz-card">${q.context ? `<div class="pyq-block mb-12"><b>${q.type === 'listening' ? 'Audio script — read once at a natural pace (or have a friend read it)' : 'Passage'}</b>${esc(commFullContext(q))}</div>` : ''}<div class="q-text">${esc(q.q)}</div><div class="options">${opts}</div>${answered ? `<div class="explain"><div class="explain-block why ${sel === q.ans ? '' : 'wrong'}"><b>${sel === q.ans ? 'CORRECT' : 'NOT QUITE — CORRECT ANSWER: ' + ['A', 'B', 'C', 'D'][q.ans]}</b>${esc(q.exp)}</div></div>` : ''}<div class="quiz-footer"><button class="btn btn-ghost btn-sm" data-action="comm-prev" ${z.idx === 0 ? 'disabled' : ''}>← Previous</button><div class="row">${answered ? `<button class="btn btn-primary" data-action="comm-next">${z.idx === total - 1 ? 'Finish & see score' : 'Next question'} →</button>` : `<button class="btn btn-ghost btn-sm" data-action="comm-next">Skip →</button>`}</div></div></div>
            <p class="small muted mt-12" style="text-align:center">Drill mode: choose an option to lock it and reveal the explanation. Keyboard <span class="kbd">1</span>–<span class="kbd">4</span> select · <span class="kbd">Enter</span> next.</p></div>`;
        }
      } else {
        const counts = { grammar: COMM.mcqs.filter(q => q.type === 'grammar').length, situational: COMM.mcqs.filter(q => q.type === 'situational').length, reading: COMM.mcqs.filter(q => q.type === 'reading').length, listening: COMM.mcqs.filter(q => q.type === 'listening').length };
        const cards = [
          ['grammar', '✍️', 'Grammar & sentence correction', 'SVA, modifiers, comparatives, parallelism, tenses, pronouns, articles, prepositions, conditionals, reported speech, redundancy.', counts.grammar + ' Q · ~45 sec/Q'],
          ['situational', '🧭', 'Situational / workplace judgement', 'Scope creep, conflict, missed deadlines, mistakes, handoffs, client escalation, unsafe shortcuts. Pick professional + practical + collaborative.', counts.situational + ' Q · ~35 sec/Q'],
          ['reading', '📖', 'Reading comprehension', 'Two short case-study passages with main idea, detail, inference, purpose and NOT/EXCEPT questions.', counts.reading + ' Q · ~75 sec/Q'],
          ['listening', '🎧', 'Listening comprehension', 'Two read-aloud scripts with gist, detail, number and final-decision questions. Read once or have a friend read at normal speed.', counts.listening + ' Q · ~60 sec/Q'],
          ['all', '🎯', 'Full mixed drill', 'All four types shuffled — closest to the MCQ portion of the real round. No timer here; use the Timed Simulation tab for pressure.', COMM.mcqs.length + ' Q · untimed']
        ];
        body = `<div class="callout teal mb-16"><b>How to drill:</b> grammar and situational sets are the highest-yield quick wins; reading and listening reward method more than vocabulary. Each answer gives the reason, so review before moving on. For listening, read the script aloud once at a natural pace (or ask a friend/phone TTS) and answer without looking back.</div>
        <div class="practice-grid">${cards.map(([set, icon, title, desc, meta]) => `<div class="start-card ${set === 'all' ? 'featured' : ''}"><div class="meta-row"><span>${meta}</span></div><div class="row" style="gap:8px"><span style="font-size:21px">${icon}</span><h3>${esc(title)}</h3></div><p>${esc(desc)}</p><div class="actions"><button class="btn ${set === 'all' ? 'btn-primary' : 'btn-dark'}" data-action="comm-start" data-set="${set}">Start ${set === 'all' ? 'mixed drill' : set + ' drill'} →</button></div></div>`).join('')}</div>
        <div class="callout mt-16"><b>Where these questions come from:</b> the grammar and writing items are drawn from the attached English Communication Practice Set; grammar topics, RC style, listening style, speaking prompts and the vacation-handover email come from first-hand 2026 candidate recalls. Situational and additional RC/listening items are original practice modelled on the reported format — not leaked originals.</div>`;
      }
    } else if (tab === 'writing') {
      body = `
      <div class="grid grid-2" style="align-items:start">
        <div class="callout teal"><b>Golden rule:</b> an email is a mini-spec. Subject → greeting → purpose → all bullet details (status, pending, dates, ask) → polite close. 60–100 words is enough; missing a prompt bullet hurts more than simple vocabulary.</div>
        <div class="callout"><b>Word-count meter:</b> type in the box — your word count updates live and turns green when inside the target range. Drafts save automatically in this browser. Compare with the model only after writing your own.</div>
      </div>
      <div class="stack mt-16">${COMM.writing.map(w => { const draft = (state.commWriting && state.commWriting[w.id]) || ''; const wc = countWords(draft); const ok = wc >= w.min && wc <= w.max; const show = c.revealWriting[w.id];
        return `<div class="card card-pad writing-card"><div class="row wrap between" style="align-items:flex-start;gap:8px"><div><div class="row wrap" style="gap:6px"><span class="badge badge-amber">${esc(w.level)}</span><span class="badge badge-ghost">${w.min}–${w.max} words</span><span class="badge badge-teal">Email draft</span></div><h3 style="font-size:19px;margin-top:7px">${esc(w.title)}</h3></div></div><div class="statement mt-8">${esc(w.scenario)}</div><div class="pill-row">${w.points.map(p => `<span class="badge badge-ghost">✓ ${esc(p)}</span>`).join('')}</div>
        <div class="field mt-12"><label for="cw-${w.id}">Your draft · <span id="wc-${w.id}" class="wc-pill ${wc === 0 ? '' : ok ? 'ok' : 'near'}">${wc} words / target ${w.min}–${w.max}</span></label><textarea id="cw-${w.id}" data-comm-writing="${w.id}" rows="7" placeholder="Subject: …&#10;&#10;Dear …,&#10;…">${esc(draft)}</textarea></div>
        <div class="row wrap mt-8"><button class="btn btn-ghost btn-sm" data-action="comm-writing-reveal" data-id="${w.id}">${show ? 'Hide model answer' : 'Show model answer'}</button><button class="btn btn-ghost btn-sm" data-action="comm-writing-clear" data-id="${w.id}">Clear draft</button><span class="small muted">${w.tips[0]}</span></div>
        ${show ? `<div class="pyq-block mt-12" style="white-space:pre-line"><b>Model answer · compare structure, not wording</b>${esc(w.model)}</div><div class="mt-8"><ul class="know-list">${w.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</div>`; }).join('')}</div>`;
    } else if (tab === 'speaking') {
      const sid = c.speakId && COMM.speaking.some(x => x.id === c.speakId) ? c.speakId : COMM.speaking[0].id; c.speakId = sid;
      const sp = COMM.speaking.find(x => x.id === sid), show = !!c.revealSpeaking[sid];
      body = `<div class="callout mb-16"><b>How speaking is scored:</b> clarity, fluency, structure, relevance and confidence — not accent or fancy words. You get 1–2 prompts (≈60–90 sec each); some slots show an image to compare or give 30–45 sec prep. Use the timer below: <b>15s think → 60/90s speak aloud</b>. Use your phone’s voice recorder if you want to replay yourself.</div>
      <div class="lab-layout">
        <div class="lab-list">${COMM.speaking.map(p => `<button class="lab-item ${p.id === sid ? 'active' : ''}" data-action="comm-speak-select" data-id="${p.id}" style="text-align:left;cursor:pointer"><div class="lab-item-top"><span class="lab-item-title">${esc(p.title)}</span></div><div class="lab-item-sub"><span class="badge badge-ghost">${esc(p.tag)}</span><span>${p.time}s</span></div></button>`).join('')}</div>
        <div class="lab-detail"><div class="pill-row"><span class="badge badge-violet">${esc(sp.tag)}</span><span class="badge badge-ghost">${sp.time} seconds</span></div><h2 style="font-size:22px">${esc(sp.title)}</h2><div class="statement">${esc(sp.prompt)}</div>
          <div class="grid grid-2 mt-12" style="align-items:start"><div><div class="eyebrow muted">Your skeleton</div><ul class="know-list mt-8">${sp.structure.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><div class="eyebrow muted">Delivery tips</div><ul class="know-list mt-8">${sp.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
          <div class="coach-box mt-16"><div class="coach-head"><div><div class="eyebrow">Speaking timer</div><div class="coach-score"><b id="speak-timer">${fmtDuration(sp.time)}</b><span id="speak-timer-label">READY · use 15s to plan keywords</span></div></div><div class="row wrap"><button class="btn btn-soft btn-sm" data-action="comm-speak-start" data-sec="15" data-label="PREP · jot 3 keywords">15s think</button><button class="btn btn-primary btn-sm" data-action="comm-speak-start" data-sec="${sp.time}" data-label="SPEAK NOW">Start ${sp.time}s</button><button class="btn btn-ghost btn-sm" data-action="comm-speak-reset" data-sec="${sp.time}">Reset</button></div></div><p class="tiny muted" style="margin-top:7px">Timer runs in this page only; it does not record audio. Speak at a relaxed pace — finishing 5–10 seconds early is fine.</p></div>
          <div class="lab-actions"><button class="btn btn-dark btn-sm" data-action="comm-speak-reveal" data-id="${sp.id}">${show ? 'Hide model answer' : 'Reveal model answer'}</button></div>
          ${show ? `<div class="pyq-block mt-12">${esc(sp.model)}</div>` : ''}
          <div class="callout teal mt-16"><b>Image-comparison recipe (also reported):</b> Both images show… → In the first image… whereas in the second… → They are similar in that… → Overall, I think… (describe → compare → similarity → conclusion).</div>
        </div>
      </div>`;
    } else {
      const sim = c.sim;
      body = `<div class="grid grid-2" style="align-items:start">
        <div class="card card-pad"><div class="row between wrap"><div><div class="eyebrow">Timed simulation</div><h2 class="section-title" style="font-size:20px;margin-top:3px">30-minute communication sprint</h2></div><span class="badge badge-amber">No pausing the real test</span></div><div class="sim-clock" id="sim-timer">${fmtDuration(sim.remaining)}</div><div class="row wrap mt-12"><button class="btn btn-primary" id="sim-start" data-action="comm-sim-start" ${sim.running ? 'disabled' : ''}>${sim.running ? 'Running…' : (sim.remaining < 1800 ? 'Resume timer' : 'Start 30:00 timer')}</button><button class="btn btn-soft" id="sim-pause" data-action="comm-sim-pause" ${sim.running ? '' : 'disabled'}>Pause</button><button class="btn btn-ghost" data-action="comm-sim-reset">Reset</button></div><p class="small muted mt-12">The timer keeps running only while you stay on this page. Use the buttons in the checklist to open each drill/lab; come back to this page if time runs out. There is no automatic grading across tabs — this is a rehearsal for pacing.</p></div>
        <div class="card card-pad"><div class="eyebrow">Simulation order</div><h2 class="section-title" style="font-size:20px;margin-top:3px">What to do, in order</h2><div class="stack-sm mt-12 comm-sim-steps">${COMM.simulation.map(s => `<div class="mini-task" style="border-top:1px dashed var(--line)"><div class="num">${esc(s.time)}</div><div class="body"><b>${esc(s.title)}</b><div class="small muted mt-4">${esc(s.detail)}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="card card-pad mt-16"><div class="eyebrow">Simulation checklist</div><h2 class="section-title" style="font-size:20px;margin-top:3px">Open each task in order (fresh tab not required)</h2><div class="grid grid-3 mt-12" style="gap:10px">
        <a class="intel-card" href="#/comm?tab=mcqs" style="text-decoration:none"><div class="eyebrow muted">1 · ≈8 MIN</div><div class="big">Grammar + situational drill</div><p>Run the “Full mixed drill” or grammar/situational sets; aim ≥80% and note every rule you missed.</p><div class="mt-8"><span class="task-link">Open drill →</span></div></a>
        <a class="intel-card" href="#/comm?tab=mcqs" style="text-decoration:none"><div class="eyebrow muted">2 · ≈8 MIN</div><div class="big">Reading + listening</div><p>Do the reading and listening sets back-to-back; for listening, read the script once only (or use TTS/friend).</p><div class="mt-8"><span class="task-link">Open RC / listening →</span></div></a>
        <a class="intel-card" href="#/comm?tab=writing" style="text-decoration:none"><div class="eyebrow muted">3 · ≈10 MIN</div><div class="big">Write 2 emails</div><p>Pick w1 (vacation handover) + w2 (status update); 5 min each + 1 min proofread. Stay in 60–100 words.</p><div class="mt-8"><span class="task-link">Open writing lab →</span></div></a>
        <a class="intel-card" href="#/comm?tab=speaking" style="text-decoration:none"><div class="eyebrow muted">4 · ≈4 MIN</div><div class="big">Speak 2 prompts</div><p>Use sp1 (mistake) and sp2 (future collaboration) or sp3 (image compare); 15s think + 60–90s speak each.</p><div class="mt-8"><span class="task-link">Open speaking studio →</span></div></a>
        <div class="intel-card"><div class="eyebrow muted">5 · ≈2 MIN</div><div class="big">Self-review</div><p>Check: did I cover every prompt bullet? Did I keep speaking without freezing? Did I eliminate extreme options? Write one fix for next run.</p></div>
        <div class="intel-card"><div class="eyebrow muted">LOGISTICS</div><div class="big">Camera, mic, ID, quiet room</div><p>Join 10 min early; test mic/headphones; keep rough paper + pen; notifications off; one tab only.</p></div>
      </div></div>`;
    }
    return `${head}${body}`;
  }
  function commStart(set) {
    let pool = COMM.mcqs.slice();
    if (set && set !== 'all') pool = pool.filter(q => q.type === set);
    if (!pool.length) { showToast('No questions in this set.'); return; }
    if (set === 'all') pool = shuffle(pool);
    const labels = { grammar: 'Grammar', situational: 'Situational judgement', reading: 'Reading comprehension', listening: 'Listening comprehension', all: 'Full mixed' };
    viewState.comm.quiz = { set, label: labels[set] || 'Communication drill', ids: pool.map(q => q.id), idx: 0, answers: {} };
    renderRoute(false);
  }
  function startCommSpeak(sec, label) {
    if (commSpeakTimer) { clearInterval(commSpeakTimer); commSpeakTimer = null; }
    const end = Date.now() + sec * 1000;
    const lbl = document.getElementById('speak-timer-label'); if (lbl) lbl.textContent = label || 'SPEAKING';
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      const el = document.getElementById('speak-timer');
      if (el) { el.textContent = fmtDuration(left); el.classList.toggle('warn', left <= 10); }
      if (left <= 0) { clearInterval(commSpeakTimer); commSpeakTimer = null; const l = document.getElementById('speak-timer-label'); if (l) l.textContent = "TIME'S UP · stop and review"; showToast("Time's up — stop speaking and review your structure."); }
    };
    tick(); commSpeakTimer = setInterval(tick, 250);
  }
  function commUpdateSimUI() {
    const sim = viewState.comm.sim;
    const t = document.getElementById('sim-timer'); if (t) { t.textContent = fmtDuration(sim.remaining); t.classList.toggle('warn', sim.remaining <= 300); }
    const s = document.getElementById('sim-start'); if (s) { s.disabled = sim.running; s.textContent = sim.running ? 'Running…' : (sim.remaining < 1800 ? 'Resume timer' : 'Start 30:00 timer'); }
    const p = document.getElementById('sim-pause'); if (p) p.disabled = !sim.running;
  }
  function commStartSim() {
    const sim = viewState.comm.sim; if (sim.running) return;
    if (sim.remaining <= 0) sim.remaining = 1800;
    sim.running = true; sim.deadline = Date.now() + sim.remaining * 1000;
    commUpdateSimUI();
    const tick = () => {
      sim.remaining = Math.max(0, Math.ceil((sim.deadline - Date.now()) / 1000));
      commUpdateSimUI();
      if (sim.remaining <= 0) { clearInterval(commSimTimer); commSimTimer = null; sim.running = false; sim.deadline = null; commUpdateSimUI(); showToast('Timer complete — review your answers and move to self-review.'); }
    };
    tick(); commSimTimer = setInterval(tick, 500);
  }
  function commPauseSim() {
    const sim = viewState.comm.sim;
    if (commSimTimer) { clearInterval(commSimTimer); commSimTimer = null; }
    if (sim.running && sim.deadline) sim.remaining = Math.max(0, Math.ceil((sim.deadline - Date.now()) / 1000));
    sim.running = false; sim.deadline = null; commUpdateSimUI();
  }
  function clearCommTimers() {
    if (commSpeakTimer) { clearInterval(commSpeakTimer); commSpeakTimer = null; }
    if (commSimTimer) { clearInterval(commSimTimer); commSimTimer = null; }
    if (viewState.comm && viewState.comm.sim && viewState.comm.sim.running) { const sim = viewState.comm.sim; sim.remaining = Math.max(0, Math.ceil((sim.deadline - Date.now()) / 1000)); sim.running = false; sim.deadline = null; }
  }

  /* ================================================================
     ROUTER
     ================================================================ */
  function renderRoute(preserveScroll) {
    const y = preserveScroll ? window.scrollY : 0;
    const { path, params } = parseHash();
    const titles = { dashboard: 'Dashboard', plan: '10-Day Plan', comm: 'Communication Round', ai: 'AI Literacy', tech: 'Technical MCQs', pyq: 'PYQ Vault', debug: 'Debugging Lab', 'ai-coding': 'AI Coding Lab', mock: 'Mock Arena', quiz: 'Mock / Practice', interview: 'Interview Room', research: 'Research & Sources' };
    const crumb = document.getElementById('crumb-current'); if (crumb) crumb.textContent = titles[path] || 'Dashboard';
    document.title = `${titles[path] || 'Dashboard'} · Exceller/27 Prep Lab`;

    if (path !== 'quiz' && quizTimer) { clearInterval(quizTimer); quizTimer = null; }
    clearCommTimers();

    let html = '';
    try {
      switch (path) {
        case 'dashboard': html = viewDashboard(); break;
        case 'plan': html = viewPlan(); break;
        case 'comm': html = viewComm(params); break;
        case 'ai': html = viewSection('ai', params); break;
        case 'tech': html = viewSection('tech', params); break;
        case 'pyq': html = viewPyq(); break;
        case 'debug': html = viewDebug(params); break;
        case 'ai-coding': html = viewAiCoding(params); break;
        case 'mock': html = viewMock(); break;
        case 'quiz': html = renderQuiz(); break;
        case 'interview': html = viewInterview(); break;
        case 'research': html = viewResearch(); break;
        default: html = viewDashboard();
      }
    } catch (err) {
      console.error(err);
      html = `<div class="card card-pad"><h2>Something went wrong rendering this page.</h2><p class="muted mt-8">${esc(err && err.message ? err.message : String(err))}</p><p class="mt-12"><a class="btn btn-dark" href="#/dashboard">Back to Dashboard</a></p></div>`;
    }
    elView.innerHTML = html;
    updateChrome();
    bindAfterRender(path, params);
    if (preserveScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function bindAfterRender(path, params) {
    const exam = document.getElementById('exam-date');
    if (exam) exam.addEventListener('change', e => { if (e.target.value) { state.examDate = e.target.value; saveState(); renderRoute(true); } });
    const pyqSearch = document.getElementById('pyq-search');
    if (pyqSearch) pyqSearch.addEventListener('input', e => { viewState.pyqQuery = e.target.value; updatePyqList(); });
    const promptInput = document.getElementById('prompt-input');
    if (promptInput) promptInput.addEventListener('input', e => { const id = e.target.dataset.promptId; state.prompts[id] = e.target.value; saveState(); updateCoach(); });
    document.querySelectorAll('[data-canvas-key]').forEach(ta => ta.addEventListener('input', e => { state.canvas[e.target.dataset.canvasKey] = e.target.value; saveState(); }));
    document.querySelectorAll('[data-comm-writing]').forEach(ta => ta.addEventListener('input', e => {
      const id = e.target.dataset.commWriting; state.commWriting[id] = e.target.value; saveState();
      const w = COMM.writing.find(x => x.id === id), el = document.getElementById('wc-' + id);
      if (w && el) { const n = countWords(e.target.value); el.textContent = `${n} words / target ${w.min}–${w.max}`; el.className = 'wc-pill ' + (n === 0 ? '' : (n >= w.min && n <= w.max ? 'ok' : 'near')); }
    }));
    if (path === 'quiz') ensureQuizTimer();
  }

  /* ================================================================
     GLOBAL EVENTS
     ================================================================ */
  document.addEventListener('click', async function (e) {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const act = actionEl.dataset.action;
    const ds = actionEl.dataset;

    if (act === 'noop') return;
    if (act === 'modal-close') { e.preventDefault(); closeModal(); return; }
    if (act === 'modal-backdrop') { if (e.target === actionEl) closeModal(); return; }
    if (act === 'modal-confirm') { e.preventDefault(); const fn = pendingConfirm; closeModal(); if (fn) fn(); return; }
    if (act === 'go') { e.preventDefault(); navigate(ds.href); closeSidebar(); return; }

    if (act === 'toggle-task') {
      e.preventDefault();
      const id = ds.id;
      if (state.tasks[id]) delete state.tasks[id]; else { state.tasks[id] = Date.now(); showToast('Task ticked — progress saved.'); }
      saveState(); renderRoute(true); return;
    }

    if (act === 'start-quiz') {
      e.preventDefault(); closeSidebar();
      startQuizFromDataset(ds); return;
    }
    if (act === 'retake-attempt') {
      e.preventDefault();
      const att = findAttempt(ds.id); if (!att) return;
      if (state.activeQuiz) { showToast('Finish or discard the active quiz first.'); return; }
      startQuiz(att.config || { type: att.type }); return;
    }
    if (act === 'review-attempt') {
      e.preventDefault();
      if (state.activeQuiz) { showToast('Finish or discard the active quiz before reviewing history.'); return; }
      const att = findAttempt(ds.id); if (!att) return;
      viewState.resultId = att.id; navigate('#/quiz'); return;
    }

    /* ---- quiz interactions ---- */
    if (act === 'practice-answer') {
      const q = currentQuizQuestion(); const quiz = state.activeQuiz; if (!q || !quiz) return;
      const idx = Number(ds.idx); if (quiz.answers[q.q.id] !== undefined) return;
      quiz.answers[q.q.id] = idx;
      recordPracticeAnswer(q.q.id, idx, idx === q.q.ans);
      renderRoute(true); return;
    }
    if (act === 'mock-answer') {
      const q = currentQuizQuestion(); const quiz = state.activeQuiz; if (!q || !quiz) return;
      quiz.answers[q.q.id] = Number(ds.idx); saveState(); renderRoute(true); return;
    }
    if (act === 'quiz-next') { const quiz = state.activeQuiz; if (!quiz) return; if (quiz.current < quiz.qids.length - 1) { quiz.current++; saveState(); renderRoute(true); } return; }
    if (act === 'quiz-prev') { const quiz = state.activeQuiz; if (!quiz) return; if (quiz.current > 0) { quiz.current--; saveState(); renderRoute(true); } return; }
    if (act === 'quiz-skip') { const quiz = state.activeQuiz; if (!quiz) return; if (quiz.current < quiz.qids.length - 1) { quiz.current++; saveState(); renderRoute(true); } else { gradeQuiz(false); } return; }
    if (act === 'quiz-jump') { const quiz = state.activeQuiz; if (!quiz) return; quiz.current = Number(ds.idx); saveState(); renderRoute(true); return; }
    if (act === 'quiz-flag') { const quiz = state.activeQuiz; if (!quiz) return; const id = ds.id; if (quiz.flags[id]) delete quiz.flags[id]; else quiz.flags[id] = true; saveState(); renderRoute(true); return; }
    if (act === 'quiz-quit') { e.preventDefault(); quitQuiz(); return; }
    if (act === 'finish-quiz') { e.preventDefault(); gradeQuiz(false); return; }
    if (act === 'quiz-submit') {
      e.preventDefault(); const quiz = state.activeQuiz; if (!quiz) return;
      const unanswered = quiz.qids.filter(id => quiz.answers[id] === undefined).length;
      const flagged = Object.keys(quiz.flags).length;
      const body = `<b>${quiz.qids.length}</b> questions · <b>${unanswered}</b> unanswered · <b>${flagged}</b> flagged.<br>You cannot change answers after submitting.`;
      openConfirm('Submit this mock?', body, 'Submit & see score', () => { closeModal(); gradeQuiz(false); });
      return;
    }
    if (act === 'bookmark-toggle') {
      e.preventDefault(); const s = statOf(ds.id); s.bookmarked = !s.bookmarked; saveState();
      showToast(s.bookmarked ? 'Bookmarked — find it in Practice → Bookmarked.' : 'Bookmark removed.');
      if (parseHash().path === 'quiz' && !state.activeQuiz) { renderRoute(true); } else renderRoute(true);
      return;
    }

    /* ---- communication round ---- */
    if (act === 'comm-start') { e.preventDefault(); commStart(ds.set); return; }
    if (act === 'comm-answer') {
      const z = viewState.comm.quiz; if (!z || z.idx >= z.ids.length) return;
      const q = COMMMAP[z.ids[z.idx]]; if (z.answers[q.id] !== undefined) return;
      const idx = Number(ds.idx); z.answers[q.id] = idx;
      const s = statOf(q.id); s.seen = true; s.last = Date.now(); s.lastSelected = idx; if (idx === q.ans) s.correctCount = (s.correctCount || 0) + 1; else s.wrongCount = (s.wrongCount || 0) + 1;
      saveState(); renderRoute(true); return;
    }
    if (act === 'comm-next') { const z = viewState.comm.quiz; if (!z) return; if (z.idx < z.ids.length) z.idx++; renderRoute(true); return; }
    if (act === 'comm-prev') { const z = viewState.comm.quiz; if (!z) return; if (z.idx > 0) z.idx--; renderRoute(true); return; }
    if (act === 'comm-exit') { e.preventDefault(); viewState.comm.quiz = null; renderRoute(true); return; }
    if (act === 'comm-writing-reveal') { viewState.comm.revealWriting[ds.id] = !viewState.comm.revealWriting[ds.id]; renderRoute(true); return; }
    if (act === 'comm-writing-clear') { delete state.commWriting[ds.id]; saveState(); renderRoute(true); return; }
    if (act === 'comm-speak-select') { viewState.comm.speakId = ds.id; renderRoute(true); return; }
    if (act === 'comm-speak-reveal') { viewState.comm.revealSpeaking[ds.id] = !viewState.comm.revealSpeaking[ds.id]; renderRoute(true); return; }
    if (act === 'comm-speak-start') { e.preventDefault(); startCommSpeak(Number(ds.sec), ds.label); return; }
    if (act === 'comm-speak-reset') {
      if (commSpeakTimer) { clearInterval(commSpeakTimer); commSpeakTimer = null; }
      const t = document.getElementById('speak-timer'); if (t) { t.textContent = fmtDuration(Number(ds.sec)); t.classList.remove('warn'); }
      const l = document.getElementById('speak-timer-label'); if (l) l.textContent = 'READY · use 15s to plan keywords'; return;
    }
    if (act === 'comm-sim-start') { e.preventDefault(); commStartSim(); return; }
    if (act === 'comm-sim-pause') { e.preventDefault(); commPauseSim(); return; }
    if (act === 'comm-sim-reset') { e.preventDefault(); commPauseSim(); viewState.comm.sim.remaining = 1800; commUpdateSimUI(); return; }

    /* ---- PYQ filters ---- */
    if (act === 'pyq-filter') { viewState.pyqType = ds.type; renderRoute(true); return; }

    /* ---- debugging lab ---- */
    if (act === 'debug-hint') { viewState.revealDebug.hint = !viewState.revealDebug.hint; renderRoute(true); return; }
    if (act === 'debug-fix') { viewState.revealDebug.fix = !viewState.revealDebug.fix; renderRoute(true); return; }
    if (act === 'debug-solved') {
      e.preventDefault(); const id = ds.id; if (state.solvedDebug[id]) delete state.solvedDebug[id]; else { state.solvedDebug[id] = Date.now(); showToast('Debugging problem marked solved.'); }
      saveState(); renderRoute(true); return;
    }

    /* ---- AI coding lab ---- */
    if (act === 'coding-hint') { viewState.revealCoding.hint = !viewState.revealCoding.hint; renderRoute(true); return; }
    if (act === 'coding-fix') { viewState.revealCoding.fix = !viewState.revealCoding.fix; renderRoute(true); return; }
    if (act === 'coding-solved') {
      e.preventDefault(); const id = ds.id; if (state.solvedCoding[id]) delete state.solvedCoding[id]; else { state.solvedCoding[id] = Date.now(); showToast('AI-coding problem marked solved.'); }
      saveState(); renderRoute(true); return;
    }

    /* ---- copy code ---- */
    if (act === 'copy-code') {
      e.preventDefault(); const wrap = actionEl.closest('.code-wrap'); if (!wrap) return;
      const clone = wrap.querySelector('pre.code').cloneNode(true);
      clone.querySelectorAll('.ln').forEach(n => n.remove());
      const text = clone.textContent || '';
      try {
        if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); }
        else {
          const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        }
        showToast('Copied to clipboard.');
      } catch (err) { showToast('Copy failed — select the code manually.'); }
      return;
    }

    /* ---- interview room ---- */
    if (act === 'flash-deck') { viewState.flash.deck = ds.deck; viewState.flash.idx = 0; viewState.flash.show = false; viewState.flash.order = null; renderRoute(true); return; }
    if (act === 'flash-prev') { const deck = currentFlashDeck(); if (!deck.length) return; viewState.flash.idx = (viewState.flash.idx - 1 + deck.length) % deck.length; viewState.flash.show = false; renderRoute(true); return; }
    if (act === 'flash-next') { const deck = currentFlashDeck(); if (!deck.length) return; viewState.flash.idx = (viewState.flash.idx + 1) % deck.length; viewState.flash.show = false; renderRoute(true); return; }
    if (act === 'flash-reveal') { viewState.flash.show = !viewState.flash.show; renderRoute(true); return; }
    if (act === 'flash-shuffle') {
      const deckName = viewState.flash.deck;
      const base = CORE.interview.flashcards.map((c, i) => ({ ...c, _gi: i })).filter(c => deckName === 'All' || c.tag === deckName);
      viewState.flash.order = shuffle(base.map(c => c._gi)); viewState.flash.orderDeck = deckName; viewState.flash.idx = 0; viewState.flash.show = false; renderRoute(true); return;
    }
    if (act === 'puzzle-toggle') { const i = ds.idx; viewState.puzzleReveal[i] = !viewState.puzzleReveal[i]; renderRoute(true); return; }

    /* ---- data export/reset ---- */
    if (act === 'export-data') {
      e.preventDefault();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `exceller27-prep-backup-${isoDate(new Date())}.json`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); showToast('Backup downloaded.'); return;
    }
    if (act === 'reset-data') {
      e.preventDefault();
      openConfirm('Reset all progress?', 'This permanently deletes plan ticks, practice history, mocks, prompt drafts and project canvas from this browser. Export a backup first if needed.', 'Reset everything', () => { closeModal(); state = defaultState(); saveState(); viewState.pyqType = 'All'; viewState.pyqQuery = ''; viewState.pyqQuery = ''; viewState.flash = { deck: 'All', idx: 0, show: false, order: null, orderDeck: 'All' }; viewState.puzzleReveal = {}; viewState.revealDebug = { id: null, hint: false, fix: false }; viewState.revealCoding = { id: null, hint: false, fix: false }; viewState.resultId = null; navigate('#/dashboard'); renderRoute(false); showToast('Progress reset.'); }, true);
      return;
    }
  });

  /* keyboard shortcuts for quiz */
  document.addEventListener('keydown', function (e) {
    if (elModal.innerHTML) return;
    const tg = (e.target && e.target.tagName || '').toLowerCase();
    if (tg === 'input' || tg === 'textarea') return;
    if (parseHash().path === 'comm') {
      const z = viewState.comm.quiz; if (!z || z.idx >= z.ids.length) return;
      const q = COMMMAP[z.ids[z.idx]], key = e.key, had = z.answers[q.id] !== undefined;
      let oi = -1;
      if (['1', '2', '3', '4'].includes(key)) oi = Number(key) - 1;
      if (['a', 'b', 'c', 'd', 'A', 'B', 'C', 'D'].includes(key)) oi = 'abcd'.indexOf(key.toLowerCase());
      if (oi >= 0 && !had) {
        z.answers[q.id] = oi;
        const s = statOf(q.id); s.seen = true; s.last = Date.now(); s.lastSelected = oi; if (oi === q.ans) s.correctCount = (s.correctCount || 0) + 1; else s.wrongCount = (s.wrongCount || 0) + 1;
        saveState(); renderRoute(true); e.preventDefault(); return;
      }
      if (key === 'Enter' && had) { if (z.idx < z.ids.length) z.idx++; renderRoute(true); e.preventDefault(); return; }
      return;
    }
    if (parseHash().path !== 'quiz') return;
    const quiz = state.activeQuiz; if (!quiz) return;
    const key = e.key;
    const isPractice = quiz.mode === 'practice';
    const curQ = QMAP[quiz.qids[quiz.current]];
    let opt = -1;
    if (['1', '2', '3', '4'].includes(key)) opt = Number(key) - 1;
    if (['a', 'b', 'c', 'd', 'A', 'B', 'C', 'D'].includes(key)) opt = 'abcd'.indexOf(key.toLowerCase());
    if (opt >= 0 && curQ) {
      if (isPractice) { if (quiz.answers[curQ.id] === undefined) { quiz.answers[curQ.id] = opt; recordPracticeAnswer(curQ.id, opt, opt === curQ.ans); renderRoute(true); } }
      else { quiz.answers[curQ.id] = opt; saveState(); renderRoute(true); }
      e.preventDefault(); return;
    }
    if (key === 'Enter') {
      if (isPractice) {
        if (quiz.answers[curQ.id] === undefined) return;
        if (quiz.current < quiz.qids.length - 1) { quiz.current++; saveState(); renderRoute(true); } else { gradeQuiz(false); }
      } else {
        if (quiz.current < quiz.qids.length - 1) { quiz.current++; saveState(); renderRoute(true); }
      }
      e.preventDefault(); return;
    }
    if (key === 'ArrowRight' && !isPractice) { if (quiz.current < quiz.qids.length - 1) { quiz.current++; saveState(); renderRoute(true); e.preventDefault(); } }
    if (key === 'ArrowLeft' && !isPractice) { if (quiz.current > 0) { quiz.current--; saveState(); renderRoute(true); e.preventDefault(); } }
  });

  /* sidebar & init */
  document.getElementById('menu-btn').addEventListener('click', openSidebar);
  elScrim.addEventListener('click', closeSidebar);
  window.addEventListener('hashchange', () => { closeSidebar(); renderRoute(false); });
  if (!location.hash) location.hash = '#/dashboard';
  renderRoute(false);
  updateChrome();
})();
