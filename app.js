/* Heron Student Data Warehouse console prototype — all data below is synthetic and generated in the browser. */
(function () {
  'use strict';

  // ---------- deterministic PRNG so the demo looks the same on every load ----------
  let seed = 20261223;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const pad = (n, w) => String(n).padStart(w, '0');
  const fmt = (n) => n.toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- synthetic reference data ----------
  const FIRST = ['Avery','Jordan','Riley','Morgan','Casey','Quinn','Harper','Rowan','Emerson','Skyler','Dakota','Reese','Finley','Sage','Parker','Elliot','Hayden','Kendall','Logan','Marley','Bailey','Cameron','Drew','Jamie','Kai','Lane','Micah','Noel','Oakley','Peyton'];
  const LAST = ['Sampleton','Placeholder','Example','Demodata','Mockwell','Testford','Synthetica','Fauxley','Illustra','Prototypo','Modelby','Draftman','Sketchly','Notional','Fictional'];
  const SCHOOLS = [
    { id: 'SCH-01', name: 'Heron Virtual Academy', type: 'Virtual charter' },
    { id: 'SCH-02', name: 'Heron Preparatory Online', type: 'Virtual charter' },
    { id: 'SCH-03', name: 'HILL Learning Lab – Upstate', type: 'Learning center' },
    { id: 'SCH-04', name: 'HILL Learning Lab – Midlands', type: 'Learning center' },
    { id: 'SCH-05', name: 'HILL Learning Lab – Lowcountry', type: 'Learning center' },
    { id: 'SCH-06', name: 'HILL Learning Lab – Pee Dee', type: 'Learning center' }
  ];
  const GRADES = ['KG','01','02','03','04','05','06','07','08','09','10','11','12'];

  const students = [];
  for (let i = 1; i <= 6014; i++) {
    const school = SCHOOLS[Math.floor(rnd() * SCHOOLS.length)];
    const g = GRADES[Math.floor(rnd() * GRADES.length)];
    const yr = 2025 - GRADES.indexOf(g) - 5;
    students.push({
      student_key: 'S-' + pad(i, 6),
      first_name: pick(FIRST), last_name: pick(LAST),
      dob: yr + '-' + pad(1 + Math.floor(rnd() * 12), 2) + '-' + pad(1 + Math.floor(rnd() * 28), 2),
      address: (100 + Math.floor(rnd() * 8900)) + ' Sample ' + pick(['St','Ave','Rd','Ln']) + ', ' + pick(['Greenville','Columbia','Charleston','Florence','Rock Hill','Spartanburg']) + ', SC',
      grade: g, school_id: school.id, school: school.name,
      status: rnd() < 0.965 ? 'Active' : 'Withdrawn',
      entry_date: '2026-08-' + pad(10 + Math.floor(rnd() * 12), 2)
    });
  }

  // ---------- tabs ----------
  const tabs = Array.from(document.querySelectorAll('.tab'));
  function activate(name, focus) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById('panel-' + t.dataset.tab).hidden = !on;
      if (on && focus) t.focus();
    });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); activate(tabs[j].dataset.tab, true); }
    });
  });
  document.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => { activate(b.dataset.goto, true); window.scrollTo({ top: 0 }); }));
  const initial = (location.hash || '').replace('#', '');
  if (tabs.some((t) => t.dataset.tab === initial)) activate(initial);

  // ---------- pipeline run history ----------
  const runs = [];
  const base = { students: 6014, enrollments: 9482, schools: 6, terms: 24 };
  for (let d = 0; d < 14; d++) {
    const day = 22 - d;
    const date = day > 0 ? '2026-12-' + pad(day, 2) : '2026-11-' + pad(30 + day, 2);
    const drift = Math.round((rnd() - 0.5) * 30);
    const failed = date === '2026-12-17';
    runs.push({
      id: 'run-' + date.replace(/-/g, '') + '-0215',
      night: date, started: '02:15:0' + Math.floor(rnd() * 9) + ' ET',
      duration: failed ? '00:41' : '0' + (2 + Math.floor(rnd() * 2)) + ':' + pad(Math.floor(rnd() * 60), 2),
      rows: failed ? 2291 : base.students + base.enrollments + drift + d * -3,
      files: failed ? '3 / 4' : '4 / 4',
      schema: failed ? 'n/a' : 'match',
      status: failed ? 'QUARANTINED' : 'SUCCESS',
      reason: failed ? 'enrollments.txt missing from drop' : ''
    });
  }
  function statusPill(s) {
    const cls = s === 'SUCCESS' ? 'ok' : s === 'QUARANTINED' || s === 'FAILED' ? 'bad' : s === 'SUCCESS (WARN)' ? 'warn' : 'info';
    return '<span class="pill ' + cls + '">' + esc(s) + '</span>';
  }
  const runsBody = document.querySelector('#runs-table tbody');
  function renderRuns() {
    runsBody.innerHTML = runs.map((r, i) => '<tr>' +
      '<td class="mono">' + r.id + '</td><td class="mono">' + r.night + '</td><td class="mono">' + r.started + '</td><td class="mono">' + r.duration + '</td>' +
      '<td class="num mono">' + fmt(r.rows) + '</td><td class="mono">' + r.files + '</td><td>' + (r.schema === 'match' ? '<span class="pill ok">match</span>' : r.schema === 'additive' ? '<span class="pill warn">additive</span>' : r.schema === 'breaking' ? '<span class="pill bad">breaking</span>' : '<span class="pill neutral">' + esc(r.schema) + '</span>') + '</td>' +
      '<td>' + statusPill(r.status) + (r.reason ? '<div class="small-text muted">' + esc(r.reason) + '</div>' : '') + '</td>' +
      '<td>' + (r.status === 'QUARANTINED' ? '<button class="btn tiny" data-replay="' + i + '">Replay night</button>' : '<span class="muted small-text">&mdash;</span>') + '</td></tr>').join('');
  }
  renderRuns();

  // manifest
  function manifestRows(kind) {
    const rows = [
      ['students_20261222.txt', 6014, '+0.2%', 'a91f3c02', 'ok'],
      ['enrollments_20261222.txt', 9482, '+0.3%', 'c07d55e1', 'ok'],
      ['schools_20261222.txt', 6, '0.0%', '5be2a910', 'ok'],
      ['terms_20261222.txt', 24, '0.0%', '19cc7f4a', 'ok']
    ];
    if (kind === 'quarantined') rows[1] = ['enrollments_20261217.txt', 0, 'missing', '—', 'bad'];
    return rows.map((r) => '<tr><td class="mono">' + r[0] + '</td><td class="num mono">' + fmt(r[1]) + '</td><td class="num mono">' + r[2] + '</td><td class="mono">' + r[3] + '</td><td>' + (r[4] === 'ok' ? '<span class="pill ok">passed</span>' : '<span class="pill bad">missing</span>') + '</td></tr>').join('');
  }
  const manifestBody = document.querySelector('#manifest-table tbody');
  manifestBody.innerHTML = manifestRows('good');

  const alerts = [
    { cls: 'ok', when: '2026-12-22 02:18 ET', text: 'Nightly load succeeded: 15,526 rows published to Silver. No action needed.' },
    { cls: 'ok', when: '2026-12-18 09:42 ET', text: 'Replay of 2026-12-17 completed from re-sent CIE file. History backfilled; alert closed.' },
    { cls: 'bad', when: '2026-12-17 03:30 ET', text: 'ALERT to Heron contacts: load skipped. enrollments_20261217.txt not received by 03:30 ET cutoff. Silver unchanged; last good data (2026-12-16) remains current.' }
  ];
  const alertList = document.getElementById('alert-list');
  function renderAlerts() { alertList.innerHTML = alerts.map((a) => '<li class="' + a.cls + '"><span class="when">' + a.when + '</span>' + esc(a.text) + '</li>').join(''); }
  renderAlerts();

  runsBody.addEventListener('click', (e) => {
    const b = e.target.closest('[data-replay]');
    if (!b) return;
    const r = runs[+b.dataset.replay];
    r.status = 'SUCCESS'; r.files = '4 / 4'; r.schema = 'match'; r.rows = base.students + base.enrollments - 12; r.reason = 'replayed from re-sent file';
    alerts.unshift({ cls: 'ok', when: 'simulated now', text: 'Replay of ' + (r.night === 'simulated' ? 'simulated night' : r.night) + ' completed from archived/re-sent files. Result identical to a normal run (idempotent).' });
    renderRuns(); renderAlerts();
    manifestBody.innerHTML = manifestRows('good');
    document.getElementById('manifest-night').textContent = 'latest good night';
  });

  // ---------- simulation ----------
  const scenarios = {
    normal: { label: 'Normal night' }, empty: { label: 'Empty students file' }, truncated: { label: 'Incomplete file' },
    drift: { label: 'Changed layout' }, missing: { label: 'Missing file' }, additive: { label: 'Additive change' }
  };
  const stepsEl = document.getElementById('sim-steps');
  const logEl = document.getElementById('sim-log');
  const runBtn = document.getElementById('run-sim');
  const retryBtn = document.getElementById('retry-sim');

  function plan(kind) {
    const s = [];
    const log = [];
    const L = (t, c) => log.push({ t, c });
    L('02:15:01 [scheduler] nightly workflow started (run-' + (kind === 'retry' ? 'retry' : 'sim') + ')');
    L('02:15:04 [sftp] listing landing zone: 4 expected files');
    if (kind === 'missing') {
      s.push(['pass', 'Connect & list drop', 'SFTP key accepted; 3 of 4 files present']);
      s.push(['fail', 'Manifest check', 'enrollments_<date>.txt not found by cutoff']);
      L('03:30:00 [manifest] ERROR enrollments file missing at cutoff', 'err');
    } else {
      s.push(['pass', 'Connect & list drop', 'SFTP key accepted; 4 of 4 files present']);
      s.push(['pass', 'Manifest check', 'students, enrollments, schools, terms all present']);
      L('02:15:06 [manifest] 4/4 files present; copied to archive bucket (versioned)', 'ok');
    }
    if (kind === 'empty') {
      s.push(['fail', 'Row-count & emptiness check', 'students file has header only (0 data rows)']);
      L('02:15:09 [validate] ERROR students file: 0 data rows (prior good night: 6,014)', 'err');
    } else if (kind === 'truncated') {
      s.push(['fail', 'Row-count & emptiness check', 'students file has 2,285 rows, 38% of prior 6,014 (tolerance −5%)']);
      L('02:15:09 [validate] ERROR students row count 2,285 vs prior 6,014 (−62%)', 'err');
    } else if (kind !== 'missing') {
      s.push(['pass', 'Row-count & emptiness check', 'students 6,021 · enrollments 9,497 · all within ±5% of prior night']);
      L('02:15:09 [validate] row counts within tolerance', 'ok');
    }
    if (kind === 'drift') {
      s.push(['fail', 'Schema drift check', 'students header: "DOB" renamed to "BIRTH_DATE"; unknown column "PREF_NAME" position changed']);
      L('02:15:11 [schema] ERROR header hash 77b0e2aa != registered a91f3c02 (breaking change)', 'err');
    } else if (kind === 'additive') {
      s.push(['warn', 'Schema drift check', 'new optional column "PREF_NAME" appended; registered columns unchanged → load continues, column staged']);
      L('02:15:11 [schema] WARN additive column PREF_NAME detected; continuing, flagged for review', 'wrn');
    } else if (kind !== 'missing' && kind !== 'empty' && kind !== 'truncated') {
      s.push(['pass', 'Schema drift check', 'header hash matches registered schema for all files']);
      L('02:15:11 [schema] header hashes match', 'ok');
    }
    const failed = ['empty', 'truncated', 'drift', 'missing'].includes(kind);
    if (failed) {
      s.push(['pass', 'Protect published data', 'Silver tables untouched; last good night remains current']);
      s.push(['fail', 'Quarantine & alert', 'Files moved to quarantine prefix; alert sent to Heron contacts']);
      L('02:15:12 [publish] SKIPPED — staging discarded, curated tables unchanged', 'wrn');
      L('02:15:13 [alert] sent to heron-data-alerts (named contacts)', 'err');
      L('02:15:13 [audit] run recorded as QUARANTINED in ops.load_runs', 'wrn');
    } else {
      s.push(['pass', 'Bronze load', 'Raw rows appended with file name, load date, row hash']);
      s.push(['pass', 'Dedupe & type', 'Duplicate keys resolved by latest extract; types cast; invalid rows logged (0 rejected)']);
      s.push(['pass', 'Silver SCD2 merge (atomic)', 'Changed students closed and re-versioned; new enrollments added']);
      s.push(['pass', 'Gold refresh & run record', 'Marts rebuilt; run recorded as ' + (kind === 'additive' ? 'SUCCESS (WARN)' : 'SUCCESS')]);
      L('02:15:40 [bronze] loaded raw_powerschool.* ', 'ok');
      L('02:16:52 [silver] MERGE committed in one transaction', 'ok');
      L('02:17:31 [gold] marts refreshed', 'ok');
      L('02:17:33 [audit] run recorded as ' + (kind === 'additive' ? 'SUCCESS (WARN)' : 'SUCCESS'), 'ok');
    }
    return { s, log, failed };
  }

  function renderPlan(p, upto, kind) {
    let html = p.s.slice(0, upto).map((st) => '<div class="step ' + st[0] + '"><span class="ico" aria-hidden="true">' + (st[0] === 'pass' ? '&#10003;' : st[0] === 'warn' ? '!' : '&#10005;') + '</span><div><div class="name">' + esc(st[1]) + '</div><div class="detail">' + esc(st[2]) + '</div></div><span class="pill ' + (st[0] === 'pass' ? 'ok' : st[0] === 'warn' ? 'warn' : 'bad') + '">' + (st[0] === 'pass' ? 'pass' : st[0]) + '</span></div>').join('');
    if (upto >= p.s.length) {
      if (p.failed) html += '<div class="outcome bad"><strong>Load quarantined.</strong> Good data was not overwritten and Heron\'s named contacts were alerted. Fix the source (or approve the schema change), then use <em>Retry after fix</em>.</div>';
      else if (kind === 'additive') html += '<div class="outcome warn"><strong>Loaded with a warning.</strong> The new optional column was staged in Bronze and flagged for review; existing columns loaded normally. Nothing downstream broke.</div>';
      else html += '<div class="outcome ok"><strong>Nightly load succeeded.</strong> 15,518 rows published; Silver history updated; run recorded.</div>';
    }
    stepsEl.innerHTML = html;
    logEl.innerHTML = p.log.slice(0, Math.ceil(p.log.length * upto / p.s.length)).map((l) => '<span class="' + (l.c || '') + '">' + esc(l.t) + '</span>').join('\n');
  }

  function runSim(kind, isRetry) {
    const p = plan(kind);
    runBtn.disabled = true; retryBtn.disabled = true;
    let i = 0;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      i++;
      renderPlan(p, i, kind);
      if (i < p.s.length) { setTimeout(tick, reduce ? 0 : 380); return; }
      runBtn.disabled = false;
      const today = isRetry ? 'retry' : 'sim';
      runs.unshift({
        id: 'run-simulated-' + today, night: 'simulated', started: '02:15:01 ET', duration: p.failed ? '00:12' : '02:32',
        rows: p.failed ? 0 : 15518, files: kind === 'missing' ? '3 / 4' : '4 / 4',
        schema: kind === 'drift' ? 'breaking' : kind === 'additive' ? 'additive' : kind === 'missing' ? 'n/a' : 'match',
        status: p.failed ? 'QUARANTINED' : kind === 'additive' ? 'SUCCESS (WARN)' : 'SUCCESS',
        reason: p.failed ? scenarios[kind].label.toLowerCase() : isRetry ? 'retry after fix' : 'simulated'
      });
      if (runs.length > 18) runs.pop();
      renderRuns();
      if (p.failed) {
        retryBtn.disabled = false;
        alerts.unshift({ cls: 'bad', when: 'simulated now', text: 'ALERT to Heron contacts: simulated load quarantined (' + scenarios[kind].label.toLowerCase() + '). Silver unchanged.' });
      } else {
        alerts.unshift({ cls: kind === 'additive' ? 'warn' : 'ok', when: 'simulated now', text: isRetry ? 'Retry after fix succeeded; quarantined night loaded and recorded.' : 'Simulated nightly load ' + (kind === 'additive' ? 'succeeded with additive-schema warning.' : 'succeeded.') });
      }
      renderAlerts();
    };
    tick();
  }
  runBtn.addEventListener('click', () => runSim(document.querySelector('input[name="scenario"]:checked').value, false));
  retryBtn.addEventListener('click', () => runSim('normal', true));

  // ---------- roles & masking ----------
  const ROLES = {
    analyst: { label: 'data_analyst (masked)', direct: 'masked', quasi: 'visible' },
    registrar: { label: 'registrar_staff (authorized view)', direct: 'visible', quasi: 'visible' },
    admin: { label: 'dw_admin (Heron IT)', direct: 'visible', quasi: 'visible' },
    pipeline: { label: 'svc-nightly-loader (service)', direct: 'write-only', quasi: 'write-only' },
    bi: { label: 'bi_reporting (Gold only)', direct: 'none', quasi: 'aggregated' }
  };
  let role = 'analyst';
  const roleSelects = [document.getElementById('role-select-wh'), document.getElementById('role-select-sec')];
  roleSelects.forEach((sel) => {
    sel.innerHTML = Object.keys(ROLES).map((k) => '<option value="' + k + '">' + ROLES[k].label + '</option>').join('');
    sel.value = role;
    sel.addEventListener('change', () => setRole(sel.value));
  });
  function setRole(r) {
    role = r;
    roleSelects.forEach((s) => { s.value = r; });
    document.getElementById('role-label').textContent = ROLES[r].label;
    renderMask();
    audit.unshift({ t: nowT(), text: 'IAM role context switched to ' + ROLES[r].label + ' (console preview)', cls: '' });
    renderAudit();
    if (lastResult) runQuery();
  }
  function maskName(n) { return n[0] + '***'; }
  function renderMask() {
    const body = document.querySelector('#mask-table tbody');
    const r = ROLES[role];
    const note = document.getElementById('mask-note');
    if (r.direct === 'none' || r.direct === 'write-only') {
      body.innerHTML = '<tr><td colspan="7" class="muted">Access denied for <span class="mono">' + esc(r.label) + '</span>: this principal has no read permission on curated_student direct identifiers.' + (r.direct === 'write-only' ? ' The loader writes through staging and cannot query PII tables interactively.' : ' BI reporting reads aggregated Gold marts only.') + '</td></tr>';
      note.textContent = 'Denied reads are written to the audit log.';
    } else {
      body.innerHTML = students.slice(0, 6).map((s) => {
        const m = r.direct === 'masked';
        return '<tr><td class="mono">' + s.student_key + '</td><td>' + (m ? maskName(s.first_name) : esc(s.first_name)) + '</td><td>' + (m ? maskName(s.last_name) : esc(s.last_name)) + '</td><td class="mono">' + (m ? s.dob.slice(0, 4) + '-**-**' : s.dob) + '</td><td>' + (m ? '*** (masked)' : esc(s.address)) + '</td><td class="mono">' + s.grade + '</td><td>' + esc(s.school) + '</td></tr>';
      }).join('');
      note.textContent = r.direct === 'masked' ? 'Analysts see masked names, a year-only birth date, and no address (BigQuery policy tags + dynamic data masking). Counts and trends are unaffected.' : 'Named staff with a documented need see direct identifiers through an authorized view; each read is logged.';
    }
  }

  const audit = [];
  function nowT() { const d = new Date(); return d.toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/New_York' }) + ' ET'; }
  [
    ['02:17:33 ET', 'svc-nightly-loader@heron-student-dw · bigquery.tables.update · curated_student_history · OK', ''],
    ['02:15:06 ET', 'svc-nightly-loader@heron-student-dw · storage.objects.create · gs://heron-dw-archive/2026-12-22/ · OK', ''],
    ['01:58:12 ET', 'cie-sftp-drop · publickey auth accepted · key fingerprint SHA256:k3…9Q (rotated 2026-12-01)', ''],
    ['16:41:20 ET', 'analyst.group@heron · bigquery.jobs.create · SELECT on curated_student · PII columns returned MASKED', 'mask'],
    ['15:03:44 ET', 'bi-reporting@heron-student-dw · bigquery.tables.getData · curated_student · PERMISSION_DENIED', 'deny'],
    ['11:22:09 ET', 'dw-admin@heron · setIamPolicy reviewed · no changes', ''],
    ['09:14:55 ET', 'registrar.staff@heron · bigquery.jobs.create · authorized view v_student_directory · OK', '']
  ].forEach((a) => audit.push({ t: a[0], text: a[1], cls: a[2] }));
  const auditEl = document.getElementById('audit-list');
  function renderAudit() { auditEl.innerHTML = audit.slice(0, 14).map((a) => '<li><span class="t">' + esc(a.t) + '</span> <span class="' + a.cls + '">' + esc(a.text) + '</span></li>').join(''); }

  // ---------- warehouse explorer ----------
  const TABLES = {
    'raw_powerschool.students_raw': { layer: 'bronze', rows: '6,021 (last night) · 1 row per student per night', desc: 'As-received student demographics from the nightly CIE export, stored as strings with file lineage.', part: 'PARTITION BY load_date', cols: [
      ['student_number', 'STRING', 'NULLABLE', 'quasi', 'PowerSchool student number as exported'],
      ['first_name', 'STRING', 'NULLABLE', 'pii', 'Direct identifier'],
      ['last_name', 'STRING', 'NULLABLE', 'pii', 'Direct identifier'],
      ['dob', 'STRING', 'NULLABLE', 'pii', 'Direct identifier'],
      ['grade_level', 'STRING', 'NULLABLE', '', 'As exported'],
      ['schoolid', 'STRING', 'NULLABLE', '', 'PowerSchool school id'],
      ['enroll_status', 'STRING', 'NULLABLE', '', 'As exported'],
      ['_file_name', 'STRING', 'REQUIRED', '', 'Source file'],
      ['_load_date', 'DATE', 'REQUIRED', '', 'Night the file was loaded'],
      ['_row_hash', 'STRING', 'REQUIRED', '', 'Hash of the row for change detection'],
      ['_ingested_at', 'TIMESTAMP', 'REQUIRED', '', 'Load timestamp']] },
    'raw_powerschool.enrollments_raw': { layer: 'bronze', rows: '9,497 (last night)', desc: 'Enrollment entry and exit history as exported, one row per enrollment record.', part: 'PARTITION BY load_date', cols: [
      ['student_number', 'STRING', 'NULLABLE', 'quasi', ''], ['schoolid', 'STRING', 'NULLABLE', '', ''], ['entrydate', 'STRING', 'NULLABLE', '', ''], ['exitdate', 'STRING', 'NULLABLE', '', ''], ['exitcode', 'STRING', 'NULLABLE', '', ''], ['grade_level', 'STRING', 'NULLABLE', '', ''], ['_load_date', 'DATE', 'REQUIRED', '', '']] },
    'raw_powerschool.schools_raw': { layer: 'bronze', rows: '6 (last night)', desc: 'School structures (schools) as exported.', part: 'PARTITION BY load_date', cols: [['school_number', 'STRING', '', '', ''], ['name', 'STRING', '', '', ''], ['school_type', 'STRING', '', '', ''], ['_load_date', 'DATE', 'REQUIRED', '', '']] },
    'raw_powerschool.terms_raw': { layer: 'bronze', rows: '24 (last night)', desc: 'Term records as exported.', part: 'PARTITION BY load_date', cols: [['termid', 'STRING', '', '', ''], ['schoolid', 'STRING', '', '', ''], ['name', 'STRING', '', '', ''], ['firstday', 'STRING', '', '', ''], ['lastday', 'STRING', '', '', '']] },
    'curated_enrollment.curated_student_history': { layer: 'silver', rows: '7,386 versions for 6,014 students', desc: 'SCD Type 2 dated history of each student. One row per version.', part: 'PARTITION BY DATE(valid_from) · CLUSTER BY student_key', cols: [
      ['student_key', 'STRING', 'REQUIRED', 'quasi', 'Stable warehouse key for the student'],
      ['student_number', 'STRING', 'NULLABLE', 'quasi', ''],
      ['first_name', 'STRING', 'NULLABLE', 'pii', 'Masked for analysts'],
      ['last_name', 'STRING', 'NULLABLE', 'pii', 'Masked for analysts'],
      ['dob', 'DATE', 'NULLABLE', 'pii', 'Masked for analysts'],
      ['school_id', 'STRING', 'NULLABLE', '', ''],
      ['grade_level', 'STRING', 'NULLABLE', '', ''],
      ['enroll_status', 'STRING', 'NULLABLE', '', ''],
      ['valid_from', 'DATE', 'REQUIRED', '', 'First night this version was observed'],
      ['valid_to', 'DATE', 'REQUIRED', '', '9999-12-31 while current'],
      ['is_current', 'BOOL', 'REQUIRED', '', ''],
      ['version_hash', 'STRING', 'REQUIRED', '', 'Hash of tracked attributes']] },
    'curated_enrollment.curated_enrollment_event': { layer: 'silver', rows: '9,482 events (current year)', desc: 'Typed enrollment entry/exit events, deduplicated across nightly snapshots.', part: 'PARTITION BY entry_date · CLUSTER BY school_id', cols: [
      ['student_key', 'STRING', 'REQUIRED', 'quasi', ''], ['school_id', 'STRING', 'REQUIRED', '', ''], ['entry_date', 'DATE', 'REQUIRED', '', ''], ['exit_date', 'DATE', 'NULLABLE', '', 'NULL if still enrolled'], ['exit_code', 'STRING', 'NULLABLE', '', ''], ['grade_level', 'STRING', '', '', ''], ['school_year', 'STRING', '', '', '']] },
    'curated_enrollment.curated_school': { layer: 'silver', rows: '6', desc: 'Current school structures.', part: '', cols: [['school_id', 'STRING', 'REQUIRED', '', ''], ['school_name', 'STRING', '', '', ''], ['school_type', 'STRING', '', '', '']] },
    'mart_attendance_cohort.mart_enrollment_by_school_grade': { layer: 'gold', rows: '78', desc: 'Active enrollment counts by school and grade for the selected date. No direct identifiers.', part: '', cols: [['as_of_date', 'DATE', '', '', ''], ['school_name', 'STRING', '', '', ''], ['grade_level', 'STRING', '', '', ''], ['active_students', 'INT64', '', '', ''], ['entries_mtd', 'INT64', '', '', ''], ['exits_mtd', 'INT64', '', '', '']] },
    'mart_attendance_cohort.mart_retention_cohort': { layer: 'gold', rows: '13', desc: 'Entry cohort retention by grade: share of students who entered in August and are still enrolled.', part: '', cols: [['grade_level', 'STRING', '', '', ''], ['august_entries', 'INT64', '', '', ''], ['still_enrolled', 'INT64', '', '', ''], ['retention_pct', 'FLOAT64', '', '', '']] },
    'ops.load_runs': { layer: 'ops', rows: '1 per run', desc: 'Every run recorded: files, counts, checks, outcome, and alerts sent.', part: 'PARTITION BY run_date', cols: [['run_id', 'STRING', '', '', ''], ['run_date', 'DATE', '', '', ''], ['status', 'STRING', '', '', ''], ['files_received', 'INT64', '', '', ''], ['rows_loaded', 'INT64', '', '', ''], ['failed_check', 'STRING', '', '', ''], ['alert_sent', 'BOOL', '', '', '']] }
  };
  const DATASETS = [
    ['raw_powerschool', 'bronze', 'BRONZE'], ['curated_enrollment', 'silver', 'SILVER'], ['mart_attendance_cohort', 'gold', 'GOLD'], ['ops', 'ops', 'OPS']
  ];
  let currentTable = 'curated_enrollment.curated_student_history';
  const treeBody = document.getElementById('tree-body');
  function renderTree() {
    treeBody.innerHTML = DATASETS.map(([ds, cls, label]) => '<div class="tree-ds"><div class="tree-ds-name"><span>&#9662; ' + ds + '</span><span class="layer-tag ' + cls + '">' + label + '</span></div>' +
      Object.keys(TABLES).filter((t) => t.startsWith(ds + '.')).map((t) => '<button class="tree-table" data-table="' + t + '" aria-current="' + (t === currentTable) + '">' + t.split('.')[1] + '</button>').join('') + '</div>').join('');
  }
  function renderTableMeta() {
    const t = TABLES[currentTable];
    document.getElementById('table-meta').innerHTML = '<h3>' + currentTable + '</h3><p>' + esc(t.desc) + '</p><div class="meta-chips"><span class="layer-tag ' + t.layer + '">' + t.layer.toUpperCase() + '</span><span class="badge mono">' + t.rows + '</span>' + (t.part ? '<span class="badge mono">' + t.part + '</span>' : '') + '<span class="badge mono">location: US</span><span class="badge mono">CMEK</span></div>';
    document.querySelector('#schema-table tbody').innerHTML = t.cols.map((c) => '<tr><td class="mono">' + c[0] + '</td><td class="mono">' + c[1] + '</td><td class="mono">' + (c[2] || 'NULLABLE') + '</td><td>' + (c[3] === 'pii' ? '<span class="tag-pii">PII · masked</span>' : c[3] === 'quasi' ? '<span class="tag-quasi">quasi-identifier</span>' : '<span class="muted">—</span>') + '</td><td>' + esc(c[4]) + '</td></tr>').join('');
  }
  treeBody.addEventListener('click', (e) => {
    const b = e.target.closest('[data-table]'); if (!b) return;
    currentTable = b.dataset.table; renderTree(); renderTableMeta();
  });
  renderTree(); renderTableMeta();

  // sample queries (results computed from synthetic in-browser data)
  function aggSchoolGrade() {
    const m = new Map();
    students.filter((s) => s.status === 'Active').forEach((s) => { const k = s.school + '|' + s.grade; m.set(k, (m.get(k) || 0) + 1); });
    return Array.from(m.entries()).map(([k, v]) => { const [school, grade] = k.split('|'); return [school, grade, v]; }).sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  }
  const QUERIES = [
    { name: 'Active students by school', sql: "SELECT s.school_name, COUNT(*) AS active_students\nFROM `heron-student-dw.curated_enrollment.curated_student_history` h\nJOIN `heron-student-dw.curated_enrollment.curated_school` s USING (school_id)\nWHERE h.is_current AND h.enroll_status = 'Active'\nGROUP BY s.school_name\nORDER BY active_students DESC;",
      run: () => { const m = {}; students.filter((s) => s.status === 'Active').forEach((s) => { m[s.school] = (m[s.school] || 0) + 1; }); return { cols: ['school_name', 'active_students'], rows: Object.entries(m).sort((a, b) => b[1] - a[1]) }; } },
    { name: 'Enrollment by school & grade (Gold)', sql: "SELECT school_name, grade_level, active_students\nFROM `heron-student-dw.mart_attendance_cohort.mart_enrollment_by_school_grade`\nWHERE as_of_date = CURRENT_DATE('America/New_York')\nORDER BY school_name, grade_level\nLIMIT 20;",
      run: () => ({ cols: ['school_name', 'grade_level', 'active_students'], rows: aggSchoolGrade().slice(0, 20) }) },
    { name: 'Student history as of a past date', sql: "-- Reconstruct each student's record as it stood on 2026-03-03\nSELECT student_key, first_name, last_name, grade_level, enroll_status, valid_from, valid_to\nFROM `heron-student-dw.curated_enrollment.curated_student_history`\nWHERE DATE '2026-03-03' BETWEEN valid_from AND valid_to\nORDER BY student_key\nLIMIT 10;",
      run: () => ({ cols: ['student_key', 'first_name', 'last_name', 'grade_level', 'enroll_status', 'valid_from', 'valid_to'], pii: [1, 2], rows: students.slice(10, 20).map((s, i) => [s.student_key, s.first_name, s.last_name, s.grade, i === 4 ? 'Withdrawn' : 'Active', '2025-08-11', i === 4 ? '2026-03-20' : '2026-08-09']) }) },
    { name: 'Entries & exits by month', sql: "SELECT FORMAT_DATE('%Y-%m', entry_date) AS month,\n       COUNT(*) AS entries,\n       COUNTIF(exit_date IS NOT NULL\n               AND FORMAT_DATE('%Y-%m', exit_date) = FORMAT_DATE('%Y-%m', entry_date)) AS exits_same_month\nFROM `heron-student-dw.curated_enrollment.curated_enrollment_event`\nWHERE school_year = '2026-27'\nGROUP BY month ORDER BY month;",
      run: () => ({ cols: ['month', 'entries', 'exits_same_month'], rows: [['2026-08', 5812, 141], ['2026-09', 188, 63], ['2026-10', 96, 58], ['2026-11', 71, 49], ['2026-12', 44, 37]] }) },
    { name: 'Bronze lineage for a night', sql: "SELECT _load_date, _file_name, COUNT(*) AS rows_received,\n       COUNT(DISTINCT student_number) AS distinct_students\nFROM `heron-student-dw.raw_powerschool.students_raw`\nWHERE _load_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)\nGROUP BY _load_date, _file_name\nORDER BY _load_date DESC;",
      run: () => ({ cols: ['_load_date', '_file_name', 'rows_received', 'distinct_students'], rows: runs.filter((r) => r.night !== 'simulated').slice(0, 7).map((r) => [r.night, 'students_' + r.night.replace(/-/g, '') + '.txt', r.status === 'QUARANTINED' ? 6011 : 6000 + Math.round(r.rows % 23), r.status === 'QUARANTINED' ? 6011 : 6000 + Math.round(r.rows % 23)]) }) },
    { name: 'Retention cohort by grade', sql: "SELECT grade_level, august_entries, still_enrolled, retention_pct\nFROM `heron-student-dw.mart_attendance_cohort.mart_retention_cohort`\nORDER BY grade_level;",
      run: () => ({ cols: ['grade_level', 'august_entries', 'still_enrolled', 'retention_pct'], rows: GRADES.map((g) => { const e = 380 + Math.floor(rnd() * 120); const s = e - Math.floor(rnd() * 30); return [g, e, s, (100 * s / e).toFixed(1) + '%']; }) }) },
    { name: 'Failed runs & alerts (ops)', sql: "SELECT run_id, run_date, status, failed_check, alert_sent\nFROM `heron-student-dw.ops.load_runs`\nWHERE status <> 'SUCCESS'\nORDER BY run_date DESC;",
      run: () => ({ cols: ['run_id', 'run_date', 'status', 'failed_check', 'alert_sent'], rows: runs.filter((r) => r.status !== 'SUCCESS').map((r) => [r.id, r.night, r.status, r.reason || '—', r.status === 'QUARANTINED' || r.reason ? 'true' : 'false']) }) }
  ];
  const chips = document.getElementById('query-chips');
  const sqlText = document.getElementById('sql-text');
  chips.innerHTML = QUERIES.map((q, i) => '<button class="chip" data-q="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(q.name) + '</button>').join('');
  sqlText.value = QUERIES[0].sql;
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    sqlText.value = QUERIES[+b.dataset.q].sql;
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    runQuery();
  });
  let lastResult = null;
  const resultsEl = document.getElementById('results');
  function runQuery() {
    const txt = sqlText.value;
    let q = QUERIES.find((x) => x.sql.trim() === txt.trim());
    if (!q) { // custom SQL: pick the sample whose FROM table matches, else explain
      const m = txt.match(/`heron-student-dw\.([a-z_]+\.[a-z_]+)`/i);
      q = m && QUERIES.find((x) => x.sql.includes(m[1]));
      if (!q) { resultsEl.innerHTML = '<div class="results-empty">This prototype runs the sample queries and read-only SELECTs on the tables they use. Choose a sample query above.</div>'; lastResult = null; return; }
    }
    if (!/^\s*(--[^\n]*\n|\s)*select/i.test(txt)) { resultsEl.innerHTML = '<div class="results-empty">Only read-only SELECT statements are allowed in this prototype.</div>'; return; }
    const res = q.run();
    lastResult = res;
    const r = ROLES[role];
    const denied = res.pii && (r.direct === 'none' || r.direct === 'write-only');
    const masked = res.pii && r.direct === 'masked';
    const bytes = (0.4 + rnd() * 3).toFixed(1);
    let html = '<div class="results-head"><span class="mono">role: ' + esc(r.label) + '</span><span class="mono">' + (denied ? 'access denied' : res.rows.length + ' rows · ' + bytes + ' MB processed · ' + (0.3 + rnd()).toFixed(1) + ' s · cache miss') + '</span></div>';
    if (denied) {
      html += '<div class="results-empty"><span class="pill bad">PERMISSION_DENIED</span> Role <span class="mono">' + esc(r.label) + '</span> cannot read direct identifiers in curated_student_history. Try the Gold mart queries, which contain no PII.</div>';
      audit.unshift({ t: nowT(), text: r.label + ' · bigquery.jobs.create · curated_student_history · PERMISSION_DENIED', cls: 'deny' });
    } else {
      html += '<div class="table-wrap"><table class="data-table small"><thead><tr>' + res.cols.map((c, ci) => '<th scope="col">' + c + (res.pii && res.pii.includes(ci) && masked ? ' <span class="tag-pii">masked</span>' : '') + '</th>').join('') + '</tr></thead><tbody>' +
        res.rows.map((row) => '<tr>' + row.map((v, i) => '<td class="' + (typeof v === 'number' || /^[\d\-.:%]+$/.test(String(v)) ? 'num mono' : '') + '">' + (masked && res.pii.includes(i) ? esc(maskName(String(v))) : typeof v === 'number' ? fmt(v) : esc(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      audit.unshift({ t: nowT(), text: r.label + ' · bigquery.jobs.create · ' + q.name + (masked ? ' · PII columns returned MASKED' : ' · OK'), cls: masked ? 'mask' : '' });
    }
    resultsEl.innerHTML = html;
    renderAudit();
  }
  document.getElementById('run-query').addEventListener('click', runQuery);
  resultsEl.innerHTML = '<div class="results-empty">Pick a sample query and press <em>Run query</em>.</div>';

  // ---------- security tables ----------
  const CONTROLS = [
    ['Data location', 'All buckets, BigQuery datasets, logs, and backups created in US multi-region / US regions; org policy <span class="mono">gcp.resourceLocations = in:us-locations</span>.', 'All data stored in the United States', 'Designed'],
    ['Encryption at rest', 'AES-256 by default plus customer-managed keys (Cloud KMS, CMEK) on landing, archive, and BigQuery datasets; key rotation every 90 days.', 'Encryption at rest', 'Designed'],
    ['Encryption in transit', 'SFTP over SSH with modern ciphers only; TLS 1.2+ for all Google APIs.', 'Encryption in transit', 'Designed'],
    ['SFTP authentication', 'Key-based sign-in only (passwords disabled), source IP allow-list for CIE, keys rotated on a schedule Heron sets, rotation steps in the runbook.', 'Secure SFTP drop, key-based, keys changed on schedule', 'Designed'],
    ['Least-privilege access', 'Separate service account per job; dataset-level grants; named Heron-issued user accounts that Heron can disable at any time.', 'Access limited to what the work needs', 'Designed'],
    ['Two-step sign-in', 'Enforced through Heron\'s Google Workspace 2-Step Verification for every named vendor account.', 'Two-step sign-in for every vendor staff member', 'Designed'],
    ['Access logging', 'Cloud Audit Logs (Admin Activity + Data Access) enabled for BigQuery, Cloud Storage, IAM, and KMS; SFTP auth logs shipped to Cloud Logging; retained per Heron policy.', 'Access logging on; log of who accessed what', 'Designed'],
    ['PII protection', 'Policy tags classify direct identifiers; dynamic data masking for analysts; authorized views for named staff; Gold marts contain no direct identifiers.', 'Secure handling of PII', 'Designed'],
    ['Exfiltration boundary', 'VPC Service Controls perimeter around the warehouse project (where Heron\'s edition/licensing allows), blocking copies to outside projects.', 'Secure handling of PII', 'Optional / Heron approval'],
    ['FERPA & COPPA', 'Data used only to perform the contracted service; no redisclosure, advertising, or profiling; deletion on request and at contract end.', 'FERPA & COPPA compliance mandatory', 'Committed'],
    ['SC NDPA', 'DynamicDuo LLC will sign the South Carolina student data privacy agreement with Heron and complete the vendor privacy review before receiving any student data.', 'Condition of award', 'Ready to sign'],
    ['Personnel location', 'One person accesses Heron systems: Ryan Kramer, located in Utah, United States. No subcontractors.', 'List every country with access', 'Disclosed'],
    ['Test data', 'Design, build, and testing use synthetic data (like this prototype) until the NDPA is signed.', 'Sample or fictitious data until NDPA signed', 'Committed'],
    ['AI tools', 'No student data, passwords, or keys are entered into any AI tool. AI-assisted code is reviewed line by line by Ryan, tested with synthetic data, and scanned for secrets before merge.', 'Describe human review of AI-written code', 'Committed'],
    ['Incident notice', 'Written notice to Heron within 72 hours of any suspected security incident, with containment steps and findings.', '72-hour written notice', 'Committed'],
    ['Deletion at contract end', 'Written certification that all Heron data is deleted from vendor systems at contract end (vendor systems hold none by design; work happens only in Heron\'s project).', 'Deletion at end of contract', 'Committed'],
    ['Accessibility', 'Any delivered web views or documentation follow WCAG 2.1 AA (this console targets AA: keyboard tabs, visible focus, contrast, labels).', 'ADA / WCAG 2.1 AA where applicable', 'Designed'],
    ['Special education / 504', 'Not in scope; no such fields are requested or loaded. If present in an export they are dropped at staging and logged.', 'Out of scope', 'Excluded']
  ];
  document.querySelector('#controls-table tbody').innerHTML = CONTROLS.map((c) => '<tr><td><strong>' + c[0] + '</strong></td><td>' + c[1] + '</td><td>' + c[2] + '</td><td><span class="pill ' + (c[3] === 'Designed' ? 'info' : c[3] === 'Excluded' ? 'neutral' : c[3].startsWith('Optional') ? 'warn' : 'ok') + '">' + c[3] + '</span></td></tr>').join('');

  const IAM = [
    ['cie-sftp-drop', 'External transfer account', 'Write-only to landing prefix (SFTP chroot); no read of archive or BigQuery', 'No', 'Key-based'],
    ['svc-nightly-loader', 'Service account', 'Storage Object Admin on landing/archive prefixes; BigQuery Data Editor on raw &amp; curated datasets; BigQuery Job User', 'Job only', 'Workload identity'],
    ['svc-scheduler', 'Service account', 'Workflows Invoker / Cloud Run Invoker only', 'No', 'Workload identity'],
    ['dw_admin (Heron IT)', 'Named Heron staff', 'Project administration within the warehouse project; manages keys and access', 'Yes (logged)', 'Required'],
    ['registrar_staff', 'Named Heron staff', 'Read authorized views with identifiers, as approved by Heron', 'Yes (logged)', 'Required'],
    ['data_analyst', 'Heron analysts', 'Read curated &amp; mart datasets with masked PII columns', 'Masked', 'Required'],
    ['bi_reporting', 'BI tool / viewers', 'Read Gold marts only', 'No', 'Required'],
    ['DynamicDuo developer', 'Named vendor (Ryan Kramer, US)', 'Time-bound build access through a Heron-issued account; removed or reduced at handoff', 'Only after NDPA; synthetic data before', 'Required']
  ];
  document.querySelector('#iam-table tbody').innerHTML = IAM.map((r) => '<tr><td class="mono">' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>').join('');

  renderMask();
  renderAudit();
})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
