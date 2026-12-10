window.LESSONS.push({
  id: 'async',
  title: 'Async Programming with asyncio',
  summary: 'Do many waiting tasks at once on a single thread: coroutines, async and await, the event loop, gather and create_task, timeouts, TaskGroup, queues, and when async is (and is not) the right tool.',
  sections: [
    {
      heading: 'Why async?',
      html: `
        <p>Many programs spend most of their time <b>waiting</b>: for a web server to answer, a file to download, a database to reply. Waiting for each task in turn wastes that time. <b>Asynchronous</b> code lets one thread start a task, and while it waits, switch to another task, like a chef who puts water on to boil and chops vegetables meanwhile.</p>
        <p>Python's <code>asyncio</code> does this with an <b>event loop</b>: it runs many <b>coroutines</b>, switching between them every time one says "I am waiting" with <code>await</code>.</p>
        <p>In this course, <code>asyncio.sleep</code> stands in for real waiting (like a network call) and runs on a simulated clock, so a "3 second" wait finishes instantly while the timings still come out right.</p>`,
      examples: [
        {
          code: py`import asyncio, time

async def make_tea():
    print("  boil water...")
    await asyncio.sleep(3)          # waiting, so others can run
    print("  tea ready")
    return "tea"

async def make_toast():
    print("  toast in...")
    await asyncio.sleep(2)
    print("  toast ready")
    return "toast"

async def breakfast():
    start = time.perf_counter()
    results = await asyncio.gather(make_tea(), make_toast())
    print(results, f"in {time.perf_counter() - start:.0f}s, not 5s")

asyncio.run(breakfast())`
        }
      ]
    },
    {
      heading: 'Coroutines, async and await',
      html: `
        <ul>
          <li><code>async def</code> defines a <b>coroutine function</b>. Calling it does <b>not</b> run it: it returns a coroutine object.</li>
          <li><code>await something</code> runs a coroutine (or other awaitable) and pauses <b>this</b> coroutine until it finishes, letting the event loop run others meanwhile. <code>await</code> only works inside <code>async def</code>.</li>
          <li><code>asyncio.run(main())</code> starts the event loop and runs your top-level coroutine. Call it once, from normal code.</li>
        </ul>`,
      examples: [
        {
          code: py`import asyncio

async def fetch(name, seconds):
    await asyncio.sleep(seconds)
    return f"{name} ({seconds}s)"

async def main():
    coro = fetch("a", 1)
    print(type(coro).__name__)        # just a coroutine object so far
    result = await coro               # now it runs
    print(result)

    # awaiting one after another is SEQUENTIAL: 1 + 2 = 3 seconds
    loop = asyncio.get_running_loop()
    t0 = loop.time()
    print(await fetch("b", 1), await fetch("c", 2))
    print(f"sequential: {loop.time() - t0:.0f}s")

asyncio.run(main())`
        }
      ]
    },
    {
      heading: 'Running things concurrently',
      html: `
        <p>To overlap waits, start several coroutines <b>before</b> awaiting them:</p>
        <ul>
          <li><code>await asyncio.gather(c1, c2, ...)</code>: run them all and get the results <b>in order</b>.</li>
          <li><code>asyncio.create_task(coro)</code>: schedule it to start running now in the background; await the task later.</li>
          <li><code>asyncio.as_completed(...)</code>: handle results as each one finishes.</li>
        </ul>`,
      examples: [
        {
          code: py`import asyncio

async def download(url, seconds):
    await asyncio.sleep(seconds)
    return f"{url}: {seconds * 100} KB"

async def main():
    loop = asyncio.get_running_loop()
    t0 = loop.time()
    urls = {"a.com": 3, "b.com": 1, "c.com": 2}

    pages = await asyncio.gather(*(download(u, s) for u, s in urls.items()))
    print(pages, f"{loop.time() - t0:.0f}s")

    t0 = loop.time()
    tasks = [asyncio.create_task(download(u, s)) for u, s in urls.items()]
    for done in asyncio.as_completed(tasks):
        print(f"  t={loop.time() - t0:.0f}s", await done)

asyncio.run(main())`
        }
      ]
    },
    {
      heading: 'Timeouts, errors and TaskGroup',
      html: `
        <ul>
          <li><code>async with asyncio.timeout(seconds):</code> cancels the work inside if it takes too long, raising <code>TimeoutError</code>.</li>
          <li><code>gather(..., return_exceptions=True)</code> collects errors as results instead of failing at the first one.</li>
          <li><code>async with asyncio.TaskGroup() as tg:</code> (Python 3.11+) starts tasks with <code>tg.create_task</code>; if one fails, the others are cancelled and the errors are raised together. The modern, safest way to run related tasks.</li>
        </ul>`,
      examples: [
        {
          code: py`import asyncio

async def slow_api():
    await asyncio.sleep(10)
    return "finally!"

async def risky(n):
    await asyncio.sleep(n)
    if n == 2:
        raise ValueError(f"task {n} failed")
    return n

async def main():
    try:
        async with asyncio.timeout(2):
            await slow_api()
    except TimeoutError:
        print("gave up after 2s")

    print(await asyncio.gather(risky(1), risky(2), risky(3), return_exceptions=True))

    try:
        async with asyncio.TaskGroup() as tg:
            t1 = tg.create_task(risky(1))
            t2 = tg.create_task(risky(2))
            t3 = tg.create_task(risky(3))
    except* ValueError as group:
        print("TaskGroup failed:", [str(e) for e in group.exceptions])
        print("task 1 result:", t1.result(), "| task 3 cancelled?", t3.cancelled())

asyncio.run(main())`
        }
      ]
    },
    {
      heading: 'Producers and consumers with a Queue',
      html: `
        <p><code>asyncio.Queue</code> passes work between coroutines safely: producers <code>await queue.put(item)</code>, workers <code>await queue.get()</code>. Several workers then share the load.</p>`,
      examples: [
        {
          code: py`import asyncio

async def worker(name, queue, done):
    while True:
        job = await queue.get()
        await asyncio.sleep(job)          # pretend to work
        done.append((name, job))
        queue.task_done()

async def main():
    queue = asyncio.Queue()
    for seconds in [3, 1, 2, 1, 1, 2]:
        queue.put_nowait(seconds)
    done = []
    workers = [asyncio.create_task(worker(f"w{i}", queue, done)) for i in range(3)]
    loop = asyncio.get_running_loop(); t0 = loop.time()
    await queue.join()                    # wait until every job is done
    for w in workers:
        w.cancel()
    print(done)
    print(f"10s of work finished in {loop.time() - t0:.0f}s with 3 workers")

asyncio.run(main())`
        }
      ],
      tip: 'Async helps when tasks <b>wait</b> (network, disk, timers). It does <b>not</b> speed up heavy calculations: only one coroutine runs at any moment, and a long calculation with no <code>await</code> blocks all the others. Lesson 7.6 covers what to use for CPU work.'
    }
  ],
  mistakes: [
    'Calling a coroutine without <code>await</code>: it never runs (Python warns "coroutine was never awaited").',
    'Using <code>time.sleep()</code> inside async code: it blocks the whole event loop. Use <code>await asyncio.sleep()</code>.',
    'Awaiting tasks one by one when you meant to run them together; use gather, create_task or TaskGroup.',
    'Calling <code>asyncio.run()</code> inside a coroutine. Use <code>await</code> there.',
    'Expecting async to make CPU-heavy work faster.'
  ],
  recap: [
    '<code>async def</code> makes coroutines; <code>await</code> runs them and yields control while waiting.',
    '<code>asyncio.run(main())</code> starts the event loop.',
    '<code>gather</code>, <code>create_task</code>, <code>as_completed</code> run waits concurrently.',
    '<code>asyncio.timeout</code>, <code>return_exceptions=True</code>, <code>TaskGroup</code> for robust code.',
    '<code>asyncio.Queue</code> for producer/worker patterns. Async is for waiting, not computing.'
  ],
  exercises: [
    {
      id: 'async-first',
      title: 'Your first coroutine',
      instructions: `<p>Write a coroutine <code>greet(name, delay)</code> that waits <code>delay</code> seconds with <code>asyncio.sleep</code> and then returns <code>"Hello, NAME"</code>. Then write <code>main()</code> that returns the list of greetings for Ann (2s) and Bo (1s), run <b>concurrently</b> with <code>gather</code>.</p>`,
      starter: py`import asyncio

async def greet(name, delay):
    pass

async def main():
    pass

print(asyncio.run(main()))`,
      hint: 'return await asyncio.gather(greet("Ann", 2), greet("Bo", 1))',
      solution: py`import asyncio

async def greet(name, delay):
    await asyncio.sleep(delay)
    return f"Hello, {name}"

async def main():
    return await asyncio.gather(greet("Ann", 2), greet("Bo", 1))

print(asyncio.run(main()))`,
      tests: py`
test('result', lambda: assert_equal(asyncio.run(main()), ["Hello, Ann", "Hello, Bo"]))
def timing():
    async def timed():
        loop = asyncio.get_running_loop(); t0 = loop.time()
        await main()
        return loop.time() - t0
    assert_close(asyncio.run(timed()), 2, 0.2, "Run them together: it should take 2s, not 3s.")
test('concurrent (2s total)', timing)
test('greet is async', lambda: assert_true(asyncio.iscoroutinefunction(greet)))
`
    },
    {
      id: 'async-timeout',
      title: 'Fastest mirror wins',
      instructions: `<p>Write <code>fetch_with_timeout(seconds_needed, limit)</code>: a coroutine that waits <code>seconds_needed</code> but gives up after <code>limit</code> seconds, returning <code>"ok"</code> or <code>"timeout"</code>. Use <code>asyncio.timeout</code>.</p>`,
      starter: py`import asyncio

async def fetch_with_timeout(seconds_needed, limit):
    await asyncio.sleep(seconds_needed)
    return "ok"

print(asyncio.run(fetch_with_timeout(5, 2)))`,
      hint: 'try: async with asyncio.timeout(limit): await asyncio.sleep(seconds_needed); return "ok" except TimeoutError: return "timeout"',
      solution: py`import asyncio

async def fetch_with_timeout(seconds_needed, limit):
    try:
        async with asyncio.timeout(limit):
            await asyncio.sleep(seconds_needed)
            return "ok"
    except TimeoutError:
        return "timeout"

print(asyncio.run(fetch_with_timeout(5, 2)))`,
      tests: py`
test('too slow', lambda: assert_equal(asyncio.run(fetch_with_timeout(5, 2)), "timeout"))
test('fast enough', lambda: assert_equal(asyncio.run(fetch_with_timeout(1, 2)), "ok"))
`
    },
    {
      id: 'async-errors',
      title: 'Collect the failures',
      instructions: `<p><code>check(url)</code> is given: it fails for URLs containing <code>"bad"</code>. Write <code>check_all(urls)</code>, a coroutine that checks all URLs concurrently and returns a dict of url to <code>"up"</code> or the error message, using <code>gather(..., return_exceptions=True)</code>.</p>`,
      starter: py`import asyncio

async def check(url):
    await asyncio.sleep(len(url) / 10)
    if "bad" in url:
        raise ConnectionError(f"{url} is down")
    return "up"

async def check_all(urls):
    pass

print(asyncio.run(check_all(["a.com", "bad.org", "c.net"])))`,
      hint: 'results = await asyncio.gather(*(check(u) for u in urls), return_exceptions=True). Then str(r) if isinstance(r, Exception) else r.',
      solution: py`import asyncio

async def check(url):
    await asyncio.sleep(len(url) / 10)
    if "bad" in url:
        raise ConnectionError(f"{url} is down")
    return "up"

async def check_all(urls):
    results = await asyncio.gather(*(check(u) for u in urls), return_exceptions=True)
    return {u: str(r) if isinstance(r, Exception) else r for u, r in zip(urls, results)}

print(asyncio.run(check_all(["a.com", "bad.org", "c.net"])))`,
      tests: py`
test('results', lambda: assert_equal(asyncio.run(check_all(["a.com", "bad.org", "c.net"])), {"a.com": "up", "bad.org": "bad.org is down", "c.net": "up"}))
test('uses return_exceptions', lambda: assert_true("return_exceptions" in source))
`
    },
    {
      id: 'async-limit',
      title: 'Limit concurrency',
      instructions: `<p>Servers dislike too many requests at once. Write <code>download_all(sizes, limit)</code>: each item takes <code>size</code> seconds (<code>await asyncio.sleep(size)</code>), but at most <code>limit</code> may run at the same time. Use an <code>asyncio.Semaphore(limit)</code> with <code>async with</code>. Return the total simulated time taken, rounded to a whole number (use <code>loop.time()</code>).</p>`,
      starter: py`import asyncio

async def download_all(sizes, limit):
    pass

print(asyncio.run(download_all([2, 2, 2, 2], 2)))`,
      hint: 'sem = asyncio.Semaphore(limit). async def one(s): async with sem: await asyncio.sleep(s). Then gather them all and measure with loop.time().',
      solution: py`import asyncio

async def download_all(sizes, limit):
    sem = asyncio.Semaphore(limit)
    loop = asyncio.get_running_loop()
    start = loop.time()

    async def one(size):
        async with sem:
            await asyncio.sleep(size)

    await asyncio.gather(*(one(s) for s in sizes))
    return round(loop.time() - start)

print(asyncio.run(download_all([2, 2, 2, 2], 2)))`,
      tests: py`
test('4 jobs, 2 at a time', lambda: assert_equal(asyncio.run(download_all([2, 2, 2, 2], 2)), 4))
test('all at once', lambda: assert_equal(asyncio.run(download_all([2, 2, 2, 2], 4)), 2))
test('one at a time', lambda: assert_equal(asyncio.run(download_all([1, 2, 3], 1)), 6))
test('uses a Semaphore', lambda: assert_true("Semaphore" in source))
`
    }
  ],
  quiz: [
    { q: 'What does calling an <code>async def</code> function return?', options: ['Its result', 'A coroutine object that has not run yet', 'A thread', 'None'], answer: 1, explain: 'It runs when awaited or scheduled as a task.' },
    { q: 'What does <code>await</code> do?', options: ['Blocks the whole program', 'Pauses this coroutine until the awaited thing finishes, letting others run', 'Starts a thread', 'Creates a loop'], answer: 1, explain: 'That switching is how async overlaps waiting.' },
    { q: 'Three coroutines each wait 2s and are run with <code>gather</code>. About how long?', options: ['6s', '2s', '0s', '4s'], answer: 1, explain: 'Their waits overlap.' },
    { q: 'Why not use <code>time.sleep</code> in async code?', options: ['It is slower', 'It blocks the entire event loop', 'It is deprecated', 'It does not exist'], answer: 1, explain: 'Use await asyncio.sleep, which lets other coroutines run.' },
    { q: 'Async is a good fit for...', options: ['Heavy number crunching', 'Many network requests', 'Sorting a huge list', 'Image processing'], answer: 1, explain: 'Async shines when tasks spend their time waiting.' },
    { q: 'What happens in a <code>TaskGroup</code> when one task fails?', options: ['Nothing', 'The other tasks are cancelled and the error is raised', 'It retries', 'The error is ignored'], answer: 1, explain: 'Errors come out together as an ExceptionGroup.' }
  ],
  project: {
    id: 'async-crawler',
    title: 'Project: A polite web crawler (simulated)',
    instructions: `<p>Crawl a pretend website. <code>SITE</code> maps each page to <code>(load_seconds, [links])</code>. <code>fetch(url)</code> is given: it waits the load time and returns the links (unknown pages raise <code>LookupError</code>).</p>
      <p>Write <code>crawl(start, workers, max_pages)</code>, a coroutine that:</p>
      <ul>
        <li>uses an <code>asyncio.Queue</code> and <code>workers</code> worker tasks;</li>
        <li>visits each page at most once (track a <code>seen</code> set when you <b>add</b> to the queue), stopping new additions once <code>max_pages</code> pages have been queued;</li>
        <li>records broken links (LookupError) in a sorted list;</li>
        <li>returns <code>{"visited": sorted list of pages fetched OK, "broken": sorted list, "seconds": total simulated time rounded}</code>.</li>
      </ul>`,
    starter: py`import asyncio

SITE = {
    "/": (1, ["/about", "/blog", "/shop"]),
    "/about": (2, ["/", "/team"]),
    "/blog": (1, ["/blog/1", "/blog/2", "/missing"]),
    "/shop": (3, ["/"]),
    "/team": (1, []),
    "/blog/1": (2, ["/blog"]),
    "/blog/2": (2, ["/blog", "/old-page"]),
}

async def fetch(url):
    if url not in SITE:
        await asyncio.sleep(0.5)
        raise LookupError(url)
    seconds, links = SITE[url]
    await asyncio.sleep(seconds)
    return links

async def crawl(start, workers, max_pages):
    pass

print(asyncio.run(crawl("/", 3, 20)))`,
    hint: 'Put start in the queue and seen. Each worker: url = await queue.get(); try: links = await fetch(url); visited.append(url); for link in links: if link not in seen and len(seen) < max_pages: seen.add(link); queue.put_nowait(link) except LookupError: broken.append(url) finally: queue.task_done(). Then await queue.join() and cancel workers.',
    solution: py`import asyncio

SITE = {
    "/": (1, ["/about", "/blog", "/shop"]),
    "/about": (2, ["/", "/team"]),
    "/blog": (1, ["/blog/1", "/blog/2", "/missing"]),
    "/shop": (3, ["/"]),
    "/team": (1, []),
    "/blog/1": (2, ["/blog"]),
    "/blog/2": (2, ["/blog", "/old-page"]),
}

async def fetch(url):
    if url not in SITE:
        await asyncio.sleep(0.5)
        raise LookupError(url)
    seconds, links = SITE[url]
    await asyncio.sleep(seconds)
    return links

async def crawl(start, workers, max_pages):
    queue = asyncio.Queue()
    seen = {start}
    visited, broken = [], []
    queue.put_nowait(start)

    async def worker():
        while True:
            url = await queue.get()
            try:
                links = await fetch(url)
                visited.append(url)
                for link in links:
                    if link not in seen and len(seen) < max_pages:
                        seen.add(link)
                        queue.put_nowait(link)
            except LookupError:
                broken.append(url)
            finally:
                queue.task_done()

    loop = asyncio.get_running_loop()
    t0 = loop.time()
    tasks = [asyncio.create_task(worker()) for _ in range(workers)]
    await queue.join()
    for t in tasks:
        t.cancel()
    return {"visited": sorted(visited), "broken": sorted(broken), "seconds": round(loop.time() - t0)}

print(asyncio.run(crawl("/", 3, 20)))`,
    tests: py`
r = asyncio.run(crawl("/", 3, 20))
test('visited', lambda: assert_equal(r["visited"], ["/", "/about", "/blog", "/blog/1", "/blog/2", "/shop", "/team"]))
test('broken', lambda: assert_equal(r["broken"], ["/missing", "/old-page"]))
test('faster with workers', lambda: assert_true(asyncio.run(crawl("/", 1, 20))["seconds"] > r["seconds"], "More workers should finish sooner."))
test('max pages', lambda: assert_equal(len(asyncio.run(crawl("/", 2, 3))["visited"]), 3))
test('uses a Queue', lambda: assert_true("Queue" in source))
`,
    stretch: ['Add a per-page timeout and record slow pages.', 'Return the shortest click-path from the start to every page.']
  }
});
