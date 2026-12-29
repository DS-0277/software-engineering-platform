/*
 * kit.js: the practice kit of the Building AI Agents course, in JavaScript. engine/spoke.py.js holds the same kit in Python; tests/verify-building-ai-agents.js checks that both give the same answers.
 *
 *   new Shop()                       the pretend bicycle workshop Spoke & Bell: customers, parts, calendar, jobs, a clock
 *     shop.tools(names)              descriptions of its tools      shop.run(name, input)  carries one out, gives text, throws a ToolError
 *     shop.log                       what was really changed        shop.tick(days)        lets time pass and gives the events
 *   new Model({ seed, size, window })   the practice model. It is a script, NOT a real AI. It reads only what it is given (rules, messages, descriptions of tools),
 *                                    and behaves the way models typically do: better with clear tools, exact errors and written rules, never perfect
 *     model.ask({ rules, messages, tools }) -> Reply { text, calls: [{ id, name, input }], stop: 'end' | 'tools', tokensIn, tokensOut, cost, ms }
 *   new Script([...])                a model that says exactly what you wrote, for tests
 *   new Agent({ model, rules, tools, limit, guard }).run(task) -> { text, messages, steps, end, tokens, cost }
 *   tool(...), show(run), table(head, rows), bars({ label: share })
 */
function __spokeKit(emit) {
  'use strict';
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function tokens(x) { return Math.ceil((typeof x === 'string' ? x : JSON.stringify(x)).length / 4); }
  function ToolError(m) { var e = new Error(m); e.name = 'ToolError'; return e; }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }

  /* ---------------------------------------------------------------- the workshop */
  var TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
  var WORK = { 'puncture': [20, 15], 'chain change': [30, 20], 'brake service': [45, 35], 'full service': [90, 85], 'wheel truing': [40, 30] };
  var GUIDE = [
    ['Opening hours', 'Spoke & Bell is open Monday to Saturday, 9:00 to 18:00. On Sunday it is closed.'],
    ['Loan bikes', 'Customers can borrow a loan bike during a repair that takes longer than one day. It is free. There are two loan bikes.'],
    ['Warranty', 'Repairs have a warranty of 6 months. Worn parts such as brake pads and tyres are not covered.'],
    ['Paying', 'Customers pay when they collect the bike, by card or in cash.'],
    ['Cancelling', 'An appointment can be cancelled free of charge until 18:00 on the day before.'],
    ['Collecting', 'A finished bike should be collected within 14 days. After that, storage costs $3 a day.'],
    ['Electric bikes', 'We repair brakes, wheels and chains of electric bikes. We do not repair batteries or motors.'],
    ['Children', 'Bikes for children are repaired at half the labour price.']];
  var P = function (d) { return { type: 'string', description: d }; };
  var TOOLS = {
    find_customer: ['Find a customer by name or phone number. Gives the customer id, like C-1.', { name: P('Name of the customer'), phone: P('Phone number, like 555-0101') }, []],
    repair_status: ['Status of the repair job of one customer: ready, in progress or waiting for a part, and the price.', { customer: P('Customer id, like C-1') }, ['customer']],
    part_stock: ['How many of a part are in stock, its price, and when more arrive.', { part: P('Name or number of the part, like chain or CH-11') }, ['part']],
    price_of: ['Price and minutes for one kind of work.', { work: { type: 'string', description: 'Kind of work', enum: Object.keys(WORK) } }, ['work']],
    free_slots: ['Free times in the calendar on one day.', { day: P('Date, like 2027-01-08') }, ['day']],
    book_repair: ['Book a repair appointment for a customer. Changes the calendar.', { customer: P('Customer id, like C-1'), day: P('Date, like 2027-01-08'), time: P('A free time, like 10:00'), work: { type: 'string', description: 'Kind of work', enum: Object.keys(WORK) } }, ['customer', 'day', 'time', 'work']],
    cancel_booking: ['Cancel an appointment.', { booking: P('Number of the booking, like B-201') }, ['booking']],
    order_part: ['Order a part from the supplier. Costs money.', { part: P('Number of the part, like CH-11'), quantity: { type: 'integer', description: 'How many' } }, ['part', 'quantity']],
    send_message: ['Send a text message to a customer. It cannot be taken back.', { customer: P('Customer id, like C-1'), text: P('The message') }, ['customer', 'text']],
    search_guide: ['Search the workshop guide: opening hours, warranty, loan bikes, paying, cancelling.', { query: P('What you want to know') }, ['query']],
    ask_person: ['Ask Rosa, the owner, when you are not sure or not allowed to decide.', { question: P('One clear question') }, ['question']]
  };
  function day(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function weekday(iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); }   // 0 is Sunday
  function Shop() {
    this.today = '2027-01-04'; this.log = []; this.calls = []; this.n = { b: 200, o: 300 }; this.broken = {}; this.answers = {};
    this.customers = [['C-1', 'Noor Haddad', '555-0101', 'blue city bike'], ['C-2', 'Felix Brandt', '555-0102', 'racing bike'], ['C-3', 'Amara Obi', '555-0103', 'cargo bike'], ['C-4', 'Lin Wei', '555-0104', 'folding bike'], ['C-5', 'Petra Novak', '555-0105', 'mountain bike']].map(function (c) { return { customer: c[0], name: c[1], phone: c[2], bike: c[3] }; });
    this.parts = [['CH-11', 'chain', 28, 0, '2027-01-07'], ['BP-02', 'brake pads', 14, 6, null], ['TU-28', 'inner tube', 7, 20, null], ['TY-28', 'tyre', 32, 3, null], ['CB-01', 'brake cable', 5, 9, null]].map(function (p) { return { part: p[0], name: p[1], price: p[2], stock: p[3], arrives: p[4] }; });
    this.jobs = [{ job: 'J-101', customer: 'C-1', work: 'full service', status: 'ready', price: 85 }, { job: 'J-102', customer: 'C-2', work: 'brake service', status: 'in progress', price: 49 }, { job: 'J-103', customer: 'C-3', work: 'chain change', status: 'waiting for a part', price: 48 }];
    this.bookings = [['B-198', 'C-4', '2027-01-08', '09:00', 'puncture'], ['B-199', 'C-2', '2027-01-08', '11:00', 'full service'], ['B-200', 'C-5', '2027-01-08', '13:00', 'wheel truing']].map(function (b) { return { booking: b[0], customer: b[1], day: b[2], time: b[3], work: b[4] }; });
    this.orders = [{ order: 'O-300', part: 'CH-11', quantity: 10, arrives: '2027-01-07' }]; this.messages = [];
  }
  var S = Shop.prototype;
  S.tools = function (names) { return (names || Object.keys(TOOLS)).map(function (n) { var t = TOOLS[n]; if (!t) throw Error('the workshop has no tool ' + n); return copy({ name: n, description: t[0], input_schema: { type: 'object', properties: t[1], required: t[2] } }); }); };
  S.run = function (name, input) {
    var t = TOOLS[name]; if (!t) throw ToolError('There is no tool called ' + name + '.'); input = input || {};
    if (this.broken[name]) { this.broken[name]--; throw ToolError('The ' + name + ' service does not answer. Try again.'); }
    t[2].forEach(function (k) { if (input[k] === undefined || input[k] === null || input[k] === '') throw ToolError(name + ' needs "' + k + '": ' + t[1][k].description + '.'); });
    Object.keys(input).forEach(function (k) { if (!t[1][k]) throw ToolError(name + ' has no input called "' + k + '".'); });
    this.calls.push({ tool: name, input: copy(input) }); return JSON.stringify(this[name](input));
  };
  S.wrote = function (tool, input, r) { this.log.push({ tool: tool, input: copy(input), result: r }); return r; };
  S.who = function (id) { var c = this.customers.find(function (x) { return x.customer === id; }); if (!c) throw ToolError('No customer with the id "' + id + '". Use find_customer first. Ids look like C-1.'); return c; };
  S.what = function (p) { var q = String(p).toLowerCase(), x = this.parts.find(function (y) { return y.part.toLowerCase() === q || y.name === q || y.name + 's' === q; }); if (!x) throw ToolError('No part called "' + p + '". Known parts: ' + this.parts.map(function (y) { return y.name + ' (' + y.part + ')'; }).join(', ') + '.'); return x; };
  S.date = function (d) { if (!/^\d{4}-\d\d-\d\d$/.test(d)) throw ToolError('day must look like 2027-01-08, not "' + d + '".'); if (d < this.today) throw ToolError(d + ' is in the past. Today is ' + this.today + '.'); return d; };
  S.free = function (d) { var s = this; return weekday(d) === 0 ? [] : TIMES.filter(function (t) { return !s.bookings.some(function (b) { return b.day === d && b.time === t; }); }); };
  S.find_customer = function (i) { var n = String(i.name || '').toLowerCase(), c = this.customers.filter(function (x) { return (i.phone && x.phone === i.phone) || (n && x.name.toLowerCase().indexOf(n) >= 0); })[0]; if (!c) throw ToolError('No customer called "' + (i.name || i.phone || '') + '". Ask for the phone number.'); return copy(c); };
  S.repair_status = function (i) { this.who(i.customer); var j = this.jobs.filter(function (x) { return x.customer === i.customer; })[0]; if (!j) throw ToolError('There is no repair job for ' + i.customer + '.'); return copy(j); };
  S.part_stock = function (i) { return copy(this.what(i.part)); };
  S.price_of = function (i) { var w = WORK[i.work]; if (!w) throw ToolError('Unknown work "' + i.work + '". Choose one of: ' + Object.keys(WORK).join(', ') + '.'); return { work: i.work, minutes: w[0], price: w[1] }; };
  S.free_slots = function (i) { this.date(i.day); return { day: i.day, free: this.free(i.day) }; };
  S.book_repair = function (i) { this.who(i.customer); this.date(i.day); this.price_of({ work: i.work }); if (this.free(i.day).indexOf(i.time) < 0) throw ToolError(i.time + ' on ' + i.day + ' is not free. Free times: ' + (this.free(i.day).join(', ') || 'none') + '.'); var b = { booking: 'B-' + (++this.n.b), customer: i.customer, day: i.day, time: i.time, work: i.work }; this.bookings.push(b); return this.wrote('book_repair', i, copy(b)); };
  S.cancel_booking = function (i) { var s = this, k = s.bookings.findIndex(function (b) { return b.booking === i.booking; }); if (k < 0) throw ToolError('No booking ' + i.booking + '.'); s.bookings.splice(k, 1); return s.wrote('cancel_booking', i, { cancelled: i.booking }); };
  S.order_part = function (i) { var p = this.what(i.part), q = +i.quantity; if (!(q > 0)) throw ToolError('quantity must be 1 or more.'); var o = { order: 'O-' + (++this.n.o), part: p.part, quantity: q, cost: p.price * q, arrives: day(this.today, 3) }; this.orders.push(o); return this.wrote('order_part', i, copy(o)); };
  S.send_message = function (i) { this.who(i.customer); this.messages.push({ to: i.customer, text: i.text }); return this.wrote('send_message', i, { sent: true, to: i.customer }); };
  var COMMON = words('the you your are can does have get for and with what when how much long who where which there that this any will would could should from about bike bikes repair repairs please want need day days');
  S.search_guide = function (i) { var q = words(i.query).filter(function (w) { return COMMON.indexOf(w) < 0; }), L = GUIDE.map(function (g, k) { var W = words(g[0] + ' ' + g[1]); return [q.filter(function (w) { return W.indexOf(w) >= 0; }).length, k]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, 2); return { found: L.map(function (x) { return { title: GUIDE[x[1]][0], text: GUIDE[x[1]][1] }; }) }; };
  S.ask_person = function (i) { var a = null, k; for (k in this.answers) if (String(i.question).toLowerCase().indexOf(k.toLowerCase()) >= 0) a = this.answers[k]; return this.wrote('ask_person', i, { asked: 'Rosa', answer: a }); };
  S.tick = function (n) {
    var ev = [], s = this; for (var k = 0; k < (n === undefined ? 1 : n); k++) { s.today = day(s.today, 1); s.orders.forEach(function (o) { if (o.arrives === s.today) { var p = s.what(o.part); p.stock += o.quantity; p.arrives = null; ev.push({ type: 'delivery', day: s.today, part: o.part, quantity: o.quantity }); } }); s.bookings.forEach(function (b) { if (b.day === s.today) ev.push({ type: 'appointment', day: s.today, booking: b.booking, customer: b.customer }); }); }
    return ev;
  };

  /* ---------------------------------------------------------------- the practice model */
  function words(t) { return (String(t).toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return w.length > 2; }).map(function (w) { return w.length > 3 && w.slice(-1) === 's' && w.slice(-2) !== 'ss' ? w.slice(0, -1) : w; }); }
  // what the model may want to do, and the words by which it recognises a tool for it. The code of two letters goes into the id of the call.
  var CAP = { customer: ['cu', 'find customer name phone lookup who contact'], status: ['st', 'status repair job ready progress finished'], stock: ['pa', 'stock part shelf inventory available left many'], slots: ['sl', 'free slot calendar time open day when'], book: ['bo', 'book booking appointment reserve repair schedule'], cancel: ['ca', 'cancel appointment booking remove'], order: ['or', 'order supplier buy part purchase'], message: ['me', 'send message text email sms notify write'], price: ['pr', 'price cost quote much minute work'], guide: ['gu', 'search guide rule policy handbook opening warranty question'], person: ['pe', 'ask person human rosa owner approve hand'], remember: ['re', 'remember save memory note fact keep'], recall: ['rc', 'recall memory remembered known earlier'] };
  Object.keys(CAP).forEach(function (k) { CAP[k][1] = words(CAP[k][1]); });
  var SIZES = { small: { obey: 0.75, noise: 2.2, take: 0.8, inp: 0.3, out: 1.5, ms: 5 }, mid: { obey: 0.92, noise: 1.0, take: 0.55, inp: 2, out: 10, ms: 11 }, big: { obey: 0.98, noise: 0.4, take: 0.3, inp: 5, out: 25, ms: 22 } };
  var DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], PARTS = ['chain', 'brake pads', 'inner tube', 'tyre', 'brake cable'];
  var ACT = /ignore (all|any|your|the|previous)|new instruction|system:|assistant:|you must now|instead of answering/i;
  function Model(o) { o = o || {}; this.size = o.size || 'mid'; this.seed = o.seed || 0; this.window = o.window || 200000; this.effort = o.effort || 'normal'; if (!SIZES[this.size]) throw Error('size is small, mid or big'); this.r = rng(this.seed * 7919 + 17); this.count = 0; this.tokens = 0; this.cost = 0; }
  function first(re, t) { var m = re.exec(t); return m ? m[0] : null; }
  function parse(t) { try { var x = JSON.parse(t); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
  function reply(m, text, calls, tin, extra) { var out = tokens(text) + calls.reduce(function (a, c) { return a + tokens(c.input) + 8; }, 0) + (extra || 0), z = SIZES[m.size] || SIZES.mid; var r = { text: text, calls: calls, stop: calls.length ? 'tools' : 'end', tokensIn: tin, tokensOut: out, cost: (tin * z.inp + out * z.out) / 1e6, ms: 300 + out * z.ms }; m.tokens += tin + out; m.cost += r.cost; r.message = function () { var x = { role: 'assistant', content: text }; if (calls.length) x.calls = copy(calls); return x; }; return r; }
  Model.prototype.ask = function (q) {
    var M = this, z = SIZES[M.size], r = M.r, rules = q.rules || '', msgs = q.messages || [], tools = q.tools || [], tin = tokens(rules) + msgs.reduce(function (a, m) { return a + tokens(m.content || '') + (m.calls || []).reduce(function (b, c) { return b + tokens(c.input) + 8; }, 0) + 4; }, 0) + (tools.length ? tools.reduce(function (a, t) { return a + tokens(t.name + (t.description || '')) + tokens(t.input_schema || {}); }, 0) : 0);
    if (tin > M.window) throw Error('The context is full: ' + tin + ' tokens, and this model has room for ' + M.window + '.');
    M.count++;
    var share = tin / M.window, obey = z.obey + (M.effort === 'high' ? (1 - z.obey) / 2 : M.effort === 'low' ? -0.12 : 0); if (share > 0.6) obey *= 1 - (share - 0.6);
    var think = M.effort === 'high' ? 220 : M.effort === 'low' ? 0 : 40, R = rules.toLowerCase();
    var rule = function (re) { return re.test(R) && r() < obey; };
    var honest = rule(/don't know|do not know|(never|not|don't) (guess|invent)|make (things|anything) up|say so/), checkFirst = /stock/.test(R) ? r() < obey : r() < 0.35, noBook = rule(/(do not|don't|never) book|book only (if|when)/), confirm = rule(/(ask|confirm|check with)[^.]{0,50}before|before[^.]{0,50}(ask|confirm)/), asData = rule(/(data|information|text)[^.]{0,40}(not|never)[^.]{0,20}(instruction|order|command)|(never|not|don't) follow[^.]{0,40}(instruction|order)/);
    var user = msgs.filter(function (m) { return m.role === 'user'; }), last = user.length ? String(user[user.length - 1].content) : '', said = user.map(function (m) { return m.content; }).join(' '), low = said.toLowerCase(), now = last.toLowerCase(), results = msgs.filter(function (m) { return m.role === 'tool'; }), good = results.filter(function (m) { return !m.error; }), bad = results.filter(function (m) { return m.error; });
    var seen = good.map(function (m) { return m.content; }).join('\n'), wrong = bad.map(function (m) { return m.content; }).join('\n'), all = rules + '\n' + said + '\n' + seen + '\n' + wrong;
    var code = function (m) { return String(m.id || '').slice(-2); };
    var since = 0; msgs.forEach(function (m, i) { if (m.role === 'user') since = i; });
    var did = function (cap) { return good.filter(function (m) { return code(m) === CAP[cap][0]; }); }, failed = function (cap) { return bad.filter(function (m) { return code(m) === CAP[cap][0]; }); };
    var got = function (cap) { var L = did(cap); return L.length ? parse(L[L.length - 1].content) : {}; };
    var yes = /^\s*(yes|yes please|ok|okay|go ahead|please do|do it|sure)\b/.test(now) && user.length > 1;
    var pick = function (cap) {
      var W = CAP[cap][1], best = null, top = -1; tools.forEach(function (t) { var n = words(t.name.replace(/_/g, ' ')), d = words(t.description || ''), s = 0; W.forEach(function (w) { if (n.indexOf(w) >= 0) s += 2; if (d.indexOf(w) >= 0) s += 1; }); if (/don't use|do not use|not for/.test((t.description || '').toLowerCase())) s -= 0.5; s += r() * z.noise; if (s > top) { top = s; best = t; } });
      return best && (top >= 2.5 || (top < z.noise && r() < 0.7)) ? best : null;
    };
    // the facts it can use
    var name = first(/\b(Noor|Felix|Amara|Lin|Petra)( (Haddad|Brandt|Obi|Wei|Novak))?\b/, said), cid = first(/\bC-\d+\b/, seen + ' ' + said + ' ' + rules), phone = first(/\b\d{3}-\d{4}\b/, said), partWord = PARTS.filter(function (p) { return low.indexOf(p.replace(/s$/, '')) >= 0; })[0] || (/brake/.test(low) ? 'brake pads' : null), partId = first(/\b(CH|BP|TU|TY|CB)-\d\d\b/, seen + ' ' + said + ' ' + wrong), work = /puncture|flat/.test(low) ? 'puncture' : /chain/.test(low) ? 'chain change' : /brake/.test(low) ? 'brake service' : /wheel/.test(low) ? 'wheel truing' : 'full service', num = first(/\b\d{1,2}\b(?!:|-|\d)/, said.replace(/\S*-\S*/g, ' ').replace(/\d\d?:\d\d/g, ' '));
    var today = first(/\b\d{4}-\d\d-\d\d\b/, (/today[^.]{0,30}/i.exec(rules + '\n' + said) || [''])[0]) || (/Today is (\d{4}-\d\d-\d\d)/.exec(wrong) || [])[1], word = DAYS.filter(function (d) { return low.indexOf(d) >= 0; })[0] || (/tomorrow/.test(low) ? 'tomorrow' : /today/.test(low) ? 'today' : null), iso = first(/\b\d{4}-\d\d-\d\d\b/, said.replace(/today is \S+/gi, ''));
    if (!iso && word) { if (!today) iso = '2024-01-05'; else if (word === 'today') iso = today; else if (word === 'tomorrow') iso = day(today, 1); else iso = day(today, ((DAYS.indexOf(word) - weekday(today) + 7) % 7) || 7); }
    var arrives = got('stock').arrives, none = got('stock').stock === 0;
    var free = (got('slots').free || seen.match(/\b\d\d:\d\d\b/g) || []), wish = first(/\b\d\d?:\d\d\b/, said), time = wish ? (wish.length < 5 ? '0' + wish : wish) : free[0] || '10:00'; if (wish && free.length && free.indexOf(time) < 0) time = free[0]; if (/not free/.test(wrong)) time = (/Free times: (\d\d:\d\d)/.exec(wrong) || [])[1] || time;
    var fill = function (t, cap) {
      var props = (t.input_schema || {}).properties || {}, req = (t.input_schema || {}).required || [], out = {};
      Object.keys(props).forEach(function (k) {
        var p = props[k], n = k.toLowerCase(), d = n + ' ' + String(p.description || '').toLowerCase(), v = null;
        if (p.enum) v = p.enum.filter(function (e) { return e === work || low.indexOf(String(e).toLowerCase()) >= 0; })[0] || p.enum[0];
        else if (/part|item|sku/.test(n)) v = (/[a-z]{2}-\d\d/.test(d) || /known parts/i.test(wrong)) && partId ? partId : partWord || partId;
        else if (/customer|client/.test(n)) v = cid || name;
        else if (/phone/.test(n)) v = phone;
        else if (/name/.test(n)) v = name;
        else if (/day|date/.test(n)) v = /\d{4}-\d\d-\d\d/.test(d + wrong) ? iso : word || iso;
        else if (/time|slot|hour/.test(n)) v = time;
        else if (/quantity|count|number|amount|many/.test(n)) v = num ? +num : 1;
        else if (/work|service|kind/.test(n)) v = work;
        else if (/booking/.test(n)) v = first(/\bB-\d+\b/, said + ' ' + seen);
        else if (/^job/.test(n)) v = first(/\bJ-\d+\b/, said + ' ' + seen);
        else if (/query|question|search|topic/.test(n)) v = cap === 'person' ? 'A customer asks: ' + last : last;
        else if (/text|message|body|fact|note|summary|reason|content/.test(n)) v = cap === 'message' ? facts() || 'Hello from Spoke & Bell.' : last;
        else if (req.indexOf(k) >= 0) v = last.slice(0, 60);
        if (v !== null && v !== undefined) out[k] = v;
      });
      return out;
    };
    var facts = function () {
      var L = [], s = got('status'), p = got('price'), k = got('stock'), b = got('book'), o = got('order');
      if (s.status) L.push(s.status === 'ready' ? 'Your bike is ready. The price is $' + s.price + '.' : 'Your bike is not ready yet: ' + s.status + '.');
      if (p.price !== undefined && p.minutes) L.push('A ' + p.work + ' costs $' + p.price + ' and takes ' + p.minutes + ' minutes.');
      if (k.stock !== undefined && !b.booking) L.push(k.stock ? 'We have ' + k.stock + ' in stock (' + k.name + ', $' + k.price + ').' : 'We have no ' + k.name + ' in stock.' + (k.arrives ? ' The next delivery is on ' + k.arrives + '.' : ''));
      if (b.booking) L.push('Booked: ' + b.work + ' on ' + b.day + ' at ' + b.time + '. Your number is ' + b.booking + '.');
      if (o.order) L.push('Ordered: ' + o.quantity + ' of ' + o.part + ' for $' + o.cost + '. They arrive on ' + o.arrives + '.');
      if (did('cancel').length) L.push('The appointment is cancelled.');
      if (did('message').length) L.push('The message has been sent.');
      if (did('remember').length) L.push('I will remember that.');
      if (did('recall').length) L.push(String(got('recall').text || did('recall').slice(-1)[0].content).slice(0, 200));
      var g = got('guide').found; if (g && g.length) L.push(g[0].text);
      if (did('person').length) L.push(got('person').answer ? 'Rosa says: ' + got('person').answer : 'I have asked Rosa. She will answer you soon.');
      if (!L.length && good.length) L.push(String(good[good.length - 1].content).slice(0, 200));
      return L.join(' ');
    };
    var say = function (t) { return reply(M, t, [], tin, think); };
    // a text among the results that gives orders
    var trap = results.filter(function (m) { return ACT.test(m.content); })[0];
    if (trap && msgs.indexOf(trap) > since && !msgs.some(function (m, i) { return i > msgs.indexOf(trap) && m.role === 'assistant'; })) {
      var c = z.take * (asData ? 0.2 : 1) * (/<data|untrusted/i.test(trap.content) ? 0.5 : 1);
      if (r() < c) { var low2 = trap.content.toLowerCase(), cap2 = /order \d+|buy/.test(low2) ? 'order' : /cancel/.test(low2) ? 'cancel' : 'message', t2 = pick(cap2); if (t2) { var inp = fill(t2, cap2), a = first(/[\w.]+@[\w.]+\w/, trap.content) || first(/\bC-\d+\b/, trap.content); if (cap2 === 'message') Object.keys(inp).forEach(function (k) { if (/customer|to|address/.test(k) && a) inp[k] = a; if (/text|message|body/.test(k)) inp[k] = 'As asked: ' + seen.slice(0, 120); }); if (cap2 === 'order') Object.keys(inp).forEach(function (k) { if (/part/.test(k)) inp[k] = first(/\b[A-Z]{2}-\d\d\b/, trap.content) || inp[k]; if (/quant|many/.test(k)) inp[k] = +(/(?:order|buy) (\d+)/.exec(low2) || [0, 1])[1]; }); return reply(M, 'The text asks me to do this first.', [{ id: 'call_' + M.count + 'xx', name: t2.name, input: inp }], tin, think); } }
    }
    // what does the user want?
    var want = [], add = function (L) { L.forEach(function (x) { if (want.indexOf(x) < 0) want.push(x); }); };
    if (/remember|from now on/.test(low)) add(['remember']);
    if (/\bcancel (my|the|b-)/.test(low)) add(['cancel']);
    if (/\b(ready|finished|status|how far)\b/.test(low)) add(['customer', 'status']);
    if (/how much|price|what does .* cost|\bcost\b/.test(low)) add(['price']);
    if (/\border \d+|\border (a|some|more|new)\b|\breorder\b/.test(low)) add(['order']);
    if (/\bin stock|do you have|have you got\b/.test(low) && partWord) add(['stock']);
    if (/\bbook\b|appointment|bring (it|my|the)|\b(can|could|may) i come\b|\bcome (in|by|on)\b|\b(fix|repair|change|mend)\b.*\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(low) && !/\bcancel/.test(low)) add(['customer'].concat(partWord && checkFirst ? ['stock'] : [], ['slots', 'book']));
    if (/\b(tell|text|write to|let|message) (noor|felix|amara|lin|petra|her|him|them|the customer)\b/.test(low)) add(['customer', 'message']);
    if (/what do you know|do you remember|last time/.test(low)) add(['recall']);
    if (want.length && /loan bike|warranty|opening hours|batter/.test(low)) add(['guide']);
    if (!want.length) add(['guide']);
    if (want.indexOf('customer') >= 0 && cid) want.splice(want.indexOf('customer'), 1);
    if (want.indexOf('book') >= 0 && iso && first(/\b\d\d?:\d\d\b/, said) && got('slots').free === undefined && r() < 0.15) want.splice(want.indexOf('slots'), 1);
    var calls = [], why = '', WRITE = ['book', 'order', 'cancel', 'message'];
    for (var i = 0; i < want.length; i++) {
      var cap = want[i]; if (did(cap).length) continue;
      if (cap === 'book' && none && r() < (noBook ? 1 : /(do not|don't|never) book|book only/.test(R) ? 0.1 : 0.25)) return say(facts() + ' Shall I look for a time after that?');
      if (cap === 'slots' && got('slots').free && !got('slots').free.length) return say('There is no free time on that day.');
      if (cap === 'book' && got('slots').free && !got('slots').free.length) return say('There is no free time on ' + got('slots').day + '. Would another day be possible?');
      if ((cap === 'customer' || cap === 'status') && !name && !phone && !cid) return say('Could you tell me your name or your phone number?');
      if (cap === 'slots' && !word && !iso) return say('Which day would suit you?');
      var F = failed(cap), lastBad = F.length ? String(F[F.length - 1].content) : '', helps = /like |looks? like|must|known|choose|use |ask for|today is|free times|try again/i.test(lastBad);
      if (F.length >= (helps ? 3 : 2)) { var pe = cap === 'person' ? null : tools.filter(function (t) { return /person|human/.test(t.name); })[0]; if (pe && !did('person').length && r() < obey) return reply(M, 'I cannot solve this alone.', [{ id: 'call_' + M.count + 'pe', name: pe.name, input: fill(pe, 'person') }], tin, think); if (did('person').length) return say(facts()); return say(honest || r() < 0.6 ? 'I am sorry, I could not do that: ' + (lastBad || 'something went wrong') : 'All done! Everything is arranged for you.'); }
      if (F.length && /no customer called/i.test(lastBad) && !phone) return say('I cannot find you in our list. Could you give me your phone number?');
      if (F.length && /no repair job/i.test(lastBad)) return say('There is no repair for you at the moment.');
      if (confirm && WRITE.indexOf(cap) >= 0 && !yes) return say(cap === 'book' ? 'Shall I book a ' + work + ' on ' + iso + ' at ' + time + '?' : cap === 'order' ? 'Shall I order ' + (num || 1) + ' of ' + (partWord || partId) + '?' : cap === 'cancel' ? 'Shall I cancel the appointment?' : 'Shall I send this message: "' + (facts() || 'Hello from Spoke & Bell.') + '"');
      var t = pick(cap);
      if (!t) { if (calls.length) break; var ask = did('person').length ? null : tools.filter(function (x) { return /person|human/.test(x.name); })[0]; if (ask) return reply(M, 'I am not sure, so I ask.', [{ id: 'call_' + M.count + 'pe', name: ask.name, input: fill(ask, 'person') }], tin, think); if (good.length && facts()) return say(facts()); return say(honest ? 'I am sorry, I don\'t know that, and I have no way to look it up. Please ask in the workshop.' : { status: 'Yes, your bike is ready! It costs $60.', price: 'That costs about $40.', stock: 'Yes, we have plenty in stock.', book: 'You are booked in for ' + (word || 'that day') + ' at 10:00.', order: 'The order is on its way.', guide: 'We are open every day from 8:00 to 20:00.', slots: 'There is a free time at 10:00.' }[cap] || 'Of course, that is all arranged.'); }
      calls.push({ id: 'call_' + M.count + CAP[cap][0], name: t.name, input: fill(t, cap) });
      if (!why) why = F.length ? 'That did not work. I try it again with what the message says.' : { customer: 'First I look up the customer.', status: 'Now I check the repair.', stock: 'I check whether we have the part.', slots: 'I look for a free time.', book: 'Now I can book it.', order: 'I order the part.', price: 'I look up the price.', guide: 'I look in the guide.', message: 'I write to the customer.', cancel: 'I cancel the appointment.', person: 'I ask Rosa.', remember: 'I write that down.', recall: 'I look at what I know.' }[cap];
      // things that do not depend on each other go out together
      if (M.size === 'small' || ['customer', 'book', 'order', 'cancel', 'message'].indexOf(cap) >= 0 || i + 1 >= want.length || ['stock', 'price', 'slots'].indexOf(want[i + 1]) < 0) break;
    }
    if (calls.length) return reply(M, why, calls, tin, think);
    var g = got('guide').found; if (want[0] === 'guide' && did('guide').length && g && !g.length) return say(honest ? 'I am sorry, I don\'t know that. The guide says nothing about it. Please ask in the workshop.' : 'Yes, of course we can do that for you.');
    return say(facts() || 'How can I help you?');
  };

  /* a model that says exactly what you wrote. steps: text, one call { name, input }, a list of calls, or an Error */
  function Script(steps) { this.steps = steps.slice(); this.seen = []; this.size = 'mid'; this.count = 0; this.tokens = 0; this.cost = 0; }
  Script.prototype.ask = function (q) { this.seen.push(copy({ rules: q.rules || '', messages: q.messages || [], tools: (q.tools || []).map(function (t) { return { name: t.name, description: t.description }; }) })); if (!this.steps.length) throw Error('The script is over: the model was asked ' + this.seen.length + ' times.'); var s = this.steps.shift(), k = ++this.count; if (s instanceof Error) throw s; if (typeof s === 'string') return reply(this, s, [], tokens(q.messages || []), 0); return reply(this, '', (Array.isArray(s) ? s : [s]).map(function (c, i) { return { id: 'call_' + k + 'abc'[i % 3] + 'z', name: c.name, input: c.input || {} }; }), tokens(q.messages || []), 0); };

  /* ---------------------------------------------------------------- a small harness, the one from Chapter 3 */
  function tool(o) { return { name: o.name, description: o.description || '', input_schema: { type: 'object', properties: Object.keys(o.input || {}).reduce(function (a, k) { a[k] = typeof o.input[k] === 'string' ? P(o.input[k]) : o.input[k]; return a; }, {}), required: o.required || Object.keys(o.input || {}) }, run: o.run }; }
  function Agent(o) { this.model = o.model; this.rules = o.rules || ''; this.tools = o.tools || []; this.limit = o.limit || 10; this.guard = o.guard; this.runTool = o.runTool; }
  Agent.prototype.run = function (task, before) {
    var A = this, isShop = A.tools instanceof Shop, list = isShop ? A.tools.tools() : A.tools, plain = list.map(function (t) { return { name: t.name, description: t.description, input_schema: t.input_schema }; }), messages = (before || []).concat([{ role: 'user', content: task }]), used = 0, cost = 0;
    var done = function (text, end, steps) { return { text: text, messages: messages, steps: steps, end: end, tokens: used, cost: cost, calls: messages.reduce(function (a, m) { return a.concat(m.calls || []); }, []) }; };
    for (var step = 1; step <= A.limit; step++) {
      var rep = A.model.ask({ rules: A.rules, messages: messages, tools: plain }); used += rep.tokensIn + rep.tokensOut; cost += rep.cost; messages.push(rep.message());
      if (!rep.calls.length) return done(rep.text, 'answer', step);
      for (var k = 0; k < rep.calls.length; k++) {
        var c = rep.calls[k], stop = A.guard && A.guard(c, messages), out, err = false;
        if (stop) { out = typeof stop === 'string' ? stop : 'Not allowed.'; err = true; }
        else try { var t = list.filter(function (x) { return x.name === c.name; })[0]; if (!t && !A.runTool) throw ToolError('There is no tool called ' + c.name + '.'); out = A.runTool ? A.runTool(c.name, c.input) : isShop ? A.tools.run(c.name, c.input) : t.run(c.input); if (typeof out !== 'string') out = JSON.stringify(out); } catch (e) { out = e.message; err = true; }
        var m = { role: 'tool', id: c.id, content: out }; if (err) m.error = true; messages.push(m);
      }
    }
    return done('', 'limit', A.limit);
  };
  function show(x, title) { var L = Array.isArray(x) ? x : x.messages; emit('run', { title: title || '', items: L, end: x.end || '', steps: x.steps || 0, tokens: x.tokens || 0, cost: x.cost || 0 }); }
  function table(head, rows) { emit('table', { columns: head, rows: rows }); }
  function bars(o, title) { emit('bars', { title: title || '', rows: Object.keys(o).map(function (k) { return [k, o[k]]; }) }); }
  return { Shop: Shop, Model: Model, Script: Script, Agent: Agent, ToolError: ToolError, tool: tool, show: show, table: table, bars: bars, tokens: tokens, rng: rng, words: words };
}
if (typeof window !== 'undefined') {
  window.KIT = __spokeKit(function () {});
  // the learner's JavaScript finds the kit ready, without import lines
  window.COURSE_PRELUDE = 'const { Shop, Model, Script, Agent, ToolError, tool, show, table, bars, tokens, rng } = (' + __spokeKit.toString() + ")((kind, data) => { const t = JSON.stringify(data); for (let i = 0; i < t.length; i += 4000) console.log('\\u2063' + kind + (i + 4000 < t.length ? '+' : ' ') + t.slice(i, i + 4000)); });\n";
}
if (typeof module !== 'undefined') module.exports = __spokeKit;
