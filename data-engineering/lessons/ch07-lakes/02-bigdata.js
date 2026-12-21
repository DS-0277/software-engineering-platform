// Data Engineering · Chapter 7 · Big Data and distributed processing
window.LESSONS.push({
  id: "bigdata",
  title: "Big Data and distributed processing",
  summary: "What makes data 'big' (the 5 Vs), how Hadoop's HDFS and MapReduce spread storage and work over many machines, and why Spark and cloud engines replaced most of it.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company's web logs grow to 50 TB a month. One server reads a disk at a few hundred MB a second, so scanning a month takes days, and no single disk is that big. Buying a bigger machine stops working at some point. The alternative is to spread the data and the work over many ordinary machines. That is what "Big Data" engineering is about.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Data is "big" when one machine cannot store or process it in the time you need. The classic description is the <b>5 Vs</b>:</p><ul><li><b>Volume</b>: terabytes to petabytes.</li><li><b>Velocity</b>: arriving fast, often as streams.</li><li><b>Variety</b>: tables, JSON, logs, images, audio.</li><li><b>Veracity</b>: uncertain quality and trust.</li><li><b>Value</b>: worth the cost of collecting and processing.</li></ul><p><b>Apache Hadoop</b> (2006) made distributed processing practical:</p><ul><li><b>HDFS</b> splits each file into large <b>blocks</b> (128 MB by default) and stores each block on several machines (<b>replication factor 3</b>), so one dead machine loses nothing.</li><li><b>MapReduce</b> sends the code to the machines that hold the blocks (<b>data locality</b>). <b>Map</b> tasks process their local blocks; a <b>shuffle</b> groups results by key; <b>reduce</b> tasks combine them.</li><li><b>YARN</b> schedules tasks across the cluster.</li></ul><p>In the diorama, choose the replication factor and where the counting runs, then kill a node.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>MapReduce wrote every intermediate result to disk, so multi-step jobs were slow. <b>Apache Spark</b> (2014) keeps data in memory between steps, plans whole jobs as DAGs, and offers DataFrames and SQL. It became the default engine for big batch and streaming work.</p><p>The cloud then separated storage from compute: data lives in object storage (S3, ADLS, GCS) instead of HDFS, and clusters start for a job and stop afterwards. Data locality matters less on fast cloud networks; columnar formats and pruning matter more. Hadoop clusters still run in many enterprises, but new platforms mostly use Spark, Flink, Trino or cloud warehouses on object storage.</p><p>Big Data is not a separate world: everything in this course (file formats, partitioning, shuffles, warehouses) is how big data is handled today.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>A 1 GB file in 8 blocks on 4 nodes; disks and network both move 100 MB/s.</p><ul><li>Copy everything to one server: 1,024 MB over the network, then 1,024 MB from disk: about 20 s.</li><li>Count on the nodes: each node reads 2 blocks (256 MB) in parallel: about 2.6 s, and only counts cross the network.</li><li>Node 2 dies with 1 copy: 2 blocks are lost. With 3 copies: nothing is lost; the replicas' nodes do the extra work (about 5.1 s).</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A GROUP BY is MapReduce in one line: map rows to keys, shuffle by key, reduce each group. Count readings per device and find the highest.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Hadoop</b> (HDFS, YARN, MapReduce), <b>Hive</b> (SQL on Hadoop), <b>HBase</b>; <b>Apache Spark</b> on Databricks, Amazon EMR, Google Dataproc, Azure HDInsight and Synapse; <b>Trino</b>/<b>Presto</b> for interactive SQL; <b>Flink</b> for streams; cloud warehouses (BigQuery, Snowflake, Redshift) for SQL at scale with no cluster to run.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Using a cluster for small data</b>: DuckDB or Postgres on one machine is often faster for under a few hundred GB.</li><li><b>Replication factor 1</b> for important data.</li><li><b>Moving data to compute</b> at large scale.</li><li><b>Millions of tiny files</b>, which overload the HDFS NameNode and slow every engine.</li><li><b>Running Hadoop clusters</b> when a managed service would do.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Check whether the data is really big before building a cluster.</li><li>Store data in columnar formats in object storage.</li><li>Use Spark or a cloud warehouse for large batch work.</li><li>Keep replicas (or rely on cloud storage durability).</li><li>Size files in the hundreds of MB, not KB.</li></ol>`
    }
  ],
  recap: [
    "The 5 Vs: volume, velocity, variety, veracity, value.",
    "HDFS splits files into replicated blocks across machines.",
    "MapReduce: map near the data, shuffle by key, reduce.",
    "Spark keeps data in memory and replaced most MapReduce.",
    "Cloud platforms store data in object storage and scale compute separately."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "bigdata-scan",
      title: "Scan time on a cluster",
      instructions: "<p>A 100 TB dataset is spread evenly over 200 nodes. Each node reads 500 MB/s. About how many seconds does a full scan take, if all nodes work in parallel? (1 TB = 1,000,000 MB.)</p>",
      unit: "seconds",
      answer: 1000,
      range: [950, 1050],
      steps: "Each node holds 0.5 TB = 500,000 MB. 500,000 ÷ 500 = 1,000 s, about 17 minutes. One node alone would take 200,000 s (2.3 days).",
      hint: "Work per node ÷ speed per node."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "bigdata-v",
      title: "Name the V",
      instructions: "<p>Match each challenge to its V.</p>",
      buckets: ["Volume", "Velocity", "Variety", "Veracity"],
      items: [
        { text: "3 PB of historical logs", bucket: "Volume", why: "Sheer size." },
        { text: "200,000 sensor readings per second", bucket: "Velocity", why: "Speed of arrival." },
        { text: "Tables, PDFs, images and voice notes", bucket: "Variety", why: "Many formats." },
        { text: "Sensors that sometimes report impossible values", bucket: "Veracity", why: "Trust in the data." }
      ],
      hint: "Size, speed, shape or trust?"
    },
    {
      kind: "scenario",
      type: "order",
      id: "bigdata-mr",
      title: "A MapReduce job",
      instructions: "<p>Order the steps of a word count.</p>",
      items: ["Split the input into blocks", "Map tasks emit (word, 1) from local blocks", "Shuffle groups pairs by word", "Reduce tasks sum the counts per word"],
      hint: "Split, map, shuffle, reduce.",
      explain: "The classic MapReduce flow."
    }
  ],
  quiz: [
    { q: "Why does HDFS keep 3 copies of each block?", options: ["To make files bigger", "For encryption", "So a machine failure loses no data"], answer: 2, explain: "Machines fail often at scale." },
    { q: "What is data locality?", options: ["Storing data in one country", "Local variables", "Running tasks on the machines that hold the data"], answer: 2, explain: "Move code, not data." },
    { q: "Why did Spark replace much of MapReduce?", options: ["It keeps intermediate data in memory and plans whole jobs", "It has no API", "It needs no cluster"], answer: 0, explain: "Much faster for multi-step work." },
    { q: "Which V is about trust in the data?", options: ["Velocity", "Volume", "Veracity"], answer: 2, explain: "Quality and uncertainty." },
    { q: "Where do cloud platforms usually keep big data now?", options: ["Object storage such as S3", "Only HDFS", "Laptops"], answer: 0, explain: "Storage separate from compute." },
    { q: "When is a cluster the wrong choice?", options: ["Always", "When the data fits comfortably on one machine", "Never"], answer: 1, explain: "Single-node engines are simpler and often faster." }
  ],
  project: {
    id: "bigdata-project",
    title: "Modernise a Hadoop cluster",
    kind: "decision",
    instructions: "<p>A bank runs a 120-node on-premise Hadoop cluster with 2 PB in HDFS, Hive SQL jobs, and old MapReduce code. Hardware is due for renewal. Plan what to move to and how.</p>",
    prompts: [
      { label: "Target storage, formats and engines.", rows: 4 },
      { label: "Migration steps and risks.", rows: 4 }
    ],
    checklist: ["Data moves to object storage in columnar formats.", "Hive tables become Iceberg or Delta tables.", "MapReduce jobs are rewritten in Spark or SQL.", "Migration runs in phases with checks.", "Security and compliance are covered."],
    model: "<p>Move storage to object storage (cloud or on-premise S3-compatible), converting Hive tables to Iceberg in Parquet. Run Spark on Kubernetes or a managed service for batch, and Trino or a warehouse engine for SQL. Migrate in phases: copy data with DistCp, validate row counts and checksums, run old and new jobs in parallel and compare outputs, then switch consumers table by table. Rewrite MapReduce jobs as Spark SQL. Keep encryption, access policies (Ranger to the catalog's policies) and audit logs in place throughout.</p>",
    hint: "Storage, tables, engines, then jobs.",
    stretch: ["How would you prove the new outputs match the old ones?"]
  }
});
