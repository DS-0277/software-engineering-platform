/* Python version of lessons/ch08-agents/01-what-is-an-agent.js: the code, and the words that differ. */
window.PY_LESSON('what-is-an-agent', {
  examples: [
    py`
for p in [0.9, 0.95, 0.99]:
    row = [f"{n} steps: {p ** n:.0%}" for n in [5, 10, 20, 50]]
    print("per-step", p, "→", " · ".join(row))
`
  ],
  tasks: {
    'ag-reliability': {
      instructions: `<p>Write two functions:</p>
          <ul>
            <li><code>reliability(p, steps)</code>: the chance all <code>steps</code> succeed, rounded to 3 decimals.</li>
            <li><code>max_steps(p, target)</code>: the largest whole number of steps <code>n</code> (0 or more) for which <code>p ** n &gt;= target</code>. If <code>p</code> is 1, return <code>math.inf</code>.</li>
          </ul>`,
      hint: "For max_steps, count up while one more step still meets the target.",
      starter: py`
import math

def reliability(p, steps):
    pass

def max_steps(p, target):
    pass
`,
      solution: py`
import math

def reliability(p, steps):
    return round(p ** steps, 3)

def max_steps(p, target):
    if p >= 1:
        return math.inf
    n = 0
    while p ** (n + 1) >= target:
        n += 1
    return n
`,
      demo: py`print(reliability(0.95, 20), max_steps(0.95, 0.8))`,
      tests: py`
import math
@test("20 steps at 95%")
def _(): assert_equal(reliability(0.95, 20), 0.358)
@test("zero steps always succeed")
def _(): assert_equal(reliability(0.5, 0), 1)
@test("99% over 50 steps")
def _(): assert_equal(reliability(0.99, 50), 0.605)
@test("max steps for 80% at 95%")
def _(): assert_equal(max_steps(0.95, 0.8), 4)
@test("max steps for 80% at 99%")
def _(): assert_equal(max_steps(0.99, 0.8), 22)
@test("perfect steps never limit")
def _(): assert_equal(max_steps(1, 0.9), math.inf)
@test("impossible target gives 0")
def _(): assert_equal(max_steps(0.5, 0.9), 0)
`
    },
    'ag-project': {
      instructions: `<p>Write <code>assess(p_step, steps, cost_per_step, value_if_done, cost_if_wrong, min_success=0.5)</code> for a proposed agent, returning <code>{"success": ..., "expected": ..., "choice": ...}</code>:</p>
        <ul>
          <li><code>success</code> = <code>p_step ** steps</code>, rounded to 3 decimals.</li>
          <li><code>expected</code> = <code>success × value_if_done − (1 − success) × cost_if_wrong − steps × cost_per_step</code>, using the rounded <code>success</code>, then rounded to 2 decimals. This is the expected value of one run.</li>
          <li><code>choice</code> is <code>"agent"</code> if <code>expected &gt; 0</code> and <code>success &gt;= min_success</code>; <code>"agent with checks"</code> if <code>expected &gt; 0</code> but <code>success</code> is below <code>min_success</code>; otherwise <code>"workflow"</code>.</li>
        </ul>`,
      hint: "Round success first, then use it for the expected value.",
      starter: py`
def assess(p_step, steps, cost_per_step, value_if_done, cost_if_wrong, min_success=0.5):
    pass
`,
      solution: py`
def assess(p_step, steps, cost_per_step, value_if_done, cost_if_wrong, min_success=0.5):
    success = round(p_step ** steps, 3)
    expected = round(success * value_if_done - (1 - success) * cost_if_wrong - steps * cost_per_step, 2)
    if expected <= 0:
        choice = "workflow"
    elif success >= min_success:
        choice = "agent"
    else:
        choice = "agent with checks"
    return {"success": success, "expected": expected, "choice": choice}
`,
      demo: py`print(assess(p_step=0.97, steps=12, cost_per_step=0.03, value_if_done=8, cost_if_wrong=2))`,
      tests: py`
@test("a good case for an agent")
def _(): assert_equal(assess(p_step=0.97, steps=12, cost_per_step=0.03, value_if_done=8, cost_if_wrong=2), {"success": 0.694, "expected": 4.58, "choice": "agent"})
@test("valuable but unreliable")
def _(): assert_equal(assess(p_step=0.9, steps=15, cost_per_step=0.05, value_if_done=40, cost_if_wrong=1), {"success": 0.206, "expected": 6.7, "choice": "agent with checks"})
@test("expensive mistakes")
def _(): assert_equal(assess(p_step=0.95, steps=10, cost_per_step=0.02, value_if_done=5, cost_if_wrong=20), {"success": 0.599, "expected": -5.22, "choice": "workflow"})
@test("custom minimum")
def _(): assert_equal(assess(p_step=0.97, steps=12, cost_per_step=0.03, value_if_done=8, cost_if_wrong=2, min_success=0.8)["choice"], "agent with checks")
`
    }
  }
});
