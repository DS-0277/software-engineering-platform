/*
 * design-kit/studio.js — the Design Studio: the free-practice page of the architecture and system design courses.
 * Draw any design, then run real traffic through it in the 3D traffic lab. Saved automatically.
 * A course turns it on with  window.COURSE.renderPlayground = DK.studio
 */
(function () {
  'use strict';
  var DK = window.DK;

  DK.TEMPLATES = {
    'Simple web app': {
      nodes: [
        { id: 'users', type: 'client', x: 30, y: 150 },
        { id: 'web', type: 'service', x: 260, y: 150, label: 'Web app' },
        { id: 'db', type: 'db', x: 500, y: 150 }
      ],
      edges: [{ from: 'users', to: 'web' }, { from: 'web', to: 'db' }]
    },
    'Scaled web app': {
      nodes: [
        { id: 'users', type: 'client', x: 20, y: 160 },
        { id: 'lb', type: 'lb', x: 190, y: 160 },
        { id: 'web', type: 'service', x: 370, y: 160, label: 'Web app', props: { replicas: 3 } },
        { id: 'cache', type: 'cache', x: 560, y: 60, props: { hitRate: 0.8, replicas: 1 } },
        { id: 'db', type: 'db', x: 740, y: 160 },
        { id: 'rep', type: 'replica', x: 740, y: 270 }
      ],
      edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'db', to: 'rep' }]
    },
    'Background jobs': {
      nodes: [
        { id: 'users', type: 'client', x: 20, y: 140 },
        { id: 'api', type: 'service', x: 200, y: 140, label: 'API', props: { replicas: 2 } },
        { id: 'db', type: 'db', x: 400, y: 40 },
        { id: 'q', type: 'queue', x: 400, y: 240, label: 'Jobs' },
        { id: 'work', type: 'worker', x: 620, y: 240, props: { replicas: 2 } },
        { id: 'mail', type: 'external', x: 760, y: 120, label: 'Email provider' }
      ],
      edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'work', mode: 'async' }, { from: 'work', to: 'mail' }]
    }
  };

  DK.studio = function (page, store) {
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' }));
    page.appendChild(el('h1', { text: 'Design Studio' }));
    page.appendChild(el('p', { class: 'lead', text: 'Draw any system you like, then send traffic through it in the 3D lab and break parts of it to see what happens. Nothing is graded here, and your design is saved automatically.' }));
    var card = el('section', { class: 'card' });
    page.appendChild(card);
    var saved = null;
    try { saved = JSON.parse(store.draft('studio') || 'null'); } catch (e) { saved = null; }
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Start from:' })]);
    Object.keys(DK.TEMPLATES).forEach(function (name) {
      row.appendChild(el('button', { type: 'button', class: 'btn small', text: name, onclick: function () {
        if (cv.get().nodes.length && !confirm('Replace your design with "' + name + '"?')) return;
        cv.set(DK.TEMPLATES[name]);
        store.setDraft('studio', JSON.stringify(DK.TEMPLATES[name]));
      } }));
    });
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Empty board', onclick: function () {
      if (cv.get().nodes.length && !confirm('Clear your design?')) return;
      cv.set({ nodes: [], edges: [] });
      store.setDraft('studio', null);
    } }));
    card.appendChild(row);
    var cv = DK.canvas(card, {
      design: saved || DK.TEMPLATES['Scaled web app'], height: 400,
      onChange: function (d) { store.setDraft('studio', JSON.stringify(d)); }
    });
    var labCard = el('section', { class: 'card' });
    page.appendChild(labCard);
    labCard.appendChild(el('h2', { text: 'Traffic lab' }));
    labCard.appendChild(el('p', { class: 'w-note', text: 'The lab sends requests from your Users box through the arrows. Each box can only do so much work at once (more replicas means more work), caches answer some requests themselves, and a load balancer skips broken servers.' }));
    var labHost = el('div');
    labCard.appendChild(labHost);
    var go = el('button', { type: 'button', class: 'btn primary', text: '▶ Run my design in the lab', onclick: function () {
      var d = cv.get();
      if (!d.nodes.some(function (n) { return n.type === 'client' || n.type === 'person'; })) { msg.textContent = 'Add a "Users" box first: that is where traffic comes from.'; return; }
      msg.textContent = '';
      labHost.innerHTML = '';
      DK.lab(labHost, { design: d, rps: 40, rpsMax: 400 });
      go.textContent = '↻ Run my latest design';
    } });
    var msg = el('span', { class: 'w-msg bad' });
    labCard.appendChild(el('div', { class: 'w-row' }, [go, msg]));
  };
})();
