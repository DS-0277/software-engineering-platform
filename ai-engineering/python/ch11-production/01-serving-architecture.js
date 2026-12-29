/* Python version of lessons/ch11-production/01-serving-architecture.js: the code, and the words that differ. */
window.PY_LESSON('serving-architecture', {
  examples: [
    py`
import hashlib
import json

# An exact cache key covers everything that changes the answer.
def cache_key(request):
    text = json.dumps(request, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

request = {
    "model": "fast",
    "prompt_version": "v12",
    "temperature": 0,
    "messages": [{"role": "user", "content": "How long do returns take?"}],
}
print(cache_key(request))
print(cache_key({**request, "prompt_version": "v13"}), "(new prompt, new key)")
`
  ],
  tasks: {
    'sv-cache': {
      instructions: `<p>Write <code>class SemanticCache</code>, created with <code>SemanticCache(embed, threshold=0.9, ttl=3600, now=time.time)</code>. <code>now()</code> returns the time in seconds. It has two methods:</p>
<ul>
  <li><code>set(text, scope, answer)</code> stores the vector <code>embed(text)</code>, the scope, the answer and the time.</li>
  <li><code>get(text, scope)</code> returns the answer of the most similar stored entry with the <b>same scope</b> (use <code>AI.cosine</code>), if its similarity is at least <code>threshold</code> and it is not older than <code>ttl</code> seconds; otherwise <code>None</code>.</li>
</ul>
<p>The scope is how personalised answers stay separate: <code>"public"</code> for shared answers, a user id for personal ones.</p>`,
      hint: "Skip entries with another scope or that are too old; keep the best similarity.",
      starter: py`
import time

class SemanticCache:
    def __init__(self, embed, threshold=0.9, ttl=3600, now=time.time):
        self.embed = embed
        self.threshold = threshold
        self.ttl = ttl
        self.now = now
        self.items = []

    def set(self, text, scope, answer):
        pass

    def get(self, text, scope):
        pass
`,
      solution: py`
import time

class SemanticCache:
    def __init__(self, embed, threshold=0.9, ttl=3600, now=time.time):
        self.embed = embed
        self.threshold = threshold
        self.ttl = ttl
        self.now = now
        self.items = []

    def set(self, text, scope, answer):
        self.items.append({"vector": self.embed(text), "scope": scope, "answer": answer, "at": self.now()})

    def get(self, text, scope):
        vector, now = self.embed(text), self.now()
        best, best_score = None, self.threshold
        for item in self.items:
            if item["scope"] != scope or now - item["at"] > self.ttl:
                continue
            score = AI.cosine(vector, item["vector"])
            if score >= best_score:
                best, best_score = item["answer"], score
        return best
`,
      demo: py`
cache = SemanticCache(embed=AI.embed)
cache.set("how long do returns take", "public", "100 nights")
print(cache.get("how long do returns take?", "public"))
`,
      tests: py`
def topic(t): return [1, 0, 0] if "return" in t else [0, 1, 0] if "deliver" in t else [0, 0, 1] if "order" in t else [0.5, 0.5, 0.5]
class Clock:
    t = 0
    def __call__(self): return self.t
clock = Clock()
c = SemanticCache(embed=topic, threshold=0.9, ttl=1000, now=clock)
c.set("returns period", "public", "100 nights")
c.set("where is my order", "u1", "OL-1043 arrives Tuesday")
@test("similar question hits")
def _(): assert_equal(c.get("how do returns work", "public"), "100 nights")
@test("different topic misses")
def _(): assert_equal(c.get("delivery times", "public"), None); assert_equal(c.get("returns period", "public"), "100 nights")
@test("scopes stay separate")
def _(): assert_equal([c.get("where is my order", "u2"), c.get("where is my order", "u1")], [None, "OL-1043 arrives Tuesday"])
@test("expires after ttl")
def _(): clock.t = 1500; found = c.get("returns period", "public"); clock.t = 0; assert_equal(found, None); assert_equal(c.get("returns period", "public"), "100 nights")
@test("best match wins")
def _():
    d = SemanticCache(embed=lambda t: {"a": [1, 0], "b": [0.95, 0.31]}.get(t, [1, 0.05]), threshold=0.5, now=lambda: 0)
    d.set("a", "p", "A"); d.set("b", "p", "B"); assert_equal(d.get("q", "p"), "A")
`
    },
    'sv-project': {
      instructions: `<p>Write <code>class Gateway</code>, created with <code>Gateway(providers, limit_per_minute, now=time.time)</code>, with one method <code>call(tenant, request)</code>. <code>providers</code> is a list of <code>(name, send)</code> pairs, tried in order; <code>send(request)</code> returns a result or raises an error. <code>now()</code> is in seconds.</p>
<ul>
  <li>Each tenant may make at most <code>limit_per_minute</code> calls in any 60-second window (count calls made less than 60 seconds ago). Over the limit: return <code>{"ok": False, "error": "rate_limited"}</code> without calling any provider.</li>
  <li>Otherwise try providers in order. The first that works gives <code>{"ok": True, "provider": NAME, "result": ...}</code>.</li>
  <li>If one raises an error, try the next. If all fail: <code>{"ok": False, "error": "all_failed", "tried": [names]}</code>.</li>
  <li><b>Circuit breaker:</b> a provider that has failed 3 times in a row is skipped (not called) until 30 seconds after its last failure. A success resets its count.</li>
</ul>`,
      hint: "Keep a list of call times per tenant (a defaultdict(list) helps) and a failure count and last-failure time per provider.",
      starter: py`
import time
from collections import defaultdict

class Gateway:
    def __init__(self, providers, limit_per_minute, now=time.time):
        self.providers = providers
        self.limit = limit_per_minute
        self.now = now

    def call(self, tenant, request):
        pass
`,
      solution: py`
import time
from collections import defaultdict

class Gateway:
    def __init__(self, providers, limit_per_minute, now=time.time):
        self.providers = providers
        self.limit = limit_per_minute
        self.now = now
        self.calls = defaultdict(list)       # tenant -> times of recent calls
        self.fails = defaultdict(int)        # provider -> failures in a row
        self.last_fail = {}

    def is_open(self, name):
        return self.fails[name] >= 3 and self.now() - self.last_fail[name] < 30

    def call(self, tenant, request):
        now = self.now()
        self.calls[tenant] = [t for t in self.calls[tenant] if now - t < 60]
        if len(self.calls[tenant]) >= self.limit:
            return {"ok": False, "error": "rate_limited"}
        self.calls[tenant].append(now)

        tried = []
        for name, send in self.providers:
            if self.is_open(name):
                continue
            tried.append(name)
            try:
                result = send(request)
            except Exception:
                self.fails[name] += 1
                self.last_fail[name] = self.now()
            else:
                self.fails[name] = 0
                return {"ok": True, "provider": name, "result": result}
        return {"ok": False, "error": "all_failed", "tried": tried}
`,
      tests: py`
class Clock:
    t = 0
    def __call__(self): return self.t
class Provider:
    def __init__(self, name, down=False): self.name, self.down, self.count = name, down, 0
    def __call__(self, request):
        self.count += 1
        if self.down: raise RuntimeError("503")
        return f"{self.name}:{request}"
def make(*providers, limit=100): clock = Clock(); return clock, Gateway(providers=[(p.name, p) for p in providers], limit_per_minute=limit, now=clock)
@test("falls back")
def _(): clock, g = make(Provider("A", down=True), Provider("B")); assert_equal(g.call("t1", "hi"), {"ok": True, "provider": "B", "result": "B:hi"})
@test("rate limit per tenant and window")
def _():
    clock, g = make(Provider("B"), limit=2); g.call("t1", "a"); g.call("t1", "b")
    third, other = g.call("t1", "c"), g.call("t2", "d"); clock.t = 60.5
    assert_equal(third, {"ok": False, "error": "rate_limited"}); assert_equal([other["ok"], g.call("t1", "e")["ok"]], [True, True])
@test("all failed")
def _(): clock, g = make(Provider("C", down=True)); assert_equal(g.call("t", "q"), {"ok": False, "error": "all_failed", "tried": ["C"]})
@test("circuit opens after 3 failures and closes later")
def _():
    a = Provider("A", down=True); clock, g = make(a, Provider("B"))
    for _ in range(5): g.call("t", "x")
    assert_equal(a.count, 3); a.down = False; clock.t = 31
    assert_equal(g.call("t", "y")["provider"], "A")
`
    }
  }
});
