'use strict';

/* ============================================================
 * OA Simulator: client
 * Routes:  #/                      problem list
 *          #/problem/:id           practice workspace
 *          #/assessment            mock assessment setup (or resume)
 *          #/assessment/q/:n       question n of the running assessment
 *          #/assessment/report/:id report for a finished assessment
 * ============================================================ */

const app = document.getElementById('app');
const topbarRight = document.getElementById('topbar-right');

// ---------- utilities ----------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('oa.' + key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('oa.' + key, JSON.stringify(value));
    } catch {
      /* storage full or disabled: ignore */
    }
  },
  remove(key) {
    localStorage.removeItem('oa.' + key);
  },
};

async function api(path, body) {
  const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error(`Server returned ${res.status}`);
  }
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

let toastTimer;
function toast(msg, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), ms);
}

function confirmModal(title, text, okLabel = 'Confirm', danger = false) {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="card modal" role="dialog" aria-modal="true">
      <h2>${esc(title)}</h2><p class="muted">${text}</p>
      <div class="actions"><button class="btn" data-a="cancel">Cancel</button>
      <button class="btn ${danger ? 'danger' : 'primary'}" data-a="ok">${esc(okLabel)}</button></div></div>`;
    const done = (v) => {
      back.remove();
      document.removeEventListener('keydown', onKey, true);
      resolve(v);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') done(false);
    };
    back.addEventListener('click', (e) => {
      if (e.target === back) done(false);
      const a = e.target.closest('[data-a]');
      if (a) done(a.dataset.a === 'ok');
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back);
    back.querySelector('[data-a="ok"]').focus();
  });
}

const fmtClock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};
const fmtDuration = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
const DIFF_ORDER = { Easy: 0, Medium: 1, Hard: 2 };

// ---------- data ----------
let META = { languages: [] };
let PROBLEMS = [];
const problemCache = new Map();

async function getProblem(id) {
  if (!problemCache.has(id)) problemCache.set(id, await api('/api/problems/' + encodeURIComponent(id)));
  return problemCache.get(id);
}
const problemSummary = (id) => PROBLEMS.find((p) => p.id === id);

// Company-wise question lists (null when the server has no company data).
let COMPANIES = null;
const companyCache = new Map();
async function getCompany(name, windowId = 'all') {
  const key = `${name}|${windowId}`;
  if (!companyCache.has(key)) companyCache.set(key, await api(`/api/companies/${encodeURIComponent(name)}?window=${windowId}`));
  return companyCache.get(key);
}
const companyHref = (name) => '#/company/' + encodeURIComponent(name);
const leetcodeUrl = (slug) => `https://leetcode.com/problems/${slug}/`;

function getProgress() {
  return store.get('progress', {});
}
function recordPractice(problemId, result, lang) {
  const prog = getProgress();
  const cur = prog[problemId] || { solved: false, best: 0, attempts: 0 };
  const frac = result.total ? result.passed / result.total : 0;
  cur.attempts += 1;
  cur.best = Math.max(cur.best, frac);
  if (result.verdict === 'Accepted') {
    cur.solved = true;
    cur.solvedLang = lang;
  }
  prog[problemId] = cur;
  store.set('progress', prog);
}

function preferredLang() {
  const avail = META.languages.filter((l) => l.available).map((l) => l.id);
  const pref = store.get('lang', 'python');
  return avail.includes(pref) ? pref : avail[0] || 'python';
}

// ---------- editor ----------
const CM_MODES = { python: 'python', javascript: 'javascript', cpp: 'text/x-c++src', java: 'text/x-java' };

function createEditor(host, value, lang, onChange) {
  if (window.CodeMirror) {
    const cm = window.CodeMirror(host, {
      value,
      mode: CM_MODES[lang],
      theme: 'material-darker',
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      matchBrackets: true,
      autoCloseBrackets: true,
      extraKeys: {
        Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(c.getOption('indentUnit')))),
        'Shift-Tab': (c) => c.indentSelection('subtract'),
      },
    });
    cm.on('change', () => onChange(cm.getValue()));
    setTimeout(() => cm.refresh(), 0);
    return {
      getValue: () => cm.getValue(),
      setValue: (v) => cm.setValue(v),
      setLang: (l) => cm.setOption('mode', CM_MODES[l]),
      refresh: () => cm.refresh(),
      focus: () => cm.focus(),
    };
  }
  // Fallback: plain textarea, if the editor script failed to load.
  const ta = document.createElement('textarea');
  ta.className = 'fallback';
  ta.spellcheck = false;
  ta.value = value;
  ta.addEventListener('input', () => onChange(ta.value));
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en } = ta;
      ta.setRangeText('    ', s, en, 'end');
      onChange(ta.value);
    }
  });
  host.appendChild(ta);
  return {
    getValue: () => ta.value,
    setValue: (v) => (ta.value = v),
    setLang: () => {},
    refresh: () => {},
    focus: () => ta.focus(),
  };
}

// ---------- result rendering ----------
const statusClass = (s) => (s === 'Accepted' || s === 'Executed' ? 'ok' : s === 'Time Limit Exceeded' ? 'warn' : 'bad');

function firstDifference(actual, expected) {
  const norm = (t) => String(t || '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd());
  const a = norm(actual);
  const b = norm(expected);
  while (a.length && a[a.length - 1] === '') a.pop();
  while (b.length && b[b.length - 1] === '') b.pop();
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return { line: i + 1, got: a[i], want: b[i] };
  }
  return null;
}

function caseDetailHtml(t) {
  const head = `<div class="label">Status</div><div><span class="v ${statusClass(t.status)}">${esc(t.status)}</span>
    <span class="muted"> · ${t.timeMs} ms</span></div>`;
  if (t.hidden) {
    return `<div class="case-detail">${head}
      <p class="muted" style="margin-top:12px">🔒 Hidden test case: input and expected output are not shown.</p>
      ${t.stderr ? `<div class="label">Error output (tail)</div><pre class="err">${esc(t.stderr)}</pre>` : ''}</div>`;
  }
  let diff = '';
  if (t.status === 'Wrong Answer') {
    const d = firstDifference(t.stdout, t.expected);
    if (d) {
      diff = `<div class="label">First difference: line ${d.line}</div><pre>expected: ${d.want === undefined ? '(no more lines)' : esc(d.want)}\n     got: ${d.got === undefined ? '(no more lines)' : esc(d.got)}</pre>`;
    }
  }
  return `<div class="case-detail">${head}${diff}
    <div class="label">Input</div><pre>${esc(t.input) || '<span class="muted">(empty)</span>'}</pre>
    <div class="label">Your output</div><pre>${t.stdout ? esc(t.stdout) : '<span class="muted">(no output)</span>'}</pre>
    ${t.expected !== undefined ? `<div class="label">Expected output</div><pre>${esc(t.expected)}</pre>` : ''}
    ${t.stderr ? `<div class="label">Error output</div><pre class="err">${esc(t.stderr)}</pre>` : ''}</div>`;
}

function renderResult(el, r, kind, custom) {
  if (r.verdict === 'Compilation Error') {
    el.innerHTML = `<div class="verdict"><span class="v bad">Compilation Error</span></div><pre class="compile">${esc(r.compileError)}</pre>`;
    return;
  }
  if (custom) {
    el.innerHTML = caseDetailHtml(r.tests[0]);
    return;
  }
  const allOk = r.verdict === 'Accepted';
  let title;
  if (kind === 'run') title = allOk ? 'Sample tests passed' : r.verdict;
  else title = allOk ? 'Accepted: all tests passed' : r.verdict;
  const sub = `${r.passed}/${r.total} test cases passed · max ${r.maxTimeMs} ms (limit ${r.timeLimitMs} ms)`;
  const hint = kind === 'run' && allOk ? '<span class="sub">Now press <b>Submit</b> to run the hidden tests.</span>' : '';
  const pills = r.tests
    .map((t, i) => `<button class="case-pill ${statusClass(t.status) === 'ok' ? 'ok' : 'bad'}" data-i="${i}">
      <span class="ico">${t.status === 'Accepted' ? '✓' : '✗'}</span>${esc(t.name)}${t.hidden ? ' 🔒' : ''}</button>`)
    .join('');
  el.innerHTML = `<div class="verdict"><span class="v ${allOk ? 'ok' : statusClass(r.verdict)}">${esc(title)}</span>
      <span class="sub">${sub}</span>${hint}</div>
    ${kind === 'submit' ? `<div class="progress"><div style="width:${(100 * r.passed) / r.total}%"></div></div>` : ''}
    <div class="cases">${pills}</div><div id="case-detail"></div>`;
  const detail = el.querySelector('#case-detail');
  const select = (i) => {
    el.querySelectorAll('.case-pill').forEach((b) => b.classList.toggle('active', Number(b.dataset.i) === i));
    detail.innerHTML = caseDetailHtml(r.tests[i]);
  };
  el.querySelectorAll('.case-pill').forEach((b) => b.addEventListener('click', () => select(Number(b.dataset.i))));
  // Show the first failing visible test if any, else the first failing one, else the first one.
  let idx = r.tests.findIndex((t) => t.status !== 'Accepted' && !t.hidden);
  if (idx < 0) idx = r.tests.findIndex((t) => t.status !== 'Accepted');
  select(Math.max(0, idx));
}

// ---------- workspace (statement + editor + console) ----------
function askedByHtml(p) {
  if (!p.askedBy || !p.askedBy.length) return '';
  const shown = 8;
  const link = (c) => `<a href="${companyHref(c.name)}" title="Frequency ${c.frequency}">${esc(c.name)}</a>`;
  const rest = p.askedBy.slice(shown);
  return `<div class="asked-by"><span class="muted">${p.leetcodeSimilar ? 'The similar problem is asked' : 'Asked'} at <b>${p.askedBy.length}</b> ${p.askedBy.length === 1 ? 'company' : 'companies'}:</span>
    ${p.askedBy.slice(0, shown).map(link).join(' · ')}
    ${rest.length ? `<details><summary>+${rest.length} more</summary>${rest.map(link).join(' · ')}</details>` : ''}</div>`;
}

function statementHtml(p, ctx) {
  const samples = p.samples
    .map((s, i) => `<div class="sample">
      <div class="sample-head"><span>Sample ${i + 1}</span>
        <span><button class="copy" data-copy="${i}">Copy input</button> · <button class="copy" data-use="${i}">Use as custom input</button></span></div>
      <div class="sample-grid">
        <div><div class="label">Input</div><pre class="io">${esc(s.input)}</pre></div>
        <div><div class="label">Output</div><pre class="io">${esc(s.output)}</pre></div>
      </div>
      ${s.explanation ? `<div class="explain"><b>Explanation:</b> ${s.explanation}</div>` : ''}
    </div>`)
    .join('');
  return `${ctx.kicker ? `<div class="muted" style="font-weight:600;margin-bottom:4px">${esc(ctx.kicker)}</div>` : ''}
    <h1>${esc(p.title)}</h1>
    <div class="meta-row"><span class="diff ${p.difficulty}">${p.difficulty}</span>
      <span>·</span><span id="time-limit"></span><span>·</span><span>${p.samples.length + p.hiddenCount} test cases</span></div>
    <div>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
      ${p.leetcode ? `<a class="tag link" href="${leetcodeUrl(p.leetcode)}" target="_blank" rel="noopener">${p.leetcodeSimilar ? 'Similar LeetCode problem' : 'On LeetCode'} ↗</a>` : ''}</div>
    ${askedByHtml(p)}
    <h3>Problem</h3>${p.statement}
    <h3>Input Format</h3>${p.inputFormat}
    <h3>Constraints</h3>${p.constraints}
    <h3>Output Format</h3>${p.outputFormat}
    <h3>Samples</h3>${samples}`;
}

/**
 * Mounts the problem workspace into `root`.
 * ctx: { codeKey(lang) -> storage key, onSubmit(result, lang), kicker, canSave() }
 * Returns a cleanup function.
 */
async function mountWorkspace(root, problemId, ctx) {
  root.innerHTML = '<div class="page"><span class="spinner"></span> Loading problem…</div>';
  let p;
  try {
    p = await getProblem(problemId);
  } catch (e) {
    root.innerHTML = `<div class="page"><h2>Problem not found</h2><p class="muted">${esc(e.message)}</p><a href="#/">← Back to problems</a></div>`;
    return () => {};
  }

  const langOptions = META.languages
    .map((l) => `<option value="${l.id}" ${l.available ? '' : 'disabled'}>${esc(l.name)}${l.available ? '' : ' (not installed)'}</option>`)
    .join('');

  root.innerHTML = `<div class="workspace" id="ws">
    <section class="pane statement">${statementHtml(p, ctx)}</section>
    <div class="divider" id="divider" title="Drag to resize"></div>
    <section class="pane editor-pane">
      <div class="toolbar">
        <select id="lang" aria-label="Language">${langOptions}</select>
        <button class="btn ghost" id="reset" title="Restore the starter code">↺ Reset code</button>
        <span class="spacer"></span>
        <span class="hint"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> run · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> submit</span>
      </div>
      <div class="editor-wrap" id="editor"></div>
      <div class="console" id="console">
        <div class="console-head">
          <button class="console-tab active" data-tab="results">Test Results</button>
          <button class="console-tab" data-tab="custom">Custom Input</button>
          <button class="btn ghost" id="toggle-console" title="Collapse / expand">▾</button>
          <div class="console-actions">
            <button class="btn" id="run">▶ Run Code</button>
            <button class="btn primary" id="submit">Submit</button>
          </div>
        </div>
        <div class="console-body">
          <div id="tab-results"><p class="muted">
            <b>Run Code</b> checks your solution against the ${p.samples.length} sample test(s).
            <b>Submit</b> checks all ${p.samples.length + p.hiddenCount} test cases, including hidden ones.<br>
            Read input from <b>standard input</b> and print the answer to <b>standard output</b>.</p></div>
          <div id="tab-custom" class="custom-wrap" hidden>
            <label><input type="checkbox" id="use-custom"> Run Code uses this custom input instead of the samples</label>
            <textarea class="custom-input" id="custom-input" spellcheck="false" placeholder="Type stdin for your program here…"></textarea>
          </div>
        </div>
      </div>
    </section>
  </div>`;

  const $ = (sel) => root.querySelector(sel);
  const ws = $('#ws');
  const langSel = $('#lang');
  const resultsEl = $('#tab-results');
  const consoleEl = $('#console');
  const runBtn = $('#run');
  const submitBtn = $('#submit');
  const customChk = $('#use-custom');
  const customTa = $('#custom-input');

  let lang = preferredLang();
  langSel.value = lang;
  customTa.value = store.get(`custom.${problemId}`, p.samples[0] ? p.samples[0].input : '');

  const loadCode = (l) => store.get(ctx.codeKey(l), null) ?? p.starter[l] ?? '';
  let saveTimer;
  const saveNow = () => {
    clearTimeout(saveTimer);
    if (ctx.canSave && !ctx.canSave()) return;
    store.set(ctx.codeKey(lang), editor.getValue());
  };
  const editor = createEditor($('#editor'), loadCode(lang), lang, () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  });

  const updateTimeLimit = () => {
    const l = META.languages.find((x) => x.id === lang);
    $('#time-limit').textContent = `Time limit: ${((p.timeLimitMs * (l ? l.timeFactor : 1)) / 1000).toFixed(1)} s (${l ? l.name : lang})`;
  };
  updateTimeLimit();

  langSel.addEventListener('change', () => {
    saveNow();
    lang = langSel.value;
    store.set('lang', lang);
    editor.setValue(loadCode(lang));
    editor.setLang(lang);
    updateTimeLimit();
    editor.focus();
  });

  $('#reset').addEventListener('click', async () => {
    if (await confirmModal('Reset code?', 'This replaces your code in this language with the starter template.', 'Reset', true)) {
      editor.setValue(p.starter[lang]);
      saveNow();
    }
  });

  // Saved split position
  const split = store.get('split', null);
  if (split && window.innerWidth > 860) ws.style.gridTemplateColumns = split;
  const divider = $('#divider');
  divider.addEventListener('mousedown', (e) => {
    e.preventDefault();
    divider.classList.add('dragging');
    const move = (ev) => {
      const rect = ws.getBoundingClientRect();
      const x = Math.min(Math.max(ev.clientX - rect.left, 280), rect.width - 380);
      ws.style.gridTemplateColumns = `${x}px 6px 1fr`;
    };
    const up = () => {
      divider.classList.remove('dragging');
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      store.set('split', ws.style.gridTemplateColumns);
      editor.refresh();
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  });

  // Console tabs
  const showTab = (name) => {
    root.querySelectorAll('.console-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    $('#tab-results').hidden = name !== 'results';
    $('#tab-custom').hidden = name !== 'custom';
    consoleEl.classList.remove('collapsed');
  };
  root.querySelectorAll('.console-tab').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.tab)));
  $('#toggle-console').addEventListener('click', () => {
    consoleEl.classList.toggle('collapsed');
    $('#toggle-console').textContent = consoleEl.classList.contains('collapsed') ? '▴' : '▾';
    editor.refresh();
  });
  customTa.addEventListener('input', () => store.set(`custom.${problemId}`, customTa.value));

  // Sample buttons
  root.querySelectorAll('[data-copy]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(p.samples[Number(b.dataset.copy)].input);
        toast('Sample input copied');
      } catch {
        toast('Clipboard not available');
      }
    })
  );
  root.querySelectorAll('[data-use]').forEach((b) =>
    b.addEventListener('click', () => {
      customTa.value = p.samples[Number(b.dataset.use)].input;
      customChk.checked = true;
      store.set(`custom.${problemId}`, customTa.value);
      showTab('custom');
    })
  );

  // Run / submit
  let busy = false;
  async function exec(kind) {
    if (busy) return;
    busy = true;
    runBtn.disabled = submitBtn.disabled = true;
    saveNow();
    const custom = kind === 'run' && customChk.checked;
    showTab('results');
    resultsEl.innerHTML = `<span class="spinner"></span> ${
      kind === 'submit' ? `Judging against ${p.samples.length + p.hiddenCount} test cases…` : custom ? 'Running with custom input…' : 'Running sample tests…'
    }`;
    try {
      const body = { problemId, language: lang, code: editor.getValue() };
      if (custom) body.customInput = customTa.value;
      const r = await api(kind === 'submit' ? '/api/submit' : '/api/run', body);
      renderResult(resultsEl, r, kind, custom);
      if (kind === 'submit' && ctx.onSubmit) ctx.onSubmit(r, lang);
    } catch (e) {
      resultsEl.innerHTML = `<div class="verdict"><span class="v bad">Error</span></div><pre class="compile">${esc(e.message)}</pre>`;
    } finally {
      busy = false;
      runBtn.disabled = submitBtn.disabled = false;
    }
  }
  runBtn.addEventListener('click', () => exec('run'));
  submitBtn.addEventListener('click', () => exec('submit'));

  const onKey = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !document.querySelector('.modal-back')) {
      e.preventDefault();
      e.stopPropagation();
      exec(e.shiftKey ? 'submit' : 'run');
    }
  };
  document.addEventListener('keydown', onKey, true);
  editor.focus();

  return () => {
    saveNow();
    document.removeEventListener('keydown', onKey, true);
  };
}

// ---------- home ----------
const homeFilters = { q: '', diff: 'All', status: 'All', sort: 'default', company: '' };

function companyPicker(id, value, placeholder) {
  return `<span class="company-picker"><input type="search" id="${id}" list="${id}-list" placeholder="${placeholder}" value="${esc(value)}" autocomplete="off">
    <datalist id="${id}-list">${(COMPANIES || []).map((c) => `<option value="${esc(c.name)}">${c.local} solvable here</option>`).join('')}</datalist></span>`;
}
const findCompany = (text) => (COMPANIES || []).find((c) => c.name.toLowerCase() === String(text).trim().toLowerCase());

function renderHome() {
  const prog = getProgress();
  const solved = PROBLEMS.filter((p) => prog[p.id] && prog[p.id].solved);
  const byDiff = (d) => `${solved.filter((p) => p.difficulty === d).length}/${PROBLEMS.filter((p) => p.difficulty === d).length}`;
  const active = activeAssessment();
  const hasCompanies = !!(META.companies && COMPANIES && COMPANIES.length);

  app.innerHTML = `<div class="page">
    ${active ? `<div class="card" style="margin-bottom:22px;display:flex;align-items:center;gap:16px;border-color:var(--accent-2)">
        <div style="flex:1"><b>A mock assessment is in progress.</b> <span class="muted">The clock keeps running while you are away.</span></div>
        <a class="btn primary" href="#/assessment">Resume test</a></div>` : ''}
    <div class="hero">
      <div>
        <h1>Practice problems</h1>
        <p>Problems work like a real online assessment: read from standard input, print to standard output.
        Run your code against the samples, then submit it against hidden tests.
        ${hasCompanies ? 'Filter by company to see what a company asks most, or browse <a href="#/companies">all companies</a>.' : ''}
        When you're ready, take a timed <a href="#/assessment">mock assessment</a>.</p>
      </div>
      <div class="stats">
        <div class="stat"><div class="num">${solved.length}/${PROBLEMS.length}</div><div class="lbl">Solved</div></div>
        <div class="stat"><div class="num" style="color:var(--easy)">${byDiff('Easy')}</div><div class="lbl">Easy</div></div>
        <div class="stat"><div class="num" style="color:var(--medium)">${byDiff('Medium')}</div><div class="lbl">Medium</div></div>
        <div class="stat"><div class="num" style="color:var(--hard)">${byDiff('Hard')}</div><div class="lbl">Hard</div></div>
      </div>
    </div>
    <div class="filters">
      <input type="search" id="q" placeholder="Search by title or topic…" value="${esc(homeFilters.q)}">
      ${hasCompanies ? companyPicker('company', homeFilters.company, 'Filter by company…') : ''}
      <div class="chip-group" data-filter="diff">${['All', 'Easy', 'Medium', 'Hard'].map((d) => `<button class="chip ${homeFilters.diff === d ? 'active' : ''}" data-v="${d}">${d}</button>`).join('')}</div>
      <div class="chip-group" data-filter="status">${['All', 'Unsolved', 'Solved'].map((d) => `<button class="chip ${homeFilters.status === d ? 'active' : ''}" data-v="${d}">${d}</button>`).join('')}</div>
      ${hasCompanies ? `<div class="chip-group" data-filter="sort" title="Sort order">${[['default', 'Default order'], ['asked', 'Most asked']].map(([v, l]) => `<button class="chip ${homeFilters.sort === v ? 'active' : ''}" data-v="${v}">${l}</button>`).join('')}</div>` : ''}
    </div>
    <div id="company-note"></div>
    <table class="ptable">
      <thead><tr><th style="width:44px"></th><th>Problem</th><th>Difficulty</th><th>Topics</th>
        ${hasCompanies ? '<th style="width:170px" id="col-asked">Asked at</th>' : ''}<th style="width:70px">Best</th></tr></thead>
      <tbody id="rows"></tbody>
    </table>
  </div>`;

  const rows = app.querySelector('#rows');
  const note = app.querySelector('#company-note');
  let companyFreq = null; // Map localId -> frequency for the selected company

  const draw = () => {
    const q = homeFilters.q.trim().toLowerCase();
    let list = PROBLEMS.filter((p) => {
      const pr = prog[p.id];
      if (companyFreq && !companyFreq.has(p.id)) return false;
      if (homeFilters.diff !== 'All' && p.difficulty !== homeFilters.diff) return false;
      if (homeFilters.status === 'Solved' && !(pr && pr.solved)) return false;
      if (homeFilters.status === 'Unsolved' && pr && pr.solved) return false;
      return !q || p.title.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q));
    });
    if (companyFreq) list = list.slice().sort((a, b) => companyFreq.get(b.id) - companyFreq.get(a.id));
    else if (homeFilters.sort === 'asked') list = list.slice().sort((a, b) => b.companyCount - a.companyCount);
    const colAsked = app.querySelector('#col-asked');
    if (colAsked) colAsked.textContent = companyFreq ? `Frequency at ${homeFilters.company}` : 'Asked at';

    rows.innerHTML = list.length
      ? list
          .map((p) => {
            const pr = prog[p.id];
            const dot = pr && pr.solved ? '<span class="status-dot solved" title="Solved">✓</span>'
              : pr ? '<span class="status-dot tried" title="Attempted">◐</span>'
              : '<span class="status-dot none">○</span>';
            let asked = '';
            if (hasCompanies) {
              asked = companyFreq
                ? `<td>${freqBar(companyFreq.get(p.id))}</td>`
                : `<td class="muted">${p.companyCount ? `${p.companyCount} ${p.companyCount === 1 ? 'company' : 'companies'}` : '-'}</td>`;
            }
            return `<tr data-id="${p.id}"><td>${dot}</td><td class="title">${esc(p.title)}</td>
              <td><span class="diff ${p.difficulty}">${p.difficulty}</span></td>
              <td>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</td>
              ${asked}<td class="muted">${pr ? Math.round(pr.best * 100) + '%' : '-'}</td></tr>`;
          })
          .join('')
      : `<tr><td colspan="6" class="empty">No problems match these filters.</td></tr>`;
    rows.querySelectorAll('tr[data-id]').forEach((tr) => tr.addEventListener('click', () => (location.hash = '#/problem/' + tr.dataset.id)));
  };

  const applyCompany = async () => {
    const c = findCompany(homeFilters.company);
    if (!c) {
      companyFreq = null;
      note.innerHTML = '';
      draw();
      return;
    }
    homeFilters.company = c.name;
    const data = await getCompany(c.name, 'all');
    companyFreq = new Map();
    for (const row of data.problems) if (row.localId && !companyFreq.has(row.localId)) companyFreq.set(row.localId, row.frequency);
    note.innerHTML = `<p class="muted" style="margin:0 0 12px">Showing the ${companyFreq.size} problems you can solve here out of
      <b>${data.problems.length}</b> that ${esc(c.name)} has asked, most frequent first.
      <a href="${companyHref(c.name)}">See all ${esc(c.name)} questions →</a></p>`;
    draw();
  };

  app.querySelector('#q').addEventListener('input', (e) => {
    homeFilters.q = e.target.value;
    draw();
  });
  const companyInput = app.querySelector('#company');
  if (companyInput) {
    companyInput.addEventListener('input', () => {
      homeFilters.company = companyInput.value;
      if (findCompany(companyInput.value) || !companyInput.value.trim()) applyCompany();
    });
  }
  app.querySelectorAll('[data-filter]').forEach((g) =>
    g.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      homeFilters[g.dataset.filter] = b.dataset.v;
      g.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
      draw();
    })
  );
  if (hasCompanies && homeFilters.company) applyCompany();
  else draw();
  return () => {};
}

function freqBar(f) {
  return `<span class="freq" title="Frequency ${f} (out of 100)"><span class="freq-bar"><span style="width:${Math.max(3, f)}%"></span></span>${Math.round(f)}</span>`;
}

// ---------- practice ----------
async function renderPractice(id) {
  return mountWorkspace(app, id, {
    codeKey: (lang) => `code.${id}.${lang}`,
    onSubmit: (r, lang) => {
      recordPractice(id, r, lang);
      if (r.verdict === 'Accepted') toast('🎉 Accepted! Problem marked as solved.');
    },
  });
}

// ---------- companies ----------
const companiesFilters = { q: '', sort: 'total' };

function renderCompanies() {
  if (!COMPANIES || !COMPANIES.length) {
    app.innerHTML = `<div class="page"><h1>Companies</h1><p class="muted">No company data loaded. Run
      <code>npm run import-companies</code> and restart the server.</p></div>`;
    return () => {};
  }
  const src = META.companies || {};
  app.innerHTML = `<div class="page">
    <div class="hero"><div><h1>Companies</h1>
      <p>Interview questions reported for <b>${COMPANIES.length}</b> companies, from
      <a href="${esc(src.source)}" target="_blank" rel="noopener">leetcode-company-wise-problems</a>.
      Pick a company to see its questions sorted by how often they're asked. Problems marked <b>Solve here</b> run with hidden tests in this app.
      The rest link to LeetCode.</p></div></div>
    <div class="filters">
      <input type="search" id="cq" placeholder="Search companies…" value="${esc(companiesFilters.q)}">
      <div class="chip-group" id="csort">${[['total', 'Most questions'], ['local', 'Most solvable here'], ['recent', 'Active last 30 days'], ['name', 'A–Z']]
        .map(([v, l]) => `<button class="chip ${companiesFilters.sort === v ? 'active' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
    </div>
    <div class="company-grid" id="grid"></div>
  </div>`;
  const grid = app.querySelector('#grid');
  const draw = () => {
    const q = companiesFilters.q.trim().toLowerCase();
    const cmp = {
      total: (a, b) => b.total - a.total,
      local: (a, b) => b.local - a.local || b.total - a.total,
      recent: (a, b) => b.recent - a.recent || b.total - a.total,
      name: (a, b) => a.name.localeCompare(b.name),
    }[companiesFilters.sort];
    const list = COMPANIES.filter((c) => !q || c.name.toLowerCase().includes(q)).sort(cmp);
    grid.innerHTML = list.length
      ? list
          .map((c) => {
            const pct = (n) => (100 * n) / c.total;
            return `<a class="company-card" href="${companyHref(c.name)}">
              <div class="cname">${esc(c.name)}</div>
              <div class="cmeta">${c.total} question${c.total === 1 ? '' : 's'}${c.recent ? ` · ${c.recent} in last 30 days` : ''}</div>
              <div class="diffbar" title="${c.counts.Easy} easy, ${c.counts.Medium} medium, ${c.counts.Hard} hard">
                <span style="width:${pct(c.counts.Easy)}%;background:var(--easy)"></span><span style="width:${pct(c.counts.Medium)}%;background:var(--medium)"></span><span style="width:${pct(c.counts.Hard)}%;background:var(--hard)"></span></div>
              <div class="cmeta">${c.local ? `<span class="accent">${c.local} solvable here</span>` : '<span class="muted">LeetCode links only</span>'}</div></a>`;
          })
          .join('')
      : '<p class="muted">No companies match.</p>';
  };
  app.querySelector('#cq').addEventListener('input', (e) => {
    companiesFilters.q = e.target.value;
    draw();
  });
  app.querySelector('#csort').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    companiesFilters.sort = b.dataset.v;
    app.querySelectorAll('#csort .chip').forEach((c) => c.classList.toggle('active', c === b));
    draw();
  });
  draw();
  return () => {};
}

const companyView = { window: 'all', diff: 'All', localOnly: false, q: '', limit: 100 };
let companyViewName = null;

async function renderCompany(name) {
  if (companyViewName !== name) {
    Object.assign(companyView, { window: 'all', diff: 'All', localOnly: false, q: '', limit: 100 });
    companyViewName = name;
  }
  app.innerHTML = '<div class="page"><span class="spinner"></span> Loading…</div>';
  let data;
  try {
    data = await getCompany(name, companyView.window);
  } catch (e) {
    app.innerHTML = `<div class="page"><h2>Company not found</h2><p class="muted">${esc(e.message)}</p><a href="#/companies">← All companies</a></div>`;
    return () => {};
  }
  const prog = getProgress();
  const all = data.problems;
  const localIds = [...new Set(all.filter((r) => r.localId).map((r) => r.localId))];
  const solvedHere = localIds.filter((id) => prog[id] && prog[id].solved).length;
  const count = (d) => all.filter((r) => r.difficulty === d).length;

  app.innerHTML = `<div class="page">
    <a href="#/companies" class="muted">← All companies</a>
    <div class="hero" style="margin-top:10px">
      <div><h1>${esc(data.name)}</h1>
        <p>${all.length} questions (${data.windows.find((w) => w.id === data.window).label.toLowerCase()}), most frequent first.
        ${localIds.length ? `<b>${localIds.length}</b> can be solved here with hidden tests. You've solved ${solvedHere}.` : 'None of these are in this app yet, so they link to LeetCode.'}</p>
      </div>
      <div class="stats">
        <div class="stat"><div class="num" style="color:var(--easy)">${count('Easy')}</div><div class="lbl">Easy</div></div>
        <div class="stat"><div class="num" style="color:var(--medium)">${count('Medium')}</div><div class="lbl">Medium</div></div>
        <div class="stat"><div class="num" style="color:var(--hard)">${count('Hard')}</div><div class="lbl">Hard</div></div>
      </div>
    </div>
    <div class="filters">
      <div class="chip-group" id="win">${data.windows
        .filter((w) => w.count)
        .map((w) => `<button class="chip ${w.id === data.window ? 'active' : ''}" data-v="${w.id}">${esc(w.label)} <span class="muted">${w.count}</span></button>`)
        .join('')}</div>
      ${localIds.length ? `<button class="btn primary" id="mock" style="margin-left:auto">Start ${esc(data.name)} mock assessment</button>` : ''}
    </div>
    <div class="filters">
      <input type="search" id="pq" placeholder="Search questions or topics…" value="${esc(companyView.q)}">
      <div class="chip-group" id="cdiff">${['All', 'Easy', 'Medium', 'Hard'].map((d) => `<button class="chip ${companyView.diff === d ? 'active' : ''}" data-v="${d}">${d}</button>`).join('')}</div>
      <label class="toggle"><input type="checkbox" id="local-only" ${companyView.localOnly ? 'checked' : ''}> Only problems I can solve here</label>
    </div>
    <table class="ptable company-table">
      <thead><tr><th style="width:52px">#</th><th>Problem</th><th>Difficulty</th><th style="width:150px">Frequency</th><th>Topics</th><th style="width:150px"></th></tr></thead>
      <tbody id="crows"></tbody>
    </table>
    <div id="more" style="text-align:center;margin-top:14px"></div>
  </div>`;

  const rows = app.querySelector('#crows');
  const more = app.querySelector('#more');
  const draw = () => {
    const q = companyView.q.trim().toLowerCase();
    const list = all
      .map((r, i) => ({ ...r, rank: i + 1 }))
      .filter((r) => (companyView.diff === 'All' || r.difficulty === companyView.diff) && (!companyView.localOnly || r.localId))
      .filter((r) => !q || r.title.toLowerCase().includes(q) || r.topics.some((t) => t.toLowerCase().includes(q)));
    const shown = list.slice(0, companyView.limit);
    rows.innerHTML = shown.length
      ? shown
          .map((r) => {
            const pr = r.localId && prog[r.localId];
            const action = r.localId
              ? `<a class="btn small ${pr && pr.solved ? '' : 'primary'}" href="#/problem/${r.localId}" title="${r.similar ? 'A similar problem you can solve here' : 'Solve it here with hidden tests'}">${pr && pr.solved ? '✓ Solved' : r.similar ? 'Similar here' : 'Solve here'}</a>`
              : `<a class="btn small" href="${r.url}" target="_blank" rel="noopener">LeetCode ↗</a>`;
            return `<tr class="${r.localId ? 'local' : ''}"><td class="muted">${r.rank}</td>
              <td class="title">${r.localId ? `<a href="#/problem/${r.localId}">${esc(r.title)}</a>` : esc(r.title)}
                <a class="ext" href="${r.url}" target="_blank" rel="noopener" title="Open on LeetCode">↗</a></td>
              <td><span class="diff ${r.difficulty}">${r.difficulty}</span></td>
              <td>${freqBar(r.frequency)}</td>
              <td>${r.topics.slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}${r.topics.length > 3 ? `<span class="muted"> +${r.topics.length - 3}</span>` : ''}</td>
              <td style="text-align:right">${action}</td></tr>`;
          })
          .join('')
      : '<tr><td colspan="6" class="empty">No questions match these filters.</td></tr>';
    more.innerHTML = list.length > shown.length ? `<button class="btn" id="more-btn">Show more (${list.length - shown.length} left)</button>` : '';
    const btn = more.querySelector('#more-btn');
    if (btn) btn.addEventListener('click', () => {
      companyView.limit += 200;
      draw();
    });
  };

  app.querySelector('#win').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b || b.dataset.v === data.window) return;
    companyView.window = b.dataset.v;
    companyView.limit = 100;
    route();
  });
  app.querySelector('#cdiff').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    companyView.diff = b.dataset.v;
    app.querySelectorAll('#cdiff .chip').forEach((c) => c.classList.toggle('active', c === b));
    draw();
  });
  app.querySelector('#pq').addEventListener('input', (e) => {
    companyView.q = e.target.value;
    draw();
  });
  app.querySelector('#local-only').addEventListener('change', (e) => {
    companyView.localOnly = e.target.checked;
    draw();
  });
  const mock = app.querySelector('#mock');
  if (mock) {
    mock.addEventListener('click', () => {
      const s = store.get('assessmentSettings', { count: 3, minutes: 90, difficulty: 'Mixed' });
      s.company = data.name;
      store.set('assessmentSettings', s);
      location.hash = '#/assessment';
    });
  }
  draw();
  return () => {};
}

// ---------- mock assessment ----------
function activeAssessment() {
  const a = store.get('assessment', null);
  return a && !a.finishedAt ? a : null;
}

/**
 * Picks problem ids for an assessment. With a company, the pool is the problems that company has
 * asked that can be solved here, drawn at random weighted by how often the company asks them.
 */
async function pickProblems(count, difficulty, company) {
  let pool;
  if (company) {
    const data = await getCompany(company, 'all');
    const freq = new Map();
    for (const r of data.problems) if (r.localId && !freq.has(r.localId)) freq.set(r.localId, r.frequency);
    pool = PROBLEMS.filter((p) => freq.has(p.id)).map((p) => ({ p, w: freq.get(p.id) }));
  } else {
    pool = PROBLEMS.map((p) => ({ p, w: 1 }));
  }
  // Weighted random order (Efraimidis–Spirakis): sort by u^(1/w), largest first.
  pool = pool
    .map((x) => ({ p: x.p, key: Math.pow(Math.random(), 1 / Math.max(x.w, 0.01)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.p);
  let picked;
  if (difficulty === 'Mixed') {
    // Real OAs usually ramp up: easy first, hard last.
    const pattern = ['Easy', 'Medium', 'Hard', 'Medium', 'Easy'].slice(0, count);
    picked = [];
    for (const d of pattern) {
      const next = pool.find((p) => p.difficulty === d && !picked.includes(p)) || pool.find((p) => !picked.includes(p));
      if (next) picked.push(next);
    }
  } else {
    picked = pool.filter((p) => p.difficulty === difficulty).slice(0, count);
  }
  return picked.sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]).map((p) => p.id);
}

function renderAssessmentSetup() {
  const history = store.get('history', []);
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  PROBLEMS.forEach((p) => counts[p.difficulty]++);
  const s = store.get('assessmentSettings', { count: 3, minutes: 90, difficulty: 'Mixed' });

  app.innerHTML = `<div class="page">
    <div class="hero"><div><h1>Mock assessment</h1>
      <p>A timed test that simulates an online assessment: a few unseen problems, one clock, and scoring by the share of
      hidden test cases you pass.</p></div></div>
    <div class="setup-grid">
      <div class="card">
        <div class="field"><span class="lbl">Number of questions</span>
          <div class="chip-group" data-set="count" style="display:inline-flex">${[1, 2, 3, 4, 5].map((n) => `<button class="chip ${s.count === n ? 'active' : ''}" data-v="${n}">${n}</button>`).join('')}</div></div>
        <div class="field"><span class="lbl">Time limit</span>
          <div class="chip-group" data-set="minutes" style="display:inline-flex">${[30, 45, 60, 90, 120].map((n) => `<button class="chip ${s.minutes === n ? 'active' : ''}" data-v="${n}">${n} min</button>`).join('')}</div></div>
        <div class="field"><span class="lbl">Difficulty</span>
          <div class="chip-group" data-set="difficulty" style="display:inline-flex">${['Mixed', 'Easy', 'Medium', 'Hard'].map((d) => `<button class="chip ${s.difficulty === d ? 'active' : ''}" data-v="${d}">${d}</button>`).join('')}</div>
          <div class="help">Mixed ramps from easy to hard. Available: ${counts.Easy} easy, ${counts.Medium} medium, ${counts.Hard} hard.</div></div>
        ${COMPANIES && COMPANIES.length ? `<div class="field"><span class="lbl">Company <span class="muted" style="font-weight:400">(optional)</span></span>
          ${companyPicker('a-company', s.company || '', 'Any company')}
          <div class="help" id="company-help">Leave empty to draw from all problems. With a company, questions it asks more often come up more often.</div></div>` : ''}
        <button class="btn primary big" id="start">Start assessment →</button>
      </div>
      <div class="card">
        <h3 style="margin-top:0">How it works</h3>
        <ul class="rules">
          <li>The timer starts immediately and keeps running if you leave the page.</li>
          <li>Every question is scored by the share of test cases your best submission passes. Partial credit counts.</li>
          <li>You can submit as often as you like. Only your best submission per question counts.</li>
          <li>Hidden tests include large inputs, so efficiency matters.</li>
          <li>Leaving the tab is recorded, as a proctored test would.</li>
          <li>When time runs out, the test ends and your best submissions are scored.</li>
        </ul>
      </div>
    </div>
    <h2 style="margin-top:36px">Past assessments</h2>
    <div class="card">${
      history.length
        ? history
            .map((h) => `<div class="history-row"><div><a href="#/assessment/report/${h.id}"><b>${new Date(h.startedAt).toLocaleString()}</b></a>
              <span class="muted">${h.company ? ` · ${esc(h.company)}` : ''} · ${h.problemIds.length} questions · ${fmtDuration(h.durationMs)}</span></div>
              <div><b>${scoreOf(h)}%</b></div></div>`)
            .join('')
        : '<p class="muted" style="margin:0">No assessments yet.</p>'
    }</div>
  </div>`;

  app.querySelectorAll('[data-set]').forEach((g) =>
    g.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      const key = g.dataset.set;
      s[key] = key === 'difficulty' ? b.dataset.v : Number(b.dataset.v);
      store.set('assessmentSettings', s);
      g.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
    })
  );
  const companyInput = app.querySelector('#a-company');
  const companyHelp = app.querySelector('#company-help');
  const showCompanyHelp = () => {
    const c = findCompany(companyInput.value);
    companyHelp.innerHTML = c
      ? `${esc(c.name)} has <b>${c.local}</b> question(s) you can solve here.`
      : companyInput.value.trim()
        ? 'No company with that name.'
        : 'Leave empty to draw from all problems. With a company, questions it asks more often come up more often.';
  };
  if (companyInput) {
    companyInput.addEventListener('input', () => {
      const c = findCompany(companyInput.value);
      s.company = c ? c.name : '';
      store.set('assessmentSettings', s);
      showCompanyHelp();
    });
    if (s.company) showCompanyHelp();
  }
  app.querySelector('#start').addEventListener('click', async () => {
    const company = companyInput && findCompany(companyInput.value) ? findCompany(companyInput.value).name : '';
    if (companyInput && companyInput.value.trim() && !company) return toast('Pick a company from the list, or leave it empty.');
    const ids = await pickProblems(s.count, s.difficulty, company);
    if (!ids.length) return toast(company ? `No ${s.difficulty === 'Mixed' ? '' : s.difficulty.toLowerCase() + ' '}${company} problems are available here yet.` : 'No problems match that difficulty.');
    const what = `${s.difficulty === 'Mixed' ? '' : s.difficulty.toLowerCase() + ' '}${company ? esc(company) + ' ' : ''}problem(s)`;
    const note = ids.length < s.count ? `<br>Only ${ids.length} ${what} are available, so the test has ${ids.length}.` : '';
    if (!(await confirmModal(`Start the ${company ? esc(company) + ' ' : ''}assessment?`, `${ids.length} question(s), ${s.minutes} minutes. The timer starts as soon as you confirm.${note}`, 'Start'))) return;
    const now = Date.now();
    store.set('assessment', {
      id: now.toString(36),
      problemIds: ids,
      startedAt: now,
      durationMs: s.minutes * 60000,
      endsAt: now + s.minutes * 60000,
      scores: {},
      tabSwitches: 0,
      company: company || null,
      finishedAt: null,
    });
    location.hash = '#/assessment/q/1';
  });
  return () => {};
}

function scoreOf(a) {
  if (!a.problemIds.length) return 0;
  const sum = a.problemIds.reduce((acc, id) => {
    const sc = a.scores[id];
    return acc + (sc && sc.total ? sc.passed / sc.total : 0);
  }, 0);
  return Math.round((100 * sum) / a.problemIds.length);
}

function finishAssessment(reason) {
  const a = activeAssessment();
  if (!a) return;
  a.finishedAt = Math.min(Date.now(), a.endsAt);
  a.endReason = reason;
  const history = store.get('history', []);
  history.unshift(a);
  store.set('history', history.slice(0, 30));
  store.remove('assessment');
  // Free the per-assessment code drafts.
  Object.keys(localStorage)
    .filter((k) => k.startsWith(`oa.code.a.${a.id}.`))
    .forEach((k) => localStorage.removeItem(k));
  if (reason === 'timeout') toast("⏰ Time's up! Your assessment has been submitted.", 4000);
  location.hash = '#/assessment/report/' + a.id;
}

async function renderAssessmentQuestion(n) {
  const a = activeAssessment();
  if (!a) {
    location.hash = '#/assessment';
    return () => {};
  }
  const idx = Math.min(Math.max(1, n), a.problemIds.length) - 1;
  const pid = a.problemIds[idx];
  const cleanup = await mountWorkspace(app, pid, {
    kicker: `Question ${idx + 1} of ${a.problemIds.length}`,
    codeKey: (lang) => `code.a.${a.id}.${pid}.${lang}`,
    canSave: () => !!activeAssessment(),
    onSubmit: (r, lang) => {
      const cur = activeAssessment();
      if (!cur) return;
      const prev = cur.scores[pid] || { passed: 0, total: r.total, submissions: 0 };
      prev.submissions += 1;
      prev.total = r.total;
      if (r.passed >= prev.passed) {
        prev.passed = r.passed;
        prev.lang = lang;
        prev.verdict = r.verdict;
      }
      cur.scores[pid] = prev;
      store.set('assessment', cur);
      drawAssessmentBar();
      if (r.verdict === 'Accepted') toast(`✓ Question ${idx + 1} fully solved`);
    },
  });
  return cleanup;
}

function renderReport(id) {
  const a = store.get('history', []).find((h) => h.id === id);
  if (!a) {
    app.innerHTML = '<div class="page"><h2>Report not found</h2><a href="#/assessment">← Back</a></div>';
    return () => {};
  }
  const score = scoreOf(a);
  const used = a.finishedAt - a.startedAt;
  const rows = a.problemIds
    .map((pid, i) => {
      const p = problemSummary(pid) || { title: pid, difficulty: '' };
      const sc = a.scores[pid];
      const pct = sc && sc.total ? Math.round((100 * sc.passed) / sc.total) : 0;
      const langName = sc && sc.lang ? (META.languages.find((l) => l.id === sc.lang) || {}).name : '-';
      return `<tr><td>Q${i + 1}</td><td><a href="#/problem/${pid}">${esc(p.title)}</a></td>
        <td><span class="diff ${p.difficulty}">${p.difficulty}</span></td>
        <td>${sc ? `${sc.passed}/${sc.total}` : '<span class="muted">not submitted</span>'}</td>
        <td><b class="${pct === 100 ? 'v ok' : pct > 0 ? 'v warn' : 'v bad'}" style="font-size:14px">${pct}%</b></td>
        <td class="muted">${esc(langName)}</td><td class="muted">${sc ? sc.submissions : 0}</td></tr>`;
    })
    .join('');
  const color = score >= 80 ? 'var(--ok)' : score >= 50 ? 'var(--warn)' : 'var(--bad)';
  app.innerHTML = `<div class="page">
    <div class="hero"><div><h1>Assessment report</h1>
      <p>${a.company ? `<a href="${companyHref(a.company)}">${esc(a.company)}</a> · ` : ''}${new Date(a.startedAt).toLocaleString()} · ${a.endReason === 'timeout' ? 'ended when time ran out' : 'submitted early'}</p></div></div>
    <div class="setup-grid" style="margin-bottom:20px">
      <div class="card" style="display:flex;align-items:center;gap:24px">
        <div class="report-score" style="color:${color}">${score}%</div>
        <div class="muted">Overall score<br>average share of test cases passed per question</div>
      </div>
      <div class="card">
        <div class="history-row"><span class="muted">Time used</span><b>${fmtClock(used)} / ${fmtClock(a.durationMs)}</b></div>
        <div class="history-row"><span class="muted">Fully solved</span><b>${a.problemIds.filter((pid) => a.scores[pid] && a.scores[pid].verdict === 'Accepted').length} / ${a.problemIds.length}</b></div>
        <div class="history-row"><span class="muted">Times you left the tab</span><b>${a.tabSwitches || 0}</b></div>
      </div>
    </div>
    <table class="ptable report-table">
      <thead><tr><th>#</th><th>Problem</th><th>Difficulty</th><th>Tests passed</th><th>Score</th><th>Language</th><th>Submissions</th></tr></thead>
      <tbody>${rows}</tbody></table>
    <p class="muted" style="margin-top:16px">Click a problem to keep working on it in practice mode.</p>
    <div style="display:flex;gap:10px;margin-top:20px">
      <a class="btn primary" href="#/assessment">New assessment</a><a class="btn" href="#/">Back to problems</a></div>
  </div>`;
  return () => {};
}

// ---------- top bar (timer, question tabs) ----------
function drawAssessmentBar() {
  const a = activeAssessment();
  if (!a) {
    topbarRight.innerHTML = '';
    return;
  }
  const inTest = location.hash.startsWith('#/assessment/q/');
  const current = inTest ? Number(location.hash.split('/').pop()) : 0;
  const tabs = a.problemIds
    .map((pid, i) => {
      const sc = a.scores[pid];
      const cls = sc ? (sc.passed === sc.total ? 'full' : sc.passed > 0 ? 'partial' : '') : '';
      return `<button class="qtab ${cls} ${current === i + 1 ? 'active' : ''}" data-q="${i + 1}" title="${esc((problemSummary(pid) || {}).title || '')}">Q${i + 1}</button>`;
    })
    .join('');
  topbarRight.innerHTML = `${inTest ? `<div class="qtabs">${tabs}</div>` : '<a class="btn" href="#/assessment">Resume test</a>'}
    <span class="timer" id="timer" title="Time remaining">${fmtClock(a.endsAt - Date.now())}</span>
    ${inTest ? '<button class="btn danger" id="finish">Finish test</button>' : ''}`;
  topbarRight.querySelectorAll('.qtab').forEach((b) => b.addEventListener('click', () => (location.hash = '#/assessment/q/' + b.dataset.q)));
  const fin = topbarRight.querySelector('#finish');
  if (fin) {
    fin.addEventListener('click', async () => {
      const unsubmitted = a.problemIds.filter((pid) => !a.scores[pid]).length;
      const warn = unsubmitted ? `<br><b>${unsubmitted} question(s) have no submission</b> and will score 0. Code you only ran is not scored.` : '';
      if (await confirmModal('Finish the test?', `You can't change your answers after finishing.${warn}`, 'Finish test', true)) finishAssessment('manual');
    });
  }
  tickTimer();
}

function tickTimer() {
  const a = activeAssessment();
  if (!a) return;
  const left = a.endsAt - Date.now();
  if (left <= 0) {
    finishAssessment('timeout');
    return;
  }
  const el = document.getElementById('timer');
  if (el) {
    el.textContent = fmtClock(left);
    el.classList.toggle('low', left <= 10 * 60000 && left > 2 * 60000);
    el.classList.toggle('critical', left <= 2 * 60000);
  }
}
setInterval(tickTimer, 1000);

document.addEventListener('visibilitychange', () => {
  const a = activeAssessment();
  if (a && document.hidden && location.hash.startsWith('#/assessment/q/')) {
    a.tabSwitches = (a.tabSwitches || 0) + 1;
    store.set('assessment', a);
  }
});

// ---------- router ----------
let cleanupView = () => {};
let renderToken = 0;

async function route() {
  const token = ++renderToken;
  try {
    cleanupView();
  } catch {
    /* ignore */
  }
  cleanupView = () => {};
  const hash = location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);

  document.querySelectorAll('#topnav a').forEach((a) =>
    a.classList.toggle('active', ({ assessment: 'assessment', companies: 'companies', company: 'companies' }[parts[0]] || 'home') === a.dataset.nav)
  );
  drawAssessmentBar();

  let cleanup;
  if (parts[0] === 'problem' && parts[1]) {
    document.title = `${(problemSummary(parts[1]) || {}).title || 'Problem'} · OA Simulator`;
    cleanup = await renderPractice(parts[1]);
  } else if (parts[0] === 'companies') {
    document.title = 'Companies · OA Simulator';
    cleanup = renderCompanies();
  } else if (parts[0] === 'company' && parts[1]) {
    const name = decodeURIComponent(parts.slice(1).join('/'));
    document.title = `${name} questions · OA Simulator`;
    cleanup = await renderCompany(name);
  } else if (parts[0] === 'assessment' && parts[1] === 'q') {
    document.title = 'Assessment in progress · OA Simulator';
    cleanup = await renderAssessmentQuestion(Number(parts[2]) || 1);
  } else if (parts[0] === 'assessment' && parts[1] === 'report') {
    document.title = 'Assessment report · OA Simulator';
    cleanup = renderReport(parts[2]);
  } else if (parts[0] === 'assessment') {
    if (activeAssessment()) {
      location.hash = '#/assessment/q/1';
      return;
    }
    document.title = 'Mock assessment · OA Simulator';
    cleanup = renderAssessmentSetup();
  } else {
    document.title = 'OA Simulator · Coding Practice';
    cleanup = renderHome();
  }
  // If the user navigated again while this view was loading, tear it down right away.
  if (token !== renderToken) cleanup && cleanup();
  else cleanupView = cleanup || (() => {});
}

window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', () => cleanupView());

(async function init() {
  try {
    [META, PROBLEMS, COMPANIES] = await Promise.all([api('/api/meta'), api('/api/problems'), api('/api/companies').catch(() => [])]);
  } catch (e) {
    app.innerHTML = `<div class="page"><h2>Can't reach the server</h2><p class="muted">${esc(e.message)}. Is <code>npm start</code> running?</p></div>`;
    return;
  }
  // An assessment that expired while the app was closed is finished now.
  const a = store.get('assessment', null);
  if (a && !a.finishedAt && Date.now() >= a.endsAt) {
    finishAssessment('timeout');
    return;
  }
  route();
})();
