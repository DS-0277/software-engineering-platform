/* Python version of lessons/ch11-production/06-self-hosting.js: the code, and the words that differ. */
window.PY_LESSON('self-hosting', {
  examples: [
    py`
# Rough GPU memory estimate in GB.
def gpu_gb(params_b, bits, ctx, users, kv_per_token_mb):
    weights = params_b * bits / 8
    kv = ctx * users * kv_per_token_mb / 1024
    return f"weights {weights:.1f}, KV cache {kv:.1f}, total {(weights + kv) * 1.15:.1f} GB"

print("8B, 16-bit:", gpu_gb(params_b=8, bits=16, ctx=8000, users=16, kv_per_token_mb=0.125))
print("8B, 4-bit: ", gpu_gb(params_b=8, bits=4, ctx=8000, users=16, kv_per_token_mb=0.125))
print("70B, 4-bit:", gpu_gb(params_b=70, bits=4, ctx=8000, users=16, kv_per_token_mb=0.3125))
`
  ],
  tasks: {
    'host-break': {
      instructions: `<p>Write <code>compare(monthly_m_tok, api_per_m_tok, gpu_per_hour, tok_per_sec_per_gpu, utilisation, fixed_per_month=0)</code>. Prices in pounds; <code>monthly_m_tok</code> is millions of tokens per month. A month has 730 hours.</p>
          <ul>
            <li>API cost = <code>api_per_m_tok × monthly_m_tok</code>.</li>
            <li>One GPU at that utilisation produces <code>tok_per_sec_per_gpu × 3600 × 730 × utilisation / 1e6</code> million tokens a month. GPUs needed = that capacity divided into the volume, <b>rounded up</b>, minimum 1.</li>
            <li>Self-host cost = GPUs × <code>gpu_per_hour</code> × 730 + <code>fixed_per_month</code>.</li>
          </ul>
          <p>Return <code>{"api": ..., "self_host": ..., "gpus": ..., "cheaper": ...}</code> with costs rounded to whole pounds and <code>cheaper</code> = <code>"api"</code>, <code>"self-host"</code> or <code>"equal"</code>.</p>`,
      hint: "Capacity per GPU first, then round the GPU count up with math.ceil.",
      starter: py`
import math

def compare(monthly_m_tok, api_per_m_tok, gpu_per_hour, tok_per_sec_per_gpu, utilisation, fixed_per_month=0):
    pass
`,
      solution: py`
import math

def compare(monthly_m_tok, api_per_m_tok, gpu_per_hour, tok_per_sec_per_gpu, utilisation, fixed_per_month=0):
    api = round(api_per_m_tok * monthly_m_tok)
    per_gpu = tok_per_sec_per_gpu * 3600 * 730 * utilisation / 1_000_000
    gpus = max(1, math.ceil(monthly_m_tok / per_gpu))
    self_host = round(gpus * gpu_per_hour * 730 + fixed_per_month)
    if api == self_host:
        cheaper = "equal"
    else:
        cheaper = "api" if api < self_host else "self-host"
    return {"api": api, "self_host": self_host, "gpus": gpus, "cheaper": cheaper}
`,
      demo: py`print(compare(500, api_per_m_tok=2, gpu_per_hour=3, tok_per_sec_per_gpu=1500, utilisation=0.4))`,
      tests: py`
CFG = {"api_per_m_tok": 2, "gpu_per_hour": 3, "tok_per_sec_per_gpu": 1500, "utilisation": 0.4}
@test("low volume: API")
def _(): assert_equal(compare(500, **CFG), {"api": 1000, "self_host": 2190, "gpus": 1, "cheaper": "api"})
@test("high volume: self-host")
def _(): assert_equal(compare(5000, **CFG), {"api": 10000, "self_host": 8760, "gpus": 4, "cheaper": "self-host"})
@test("fixed costs count")
def _(): assert_equal(compare(5000, **CFG, fixed_per_month=4000)["cheaper"], "api")
@test("utilisation matters")
def _(): assert_equal(compare(5000, **{**CFG, "utilisation": 0.1})["gpus"], 13)
`
    },
    'host-project': {
      instructions: `<p>Simulate a serving engine step by step. Write <code>simulate(requests, max_batch)</code>. Each request is <code>{"id": ..., "arrive": ..., "tokens": ...}</code>: it arrives at step <code>arrive</code> and needs <code>tokens</code> decode steps. At each step <code>t</code> = 0, 1, 2, …:</p>
        <ol>
          <li>requests that have arrived (<code>arrive ≤ t</code>) and are waiting join the batch, in order of arrival then id, while the batch has fewer than <code>max_batch</code> requests;</li>
          <li>every request in the batch produces one token;</li>
          <li>a request that has produced all its tokens finishes at step <code>t</code> and leaves the batch.</li>
        </ol>
        <p>Return <code>{"finish": ..., "steps": ..., "avg_wait": ...}</code>, where <code>finish</code> maps each id (in the order of the input list) to its finishing step, <code>steps</code> is the last finishing step + 1, and <code>avg_wait</code> is the average of (first step in the batch − arrive), rounded to 2 decimals.</p>`,
      hint: "A waiting list sorted by arrival, a batch list, and a step counter.",
      starter: py`
def simulate(requests, max_batch):
    pass
`,
      solution: py`
def simulate(requests, max_batch):
    waiting = sorted(requests, key=lambda r: (r["arrive"], r["id"]))
    left = {r["id"]: r["tokens"] for r in requests}      # tokens still to produce
    batch, finished, waits = [], {}, []
    t = 0
    while len(finished) < len(requests):
        while waiting and waiting[0]["arrive"] <= t and len(batch) < max_batch:
            r = waiting.pop(0)
            waits.append(t - r["arrive"])
            batch.append(r["id"])
        for id in batch:
            left[id] -= 1
            if left[id] == 0:
                finished[id] = t
        batch = [id for id in batch if left[id] > 0]
        t += 1
    avg_wait = round(sum(waits) / len(waits), 2) if waits else 0
    return {"finish": {r["id"]: finished[r["id"]] for r in requests}, "steps": t, "avg_wait": avg_wait}
`,
      tests: py`
REQS = [{"id": "a", "arrive": 0, "tokens": 3}, {"id": "b", "arrive": 0, "tokens": 1}, {"id": "c", "arrive": 1, "tokens": 2}]
@test("batch of 2")
def _(): assert_equal(simulate(REQS, max_batch=2), {"finish": {"a": 2, "b": 0, "c": 2}, "steps": 3, "avg_wait": 0})
@test("batch of 1 is sequential")
def _(): assert_equal(simulate(REQS, max_batch=1), {"finish": {"a": 2, "b": 3, "c": 5}, "steps": 6, "avg_wait": 2})
@test("late arrivals")
def _(): assert_equal(simulate([{"id": "x", "arrive": 4, "tokens": 1}], max_batch=4), {"finish": {"x": 4}, "steps": 5, "avg_wait": 0})
@test("empty")
def _(): assert_equal(simulate([], max_batch=2), {"finish": {}, "steps": 0, "avg_wait": 0})
`
    }
  }
});
