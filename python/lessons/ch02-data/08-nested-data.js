window.LESSONS.push({
  id: 'nested-data',
  title: 'Working with Nested Data',
  summary: 'Real data is lists of dicts and dicts of lists. Reach into it safely, transform it, sort and group records, and avoid the shared-inner-list trap.',
  sections: [
    {
      heading: 'Data inside data',
      html: `
        <p>The data you get from files, APIs and databases is almost never a flat list. It is <b>nested</b>: a list of records, where each record is a dict, which may hold more lists and dicts. This is exactly the shape of JSON.</p>
        <p>To reach a value, chain the steps: <code>orders[0]["items"][1]["price"]</code> reads as "the first order, its items, the second item, its price". Each <code>[...]</code> goes one level deeper.</p>`,
      examples: [
        {
          code: py`shop = {
    "name": "Byte Books",
    "orders": [
        {"id": 1, "customer": "Ada", "items": [{"title": "Python 101", "price": 20}, {"title": "SQL", "price": 15}]},
        {"id": 2, "customer": "Linus", "items": [{"title": "C", "price": 30}]},
    ],
}
print(shop["orders"][0]["customer"])
print(shop["orders"][0]["items"][1]["title"])
print(len(shop["orders"][1]["items"]))

for order in shop["orders"]:
    total = sum(item["price"] for item in order["items"])
    print(order["customer"], total)`
        }
      ]
    },
    {
      heading: 'Reaching in safely',
      html: `
        <p>Real data has gaps: a missing key, an empty list, <code>None</code> where you expected a dict. <code>d.get(key, default)</code> returns a default instead of raising <code>KeyError</code>. For long paths, a small helper that walks step by step keeps your code tidy.</p>`,
      examples: [
        {
          code: py`user = {"name": "Ada", "address": {"city": "London"}, "tags": []}

print(user.get("email", "no email"))
print(user.get("address", {}).get("city", "?"))
print(user.get("phone", {}).get("mobile", "?"))   # no crash

def dig(data, *path, default=None):
    for step in path:
        try:
            data = data[step]
        except (KeyError, IndexError, TypeError):
            return default
    return data

print(dig(user, "address", "city"))
print(dig(user, "tags", 0, default="untagged"))`
        }
      ]
    },
    {
      heading: 'Transforming records',
      html: `
        <p>Most data work is <b>reshaping</b>: pick some fields, compute new ones, filter, flatten. Comprehensions are perfect for this, and they build new data instead of changing the original.</p>`,
      examples: [
        {
          code: py`students = [
    {"name": "Ada", "scores": [90, 85, 100]},
    {"name": "Bob", "scores": [60, 75]},
    {"name": "Cy", "scores": []},
]

summary = [
    {"name": s["name"], "avg": round(sum(s["scores"]) / len(s["scores"]), 1)}
    for s in students if s["scores"]
]
print(summary)

all_scores = [score for s in students for score in s["scores"]]   # flatten
print(all_scores)

by_name = {s["name"]: s for s in students}                          # index by a key
print(by_name["Bob"]["scores"])`
        }
      ]
    },
    {
      heading: 'Sorting and grouping records',
      html: `
        <p><code>sorted(records, key=...)</code> sorts by any field. A tuple key sorts by several fields: <code>key=lambda r: (r["city"], -r["age"])</code> means city A to Z, then oldest first. To group, build a dict of lists.</p>`,
      examples: [
        {
          code: py`people = [
    {"name": "Ada", "city": "London", "age": 36},
    {"name": "Alan", "city": "London", "age": 41},
    {"name": "Grace", "city": "New York", "age": 85},
    {"name": "Linus", "city": "Helsinki", "age": 21},
]
for p in sorted(people, key=lambda r: (r["city"], -r["age"])):
    print(p["city"], p["name"], p["age"])

groups = {}
for p in people:
    groups.setdefault(p["city"], []).append(p["name"])
print(groups)`
        }
      ]
    },
    {
      heading: 'The shared inner list trap',
      html: `
        <p>A list of lists holds <b>references</b> to the inner lists. <code>[[]] * 3</code> makes three references to <b>one</b> list, and <code>list.copy()</code> or slicing copies only the outer list. When you need fully independent nested data, build fresh inner objects with a comprehension, or use <code>copy.deepcopy</code>.</p>`,
      examples: [
        {
          code: py`import copy

grid = [[0] * 3] * 3
grid[0][0] = 9
print(grid)                       # every row changed!

grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 9
print(grid)                       # only the first row

config = {"servers": ["a", "b"]}
shallow = config.copy()
deep = copy.deepcopy(config)
config["servers"].append("c")
print(shallow["servers"], deep["servers"])`
        }
      ]
    }
  ],
  mistakes: [
    'Chaining <code>[...]</code> on data that may be missing a key. Use <code>.get()</code> or a helper.',
    'Changing records in place while looping, when a new list would be clearer.',
    'Using <code>[[]] * n</code> for a list of lists.',
    'Expecting <code>.copy()</code> to copy nested lists too.'
  ],
  recap: [
    'Chain <code>[...]</code> to go deeper: list positions, then dict keys.',
    '<code>.get(key, default)</code> and small helpers handle gaps.',
    'Comprehensions reshape, filter and flatten records.',
    'Sort with a tuple key; group with a dict of lists.',
    'Inner lists are shared by reference; build new ones or deepcopy.'
  ],
  exercises: [
    {
      id: 'nested-totals',
      title: 'Order totals',
      instructions: `<p>Finish <code>order_totals(orders)</code>. Each order is <code>{"id": ..., "items": [{"price": p, "qty": q}, ...]}</code>. Return a dict from order id to its total (sum of price × qty). <code>qty</code> may be missing: then it is 1.</p>`,
      starter: py`def order_totals(orders):
    return {}`,
      hint: '{o["id"]: sum(i["price"] * i.get("qty", 1) for i in o["items"]) for o in orders}',
      solution: py`def order_totals(orders):
    return {o["id"]: sum(i["price"] * i.get("qty", 1) for i in o["items"]) for o in orders}`,
      tests: py`
orders = [{"id": 1, "items": [{"price": 5, "qty": 2}, {"price": 3}]}, {"id": 7, "items": []}]
test('totals', lambda: assert_equal(order_totals(orders), {1: 13, 7: 0}))
test('empty', lambda: assert_equal(order_totals([]), {}))
`
    },
    {
      id: 'nested-dig',
      title: 'Safe lookups',
      instructions: `<p>Finish <code>dig(data, path, default=None)</code>. <code>path</code> is a string like <code>"orders.0.items.1.title"</code>: dots separate steps, and steps that are digits are list positions. Return the value, or <code>default</code> if any step is missing.</p>`,
      starter: py`def dig(data, path, default=None):
    return default`,
      hint: 'for step in path.split("."): key = int(step) if step.isdigit() else step; then try data = data[key] except (KeyError, IndexError, TypeError): return default',
      solution: py`def dig(data, path, default=None):
    for step in path.split("."):
        key = int(step) if step.isdigit() else step
        try:
            data = data[key]
        except (KeyError, IndexError, TypeError):
            return default
    return data`,
      tests: py`
shop = {"orders": [{"items": [{"title": "A"}, {"title": "B"}]}], "owner": None}
test('deep value', lambda: assert_equal(dig(shop, "orders.0.items.1.title"), "B"))
test('missing key', lambda: assert_equal(dig(shop, "orders.0.customer", "?"), "?"))
test('index too big', lambda: assert_equal(dig(shop, "orders.3.items"), None))
test('through None', lambda: assert_equal(dig(shop, "owner.name", "nobody"), "nobody"))
`
    }
  ],
  quiz: [
    { q: 'In <code>data["users"][2]["name"]</code>, what is <code>data["users"]</code>?', options: ['A string', 'A list (indexed by 2)', 'An int', 'A set'], answer: 1, explain: '[2] is a list position, so data["users"] must be a list.' },
    { q: 'What does <code>{"a": 1}.get("b", 0)</code> return?', options: ['KeyError', 'None', '0', '1'], answer: 2, explain: 'The default is returned for a missing key.' },
    { q: 'Which sorts people by city, then oldest first?', options: ['key=lambda p: (p["city"], p["age"])', 'key=lambda p: (p["city"], -p["age"])', 'key=lambda p: -p["age"]', 'reverse=True'], answer: 1, explain: 'Negating age reverses only that part of the key.' },
    { q: 'After <code>b = a.copy()</code> where <code>a = [[1], [2]]</code>, does <code>a[0].append(9)</code> change <code>b</code>?', options: ['Yes, the inner lists are shared', 'No, b is a full copy', 'It raises an error', 'Only if b is printed'], answer: 0, explain: 'copy() is shallow.' }
  ],
  project: {
    id: 'nested-project',
    title: 'Project: Reshape an API response',
    instructions: `<p>An API returns a nested dict of teams. Write <code>reshape(data)</code> that returns a <b>new</b> list of member dicts, one per member across all teams:</p>
      <pre>{"name": ..., "team": team name, "skills": number of skills, "lead": True/False}</pre>
      <ul>
        <li>A member is the lead when their name equals the team's <code>"lead"</code> (teams may have no lead).</li>
        <li>Members may have no <code>"skills"</code> key: count 0.</li>
        <li>Sort by team name, then lead first, then name.</li>
        <li>Do not change <code>data</code>.</li>
      </ul>`,
    starter: py`def reshape(data):
    return []`,
    hint: 'Loop over data["teams"], then team["members"]. Build each dict. Sort with key=lambda m: (m["team"], not m["lead"], m["name"]).',
    solution: py`def reshape(data):
    rows = []
    for team in data.get("teams", []):
        for m in team.get("members", []):
            rows.append({
                "name": m["name"],
                "team": team["name"],
                "skills": len(m.get("skills", [])),
                "lead": m["name"] == team.get("lead"),
            })
    return sorted(rows, key=lambda r: (r["team"], not r["lead"], r["name"]))`,
    tests: py`
import copy
DATA = {"teams": [
    {"name": "Web", "lead": "Zoe", "members": [{"name": "Max", "skills": ["css"]}, {"name": "Zoe", "skills": ["js", "py"]}, {"name": "Ann"}]},
    {"name": "Data", "members": [{"name": "Bo", "skills": ["sql"]}]},
]}
before = copy.deepcopy(DATA)
out = reshape(DATA)
test('rows', lambda: assert_equal(out, [
    {"name": "Bo", "team": "Data", "skills": 1, "lead": False},
    {"name": "Zoe", "team": "Web", "skills": 2, "lead": True},
    {"name": "Ann", "team": "Web", "skills": 0, "lead": False},
    {"name": "Max", "team": "Web", "skills": 1, "lead": False},
]))
test('input unchanged', lambda: assert_equal(DATA, before))
test('no teams', lambda: assert_equal(reshape({"teams": []}), []))
`
  }
});
