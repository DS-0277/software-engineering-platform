// Data Engineering · Chapter 13 · Buffer pools and memory
window.LESSONS.push({
  id: "buffer",
  title: "Buffer pools and memory",
  summary: "How databases cache pages in memory: the buffer pool, hit ratios, eviction policies, dirty pages, scan resistance, the operating system cache, and sizing memory for a workload.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A database is fast all month, until the first of the month when finance runs a report that scans a huge table. For the next hour, checkout pages are slow, even though the report has nothing to do with them. The report has flushed the pages that checkout needs out of memory. Memory is the fastest tier a database has, and how it is managed often matters more than the disks.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The <b>buffer pool</b> (shared_buffers in PostgreSQL, innodb_buffer_pool_size in MySQL) is a large area of memory holding copies of data and index pages. A query asks for a page; if it is in the pool (a <b>hit</b>), it is used directly; if not (a <b>miss</b>), it is read from disk into a free slot, evicting another page if needed.</p><ul><li>The <b>hit ratio</b> (hits ÷ all requests) is the headline metric. OLTP systems usually aim for 99% or more.</li><li>The <b>working set</b> (hot set) is the pages the workload touches often. The pool should hold it comfortably.</li><li><b>Dirty pages</b> (changed in memory) are written back by background writers and checkpoints, never lost because the WAL already has the change (lesson 1).</li></ul><p>In the diorama, size the pool and run the monthly report.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Eviction</b>: pure LRU (least recently used) is easily polluted by one big scan. Databases defend against that: PostgreSQL's clock-sweep with usage counts plus small <b>ring buffers</b> for large sequential scans, VACUUM and bulk writes; InnoDB's midpoint insertion, which puts newly read pages in an "old" sublist so they must be touched again before reaching the hot part.</p><p>Double caching: PostgreSQL also relies on the operating system's page cache, so shared_buffers is often about 25% of RAM, with <code>effective_cache_size</code> telling the planner how much the OS caches; InnoDB usually bypasses the OS cache (O_DIRECT) and takes 60–80% of RAM.</p><p>Memory is also needed per query: sorts and hash joins use work memory (<code>work_mem</code>), and when it is too small they spill to temporary files. Too large, multiplied by many connections, risks running out of memory. Warehouses size memory per warehouse or slot and spill to local SSD and then remote storage.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>8 GB pool for a 20 GB hot set: about 40% hits, average read 1.24 ms.</li><li>32 GB: 99%, 0.12 ms.</li><li>32 GB during the report with plain LRU: 17%, 1.68 ms.</li><li>32 GB with scan-resistant caching: 99% during the report.</li><li>256 GB: 99%, but $1,024 a month of memory.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Compute the hit ratio from hit and read counters.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>shared_buffers</code>, <code>effective_cache_size</code>, <code>work_mem</code>, <code>pg_stat_database.blks_hit/blks_read</code>, the <code>pg_buffercache</code> and <code>pg_prewarm</code> extensions. MySQL: <code>innodb_buffer_pool_size</code>, <code>innodb_old_blocks_time</code>, buffer pool dump and load at restart. SQL Server: buffer pool, page life expectancy. Aurora and AlloyDB keep caches across restarts with separate cache layers.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>A pool smaller than the hot set.</b></li><li><b>Giving all RAM to the pool</b>, starving the OS and per-query memory.</li><li><b>Huge work_mem</b> with hundreds of connections.</li><li><b>Running big reports on the OLTP primary</b> (chapter 12).</li><li><b>Judging by the hit ratio alone</b>, ignoring which queries miss.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Size the pool for the working set with headroom.</li><li>Use the engine's recommended RAM split.</li><li>Keep scans and reports off OLTP primaries, or rely on scan-resistant policies.</li><li>Monitor hit ratio, spills and evictions.</li><li>Prewarm caches after restarts.</li></ol>`
    }
  ],
  recap: [
    "The buffer pool caches pages in memory.",
    "Aim for a hit ratio near 99% on OLTP.",
    "Size the pool to the hot set.",
    "Scan-resistant eviction stops big scans flushing the cache.",
    "Per-query memory (sorts, hashes) needs budgeting too."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "buffer-latency",
      title: "Average read time",
      instructions: "<p>Memory reads take 0.1 ms and storage reads 2 ms. With a 90% hit ratio, what is the average page read time?</p>",
      unit: "ms",
      answer: 0.29,
      range: [0.28, 0.3],
      steps: "0.9 × 0.1 + 0.1 × 2 = 0.09 + 0.2 = 0.29 ms.",
      hint: "Weighted average."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "buffer-oom",
      title: "Out of memory",
      instructions: "<p>A server with 64 GB RAM sets work_mem = 1 GB and allows 300 connections. Under load it runs out of memory. Why?</p>",
      options: [
        { text: "shared_buffers is too small", why: "Not the cause of exhaustion." },
        { text: "The WAL is full", why: "That causes different errors." },
        { text: "Each sort or hash in each connection can use 1 GB: hundreds of them far exceed 64 GB", why: "Correct. Lower work_mem, pool connections, raise it per query when needed." }
      ],
      answer: 2,
      hint: "Multiply."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "buffer-fix",
      title: "Fix the symptom",
      instructions: "<p>Match each symptom to a fix.</p>",
      buckets: ["Bigger buffer pool", "Move the workload elsewhere", "More work memory"],
      items: [
        { text: "Hit ratio 80% all day; hot set 50 GB, pool 16 GB", bucket: "Bigger buffer pool", why: "Pool below the hot set." },
        { text: "Nightly analytics scans slow down OLTP", bucket: "Move the workload elsewhere", why: "Replica or warehouse." },
        { text: "Sorts spill gigabytes of temp files on one report", bucket: "More work memory", why: "Raise work_mem for that query." },
        { text: "Hash joins in a batch job write temp files every night", bucket: "More work memory", why: "Give the batch session more memory." }
      ],
      hint: "Cache size, contention or per-query memory?"
    }
  ],
  quiz: [
    { q: "What is a buffer pool hit?", options: ["A page read from disk", "A page found in memory", "A deleted page"], answer: 1, explain: "No I/O." },
    { q: "What is the working set?", options: ["Pages the workload touches often", "All data on disk", "The WAL"], answer: 0, explain: "Hot pages." },
    { q: "Why is pure LRU risky?", options: ["It is too slow", "One big scan evicts hot pages", "It loses data"], answer: 1, explain: "Cache pollution." },
    { q: "PostgreSQL commonly sets shared_buffers to about:", options: ["100% of RAM", "1 MB", "25% of RAM"], answer: 2, explain: "OS cache does the rest." },
    { q: "What happens when a sort exceeds work_mem?", options: ["It fails always", "It uses the WAL", "It spills to temporary files"], answer: 2, explain: "Slower." },
    { q: "Are dirty pages lost in a crash?", options: ["No, the WAL has their changes", "Yes, always", "Only on weekends"], answer: 0, explain: "Replayed at recovery." }
  ],
  project: {
    id: "buffer-project",
    title: "Memory plan for a database server",
    kind: "decision",
    instructions: "<p>A PostgreSQL server has 128 GB RAM, a 60 GB hot set, 400 application connections (through a pool of 80 server connections), and nightly reports with large sorts. Plan memory settings and monitoring.</p>",
    prompts: [
      { label: "Settings with numbers.", rows: 4 },
      { label: "Monitoring and what would trigger changes.", rows: 3 }
    ],
    checklist: ["shared_buffers sized near the hot set within ~25–50% RAM.", "effective_cache_size set.", "work_mem budgeted per connection.", "Reports isolated or given per-session memory.", "Hit ratio and spill monitoring."],
    model: "<p>shared_buffers = 40 GB (OS cache holds the rest of the hot set), effective_cache_size = 96 GB, work_mem = 32 MB (80 connections × a few sorts ≈ 10 GB worst case), maintenance_work_mem = 2 GB. Report role: SET work_mem = '1GB' per session, or run reports on a replica. Monitor blks_hit ratio (> 99%), temp_files and temp_bytes from pg_stat_database, and memory headroom; raise RAM if hit ratio drops as the hot set grows.</p>",
    hint: "Shared cache, OS cache and per-query memory.",
    stretch: ["How would you warm the cache after a failover?"]
  }
});
