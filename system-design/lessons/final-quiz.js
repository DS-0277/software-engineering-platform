/*
 * The System Design final exam. It grows as chapters are added (40+ questions when the course is complete).
 */
window.FINAL_QUIZ = {
  title: 'Final exam',
  summary: 'Questions from every chapter, mixing ideas, scenarios and numbers. You need 70% to pass, and you can retake it as often as you like.',
  questions: [
    { q: 'What is a bottleneck?', options: ['The most expensive part', 'The first part to run out of capacity', 'The newest part', 'The part with the most code'], answer: 1, explain: 'It limits the whole system; fixing it moves the limit elsewhere.' },
    { q: 'A chat app has 10 million daily users sending 30 messages each. Roughly how many messages per second on average?', options: ['30', '300', '3,000', '30,000'], answer: 2, explain: '3 × 10⁸ per day ÷ 10⁵ seconds ≈ 3,000 per second.' },
    { q: 'Why keep servers around 50-70% busy at peak?', options: ['Waiting time explodes as utilisation nears 100%', 'Servers break at 71%', 'It is cheaper', 'To confuse attackers'], answer: 0, explain: 'Queueing delay grows like u ÷ (1 − u).' },
    { q: 'An API serves 1,000 requests per second, each taking 200 ms. How many are in flight on average?', options: ['5', '200', '1,000', '5,000'], answer: 1, explain: 'Little\'s law: 1,000 × 0.2 = 200.' },
    { q: 'Three parts in series are 99.9%, 99.9% and 99.99% available. The path is about…', options: ['99.99%', '99.9%', '99.79%', '97%'], answer: 2, explain: 'Multiply: ≈ 0.9979.' },
    { q: 'Which usually buys more nines most cheaply?', options: ['Faster recovery (automatic failover)', 'Never deploying', 'Bigger logos', 'Longer timeouts'], answer: 0, explain: 'Availability ≈ MTBF ÷ (MTBF + MTTR).' },
    { q: 'A user is 100 ms (round trip) from the server. A first HTTPS request with TLS 1.3 needs at least about…', options: ['100 ms', '300 ms', '30 ms', '1 second'], answer: 1, explain: 'TCP, TLS and the request: three round trips.' },
    { q: 'Before migrating a record with a 24-hour TTL, you should…', options: ['Lower the TTL a day or more in advance', 'Raise it', 'Delete the record', 'Nothing'], answer: 0, explain: 'So caches pick up the short TTL before the switch.' },
    { q: 'A CDN\'s hit ratio is 30% and URLs carry tracking parameters. The likely fix is…', options: ['Remove those parameters from the cache key', 'A bigger origin', 'A lower TTL', 'Turn off TLS'], answer: 0, explain: 'Each variation is cached separately otherwise.' },
    { q: 'A reverse proxy works on behalf of…', options: ['Your servers', 'The users', 'The DNS root', 'The browser'], answer: 0, explain: 'Load balancers, gateways and CDN edges are reverse proxies.' },
    { q: 'Light in fibre covers roughly how far per millisecond?', options: ['2 km', '200 km', '20,000 km', '300 km'], answer: 1, explain: 'About two-thirds of light speed in a vacuum.' },
    { q: 'Why make web servers stateless?', options: ['So any copy can serve any request, enabling scale-out, failover and scale-in', 'To remove the database', 'To avoid TLS', 'To use less memory'], answer: 0, explain: 'Sessions go to a shared store or tokens.' },
    { q: 'Requests vary from 5 ms to 5 s. Which balancing algorithm fits?', options: ['Least outstanding requests', 'Plain round robin', 'Hashing by IP', 'Alphabetical'], answer: 0, explain: 'It adapts to current load.' },
    { q: 'Every server\'s health check calls the database. The database pauses for 3 s. Risk?', options: ['All servers are ejected at once', 'Nothing', 'Faster recovery', 'DNS fails'], answer: 0, explain: 'Keep checks local; fail open.' },
    { q: 'Workers wait on an external API with CPU at 10% while the queue grows. Scale on…', options: ['Queue length or oldest job age', 'CPU', 'Disk', 'Memory'], answer: 0, explain: 'Scale on the real bottleneck signal.' },
    { q: 'A token bucket of capacity 20 refilling 5/s allows…', options: ['Bursts up to 20, about 5 per second on average', 'Exactly 5 per second, never bursts', '20 per second', '100 per second'], answer: 0, explain: 'Capacity = burst; rate = average.' },
    { q: 'A cache hit ratio goes from 90% to 99%. How much does database read load change?', options: ['It falls to a tenth', 'It falls by 9%', 'No change', 'It doubles'], answer: 0, explain: 'Misses go from 10% to 1% of reads: one tenth of the load.' },
    { q: 'With cache-aside, after updating the database the app should usually…', options: ['Delete the cached key', 'Leave the cache alone', 'Flush the whole cache', 'Restart the cache'], answer: 0, explain: 'Delete, then let the next read load the fresh value.' },
    { q: 'Write-behind caching is a poor fit for…', options: ['Payments', 'View counters', 'Like counts', 'Analytics events'], answer: 0, explain: 'Unflushed writes are lost if the cache dies.' },
    { q: 'Going from 4 to 5 cache nodes with consistent hashing moves roughly…', options: ['1/5 of keys', 'All keys', 'Most keys', 'No keys'], answer: 0, explain: 'Only the arc the new node takes over moves.' },
    { q: 'A popular key expires and 5,000 requests hit the database at once. The best first fix is…', options: ['Request coalescing (one loader per key)', 'A bigger TTL on every key', 'Turning the cache off', 'More app servers'], answer: 0, explain: 'Let one request load; others wait for its result.' },
    { q: 'Profile photos uploaded by users should be stored in…', options: ['Object storage, served through a CDN', 'A relational table', 'A search index', 'A time-series store'], answer: 0, explain: 'Cheap, unlimited, built for large files.' },
    { q: 'A user saves a change and the next page shows the old value. The likely cause is…', options: ['Reading from a lagging follower', 'A DNS failure', 'Too many indexes', 'A CDN outage'], answer: 0, explain: 'Replication lag breaks read-your-writes.' },
    { q: 'With N = 3, which settings guarantee fresh reads?', options: ['W = 2, R = 2', 'W = 1, R = 1', 'W = 1, R = 2', 'W = 2, R = 1'], answer: 0, explain: 'W + R must exceed N.' },
    { q: 'Sharding a messages table by created date tends to…', options: ['Put all new writes on one shard', 'Spread writes evenly', 'Make chats load from one shard', 'Remove the need for replicas'], answer: 0, explain: 'Sequential keys create a hot spot.' },
    { q: 'During a network partition, a seat-booking system should usually choose…', options: ['Consistency (refuse if unsure)', 'Availability (always answer)', 'Neither', 'Both'], answer: 0, explain: 'Double-booking is worse than an error.' },
    { q: 'The outbox pattern solves…', options: ['Updating the database and publishing an event atomically', 'Slow DNS', 'Large images', 'Hot keys'], answer: 0, explain: 'Event written in the same local transaction.' },
    { q: 'Sending a receipt email belongs…', options: ['In a background queue', 'Inside the checkout request', 'In the CDN', 'In DNS'], answer: 0, explain: 'The user does not wait for it.' },
    { q: 'Pub/sub differs from a work queue because each message goes to…', options: ['Every subscriber', 'One worker', 'No one', 'The database'], answer: 0, explain: 'Fan-out.' },
    { q: 'In an event log, ordering is guaranteed…', options: ['Within one partition', 'Across the whole topic', 'Never', 'Only after replay'], answer: 0, explain: 'Key related events together.' },
    { q: 'A client retries a payment after a timeout. What prevents a double charge?', options: ['An idempotency key sent with every attempt', 'A longer timeout', 'More servers', 'A CDN'], answer: 0, explain: 'The server returns the stored result.' },
    { q: 'A message that fails every time should end up…', options: ['In a dead-letter queue after a few attempts', 'Retried forever', 'Silently deleted', 'At the front of the queue'], answer: 0, explain: 'With an alert and a redrive tool.' },
    { q: 'In CQRS, read models are usually…', options: ['Eventually consistent with the write side', 'Strongly consistent', 'The source of truth', 'Never updated'], answer: 0, explain: 'They follow events.' }
  ]
};
