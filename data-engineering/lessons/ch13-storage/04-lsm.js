// Data Engineering · Chapter 13 · LSM trees and compaction
window.LESSONS.push({
  id: "lsm",
  title: "LSM trees and compaction",
  summary: "Log-structured merge trees: memtables, immutable SSTables, Bloom filters and compaction strategies, and the read, write and space amplification trade-off against B-trees.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A metrics service writes 500,000 points a second. A B-tree would update pages scattered across the disk for each write, and the disk cannot keep up. Cassandra, RocksDB and many modern stores use a different structure that turns every write into a sequential append. The price shows up elsewhere: reads must look in several places, and background work rewrites data again and again.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>log-structured merge tree</b> (LSM tree):</p><ol><li>Appends each write to a commit log (for durability) and inserts it into an in-memory sorted <b>memtable</b>.</li><li>When the memtable is full, flushes it to disk as an immutable, sorted file: an <b>SSTable</b> (sorted string table).</li><li>Updates and deletes are new entries (deletes are <b>tombstones</b>); old versions remain in older files.</li><li>A read checks the memtable, then SSTables from newest to oldest, until it finds the key.</li><li><b>Compaction</b> merges SSTables in the background, keeping only the newest version of each key and dropping tombstoned data.</li></ol><p>In the diorama, read key 742 with and without compaction and Bloom filters.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Bloom filters</b>: a small bit array per SSTable that answers "definitely not here" or "maybe here". With about 10 bits per key, false positives are around 1%, so most files are skipped without a disk read.</p><p>Compaction strategies:</p><ul><li><b>Size-tiered</b>: merge files of similar size. Low write amplification; more files to check and temporary space spikes.</li><li><b>Leveled</b>: levels of non-overlapping files, each about 10× larger than the last. Few files per read and little wasted space; higher write amplification (each byte is rewritten about once per level).</li><li><b>Time-window</b>: for time series with TTLs, compact within time windows and drop whole expired files.</li></ul><p>The three amplifications trade against each other: <b>write</b> (bytes written per byte of data), <b>read</b> (files or pages read per lookup) and <b>space</b> (disk used per byte of live data). B-trees favour reads; LSM trees favour writes.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No compaction, no filters: 8 SSTables checked; 3.2× space from old versions.</li><li>Bloom filters: 1 SSTable read, but files and space still pile up.</li><li>Leveled compaction: 2 files read (level 0, then the one level-1 file covering the key), 1.1× space, 10× write amplification.</li><li>Leveled + Bloom: 1 file read.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>An LSM read returns the newest version of a key: compute the latest version per item.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>RocksDB (embedded; used by MyRocks, TiKV and Kafka Streams state stores) and Pebble, its Go counterpart inside CockroachDB, LevelDB, Apache Cassandra and ScyllaDB (STCS, LCS, TWCS compaction), HBase and Bigtable, InfluxDB's TSM, ClickHouse's MergeTree (an LSM-like merge of sorted parts). Delta and Iceberg compaction (chapter 7) applies the same idea to lake files.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Choosing an LSM store for read-heavy, update-in-place workloads.</b></li><li><b>Mass deletes</b> creating tombstone storms that slow reads.</li><li><b>Wrong compaction strategy</b> for the workload (leveled on write-heavy time series).</li><li><b>Not leaving disk headroom</b> for compaction.</li><li><b>Ignoring write amplification</b> on SSD endurance and I/O budgets.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use LSM stores for write-heavy workloads.</li><li>Enable Bloom filters.</li><li>Choose compaction by access pattern (leveled for reads, tiered for writes, time-window for TTL data).</li><li>Use TTLs instead of mass deletes.</li><li>Monitor pending compactions and SSTable counts.</li></ol>`
    }
  ],
  recap: [
    "LSM trees buffer writes in a memtable and flush sorted SSTables.",
    "Reads check memtable and SSTables newest first.",
    "Bloom filters skip files that cannot hold the key.",
    "Compaction merges files and drops old versions.",
    "Write, read and space amplification trade against each other."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "lsm-wamp",
      title: "Write amplification",
      instructions: "<p>A leveled LSM tree has 4 levels below level 0, and each byte is rewritten about once per level, plus once when flushed. An application writes 100 GB a day. About how many GB a day hit the disk (ignoring the commit log)?</p>",
      unit: "GB",
      answer: 500,
      range: [500, 500],
      steps: "1 flush + 4 compactions = 5 writes per byte: 100 × 5 = 500 GB.",
      hint: "Count how many times each byte is written."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "lsm-which",
      title: "B-tree or LSM?",
      instructions: "<p>Which storage engine suits each workload?</p>",
      buckets: ["B-tree", "LSM tree"],
      items: [
        { text: "IoT ingest, 1M writes/s, reads of recent data", bucket: "LSM tree", why: "Write-heavy." },
        { text: "Banking OLTP with many point reads and updates", bucket: "B-tree", why: "Read and update in place." },
        { text: "Event log with TTL expiry", bucket: "LSM tree", why: "Appends and time-window compaction." },
        { text: "Product catalog read 100× more than written", bucket: "B-tree", why: "Read-optimised." }
      ],
      hint: "Writes or reads dominate?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "lsm-tomb",
      title: "Slow reads after deletes",
      instructions: "<p>After deleting 80% of a Cassandra partition's rows, reads of that partition become slow. Why?</p>",
      options: [
        { text: "Deletes corrupt SSTables", why: "They do not." },
        { text: "Reads must step over millions of tombstones until compaction removes them", why: "Correct. Use TTLs or time-bucketed partitions instead." },
        { text: "The Bloom filter is full", why: "Not the cause." }
      ],
      answer: 1,
      hint: "What is a delete in an LSM tree?"
    }
  ],
  quiz: [
    { q: "Where do LSM writes go first?", options: ["The commit log and memtable", "Directly into SSTables at random places", "The Bloom filter"], answer: 0, explain: "Then flushed." },
    { q: "An SSTable is:", options: ["A mutable B-tree page", "An immutable sorted file", "A log record"], answer: 1, explain: "Sorted string table." },
    { q: "What does a Bloom filter answer?", options: ["Definitely not here, or maybe here", "The exact row", "The file size"], answer: 0, explain: "No false negatives." },
    { q: "What does compaction do?", options: ["Merges SSTables, keeping newest versions", "Compresses the WAL", "Builds Bloom filters only"], answer: 0, explain: "Reduces read and space amplification." },
    { q: "Leveled compaction trades:", options: ["Durability for speed", "More write amplification for fewer files per read", "Nothing"], answer: 1, explain: "Read-friendly." },
    { q: "A delete in an LSM tree writes:", options: ["Nothing", "A full page", "A tombstone"], answer: 2, explain: "Removed at compaction." }
  ],
  project: {
    id: "lsm-project",
    title: "Tune a Cassandra cluster",
    kind: "decision",
    instructions: "<p>A Cassandra cluster stores (1) sensor readings with a 30-day TTL, 2M writes/s, and (2) user profiles, read heavily and updated occasionally. Reads of profiles are getting slower, and disks fill unpredictably. Choose compaction strategies and other settings.</p>",
    prompts: [
      { label: "Compaction strategy per table, and why.", rows: 4 },
      { label: "Settings and monitoring.", rows: 3 }
    ],
    checklist: ["Time-window compaction for TTL readings.", "Leveled compaction for profiles.", "Bloom filter tuning.", "Disk headroom.", "Monitoring of SSTables per read and pending compactions."],
    model: "<p>Readings: TimeWindowCompactionStrategy with daily windows and default_time_to_live 30 days, so whole SSTables expire and are dropped without merging. Profiles: LeveledCompactionStrategy to keep SSTables per read near 1–2; bloom_filter_fp_chance 0.01. Keep 30–50% disk free for compaction. Monitor nodetool tablehistograms (SSTables per read), pending compactions and tombstone warnings.</p>",
    hint: "Different tables, different strategies.",
    stretch: ["What would you change for a write-once, read-never audit table?"]
  }
});
