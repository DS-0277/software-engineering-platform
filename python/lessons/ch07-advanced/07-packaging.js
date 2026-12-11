window.LESSONS.push({
  id: 'packaging',
  title: 'Packaging & Environments',
  summary: 'How real Python projects are set up: virtual environments, pip and version specifiers, pyproject.toml, the src layout, lock files, and how a package gets published.',
  sections: [
    {
      heading: 'Why virtual environments?',
      html: `
        <p>Your computer has one system Python, but your projects need different libraries, and sometimes different versions of the same library. If every project installs into the same place, they fight. A <b>virtual environment</b> (venv) is a folder with its own <code>site-packages</code>, so each project has its own private set of packages.</p>
        <p>On your own computer, in a terminal:</p>
        <pre>python -m venv .venv              # create it (once per project)
source .venv/bin/activate         # macOS / Linux
.venv\\Scripts\\activate            # Windows
python -m pip install requests    # installs into .venv only
deactivate</pre>
        <p>Add <code>.venv/</code> to <code>.gitignore</code>: it can be rebuilt any time. Tools like <b>uv</b> and <b>Poetry</b> create and manage the venv for you.</p>`,
      examples: [
        {
          caption: 'Python can tell you where it is running from and where packages go.',
          code: py`import sys, sysconfig

print("Python:", sys.version.split()[0])
print("prefix:", sys.prefix)
print("in a venv:", sys.prefix != sys.base_prefix)
print("packages go to:", sysconfig.get_paths()["purelib"])`
        }
      ]
    },
    {
      heading: 'pip and version specifiers',
      html: `
        <p><code>pip install</code> downloads packages from <b>PyPI</b>, the Python Package Index. You can say which versions are acceptable:</p>
        <table class="tbl">
          <tr><th>Specifier</th><th>Means</th></tr>
          <tr><td><code>requests==2.32.3</code></td><td>exactly this version</td></tr>
          <tr><td><code>requests&gt;=2.30</code></td><td>2.30 or newer</td></tr>
          <tr><td><code>requests&gt;=2.30,&lt;3</code></td><td>any 2.x from 2.30 on</td></tr>
          <tr><td><code>requests~=2.31</code></td><td>"compatible release": &gt;=2.31, &lt;3.0</td></tr>
          <tr><td><code>requests!=2.31.1</code></td><td>anything except a known-bad release</td></tr>
        </table>
        <p>Versions are compared <b>number by number</b>, not as text: 2.10 is newer than 2.9.</p>`,
      examples: [
        {
          code: py`def parse_version(v):
    return tuple(int(part) for part in v.split("."))

versions = ["2.9.0", "2.10.1", "2.31.0", "10.0", "2.4"]
print(sorted(versions))                        # as text: wrong!
print(sorted(versions, key=parse_version))      # as numbers: right
print(parse_version("2.10") > parse_version("2.9"))`
        }
      ]
    },
    {
      heading: 'pyproject.toml',
      html: `
        <p>A modern project describes itself in one file, <code>pyproject.toml</code>: its name, version, the Python versions it supports, its dependencies, and the build tool. TOML is a simple config format; Python can read it with the built-in <code>tomllib</code>.</p>`,
      examples: [
        {
          files: { 'pyproject.toml': '[project]\nname = "weather-cli"\nversion = "0.3.1"\nrequires-python = ">=3.11"\ndependencies = [\n  "requests>=2.31,<3",\n  "rich~=13.7",\n]\n\n[project.optional-dependencies]\ndev = ["pytest>=8", "ruff"]\n\n[project.scripts]\nweather = "weather_cli.main:run"\n\n[build-system]\nrequires = ["hatchling"]\nbuild-backend = "hatchling.build"\n' },
          code: py`import tomllib

with open("pyproject.toml", "rb") as f:
    config = tomllib.load(f)

project = config["project"]
print(project["name"], project["version"], "needs Python", project["requires-python"])
for dep in project["dependencies"]:
    print("  depends on", dep)
print("dev tools:", config["project"]["optional-dependencies"]["dev"])
print("command:", list(project["scripts"].items()))`
        }
      ]
    },
    {
      heading: 'Project layout and publishing',
      html: `
        <p>A common layout keeps the importable package inside <code>src/</code>, so tests always run against the installed package rather than whatever happens to be in the current folder:</p>
        <pre>weather-cli/
├── pyproject.toml
├── README.md
├── src/
│   └── weather_cli/
│       ├── __init__.py
│       └── main.py
└── tests/
    └── test_main.py</pre>
        <p>Then:</p>
        <ul>
          <li><code>pip install -e .</code> installs your project in <b>editable</b> mode: code changes apply without reinstalling.</li>
          <li><code>python -m build</code> produces a <b>wheel</b> (<code>.whl</code>, ready to install) and a source distribution.</li>
          <li><code>twine upload dist/*</code> (or <code>uv publish</code>) sends them to PyPI, where anyone can <code>pip install weather-cli</code>.</li>
        </ul>
        <p><b>Lock files</b> (<code>uv.lock</code>, <code>poetry.lock</code>, or a <code>requirements.txt</code> made with <code>pip freeze</code>) record the exact version of every package, including dependencies of dependencies, so every machine installs the same thing.</p>`
    }
  ],
  mistakes: [
    'Installing everything into the system Python with <code>sudo pip install</code>.',
    'Committing the <code>.venv</code> folder to git.',
    'Pinning nothing, so a new major version of a dependency breaks your app one morning.',
    'Comparing version strings as text, so "2.10" sorts before "2.9".'
  ],
  recap: [
    'One virtual environment per project; activate it before installing.',
    'Version specifiers: <code>==</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>~=</code>, <code>!=</code>, combined with commas.',
    '<code>pyproject.toml</code> describes the project; <code>tomllib</code> reads it.',
    'src layout, editable installs, wheels, PyPI, and lock files for repeatable installs.'
  ],
  exercises: [
    {
      id: 'pk-sort',
      title: 'Sort versions properly',
      instructions: `<p>Write <code>newest(versions)</code> that returns the newest version string. Versions have 1 to 3 numeric parts; a missing part counts as 0, so <code>"2"</code> equals <code>"2.0.0"</code> (if tied, return the first). Do not compare strings as text.</p>`,
      starter: py`def newest(versions):
    return max(versions)`,
      hint: 'def key(v): parts = [int(p) for p in v.split(".")]; return tuple(parts + [0] * (3 - len(parts))). Then max(versions, key=key).',
      solution: py`def key(v):
    parts = [int(p) for p in v.split(".")]
    return tuple(parts + [0] * (3 - len(parts)))

def newest(versions):
    return max(versions, key=key)`,
      tests: py`
test('numeric, not text', lambda: assert_equal(newest(["2.9.9", "2.10.0", "2.4"]), "2.10.0"))
test('missing parts', lambda: assert_equal(newest(["1.2", "1.1.9", "1"]), "1.2"))
test('ties keep the first', lambda: assert_equal(newest(["3", "3.0.0"]), "3"))
`
    },
    {
      id: 'pk-requirements',
      title: 'Read a requirements file',
      instructions: `<p>Write <code>read_requirements(text)</code> for a <code>requirements.txt</code>. Return a dict from package name (lower case) to its specifier string (or <code>""</code> if none). Ignore blank lines and comments (<code>#</code> to end of line); remove spaces. Example: <code>"Requests >= 2.31, < 3  # http"</code> → <code>{"requests": "&gt;=2.31,&lt;3"}</code>.</p>`,
      starter: py`import re

def read_requirements(text):
    return {}`,
      hint: 'Strip the comment with line.split("#")[0], remove spaces, skip empty. Then re.match(r"([A-Za-z0-9_.-]+)(.*)", line) gives name and specifier.',
      solution: py`import re

def read_requirements(text):
    deps = {}
    for line in text.splitlines():
        line = line.split("#")[0].replace(" ", "")
        if not line:
            continue
        name, spec = re.match(r"([A-Za-z0-9_.-]+)(.*)", line).groups()
        deps[name.lower()] = spec
    return deps`,
      tests: py`
REQ = """
# web
Requests >= 2.31, < 3  # http
rich~=13.7

pytest
Flask==3.0.3
"""
test('parsed', lambda: assert_equal(read_requirements(REQ), {"requests": ">=2.31,<3", "rich": "~=13.7", "pytest": "", "flask": "==3.0.3"}))
test('empty', lambda: assert_equal(read_requirements("# nothing\n\n"), {}))
`
    }
  ],
  quiz: [
    { q: 'What does a virtual environment give each project?', options: ['A faster Python', 'Its own private set of installed packages', 'A web server', 'Automatic tests'], answer: 1, explain: 'Each venv has its own site-packages.' },
    { q: 'Which versions does <code>~=2.31</code> allow?', options: ['Only 2.31', '>=2.31 and <3.0', '>=2.31 and <2.32', 'Any'], answer: 1, explain: 'Compatible release: the last given part may grow.' },
    { q: 'Which file describes a modern Python project?', options: ['setup.cfg only', 'pyproject.toml', 'package.json', 'Makefile'], answer: 1, explain: 'It holds metadata, dependencies and the build system.' },
    { q: 'What does a lock file record?', options: ['Passwords', 'Exact versions of every installed package, including indirect ones', 'Which files are locked for editing', 'Git history'], answer: 1, explain: 'Repeatable installs on every machine.' },
    { q: 'Is <code>"2.10" &gt; "2.9"</code> as strings?', options: ['Yes', 'No: text comparison sees "1" < "9"', 'It raises', 'Only in Python 2'], answer: 1, explain: 'Compare version numbers as tuples of ints.' }
  ],
  project: {
    id: 'pk-project',
    title: 'Project: A dependency resolver',
    instructions: `<p>Write <code>satisfies(version, spec)</code> and <code>pick(available, spec)</code>.</p>
      <ul>
        <li><code>spec</code> is a comma-separated list of clauses using <code>==</code>, <code>!=</code>, <code>&gt;=</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&lt;</code> and <code>~=</code>. An empty spec allows everything. <code>satisfies</code> returns True if the version meets <b>all</b> clauses.</li>
        <li><code>~=X.Y</code> means <code>&gt;=X.Y</code> and <code>&lt;(X+1)</code>; <code>~=X.Y.Z</code> means <code>&gt;=X.Y.Z</code> and <code>&lt;X.(Y+1)</code>.</li>
        <li>Compare versions as tuples of ints, padding missing parts with 0.</li>
        <li><code>pick</code> returns the newest version from <code>available</code> that satisfies the spec, or <code>None</code>.</li>
      </ul>`,
    starter: py`def satisfies(version, spec):
    return True

def pick(available, spec):
    return None`,
    hint: 'Parse each clause with re.match(r"(==|!=|>=|<=|~=|>|<)(.+)", clause). Use the operator module: {">=": operator.ge, ...}. For ~=, build the upper bound from the parts: drop the last part, add 1 to the new last part.',
    solution: py`import operator, re

OPS = {"==": operator.eq, "!=": operator.ne, ">=": operator.ge, "<=": operator.le, ">": operator.gt, "<": operator.lt}

def V(text):
    parts = [int(p) for p in text.split(".")]
    return tuple(parts + [0] * (4 - len(parts)))

def satisfies(version, spec):
    v = V(version)
    for clause in filter(None, spec.replace(" ", "").split(",")):
        op, target = re.match(r"(==|!=|>=|<=|~=|>|<)(.+)", clause).groups()
        if op == "~=":
            parts = [int(p) for p in target.split(".")]
            upper = parts[:-1]
            upper[-1] += 1
            if not (V(target) <= v < V(".".join(map(str, upper)))):
                return False
        elif not OPS[op](v, V(target)):
            return False
    return True

def pick(available, spec):
    ok = [a for a in available if satisfies(a, spec)]
    return max(ok, key=V) if ok else None`,
    tests: py`
test('simple', lambda: assert_equal([satisfies("2.31.0", ">=2.30"), satisfies("2.29", ">=2.30")], [True, False]))
test('range', lambda: assert_equal([satisfies("2.99", ">=2.30,<3"), satisfies("3.0", ">=2.30, <3")], [True, False]))
test('exclude', lambda: assert_equal(satisfies("2.31.1", ">=2,!=2.31.1"), False))
test('equal with padding', lambda: assert_equal(satisfies("2.0", "==2"), True))
test('compatible X.Y', lambda: assert_equal([satisfies("13.9.2", "~=13.7"), satisfies("14.0", "~=13.7"), satisfies("13.6", "~=13.7")], [True, False, False]))
test('compatible X.Y.Z', lambda: assert_equal([satisfies("1.4.9", "~=1.4.2"), satisfies("1.5.0", "~=1.4.2")], [True, False]))
test('empty spec', lambda: assert_equal(satisfies("0.1", ""), True))
AV = ["2.28.0", "2.31.0", "2.31.1", "2.32.3", "3.0.0", "2.4.0"]
test('pick newest allowed', lambda: assert_equal(pick(AV, ">=2.30,<3,!=2.32.3"), "2.31.1"))
test('pick none', lambda: assert_equal(pick(AV, ">=4"), None))
`
  }
});
