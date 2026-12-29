/* Python version of lessons/ch04-prompting/01-clear-instructions.js: the code, and the words that differ. */
window.PY_LESSON('clear-instructions', {
  tasks: {
    'ci-build': {
      instructions: `<p>Write <code>build_prompt(role, rules, output_format, documents, question)</code> that returns a single string with these parts in order, separated by a blank line (<code>"\\n\\n"</code>):</p>
          <ol>
            <li>The <code>role</code>.</li>
            <li><code>"Rules:"</code> followed by each rule on its own line starting with <code>"- "</code> (leave this part out if <code>rules</code> is empty).</li>
            <li><code>"Format: "</code> + <code>output_format</code>.</li>
            <li>Each document wrapped as <code>&lt;document id="ID"&gt;\\nTEXT\\n&lt;/document&gt;</code>, documents separated by <code>"\\n"</code> (a single newline). <code>documents</code> is a list of <code>{"id": ..., "text": ...}</code>.</li>
            <li><code>"&lt;question&gt;\\n" + question + "\\n&lt;/question&gt;"</code>.</li>
          </ol>`,
      hint: "Collect the parts in a list and join them with two newlines.",
      starter: py`
def build_prompt(role, rules, output_format, documents, question):
    pass
`,
      solution: py`
def build_prompt(role, rules, output_format, documents, question):
    parts = [role]
    if rules:
        parts.append("Rules:\n" + "\n".join(f"- {r}" for r in rules))
    parts.append(f"Format: {output_format}")
    parts.append("\n".join(f'<document id="{d["id"]}">\n{d["text"]}\n</document>' for d in documents))
    parts.append(f"<question>\n{question}\n</question>")
    return "\n\n".join(parts)
`,
      demo: py`
print(build_prompt(
    role="You answer questions about Oak & Linen's policies.",
    rules=["Use only the documents.", "If the answer is missing, say you do not know."],
    output_format="One or two sentences.",
    documents=[{"id": "RET-01", "text": "Unworn items can be returned within 30 days."}],
    question="Can I return a worn jumper?",
))
`,
      tests: py`
def built(rules=("a", "b")): return build_prompt(role="R", rules=list(rules), output_format="F", documents=[{"id": "D1", "text": "one"}, {"id": "D2", "text": "two"}], question="Q?")
@test("builds all parts in order")
def _(): assert_equal(built(), 'R\n\nRules:\n- a\n- b\n\nFormat: F\n\n<document id="D1">\none\n</document>\n<document id="D2">\ntwo\n</document>\n\n<question>\nQ?\n</question>')
@test("leaves out empty rules")
def _(): assert_true("Rules:" not in built(rules=()), "no Rules section")
@test("the question comes last")
def _(): assert_true(built().endswith("</question>"), "ends with the question")
@test("documents come before the question")
def _(): p = built(); assert_true(p.index("<document") < p.index("<question>"), "order")
`
    }
  }
});
