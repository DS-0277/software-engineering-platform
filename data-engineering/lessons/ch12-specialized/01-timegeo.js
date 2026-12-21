// Data Engineering · Chapter 12 · Time-series and geospatial databases
window.LESSONS.push({
  id: "timegeo",
  title: "Time-series and geospatial databases",
  summary: "Store and query measurements over time (chunks, compression, rollups, retention) and data about places (geometries, spatial indexes, distance and containment queries).",
  sections: [
    {
      heading: "The problem",
      html: `<p>A monitoring platform stores every host's CPU reading every second in an ordinary table. After a year it holds 700 GB, the "last 12 months" chart takes minutes, and someone sets a 30-day deletion job to save space, wiping the history the chart needed. Time-series data is huge, append-only and mostly read in aggregate, and it rewards tools built for that shape. Location data has its own shape too: "which drivers are within 2 km?" cannot use an ordinary index.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Time-series databases</b> (TimescaleDB, InfluxDB, Prometheus, QuestDB, ClickHouse, Amazon Timestream) store readings keyed by time and series (host, sensor):</p><ul><li><b>Chunks</b>: data is partitioned by time, so recent chunks stay hot and old ones can be compressed, moved or dropped whole.</li><li><b>Compression</b>: timestamps and slowly changing values compress 10× or more with delta and run-length encoding in columnar form.</li><li><b>Rollups</b> (continuous aggregates, downsampling): pre-computed per-minute or per-hour summaries that charts read instead of raw points.</li><li><b>Retention policies</b>: drop raw data after N days, keeping rollups much longer.</li></ul><p><b>Geospatial databases</b> (PostGIS for PostgreSQL, plus spatial features in MySQL, SQL Server, Oracle, BigQuery GIS, Snowflake, MongoDB) store geometries: points, lines, polygons. They answer distance, containment and intersection questions using <b>spatial indexes</b> (R-trees, GiST) or <b>grid systems</b> such as geohash, S2 and H3.</p><p>In the diorama, make a one-year chart cheap to read and to store.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Time-series writes arrive in time order, so appending to the newest chunk is cheap, and queries usually filter on a recent time range, so chunk pruning skips most data. <b>Cardinality</b> (the number of distinct series: host × metric × label values) is the main scaling limit for some engines: adding a label like user_id can explode it.</p><p>Rollups are an incremental materialization (chapter 10): each refresh aggregates only new time buckets. Order matters when deleting: create the rollup, let it cover the period, then apply retention to raw data.</p><p>Geospatial: coordinates are usually WGS 84 longitude/latitude (SRID 4326). Distance in degrees is meaningless, so use the <code>geography</code> type or project to metres. A spatial index stores bounding boxes, so queries first filter by box (fast) and then check exact geometry. H3 hexagons turn locations into cell ids, which makes aggregation ("orders per hexagon") a plain GROUP BY.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Raw, uncompressed, kept forever: the chart scans 720 GB; storage 720 GB.</li><li>Compressed: 72 GB read and stored.</li><li>Rollups + compression: 0.6 GB read, 72.6 GB stored.</li><li>Rollups + 30-day raw retention: 0.6 GB read, about 61 GB stored, all 12 months on the chart.</li><li>Retention without rollups: 11 months blank.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Bucket events into 10-minute windows, the building block of every rollup.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>TimescaleDB: hypertables, <code>time_bucket</code>, continuous aggregates, compression and retention policies. InfluxDB 3 (columnar, SQL). Prometheus for metrics with PromQL, plus long-term stores (Thanos, Mimir). ClickHouse and Druid for event analytics. PostGIS: <code>ST_DWithin</code>, <code>ST_Contains</code>, <code>ST_Intersects</code>, GiST indexes. Uber's H3 library; BigQuery and Snowflake geography types.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Charts reading raw points</b> over long ranges.</li><li><b>Retention before rollups.</b></li><li><b>High-cardinality labels</b> (user id, request id) on metrics.</li><li><b>Distances in degrees</b> instead of metres.</li><li><b>Spatial queries without a spatial index.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Partition by time and compress old chunks.</li><li>Serve dashboards from rollups.</li><li>Keep raw data short, rollups long.</li><li>Control series cardinality.</li><li>Use geography types or projections, and spatial indexes.</li></ol>`
    }
  ],
  recap: [
    "Time-series data is partitioned into time chunks.",
    "Compression shrinks it 10× or more.",
    "Rollups serve long-range charts cheaply.",
    "Retention drops raw data; build rollups first.",
    "Spatial indexes and grids answer location queries."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "timegeo-points",
      title: "Points per day",
      instructions: "<p>2,000 sensors report 5 metrics every 10 seconds. How many million points a day?</p>",
      unit: "million points",
      answer: 86.4,
      range: [86, 87],
      steps: "Per day, each series sends 86,400 ÷ 10 = 8,640 points. 2,000 × 5 = 10,000 series. 8,640 × 10,000 = 86.4 million.",
      hint: "Series × points per series."
    },
    {
      kind: "scenario",
      type: "order",
      id: "timegeo-retention",
      title: "Safely shrink old data",
      instructions: "<p>Order the steps for reducing storage without losing history.</p>",
      items: ["Create an hourly continuous aggregate", "Backfill it over all existing data", "Point dashboards at the aggregate", "Apply a retention policy to raw data"],
      hint: "Never delete before the replacement exists.",
      explain: "Rollups first, then switch readers, then delete raw data."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "timegeo-near",
      title: "Drivers near a rider",
      instructions: "<p>Find drivers within 2 km of a rider among 50,000 active drivers, many times a second. What works best?</p>",
      options: [
        { text: "A spatial index (GiST or H3 cells) with a distance filter in metres", why: "Correct. Index narrows candidates; exact check follows." },
        { text: "Compute the distance to every driver in application code", why: "50,000 calculations per request." },
        { text: "WHERE lat BETWEEN … AND lon BETWEEN … with two B-tree indexes", why: "Works roughly, but uses only one index well and is a square in degrees." }
      ],
      answer: 0,
      hint: "Index for space."
    }
  ],
  quiz: [
    { q: "What is a continuous aggregate?", options: ["A full scan", "A backup", "An incrementally refreshed rollup"], answer: 2, explain: "Time-bucketed summaries." },
    { q: "Why partition time series by time?", options: ["Prune ranges and drop old chunks cheaply", "To encrypt data", "To join faster"], answer: 0, explain: "Chunks." },
    { q: "What is series cardinality?", options: ["Row count", "The number of distinct series", "Column count"], answer: 1, explain: "Labels multiply it." },
    { q: "Which PostGIS function finds points within a distance?", options: ["ST_Area", "ST_DWithin", "time_bucket"], answer: 1, explain: "Index-assisted." },
    { q: "Why not measure distance in degrees?", options: ["Degrees are illegal", "A degree of longitude varies in metres by latitude", "It is too precise"], answer: 1, explain: "Use geography or projections." },
    { q: "H3 turns locations into:", options: ["Polygons", "Hexagonal cell ids", "Timestamps"], answer: 1, explain: "Easy aggregation." }
  ],
  project: {
    id: "timegeo-project",
    title: "Fleet telemetry store",
    kind: "decision",
    instructions: "<p>10,000 delivery vans send position, speed and fuel every 5 seconds. Needs: live map (last position), 90-day trip replay, 3-year fuel trends, and 'vans in this city zone now'. Design storage, rollups, retention and spatial indexing.</p>",
    prompts: [
      { label: "Tables, chunks, rollups and retention.", rows: 4 },
      { label: "Spatial queries and indexes.", rows: 3 }
    ],
    checklist: ["Raw table chunked by time.", "Latest-position table or cache.", "Rollups for long-term trends.", "Retention matching needs.", "Spatial index or H3 cells."],
    model: "<p>Raw readings in a TimescaleDB hypertable chunked daily, compressed after 3 days, retained 90 days for replay. A last_position table (upsert per van) or Redis geo set for the live map. Continuous aggregates: per van per hour (fuel, distance) kept 3 years; per day kept forever. Zones as PostGIS polygons; last positions as geography points with a GiST index; ST_Contains for zone queries; H3 cell id stored for heatmaps.</p>",
    hint: "Hot, warm and long-term needs differ.",
    stretch: ["How would you handle vans that go offline for hours?"]
  }
});
