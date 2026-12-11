window.LESSONS.push({
  id: 'logging',
  title: 'Logging',
  summary: 'Replace stray prints with the logging module: levels, loggers per module, handlers and formatters, logging exceptions, and why it matters in real programs.',
  sections: [
    {
      heading: 'Why not just print?',
      html: `
        <p><code>print</code> is fine while you are exploring. In a real program it falls short:</p>
        <ul>
          <li>You cannot turn prints <b>off</b> (or on) without editing code.</li>
          <li>Every message looks equally important.</li>
          <li>Prints do not say <b>when</b> or <b>where</b> they came from.</li>
          <li>They all go to the screen; you may want a file, or both.</li>
        </ul>
        <p>The <code>logging</code> module solves all four. Every message has a <b>level</b>, and you decide in one place which levels are shown, how they look and where they go.</p>`
    },
    {
      heading: 'Levels',
      html: `
        <table class="tbl">
          <tr><th>Level</th><th>Use it for</th></tr>
          <tr><td><code>DEBUG</code> (10)</td><td>Detailed values while hunting a bug.</td></tr>
          <tr><td><code>INFO</code> (20)</td><td>Normal milestones: "server started", "saved 12 files".</td></tr>
          <tr><td><code>WARNING</code> (30)</td><td>Something odd, but the program carries on. The default threshold.</td></tr>
          <tr><td><code>ERROR</code> (40)</td><td>An operation failed.</td></tr>
          <tr><td><code>CRITICAL</code> (50)</td><td>The program cannot continue.</td></tr>
        </table>
        <p>Messages <b>below</b> the configured level are ignored. Set the level to DEBUG while developing and WARNING in production, without touching the code that logs.</p>`,
      examples: [
        {
          code: py`import logging, sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s: %(message)s", force=True)

logging.debug("x = 42")              # hidden: below INFO
logging.info("Starting import")
logging.warning("Row 7 has no email")
logging.error("Could not open data.csv")`
        }
      ],
      tip: 'Log messages accept %-style arguments: <code>log.info("saved %d files", n)</code>. The text is only built if the message is actually shown.'
    },
    {
      heading: 'Loggers, handlers and formatters',
      html: `
        <p>Logging has three parts:</p>
        <ul>
          <li>A <b>logger</b> is what your code calls. Make one per module with <code>logging.getLogger(__name__)</code>, so each message records which module sent it.</li>
          <li>A <b>handler</b> decides where messages go: the screen (<code>StreamHandler</code>), a file (<code>FileHandler</code>), and more. One logger can have several handlers, each with its own level.</li>
          <li>A <b>formatter</b> decides what a line looks like: time, level, logger name, message.</li>
        </ul>`,
      examples: [
        {
          code: py`import logging, sys
from pathlib import Path

log = logging.getLogger("shop.orders")
log.setLevel(logging.DEBUG)
log.handlers.clear()
log.propagate = False      # only our handlers, not the root logger's

screen = logging.StreamHandler(sys.stdout)
screen.setLevel(logging.INFO)
screen.setFormatter(logging.Formatter("%(levelname)-8s %(name)s: %(message)s"))

file = logging.FileHandler("app.log", mode="w")
file.setLevel(logging.DEBUG)
file.setFormatter(logging.Formatter("%(levelname)s|%(funcName)s|%(message)s"))

log.addHandler(screen)
log.addHandler(file)

def place(order_id, total):
    log.debug("placing %s with total %.2f", order_id, total)
    log.info("order %s placed", order_id)

place("A17", 39.5)
file.close()
print("--- app.log ---")
print(Path("app.log").read_text())`
        }
      ]
    },
    {
      heading: 'Logging exceptions',
      html: `
        <p>Inside an <code>except</code> block, <code>log.exception("message")</code> logs at ERROR level <b>and</b> includes the full traceback. That turns "it crashed at 3 am" into a bug you can actually find.</p>`,
      examples: [
        {
          code: py`import logging, sys
logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s", force=True)
log = logging.getLogger("importer")

rows = ["10", "20", "oops", "40"]
total = 0
for i, r in enumerate(rows):
    try:
        total += int(r)
    except ValueError:
        log.exception("bad row %d: %r", i, r)
log.info("total = %d", total)`
        }
      ]
    }
  ],
  mistakes: [
    'Calling <code>logging.basicConfig</code> in a library. Configure logging once, in the program\'s entry point.',
    'Building the message with an f-string in hot code: <code>log.debug(f"...")</code> formats even when debug is off.',
    'Using <code>log.error</code> in an except block and losing the traceback. Use <code>log.exception</code>.',
    'Logging passwords or personal data.'
  ],
  recap: [
    'Levels: DEBUG &lt; INFO &lt; WARNING &lt; ERROR &lt; CRITICAL; lower levels are filtered out.',
    'One logger per module: <code>logging.getLogger(__name__)</code>.',
    'Handlers choose where, formatters choose how; each handler can have its own level.',
    '<code>log.exception</code> records the traceback.'
  ],
  exercises: [
    {
      id: 'log-levels',
      title: 'Pick the right level',
      instructions: `<p>Complete <code>process(values)</code> using the logger <code>log</code>: log <code>"processing N values"</code> at INFO, each negative value as <code>"negative value: V"</code> at WARNING, and return the sum of the non-negative values. If the list is empty, log <code>"nothing to do"</code> at ERROR and return 0.</p>`,
      starter: py`import logging, sys
log = logging.getLogger("proc")
log.handlers.clear()
h = logging.StreamHandler(sys.stdout)
h.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
log.addHandler(h)
log.setLevel(logging.INFO)
log.propagate = False      # do not also pass messages up to the root logger

def process(values):
    return sum(values)

process([3, -1, 4])`,
      hint: 'if not values: log.error("nothing to do"); return 0. Then log.info("processing %d values", len(values)). In the loop: if v < 0: log.warning("negative value: %s", v).',
      solution: py`import logging, sys
log = logging.getLogger("proc")
log.handlers.clear()
h = logging.StreamHandler(sys.stdout)
h.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
log.addHandler(h)
log.setLevel(logging.INFO)
log.propagate = False      # do not also pass messages up to the root logger

def process(values):
    if not values:
        log.error("nothing to do")
        return 0
    log.info("processing %d values", len(values))
    total = 0
    for v in values:
        if v < 0:
            log.warning("negative value: %s", v)
        else:
            total += v
    return total

process([3, -1, 4])`,
      tests: py`
test('result', lambda: assert_equal(process([3, -1, 4]), 7))
test('log lines', lambda: assert_equal(captured(process, [5, -2, -3]), ["INFO processing 3 values", "WARNING negative value: -2", "WARNING negative value: -3"]))
test('empty', lambda: assert_equal(captured(process, []), ["ERROR nothing to do"]))
`
    }
  ],
  quiz: [
    { q: 'With the level set to WARNING, which call is shown?', options: ['log.debug(...)', 'log.info(...)', 'log.error(...)', 'None of them'], answer: 2, explain: 'ERROR is at or above WARNING.' },
    { q: 'Why use <code>logging.getLogger(__name__)</code>?', options: ['It is faster', 'Each message records which module logged it, and modules can be configured separately', 'It prints in color', 'It is required by Python'], answer: 1, explain: 'Logger names form a tree that mirrors your packages.' },
    { q: 'What decides <b>where</b> a log message goes?', options: ['The formatter', 'The handler', 'The level', 'The logger name'], answer: 1, explain: 'Handlers send records to the screen, files and so on.' },
    { q: 'What does <code>log.exception()</code> add compared with <code>log.error()</code>?', options: ['Color', 'The current traceback', 'A timestamp', 'Nothing'], answer: 1, explain: 'Use it inside an except block.' }
  ],
  project: {
    id: 'log-project',
    title: 'Project: Log file statistics',
    instructions: `<p>A program wrote log lines in the format <code>LEVEL|module|message</code>. Write <code>log_stats(path)</code> returning a dict:</p>
      <ul>
        <li><code>"counts"</code>: a dict from level to number of lines, for every level that appears.</li>
        <li><code>"worst"</code>: the most severe level that appears (DEBUG &lt; INFO &lt; WARNING &lt; ERROR &lt; CRITICAL), or <code>None</code> for an empty file.</li>
        <li><code>"noisiest"</code>: the module with the most WARNING-or-worse lines (ties: alphabetical first), or <code>None</code> if there are none.</li>
        <li><code>"errors"</code>: the messages of ERROR and CRITICAL lines, in order.</li>
      </ul>
      <p>Skip blank lines and lines that do not have exactly three parts.</p>`,
    files: { 'app.log': 'INFO|web|started\nDEBUG|db|connect\nWARNING|db|slow query\nERROR|db|timeout\nbroken line\nWARNING|web|retry\nCRITICAL|web|out of memory\n\nINFO|web|stopped\n' },
    starter: py`from pathlib import Path

LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]

def log_stats(path):
    return {}

print(log_stats("app.log"))`,
    hint: 'parts = line.split("|"); skip if len(parts) != 3. worst = max(counts, key=LEVELS.index). For noisiest, count modules where LEVELS.index(level) >= 2, then min(..., key=lambda m: (-count[m], m)).',
    solution: py`from pathlib import Path

LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]

def log_stats(path):
    counts, loud, errors = {}, {}, []
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        parts = line.split("|")
        if len(parts) != 3:
            continue
        level, module, message = parts
        counts[level] = counts.get(level, 0) + 1
        if LEVELS.index(level) >= 2:
            loud[module] = loud.get(module, 0) + 1
        if level in ("ERROR", "CRITICAL"):
            errors.append(message)
    return {
        "counts": counts,
        "worst": max(counts, key=LEVELS.index) if counts else None,
        "noisiest": min(loud, key=lambda m: (-loud[m], m)) if loud else None,
        "errors": errors,
    }

print(log_stats("app.log"))`,
    tests: py`
from pathlib import Path
r = log_stats("app.log")
test('counts', lambda: assert_equal(r["counts"], {"INFO": 2, "DEBUG": 1, "WARNING": 2, "ERROR": 1, "CRITICAL": 1}))
test('worst', lambda: assert_equal(r["worst"], "CRITICAL"))
test('noisiest (tie -> alphabetical)', lambda: assert_equal(r["noisiest"], "db"))
test('errors', lambda: assert_equal(r["errors"], ["timeout", "out of memory"]))
Path("empty.log").write_text("")
test('empty file', lambda: assert_equal(log_stats("empty.log"), {"counts": {}, "worst": None, "noisiest": None, "errors": []}))
`
  }
});
