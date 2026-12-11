window.LESSONS.push({
  id: 'capstone-scheduler',
  title: 'Capstone 5: A Job Scheduler',
  summary: 'Build the heart of cron and task queues: jobs ordered by time in a heapq, a virtual clock so tests never wait, repeating jobs, priorities, cancellation, retries for failing jobs, and a run log.',
  sections: [
    {
      heading: 'What a scheduler does',
      html: `
        <p>Backups at 2 a.m., reminder emails every hour, retrying a failed upload in 30 seconds: all of it is a <b>scheduler</b>. Its core is surprisingly small: a priority queue of <code>(when, job)</code> entries, ordered by time, and a loop that repeatedly takes the earliest job, waits until its time, and runs it.</p>
        <p>You will build it with tools from this course: <code>heapq</code> for the queue, a <b>virtual clock</b> so that tests run instantly, <code>itertools.count</code> for tie-breaking, exceptions for failing jobs and dataclasses for the job records. The timeline below shows the queue in action.</p>`,
      examples: []
    },
    {
      heading: 'Step 1: A queue ordered by time',
      html: `
        <p>Push <code>(run_at, priority, sequence, job)</code> tuples. Tuples compare left to right, so the earliest time comes out first; at the same time the lower priority number wins; and the sequence number from <code>itertools.count()</code> keeps equal entries in the order they were added, and means Python never has to compare two job objects.</p>`,
      examples: [
        {
          code: py`import heapq, itertools

queue, seq = [], itertools.count()
def add(at, name, priority=5):
    heapq.heappush(queue, (at, priority, next(seq), name))

add(30, "send report")
add(10, "backup")
add(30, "page on-call", priority=1)
add(10, "rotate logs")

while queue:
    at, prio, _, name = heapq.heappop(queue)
    print(f"t={at:>3}  prio={prio}  {name}")`
        }
      ]
    },
    {
      heading: 'Step 2: A virtual clock',
      html: `
        <p>A real scheduler sleeps until the next job is due. A test cannot wait an hour, so the scheduler gets its time from a <b>clock object</b> that is passed in (dependency injection, from the testing chapter). In tests the clock is virtual: "sleeping" just moves its number forward. In production you would pass a clock that calls <code>time.monotonic()</code> and <code>time.sleep()</code>.</p>`,
      examples: [
        {
          code: py`class VirtualClock:
    def __init__(self, start=0):
        self.now = start
    def time(self):
        return self.now
    def sleep_until(self, t):
        if t > self.now:
            self.now = t

clock = VirtualClock()
clock.sleep_until(3600)            # an "hour" passes instantly
print(clock.time())
clock.sleep_until(10)              # time never goes backwards
print(clock.time())`
        }
      ]
    },
    {
      heading: 'Step 3: Repeating jobs and cancellation',
      html: `
        <p>A repeating job reschedules itself after it runs: <code>run_at + every</code>. To <b>cancel</b> a job you could search the heap and remove it, but that is slow and breaks the heap order. The standard trick is <b>lazy deletion</b>: mark the job as cancelled and skip it when it reaches the top.</p>`,
      examples: [
        {
          code: py`import heapq, itertools
from dataclasses import dataclass

@dataclass
class Job:
    name: str
    every: int | None = None
    cancelled: bool = False

queue, seq, log = [], itertools.count(), []
def schedule(job, at):
    heapq.heappush(queue, (at, next(seq), job))

tick = Job("heartbeat", every=10)
once = Job("cleanup")
schedule(tick, 0)
schedule(once, 15)
once.cancelled = True              # lazy deletion

while queue and queue[0][0] <= 35:
    at, _, job = heapq.heappop(queue)
    if job.cancelled:
        continue
    log.append((at, job.name))
    if job.every:
        schedule(job, at + job.every)
print(log)`
        }
      ]
    },
    {
      heading: 'Step 4: When jobs fail',
      html: `
        <p>Jobs call networks and disks, so they fail. One bad job must never stop the scheduler: catch the exception, record it, and decide whether to <b>retry</b>. A common policy is a limited number of retries with growing gaps (<b>exponential backoff</b>: 1, 2, 4 seconds...), then give up and log the failure for a human.</p>`,
      examples: [
        {
          code: py`def run_safely(job_fn, attempt, now, log, max_attempts=3):
    """Run one job; return the time to retry it, or None."""
    try:
        job_fn()
        log.append((now, "ok"))
        return None
    except Exception as e:
        if attempt + 1 >= max_attempts:
            log.append((now, f"gave up: {e}"))
            return None
        delay = 2 ** attempt
        log.append((now, f"failed ({e}), retry in {delay}s"))
        return now + delay

calls = iter([ConnectionError("timeout"), ConnectionError("timeout"), None])
def flaky():
    err = next(calls)
    if err:
        raise err

log, now, attempt = [], 0, 0
while now is not None:
    retry_at = run_safely(flaky, attempt, now, log)
    now, attempt = retry_at, attempt + 1
print(log)`
        }
      ]
    }
  ],
  mistakes: [
    'Using a list and sorting it after every insert instead of a heap.',
    'Pushing <code>(time, job)</code> without a sequence number: equal times then compare job objects and crash.',
    'Calling <code>time.sleep</code> directly, so tests take as long as the schedule.',
    'Letting one job\'s exception stop every other job.',
    'Removing cancelled jobs from the middle of the heap instead of skipping them lazily.'
  ],
  recap: [
    'A scheduler is a heap of (time, priority, sequence, job) plus a loop.',
    'Inject the clock; a virtual clock makes tests instant.',
    'Repeating jobs reschedule themselves; cancellation is lazy.',
    'Catch job failures, retry with backoff, then give up and log.'
  ],
  exercises: [
    {
      id: 'cap5-order',
      title: 'Run order',
      instructions: `<p>Write <code>run_order(jobs)</code>. Each job is <code>(name, at, priority)</code>. Return the names in the order a scheduler would run them: earliest <code>at</code> first; at the same time, lower priority number first; if both are equal, in the order given. Use <code>heapq</code>, not <code>sorted</code>.</p>`,
      starter: py`import heapq, itertools

def run_order(jobs):
    return []`,
      hint: 'Push (at, priority, next(counter), name) for each job, then pop until empty.',
      solution: py`import heapq, itertools

def run_order(jobs):
    heap, seq = [], itertools.count()
    for name, at, priority in jobs:
        heapq.heappush(heap, (at, priority, next(seq), name))
    return [heapq.heappop(heap)[3] for _ in range(len(heap))]`,
      tests: py`
J = [("email", 30, 5), ("backup", 10, 5), ("alert", 30, 1), ("logs", 10, 5), ("index", 20, 9)]
test('order', lambda: assert_equal(run_order(J), ["backup", "logs", "index", "alert", "email"]))
test('empty', lambda: assert_equal(run_order([]), []))
test('uses heapq', lambda: assert_true(calls("heappush") and not calls("sorted") and not calls("sort"), "Use heapq."))
`
    },
    {
      id: 'cap5-every',
      title: 'Next run times',
      instructions: `<p>Write <code>run_times(every, start, until, skip=())</code>: the times a repeating job runs, starting at <code>start</code>, then every <code>every</code> seconds, while the time is <code>&lt;= until</code>, leaving out any time in <code>skip</code> (it still repeats after a skipped run). Raise <code>ValueError</code> if <code>every</code> is not positive. Write it as a generator.</p>`,
      starter: py`def run_times(every, start, until, skip=()):
    return []`,
      hint: 'if every <= 0: raise ValueError(...). t = start; while t <= until: if t not in skip: yield t; t += every. Note: the check must run when the generator is created... a generator body only runs on the first next(), so raise in a small wrapper function that returns the generator.',
      solution: py`def run_times(every, start, until, skip=()):
    if every <= 0:
        raise ValueError("every must be positive")
    return _times(every, start, until, set(skip))

def _times(every, start, until, skip):
    t = start
    while t <= until:
        if t not in skip:
            yield t
        t += every`,
      tests: py`
test('basic', lambda: assert_equal(list(run_times(15, 0, 60)), [0, 15, 30, 45, 60]))
test('skip', lambda: assert_equal(list(run_times(10, 5, 45, skip=[25, 35])), [5, 15, 45]))
test('nothing', lambda: assert_equal(list(run_times(10, 50, 40)), []))
test('bad interval fails at once', lambda: assert_raises(ValueError, lambda: run_times(0, 0, 10)))
test('lazy', lambda: assert_equal(next(iter(run_times(1, 0, 10**12))), 0))
`
    }
  ],
  quiz: [
    { q: 'Why include a sequence number in heap entries?', options: ['To count jobs', 'So ties never compare job objects, and equal entries keep insertion order', 'heapq needs it', 'For logging'], answer: 1, explain: 'Without it, two jobs at the same time and priority would be compared.' },
    { q: 'Why give the scheduler a clock object?', options: ['To show the time', 'So tests can use a virtual clock and never really wait', 'Python has no clock', 'For time zones'], answer: 1, explain: 'Dependency injection makes time controllable.' },
    { q: 'What is lazy deletion?', options: ['Deleting jobs at night', 'Marking a job cancelled and skipping it when it is popped', 'Never deleting anything', 'Sorting after removal'], answer: 1, explain: 'Removing from the middle of a heap is slow and breaks its order.' },
    { q: 'With exponential backoff starting at 1 second, what are the first three retry delays?', options: ['1, 1, 1', '1, 2, 3', '1, 2, 4', '1, 10, 100'], answer: 2, explain: 'Each delay doubles.' }
  ],
  project: {
    id: 'cap5-full',
    title: 'Project: The scheduler',
    instructions: `<p>Write <code>class Scheduler(clock)</code> (the clock has <code>time()</code> and <code>sleep_until(t)</code>, as in the lesson) with:</p>
      <ul>
        <li><code>add(name, fn, at=None, delay=0, every=None, priority=5, retries=0)</code>: schedule <code>fn</code> at time <code>at</code>, or at <code>clock.time() + delay</code>. If <code>every</code> is set it repeats. Names are unique: adding an existing (not cancelled) name raises <code>ValueError</code>. Returns the name.</li>
        <li><code>cancel(name)</code>: the job never runs again. <code>KeyError</code> for an unknown name.</li>
        <li><code>run_until(t)</code>: run every job due at or before <code>t</code>, in order (time, then priority, then the order added), moving the clock with <code>sleep_until</code> before each run, and finally to <code>t</code>. A repeating job is rescheduled at <code>run time + every</code> after each run (success or failure).</li>
        <li>If <code>fn()</code> raises, and the job has retries left, it is retried at <code>now + 2 ** (failures so far - 1)</code> (1, 2, 4...) instead of its normal next time. When retries run out, the run is logged as failed and a repeating job carries on at its normal schedule (with its retry count reset).</li>
        <li><code>log</code>: a list of <code>(time, name, outcome)</code> where outcome is <code>"ok"</code>, <code>"retry"</code> or <code>"failed"</code>.</li>
      </ul>`,
    starter: py`import heapq, itertools
from dataclasses import dataclass

class VirtualClock:
    def __init__(self, start=0):
        self.now = start
    def time(self):
        return self.now
    def sleep_until(self, t):
        if t > self.now:
            self.now = t

class Scheduler:
    pass`,
    hint: 'Keep a dataclass Job(name, fn, every, priority, retries, failures=0, cancelled=False), a dict of jobs by name and a heap of (at, priority, seq, job). In run_until: while heap and heap[0][0] <= t: pop; skip cancelled; sleep_until(at); try fn; on error, if job.failures < job.retries: job.failures += 1; push at now + 2 ** (job.failures - 1); log "retry"; continue.',
    solution: py`import heapq, itertools
from dataclasses import dataclass

class VirtualClock:
    def __init__(self, start=0):
        self.now = start
    def time(self):
        return self.now
    def sleep_until(self, t):
        if t > self.now:
            self.now = t

@dataclass
class Job:
    name: str
    fn: object
    every: int | None
    priority: int
    retries: int
    failures: int = 0
    cancelled: bool = False

class Scheduler:
    def __init__(self, clock):
        self.clock = clock
        self.jobs = {}
        self.heap = []
        self.seq = itertools.count()
        self.log = []

    def _push(self, at, job):
        heapq.heappush(self.heap, (at, job.priority, next(self.seq), job))

    def add(self, name, fn, at=None, delay=0, every=None, priority=5, retries=0):
        if name in self.jobs and not self.jobs[name].cancelled:
            raise ValueError(f"job {name!r} already exists")
        job = Job(name, fn, every, priority, retries)
        self.jobs[name] = job
        self._push(at if at is not None else self.clock.time() + delay, job)
        return name

    def cancel(self, name):
        self.jobs[name].cancelled = True

    def run_until(self, t):
        while self.heap and self.heap[0][0] <= t:
            at, _, _, job = heapq.heappop(self.heap)
            if job.cancelled:
                continue
            self.clock.sleep_until(at)
            now = self.clock.time()
            try:
                job.fn()
            except Exception:
                if job.failures < job.retries:
                    job.failures += 1
                    self.log.append((now, job.name, "retry"))
                    self._push(now + 2 ** (job.failures - 1), job)
                    continue
                self.log.append((now, job.name, "failed"))
            else:
                self.log.append((now, job.name, "ok"))
            job.failures = 0
            if job.every:
                self._push(now + job.every, job)
        self.clock.sleep_until(t)`,
    tests: py`
def basics():
    c = VirtualClock(); s = Scheduler(c); ran = []
    s.add("report", lambda: ran.append("report"), at=30)
    s.add("backup", lambda: ran.append("backup"), delay=10)
    s.add("alert", lambda: ran.append("alert"), at=30, priority=1)
    s.run_until(25)
    assert_equal((ran, c.time()), (["backup"], 25))
    s.run_until(100)
    assert_equal(ran, ["backup", "alert", "report"])
    assert_equal(s.log, [(10, "backup", "ok"), (30, "alert", "ok"), (30, "report", "ok")])
    assert_equal(c.time(), 100)
test('one-off jobs in order', basics)
def repeating():
    c = VirtualClock(5); s = Scheduler(c)
    s.add("beat", lambda: None, every=10)
    s.add("stop", lambda: s.cancel("beat"), at=31)
    s.run_until(60)
    assert_equal([t for t, n, o in s.log if n == "beat"], [5, 15, 25])
test('repeat and cancel', repeating)
def unique_names():
    s = Scheduler(VirtualClock())
    s.add("x", lambda: None, at=1)
    assert_raises(ValueError, lambda: s.add("x", lambda: None, at=2))
    s.cancel("x")
    s.add("x", lambda: None, at=3)
    s.run_until(10)
    assert_equal(s.log, [(3, "x", "ok")])
    assert_raises(KeyError, lambda: s.cancel("nope"))
test('names are unique; a cancelled name can be reused', unique_names)
def retries():
    c = VirtualClock(); s = Scheduler(c)
    results = iter([1, 1, 0])
    def upload():
        if next(results):
            raise ConnectionError("down")
    s.add("upload", upload, at=10, retries=3)
    s.run_until(100)
    assert_equal(s.log, [(10, "upload", "retry"), (11, "upload", "retry"), (13, "upload", "ok")])
test('retries with backoff', retries)
def gives_up():
    c = VirtualClock(); s = Scheduler(c)
    def boom():
        raise RuntimeError("broken")
    s.add("sync", boom, at=0, every=60, retries=1)
    s.run_until(125)
    assert_equal(s.log, [(0, "sync", "retry"), (1, "sync", "failed"), (61, "sync", "retry"), (62, "sync", "failed"), (122, "sync", "retry"), (123, "sync", "failed")])
test('gives up, then keeps its schedule', gives_up)
def others_continue():
    s = Scheduler(VirtualClock()); ran = []
    s.add("bad", lambda: 1 / 0, at=5)
    s.add("good", lambda: ran.append(1), at=6)
    s.run_until(10)
    assert_equal((ran, s.log[0]), ([1], (5, "bad", "failed")))
test('one failure does not stop others', others_continue)
`
  }
});
