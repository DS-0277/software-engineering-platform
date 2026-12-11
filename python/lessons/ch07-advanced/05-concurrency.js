window.LESSONS.push({
  id: 'concurrency',
  title: 'Threads, Processes and the GIL',
  summary: 'Doing several things at once on your computer: concurrency versus parallelism, threads and the GIL, race conditions and locks, processes for CPU work, concurrent.futures, and how to choose between threads, processes and asyncio.',
  sections: [
    {
      heading: 'Concurrency versus parallelism',
      html: `
        <ul>
          <li><b>Concurrency</b>: several tasks are <i>in progress</i> at the same time, taking turns. One cook juggling three pans.</li>
          <li><b>Parallelism</b>: several tasks <i>literally run</i> at the same instant on different CPU cores. Three cooks.</li>
        </ul>
        <p>Python offers three tools:</p>
        <table class="tbl">
          <tr><th>Tool</th><th>Good for</th><th>How</th></tr>
          <tr><td><code>asyncio</code></td><td>lots of waiting (network)</td><td>one thread, cooperative switching at <code>await</code></td></tr>
          <tr><td><code>threading</code></td><td>waiting, with normal (blocking) libraries</td><td>several threads, the OS switches between them</td></tr>
          <tr><td><code>multiprocessing</code></td><td>heavy computation</td><td>several processes, true parallelism on many cores</td></tr>
        </table>
        <p><b>Note:</b> this course runs Python inside your web browser, which cannot start threads or processes. The examples in this lesson are shown as code to read; run them on your own computer to see them work. The ideas are explained with simulations you <i>can</i> run here.</p>`,
      examples: [
        {
          caption: 'Run this on your computer: 5 downloads of 1 second each take about 1 second with threads.',
          noRun: true,
          code: py`import threading, time

def download(name):
    time.sleep(1)                      # waiting for the network
    print(f"{name} done")

start = time.perf_counter()
threads = [threading.Thread(target=download, args=(f"file{i}",)) for i in range(5)]
for t in threads:
    t.start()
for t in threads:
    t.join()                           # wait for all to finish
print(f"took {time.perf_counter() - start:.1f}s")`
        }
      ]
    },
    {
      heading: 'The GIL',
      html: `
        <p>CPython has a <b>Global Interpreter Lock</b> (GIL): only <b>one thread runs Python code at a time</b>. Threads still help for I/O, because a thread that is waiting (for the network, a file, <code>time.sleep</code>) releases the GIL so others can run. But for <b>CPU-heavy</b> pure Python code, threads do not run in parallel and give no speed-up.</p>
        <p>Python 3.13 introduced an optional <b>free-threaded</b> build without the GIL (PEP 703). It is still experimental, so for now the standard advice stands: threads for waiting, processes for computing.</p>`,
      examples: [
        {
          caption: 'A simulation of 4 CPU-bound tasks of 2 seconds each: what the total time looks like with each approach.',
          code: py`tasks = [2, 2, 2, 2]          # seconds of pure computation each
cores = 4

one_by_one = sum(tasks)
threads_with_gil = sum(tasks)                  # only one runs Python at a time
processes = max(tasks) * -(-len(tasks) // cores)   # true parallelism on 4 cores
print(f"sequential:      {one_by_one}s")
print(f"threads (GIL):   {threads_with_gil}s  (no gain for CPU work)")
print(f"4 processes:     {processes}s")

waits = [2, 2, 2, 2]          # seconds of waiting for the network
print(f"I/O with threads or asyncio: {max(waits)}s instead of {sum(waits)}s")`
        }
      ]
    },
    {
      heading: 'Race conditions and locks',
      html: `
        <p>When threads share data, the OS can switch between them at <b>any moment</b>, even in the middle of <code>count += 1</code> (which is really read, add, write). Two threads can read the same old value, and one update is lost. That bug is a <b>race condition</b>: it appears randomly and is hard to reproduce.</p>
        <p>The fix is a <b>lock</b>: <code>with lock:</code> lets only one thread at a time into the critical section. Better still, avoid sharing: give each thread its own data, or pass messages with a thread-safe <code>queue.Queue</code>.</p>`,
      examples: [
        {
          caption: 'Simulating two threads interleaving "read, add, write" steps on a shared counter.',
          code: py`def run(schedule):
    counter = 0
    local = {}
    for thread, step in schedule:
        if step == "read":
            local[thread] = counter
        elif step == "add":
            local[thread] += 1
        elif step == "write":
            counter = local[thread]
    return counter

lucky = [("A", "read"), ("A", "add"), ("A", "write"), ("B", "read"), ("B", "add"), ("B", "write")]
unlucky = [("A", "read"), ("B", "read"), ("A", "add"), ("B", "add"), ("A", "write"), ("B", "write")]
print("lucky timing:  ", run(lucky))
print("unlucky timing:", run(unlucky), " <- one increment was lost!")`
        },
        {
          caption: 'On your computer: the lock makes the result reliable.',
          noRun: true,
          code: py`import threading

count = 0
lock = threading.Lock()

def add_many():
    global count
    for _ in range(100_000):
        with lock:                  # only one thread at a time in here
            count += 1

threads = [threading.Thread(target=add_many) for _ in range(4)]
for t in threads: t.start()
for t in threads: t.join()
print(count)                        # always 400000`
        }
      ]
    },
    {
      heading: 'concurrent.futures: the easy interface',
      html: `
        <p><code>concurrent.futures</code> gives threads and processes the same simple interface. An <b>executor</b> manages a pool of workers; <code>executor.map(func, items)</code> runs the function on every item, and <code>submit()</code> returns a <b>Future</b>, a placeholder for a result that will arrive later. Swapping <code>ThreadPoolExecutor</code> for <code>ProcessPoolExecutor</code> is often a one-word change.</p>`,
      examples: [
        {
          caption: 'On your computer: CPU work in parallel with processes.',
          noRun: true,
          code: py`from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor, as_completed
import math, urllib.request

def count_primes(limit):
    return sum(1 for n in range(2, limit) if all(n % d for d in range(2, math.isqrt(n) + 1)))

def fetch(url):
    with urllib.request.urlopen(url, timeout=10) as r:
        return url, len(r.read())

if __name__ == "__main__":                # required for processes on Windows/macOS
    with ProcessPoolExecutor() as pool:   # one worker per CPU core
        print(list(pool.map(count_primes, [50_000, 60_000, 70_000, 80_000])))

    urls = ["https://python.org", "https://pypi.org", "https://docs.python.org"]
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(fetch, u) for u in urls]
        for f in as_completed(futures):
            print(f.result())`
        }
      ],
      tip: 'Choosing: lots of network or disk waiting with async libraries, use <b>asyncio</b>. Waiting with ordinary libraries, use <b>threads</b>. Heavy computation, use <b>processes</b> (or NumPy, which releases the GIL).'
    }
  ],
  mistakes: [
    'Using threads to speed up pure-Python number crunching: the GIL prevents it.',
    'Sharing mutable data between threads without a lock or a queue.',
    'Forgetting <code>if __name__ == "__main__":</code> around process pools, which can make programs spawn endlessly on some systems.',
    'Starting thousands of threads instead of using a pool.',
    'Assuming code is correct because a race condition did not show up in one test run.'
  ],
  recap: [
    'Concurrency = taking turns; parallelism = truly at the same time.',
    'The GIL lets one thread run Python at a time: threads for I/O, processes for CPU.',
    'Race conditions lose updates; protect shared data with <code>Lock</code> or use a <code>Queue</code>.',
    '<code>concurrent.futures</code>: ThreadPoolExecutor and ProcessPoolExecutor with <code>map</code> and <code>submit</code>.',
    'asyncio for many waits with async libraries.'
  ],
  exercises: [
    {
      id: 'conc-choose',
      title: 'Pick the right tool',
      instructions: `<p>Write <code>choose(task)</code> where <code>task</code> is a dict with <code>"kind"</code> (<code>"cpu"</code> or <code>"io"</code>) and <code>"async_library"</code> (True/False). Return <code>"processes"</code> for CPU work, <code>"asyncio"</code> for I/O with an async library, and <code>"threads"</code> for I/O without one.</p>`,
      starter: py`def choose(task):
    pass`,
      hint: 'if task["kind"] == "cpu": return "processes"; then check task["async_library"].',
      solution: py`def choose(task):
    if task["kind"] == "cpu":
        return "processes"
    return "asyncio" if task["async_library"] else "threads"`,
      tests: py`
test('cpu', lambda: assert_equal(choose({"kind": "cpu", "async_library": False}), "processes"))
test('io async', lambda: assert_equal(choose({"kind": "io", "async_library": True}), "asyncio"))
test('io blocking', lambda: assert_equal(choose({"kind": "io", "async_library": False}), "threads"))
`
    },
    {
      id: 'conc-race',
      title: 'Spot the lost updates',
      instructions: `<p>Using the same idea as the simulation above, write <code>final_count(schedule)</code> that plays a schedule of <code>(thread, step)</code> pairs with steps <code>"read"</code>, <code>"add"</code>, <code>"write"</code> on a shared counter starting at 0, and returns the final value. Then write <code>locked(schedule)</code> that returns what the count would be if every thread's read-add-write ran <b>without interruption</b>: simply the number of <code>"write"</code> steps.</p>`,
      starter: py`def final_count(schedule):
    pass

def locked(schedule):
    pass`,
      hint: 'Keep counter and a dict of each thread\'s local value, like the example. locked: sum(1 for _, s in schedule if s == "write").',
      solution: py`def final_count(schedule):
    counter = 0
    local = {}
    for thread, step in schedule:
        if step == "read":
            local[thread] = counter
        elif step == "add":
            local[thread] += 1
        elif step == "write":
            counter = local[thread]
    return counter

def locked(schedule):
    return sum(1 for _, step in schedule if step == "write")`,
      tests: py`
bad = [("A", "read"), ("B", "read"), ("C", "read"), ("A", "add"), ("B", "add"), ("C", "add"), ("A", "write"), ("B", "write"), ("C", "write")]
good = [("A", "read"), ("A", "add"), ("A", "write"), ("B", "read"), ("B", "add"), ("B", "write")]
test('all interleaved: 2 updates lost', lambda: assert_equal(final_count(bad), 1))
test('no interleaving', lambda: assert_equal(final_count(good), 2))
test('with a lock', lambda: assert_equal(locked(bad), 3))
`
    },
    {
      id: 'conc-split',
      title: 'Split work for workers',
      instructions: `<p>Before handing work to a pool, you often split it into chunks. Write <code>split_work(n_items, workers)</code> returning a list of <code>(start, end)</code> ranges (end exclusive) that cover <code>0..n_items</code>, one per worker, as evenly as possible: the first <code>n_items % workers</code> ranges get one extra item. Skip empty ranges.</p>`,
      starter: py`def split_work(n_items, workers):
    pass

print(split_work(10, 3))`,
      hint: 'base, extra = divmod(n_items, workers); start = 0; for i in range(workers): size = base + (1 if i < extra else 0); if size: append (start, start + size); start += size',
      solution: py`def split_work(n_items, workers):
    base, extra = divmod(n_items, workers)
    ranges, start = [], 0
    for i in range(workers):
        size = base + (1 if i < extra else 0)
        if size:
            ranges.append((start, start + size))
        start += size
    return ranges

print(split_work(10, 3))`,
      tests: py`
test('10 over 3', lambda: assert_equal(split_work(10, 3), [(0, 4), (4, 7), (7, 10)]))
test('even', lambda: assert_equal(split_work(8, 4), [(0, 2), (2, 4), (4, 6), (6, 8)]))
test('more workers than items', lambda: assert_equal(split_work(2, 5), [(0, 1), (1, 2)]))
`
    },
    {
      id: 'conc-speedup',
      title: 'Estimate the speed-up',
      instructions: `<p>Write <code>estimate(durations, workers, kind)</code> returning the total time (seconds) to finish all tasks. For <code>kind="io"</code> with threads, or <code>kind="cpu"</code> with processes, tasks run on <code>workers</code> workers at once: give each next task to the worker that becomes free first (use a <code>heapq</code> of finish times). For <code>kind="cpu-threads"</code>, the GIL means it takes the plain sum.</p>`,
      starter: py`import heapq

def estimate(durations, workers, kind):
    pass

print(estimate([3, 1, 2, 2], 2, "io"))`,
      hint: 'heap = [0] * workers. For each d: t = heapq.heappop(heap); heapq.heappush(heap, t + d). Answer: max(heap).',
      solution: py`import heapq

def estimate(durations, workers, kind):
    if kind == "cpu-threads":
        return sum(durations)
    heap = [0] * workers
    for d in durations:
        t = heapq.heappop(heap)
        heapq.heappush(heap, t + d)
    return max(heap)

print(estimate([3, 1, 2, 2], 2, "io"))`,
      tests: py`
test('io, 2 workers', lambda: assert_equal(estimate([3, 1, 2, 2], 2, "io"), 5))
test('cpu, 4 processes', lambda: assert_equal(estimate([2, 2, 2, 2], 4, "cpu"), 2))
test('cpu threads with GIL', lambda: assert_equal(estimate([2, 2, 2, 2], 4, "cpu-threads"), 8))
test('one worker', lambda: assert_equal(estimate([1, 2, 3], 1, "io"), 6))
`
    }
  ],
  quiz: [
    { q: 'What does the GIL do?', options: ['Locks files', 'Lets only one thread execute Python code at a time', 'Speeds up loops', 'Manages memory'], answer: 1, explain: 'That is why threads do not speed up CPU-bound Python.' },
    { q: 'Which is best for CPU-heavy pure-Python work?', options: ['threads', 'asyncio', 'multiprocessing / ProcessPoolExecutor', 'time.sleep'], answer: 2, explain: 'Separate processes each have their own GIL.' },
    { q: 'Why do threads still help with downloads?', options: ['They bypass the network', 'A waiting thread releases the GIL so others can run', 'Downloads are CPU work', 'They do not help'], answer: 1, explain: 'I/O waits overlap.' },
    { q: 'What is a race condition?', options: ['A fast algorithm', 'A bug where the result depends on unlucky timing between threads', 'A kind of loop', 'A timeout'], answer: 1, explain: 'Like two threads both reading the same counter value.' },
    { q: 'What does <code>with lock:</code> guarantee?', options: ['Faster code', 'Only one thread at a time runs that block', 'No exceptions', 'The GIL is removed'], answer: 1, explain: 'It protects a critical section.' },
    { q: 'What does <code>executor.submit(f, x)</code> return?', options: ['The result', 'A Future', 'A thread', 'None'], answer: 1, explain: 'Call .result() on the Future to get the value when ready.' }
  ],
  project: {
    id: 'conc-scheduler',
    title: 'Project: A worker pool simulator',
    instructions: `<p>Simulate a pool of workers to understand how executors schedule jobs.</p>
      <p>Write <code>simulate(jobs, workers)</code>, where <code>jobs</code> is a list of <code>(name, seconds)</code> in submission order. Each job goes to the worker that becomes free <b>first</b> (ties: lowest worker number). Return a dict:</p>
      <ul>
        <li><code>"timeline"</code>: a list of <code>(name, worker, start, end)</code> in submission order,</li>
        <li><code>"total"</code>: when the last job ends,</li>
        <li><code>"busy"</code>: a list with each worker's total busy seconds,</li>
        <li><code>"utilisation"</code>: total busy time divided by (workers &times; total), rounded to 2 places.</li>
      </ul>
      <p>Then write <code>best_worker_count(jobs, max_workers)</code> returning the <b>smallest</b> number of workers (1..max_workers) that achieves the minimum total time.</p>`,
    starter: py`import heapq

def simulate(jobs, workers):
    pass

def best_worker_count(jobs, max_workers):
    pass`,
    hint: 'Heap of (free_at, worker_index) starting with (0, i) for each worker. Pop gives the earliest-free worker (ties by index automatically). Push back (end, worker).',
    solution: py`import heapq

def simulate(jobs, workers):
    heap = [(0, w) for w in range(workers)]
    heapq.heapify(heap)
    busy = [0] * workers
    timeline = []
    for name, secs in jobs:
        start, w = heapq.heappop(heap)
        end = start + secs
        timeline.append((name, w, start, end))
        busy[w] += secs
        heapq.heappush(heap, (end, w))
    total = max((end for _, _, _, end in timeline), default=0)
    util = round(sum(busy) / (workers * total), 2) if total else 0.0
    return {"timeline": timeline, "total": total, "busy": busy, "utilisation": util}

def best_worker_count(jobs, max_workers):
    totals = {w: simulate(jobs, w)["total"] for w in range(1, max_workers + 1)}
    best = min(totals.values())
    return min(w for w, t in totals.items() if t == best)`,
    tests: py`
jobs = [("a", 4), ("b", 2), ("c", 3), ("d", 1), ("e", 2)]
r = simulate(jobs, 2)
test('timeline', lambda: assert_equal(r["timeline"], [("a", 0, 0, 4), ("b", 1, 0, 2), ("c", 1, 2, 5), ("d", 0, 4, 5), ("e", 0, 5, 7)]))
test('total', lambda: assert_equal(r["total"], 7))
test('busy', lambda: assert_equal(r["busy"], [7, 5]))
test('utilisation', lambda: assert_equal(r["utilisation"], 0.86))
test('one worker', lambda: assert_equal(simulate(jobs, 1)["total"], 12))
test('best worker count', lambda: assert_equal(best_worker_count(jobs, 6), 4))
test('empty', lambda: assert_equal(simulate([], 3)["total"], 0))
`,
    stretch: ['Add job priorities with a second heap.', 'Print an ASCII Gantt chart of the timeline.']
  }
});
