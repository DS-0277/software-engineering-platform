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
    function keywords(text) { return (String(text).toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (w) { return !STOP[w]; }).map(function (w) { return w.replace(/s$/, ''); }); }
    AI.chat = function (req) {
      req = req || {};
      var msgs = req.messages || [];
      if (!Array.isArray(msgs) || !msgs.length) return Promise.reject(new Error('400 invalid_request: messages must be a non-empty array'));
      var user = msgs.filter(function (m) { return m.role === 'user'; }).pop();
      if (!user) return Promise.reject(new Error('400 invalid_request: there is no user message'));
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
    return AI;
  }

  window.COURSE_PRELUDE = 'const AI = (' + kit.toString() + ')();';
  window.AIKIT = kit();
})();
