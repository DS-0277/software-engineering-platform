/*
 * Software Architecture course, chapter 5 widgets (distributed styles).
 * Most scenes use the step-by-step isometric player DK.story (design-kit/story.js).
 */
(function () {
  'use strict';

  /* -------------------------------------------------- 5.1 the network is not a function call */
  reg('fallacy-story', function (host) {
    DK.story(host, {
      height: 340,
      nodes: {
        users: { label: 'shoppers', kind: 'crowd', x: -6, z: 2 },
        shop: { label: 'Shop', sub: 'one process', x: 0, z: 0 },
        checkout: { label: 'Checkout', sub: 'service', x: -1.5, z: -1 },
        net: { label: 'network', kind: 'cloud', x: 1.8, z: -1.8 },
        pay: { label: 'Payments', sub: 'service', x: 5, z: -3 }
      },
      links: [['users', 'shop'], ['users', 'checkout'], ['checkout', 'net'], ['net', 'pay']],
      stats: [{ id: 'hops', label: 'Network hops', icon: '⇄' }, { id: 'lat', label: 'Wait per order', icon: '⏱' }, { id: 'lost', label: 'Messages lost', icon: '✉' }, { id: 'risk', label: 'Double charges', icon: '💳' }],
      steps: [
        { title: 'One process', tag: 'SETUP', show: ['users', 'shop'],
          flows: [{ path: ['users', 'shop'], rate: 2, reply: true }],
          stats: { hops: '0', lat: ['2 ms', 'ok'], lost: ['0', 'ok'], risk: ['0', 'ok'] },
          html: '<p>Checkout and payments live in <b>one process</b>. Taking a payment is a function call: it takes microseconds and never gets lost on the way.</p>' },
        { title: 'Split over a network', tag: 'CHANGE', show: ['users', 'checkout', 'net', 'pay'],
          flows: [{ path: ['users', 'checkout', 'net', 'pay'], rate: 2, reply: true }],
          stats: { hops: '2', lat: '40 ms', lost: ['0', 'ok'], risk: ['0', 'ok'] },
          html: '<p>Payments becomes its own service. Every payment now crosses the <b>network</b>. It still works, but each order waits longer: latency is not zero.</p>' },
        { title: 'Messages get lost', tag: 'FALLACY 1', show: ['users', 'checkout', 'net', 'pay'], state: { net: 'hot' },
          flows: [{ path: ['users', 'checkout', 'net', 'pay'], rate: 1.6, reply: true }, { path: ['users', 'checkout', 'net'], kind: 'fail', rate: 0.8 }],
          stats: { hops: '2', lat: '40 ms', lost: ['1 in 20', 'bad'], risk: ['0', 'ok'] },
          html: '<p>The network is <b>not reliable</b>. Some requests never arrive (red), and checkout does not know whether the card was charged.</p>' },
        { title: 'A slow link', tag: 'FALLACY 2', show: ['users', 'checkout', 'net', 'pay'], state: { net: 'hot', checkout: 'hot' },
          flows: [{ path: ['users', 'checkout', 'net', 'pay'], rate: 0.5, reply: true }],
          stats: { hops: '2', lat: ['9 s', 'bad'], lost: '1 in 20', risk: ['0', 'ok'] },
          html: '<p>The link slows down. With no <b>timeout</b>, checkout waits for every slow call, its threads fill up, and soon it cannot serve anyone.</p>' },
        { title: 'Timeouts and retries', tag: 'FIX', show: ['users', 'checkout', 'net', 'pay'],
          flows: [{ path: ['users', 'checkout', 'net', 'pay'], rate: 2, reply: true }, { path: ['users', 'checkout', 'net'], kind: 'fail', rate: 0.3 }],
          stats: { hops: '2', lat: ['≤ 2 s', 'ok'], lost: ['retried', 'ok'], risk: ['possible!', 'warn'] },
          html: '<p>Each call now gives up after 2 seconds and <b>retries</b>. Orders keep flowing. But a retry after a lost <i>reply</i> may charge the card twice.</p>' },
        { title: 'Idempotency keys', tag: 'FIX', show: ['users', 'checkout', 'net', 'pay'], state: { pay: 'new' },
          flows: [{ path: ['users', 'checkout', 'net', 'pay'], rate: 2, reply: true }],
          stats: { hops: '2', lat: ['≤ 2 s', 'ok'], lost: ['retried', 'ok'], risk: ['0', 'ok'] },
          html: '<p>Every charge carries a unique <b>idempotency key</b>. Payments remembers keys and answers a repeat with the first result. Retries are now safe. This is the price of distribution: work that one process never needed.</p>' }
      ]
    });
  });
  /* -------------------------------------------------- 5.2 shared or split database */
  reg('db-split-story', function (host) {
    DK.story(host, {
      height: 360, layout: 'screen',
      nodes: {
        users: { label: 'claims staff', kind: 'crowd', x: -8.5, z: 0 },
        ui: { label: 'Web app', sub: 'UI', kind: 'box', x: -4.8, z: 0 },
        pol: { label: 'Policy', x: -0.6, z: -3.3 },
        intake: { label: 'Intake', x: -0.6, z: -1.1 },
        assess: { label: 'Assessment', x: -0.6, z: 1.1 },
        pay: { label: 'Payout', x: -0.6, z: 3.3 },
        db: { label: 'Claims DB', sub: 'shared', kind: 'db', x: 4.4, z: -0.8 },
        paydb: { label: 'Payout DB', sub: 'own store', kind: 'db', x: 4.4, z: 3.3 }
      },
      links: [['users', 'ui'], ['ui', 'pol'], ['ui', 'intake'], ['ui', 'assess'], ['ui', 'pay'], ['pol', 'db'], ['intake', 'db'], ['assess', 'db'], ['pay', 'db'], ['pay', 'paydb']],
      stats: [{ id: 'svc', label: 'Services', icon: '⬡' }, { id: 'tx', label: 'ACID transactions', icon: '🔒' }, { id: 'chg', label: 'Redeploys per schema change', icon: '↻' }, { id: 'iso', label: 'Payout isolated', icon: '🛡' }],
      steps: [
        { title: 'A few coarse services', tag: 'SETUP', show: ['users', 'ui', 'pol', 'intake', 'assess', 'pay', 'db'], links: [0, 1, 2, 3, 4, 5, 6, 7, 8],
          flows: [{ path: ['users', 'ui', 'intake', 'db'], rate: 1.4, reply: true }, { path: ['users', 'ui', 'assess', 'db'], rate: 1, reply: true }, { path: ['users', 'ui', 'pay', 'db'], rate: 0.6, reply: true }],
          stats: { svc: '4', tx: ['inside each service', 'ok'], chg: '1', iso: ['no', 'warn'] },
          html: '<p>Four <b>coarse domain services</b>, each deployed on its own, behind one web app. They all use one <b>shared database</b>, so each service still gets real transactions and reports query one place.</p>' },
        { title: 'A shared table changes', tag: 'COST', show: ['users', 'ui', 'pol', 'intake', 'assess', 'pay', 'db'], links: [0, 1, 2, 3, 4, 5, 6, 7, 8], state: { db: 'hot', intake: 'hot', assess: 'hot', pay: 'hot' },
          flows: [{ path: ['users', 'ui', 'intake', 'db'], rate: 0.8, reply: true }],
          stats: { svc: '4', tx: ['inside each service', 'ok'], chg: ['3', 'bad'], iso: ['no', 'warn'] },
          html: '<p>Someone renames a column in the shared <code>claims</code> table. Intake, Assessment and Payout all read it, so all three must change and <b>redeploy together</b>. That is the static coupling of a shared database.</p>' },
        { title: 'Split the schema', tag: 'FIX', show: ['users', 'ui', 'pol', 'intake', 'assess', 'pay', 'db'], links: [0, 1, 2, 3, 4, 5, 6, 7, 8], state: { db: 'new' },
          flows: [{ path: ['users', 'ui', 'intake', 'db'], rate: 1.4, reply: true }, { path: ['users', 'ui', 'assess', 'db'], rate: 1, reply: true }],
          stats: { svc: '4', tx: ['inside each service', 'ok'], chg: ['1', 'ok'], iso: ['no', 'warn'] },
          html: '<p>The database stays, but each service now <b>owns its own tables</b> and has its own database user. Only a few reference tables are shared. A change to Intake\'s tables touches only Intake.</p>' },
        { title: 'One service gets its own store', tag: 'OPTION', show: ['users', 'ui', 'pol', 'intake', 'assess', 'pay', 'db', 'paydb'], links: [0, 1, 2, 3, 4, 5, 6, 7, 9], state: { paydb: 'new' },
          flows: [{ path: ['users', 'ui', 'pay', 'paydb'], rate: 1, reply: true }, { path: ['users', 'ui', 'intake', 'db'], rate: 1, reply: true }],
          stats: { svc: '4', tx: ['inside each service', 'ok'], chg: ['1', 'ok'], iso: ['yes', 'ok'] },
          html: '<p>Payout handles bank details and must pass a stricter audit, so it gets a <b>separate database</b>. The style allows mixing: shared where it is convenient, separate where a driver demands it.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.3 an ESB in the middle */
  reg('esb-story', function (host) {
    DK.story(host, {
      height: 340, layout: 'screen',
      nodes: {
        crm: { label: 'CRM', sub: 'Siebel-era', kind: 'box', x: -6, z: -2.2 },
        web: { label: 'Web shop', x: -6, z: 2.2 },
        esb: { label: 'Enterprise bus', sub: 'routing · mapping · rules', kind: 'lb', x: -0.5, z: 0, scale: 1.5 },
        bill: { label: 'Billing', kind: 'box', x: 5, z: -2.8 },
        stock: { label: 'Stock', x: 5, z: 0 },
        ship: { label: 'Shipping', x: 5, z: 2.8 },
        loyal: { label: 'Loyalty', sub: 'new', x: -0.5, z: 3.4 }
      },
      links: [['crm', 'esb'], ['web', 'esb'], ['esb', 'bill'], ['esb', 'stock'], ['esb', 'ship'], ['web', 'stock'], ['web', 'ship'], ['esb', 'loyal']],
      stats: [{ id: 'reuse', label: 'Reuse', icon: '♻' }, { id: 'team', label: 'Teams waiting on bus team', icon: '⏳' }, { id: 'spof', label: 'Single point of failure', icon: '⚠' }, { id: 'lead', label: 'Lead time for a change', icon: '📅' }],
      steps: [
        { title: 'Everything through the bus', tag: 'SOA', show: ['crm', 'web', 'esb', 'bill', 'stock', 'ship'], links: [0, 1, 2, 3, 4],
          flows: [{ path: ['web', 'esb', 'stock'], rate: 1.2, reply: true }, { path: ['crm', 'esb', 'bill'], rate: 0.8, reply: true }, { path: ['web', 'esb', 'ship'], rate: 0.8, reply: true }],
          stats: { reuse: ['high', 'ok'], team: '1', spof: ['the bus', 'warn'], lead: '2 weeks' },
          html: '<p>In classic SOA every call passes the <b>enterprise service bus</b>. It routes messages, translates formats between old and new systems, and runs business rules. Any system can reuse any service.</p>' },
        { title: 'A new service joins', tag: 'CHANGE', show: ['crm', 'web', 'esb', 'bill', 'stock', 'ship', 'loyal'], links: [0, 1, 2, 3, 4, 7], state: { esb: 'hot', loyal: 'new' },
          flows: [{ path: ['web', 'esb', 'stock'], rate: 1, reply: true }],
          stats: { reuse: ['high', 'ok'], team: ['4', 'bad'], spof: ['the bus', 'warn'], lead: ['6 weeks', 'bad'] },
          html: '<p>Adding Loyalty needs new routes, mappings and rules <b>inside the bus</b>, written by the one integration team. Four product teams are now waiting in their queue. The bus has become the bottleneck for change.</p>' },
        { title: 'The bus goes down', tag: 'FAILURE', show: ['crm', 'web', 'esb', 'bill', 'stock', 'ship', 'loyal'], links: [0, 1, 2, 3, 4, 7], state: { esb: 'down' },
          flows: [{ path: ['web', 'esb'], kind: 'fail', rate: 1.6 }, { path: ['crm', 'esb'], kind: 'fail', rate: 0.8 }],
          stats: { reuse: 'high', team: '4', spof: ['everything stops', 'bad'], lead: '6 weeks' },
          html: '<p>When the bus fails, <b>every</b> system stops talking to every other one at once.</p>' },
        { title: 'Smart endpoints, dumb pipes', tag: 'LATER', show: ['web', 'stock', 'ship', 'crm', 'bill'], links: [5, 6],
          flows: [{ path: ['web', 'stock'], rate: 1.4, reply: true }, { path: ['web', 'ship'], rate: 1, reply: true }],
          stats: { reuse: ['by API', 'ok'], team: ['0', 'ok'], spof: ['none shared', 'ok'], lead: ['days', 'ok'] },
          html: '<p>Microservices reversed the idea: services call each other\'s <b>APIs directly</b> (or publish events) and the network in between stays simple. The logic lives in the services, owned by their teams. Billing and CRM still need the old adapters until they are replaced.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.4 a city of services */
  reg('city-story', function (host) {
    DK.story(host, {
      height: 360, layout: 'screen',
      nodes: {
        users: { label: 'shoppers', kind: 'crowd', x: -8.5, z: 0 },
        gw: { label: 'Gateway', kind: 'lb', x: -5, z: 0 },
        cat: { label: 'Catalogue', x: -1, z: -2.3 },
        cat2: { label: 'Catalogue', sub: 'copy 2', x: -1, z: -4.6 },
        ord: { label: 'Orders', x: -1, z: 0 },
        pay: { label: 'Payments', x: -1, z: 2.4 },
        catdb: { label: 'Catalogue DB', kind: 'db', x: 3.2, z: -3.4 },
        orddb: { label: 'Orders DB', kind: 'db', x: 3.2, z: -1.1 },
        paydb: { label: 'Payments DB', kind: 'db', x: 3.2, z: 3.3 },
        ev: { label: 'events', kind: 'queue', x: 2.8, z: 1.1 },
        ship: { label: 'Shipping', x: 6.4, z: 1.1 }
      },
      links: [['users', 'gw'], ['gw', 'cat'], ['gw', 'ord'], ['gw', 'pay'], ['cat', 'catdb'], ['ord', 'orddb'], ['pay', 'paydb'], ['ord', 'ev', 'async'], ['ev', 'ship', 'async'], ['gw', 'cat2'], ['cat2', 'catdb']],
      stats: [{ id: 'svc', label: 'Services running', icon: '⬡' }, { id: 'ok', label: 'Orders succeeding', icon: '✓' }, { id: 'dep', label: 'Being deployed', icon: '🚀' }, { id: 'cost', label: 'Servers', icon: '$' }],
      steps: [
        { title: 'Each building owns its storeroom', tag: 'SETUP', show: ['users', 'gw', 'cat', 'ord', 'pay', 'catdb', 'orddb', 'paydb'],
          flows: [{ path: ['users', 'gw', 'cat', 'catdb'], rate: 1.6, reply: true }, { path: ['users', 'gw', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['users', 'gw', 'pay', 'paydb'], rate: 0.7, reply: true }],
          stats: { svc: '3', ok: ['100%', 'ok'], dep: 'none', cost: '3' },
          html: '<p>The shop is a small city. Each service covers one business capability and <b>owns its own database</b>. Nobody else opens that storeroom; they ask through the front door (the API).</p>' },
        { title: 'Events instead of calls', tag: 'ASYNC', show: ['users', 'gw', 'cat', 'ord', 'pay', 'catdb', 'orddb', 'paydb', 'ev', 'ship'], state: { ship: 'new' },
          flows: [{ path: ['users', 'gw', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['ord', 'ev', 'ship'], kind: 'evt', rate: 1 }, { path: ['users', 'gw', 'cat', 'catdb'], rate: 1.4, reply: true }],
          stats: { svc: '4', ok: ['100%', 'ok'], dep: 'none', cost: '4' },
          html: '<p>Shipping joins by <b>listening to order events</b> (pink). Orders did not change at all, and does not wait for Shipping.</p>' },
        { title: 'Deploy one, the rest keep going', tag: 'INDEPENDENCE', show: ['users', 'gw', 'cat', 'ord', 'pay', 'catdb', 'orddb', 'paydb', 'ev', 'ship'], state: { pay: 'new' },
          flows: [{ path: ['users', 'gw', 'cat', 'catdb'], rate: 1.6, reply: true }, { path: ['users', 'gw', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['ord', 'ev', 'ship'], kind: 'evt', rate: 0.8 }],
          stats: { svc: '4', ok: ['100%', 'ok'], dep: ['Payments v2.3', 'warn'], cost: '4' },
          html: '<p>The Payments team ships a new version at 14:00 on a Tuesday. Only Payments restarts (rolling, one copy at a time); browsing, orders and shipping never notice. In a monolith the whole shop would redeploy.</p>' },
        { title: 'One building goes dark', tag: 'FAULT ISOLATION', show: ['users', 'gw', 'cat', 'ord', 'pay', 'catdb', 'orddb', 'paydb', 'ev', 'ship'], state: { ship: 'down' },
          flows: [{ path: ['users', 'gw', 'cat', 'catdb'], rate: 1.6, reply: true }, { path: ['users', 'gw', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['ord', 'ev'], kind: 'evt', rate: 1 }],
          stats: { svc: '3 of 4', ok: ['100%', 'ok'], dep: 'none', cost: '4' },
          html: '<p>Shipping crashes. Orders still succeed: their events wait in the stream, and Shipping will catch up when it returns. The failure stays inside one building.</p>' },
        { title: 'Scale only the busy district', tag: 'SCALING', show: ['users', 'gw', 'cat', 'cat2', 'ord', 'pay', 'catdb', 'orddb', 'paydb', 'ev', 'ship'], state: { cat2: 'new' },
          flows: [{ path: ['users', 'gw', 'cat', 'catdb'], rate: 1.6, reply: true }, { path: ['users', 'gw', 'cat2', 'catdb'], rate: 1.6, reply: true }, { path: ['users', 'gw', 'ord', 'orddb'], rate: 0.6, reply: true }],
          stats: { svc: '4', ok: ['100%', 'ok'], dep: 'none', cost: ['5', 'ok'] },
          html: '<p>A sale brings ten times more browsing but the same number of payments. Only <b>Catalogue</b> gets an extra copy. You pay for what is busy, not for the whole shop.</p>' },
        { title: 'The bill for independence', tag: 'COST', show: ['users', 'gw', 'cat', 'cat2', 'ord', 'pay', 'catdb', 'orddb', 'paydb', 'ev', 'ship'], state: { gw: 'hot', ev: 'hot' },
          flows: [{ path: ['users', 'gw', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['ord', 'ev', 'ship'], kind: 'evt', rate: 1 }],
          stats: { svc: '4', ok: '100%', dep: 'none', cost: ['5 + gateway, stream, tracing', 'warn'] },
          html: '<p>None of this is free: a gateway, an event stream, tracing, central logs, a pipeline per service, and data spread over four databases with no joins between them. Worth it for many teams and uneven load; too much for a small team.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.5 events through a broker */
  reg('broker-story', function (host) {
    DK.story(host, {
      height: 340, layout: 'screen',
      nodes: {
        users: { label: 'customers', kind: 'crowd', x: -8.5, z: 0 },
        ord: { label: 'Orders', sub: 'publisher', x: -4.4, z: 0 },
        mail: { label: 'Email', x: 4.6, z: -2.8 },
        pts: { label: 'Loyalty', x: 4.6, z: 0 },
        an: { label: 'Analytics', x: 4.6, z: 2.8 },
        broker: { label: 'Broker', sub: 'topic: orders', kind: 'queue', x: 0, z: 0, scale: 1.2 },
        fraud: { label: 'Fraud check', sub: 'new', x: 0.6, z: 3.4 }
      },
      links: [['users', 'ord'], ['ord', 'mail'], ['ord', 'pts'], ['ord', 'an'], ['ord', 'broker', 'async'], ['broker', 'mail', 'async'], ['broker', 'pts', 'async'], ['broker', 'an', 'async'], ['broker', 'fraud', 'async']],
      stats: [{ id: 'wait', label: 'Checkout time', icon: '⏱' }, { id: 'fail', label: 'Failed orders', icon: '✕' }, { id: 'lag', label: 'Events waiting', icon: '✉' }, { id: 'pub', label: 'Changes to Orders', icon: '✎' }],
      steps: [
        { title: 'Orders calls everyone', tag: 'BEFORE', show: ['users', 'ord', 'mail', 'pts', 'an'], links: [0, 1, 2, 3],
          flows: [{ path: ['users', 'ord'], rate: 1.2, reply: true }, { path: ['ord', 'mail'], rate: 1.2, reply: true }, { path: ['ord', 'pts'], rate: 1.2, reply: true }, { path: ['ord', 'an'], rate: 1.2, reply: true }],
          stats: { wait: '320 ms', fail: ['0', 'ok'], lag: '—', pub: '—' },
          html: '<p>Checkout calls Email, Loyalty and Analytics one after another and waits for each. The customer waits for all of them.</p>' },
        { title: 'Email is slow', tag: 'PROBLEM', show: ['users', 'ord', 'mail', 'pts', 'an'], links: [0, 1, 2, 3], state: { mail: 'hot', ord: 'hot' },
          flows: [{ path: ['users', 'ord'], rate: 0.6, reply: true }, { path: ['ord', 'mail'], kind: 'fail', rate: 0.8 }],
          stats: { wait: ['30 s', 'bad'], fail: ['12%', 'bad'], lag: '—', pub: '—' },
          html: '<p>The email provider slows down. Checkout waits on it, times out, and <b>orders fail</b> because a "thank you" email could not be sent.</p>' },
        { title: 'Publish one fact', tag: 'EVENTS', show: ['users', 'ord', 'broker', 'mail', 'pts', 'an'], links: [0, 4, 5, 6, 7],
          flows: [{ path: ['users', 'ord'], rate: 1.4, reply: true }, { path: ['ord', 'broker', 'mail'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker', 'pts'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker', 'an'], kind: 'evt', rate: 1 }],
          stats: { wait: ['60 ms', 'ok'], fail: ['0', 'ok'], lag: '0', pub: '—' },
          html: '<p>Orders now publishes <b>OrderPlaced</b> to a broker and answers the customer at once. Each consumer receives its own copy (pink) and works in its own time.</p>' },
        { title: 'A consumer is down for an hour', tag: 'RESILIENCE', show: ['users', 'ord', 'broker', 'mail', 'pts', 'an'], links: [0, 4, 5, 6, 7], state: { mail: 'down', broker: 'hot' },
          flows: [{ path: ['users', 'ord'], rate: 1.4, reply: true }, { path: ['ord', 'broker', 'pts'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker', 'an'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker'], kind: 'evt', rate: 1 }],
          stats: { wait: ['60 ms', 'ok'], fail: ['0', 'ok'], lag: ['3,400 for Email', 'warn'], pub: '—' },
          html: '<p>Email is down from 18:00 to 19:00. Orders, Loyalty and Analytics carry on. The broker <b>keeps Email\'s events</b>; the pile grows to 3,400.</p>' },
        { title: 'It catches up', tag: 'RECOVERY', show: ['users', 'ord', 'broker', 'mail', 'pts', 'an'], links: [0, 4, 5, 6, 7], state: { mail: 'new' },
          flows: [{ path: ['users', 'ord'], rate: 1.2, reply: true }, { path: ['broker', 'mail'], kind: 'evt', rate: 6 }, { path: ['ord', 'broker', 'pts'], kind: 'evt', rate: 1 }],
          stats: { wait: ['60 ms', 'ok'], fail: ['0', 'ok'], lag: ['draining…', 'ok'], pub: '—' },
          html: '<p>Email comes back and works through its backlog quickly. Customers get their emails late, but every order succeeded. Because events can be delivered twice during recovery, Email skips event ids it has already handled.</p>' },
        { title: 'A new listener', tag: 'EXTENSIBILITY', show: ['users', 'ord', 'broker', 'mail', 'pts', 'an', 'fraud'], links: [0, 4, 5, 6, 7, 8], state: { fraud: 'new' },
          flows: [{ path: ['users', 'ord'], rate: 1.2, reply: true }, { path: ['ord', 'broker', 'fraud'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker', 'mail'], kind: 'evt', rate: 1 }, { path: ['ord', 'broker', 'pts'], kind: 'evt', rate: 1 }],
          stats: { wait: ['60 ms', 'ok'], fail: ['0', 'ok'], lag: '0', pub: ['none', 'ok'] },
          html: '<p>The risk team adds <b>Fraud check</b> by subscribing to the same topic. Orders did not change a single line.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.6 a ticket spike */
  reg('spike-story', function (host) {
    DK.story(host, {
      height: 350, layout: 'screen',
      nodes: {
        users: { label: 'fans', kind: 'crowd', x: -8.5, z: 0, scale: 1.2 },
        lb: { label: 'Router', kind: 'lb', x: -5, z: 0 },
        app: { label: 'Ticket app', sub: '4 copies', x: -1.5, z: 0 },
        pu1: { label: 'Unit 1', x: -1.5, z: -3.4 },
        pu2: { label: 'Unit 2', x: -1.5, z: -1.1 },
        pu3: { label: 'Unit 3', x: -1.5, z: 1.1 },
        pu4: { label: 'Unit 4', sub: 'auto-added', x: -1.5, z: 3.4 },
        grid: { label: 'Data grid', sub: 'in memory', kind: 'cache', x: 2.4, z: 0 },
        pump: { label: 'Data pump', kind: 'queue', x: 4.6, z: 2.6 },
        db: { label: 'Database', kind: 'db', x: 7, z: 0 }
      },
      links: [['users', 'lb'], ['lb', 'app'], ['app', 'db'], ['lb', 'pu1'], ['lb', 'pu2'], ['lb', 'pu3'], ['lb', 'pu4'], ['pu1', 'grid'], ['pu2', 'grid'], ['pu3', 'grid'], ['pu4', 'grid'], ['grid', 'pump', 'async'], ['pump', 'db', 'async']],
      stats: [{ id: 'rps', label: 'Requests / s', icon: '👥' }, { id: 'p99', label: 'Slowest 1%', icon: '⏱' }, { id: 'err', label: 'Errors', icon: '✕' }, { id: 'dbl', label: 'Database load', icon: '🛢' }],
      steps: [
        { title: 'A quiet Tuesday', tag: 'SETUP', show: ['users', 'lb', 'app', 'db'], links: [0, 1, 2],
          flows: [{ path: ['users', 'lb', 'app', 'db'], rate: 0.8, reply: true }],
          stats: { rps: '40', p99: ['120 ms', 'ok'], err: ['0%', 'ok'], dbl: ['10%', 'ok'] },
          html: '<p>A normal design: the app reads and writes the database on every request. At 40 requests per second, everything is calm.</p>' },
        { title: '10:00, tickets go on sale', tag: 'SPIKE', show: ['users', 'lb', 'app', 'db'], links: [0, 1, 2], state: { db: 'hot', app: 'hot' },
          flows: [{ path: ['users', 'lb', 'app', 'db'], rate: 1.4, reply: true }, { path: ['users', 'lb', 'app', 'db'], kind: 'fail', rate: 2.4 }],
          stats: { rps: ['1,200', 'warn'], p99: ['12 s', 'bad'], err: ['65%', 'bad'], dbl: ['300%', 'bad'] },
          html: '<p>1,200 requests per second arrive. More app copies would start in seconds, but every one of them hits the <b>same database</b>, which handles about 400. It is the wall.</p>' },
        { title: 'Processing units with memory', tag: 'SPACE-BASED', show: ['users', 'lb', 'pu1', 'pu2', 'pu3', 'grid', 'pump', 'db'], links: [0, 3, 4, 5, 7, 8, 9, 11, 12],
          flows: [{ path: ['users', 'lb', 'pu1', 'grid'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'pu2', 'grid'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'pu3', 'grid'], rate: 1.2, reply: true }, { path: ['grid', 'pump', 'db'], kind: 'evt', rate: 0.6 }],
          stats: { rps: '1,200', p99: ['190 ms', 'ok'], err: ['0%', 'ok'], dbl: ['30%', 'ok'] },
          html: '<p>Now identical <b>processing units</b> keep seats and orders in a replicated <b>in-memory data grid</b>. Requests never wait for the database. Changes flow out through a <b>data pump</b> (pink), and the database is updated calmly in the background.</p>' },
        { title: 'Scale out with the crowd', tag: 'ELASTICITY', show: ['users', 'lb', 'pu1', 'pu2', 'pu3', 'pu4', 'grid', 'pump', 'db'], links: [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], state: { pu4: 'new' },
          flows: [{ path: ['users', 'lb', 'pu1', 'grid'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'pu2', 'grid'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'pu3', 'grid'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'pu4', 'grid'], rate: 1.2, reply: true }, { path: ['grid', 'pump', 'db'], kind: 'evt', rate: 0.6 }],
          stats: { rps: ['2,000', 'warn'], p99: ['200 ms', 'ok'], err: ['0%', 'ok'], dbl: ['35%', 'ok'] },
          html: '<p>The crowd doubles. The deployment manager adds a unit; it loads the data it needs from the grid and starts serving within seconds. The database barely notices.</p>' },
        { title: 'A unit crashes', tag: 'FAILURE', show: ['users', 'lb', 'pu1', 'pu2', 'pu3', 'pu4', 'grid', 'pump', 'db'], links: [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], state: { pu2: 'down' },
          flows: [{ path: ['users', 'lb', 'pu1', 'grid'], rate: 1.4, reply: true }, { path: ['users', 'lb', 'pu3', 'grid'], rate: 1.4, reply: true }, { path: ['users', 'lb', 'pu4', 'grid'], rate: 1.4, reply: true }, { path: ['grid', 'pump', 'db'], kind: 'evt', rate: 0.6 }],
          stats: { rps: '2,000', p99: ['260 ms', 'ok'], err: ['0.1%', 'warn'], dbl: '35%' },
          html: '<p>Unit 2 dies. Because the grid is <b>replicated</b>, its data still exists in the other units, and the router stops sending it work. The price of this safety: lots of memory, replication traffic, and a database that is always a little behind.</p>' }
      ]
    });
  });
  /* -------------------------------------------------- 5.7 serverless or always-on: the cost slider */
  reg('serverless-cost', function (host) {
    // Assumed prices (illustrative): $0.20 per million calls + $0.0000167 per GB-second; 200 ms at 0.5 GB per call.
    // Always-on: at least 2 small servers at $35/month for availability, each comfortable up to 300 requests/second at peak.
    var shape = 0, SHAPES = [['Steady traffic', 2], ['Spiky traffic', 20]];
    function fnCost(m) { return m * 0.2 + m * 1e6 * 0.1 * 0.0000167; }
    function srvCost(m) { var avg = m * 1e6 / (30 * 86400), peak = avg * SHAPES[shape][1]; return Math.max(2, Math.ceil(peak / 300)) * 35; }
    function money(v) { return v < 10 ? '$' + v.toFixed(2) : '$' + Math.round(v).toLocaleString('en-US'); }
    function reqs(m) { return m < 1 ? Math.round(m * 1000) + ' thousand' : m < 1000 ? (m < 10 ? m.toFixed(1) : Math.round(m)) + ' million' : (m / 1000).toFixed(1) + ' billion'; }
    var pos = 30; // slider 0..100 on a log scale from 0.1 to 2,000 million requests per month
    function mOf(p) { return Math.pow(10, -1 + p / 100 * 4.3); }
    var ready = false;
    window.awTabs(host, SHAPES.map(function (x) { return x[0]; }), function (i) { shape = i; if (ready) draw(); }, 0);
    var out = el('b');
    var input = el('input', { type: 'range', min: 0, max: 100, step: 1, value: pos, class: 'dk-range', 'aria-label': 'Requests per month' });
    input.addEventListener('input', function () { pos = +input.value; draw(); });
    host.appendChild(el('div', { class: 'aw-row' }, [el('span', { text: 'Requests per month' }), input, out]));
    var chart = el('div'), tiles = el('div', { class: 'aw-grid' }), note = el('p', { class: 'w-note' });
    host.appendChild(tiles); host.appendChild(chart); host.appendChild(note);
    function draw() {
      ready = true;
      var m = mOf(pos), f = fnCost(m), sv = srvCost(m);
      out.textContent = reqs(m);
      var W = 700, H = 260, L = 64, R = 16, T = 16, B = 44;
      function X(p) { return L + p / 100 * (W - L - R); }
      var maxC = 5000;
      function Y(c) { var v = Math.log10(Math.max(0.1, c)) + 1; return H - B - v / (Math.log10(maxC) + 1) * (H - T - B - 18); }
      var pf = '', ps = '';
      for (var p = 0; p <= 100; p += 1) { var mm = mOf(p); pf += (p ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(fnCost(mm)).toFixed(1); ps += (p ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(srvCost(mm)).toFixed(1); }
      var g = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly cost of functions and of always-on servers">';
      [1, 10, 100, 1000].forEach(function (c) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(c) + '" y2="' + Y(c) + '" stroke="#e5e7eb"/><text x="' + (L - 8) + '" y="' + (Y(c) + 4) + '" text-anchor="end" font-size="12" fill="#61697f">$' + c + '</text>'; });
      [[0.1, '100k'], [1, '1M'], [10, '10M'], [100, '100M'], [1000, '1B']].forEach(function (a) { var pp = (Math.log10(a[0]) + 1) / 4.3 * 100; g += '<text x="' + X(pp) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#61697f">' + a[1] + '</text>'; });
      g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#61697f">requests per month (log scale)</text>';
      g += '<text x="14" y="' + ((T + H - B) / 2) + '" transform="rotate(-90 14 ' + ((T + H - B) / 2) + ')" text-anchor="middle" font-size="12" font-weight="700" fill="#61697f">monthly cost</text>';
      g += '<path d="' + ps + '" fill="none" stroke="#4f46e5" stroke-width="3"/><path d="' + pf + '" fill="none" stroke="#d97706" stroke-width="3"/>';
      g += '<line x1="' + X(pos) + '" x2="' + X(pos) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#1d2233" stroke-dasharray="4 4"/>';
      g += '<circle cx="' + X(pos) + '" cy="' + Y(f) + '" r="6" fill="#d97706"/><circle cx="' + X(pos) + '" cy="' + Y(sv) + '" r="6" fill="#4f46e5"/>';
      g += '<rect x="' + (L + 8) + '" y="' + T + '" width="12" height="12" fill="#d97706"/><text x="' + (L + 26) + '" y="' + (T + 11) + '" font-size="13" fill="#1d2233">Functions (pay per use)</text>';
      g += '<rect x="' + (L + 200) + '" y="' + T + '" width="12" height="12" fill="#4f46e5"/><text x="' + (L + 218) + '" y="' + (T + 11) + '" font-size="13" fill="#1d2233">Always-on servers (sized for the peak)</text>';
      chart.innerHTML = g + '</svg>';
      tiles.innerHTML = '';
      tiles.appendChild(el('div', { class: 'aw-tile' }, [el('div', { text: 'Functions' }), el('b', { text: money(f) + ' / month' })]));
      tiles.appendChild(el('div', { class: 'aw-tile' }, [el('div', { text: 'Servers' }), el('b', { text: money(sv) + ' / month' })]));
      var ratio = f / sv;
      note.textContent = ratio < 0.5 ? 'Functions win easily here: the servers would sit mostly idle, and you pay for them anyway.' :
        ratio < 1.5 ? 'Close to the crossover. Other factors decide: cold starts, operations effort, lock-in.' :
        'At this steady volume, always-on servers are cheaper. Per-use pricing adds up when something is busy all the time.' + (shape === 1 ? ' Notice the crossover moves right with spiky traffic: servers must be sized for the peak.' : '');
    }
    draw();
  });

  /* -------------------------------------------------- 5.8 choosing a style: a decision tree */
  reg('style-tree', function (host) {
    var N = {
      q1: { q: 'Do parts of the system need different characteristics (scaling, availability, release pace)?', why: 'This is the quantum question from Lesson 3.5. One set of needs = one deployment unit.', x: 450, y: 34, yes: 'c', no: 'a', short: 'Different needs per part?' },
      a: { q: 'Will you add many variations, such as per-customer or per-country rules?', why: 'A stable core with plug-ins keeps variations apart.', x: 170, y: 104, yes: 'mk', no: 'b', short: 'Many variations?' },
      b: { q: 'Does data mainly flow through a series of processing steps?', why: 'Pipelines fit step-by-step transformations.', x: 250, y: 174, yes: 'pl', no: 'mm', short: 'Data flows in steps?' },
      c: { q: 'Are there three or more teams that need to release independently?', why: 'Independent teams are the main reason microservices pay off.', x: 680, y: 104, yes: 'd', no: 'e', short: '3+ independent teams?' },
      d: { q: 'Is the work mostly reactions to things that happened (events)?', why: 'Events decouple teams even further.', x: 450, y: 174, yes: 'edm', no: 'ms', short: 'Mostly events?' },
      e: { q: 'Are there huge sudden spikes where the database is the wall?', why: 'Space-based takes the database off the busy path.', x: 730, y: 174, yes: 'sb', no: 'f', short: 'Huge spikes?' },
      f: { q: 'Is the work mostly reactions to events, done asynchronously?', why: 'Event-driven suits independent reactions; otherwise a few coarse services are simplest.', x: 790, y: 244, yes: 'ed', no: 'svc', short: 'Mostly events?' },
      mk: { leaf: 'Microkernel', x: 56, text: 'A stable core plus plug-ins for each variation (Lesson 4.5).' },
      pl: { leaf: 'Pipeline', x: 168, text: 'Filters connected by pipes, each doing one step (Lesson 4.4).' },
      mm: { leaf: 'Modular monolith', x: 280, text: 'One deployment unit with strong domain modules. The best default for most new systems (Lesson 4.2).' },
      edm: { leaf: 'Event-driven microservices', x: 392, text: 'Independent services that mostly communicate through events (Lessons 5.4 and 5.5).' },
      ms: { leaf: 'Microservices', x: 504, text: 'Independently deployable services per capability, each with its own data (Lesson 5.4).' },
      sb: { leaf: 'Space-based (for the spiky part)', x: 616, text: 'Processing units with an in-memory grid for the spiky feature; the rest can stay simpler (Lesson 5.6).' },
      ed: { leaf: 'Event-driven', x: 728, text: 'Components publish facts and react to each other through a broker (Lesson 5.5).' },
      svc: { leaf: 'Service-based', x: 840, text: 'A handful of coarse domain services, often with a shared database (Lesson 5.2).' }
    };
    var path = ['q1'], answers = [];
    var svgBox = el('div'), card = el('div', { class: 'aw-panel' });
    host.appendChild(svgBox); host.appendChild(card);
    function pos(id) { var n = N[id]; return n.leaf ? { x: n.x, y: 314 } : { x: n.x, y: n.y }; }
    function draw() {
      var cur = path[path.length - 1];
      var g = '<svg class="aw-svg" viewBox="0 0 900 350" role="img" aria-label="Decision tree for choosing a style">';
      Object.keys(N).forEach(function (id) {
        var n = N[id]; if (n.leaf) return;
        ['yes', 'no'].forEach(function (k) {
          var c = n[k], a = pos(id), b = pos(c), on = false;
          for (var i = 0; i < path.length - 1; i++) if (path[i] === id && path[i + 1] === c) on = true;
          g += '<line x1="' + a.x + '" y1="' + (a.y + 16) + '" x2="' + b.x + '" y2="' + (b.y - 20) + '" stroke="' + (on ? '#4f46e5' : '#d6d3d1') + '" stroke-width="' + (on ? 4 : 2) + '"/>';
          var lx = a.x + (b.x - a.x) * 0.3, ly = a.y + 16 + (b.y - 20 - a.y - 16) * 0.3, right = b.x >= a.x;
          g += '<text x="' + (lx + (right ? 7 : -7)) + '" y="' + (ly + 4) + '" text-anchor="' + (right ? 'start' : 'end') + '" style="font-size:12px;font-weight:700" fill="' + (on ? '#4f46e5' : '#a8a29e') + '">' + (k === 'yes' ? 'yes' : 'no') + '</text>';
        });
      });
      Object.keys(N).forEach(function (id) {
        var n = N[id], p = pos(id), onPath = path.indexOf(id) !== -1, isCur = id === cur;
        if (n.leaf) {
          var words = n.leaf.replace(' (for the spiky part)', '').split(' '), l1 = words[0], l2 = words.slice(1).join(' ');
          g += '<rect x="' + (p.x - 52) + '" y="' + (p.y - 22) + '" width="104" height="48" rx="10" fill="' + (isCur ? '#4f46e5' : '#f5f5f4') + '" stroke="' + (isCur ? '#4f46e5' : '#d6d3d1') + '" stroke-width="2"/>';
          g += '<text x="' + p.x + '" y="' + (p.y + (l2 ? -2 : 6)) + '" text-anchor="middle" style="font-size:12px;font-weight:700" fill="' + (isCur ? '#fff' : '#1d2233') + '">' + l1 + '</text>';
          if (l2) g += '<text x="' + p.x + '" y="' + (p.y + 14) + '" text-anchor="middle" style="font-size:12px;font-weight:700" fill="' + (isCur ? '#fff' : '#1d2233') + '">' + l2 + '</text>';
        } else {
          g += '<rect x="' + (p.x - 78) + '" y="' + (p.y - 18) + '" width="156" height="34" rx="17" fill="' + (isCur ? '#fef3c7' : onPath ? '#e0e7ff' : '#fff') + '" stroke="' + (isCur ? '#d97706' : onPath ? '#4f46e5' : '#d6d3d1') + '" stroke-width="2"/>';
          g += '<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" style="font-size:12px;font-weight:600" fill="#1d2233">' + n.short + '</text>';
        }
      });
      svgBox.innerHTML = g + '</svg>';
      card.innerHTML = '';
      var n = N[cur];
      if (n.leaf) {
        card.appendChild(el('div', { class: 'aw-pill', text: 'Suggested starting style' }));
        card.appendChild(el('h4', { text: n.leaf }));
        card.appendChild(el('p', { text: n.text }));
        card.appendChild(el('p', { class: 'w-note', text: 'Your answers: ' + answers.join(' · ') + '. Check this against your drivers and record it in an ADR; real systems often combine styles.' }));
      } else {
        card.appendChild(el('div', { class: 'aw-pill', text: 'Question ' + path.length }));
        card.appendChild(el('h4', { text: n.q }));
        card.appendChild(el('p', { class: 'w-note', text: n.why }));
        var row = el('div', { class: 'w-row' });
        [['yes', 'Yes'], ['no', 'No']].forEach(function (k) {
          row.appendChild(el('button', { type: 'button', class: 'btn small' + (k[0] === 'yes' ? ' primary' : ''), text: k[1], onclick: function () { answers.push(n.short.replace('?', '') + ': ' + k[1].toLowerCase()); path.push(n[k[0]]); draw(); } }));
        });
        card.appendChild(row);
      }
      var nav = el('div', { class: 'w-row' });
      if (path.length > 1) nav.appendChild(el('button', { type: 'button', class: 'btn small', text: '← Back', onclick: function () { path.pop(); answers.pop(); draw(); } }));
      if (path.length > 1) nav.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { path = ['q1']; answers = []; draw(); } }));
      card.appendChild(nav);
    }
    draw();
  });
})();
