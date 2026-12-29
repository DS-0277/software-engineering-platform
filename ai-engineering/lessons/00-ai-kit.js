/*
 * The AI Engineering course's toy model kit.
 *
 * Real language models are far too big to run in a lesson page, so the course
 * ships a small, honest stand-in. Everything here really works (the tokenizer
 * really learns merges, the embeddings really are vectors), it is just tiny.
 *
 * The same kit is used in two places:
 *   - window.COURSE_PRELUDE: run before every code example and exercise, so
 *     learner code can use the global AI object (runner.js adds it).
 *   - window.AIKIT: the same object on the page, for the widgets.
 *
 * What AI holds:
 *   AI.tokenize(text)            BPE tokens (strings), trained on a small built-in corpus
 *   AI.countTokens(text)         how many tokens that is
 *   AI.trainBPE(text, n, least)  learn up to n merges of pairs seen at least `least` times (default 2): { merges: [[a, b]], vocab }
 *   AI.vec(word)                 a 3-number embedding for a known word (or null)
 *   AI.embed(text)               average of the word vectors, scaled to length 1
 *   AI.words                     every word that has a vector
 *   AI.cosine(a, b), AI.dot(a, b), AI.norm(a)
 *   AI.softmax(logits, temperature)
 *   AI.rng(seed)                 a repeatable random number generator: () => 0..1
 *   AI.models                    a catalogue of pretend models with prices and speeds
 *   AI.chat(request)             a pretend chat model (async), see below
 *   AI.stream, AI.apiError, AI.flaky, AI.cost   streaming, provider errors and prices (chapter 3)
 *   AI.docs                      20 help-centre articles for Oak & Linen, a pretend furniture shop
 *   AI.terms(text)               lower-case words without stop words, plurals trimmed
 *   AI.embedText(text), AI.dims  a 12-number sentence embedding (8 meaning dimensions + 4 word dimensions)
 *   AI.bm25(docs, query)         keyword ranking: [{ id, score }]
 *   AI.vectorSearch(docs, q, k)  cosine ranking with AI.embedText: [{ id, score }]
 *   AI.validate(schema, input)   problems with tool input against a small JSON Schema subset: [messages]
 *   AI.shop()                    a fresh pretend shop backend with four tools: { tools, run, handlers, orders, refunds, calls }
 *   AI.chat({ tools, ... })      tool calling: replies with toolCalls and stopReason 'tool_use' (chapter 7)
 *   AI.scripted(steps)           a chat function that replays fixed replies, for testing loops
 */
(function () {
  function kit() {
    var AI = {};

    /* ---------- tokens: byte-pair encoding on a small corpus ---------- */
    var CORPUS = 'the cat sat on the mat. the dog sat on the log. a model reads tokens, not words. tokens are pieces of words. the model predicts the next token, then the next, until the answer is finished.\n' +
      'engineers count tokens because tokens cost money and time. a longer prompt has more tokens, so it is slower and more expensive. the user asks a question and the model writes an answer. the answer is checked before it is shown to the user.\n' +
      'retrieval finds the right document. the document is added to the prompt. the prompt is sent to the model through an api. the response comes back as a stream of text.\n' +
      'returns are accepted within thirty days of delivery with proof of purchase. refunds are paid to the original card within five working days. shipping is free for orders over fifty dollars.\n' +
      'learning, reading, writing, testing, training, running, building, thinking and shipping are things engineers do every day. the team is building a new product with a language model.\n' +
      'what is the weather like today? how do i reset my password? where is my order? when will my package arrive? which plan is right for me? can you help me with this?\n' +
      'people use computers, phones and software for work and for fun. data is stored in a database and sent over the network. the system should be fast, reliable, safe and cheap.\n' +
      'there are many ways to solve a problem. first we understand the problem, then we design a solution, then we measure whether it works. good evaluation tells us when something gets better or worse.\n' +
      'information, question, answer, example, instruction, response, context, message, assistant, customer, support, service, request, result, number, people, because, before, after, about, would, could, should, there, their, other, these, those, which, while, where, when, what, with, from, into, over, under, between, through, without, important, different, possible, available, understand, everything, something, nothing, anything.\n' +
      'unbelievable, unhappy, undone, unclear, rethinking, replaying, rebuilding, reloading. the cats and the dogs are playing together in the garden. the quick brown fox jumps over the lazy dog.\n' +
      'one two three four five six seven eight nine ten hundred thousand million. 1 2 3 10 20 30 100 2024 2025 2026. monday tuesday friday january march june december. hello world. thank you very much. please let me know.\n';

    function splitWords(text) {
      // each word keeps the space in front of it, like real tokenizers do
      var out = [], m, re = / ?[A-Za-z]+| ?[0-9]+| ?[^A-Za-z0-9\s]+|\s+/g;
      while ((m = re.exec(text))) out.push(m[0]);
      return out;
    }
    function pairCounts(words) {
      var counts = new Map();
      words.forEach(function (w) {
        for (var i = 0; i < w.length - 1; i++) {
          var k = w[i] + '\u0000' + w[i + 1];
          counts.set(k, (counts.get(k) || 0) + 1);
        }
      });
      return counts;
    }
    function mergeWord(w, a, b) {
      var out = [];
      for (var i = 0; i < w.length; i++) {
        if (i < w.length - 1 && w[i] === a && w[i + 1] === b) { out.push(a + b); i++; }
        else out.push(w[i]);
      }
      return out;
    }
    AI.trainBPE = function (text, n, minCount) {
      var words = splitWords(text.toLowerCase()).map(function (w) { return w.split(''); });
      var merges = [], least = minCount || 2;   // a pair must appear at least this often to be merged
      for (var s = 0; s < n; s++) {
        var best = null, bestN = 0;
        // the most frequent pair wins; ties go to the pair that sorts first, so training is repeatable
        pairCounts(words).forEach(function (c, k) { if (c >= least && (c > bestN || (c === bestN && k < best))) { best = k; bestN = c; } });
        if (best === null) break;
        var ab = best.split('\u0000');
        merges.push(ab);
        words = words.map(function (w) { return mergeWord(w, ab[0], ab[1]); });
      }
      var vocab = new Set();
      words.forEach(function (w) { w.forEach(function (t) { vocab.add(t); }); });
      return { merges: merges, vocab: Array.from(vocab) };
    };
    var trained = AI.trainBPE(CORPUS, 1200, 1);
    AI.merges = trained.merges;
    AI.encodeWord = function (word, merges) {
      var parts = word.split('');
      (merges || AI.merges).forEach(function (m) { parts = mergeWord(parts, m[0], m[1]); });
      return parts;
    };
    AI.tokenize = function (text, merges) {
      var out = [];
      splitWords(String(text)).forEach(function (w) {
        // case is kept: the merges were learned on lower case, so capitals split more (as in real tokenizers)
        var lower = w.toLowerCase(), parts = AI.encodeWord(lower, merges), i = 0;
        parts.forEach(function (p) { out.push(w.slice(i, i + p.length)); i += p.length; });
      });
      return out;
    };
    AI.countTokens = function (text) { return AI.tokenize(text).length; };

    /* ---------- embeddings: hand-placed 3D vectors ---------- */
    var V = {
      cat: [0.9, 0.3, 0.1], kitten: [0.88, 0.31, 0.09], dog: [0.82, 0.22, 0.2], puppy: [0.78, 0.3, 0.16], horse: [0.75, 0.05, 0.3], pet: [0.84, 0.32, 0.18], animal: [0.8, 0.15, 0.22],
      pizza: [0.1, 0.9, 0.15], pasta: [0.12, 0.86, 0.22], bread: [0.05, 0.82, 0.3], apple: [0.2, 0.8, 0.05], banana: [0.18, 0.84, 0.02], food: [0.12, 0.88, 0.16], eat: [0.25, 0.78, 0.1],
      car: [0.15, 0.1, 0.9], bus: [0.1, 0.15, 0.86], train: [0.05, 0.2, 0.88], bike: [0.25, 0.12, 0.8], truck: [0.18, 0.05, 0.92], drive: [0.2, 0.15, 0.85], travel: [0.1, 0.3, 0.82],
      laptop: [-0.6, 0.1, 0.5], phone: [-0.55, 0.2, 0.45], computer: [-0.65, 0.05, 0.52], code: [-0.75, 0.1, 0.35], software: [-0.72, 0.08, 0.4], model: [-0.7, 0.2, 0.3], data: [-0.68, 0.15, 0.25],
      happy: [0.3, -0.6, 0.2], joy: [0.28, -0.65, 0.15], sad: [-0.2, -0.7, 0.1], angry: [-0.3, -0.62, 0.22], love: [0.35, -0.55, 0.05], fear: [-0.25, -0.68, 0.3],
      refund: [-0.3, 0.55, -0.55], return: [-0.25, 0.5, -0.6], money: [-0.35, 0.6, -0.5], price: [-0.32, 0.62, -0.45], order: [-0.2, 0.45, -0.62], delivery: [-0.1, 0.4, -0.7], card: [-0.4, 0.55, -0.5],
      king: [0.6, -0.2, -0.6], queen: [0.55, -0.35, -0.65], man: [0.7, -0.1, -0.45], woman: [0.65, -0.25, -0.5], prince: [0.58, -0.15, -0.68], princess: [0.53, -0.3, -0.72]
    };
    AI.words = Object.keys(V);
    AI.vec = function (word) { var v = V[String(word).toLowerCase()]; return v ? v.slice() : null; };
    AI.dot = function (a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
    AI.norm = function (a) { return Math.sqrt(AI.dot(a, a)); };
    AI.cosine = function (a, b) { var d = AI.norm(a) * AI.norm(b); return d ? AI.dot(a, b) / d : 0; };
    AI.embed = function (text) {
      var sum = [0, 0, 0], n = 0;
      (String(text).toLowerCase().match(/[a-z]+/g) || []).forEach(function (w) {
        var v = V[w] || V[w.replace(/s$/, '')];
        if (v) { sum[0] += v[0]; sum[1] += v[1]; sum[2] += v[2]; n++; }
      });
      if (!n) return [0, 0, 0];
      var len = AI.norm(sum);
      return sum.map(function (x) { return Math.round(x / len * 1000) / 1000; });
    };

    /* ---------- numbers ---------- */
    AI.softmax = function (logits, temperature) {
      var t = temperature == null ? 1 : temperature;
      if (t <= 0) { var best = logits.indexOf(Math.max.apply(null, logits)); return logits.map(function (_, i) { return i === best ? 1 : 0; }); }
      var m = Math.max.apply(null, logits), ex = logits.map(function (x) { return Math.exp((x - m) / t); });
      var s = ex.reduce(function (a, b) { return a + b; }, 0);
      return ex.map(function (x) { return x / s; });
    };
    AI.rng = function (seed) {
      var s = (seed >>> 0) || 1;
      return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    };

    /* ---------- a catalogue of pretend models ---------- */
    // prices are dollars per million tokens; speed is output tokens per second; quality is a 0-100 score on your own eval
    AI.models = [
      { id: 'frontier-xl', tier: 'frontier', inPrice: 5, outPrice: 25, ttftMs: 900, speed: 60, quality: 92, context: 1000000, reasoning: true, vision: true, open: false },
      { id: 'balanced-m', tier: 'mid-size', inPrice: 1, outPrice: 5, ttftMs: 500, speed: 110, quality: 85, context: 400000, reasoning: true, vision: true, open: false },
      { id: 'fast-s', tier: 'small', inPrice: 0.15, outPrice: 0.6, ttftMs: 250, speed: 220, quality: 74, context: 128000, reasoning: false, vision: true, open: false },
      { id: 'open-70b', tier: 'open-weight, large', inPrice: 0.6, outPrice: 0.8, ttftMs: 600, speed: 80, quality: 80, context: 128000, reasoning: false, vision: false, open: true },
      { id: 'open-8b', tier: 'open-weight, small', inPrice: 0.05, outPrice: 0.08, ttftMs: 150, speed: 300, quality: 62, context: 32000, reasoning: false, vision: false, open: true }
    ];
    AI.model = function (id) { return AI.models.filter(function (m) { return m.id === id; })[0] || null; };

    /* ---------- a pretend chat model ---------- */
    // request: { model, system, messages: [{ role, content }], maxTokens }
    // It answers from passages written like "[RET-01] text" in the system prompt or messages.
    // With no passages it guesses confidently (a hallucination), which is exactly what real models can do.
    // reply: { text, stopReason: 'end' | 'max_tokens', usage: { input, output } }
    var STOP = { the: 1, a: 1, an: 1, is: 1, are: 1, of: 1, to: 1, and: 1, or: 1, in: 1, on: 1, i: 1, my: 1, can: 1, do: 1, you: 1, it: 1, for: 1, what: 1, how: 1, after: 1, be: 1, with: 1, within: 1 };
    function keywords(text) { return (String(text).toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return !STOP[w]; }).map(function (w) { return w.length > 5 ? w.slice(0, 5) : w.replace(/s$/, ''); }); }
    AI.chat = function (req) {
      req = req || {};
      var msgs = req.messages || [];
      if (!Array.isArray(msgs) || !msgs.length) return Promise.reject(new Error('400 invalid_request: messages must be a non-empty array'));
      var user = msgs.filter(function (m) { return m.role === 'user'; }).pop();
      if (!user) return Promise.reject(new Error('400 invalid_request: there is no user message'));
      if (req.tools && req.tools.length) return toolChat(req);
      var all = [req.system || ''].concat(msgs.map(function (m) { return m.content; })).join('\n');
      var passages = [], re = /\[([A-Z]+-\d+)\]\s*([^\n\[]+)/g, m;
      while ((m = re.exec(all))) passages.push({ id: m[1], text: m[2].trim() });
      var q = keywords(user.content), best = null, bestScore = 0;
      passages.forEach(function (p) {
        var k = keywords(p.text), score = q.filter(function (w) { return k.indexOf(w) !== -1; }).length;
        if (score > bestScore) { best = p; bestScore = score; }
      });
      var text;
      if (best && bestScore >= 2) text = best.text + ' [' + best.id + ']';
      else if (passages.length) text = 'I could not find that in the provided documents.';
      else text = 'Yes, you can return it within 60 days for a full refund.';
      var max = req.maxTokens || 1000, out = AI.tokenize(text), stop = 'end';
      if (out.length > max) { text = out.slice(0, max).join(''); stop = 'max_tokens'; out = out.slice(0, max); }
      return Promise.resolve({ model: req.model || 'balanced-m', text: text, stopReason: stop, usage: { input: AI.countTokens(all), output: out.length } });
    };

    /* ---------- streaming ---------- */
    // for await (const ev of AI.stream(req)) { ... }
    // events: { type: 'start', model } then { type: 'delta', text } for each token, then { type: 'stop', stopReason, usage }
    // Waits use setTimeout, so in the course's sandbox they run on a virtual clock (instant, but in order).
    AI.stream = async function* (req) {
      var reply = await AI.chat(req);
      var m = AI.model(reply.model) || AI.models[1];
      var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      await wait(m.ttftMs);
      yield { type: 'start', model: reply.model };
      var toks = AI.tokenize(reply.text);
      for (var i = 0; i < toks.length; i++) {
        if (i) await wait(Math.round(1000 / m.speed));
        yield { type: 'delta', text: toks[i] };
      }
      yield { type: 'stop', stopReason: reply.stopReason, usage: reply.usage };
    };

    /* ---------- an unreliable provider, for practising retries ---------- */
    // AI.flaky(['429', '500', 'ok']) returns a chat function that fails the first calls as listed, then works.
    // Codes: '400' bad request, '401' bad key, '429' rate limited (retryAfter seconds), '500' server error,
    // '529' overloaded, 'timeout'. Each error has .status (0 for a timeout) and .retryable.
    AI.apiError = function (code, retryAfter) {
      var info = {
        '400': ['invalid_request_error: messages must not be empty', false], '401': ['authentication_error: invalid API key', false],
        '429': ['rate_limit_error: too many requests', true], '500': ['api_error: internal server error', true],
        '529': ['overloaded_error: the model is overloaded', true], 'timeout': ['request timed out', true]
      }[code] || ['api_error', true];
      var e = new Error((code === 'timeout' ? '' : code + ' ') + info[0]);
      e.status = code === 'timeout' ? 0 : +code;
      e.retryable = info[1];
      if (code === '429') e.retryAfter = retryAfter == null ? 2 : retryAfter;
      return e;
    };
    AI.flaky = function (plan, opts) {
      var queue = (plan || []).slice(), calls = 0;
      var fn = function (req) {
        calls++;
        var next = queue.length ? queue.shift() : 'ok';
        if (next === 'ok') return AI.chat(req);
        var e = AI.apiError(next, opts && opts.retryAfter);
        return new Promise(function (_, reject) { setTimeout(function () { reject(e); }, next === 'timeout' ? 30000 : 50); });
      };
      fn.calls = function () { return calls; };
      return fn;
    };

    /* ---------- prices ---------- */
    // usage: { input, output, cachedInput } ; returns dollars. Cached input tokens cost 10% of normal input.
    AI.cost = function (modelId, usage) {
      var m = AI.model(modelId);
      if (!m) throw new Error('unknown model ' + modelId);
      var cached = usage.cachedInput || 0, fresh = (usage.input || 0) - cached;
      return (fresh * m.inPrice + cached * m.inPrice * 0.1 + (usage.output || 0) * m.outPrice) / 1e6;
    };

    /* ---------- a small help centre to search ---------- */
    // AI.docs: [{ id, title, text, category, region, updated }] for Oak & Linen, a pretend furniture shop.
    AI.docs = [
      ['RET-01', 'Returning unwanted items', 'Unused items in their original packaging can be returned within 30 days of delivery for a full refund.', 'returns', 'all', '2026-09-01'],
      ['RET-02', 'Items that cannot be returned', 'Made-to-order sofas, mattresses with the seal removed and gift cards cannot be returned unless they are faulty.', 'returns', 'all', '2026-09-01'],
      ['RET-03', 'How to send an item back', 'Book a collection from your account page; the courier collects large furniture, and small items go back by post with a free label.', 'returns', 'all', '2026-10-12'],
      ['RET-04', 'Refund timing', 'Refunds go back to the original payment method within 5 working days of the warehouse receiving the item.', 'returns', 'all', '2026-10-12'],
      ['RET-05', 'Returns in Ireland', 'Customers in Ireland have 45 days to send back unwanted items, and collection is free.', 'returns', 'ie', '2026-11-20'],
      ['SHP-01', 'Delivery times', 'Standard delivery takes 3 to 5 working days; large furniture is delivered by a two-person team within 10 working days.', 'delivery', 'all', '2026-08-15'],
      ['SHP-02', 'Tracking a parcel', 'Your tracking link arrives by email when the parcel is dispatched, and shows the courier and the arrival window.', 'delivery', 'all', '2026-08-15'],
      ['SHP-03', 'Late or missing deliveries', 'If an order arrives late we refund the delivery fee; if it is missing after 10 working days we send a replacement.', 'delivery', 'all', '2026-11-02'],
      ['SHP-04', 'Express delivery', 'Express delivery costs 12 pounds and arrives the next working day for orders placed before 2pm.', 'delivery', 'uk', '2026-07-30'],
      ['PAY-01', 'Ways to pay', 'We accept debit and credit cards, PayPal, and paying in three interest-free instalments.', 'payment', 'all', '2026-06-01'],
      ['PAY-02', 'Charged twice', 'A double charge is usually a pending authorisation that disappears within 3 days; if it stays, we refund it.', 'payment', 'all', '2026-10-05'],
      ['PAY-03', 'VAT invoices', 'You can download a VAT invoice for any order from your account page under Orders.', 'payment', 'uk', '2026-05-18'],
      ['ACC-01', 'Resetting your password', 'Use the Forgot password link on the sign-in page; the reset email expires after 30 minutes.', 'account', 'all', '2026-04-02'],
      ['ACC-02', 'Changing your email', 'You can change the email on your account in Profile settings after confirming your password.', 'account', 'all', '2026-04-02'],
      ['PRD-01', 'Sofa assembly', 'Sofas arrive with the legs packed underneath; screw them in by hand, no tools are needed.', 'products', 'all', '2026-03-11'],
      ['PRD-02', 'Caring for linen covers', 'Linen sofa covers can be machine washed at 30 degrees and dried flat; do not tumble dry.', 'products', 'all', '2026-03-11'],
      ['PRD-03', 'Caring for oak furniture', 'Wipe oak tables with a damp cloth and oil them twice a year to protect the wood from stains.', 'products', 'all', '2026-03-11'],
      ['WAR-01', 'Warranty', 'Furniture frames have a 10-year guarantee and fabrics a 2-year guarantee against manufacturing faults.', 'warranty', 'all', '2026-02-20'],
      ['WAR-02', 'Damaged on arrival', 'If something arrives damaged or broken, send photos within 48 hours and we repair, replace or refund it.', 'warranty', 'all', '2026-11-02'],
      ['WAR-03', 'Repairs after the warranty', 'After the guarantee ends we can still repair torn fabric or scratched wood for a fixed fee.', 'warranty', 'all', '2026-02-20']
    ].map(function (d) { return { id: d[0], title: d[1], text: d[2], category: d[3], region: d[4], updated: d[5] }; });

    // A word-level helper: lower-case words without stop words, plurals trimmed.
    var SSTOP = { the: 1, a: 1, an: 1, is: 1, are: 1, of: 1, to: 1, and: 1, or: 1, in: 1, on: 1, i: 1, my: 1, me: 1, can: 1, do: 1, does: 1, you: 1, your: 1, it: 1, its: 1, for: 1, what: 1, how: 1, be: 1, with: 1, we: 1, if: 1, by: 1, from: 1, at: 1, after: 1, when: 1, there: 1, this: 1, that: 1, they: 1, them: 1, will: 1, get: 1, have: 1, has: 1, any: 1, no: 1, not: 1, our: 1, us: 1, so: 1, then: 1, than: 1, as: 1, up: 1, want: 1, still: 1, unless: 1, under: 1, within: 1, into: 1, out: 1, which: 1 };
    AI.terms = function (text) {
      return (String(text).toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return !SSTOP[w]; }).map(function (w) { return w.length > 3 ? w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1') : w; });
    };

    // A small "sentence embedding" model: 8 meaning dimensions plus 4 dimensions from the exact words.
    // Words with similar meaning (refund, money, reimburse) point the same way, so it finds matches
    // that share no words, which keyword search cannot.
    var CONCEPTS = ['returns', 'refund', 'delivery', 'payment', 'account', 'furniture', 'care', 'damage'];
    var LEX = {
      returns: ['return', 'returned', 'returning', 'exchange', 'unwanted', 'unused', 'unworn', 'collection', 'collect', 'send', 'back'],
      refund: ['refund', 'refunded', 'money', 'reimburse', 'reimbursement', 'credit', 'repay'],
      delivery: ['delivery', 'deliver', 'delivered', 'shipping', 'ship', 'shipped', 'courier', 'parcel', 'arrive', 'arrived', 'arrival', 'tracking', 'track', 'dispatched', 'late', 'missing', 'express', 'post'],
      payment: ['payment', 'pay', 'paying', 'paid', 'card', 'charged', 'charge', 'invoice', 'billing', 'bill', 'instalment', 'paypal', 'vat', 'price', 'cost', 'fee', 'debit', 'credit'],
      account: ['account', 'password', 'email', 'sign', 'login', 'log', 'profile', 'reset', 'username'],
      furniture: ['sofa', 'couch', 'chair', 'table', 'bed', 'lamp', 'cushion', 'mattress', 'wardrobe', 'furniture', 'leg', 'assembly', 'assemble', 'frame', 'item'],
      care: ['clean', 'cleaning', 'stain', 'wash', 'washed', 'care', 'caring', 'oil', 'linen', 'oak', 'wood', 'cover', 'cloth', 'dry', 'spill'],
      damage: ['warranty', 'guarantee', 'faulty', 'fault', 'broken', 'broke', 'damaged', 'damage', 'defect', 'repair', 'torn', 'scratch', 'scratched', 'ripped', 'cracked', 'wobbly']
    };
    var WORDDIM = {};
    CONCEPTS.forEach(function (c, i) { LEX[c].forEach(function (w) { (WORDDIM[w] = WORDDIM[w] || []).push(i); }); });
    function hash(w) { var h = 2166136261; for (var i = 0; i < w.length; i++) { h ^= w.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    // the word lists, shared with the Python version of this kit (python/00-kit.js)
    AI.lexicon = CONCEPTS.map(function (c) { return LEX[c]; });
    AI.stopWords = Object.keys(STOP);
    AI.searchStopWords = Object.keys(SSTOP);
    AI.dims = CONCEPTS.concat(['word-a', 'word-b', 'word-c', 'word-d']);
    AI.embedText = function (text) {
      var v = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      (String(text).toLowerCase().match(/[a-z]+/g) || []).forEach(function (w) {
        if (SSTOP[w]) return;
        var d = WORDDIM[w] || WORDDIM[w.replace(/s$/, '')];
        if (d) d.forEach(function (i) { v[i] += 1 / d.length; });
        var h = hash(w.replace(/s$/, ''));
        v[8 + (h % 4)] += 0.18;
      });
      var len = AI.norm(v);
      return len ? v.map(function (x) { return Math.round(x / len * 10000) / 10000; }) : v;
    };

    // BM25 keyword scoring. docs: [{ id, text }] ; returns [{ id, score }] sorted, best first, score > 0 only.
    AI.bm25 = function (docs, query, opts) {
      opts = opts || {};
      var k1 = opts.k1 == null ? 1.2 : opts.k1, b = opts.b == null ? 0.75 : opts.b;
      var toks = docs.map(function (d) { return AI.terms((d.title ? d.title + ' ' : '') + d.text); });
      var avg = toks.reduce(function (s, t) { return s + t.length; }, 0) / (docs.length || 1);
      var df = {};
      toks.forEach(function (t) { Object.keys(t.reduce(function (o, w) { o[w] = 1; return o; }, {})).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
      var q = AI.terms(query).filter(function (w, i, a) { return a.indexOf(w) === i; });
      return docs.map(function (d, i) {
        var score = 0;
        q.forEach(function (w) {
          var tf = toks[i].filter(function (x) { return x === w; }).length;
          if (!tf) return;
          var idf = Math.log(1 + (docs.length - df[w] + 0.5) / (df[w] + 0.5));
          score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * toks[i].length / avg));
        });
        return { id: d.id, score: Math.round(score * 1000) / 1000 };
      }).filter(function (r) { return r.score > 0; }).sort(function (x, y) { return y.score - x.score; });
    };

    // Vector search over docs with AI.embedText. Returns [{ id, score }] best first.
    AI.vectorSearch = function (docs, query, k) {
      var q = AI.embedText(query);
      return docs.map(function (d) { return { id: d.id, score: Math.round(AI.cosine(q, AI.embedText((d.title ? d.title + ' ' : '') + d.text)) * 1000) / 1000 }; })
        .sort(function (x, y) { return y.score - x.score; }).slice(0, k || docs.length);
    };
    /* ---------- tools: a pretend shop backend (chapters 7 and 8) ---------- */
    // AI.validate(schema, input): the list of problems with input against a small JSON Schema subset
    // (type, required, properties, additionalProperties: false, enum, pattern, minimum, maximum, format: 'email').
    AI.validate = function (schema, input) {
      var errs = [], props = (schema && schema.properties) || {};
      if (!input || typeof input !== 'object' || Array.isArray(input)) return ['input must be an object'];
      (schema.required || []).forEach(function (k) { if (input[k] === undefined || input[k] === null || input[k] === '') errs.push(k + ' is required'); });
      Object.keys(input).forEach(function (k) {
        var p = props[k], v = input[k];
        if (!p) { if (schema.additionalProperties === false) errs.push('unknown field ' + k); return; }
        if (v === undefined || v === null) return;
        var t = p.type;
        if (t === 'string' && typeof v !== 'string') return errs.push(k + ' must be a string');
        if ((t === 'number' || t === 'integer') && (typeof v !== 'number' || isNaN(v))) return errs.push(k + ' must be a number');
        if (t === 'integer' && Math.floor(v) !== v) return errs.push(k + ' must be a whole number');
        if (t === 'boolean' && typeof v !== 'boolean') return errs.push(k + ' must be true or false');
        if (p.enum && p.enum.indexOf(v) === -1) errs.push(k + ' must be one of ' + p.enum.join(', '));
        if (p.pattern && !new RegExp(p.pattern).test(v)) errs.push(k + ' "' + v + '" does not match ' + p.pattern);
        if (p.format === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) errs.push(k + ' must be an email address');
        if (p.minimum != null && v < p.minimum) errs.push(k + ' must be at least ' + p.minimum);
        if (p.maximum != null && v > p.maximum) errs.push(k + ' must be at most ' + p.maximum);
      });
      return errs;
    };

    // AI.shop() returns a fresh pretend shop backend, so every run starts from the same data.
    //   shop.tools               tool definitions: [{ name, description, inputSchema }]
    //   shop.run(name, input)    validates and runs a tool: { content, isError }. Never throws.
    //   shop.handlers            { name: (input) => result }, the raw functions (they throw on errors)
    //   shop.orders, shop.customers, shop.refunds, shop.calls (every run, in order)
    AI.shop = function () {
      var customers = [
        { id: 'C-17', name: 'Ana Byrne', email: 'ana@example.com', region: 'ie' },
        { id: 'C-23', name: 'Tom Reid', email: 'tom@example.com', region: 'uk' }
      ];
      var orders = [
        { id: 'OL-1043', customer: 'C-17', item: 'Linen sofa cover', total: 85, status: 'in_transit', eta: '2026-12-16' },
        { id: 'OL-1042', customer: 'C-17', item: 'Oak dining table', total: 420, status: 'delivered', delivered: '2026-11-28' },
        { id: 'OL-1050', customer: 'C-23', item: 'Oak bed frame', total: 640, status: 'processing', eta: '2027-01-08' }
      ];
      var refunds = [], calls = [], seen = {};
      var tools = [
        { name: 'search_help', description: 'Search the Oak & Linen help centre for policy articles about returns, delivery, payment, care and warranty. Returns the 2 best articles.', inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'What to search for, in plain words' } }, required: ['query'], additionalProperties: false } },
        { name: 'find_customer', description: 'Look up a customer by email address. Returns the customer id, name and order ids, newest first.', inputSchema: { type: 'object', properties: { email: { type: 'string', format: 'email' } }, required: ['email'], additionalProperties: false } },
        { name: 'get_order', description: 'Get one order by its order id (like OL-1042): item, total, status and delivery date.', inputSchema: { type: 'object', properties: { order_id: { type: 'string', pattern: '^OL-\\d{4}$', description: 'Order id, like OL-1042' } }, required: ['order_id'], additionalProperties: false } },
        { name: 'issue_refund', description: 'Refund money for an order to the original payment method. Moves money and cannot be undone.', inputSchema: { type: 'object', properties: { order_id: { type: 'string', pattern: '^OL-\\d{4}$' }, amount: { type: 'number', minimum: 0.01 }, reason: { type: 'string', enum: ['damaged', 'late', 'unwanted', 'other'] }, idempotency_key: { type: 'string' } }, required: ['order_id', 'amount', 'reason'], additionalProperties: false } }
      ];
      var nice = { in_transit: 'is on its way', delivered: 'was delivered', processing: 'is being made' };
      var handlers = {
        search_help: function (a) {
          var qt = keywords(a.query), overlap = function (d) { var dt = keywords(d.title + ' ' + d.text); return qt.filter(function (w) { return dt.indexOf(w) !== -1; }).length; };
          var hits = AI.vectorSearch(AI.docs, a.query, 3).map(function (h, k) { var d = AI.docs.filter(function (x) { return x.id === h.id; })[0]; return { d: d, k: k, o: overlap(d) }; })
            .sort(function (x, y) { return y.o - x.o || x.k - y.k; }).slice(0, 2).map(function (h) { return { id: h.d.id, title: h.d.title, text: h.d.text }; });
          return { results: hits, summary: hits[0].text + ' [' + hits[0].id + ']' };
        },
        find_customer: function (a) {
          var c = customers.filter(function (x) { return x.email === String(a.email).toLowerCase(); })[0];
          if (!c) throw new Error('No customer with email ' + a.email + '. Check the spelling, or ask for an order id instead.');
          var ids = orders.filter(function (o) { return o.customer === c.id; }).map(function (o) { return o.id; });
          return { id: c.id, name: c.name, orders: ids, summary: c.name + ' (' + c.id + ') has orders ' + ids.join(', ') + '.' };
        },
        get_order: function (a) {
          var o = orders.filter(function (x) { return x.id === a.order_id; })[0];
          if (!o) throw new Error('No order ' + a.order_id + '. Order ids look like OL-1042; ask the customer to check their confirmation email.');
          var when = o.eta ? ', expected ' + o.eta : o.delivered ? ' on ' + o.delivered : '';
          return { id: o.id, item: o.item, total: o.total, status: o.status, eta: o.eta || null, delivered: o.delivered || null, summary: 'Order ' + o.id + ' (' + o.item + ', ' + o.total + ') ' + nice[o.status] + when + '.' };
        },
        issue_refund: function (a) {
          if (a.idempotency_key && seen[a.idempotency_key]) return seen[a.idempotency_key];
          var o = orders.filter(function (x) { return x.id === a.order_id; })[0];
          if (!o) throw new Error('No order ' + a.order_id + '.');
          var already = refunds.filter(function (r) { return r.order_id === o.id; }).reduce(function (s, r) { return s + r.amount; }, 0);
          if (already + a.amount > o.total) throw new Error('A refund of ' + a.amount + ' would exceed the order total of ' + o.total + ' (already refunded ' + already + ').');
          var r = { refund_id: 'RF-' + (refunds.length + 1), order_id: o.id, amount: a.amount, reason: a.reason };
          refunds.push(r);
          var out = { refund_id: r.refund_id, order_id: o.id, amount: a.amount, status: 'refunded', summary: 'Refunded ' + a.amount + ' for ' + o.id + ' (' + r.refund_id + ').' };
          if (a.idempotency_key) seen[a.idempotency_key] = out;
          return out;
        }
      };
      var shop = { tools: tools, handlers: handlers, orders: orders, customers: customers, refunds: refunds, calls: calls };
      shop.run = function (name, input) {
        calls.push({ name: name, input: input });
        var t = tools.filter(function (x) { return x.name === name; })[0];
        if (!t) return { content: 'Unknown tool ' + name + '. Available tools: ' + tools.map(function (x) { return x.name; }).join(', ') + '.', isError: true };
        var errs = AI.validate(t.inputSchema, input);
        if (errs.length) return { content: 'Invalid input: ' + errs.join('; '), isError: true };
        try { return { content: JSON.stringify(handlers[name](input)), isError: false }; } catch (e) { return { content: e.message, isError: true }; }
      };
      return shop;
    };

    /* ---------- tool calling for the pretend chat model ---------- */
    // Pass tools: [{ name, description, inputSchema }] to AI.chat to turn it on. Messages can then include
    //   { role: 'assistant', content: '', toolCalls: [{ id, name, input }] }
    //   { role: 'tool', toolCallId, content, isError }
    // and a reply is { text, toolCalls, stopReason: 'tool_use' | 'end', usage }.
    // Options: toolChoice 'auto' (default) | 'any' | 'none' | { name }, parallelTools: true to ask for several calls at once.
    // The toy picks tools by matching words in the question against tool names and descriptions, fills arguments
    // from the question and earlier tool results, fixes an id it got wrong once, and asks when it lacks an argument.
    var FIELD = { order_id: 'order number (like OL-1042)', email: 'email address', amount: 'amount', reason: 'reason' };
    function firstNew(re, text, used) {
      var m, g = new RegExp(re.source, 'gi');
      while ((m = g.exec(text))) { var v = m[0].replace(/\.$/, ''); if (used.indexOf(v.toUpperCase()) === -1 && used.indexOf(v) === -1) return v; }
      return undefined;
    }
    // user text first (any value not used yet), then the latest tool result that mentions one (its first value only)
    function lookup(re, userText, res, used) {
      var v = firstNew(re, userText, used);
      if (v !== undefined) return v;
      for (var i = 0; i < res.length; i++) {
        var m = res[i].match(new RegExp(re.source, 'i'));
        if (m) return used.indexOf(m[0].toUpperCase()) === -1 && used.indexOf(m[0]) === -1 ? m[0] : undefined;
      }
      return undefined;
    }
    function findArg(name, p, userText, res, used) {
      var i, m, v;
      if (p.enum) { for (i = 0; i < p.enum.length; i++) if (new RegExp('\\b' + p.enum[i]).test(userText.toLowerCase())) return p.enum[i]; return undefined; }
      if (p.pattern) {
        v = lookup(new RegExp(p.pattern.replace(/^\^/, '').replace(/\$$/, '')), userText, res, used);
        if (v !== undefined) return v.toUpperCase();
        if (/(^|_)id$/.test(name) && !used.length && !new RegExp(p.pattern.replace(/^\^/, '').replace(/\$$/, ''), 'i').test(userText)) return firstNew(/(?<![\w£$€.-])\d{3,}\b/, userText, used);
        return undefined;
      }
      if (p.format === 'email' || /email/.test(name)) return lookup(/[\w.+-]+@[\w-]+\.[\w.]+/, userText, res, used);
      if (p.type === 'number' || p.type === 'integer') { m = userText.match(/[£$€]\s?(\d+(?:\.\d+)?)/) || userText.match(/(\d+(?:\.\d+)?)\s?(?:pounds|euros|dollars)/i); return m ? +m[1] : undefined; }
      if (/^(query|question|text|message|content|topic)$/.test(name)) return userText;
      return undefined;
    }
    function fillArgs(tool, userText, res, usedBy) {
      var s = tool.inputSchema || {}, props = s.properties || {}, input = {}, missing = [];
      Object.keys(props).forEach(function (k) {
        var v = findArg(k, props[k], userText, res, (usedBy && usedBy[k]) || []);
        if (v !== undefined) input[k] = v; else if ((s.required || []).indexOf(k) !== -1) missing.push(k);
      });
      return { input: input, missing: missing };
    }
    function fixArgs(tool, input) {
      var props = (tool.inputSchema || {}).properties || {}, out = {}, changed = false;
      Object.keys(input || {}).forEach(function (k) {
        var p = props[k] || {}, v = input[k], m = p.pattern && p.pattern.match(/^\^([A-Za-z]+-)\\d\{\d+\}\$$/);
        if (m && /^\d+$/.test(String(v))) { out[k] = m[1] + v; changed = true; } else out[k] = v;
      });
      return changed ? out : null;
    }
    function resultText(content) {
      try { var o = JSON.parse(content); return o && o.summary ? o.summary : content; } catch (e) { return String(content); }
    }
    function toolChat(req) {
      var msgs = req.messages, tools = req.tools, i, j;
      var lastUser = -1;
      for (i = 0; i < msgs.length; i++) if (msgs[i].role === 'user') lastUser = i;
      var callsById = {}, nCalls = 0, open = [];
      for (i = 0; i < msgs.length; i++) {
        var mm = msgs[i];
        if (mm.role === 'assistant' && mm.toolCalls && mm.toolCalls.length) {
          if (open.length) return Promise.reject(new Error('400 invalid_request: every tool call needs a tool result before the next turn (missing ' + open.join(', ') + ')'));
          mm.toolCalls.forEach(function (c) { callsById[c.id] = c; open.push(c.id); nCalls++; });
        } else if (mm.role === 'tool') {
          if (!callsById[mm.toolCallId]) return Promise.reject(new Error('400 invalid_request: tool result for unknown call id ' + mm.toolCallId));
          open = open.filter(function (x) { return x !== mm.toolCallId; });
        } else if (open.length) return Promise.reject(new Error('400 invalid_request: every tool call needs a tool result before the next turn (missing ' + open.join(', ') + ')'));
      }
      if (open.length) return Promise.reject(new Error('400 invalid_request: every tool call needs a tool result before the next turn (missing ' + open.join(', ') + ')'));
      var userText = String(msgs[lastUser].content), results = [];
      for (i = lastUser + 1; i < msgs.length; i++) if (msgs[i].role === 'tool') results.push({ call: callsById[msgs[i].toolCallId], content: String(msgs[i].content), isError: !!msgs[i].isError });
      var res = results.filter(function (r) { return !r.isError; }).map(function (r) { return r.content; }).reverse();
      var made = [];
      for (i = lastUser + 1; i < msgs.length; i++) (msgs[i].toolCalls || []).forEach(function (c) { made.push(c); });
      function usedFor(name) {
        var u = {};
        made.forEach(function (c) { if (c.name !== name) return; Object.keys(c.input || {}).forEach(function (k) { (u[k] = u[k] || []).push(String(c.input[k])); }); });
        return u;
      }
      function already(name, input) { var j = JSON.stringify(input); return made.some(function (c) { return c.name === name && JSON.stringify(c.input) === j; }); }
      var all = [req.system || '', JSON.stringify(tools)].concat(msgs.map(function (x) { return (x.content || '') + (x.toolCalls ? JSON.stringify(x.toolCalls) : ''); })).join('\n');
      var byName = function (n) { return tools.filter(function (t) { return t.name === n; })[0]; };
      function use(picks) {
        var tc = picks.map(function (p, k) { return { id: 'call_' + (nCalls + k + 1), name: p.name, input: p.input }; });
        return Promise.resolve({ model: req.model || 'balanced-m', text: '', toolCalls: tc, stopReason: 'tool_use', usage: { input: AI.countTokens(all), output: AI.countTokens(JSON.stringify(tc)) } });
      }
      function say(text) {
        return Promise.resolve({ model: req.model || 'balanced-m', text: text, toolCalls: [], stopReason: 'end', usage: { input: AI.countTokens(all), output: AI.countTokens(text) } });
      }
      var choice = req.toolChoice || 'auto';
      var last = msgs[msgs.length - 1];
      if (choice !== 'none' && last.role === 'tool' && last.isError) {
        var bad = callsById[last.toolCallId], t0 = byName(bad.name);
        var errorsSoFar = results.filter(function (r) { return r.isError && r.call.name === bad.name; }).length;
        var fixed = t0 && errorsSoFar < 2 ? fixArgs(t0, bad.input) : null;
        if (fixed) return use([{ name: bad.name, input: fixed }]);
      }
      if (choice !== 'none') {
        if (choice && choice.name) {
          var forced = byName(choice.name);
          if (!forced) return Promise.reject(new Error('400 invalid_request: toolChoice names unknown tool ' + choice.name));
          var fin = fillArgs(forced, userText, res, usedFor(forced.name)).input;
          if (!already(forced.name, fin) && !made.some(function (c) { return c.name === forced.name; })) return use([{ name: forced.name, input: fin }]);
        }
        var q = keywords(userText), picks = [], firstAsk = null;
        tools.map(function (t, k) {
          var words = keywords(t.name.replace(/_/g, ' ') + ' ' + (t.description || ''));
          return { t: t, k: k, score: q.filter(function (w, x) { return q.indexOf(w) === x && words.indexOf(w) !== -1; }).length };
        }).filter(function (s) { return s.score >= 1 || (choice === 'any' && !results.length); })
          .sort(function (a, b) { return b.score - a.score || a.k - b.k; })
          .forEach(function (s) {
            var used = usedFor(s.t.name);
            for (var n = 0; n < 5; n++) {
              var f = fillArgs(s.t, userText, res, used);
              if (f.missing.length) { if (!firstAsk && !n && !made.some(function (c) { return c.name === s.t.name; })) firstAsk = f.missing; break; }
              if (already(s.t.name, f.input) || picks.some(function (p) { return p.name === s.t.name && JSON.stringify(p.input) === JSON.stringify(f.input); })) break;
              picks.push({ name: s.t.name, input: f.input });
              Object.keys(f.input).forEach(function (k) { (used[k] = used[k] || []).push(String(f.input[k])); });
              if (!req.parallelTools) break;
            }
          });
        if (picks.length) return use(req.parallelTools ? picks : [picks[0]]);
        if (firstAsk && !results.length) return say('I can help with that. Could you give me your ' + firstAsk.map(function (k) { return FIELD[k] || k.replace(/_/g, ' '); }).join(' and ') + '?');
      }
      if (results.length) {
        var shown = results.filter(function (r, x) { return !r.isError || !results.slice(x + 1).some(function (later) { return !later.isError && later.call.name === r.call.name; }); });
        return say(shown.map(function (r) { return r.isError ? 'I could not complete that: ' + r.content : resultText(r.content); }).join(' '));
      }
      var plain = {};
      Object.keys(req).forEach(function (k) { if (k !== 'tools') plain[k] = req[k]; });
      return AI.chat(plain).then(function (r) { r.toolCalls = []; return r; });
    }

    // AI.scripted(steps): a chat function that replays fixed replies, for testing loops exactly.
    // Each step is { text } or { toolCalls: [{ name, input }] }. After the last step it repeats the last one.
    AI.scripted = function (steps) {
      var i = 0, calls = 0, n = 0;
      var fn = function (req) {
        calls++;
        var s = steps[Math.min(i, steps.length - 1)] || { text: '' };
        i++;
        var tc = (s.toolCalls || []).map(function (c) { n++; return { id: c.id || 'call_' + n, name: c.name, input: c.input || {} }; });
        var inTok = req && req.messages ? AI.countTokens(req.messages.map(function (m) { return (m.content || '') + (m.toolCalls ? JSON.stringify(m.toolCalls) : ''); }).join('\n')) : 0;
        return Promise.resolve({ model: 'scripted', text: s.text || '', toolCalls: tc, stopReason: tc.length ? 'tool_use' : (s.stopReason || 'end'), usage: { input: inTok, output: AI.countTokens(s.text || JSON.stringify(tc)) } });
      };
      fn.calls = function () { return calls; };
      return fn;
    };

    return AI;
  }

  window.COURSE_PRELUDE = 'const AI = (' + kit.toString() + ')();';
  window.AIKIT = kit();
})();
