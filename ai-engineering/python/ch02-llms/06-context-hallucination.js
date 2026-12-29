/* Python version of lessons/ch02-llms/06-context-hallucination.js: the code, and the words that differ. */
window.PY_LESSON('context-hallucination', {
  examples: [
    py`
SYSTEM = {"role": "system", "content": "You are a helpful cooking assistant. Answer briefly."}
HISTORY = [
    {"role": "user", "content": "I want to bake bread this weekend."},
    {"role": "assistant", "content": "Great idea! Do you want a quick bread or a slow sourdough?"},
    {"role": "user", "content": "Quick, please. I only have flour, water, salt and yeast."},
    {"role": "assistant", "content": "Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes."},
    {"role": "user", "content": "How hot should the oven be?"},
]

def tokens_of(m):
    return AI.count_tokens(m["content"]) + 4    # about 4 extra tokens per message for the role markers

total = 0
for m in [SYSTEM, *HISTORY]:
    total += tokens_of(m)
    print(f"{m['role']:<9} {tokens_of(m):>3} tokens   running total {total}")
print("Every new turn re-sends all of this.")
`
  ],
  tasks: {
    'ch-fit': {
      instructions: `<p>Write <code>fit_to_window(messages, limit, reserve)</code>. The first message is always the system message and must be kept. Using <code>tokens_of(message)</code> (given), keep the system message plus <b>as many of the most recent</b> other messages as fit, so that their total plus <code>reserve</code> is at most <code>limit</code>. Return the kept messages in their original order. You may not skip a message in the middle: once one does not fit, everything older is dropped too.</p>`,
      hint: "Walk backwards from the newest message, adding while there is room; stop at the first one that does not fit.",
      starter: py`
SYSTEM = {"role": "system", "content": "You are a helpful cooking assistant. Answer briefly."}
HISTORY = [
    {"role": "user", "content": "I want to bake bread this weekend."},
    {"role": "assistant", "content": "Great idea! Do you want a quick bread or a slow sourdough?"},
    {"role": "user", "content": "Quick, please. I only have flour, water, salt and yeast."},
    {"role": "assistant", "content": "Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes."},
    {"role": "user", "content": "How hot should the oven be?"},
]

def tokens_of(m):
    return AI.count_tokens(m["content"]) + 4    # about 4 extra tokens per message for the role markers

def fit_to_window(messages, limit, reserve):
    return messages
`,
      solution: py`
SYSTEM = {"role": "system", "content": "You are a helpful cooking assistant. Answer briefly."}
HISTORY = [
    {"role": "user", "content": "I want to bake bread this weekend."},
    {"role": "assistant", "content": "Great idea! Do you want a quick bread or a slow sourdough?"},
    {"role": "user", "content": "Quick, please. I only have flour, water, salt and yeast."},
    {"role": "assistant", "content": "Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes."},
    {"role": "user", "content": "How hot should the oven be?"},
]

def tokens_of(m):
    return AI.count_tokens(m["content"]) + 4    # about 4 extra tokens per message for the role markers

def fit_to_window(messages, limit, reserve):
    system, *rest = messages
    used = tokens_of(system) + reserve
    kept = []
    for m in reversed(rest):
        if used + tokens_of(m) > limit:
            break
        used += tokens_of(m)
        kept.append(m)
    return [system, *reversed(kept)]
`,
      demo: py`
kept = fit_to_window([SYSTEM, *HISTORY], 120, 40)
print([m["role"] + ": " + m["content"][:30] for m in kept])
`,
      tests: py`
ALL = [SYSTEM, *HISTORY]
def total(messages): return sum(tokens_of(m) for m in messages)
@test("everything fits in a big window")
def _(): assert_equal(len(fit_to_window(ALL, 10000, 500)), 6)
@test("the system message is always kept")
def _(): assert_equal(fit_to_window(ALL, 10, 0)[0], SYSTEM)
@test("keeps the newest messages")
def _(): assert_equal(fit_to_window(ALL, 120, 40)[-1], HISTORY[4])
@test("stays within the limit")
def _(): t = total(fit_to_window(ALL, 120, 40)) + 40; assert_true(t <= 120, f"over the limit: {t}")
@test("no gaps: kept messages are the most recent ones in a row")
def _(): k = fit_to_window(ALL, 120, 40)[1:]; assert_equal(k, HISTORY[-len(k):])
@test("drops older messages when the window shrinks")
def _(): assert_true(len(fit_to_window(ALL, 90, 40)) < len(fit_to_window(ALL, 200, 40)), "a smaller window should keep fewer")
`
    },
    'ch-project': {
      instructions: `<p>Build <code>build_request(state, new_message, limit, reserve)</code> for a long-running chat. <code>state</code> is <code>{"system": ..., "pinned": ..., "history": ...}</code>: the system message, a list of pinned facts (strings) and the history of messages. It must:</p>
        <ol>
          <li>Make a system message whose content is the original system content, plus, if there are pinned facts, a line <code>"Facts: "</code> followed by the facts joined with <code>"; "</code> (separated from the system text by <code>"\\n"</code>).</li>
          <li>Add the new user message <code>{"role": "user", "content": new_message}</code> at the end. It must always be kept.</li>
          <li>Keep as many of the most recent history messages as fit (no gaps), so the total of all messages (by <code>tokens_of</code>) plus <code>reserve</code> is at most <code>limit</code>.</li>
          <li>Return <code>{"messages": ..., "dropped": ...}</code>, where <code>dropped</code> is how many history messages were left out.</li>
        </ol>`,
      hint: "Build the system and user messages first, count them and the reserve, then fill the rest of the budget from the newest history backwards.",
      starter: py`
SYSTEM = {"role": "system", "content": "You are a helpful cooking assistant. Answer briefly."}
HISTORY = [
    {"role": "user", "content": "I want to bake bread this weekend."},
    {"role": "assistant", "content": "Great idea! Do you want a quick bread or a slow sourdough?"},
    {"role": "user", "content": "Quick, please. I only have flour, water, salt and yeast."},
    {"role": "assistant", "content": "Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes."},
    {"role": "user", "content": "How hot should the oven be?"},
]

def tokens_of(m):
    return AI.count_tokens(m["content"]) + 4    # about 4 extra tokens per message for the role markers

def build_request(state, new_message, limit, reserve):
    pass
`,
      solution: py`
SYSTEM = {"role": "system", "content": "You are a helpful cooking assistant. Answer briefly."}
HISTORY = [
    {"role": "user", "content": "I want to bake bread this weekend."},
    {"role": "assistant", "content": "Great idea! Do you want a quick bread or a slow sourdough?"},
    {"role": "user", "content": "Quick, please. I only have flour, water, salt and yeast."},
    {"role": "assistant", "content": "Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes."},
    {"role": "user", "content": "How hot should the oven be?"},
]

def tokens_of(m):
    return AI.count_tokens(m["content"]) + 4    # about 4 extra tokens per message for the role markers

def build_request(state, new_message, limit, reserve):
    content = state["system"]["content"]
    if state["pinned"]:
        content += "\nFacts: " + "; ".join(state["pinned"])
    system = {"role": "system", "content": content}
    user = {"role": "user", "content": new_message}
    used = tokens_of(system) + tokens_of(user) + reserve
    kept = []
    for m in reversed(state["history"]):
        if used + tokens_of(m) > limit:
            break
        used += tokens_of(m)
        kept.append(m)
    return {"messages": [system, *reversed(kept), user], "dropped": len(state["history"]) - len(kept)}
`,
      demo: py`
state = {"system": SYSTEM, "pinned": ["User is vegetarian", "Oven is fan-assisted"], "history": HISTORY}
print(build_request(state, "And how long should it cool?", 150, 50))
`,
      tests: py`
def total(messages): return sum(tokens_of(m) for m in messages)
state = {"system": SYSTEM, "pinned": ["User is vegetarian", "Oven is fan-assisted"], "history": HISTORY}
@test("pinned facts go into the system message")
def _(): assert_equal(build_request(state, "Hi", 10000, 0)["messages"][0]["content"], SYSTEM["content"] + "\nFacts: User is vegetarian; Oven is fan-assisted")
@test("no facts, no Facts line")
def _(): assert_equal(build_request({"system": SYSTEM, "pinned": [], "history": []}, "Hi", 1000, 0)["messages"][0]["content"], SYSTEM["content"])
@test("the new message is last")
def _(): assert_equal(build_request(state, "And how long should it cool?", 150, 50)["messages"][-1], {"role": "user", "content": "And how long should it cool?"})
@test("stays within the limit and counts what it dropped")
def _():
    r = build_request(state, "And how long should it cool?", 150, 50)
    assert_true(total(r["messages"]) + 50 <= 150, "too big")
    assert_equal(r["dropped"] + len(r["messages"]) - 2, len(HISTORY))
    assert_true(r["dropped"] > 0, "should drop something")
@test("keeps everything when there is room")
def _(): assert_equal(build_request(state, "Hi", 10000, 100)["dropped"], 0)
@test("does not change the original system message")
def _(): build_request(state, "Hi", 1000, 0); assert_equal(SYSTEM["content"], "You are a helpful cooking assistant. Answer briefly."); assert_true(build_request(state, "Hi", 1000, 0), "return the request")
`
    }
  }
});
