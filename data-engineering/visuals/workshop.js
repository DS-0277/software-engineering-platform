// SQL workshop: an editor on a fresh copy of the sample database (visuals/fixture.js), on the
// engine chosen in the SQL course (SQLite by default, or PostgreSQL). The learner's last result
// is compared with the worked query's result, computed live on the same engine.
// Entries: DIORAMA.sql.push({ id: lessonId, challenge, sql, check: 'rows' | 'none' })
(function () {
  'use strict';
  window.DIORAMA = window.DIORAMA || {};
  DIORAMA.sql = DIORAMA.sql || [];
  function make(tag, cls, text) { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; }
  function tableOf(data) {
    const wrap = make('div', 'de-scroll'), t = make('table', 'tbl');
    [data.columns].concat(data.rows).forEach((row, i) => {
      const tr = make('tr'); row.forEach(v => tr.append(make(i ? 'td' : 'th', '', v === null ? 'NULL' : String(v)))); t.append(tr);
    });
    wrap.append(t); return wrap;
  }
  const lastTable = r => (r.logs || []).filter(x => x.type === 'table').pop();
  window.deWorkshop = function (host, w) {
    const box = make('div', 'de-sql'), mode = window.SQL_ENGINE === 'postgres' ? 'PostgreSQL' : 'SQLite';
    host.append(box);
    const key = 'de.sql.v1.' + w.id, starter = '-- ' + w.challenge + '\n';
    let saved = null; try { saved = localStorage.getItem(key); } catch (e) { /* no storage */ }
    const head = make('div', 'de-bar'), code = make('textarea', 'de-editor'), bar = make('div', 'de-bar'), out = make('div', 'de-results');
    head.append(make('strong', '', mode + ' · sample database'), make('span', '', 'Fresh copy on every run'));
    const task = make('p', 'de-task'); task.innerHTML = '<b>Your task:</b> ' + w.challenge;
    code.spellcheck = false; code.setAttribute('aria-label', 'SQL editor'); code.value = saved != null ? saved : starter;
    code.oninput = () => { try { localStorage.setItem(key, code.value); } catch (e) { /* ignore */ } };
    const tables = DE_FIXTURE.trim().split(/(?=CREATE TABLE )/).filter(t => new RegExp('\\b' + t.split(/[ (]/)[2] + '\\b', 'i').test(w.sql));
    const cat = make('details', 'de-catalog'); cat.append(make('summary', '', 'See the tables this task uses'));
    tables.forEach(t => cat.append(make('pre', '', t.trim().replace(/\),\(/g, '),\n('))));
    const worked = make('details', 'de-catalog'); worked.append(make('summary', '', 'Show a worked answer'), make('pre', '', w.sql));
    const btn = (text, fn, cls) => { const b = make('button', 'btn small' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.onclick = fn; return b; };
    let expected = null;
    const runBtn = btn('Run SQL', async () => {
      runBtn.disabled = true; out.replaceChildren(make('p', '', 'Running on ' + mode + '…'));
      try {
        const res = await deQuery(code.value, '', { db: 'empty', setup: DE_FIXTURE });
        out.replaceChildren();
        if (res.error) { out.append(make('pre', 'de-error', res.error)); return; }
        const tabs = (res.logs || []).filter(r => r.type === 'table');
        if (!tabs.length) { out.append(make('p', '', 'Finish with a SELECT so there is a result to look at.')); return; }
        if (w.check !== 'none' && !expected) { const e = await deQuery(w.sql, '', { db: 'empty', setup: DE_FIXTURE }); expected = lastTable(e); }
        const got = tabs[tabs.length - 1];
        if (w.check === 'none') out.append(make('strong', '', 'Read the output: engines word plans differently, so there is no single right answer here.'));
        else {
          const ok = expected && JSON.stringify(got.rows) === JSON.stringify(expected.rows) && JSON.stringify(got.columns.length) === JSON.stringify(expected.columns.length);
          out.append(make('strong', ok ? 'de-match' : 'de-miss', ok ? '✓ Your result matches the worked answer, row for row.' : 'Not the same rows yet. Check filters, columns, NULLs and the ORDER BY.'));
        }
        tabs.forEach(t => { out.append(tableOf(t), make('small', '', t.total + ' row' + (t.total === 1 ? '' : 's'))); });
      } catch (e) { out.replaceChildren(make('p', 'de-error', String(e))); } finally { runBtn.disabled = false; }
    }, 'primary');
    bar.append(runBtn, btn('Load worked answer', () => { code.value = w.sql; code.oninput(); code.focus(); }), btn('Clear', () => { code.value = starter; code.oninput(); out.replaceChildren(); }));
    code.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runBtn.click(); } };
    out.setAttribute('aria-live', 'polite');
    box.append(head, task, cat, code, bar, out, worked, make('small', 'de-foot', '⌘ or Ctrl + Enter runs. Switch between SQLite and PostgreSQL in the SQL course menu.'));
  };
})();
