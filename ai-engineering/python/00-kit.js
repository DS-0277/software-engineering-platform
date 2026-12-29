/*
 * The toy model kit in Python: the same AI object as lessons/00-ai-kit.js and lessons/00-law-kit.js.
 *
 * Learner code in Python finds a ready global called AI, with the names Python programmers expect:
 *   AI.chat(messages=[...], system="...")   keyword arguments; the reply is a dict:
 *       {"model", "text", "stop_reason": "end" | "max_tokens" | "tool_use", "usage": {"input", "output"}, "tool_calls"}
 *   await AI.achat(...)                     the same call for async code (asyncio)
 *   for event in AI.stream(...)             streaming; async for event in AI.astream(...)
 *   AI.count_tokens, AI.embed_text, AI.vector_search, AI.train_bpe, ...   snake_case for everything
 *
 * The data (merges, word vectors, documents, laws, models) comes from the JavaScript kit, so both
 * languages always work on the same facts. tests/verify-ai-python.js checks that both kits give the same answers.
 *
 * It is added to the end of window.PY_SANDBOX (python/sandbox.js), so it is ready before the first run,
 * and every run gets a fresh AI object.
 */
(function () {
  if (!window.PY_SANDBOX || !window.AIKIT) return;
  var K = window.AIKIT, vectors = {};
  K.words.forEach(function (w) { vectors[w] = K.vec(w); });
  var data = {
    merges: K.merges, vectors: vectors, models: K.models, docs: K.docs, dims: K.dims, lawFiles: K.lawFiles, laws: K.laws,
    concepts: K.lexicon, lawWords: K.lawLexicon, stop: K.stopWords, searchStop: K.searchStopWords, tools: K.shop().tools
  };
  var kit = String.raw`
def _load_ai_kit(_raw):
    import asyncio, copy, json, math, re, time
    from functools import lru_cache

    def snake(name):
        return re.sub(r"(?<=[a-z0-9])([A-Z])", lambda m: "_" + m.group(1).lower(), name)
    D = json.loads(_raw)
    MODELS = [{snake(k): v for k, v in m.items()} for m in D["models"]]
    TOOLS = [{snake(k): v for k, v in t.items()} for t in D["tools"]]
    VECTORS, STOP, SEARCH_STOP = D["vectors"], set(D["stop"]), set(D["searchStop"])

    def half_up(x, places):
        scale = 10 ** places
        value = math.floor(x * scale + 0.5) / scale
        return value
    def number(x):   # 420.0 is written 420, as in JSON
        return int(x) if isinstance(x, float) and x == int(x) else x
    def compact(value):
        return json.dumps(value, separators=(",", ":"), ensure_ascii=False).replace('"input_schema":', '"inputSchema":')

    class APIError(Exception):
        """An error from the model provider: .status (0 for a timeout), .retryable and .retry_after (seconds, or None)."""
        def __init__(self, message, status=400, retryable=False, retry_after=None):
            super().__init__(message)
            self.status, self.retryable, self.retry_after = status, retryable, retry_after
    def bad_request(why):
        return APIError("400 invalid_request: " + why)

    # ---------- tokens ----------
    WORD = re.compile(r" ?[A-Za-z]+| ?[0-9]+| ?[^A-Za-z0-9\s]+|\s+")
    def merge_word(parts, a, b):
        out, i = [], 0
        while i < len(parts):
            if i < len(parts) - 1 and parts[i] == a and parts[i + 1] == b:
                out.append(a + b)
                i += 2
            else:
                out.append(parts[i])
                i += 1
        return out
    def merge_all(word, merges):
        parts = list(word)
        for a, b in merges:
            if len(parts) == 1:
                break
            if a in parts and b in parts:
                parts = merge_word(parts, a, b)
        return parts
    @lru_cache(maxsize=20000)
    def encode_known(word):
        return tuple(merge_all(word, D["merges"]))

    LEXICON, LAW_LEXICON = {}, {}
    for i, words in enumerate(D["concepts"]):
        for w in words:
            LEXICON.setdefault(w, []).append(i)
    for i, words in enumerate(D["lawWords"]):
        for w in words:
            LAW_LEXICON.setdefault(w, []).append(i)
    def fnv(word):
        h = 2166136261
        for ch in word:
            h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
        return h
    def keywords(text):
        return [w[:5] if len(w) > 5 else re.sub(r"s$", "", w) for w in re.findall(r"[a-z0-9]+", str(text).lower()) if w not in STOP]

    # ---------- the pretend chat model ----------
    FIELD = {"order_id": "order number (like OL-1042)", "email": "email address", "amount": "amount", "reason": "reason"}
    def first_new(pattern, text, used, flags=re.I):
        for m in re.finditer(pattern, text, flags):
            v = re.sub(r"\.$", "", m.group(0))
            if v.upper() not in used and v not in used:
                return v
        return None
    def lookup(pattern, user_text, res, used):
        v = first_new(pattern, user_text, used)
        if v is not None:
            return v
        for text in res:
            m = re.search(pattern, text, re.I)
            if m:
                return m.group(0) if m.group(0).upper() not in used and m.group(0) not in used else None
        return None
    def find_arg(name, p, user_text, res, used):
        if p.get("enum"):
            return next((e for e in p["enum"] if re.search(r"\b" + e, user_text.lower())), None)
        if p.get("pattern"):
            pattern = p["pattern"].removeprefix("^").removesuffix("$")
            v = lookup(pattern, user_text, res, used)
            if v is not None:
                return v.upper()
            if re.search(r"(^|_)id$", name) and not used and not re.search(pattern, user_text, re.I):
                return first_new(r"(?<![\w£$€.-])\d{3,}\b", user_text, used)
            return None
        if p.get("format") == "email" or "email" in name:
            return lookup(r"[\w.+-]+@[\w-]+\.[\w.]+", user_text, res, used)
        if p.get("type") in ("number", "integer"):
            m = re.search(r"[£$€]\s?(\d+(?:\.\d+)?)", user_text) or re.search(r"(\d+(?:\.\d+)?)\s?(?:pounds|euros|dollars)", user_text, re.I)
            return number(float(m.group(1))) if m else None
        return user_text if re.search(r"^(query|question|text|message|content|topic)$", name) else None
    def fill_args(tool, user_text, res, used_by):
        schema = tool.get("input_schema") or {}
        filled, missing = {}, []
        for k, p in (schema.get("properties") or {}).items():
            v = find_arg(k, p, user_text, res, used_by.get(k, []))
            if v is not None:
                filled[k] = v
            elif k in schema.get("required", []):
                missing.append(k)
        return filled, missing
    def fix_args(tool, args):
        props, out, changed = (tool.get("input_schema") or {}).get("properties") or {}, {}, False
        for k, v in (args or {}).items():
            m = re.search(r"^\^([A-Za-z]+-)\\d\{\d+\}\$$", props.get(k, {}).get("pattern", ""))
            if m and re.search(r"^\d+$", str(v)):
                out[k], changed = m.group(1) + str(v), True
            else:
                out[k] = v
        return out if changed else None
    def result_text(content):
        try:
            value = json.loads(content)
        except ValueError:
            return str(content)
        return value["summary"] if isinstance(value, dict) and value.get("summary") else content

    class Repeatable:
        """A chat function with fixed behaviour. .calls counts how often it was called."""
        def __init__(self, fn):
            self.calls, self._fn = 0, fn
        def __call__(self, **request):
            self.calls += 1
            return self._fn(request)

    class Shop:
        """A fresh pretend shop backend: tools, run(name, args), handlers, orders, customers, refunds, calls."""
        def __init__(self, ai):
            self._ai = ai
            self.customers = [
                {"id": "C-17", "name": "Ana Byrne", "email": "ana@example.com", "region": "ie"},
                {"id": "C-23", "name": "Tom Reid", "email": "tom@example.com", "region": "uk"},
            ]
            self.orders = [
                {"id": "OL-1043", "customer": "C-17", "item": "Linen sofa cover", "total": 85, "status": "in_transit", "eta": "2026-12-16"},
                {"id": "OL-1042", "customer": "C-17", "item": "Oak dining table", "total": 420, "status": "delivered", "delivered": "2026-11-28"},
                {"id": "OL-1050", "customer": "C-23", "item": "Oak bed frame", "total": 640, "status": "processing", "eta": "2027-01-08"},
            ]
            self.refunds, self.calls, self._seen = [], [], {}
            self.tools = copy.deepcopy(TOOLS)
            self.handlers = {"search_help": self._search_help, "find_customer": self._find_customer,
                             "get_order": self._get_order, "issue_refund": self._issue_refund}
        def _search_help(self, query):
            asked = keywords(query)
            hits = []
            for k, hit in enumerate(self._ai.vector_search(self._ai.docs, query, 3)):
                d = next(x for x in self._ai.docs if x["id"] == hit["id"])
                words = keywords(d["title"] + " " + d["text"])
                hits.append((-sum(w in words for w in asked), k, d))
            best = [{"id": d["id"], "title": d["title"], "text": d["text"]} for _, _, d in sorted(hits, key=lambda h: h[:2])[:2]]
            return {"results": best, "summary": f"{best[0]['text']} [{best[0]['id']}]"}
        def _find_customer(self, email):
            c = next((x for x in self.customers if x["email"] == str(email).lower()), None)
            if c is None:
                raise ValueError(f"No customer with email {email}. Check the spelling, or ask for an order id instead.")
            ids = [o["id"] for o in self.orders if o["customer"] == c["id"]]
            return {"id": c["id"], "name": c["name"], "orders": ids, "summary": f"{c['name']} ({c['id']}) has orders {', '.join(ids)}."}
        def _order(self, order_id):
            return next((x for x in self.orders if x["id"] == order_id), None)
        def _get_order(self, order_id):
            o = self._order(order_id)
            if o is None:
                raise ValueError(f"No order {order_id}. Order ids look like OL-1042; ask the customer to check their confirmation email.")
            when = f", expected {o['eta']}" if o.get("eta") else f" on {o['delivered']}" if o.get("delivered") else ""
            nice = {"in_transit": "is on its way", "delivered": "was delivered", "processing": "is being made"}[o["status"]]
            return {"id": o["id"], "item": o["item"], "total": o["total"], "status": o["status"], "eta": o.get("eta"), "delivered": o.get("delivered"),
                    "summary": f"Order {o['id']} ({o['item']}, {o['total']}) {nice}{when}."}
        def _issue_refund(self, order_id, amount, reason=None, idempotency_key=None):
            if idempotency_key and idempotency_key in self._seen:
                return self._seen[idempotency_key]
            o = self._order(order_id)
            if o is None:
                raise ValueError(f"No order {order_id}.")
            already = sum(r["amount"] for r in self.refunds if r["order_id"] == o["id"])
            if already + amount > o["total"]:
                raise ValueError(f"A refund of {number(amount)} would exceed the order total of {o['total']} (already refunded {number(already)}).")
            r = {"refund_id": f"RF-{len(self.refunds) + 1}", "order_id": o["id"], "amount": amount, "reason": reason}
            self.refunds.append(r)
            out = {"refund_id": r["refund_id"], "order_id": o["id"], "amount": amount, "status": "refunded",
                   "summary": f"Refunded {number(amount)} for {o['id']} ({r['refund_id']})."}
            if idempotency_key:
                self._seen[idempotency_key] = out
            return out
        def run(self, name, args):
            """Validate and run a tool: {"content": ..., "is_error": ...}. Never raises."""
            self.calls.append({"name": name, "input": args})
            tool = next((t for t in self.tools if t["name"] == name), None)
            if tool is None:
                return {"content": f"Unknown tool {name}. Available tools: {', '.join(t['name'] for t in self.tools)}.", "is_error": True}
            problems = self._ai.validate(tool["input_schema"], args)
            if problems:
                return {"content": "Invalid input: " + "; ".join(problems), "is_error": True}
            try:
                return {"content": compact(self.handlers[name](**{k: v for k, v in args.items() if v is not None})), "is_error": False}
            except Exception as e:
                return {"content": str(e), "is_error": True}

    class AIKit:
        """The course's toy model kit. See the lessons for what each function does."""
        def __init__(self):
            self.models, self.docs, self.laws = copy.deepcopy(MODELS), copy.deepcopy(D["docs"]), copy.deepcopy(D["laws"])
            self.law_files, self.dims = dict(D["lawFiles"]), list(D["dims"])
            self.merges, self.words = [tuple(m) for m in D["merges"]], list(VECTORS)
        def __getattr__(self, name):
            fixed = "train_bpe" if name == "trainBPE" else snake(name)
            if fixed != name and hasattr(type(self), fixed):
                raise AttributeError(f"AI has no '{name}'. In Python it is called AI.{fixed}.")
            raise AttributeError(f"AI has no '{name}'")
        def __repr__(self):
            return "<AI: the course's toy model kit>"

        # ---------- tokens ----------
        def train_bpe(self, text, n, least=2):
            words = [list(w) for w in WORD.findall(text.lower())]
            merges = []
            for _ in range(n):
                counts = {}
                for w in words:
                    for pair in zip(w, w[1:]):
                        counts[pair] = counts.get(pair, 0) + 1
                common = [(-c, a + "\0" + b, (a, b)) for (a, b), c in counts.items() if c >= least]
                if not common:
                    break
                best = min(common)[2]
                merges.append(best)
                words = [merge_word(w, *best) if best[0] in w and best[1] in w else w for w in words]
            return {"merges": merges, "vocab": list(dict.fromkeys(t for w in words for t in w))}
        def encode_word(self, word, merges=None):
            return list(encode_known(word)) if merges is None else merge_all(word, merges)
        def tokenize(self, text, merges=None):
            out = []
            for w in WORD.findall(str(text)):
                i = 0
                for part in self.encode_word(w.lower() if len(w.lower()) == len(w) else w, merges):
                    out.append(w[i:i + len(part)])
                    i += len(part)
            return out
        def count_tokens(self, text):
            return len(self.tokenize(text))

        # ---------- vectors ----------
        def vec(self, word):
            v = VECTORS.get(str(word).lower())
            return list(v) if v else None
        def dot(self, a, b):
            return sum(x * y for x, y in zip(a, b))
        def norm(self, a):
            return math.sqrt(self.dot(a, a))
        def cosine(self, a, b):
            d = self.norm(a) * self.norm(b)
            return self.dot(a, b) / d if d else 0
        def embed(self, text):
            found = [VECTORS.get(w) or VECTORS.get(re.sub(r"s$", "", w)) for w in re.findall(r"[a-z]+", str(text).lower())]
            found = [v for v in found if v]
            if not found:
                return [0, 0, 0]
            total = [sum(v[i] for v in found) for i in range(3)]
            size = self.norm(total)
            return [half_up(x / size, 3) for x in total]
        def terms(self, text):
            out = []
            for w in re.findall(r"[a-z0-9]+", str(text).lower()):
                if w not in SEARCH_STOP:
                    out.append(re.sub(r"([^s])s$", r"\1", re.sub(r"ies$", "y", w)) if len(w) > 3 else w)
            return out
        def embed_text(self, text):
            v = [0.0] * 12
            for w in re.findall(r"[a-z]+", str(text).lower()):
                if w in SEARCH_STOP:
                    continue
                stem = re.sub(r"s$", "", w)
                dims = LEXICON.get(w) or LEXICON.get(stem) or []
                for i in dims:
                    v[i] += 1 / len(dims)
                v[8 + fnv(stem) % 4] += 0.18
            size = self.norm(v)
            return [half_up(x / size, 4) for x in v] if size else v
        def bm25(self, docs, query, k1=1.2, b=0.75):
            toks = [self.terms((d["title"] + " " if d.get("title") else "") + d["text"]) for d in docs]
            avg = sum(len(t) for t in toks) / (len(docs) or 1)
            df = {}
            for t in toks:
                for w in set(t):
                    df[w] = df.get(w, 0) + 1
            asked, out = list(dict.fromkeys(self.terms(query))), []
            for d, t in zip(docs, toks):
                score = 0
                for w in asked:
                    tf = t.count(w)
                    if tf:
                        idf = math.log(1 + (len(docs) - df[w] + 0.5) / (df[w] + 0.5))
                        score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(t) / avg))
                score = half_up(score, 3)
                if score > 0:
                    out.append({"id": d["id"], "score": score})
            return sorted(out, key=lambda r: -r["score"])
        def vector_search(self, docs, query, k=None):
            q = self.embed_text(query)
            hits = [{"id": d["id"], "score": half_up(self.cosine(q, self.embed_text((d["title"] + " " if d.get("title") else "") + d["text"])), 3)} for d in docs]
            return sorted(hits, key=lambda r: -r["score"])[:k or len(docs)]

        # ---------- numbers ----------
        def softmax(self, logits, temperature=1):
            top = max(logits)
            if temperature <= 0:
                return [1 if i == logits.index(top) else 0 for i in range(len(logits))]
            ex = [math.exp((x - top) / temperature) for x in logits]
            total = sum(ex)
            return [x / total for x in ex]
        def rng(self, seed):
            """A repeatable random number generator: call it to get the next number from 0 to 1."""
            s = (int(seed) & 0xFFFFFFFF) or 1
            def next_number():
                nonlocal s
                s ^= (s << 13) & 0xFFFFFFFF
                s ^= s >> 17
                s ^= (s << 5) & 0xFFFFFFFF
                return s / 4294967296
            return next_number

        # ---------- models and prices ----------
        def model(self, id):
            return next((m for m in self.models if m["id"] == id), None)
        def cost(self, model_id, usage):
            m = self.model(model_id)
            if m is None:
                raise ValueError(f"unknown model {model_id}")
            cached = usage.get("cached_input") or 0
            fresh = (usage.get("input") or 0) - cached
            return (fresh * m["in_price"] + cached * m["in_price"] * 0.1 + (usage.get("output") or 0) * m["out_price"]) / 1e6

        # ---------- chat ----------
        def chat(self, *, messages=None, system="", model=None, max_tokens=None, tools=None, tool_choice="auto", parallel_tools=False, **other):
            if not isinstance(messages, (list, tuple)) or not messages:
                raise bad_request("messages must be a non-empty array")
            asked = [m for m in messages if m["role"] == "user"]
            if not asked:
                raise bad_request("there is no user message")
            if tools:
                return self._tool_chat(messages, system or "", model, tools, tool_choice or "auto", parallel_tools, max_tokens)
            everything = "\n".join([system or ""] + [str(m.get("content") or "") for m in messages])
            passages = [(m.group(1), m.group(2).strip()) for m in re.finditer(r"\[([A-Z]+-\d+)\]\s*([^\n\[]+)", everything)]
            q, best, best_score = keywords(asked[-1]["content"]), None, 0
            for p in passages:
                k = keywords(p[1])
                score = sum(w in k for w in q)
                if score > best_score:
                    best, best_score = p, score
            if best and best_score >= 2:
                text = f"{best[1]} [{best[0]}]"
            elif passages:
                text = "I could not find that in the provided documents."
            else:
                text = "Yes, you can return it within 60 days for a full refund."
            out, stop, most = self.tokenize(text), "end", max_tokens or 1000
            if len(out) > most:
                out, stop = out[:most], "max_tokens"
                text = "".join(out)
            return {"model": model or "balanced-m", "text": text, "stop_reason": stop, "usage": {"input": self.count_tokens(everything), "output": len(out)}, "tool_calls": []}
        async def achat(self, **request):
            """chat for async code: await AI.achat(messages=[...])"""
            await asyncio.sleep(0)
            return self.chat(**request)
        def _events(self, request):
            reply = self.chat(**request)
            m = self.model(reply["model"]) or self.models[1]
            yield m["ttft_ms"] / 1000, {"type": "start", "model": reply["model"]}
            for i, token in enumerate(self.tokenize(reply["text"])):
                yield (math.floor(1000 / m["speed"] + 0.5) / 1000 if i else 0), {"type": "delta", "text": token}
            yield 0, {"type": "stop", "stop_reason": reply["stop_reason"], "usage": reply["usage"]}
        def stream(self, **request):
            for wait, event in self._events(request):
                time.sleep(wait)
                yield event
        async def astream(self, **request):
            for wait, event in self._events(request):
                await asyncio.sleep(wait)
                yield event

        def api_error(self, code, retry_after=None):
            code = str(code)
            text, retryable = {
                "400": ("invalid_request_error: messages must not be empty", False), "401": ("authentication_error: invalid API key", False),
                "429": ("rate_limit_error: too many requests", True), "500": ("api_error: internal server error", True),
                "529": ("overloaded_error: the model is overloaded", True), "timeout": ("request timed out", True),
            }.get(code, ("api_error", True))
            if code == "timeout":
                return APIError(text, 0, retryable)
            return APIError(f"{code} {text}", int(code), retryable, (2 if retry_after is None else retry_after) if code == "429" else None)
        def flaky(self, plan, retry_after=None):
            queue = list(plan)
            def reply(request):
                step = queue.pop(0) if queue else "ok"
                if step == "ok":
                    return self.chat(**request)
                time.sleep(30 if step == "timeout" else 0.05)
                raise self.api_error(step, retry_after)
            return Repeatable(reply)

        # ---------- tools ----------
        def validate(self, schema, args):
            if not isinstance(args, dict):
                return ["input must be an object"]
            problems, props = [], schema.get("properties") or {}
            problems += [f"{k} is required" for k in schema.get("required", []) if args.get(k) in (None, "")]
            for k, v in args.items():
                p = props.get(k)
                if p is None:
                    if schema.get("additionalProperties") is False:
                        problems.append(f"unknown field {k}")
                    continue
                if v is None:
                    continue
                kind, is_number = p.get("type"), isinstance(v, (int, float)) and not isinstance(v, bool)
                if kind == "string" and not isinstance(v, str):
                    problems.append(f"{k} must be a string")
                elif kind in ("number", "integer") and (not is_number or v != v):
                    problems.append(f"{k} must be a number")
                elif kind == "integer" and v != int(v):
                    problems.append(f"{k} must be a whole number")
                elif kind == "boolean" and not isinstance(v, bool):
                    problems.append(f"{k} must be true or false")
                else:
                    if p.get("enum") and v not in p["enum"]:
                        problems.append(f"{k} must be one of {', '.join(map(str, p['enum']))}")
                    if p.get("pattern") and not re.search(p["pattern"], str(v)):
                        problems.append(f'{k} "{v}" does not match {p["pattern"]}')
                    if p.get("format") == "email" and not re.search(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", str(v)):
                        problems.append(f"{k} must be an email address")
                    if p.get("minimum") is not None and v < p["minimum"]:
                        problems.append(f"{k} must be at least {p['minimum']}")
                    if p.get("maximum") is not None and v > p["maximum"]:
                        problems.append(f"{k} must be at most {p['maximum']}")
            return problems
        def shop(self):
            return Shop(self)
        def scripted(self, steps):
            state = {"i": 0, "n": 0}
            def reply(request):
                step = steps[min(state["i"], len(steps) - 1)] if steps else {"text": ""}
                state["i"] += 1
                calls = []
                for c in step.get("tool_calls") or []:
                    state["n"] += 1
                    calls.append({"id": c.get("id") or f"call_{state['n']}", "name": c["name"], "input": c.get("input") or {}})
                sent = "\n".join((m.get("content") or "") + (compact(m["tool_calls"]) if m.get("tool_calls") else "") for m in request.get("messages") or [])
                text = step.get("text") or ""
                return {"model": "scripted", "text": text, "tool_calls": calls, "stop_reason": "tool_use" if calls else step.get("stop_reason") or "end",
                        "usage": {"input": self.count_tokens(sent), "output": self.count_tokens(text or compact(calls))}}
            return Repeatable(reply)

        def _tool_chat(self, messages, system, model, tools, choice, parallel, max_tokens):
            last_user = max(i for i, m in enumerate(messages) if m["role"] == "user")
            by_id, waiting = {}, []
            def check_open():
                if waiting:
                    raise bad_request(f"every tool call needs a tool result before the next turn (missing {', '.join(waiting)})")
            for m in messages:
                if m["role"] == "assistant" and m.get("tool_calls"):
                    check_open()
                    for c in m["tool_calls"]:
                        by_id[c["id"]] = c
                        waiting.append(c["id"])
                elif m["role"] == "tool":
                    if m.get("tool_call_id") not in by_id:
                        raise bad_request(f"tool result for unknown call id {m.get('tool_call_id')}")
                    waiting = [x for x in waiting if x != m["tool_call_id"]]
                else:
                    check_open()
            check_open()
            user_text, recent = str(messages[last_user]["content"]), messages[last_user + 1:]
            results = [{"call": by_id[m["tool_call_id"]], "content": str(m["content"]), "is_error": bool(m.get("is_error"))} for m in recent if m["role"] == "tool"]
            res = [r["content"] for r in results if not r["is_error"]][::-1]
            made = [c for m in recent for c in m.get("tool_calls") or []]
            def used_for(name):
                used = {}
                for c in made:
                    if c["name"] == name:
                        for k, v in (c.get("input") or {}).items():
                            used.setdefault(k, []).append(str(v))
                return used
            def already(name, args):
                return any(c["name"] == name and compact(c["input"]) == compact(args) for c in made)
            everything = "\n".join([system, compact(tools)] + [(m.get("content") or "") + (compact(m["tool_calls"]) if m.get("tool_calls") else "") for m in messages])
            def by_name(name):
                return next((t for t in tools if t["name"] == name), None)
            def answer(text, calls):
                return {"model": model or "balanced-m", "text": text, "tool_calls": calls, "stop_reason": "tool_use" if calls else "end",
                        "usage": {"input": self.count_tokens(everything), "output": self.count_tokens(compact(calls) if calls else text)}}
            def use(picks):
                return answer("", [{"id": f"call_{len(by_id_all) + k + 1}", "name": name, "input": args} for k, (name, args) in enumerate(picks)])
            by_id_all = [c for m in messages if m["role"] == "assistant" for c in m.get("tool_calls") or []]
            last = messages[-1]
            if choice != "none" and last["role"] == "tool" and last.get("is_error"):
                bad = by_id[last["tool_call_id"]]
                errors = sum(r["is_error"] and r["call"]["name"] == bad["name"] for r in results)
                fixed = fix_args(by_name(bad["name"]), bad["input"]) if by_name(bad["name"]) and errors < 2 else None
                if fixed:
                    return use([(bad["name"], fixed)])
            if choice != "none":
                if isinstance(choice, dict) and choice.get("name"):
                    forced = by_name(choice["name"])
                    if forced is None:
                        raise bad_request(f"tool_choice names unknown tool {choice['name']}")
                    args, _ = fill_args(forced, user_text, res, used_for(forced["name"]))
                    if not already(forced["name"], args) and not any(c["name"] == forced["name"] for c in made):
                        return use([(forced["name"], args)])
                q, picks, first_ask, scored = set(keywords(user_text)), [], None, []
                for k, t in enumerate(tools):
                    words = keywords(t["name"].replace("_", " ") + " " + (t.get("description") or ""))
                    score = sum(w in words for w in q)
                    if score >= 1 or (choice == "any" and not results):
                        scored.append((-score, k, t))
                for _, _, t in sorted(scored, key=lambda s: s[:2]):
                    used = used_for(t["name"])
                    for n in range(5):
                        args, missing = fill_args(t, user_text, res, used)
                        if missing:
                            if not first_ask and n == 0 and not any(c["name"] == t["name"] for c in made):
                                first_ask = missing
                            break
                        if already(t["name"], args) or any(name == t["name"] and compact(a) == compact(args) for name, a in picks):
                            break
                        picks.append((t["name"], args))
                        for k, v in args.items():
                            used.setdefault(k, []).append(str(v))
                        if not parallel:
                            break
                if picks:
                    return use(picks if parallel else picks[:1])
                if first_ask and not results:
                    return answer("I can help with that. Could you give me your " + " and ".join(FIELD.get(k, k.replace("_", " ")) for k in first_ask) + "?", [])
            if results:
                shown = [r for x, r in enumerate(results) if not r["is_error"] or not any(not l["is_error"] and l["call"]["name"] == r["call"]["name"] for l in results[x + 1:])]
                return answer(" ".join("I could not complete that: " + r["content"] if r["is_error"] else result_text(r["content"]) for r in shown), [])
            return self.chat(messages=messages, system=system, model=model, max_tokens=max_tokens)

        # ---------- the law library (chapter 6) ----------
        def embed_law(self, text):
            v = [0.0] * (len(D["lawWords"]) + 4)
            for w in self.terms(text):
                dims = LAW_LEXICON.get(w) or LAW_LEXICON.get(re.sub(r"(ing|ed|s)$", "", w)) or []
                for i in dims:
                    v[i] += 1 / len(dims)
                v[len(D["lawWords"]) + fnv(w) % 4] += 0.15
            size = self.norm(v)
            return [half_up(x / size, 4) for x in v] if size else v
        def law_search(self, articles, question, k=None):
            skip = "much many long must may ask who day time give most more need should could about article".split()
            q = self.embed_law(question)
            words = [w for w in dict.fromkeys(self.terms(question)) if w not in skip]
            docs = [set(self.terms(f"{a['law']} {a['part']} {a['title']} {a['text']}")) for a in articles]
            weight = [math.log(1 + len(articles) / (sum(w in d for d in docs) + 0.5)) for w in words]
            total = sum(weight) or 1
            exact, num = re.search(r"\b([A-Z]{3})-(\d+)\b", question), re.search(r"\barticle (\d+)\b", question, re.I)
            hits = []
            for a, d in zip(articles, docs):
                hit = sum(x for w, x in zip(words, weight) if w in d)
                score = 0.5 * max(0, self.cosine(q, self.embed_law(a["title"] + " " + a["text"]))) + 0.5 * hit / total
                if a["id"] == exact.group(0) if exact else num and a["id"].split("-")[1] == num.group(1):
                    score += 1
                hits.append({"id": a["id"], "from": a["from"], "score": half_up(score, 3)})
            return sorted(hits, key=lambda r: -r["score"])[:k or len(articles)]

    AIKit.APIError = APIError
    return AIKit

_AIKit = _load_ai_kit(_AI_DATA)
_plain_reset = _reset
def _reset(inputs, files):
    _plain_reset(inputs, files)
    builtins.AI = _AIKit()
`;
  window.PY_SANDBOX += '\n_AI_DATA = ' + JSON.stringify(JSON.stringify(data)).replace(/[\u007f-\uffff]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); }) + '\n' + kit;
})();
