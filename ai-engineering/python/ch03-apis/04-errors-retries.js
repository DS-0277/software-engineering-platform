/* Python version of lessons/ch03-apis/04-errors-retries.js: the code, and the words that differ. */
window.PY_LESSON('errors-retries', {
  examples: [
    py`
# Backoff waits for attempts 0..4, without and with full jitter (in seconds)
base, cap = 0.5, 8
rand = AI.rng(7)
for attempt in range(5):
    limit = min(cap, base * 2 ** attempt)
    print(f"attempt {attempt}   plain: {limit:.1f} s   jittered: {rand() * limit:.2f} s")
`
  ],
  tasks: {
    'er-retry': {
      instructions: `<p>Write <code>with_retry(fn, retries=3, base=0.5)</code>. It calls <code>fn()</code>; on success it returns the result. On an <code>AI.APIError</code>:</p>
<ul>
  <li>If <code>err.retryable</code> is <code>False</code>, or there are no retries left, raise the error again.</li>
  <li>Otherwise wait, then try again. The wait is <code>err.retry_after</code> seconds if the error has it (it is <code>None</code> otherwise), else <code>base * 2 ** attempt</code> seconds (attempt counts from 0 for the first retry).</li>
</ul>
<p><code>retries</code> is the number of <b>extra</b> attempts, so at most <code>retries + 1</code> calls. Wait with <code>time.sleep(seconds)</code>. <code>AI.flaky([...])</code> makes a chat function that fails as you list, and counts its calls in <code>.calls</code>.</p>`,
      hint: "A for loop with try/except; in the except block, decide: raise, or sleep and go round again.",
      starter: py`
import time

def with_retry(fn, retries=3, base=0.5):
    return fn()
`,
      solution: py`
import time

def with_retry(fn, retries=3, base=0.5):
    for attempt in range(retries + 1):
        try:
            return fn()
        except AI.APIError as err:
            if not err.retryable or attempt == retries:
                raise
            time.sleep(err.retry_after if err.retry_after is not None else base * 2 ** attempt)
`,
      demo: py`
chat = AI.flaky(["529", "429", "ok"])
start = time.perf_counter()
reply = with_retry(lambda: chat(messages=[{"role": "user", "content": "Hi"}]))
print(reply["text"], "| calls:", chat.calls, f"| waited {time.perf_counter() - start:.1f} s")
`,
      tests: py`
def ask(c): return lambda: c(messages=[{"role": "user", "content": "Hi"}])
@test("returns at once when the first call works")
def _(): c = AI.flaky([]); assert_true(with_retry(ask(c)), "return the reply"); assert_equal(c.calls, 1)
@test("retries retryable errors until success")
def _(): c = AI.flaky(["500", "529", "ok"]); r = with_retry(ask(c)); assert_equal(c.calls, 3); assert_true(r["text"], "got a reply")
@test("does not retry a 400")
def _(): c = AI.flaky(["400", "ok"]); assert_raises(AI.APIError, with_retry, ask(c)); assert_equal(c.calls, 1)
@test("gives up after retries + 1 calls")
def _(): c = AI.flaky(["500"] * 5); assert_raises(AI.APIError, with_retry, ask(c), retries=2); assert_equal(c.calls, 3)
@test("backs off exponentially")
def _():
    c = AI.flaky(["500", "500", "ok"]); start = time.perf_counter(); with_retry(ask(c), base=0.1); waited = time.perf_counter() - start
    assert_true(0.3 <= waited < 0.6, f"expected about 0.1 + 0.2 s of waiting plus two failed calls, got {waited:.2f}")
@test("honours retry_after")
def _(): c = AI.flaky(["429", "ok"], retry_after=5); start = time.perf_counter(); with_retry(ask(c)); assert_true(time.perf_counter() - start >= 5, "should wait 5 s")
`
    },
    'er-project': {
      instructions: `<p>Combine retries with a fallback. Write <code>resilient_chat(request, providers, **opts)</code>:</p>
<ul>
  <li><code>providers</code> is a list like <code>[{"name": "primary", "chat": ...}, {"name": "backup", "chat": ...}]</code>. Call one with <code>provider["chat"](**request)</code>.</li>
  <li>Try each provider in order using your <code>with_retry</code> from the practice task (it is provided again in the starter, with <code>**opts</code> passed through).</li>
  <li>If a provider fails with a <b>non-retryable</b> error (<code>err.retryable</code> is <code>False</code>), raise it straight away: another provider will reject a bad request too.</li>
  <li>If it fails with retryable errors after its retries, move to the next provider.</li>
  <li>Return <code>{"text": ..., "provider": ...}</code> with the name of the provider that answered. If all fail, <code>raise RuntimeError("all providers failed")</code>.</li>
</ul>`,
      hint: "Loop over providers with try/except AI.APIError; re-raise non-retryable errors, otherwise continue to the next.",
      starter: py`
import time

def with_retry(fn, retries=3, base=0.5):
    for attempt in range(retries + 1):
        try:
            return fn()
        except AI.APIError as err:
            if not err.retryable or attempt == retries:
                raise
            time.sleep(err.retry_after if err.retry_after is not None else base * 2 ** attempt)

def resilient_chat(request, providers, **opts):
    pass
`,
      solution: py`
import time

def with_retry(fn, retries=3, base=0.5):
    for attempt in range(retries + 1):
        try:
            return fn()
        except AI.APIError as err:
            if not err.retryable or attempt == retries:
                raise
            time.sleep(err.retry_after if err.retry_after is not None else base * 2 ** attempt)

def resilient_chat(request, providers, **opts):
    for provider in providers:
        try:
            reply = with_retry(lambda: provider["chat"](**request), **opts)
            return {"text": reply["text"], "provider": provider["name"]}
        except AI.APIError as err:
            if not err.retryable:
                raise
    raise RuntimeError("all providers failed")
`,
      demo: py`
request = {"messages": [{"role": "user", "content": "Hello"}]}
providers = [
    {"name": "primary", "chat": AI.flaky(["529", "529", "529"])},
    {"name": "backup", "chat": AI.flaky([])},
]
print(resilient_chat(request, providers, retries=2, base=0.1))
`,
      tests: py`
REQ = {"messages": [{"role": "user", "content": "Hello"}]}
def go(*chats): return resilient_chat(REQ, [{"name": n, "chat": c} for n, c in zip("ab", chats)], retries=2, base=0.01)
@test("uses the primary when it works")
def _(): assert_equal(go(AI.flaky(["500", "ok"]), AI.flaky([]))["provider"], "a")
@test("falls back after retries run out")
def _(): a = AI.flaky(["529"] * 3); r = go(a, AI.flaky([])); assert_equal([r["provider"], a.calls], ["b", 3])
@test("returns the reply text")
def _(): assert_equal(go(AI.flaky([]))["text"], AI.chat(**REQ)["text"])
@test("a bad request is not passed to the backup")
def _(): b = AI.flaky([]); assert_raises(AI.APIError, go, AI.flaky(["400"]), b); assert_equal(b.calls, 0)
@test("all failing raises")
def _(): assert_raises(RuntimeError, go, AI.flaky(["500"] * 3), AI.flaky(["529"] * 3), match="all providers failed")
`
    }
  }
});
