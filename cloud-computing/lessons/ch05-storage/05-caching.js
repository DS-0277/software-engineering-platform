// Cloud Computing · Chapter 5 · Managed caches
window.LESSONS.push({
  id: "caching",
  title: "Managed caches",
  summary: "Put an in-memory cache in front of a database, choose TTLs and invalidation, and survive a cold cache.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A shop’s product pages read the same rows from the database thousands of times a second. The database is getting slow and expensive. Most of these reads return data that changes only a few times a day.</p><p>A <b>cache</b> keeps recent answers in memory, which is much faster than disk-based databases. Managed services run Redis-compatible or Memcached caches for you.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The most common pattern is <b>cache-aside</b>: the app checks the cache first; on a <b>hit</b> it returns the value; on a <b>miss</b> it reads the database, stores the result in the cache with a <b>time to live (TTL)</b>, and returns it.</p><p>Database load is total reads × miss rate. At 10,000 reads per second and a 95% hit rate, only 500 reach the database. At 80% hits it would be 2,000, four times as many.</p><p><strong>Database reads/s</strong> · Multiply reads by the miss fraction.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Redis keeps data in RAM and offers more than key-value: lists, sorted sets (great for leaderboards), counters, expirations and pub/sub. Managed versions replicate to a standby in another zone and can shard data across nodes. Valkey is an open-source fork of Redis now offered by several providers.</p><p>When memory fills, an <b>eviction policy</b> such as least-recently-used (LRU) removes old keys. Invalidation is the hard part: when data changes you can delete the key (the next read refills it), update it (write-through) or simply wait for the TTL.</p><p>A <b>cache stampede</b> happens when a popular key expires and thousands of requests miss at once, all hitting the database. Defenses include adding random jitter to TTLs, letting only one request refill a key (request coalescing or a lock), and serving the slightly stale value while refreshing.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Find the hottest, most repeated reads</li><li>Choose keys and TTLs for each</li><li>Decide how changes invalidate cached values</li><li>Test with an empty cache at peak load</li></ol><p>Treat the cache as a performance layer, not a source of truth. The system must survive a restart with an empty cache, perhaps slower but correct.</p><p>Further reading online · <a href="https://aws.amazon.com/caching/best-practices/" target="_blank" rel="noopener">AWS · Caching best practices</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Managed in-memory caches.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Redis / Valkey compatible</td><td>ElastiCache (Valkey, Redis OSS), MemoryDB</td><td>Azure Cache for Redis, Azure Managed Redis</td><td>Memorystore for Valkey / Redis</td></tr><tr><td>Memcached</td><td>ElastiCache for Memcached</td><td>—</td><td>Memorystore for Memcached</td></tr><tr><td>HTTP response caching</td><td>CloudFront</td><td>Front Door</td><td>Cloud CDN</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Caching without a TTL.</b> Stale data lives forever. Always set an expiry.</li><li><b>Treating the cache as the database.</b> Caches can be flushed or evicted. Keep the real data elsewhere.</li><li><b>Same TTL for every key.</b> Popular keys expire together and stampede the database. Add jitter.</li><li><b>Caching per-user secrets under guessable keys.</b> Keep sensitive data out of shared caches or scope keys and access carefully.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Start with cache-aside and modest TTLs; measure hit rate.</li><li>Add TTL jitter and request coalescing for hot keys.</li><li>Run the cache across zones and size memory with headroom.</li><li>Load test with a cold cache.</li></ol>`
    }
  ],
  recap: [
    "Cache-aside: check the cache, fall back to the database on a miss, then store the result.",
    "Database load equals reads × miss rate.",
    "Every cached value needs a TTL or an invalidation path.",
    "Plan for stampedes and cold caches."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "caching-math",
      title: "Find database load",
      instructions: `<p>10,000 reads per second arrive and 95% hit the cache. How many reads per second reach the database?</p>`,
      unit: "reads/s",
      answer: 500,
      range: [499.99, 500.01],
      steps: "10,000 × 5 ÷ 100 = 500.",
      hint: "Multiply reads by the miss percentage."
    },
    {
      kind: "scenario",
      type: "order",
      id: "caching-order",
      title: "Cache-aside read",
      instructions: "<p>Order the steps of a cache-aside read on a miss.</p>",
      items: [
        "Look up the key in the cache",
        "Read the row from the database",
        "Store the value in the cache with a TTL",
        "Return the value to the user"
      ],
      hint: "Always check the cache first.",
      explain: "Cache → database → store → return."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "caching-stampede",
      title: "Stop a stampede",
      instructions: `<p>Every hour at :00 the database spikes as popular keys expire together. Best first fix?</p>`,
      options: [
        {
          text: "Add random jitter to TTLs and let one request refill each key",
          why: "Correct. Spreads expiries and prevents thundering herds."
        },
        {
          text: "Remove the cache",
          why: "The database would get every read."
        },
        {
          text: "Set TTLs to exactly one hour for all keys",
          why: "That is the cause."
        }
      ],
      answer: 0,
      hint: "Why do keys expire together?"
    }
  ],
  quiz: [
    {
      q: "In cache-aside, what happens on a miss?",
      options: [
        "The app reads the database and fills the cache",
        "The request fails",
        "The cache asks the user"
      ],
      answer: 0,
      explain: "Misses refill the cache."
    },
    {
      q: "At 1,000 reads/s and 90% hits, how many reach the database?",
      options: ["10", "100", "900"],
      answer: 1,
      explain: "10% of 1,000."
    },
    {
      q: "What is a cache stampede?",
      options: ["Many requests missing at once and hitting the database", "A full disk", "A DNS attack"],
      answer: 0,
      explain: "Usually after a hot key expires."
    },
    {
      q: "What does LRU eviction remove?",
      options: ["Least recently used keys", "Newest keys", "All keys"],
      answer: 0,
      explain: "It frees memory from cold data."
    },
    {
      q: "Why must the system survive an empty cache?",
      options: ["Caches can restart or be flushed", "Caches never empty", "It is required by DNS"],
      answer: 0,
      explain: "The cache is not the source of truth."
    },
    {
      q: "Which Redis structure suits a leaderboard?",
      options: ["Sorted set", "Plain string only", "Bitmap of IPs"],
      answer: 0,
      explain: "Sorted sets keep members ordered by score."
    },
    {
      q: "What is Valkey?",
      options: ["An open-source fork of Redis", "A CDN", "A database backup tool"],
      answer: 0,
      explain: "Several providers offer managed Valkey."
    }
  ],
  project: {
    id: "caching-project",
    title: "Speed up product pages",
    kind: "decision",
    instructions: `<p>A shop’s database runs at 85% CPU from product page reads (20,000 reads/s). Prices change a few times a day; stock counts change every few seconds.</p>`,
    prompts: [
      {
        label: "What would you cache, with what TTLs and invalidation?",
        rows: 4
      },
      {
        label: "How would you test it safely?",
        rows: 3
      }
    ],
    checklist: [
      "I separated slow-changing and fast-changing data.",
      "I chose TTLs and invalidation.",
      "I tested a cold cache and stampedes."
    ],
    model: `<p>Cache product details and prices with cache-aside, a 10-minute TTL with jitter and explicit deletion when a price changes. Do not cache exact stock counts for long; cache them for 2–5 seconds or show “in stock / low stock” bands, and always check stock on the primary at checkout. At a 95% hit rate the database sees about 1,000 reads/s. Test by flushing the cache at peak in staging and confirming request coalescing keeps the database healthy.</p>`,
    hint: "Not all fields change at the same speed.",
    stretch: ["How would you warm the cache before a big sale?"]
  }
});
