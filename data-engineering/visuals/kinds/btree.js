// Diorama kind "btree": a B+tree index on order_id above an unsorted table (heap).
// 120 real orders live in 15 table pages in arrival order. The learner picks a query,
// the fan-out (keys per index page) and whether the index exists, then watches the reader
// walk root → branch → leaf → table page, or sweep every table page.
// cfg.amount sets the threshold of the non-indexed query (default 800).
(function () {
  'use strict';
  const D = window.DIORAMA;
  const N = 120, PER = 8, PAGES = N / PER, RANGE = [40, 55];
  const rnd = D.rng(7);
  const rows = Array.from({ length: N }, (_, i) => ({ id: i + 1, customer: 'C' + String(1 + Math.floor(rnd() * 40)).padStart(2, '0'), amount: Math.round(5 + rnd() * 895) }));
  const heap = rows.slice();
  for (let i = heap.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [heap[i], heap[j]] = [heap[j], heap[i]]; }
  heap.forEach((r, i) => { r.page = Math.floor(i / PER); r.slot = i % PER; });
  const byId = {}; rows.forEach(r => { byId[r.id] = r; });

  // Pure tree shape for a fan-out: levels[0] = leaves ... last = [root]. Nodes get keys like n2_0.
  function tree(fan) {
    let level = [];
    for (let i = 0; i < N; i += fan) level.push({ keys: rows.slice(i, i + fan).map(r => r.id), leaf: true });
    level.forEach((n, i) => { n.min = n.keys[0]; n.max = n.keys[n.keys.length - 1]; n.k = 'n0_' + i; });
    const levels = [level];
    while (level.length > 1) {
      const up = [];
      for (let i = 0; i < level.length; i += fan) {
        const children = level.slice(i, i + fan);
        up.push({ children, min: children[0].min, max: children[children.length - 1].max, k: 'n' + levels.length + '_' + up.length });
      }
      levels.push(up); level = up;
    }
    return levels;
  }

  D.kinds.btree = function (cfg) {
    const AMOUNT = cfg.amount || 800;
    return {
      probeTag: 'Reader',
      rebuildOn: ['fan', 'index'],
      defaults: { query: 'point', key: 87, fan: 4, index: true },
      inputs: [
        { key: 'query', type: 'seg', label: 'Query', options: [['point', '<code>WHERE order_id = ?</code>'], ['range', '<code>WHERE order_id BETWEEN 40 AND 55</code>'], ['amount', '<code>WHERE amount &gt; ' + AMOUNT + '</code>']] },
        { key: 'key', type: 'number', label: 'Order id to find', min: 1, max: N },
        { key: 'fan', type: 'range', label: 'Keys per index page (fan-out)', min: 3, max: 12 },
        { key: 'index', type: 'toggle', label: 'Index on <code>order_id</code>' }
      ],

      build(kit, s, world) {
        const { V } = kit;
        for (let p = 0; p < PAGES; p++) {
          const x = (p - (PAGES - 1) / 2) * 1.12;
          kit.box('heap' + p, 0.98, 0.14, 1.5, 0xc98b5e, x, 0.08, 3.2, () => '<h4>Table page ' + (p + 1) + '</h4><p>Rows in arrival order, not sorted by id.</p>' +
            D.table(['order_id', 'customer', 'amount'], heap.filter(r => r.page === p).map(r => [r.id, r.customer, '$' + r.amount])));
        }
        heap.forEach(r => {
          const x = (r.page - (PAGES - 1) / 2) * 1.12 + (r.slot % 2 ? 0.21 : -0.21), z = 3.2 - 0.51 + Math.floor(r.slot / 2) * 0.34;
          kit.box('row' + r.id, 0.3, 0.2, 0.24, r.amount > AMOUNT ? 0xb5674a : 0xe9c9a4, x, 0.25, z, () => '<h4>Row · order ' + r.id + '</h4>' +
            D.table(['column', 'value'], [['order_id', r.id], ['customer', r.customer], ['amount', '$' + r.amount], ['lives on', 'table page ' + (r.page + 1) + ', slot ' + (r.slot + 1)]]));
        });
        kit.tag('heap11', 'Table pages (heap, unsorted)', 'store', 0.55);
        if (!s.index) return;
        const levels = tree(s.fan), W = 16.4;
        levels.forEach((lvl, L) => {
          const y = 1.35 + L * 1.15, z = -0.9 - L * 0.35, isRootLevel = L === levels.length - 1;
          lvl.forEach((n, i) => {
            n.x = L === 0 ? (i - (lvl.length - 1) / 2) * (W / lvl.length) : (n.children[0].x + n.children[n.children.length - 1].x) / 2;
            const w = L === 0 ? Math.min(W / lvl.length * 0.84, 1.5) : Math.min(1.1 + n.children.length * 0.06, 2.1);
            n.y = y; n.z = z;
            kit.box(n.k, w, 0.34, 0.7, n.leaf ? 0xe7b75a : isRootLevel ? 0x2f6f8f : 0x4f97a6, n.x, y, z, n.leaf
              ? () => '<h4>Leaf page · ids ' + n.min + '–' + n.max + '</h4><p>Sorted keys, each pointing at a row in a table page:</p><p class="dd-keys">' + n.keys.map(k => '<span>' + k + ' → p' + (byId[k].page + 1) + '</span>').join('') + '</p><p>Linked to the next leaf, so a range keeps walking sideways.</p>'
              : () => '<h4>' + (isRootLevel ? 'Root page' : 'Branch page') + ' · ids ' + n.min + '–' + n.max + '</h4><p>Separator keys decide which child to read next:</p><p class="dd-keys">' + n.children.map(c => '<span>' + c.min + '–' + c.max + '</span>').join('') + '</p>');
            if (!n.leaf) n.children.forEach(c => kit.line([V(n.x, y - 0.17, z), V(c.x, c.y + 0.17, c.z)], 0x7b8c94));
          });
        });
        levels[0].forEach((n, i) => { const m = levels[0][i + 1]; if (m) kit.line([V(n.x, 1.35, -0.55), V(m.x, 1.35, -0.55)], 0xb07d1c); });
        const leaves = levels[0];
        kit.tag(levels[levels.length - 1][0].k, 'Root page', 'index', 0.4);
        if (levels.length > 2) kit.tag(levels[1][Math.floor(levels[1].length * 0.15)].k, 'Branch pages', 'index', 0.4);
        kit.tag(leaves[Math.floor(leaves.length * 0.82)].k, 'Leaf pages (sorted, linked)', 'leaf', 0.4);
      },

      simulate(s) {
        const steps = [], seen = new Set(), st = { reads: 0, examined: 0, matched: 0 };
        const levels = s.index ? tree(s.fan) : null, height = levels ? levels.length : 0;
        const snap = () => Object.assign({}, st, { height: s.index ? height : 'none' });
        const read = k => { if (!seen.has(k)) { seen.add(k); st.reads++; return true; } return false; };
        let plan;
        if (s.index && s.query !== 'amount') {
          const lo = s.query === 'point' ? s.key : RANGE[0], hi = s.query === 'point' ? s.key : RANGE[1];
          let node = levels[levels.length - 1][0];
          while (!node.leaf) {
            read(node.k);
            let c = node.children[0]; node.children.forEach(ch => { if (ch.min <= lo) c = ch; });
            steps.push({ at: node.k, marks: [[node.k, 'visit']], text: (steps.length ? 'Read a branch page' : 'Read the root page') + ': ' + lo + ' falls in ' + c.min + '–' + c.max + ', so go down to that child.', stats: snap() });
            node = c;
          }
          const leaves = levels[0], hits = [], first = leaves.indexOf(node);
          for (let li = first; li < leaves.length && leaves[li].min <= hi; li++) {
            const leaf = leaves[li]; read(leaf.k);
            const found = leaf.keys.filter(k => k >= lo && k <= hi); st.examined += leaf.keys.length; hits.push(...found);
            steps.push({ at: leaf.k, marks: [[leaf.k, found.length ? 'hit' : 'visit']], text: (li === first ? 'Read the leaf page' : 'Follow the sibling link to the next leaf') + ': ' + (found.length ? 'keys ' + found.join(', ') + ' match.' : 'no key matches.'), stats: snap() });
            if (s.query === 'point') break;
          }
          hits.forEach(id => {
            const r = byId[id], fresh = read('heap' + r.page);
            st.matched++;
            steps.push({ at: 'row' + id, lift: 0.3, marks: [['heap' + r.page, 'visit'], ['row' + id, 'hit']], text: 'Fetch order ' + id + ' from table page ' + (r.page + 1) + (fresh ? '.' : ' (page already in memory, no new read).'), stats: snap() });
          });
          const tablePages = new Set(hits.map(id => byId[id].page)).size;
          plan = 'Index Scan using orders_pkey on orders\n  Index Cond: (order_id ' + (s.query === 'point' ? '= ' + lo : 'BETWEEN ' + lo + ' AND ' + hi) + ')\n  ' +
            height + ' tree level' + (height > 1 ? 's' : '') + ' down' + (s.query === 'range' ? ', then sideways along the leaves' : '') + ', then ' + tablePages + ' table page' + (tablePages === 1 ? '' : 's');
        } else {
          const test = s.query === 'amount' ? r => r.amount > AMOUNT : s.query === 'point' ? r => r.id === s.key : r => r.id >= RANGE[0] && r.id <= RANGE[1];
          for (let p = 0; p < PAGES; p++) {
            read('heap' + p);
            const on = heap.filter(r => r.page === p), m = on.filter(test);
            st.examined += on.length; st.matched += m.length;
            steps.push({ at: 'heap' + p, lift: 0.5, marks: [['heap' + p, m.length ? 'visit' : 'scan']].concat(on.map(r => ['row' + r.id, m.indexOf(r) !== -1 ? 'hit' : 'scan'])), text: 'Read table page ' + (p + 1) + ' and check all 8 rows: ' + (m.length ? m.length + ' match.' : 'none match.'), stats: snap() });
          }
          const filter = s.query === 'amount' ? 'amount > ' + AMOUNT : s.query === 'point' ? 'order_id = ' + s.key : 'order_id BETWEEN ' + RANGE.join(' AND ');
          plan = 'Seq Scan on orders\n  Filter: (' + filter + ')\n  Rows Removed by Filter: ' + (st.examined - st.matched);
        }
        return {
          steps, plan, total: st.reads, height, usedIndex: !!(s.index && s.query !== 'amount'), headline: 'reads',
          stats: [['reads', 'Page reads', 'index + table'], ['examined', 'Keys or rows checked'], ['matched', 'Rows returned'], ['height', 'Tree levels']],
          bars: [['This query', st.reads, 'dd-bar-now'], ['Full scan', PAGES, 'dd-bar-ref']]
        };
      }
    };
  };
})();
