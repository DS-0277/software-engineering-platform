/*
 * Which picture or widget appears where in the System Design course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: Foundations of System Design
  w('what-is-system-design', 'Watch an app grow', 'growth-story', 'One photo app, from 100 users to 100 million', 'Step through the growth. At each size, watch which part becomes the bottleneck.');
  w('design-process', 'Watch the loop on one example', 'process-story', 'The design method on a parking app', 'Each step of the method adds to, or changes, the design.');
  w('requirements-scale', 'Sort the requirements', 'req-sorter', 'Sort a photo app\'s requirements');
  w('estimation', 'Latency numbers to feel', 'latency-walk', 'If one nanosecond took one second', 'Step through the operations. Each badge is how long it would feel if computers ran at human speed.');
  w('estimation', 'Storage and bandwidth', 'estimator', 'Back-of-the-envelope calculator', 'Move the sliders. The numbers update as you go.');
  w('latency-throughput', 'Percentiles and the long tail', 'latency-histogram', 'A latency histogram, filling live', 'Each bar counts requests of that duration. Switch the traffic pattern and watch the tail.');
  w('latency-throughput', 'Why latency explodes near capacity', 'queue-lab', 'Fill a server up (3D)', 'Raise the traffic step by step. Click a server to break it.');
  w('scalability', 'Why the curve bends', 'scale-curve', 'Ideal and real scaling', 'Each slider adds one reason real systems stop scaling linearly.');
  w('availability', 'Nines in minutes', 'nines-downtime', 'How much downtime is allowed?');
  w('availability', 'Series and parallel', 'chain-builder', 'Build a request path', 'Add parts in series, and run copies side by side, to see the availability of the whole path.');
  w('sd-canvas', 'The building blocks', 'blocks-story', 'The building blocks of system design', 'Step through the blocks, grouped by where they sit.');

  // Chapter 2: The Request Path
  w('request-life', 'Follow one request', 'request-story', 'One request from Berlin to Virginia', 'Step through each hop. The strip adds up the milliseconds.');
  w('dns', 'Watch a lookup', 'dns-story', 'A DNS lookup, cold and warm', 'Step through who answers, and what gets cached where.');
  w('cdn', 'Edges around the world', 'cdn-story', 'Edges, misses and an origin shield', 'Step through cold edges, warm edges, a new file, and the shield.');
  w('proxies', 'Explore the chain', 'proxy-chain', 'What each layer does', 'Click a layer.');
  w('geography', 'Pick two places', 'rtt-picker', 'Round trips between two places', 'Pick a user location and a server location.');

  // Chapter 3: Scaling the Service Tier
  w('vertical-horizontal', 'Compare the curves', 'scale-cost', 'One bigger machine or many standard ones', 'Move the load. Watch the cost of each option, and where the bigger machine runs out.');
  w('stateless-sessions', 'Watch sticky sessions fail', 'session-story', 'A deploy, with and without a session store', 'Step through the same deploy twice.');
  w('load-balancing', 'Try the algorithms', 'lb-story', 'Four balancing algorithms, one slow server', 'Step through each algorithm with the same traffic.');
  w('load-balancing', 'Try the algorithms', 'lb-sim', 'Live balancing simulation', 'Pick an algorithm, make a server slow, mix in heavy requests, and watch the queues.');
  w('health-checks', 'Watch a server fail', 'health-story', 'Crashes, zombies, deploys and a database blip', 'Step through how health checks react to each kind of failure.');
  w('autoscaling', 'Tune an autoscaler', 'autoscale-sim', 'One day of traffic', 'Tune the autoscaler. Try to reach zero overloaded minutes at the lowest cost.');
  w('rate-limiting', 'Watch a token bucket', 'token-bucket', 'A token bucket in action', 'Send bursts and watch the bucket drain and refill. Below, four algorithms judge the same traffic.');
  // Chapter 4: Caching
  w('cache-layers', 'A cache at every layer', 'cache-layers-story', 'Six layers that can answer', 'Step through a request that is answered earlier and earlier on its way to the database.');
  w('cache-patterns', 'Step through each pattern', 'pattern-story', 'Cache-aside, read-through, write-through, write-behind, refresh-ahead', 'Watch who talks to whom on a read and on a write.');
  w('hit-rate', 'Simulate a cache', 'cache-sim', 'A live cache simulator', 'Change the size, the eviction policy and how skewed the traffic is. Popularity shifts every 10,000 requests.');
  w('invalidation', 'Watch the race', 'race-story', 'How a correct cache serves a stale price', 'Step through the race, then two fixes.');
  w('distributed-cache', 'Consistent hashing on a ring', 'ring-story', 'Add a node, lose a node', 'See how few keys move on a ring, and how many move with hash mod N.');
  w('cache-failures', 'Flush the cache at peak', 'stampede-sim', 'Database load after a flush', 'Turn on the defences one by one and watch the database survive.');
  // Chapter 5: Data at Scale
  w('choosing-storage', 'The families', 'storage-picker', 'Storage picker', 'Answer four questions about your data and watch the shortlist change.');
  w('indexes-tradeoffs', 'Feel the trade-off', 'index-tradeoff', 'Indexes against the read/write mix', 'Move the mix and the index count. The green mark shows the best count for this mix.');
  w('replication', 'Explore replication', 'replication-story', 'A leader and followers in three regions', 'Step through a write spreading, lag, a broken read-your-writes, a partition and a failover.');
  w('quorums', 'Try N, W and R', 'quorum-lab', 'Quorum lab', 'Set N, W and R, then take replicas down.');
  w('sharding', 'Explore shards', 'shard-story', 'Choosing a shard key', 'Step through three shard keys for a chat app, and one celebrity chat.');
  w('rebalancing', 'Watch partitions move', 'rebalance-story', 'Adding a node three ways', 'Count how much data moves with fixed partitions, naive hashing and splitting.');
  w('cap-consistency', 'Cut the network', 'cap-story', 'Two regions, one seat, one broken link', 'Step through what Alice and Bob see when the system chooses availability or consistency.');
  w('sagas', 'Watch a saga roll back', 'saga-story', 'An order saga with a failing step', 'Step through the saga, the failure and the compensations.');
  // Chapter 6: Asynchronous Processing and Event Streaming
  w('message-queues', 'See a queue absorb a spike', 'queue-story', 'A queue during a flash sale', 'Step through a spike, a crashed worker and autoscaling on queue age.');
  w('message-queues', 'Size the workers', 'queue-drain', 'Worker sizing lab', 'Choose the number of workers and their speed. Watch the queue over a day with a lunch rush.');
  w('pub-sub', 'Watch events fan out', 'pubsub-story', 'One event, many subscribers', 'Step through fan-out, a new subscriber, a slow subscriber and a filter.');
  w('event-logs', 'Partitions and consumer groups', 'partition-story', 'Partitions, a consumer group and replay', 'Step through keys, a rebalance, lost ordering and a replay from offset 0.');
  w('idempotency', 'Watch a duplicate charge', 'idempotency-story', 'A retry that charges twice, then the fix', 'Step through the lost reply and the idempotency key.');
  w('backpressure-dlq', 'Poison messages', 'poison-sim', 'One bad message in an ordered queue', 'Inject a poison message, then turn on a retry limit and a dead-letter queue.');
  w('event-sourcing', 'Rebuild state from events', 'eventsourcing-story', 'Events, state and read models', 'Step through appending, replaying, a lagging read model and a new projection.');
  w('batch-stream', 'Freshness against cost and complexity', 'freshness-slider', 'From daily batch to streaming', 'Slide from batch to streaming and compare.');
  // Chapter 7: Reliability and Resilience
  w('how-systems-fail', 'Watch a cascade', 'cascade-story', 'How one slow query took down checkout', 'Step through a cascading failure, then what would have stopped it.');
  w('redundancy', 'Find the single points of failure', 'spof-finder', 'Spot the SPOFs', 'Click every single point of failure, then check.');
  w('timeouts-retries', 'Retry storms', 'retry-storm', 'A 30-second outage, four retry policies', 'Switch between policies and watch the load on the dependency and how fast it recovers.');
  w('circuit-breakers', 'Watch the breaker work', 'breaker-story', 'Closed, open, half-open', 'Step through a breaker protecting a product page.');
  w('load-shedding', 'Shed load, keep goodput', 'shed-chart', 'Goodput under overload', 'Raise the load past capacity, then turn on shedding and priorities.');
  w('consensus', 'Watch an election', 'raft-story', 'A five-node consensus cluster', 'Step through a leader failure, an election, a network split and fencing.');
  w('disaster-recovery', 'Lose a region', 'dr-story', 'Region A goes dark', 'Step through how each recovery strategy copes.');
  w('chaos-engineering', 'Run a chaos panel', 'chaos-panel', 'Chaos panel', 'Choose defences and failures to inject. Which experiments keep the steady state?');
  // Chapter 8: Observability and Operations
  w('logs-metrics-traces', 'One incident, three views', 'signals-incident', 'The same incident through each signal', 'Switch between metrics, a trace and logs.');
  w('tracing', 'Watch a trace build', 'trace-story', 'A checkout trace, span by span', 'Step through the request and watch the waterfall grow.');
  w('slos-alerts', 'Tune burn-rate alerts', 'burn-chart', 'Error budget burn', 'Pick an incident, then tune the page threshold and window.');
  w('deployment', 'Run a canary', 'canary-story', 'A canary release', 'Step through 1%, 10%, an automatic rollback and a clean release.');
  w('capacity-planning', 'Forecast when you run out', 'capacity-planner', 'Capacity planner', 'Set growth, capacity, headroom and lead time.');
  w('cost-aware', 'Where the money goes', 'cost-dashboard', 'A monthly cloud bill', 'Change the design choices and watch the bill, the cost per order and the SLO.');
  // Chapter 9: Case Studies I
  w('url-shortener', 'High-level design', 'url-story', 'A URL shortener, request by request', 'Step through creating a link, cached and uncached redirects, a viral link and a database outage.');
  w('url-shortener', 'Bottlenecks, failures and 10x', 'url-lab', 'Redirect traffic lab', 'Raise the traffic, then break the cache and watch the database.');
  w('rate-limiter-service', 'High-level design', 'rl-gateways-story', 'Counting across many gateways', 'Step through local counting, a shared store, the hybrid and a store outage.');
  w('news-feed', 'Fan-out on write or on read?', 'feed-story', 'Fan-out and the celebrity problem', 'Step through push, a feed read, a celebrity post and the hybrid.');
  w('chat', 'Connections and routing', 'chat-story', 'A message from Alice to Bob', 'Step through connections, sending, routing, offline delivery and a gateway crash.');
  w('notifications', 'High-level design', 'notify-story', 'The notification pipeline', 'Step through accepting, queueing, sending, provider failover and a bulk campaign.');
  w('typeahead', 'Estimates', 'typeahead-sim', 'Keystrokes to server load', 'Change the traffic, debounce and edge caching. How many servers do you need?');
  w('web-crawler', 'The crawl loop', 'crawler-story', 'One turn of the crawl loop', 'Step through scheduling, fetching, storing, parsing and enqueueing.');
  // Chapter 10: Case Studies II
  w('video-streaming', 'Adaptive bitrate and the CDN', 'video-story', 'From upload to a viewer on a train', 'Step through uploading, transcoding, edge delivery, adaptive quality and a long-tail miss.');
  w('ride-sharing', 'Finding nearby drivers', 'ride-story', 'Cars, cells and a match', 'Step through location updates, a nearby search, claiming a car and a node restart.');
  w('payment-system', 'Idempotency and the state machine', 'payment-story', 'One charge, safely', 'Step through recording the intent, a timeout, a safe retry, the ledger and reconciliation.');
  w('ticket-booking', 'Waiting room, holds and atomic claims', 'ticket-model', 'One million fans, fifty thousand seats', 'Set the admission rate and hold length. Watch the seat database and the sales curve.');
  w('collab-editor', 'Making concurrent edits converge', 'collab-anim', 'Two people, one line', 'Step through concurrent edits with and without transformation.');
  w('metrics-platform', 'Downsampling, retention and queries', 'retention-calc', 'Retention calculator', 'Choose how long to keep each resolution and see the storage.');
  w('kv-store', 'Quorums and conflicts', 'kv-ring-story', 'A six-node ring', 'Step through routing, a quorum write, a node failure, gossip and a repairing read.');
  w('llm-assistant', 'Estimates', 'gpu-queue', 'GPU capacity and queue time', 'Change traffic, servers, answer length and model routing.');
  // Chapter 11: Interview Prep
  w('interview-framework', 'The 45-minute plan', 'interview-story', 'A news feed design, minute by minute', 'Step through the six phases and watch the design grow.');
  w('clarify-estimate', 'Estimation drills', 'estimate-drill', 'Estimation drill machine', 'Sixty seconds per drill. Say your answer, then reveal the worked one.');
  w('building-blocks', 'The block library', 'block-library', 'Building-block library', 'Search or filter by category.');
  w('tradeoffs-talk', 'Answering "what if this fails?"', 'failure-cards', 'Failure drill cards', 'Answer each question out loud, then reveal the model answer.');
  w('sd-mocks', 'Run the clock', 'mock-timer', 'Mock interview timer', 'Start the clock and follow the phase prompts.');
  // Chapter 12: Capstones
  w('capstone-photos', 'Design walkthrough', 'photo-world', 'A photo app on two continents', 'Step through an upload, a feed, a European user and a failure drill.');
  w('capstone-game', 'Design walkthrough', 'game-story', 'From queue to match result', 'Step through matchmaking, the game loop, results and a server crash.');
  w('capstone-iot', 'Design walkthrough', 'iot-story', 'Sensors, rules and commands', 'Step through connecting, ingesting, an alert and a command to an offline device.');
  w('capstone-bank', 'Design walkthrough', 'bank-story', 'One transfer, safely', 'Step through authentication, the atomic ledger write, outbox events and a zone failure.');
})();
