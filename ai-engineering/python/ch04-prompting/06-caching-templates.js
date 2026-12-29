/* Python version of lessons/ch04-prompting/06-caching-templates.js: the code, and the words that differ. */
window.PY_LESSON('caching-templates', {
  examples: [
    py`
# 1,000 calls within the cache lifetime, each with a 10,000-token fixed prefix and 300 new tokens.
price = AI.model("balanced-m")["in_price"] / 1e6            # $1 per million input tokens
prefix, fresh, calls = 10_000, 300, 1_000

no_cache = calls * (prefix + fresh) * price
write = prefix * price * 1.25                               # the first call writes the cache
reads = (calls - 1) * prefix * price * 0.1                  # later calls read it
with_cache = write + reads + calls * fresh * price
print(f"without caching: \${no_cache:.2f}")
print(f"with caching:    \${with_cache:.2f}")
`
  ],
  tasks: {
    'ct-render': {
      instructions: `<p>Write <code>render(template, variables)</code> that replaces every <code>{{name}}</code> (letters, digits and underscores, optional spaces inside the braces like <code>{{ name }}</code>) with <code>str(variables[name])</code>. If a variable used in the template is missing from <code>variables</code>, raise a <code>ValueError</code> whose message is <code>"missing variable: NAME"</code>. Variables that the template does not use are fine.</p>`,
      hint: "re.sub accepts a function: it gets each match and returns the replacement. Check with \"not in\", because 0 and \"\" are real values.",
      starter: py`
import re

def render(template, variables):
    pass
`,
      solution: py`
import re

def render(template, variables):
    def fill(match):
        name = match.group(1)
        if name not in variables:
            raise ValueError(f"missing variable: {name}")
        return str(variables[name])
    return re.sub(r"\{\{\s*(\w+)\s*\}\}", fill, template)
`,
      demo: py`
template = "You help {{company}} customers.\n<order>{{ order }}</order>\nThe customer is {{name}}."
print(render(template, {"company": "Oak & Linen", "order": "A-1234: lamp", "name": "Ana"}))
`,
      tests: py`
@test("fills variables")
def _(): assert_equal(render("Hi {{name}}, order {{ id }}.", {"name": "Ana", "id": 7}), "Hi Ana, order 7.")
@test("fills repeated variables")
def _(): assert_equal(render("{{a}}-{{a}}", {"a": "x"}), "x-x")
@test("raises for a missing variable")
def _(): assert_raises(ValueError, render, "Hi {{name}}", {}, match="missing variable: name")
@test("extra variables are fine")
def _(): assert_equal(render("Hi", {"unused": 1}), "Hi")
@test("a falsy value is not missing")
def _(): assert_equal(render("{{n}} items, {{s}}", {"n": 0, "s": ""}), "0 items, ")
`
    },
    'ct-project': {
      instructions: `<p>Build a small prompt registry: <code>class PromptRegistry</code> with these methods.</p>
<ul>
  <li><code>add(id, version, template, model, temperature)</code>: stores a version. Raise a <code>ValueError</code> if that id and version already exist (versions are immutable).</li>
  <li><code>set_rollout(id, stable, canary=None, percent=0)</code>.</li>
  <li><code>pick(id, user_id)</code>: returns the version for this user. Compute a bucket from the user id: the sum of its character codes (<code>ord(ch)</code>) modulo 100. If there is a canary and <code>bucket &lt; percent</code>, return the canary version, otherwise the stable one.</li>
  <li><code>build(id, user_id, variables)</code>: picks the version, renders its template (replace <code>{{name}}</code>, raising <code>ValueError("missing variable: NAME")</code> for missing ones) and returns <code>{"prompt": f"{id}@{version}", "model": ..., "temperature": ..., "system": ...}</code>.</li>
</ul>`,
      hint: "Store versions in a dict with (id, version) as the key; the bucket is a stable hash of the user id, so each user always sees the same version. (Python's own hash() changes between runs, so it would not do.)",
      starter: py`
import re

class PromptRegistry:
    pass
`,
      solution: py`
import re

def bucket_of(user_id):
    return sum(ord(ch) for ch in user_id) % 100

def render(template, variables):
    def fill(match):
        name = match.group(1)
        if name not in variables:
            raise ValueError(f"missing variable: {name}")
        return str(variables[name])
    return re.sub(r"\{\{\s*(\w+)\s*\}\}", fill, template)

class PromptRegistry:
    def __init__(self):
        self.versions = {}
        self.rollouts = {}

    def add(self, id, version, template, model, temperature):
        if (id, version) in self.versions:
            raise ValueError(f"{id}@{version} already exists")
        self.versions[id, version] = {"template": template, "model": model, "temperature": temperature}

    def set_rollout(self, id, stable, canary=None, percent=0):
        self.rollouts[id] = {"stable": stable, "canary": canary, "percent": percent}

    def pick(self, id, user_id):
        plan = self.rollouts[id]
        if plan["canary"] and bucket_of(user_id) < plan["percent"]:
            return plan["canary"]
        return plan["stable"]

    def build(self, id, user_id, variables):
        version = self.pick(id, user_id)
        spec = self.versions[id, version]
        return {"prompt": f"{id}@{version}", "model": spec["model"], "temperature": spec["temperature"],
                "system": render(spec["template"], variables)}
`,
      demo: py`
registry = PromptRegistry()
registry.add("support", "v7", template="You help {{company}} customers. Be brief.", model="balanced-m", temperature=0.2)
registry.add("support", "v8", template="You help {{company}} customers. Answer in at most 3 sentences.", model="balanced-m", temperature=0.2)
registry.set_rollout("support", stable="v7", canary="v8", percent=10)
for user in ["ana", "ben", "chen", "dara", "eve"]:
    print(user, registry.build("support", user, {"company": "Oak & Linen"})["prompt"])
`,
      tests: py`
def make():
    r = PromptRegistry()
    r.add("s", "v1", template="Hi {{who}}", model="fast-s", temperature=0)
    r.add("s", "v2", template="Hello {{who}}", model="balanced-m", temperature=0.3)
    return r
def bucket(user): return sum(map(ord, user)) % 100
@test("versions are immutable")
def _(): assert_raises(ValueError, make().add, "s", "v1", template="x", model="fast-s", temperature=0)
@test("no canary means stable for everyone")
def _(): r = make(); r.set_rollout("s", stable="v1", canary=None, percent=50); assert_equal([r.pick("s", u) for u in ["a", "b", "zz", "dara"]], ["v1"] * 4)
@test("users below the percent get the canary")
def _():
    r = make(); r.set_rollout("s", stable="v1", canary="v2", percent=10)
    for u in ["ana", "ben", "chen", "dara", "eve", "x"]: assert_equal(r.pick("s", u), "v2" if bucket(u) < 10 else "v1")
@test("100% canary sends everyone to it")
def _(): r = make(); r.set_rollout("s", stable="v1", canary="v2", percent=100); assert_equal(r.pick("s", "anyone"), "v2")
@test("build renders and labels the prompt")
def _(): r = make(); r.set_rollout("s", stable="v1"); assert_equal(r.build("s", "ana", {"who": "Ana"}), {"prompt": "s@v1", "model": "fast-s", "temperature": 0, "system": "Hi Ana"})
@test("build raises for a missing variable")
def _(): r = make(); r.set_rollout("s", stable="v2"); assert_raises(ValueError, r.build, "s", "ana", {}, match="missing variable: who")
`
    }
  }
});
