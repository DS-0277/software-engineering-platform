// Cloud Computing · Chapter 4 · DNS, load balancing and CDNs
window.LESSONS.push({
  id: "edge",
  title: "DNS, load balancing and CDNs",
  summary: "Reduce pressure on an origin by serving reusable content near readers.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A DNS resolver looks up the hostname. A content delivery network (CDN) can answer at a nearby edge. On a miss, the edge fetches the object from an origin, often behind a load balancer. A cache key decides which requests may share a stored response.</p>`
    },
    {
      heading: "How it works",
      html: `<p>At 1,000 reads per second and a 90% hit rate, only 100 reach the origin in this simple model. A time to live (TTL) limits reuse before expiry. Versioned filenames let new assets use new keys immediately.</p><p><strong>Origin reads/s</strong> · Multiply reads by the miss fraction.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>DNS resolution walks a tree: your device asks a <b>recursive resolver</b>, which asks a root server, then the top-level domain servers (for <code>.com</code>), then the domain’s <b>authoritative</b> server, which returns a record such as an A record (an IPv4 address) or a CNAME (an alias). Each answer has a TTL, so resolvers cache it.</p><p>Global routing uses two tricks. <b>GeoDNS</b> or latency-based DNS returns a different address depending on where the resolver is. <b>Anycast</b> announces the same IP address from many locations, so the internet’s routing delivers each user to the nearest one; global load balancers and CDNs commonly use anycast.</p><p>A CDN edge keeps a cache keyed by URL plus chosen headers. Response headers such as <code>Cache-Control: public, max-age=31536000, immutable</code> tell it how long to keep an object. To push a change early you can <b>invalidate</b> (purge) paths, but versioned filenames like <code>app.3f9c.js</code> avoid the need entirely.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Resolve the hostname</li><li>Check the edge key on a cold request</li><li>Fetch from the origin</li><li>Cache the reusable response</li></ol><p>A shared cache key that ignores user-specific content can serve the wrong response. Keep private responses out of public caches.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>DNS, global load balancing and CDN on each provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Managed DNS</td><td>Route 53</td><td>Azure DNS</td><td>Cloud DNS</td></tr><tr><td>CDN</td><td>CloudFront</td><td>Azure Front Door</td><td>Cloud CDN, Media CDN</td></tr><tr><td>Global anycast entry</td><td>Global Accelerator, CloudFront</td><td>Azure Front Door</td><td>Global external Application Load Balancer</td></tr><tr><td>Edge web firewall</td><td>AWS WAF</td><td>Azure WAF on Front Door</td><td>Cloud Armor</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Caching personalized pages publicly.</b> One user can see another’s data. Mark private responses <code>Cache-Control: private</code> or <code>no-store</code>.</li><li><b>Setting very long DNS TTLs before a migration.</b> Lower TTLs a day ahead so the switch propagates quickly.</li><li><b>Including random query strings or cookies in the cache key.</b> Every request becomes a miss. Keep the cache key minimal.</li><li><b>Purging the whole CDN on every deploy.</b> Origins get stampeded. Use versioned filenames instead.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Serve static assets with long max-age and versioned names.</li><li>Measure hit ratio and origin load per path.</li><li>Put a web application firewall and DDoS protection at the edge.</li></ol>`
    }
  ],
  recap: [
    "Resolution maps a name to records that guide connections.",
    "The edge lacks a reusable response.",
    "Multiply reads by the miss fraction to estimate origin reads/s.",
    "Anycast and latency-based DNS send each user to a nearby entry point."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "edge-math",
      title: "Calculate origin reads/s",
      instructions: `<p>Reads per second = 800 · Cache hit (%) = 80. Find origin reads/s (round to two decimals if needed).</p>`,
      unit: "origin reads/s",
      answer: 160,
      range: [159.996, 160.004],
      steps: "Multiply reads by the miss fraction. 800 × (100-80) ÷ 100 ≈ 160 origin reads/s.",
      hint: "Multiply reads by the miss fraction."
    },
    {
      kind: "scenario",
      type: "order",
      id: "edge-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for DNS, load balancing and CDNs. Put the earliest action first.</p>`,
      items: [
        "Resolve the hostname",
        "Check the edge key on a cold request",
        "Fetch from the origin",
        "Cache the reusable response"
      ],
      hint: "Begin with this step — Resolve the hostname.",
      explain: "A shared cache key that ignores user-specific content can serve the wrong response. Keep private responses out of public caches."
    },
    {
      kind: "scenario",
      type: "order",
      id: "edge-dns",
      title: "Follow a DNS lookup",
      instructions: "<p>Order the steps of an uncached DNS lookup.</p>",
      items: [
        "Device asks its recursive resolver",
        "Resolver asks a root server",
        "Resolver asks the .com servers",
        "Resolver asks the domain’s authoritative server"
      ],
      hint: "Start at the device.",
      explain: "Device → resolver → root → TLD → authoritative."
    }
  ],
  quiz: [
    {
      q: "Which component resolves a hostname?",
      options: ["Disk controller", "DNS resolver", "Queue consumer"],
      answer: 1,
      explain: "Resolution maps a name to records that guide connections."
    },
    {
      q: "Reads per second = 1350 · Cache hit (%) = 80. Find origin reads/s (round to two decimals if needed).",
      options: ["335", "205", "270"],
      answer: 2,
      explain: "Multiply reads by the miss fraction. 1350 × (100-80) ÷ 100 ≈ 270 origin reads/s."
    },
    {
      q: "What does a cache miss require in this model?",
      options: ["Delete the hostname", "Fetch from origin", "Discard the request"],
      answer: 1,
      explain: "The edge lacks a reusable response."
    },
    {
      q: "In the lesson checklist, what follows “Check the edge key on a cold request”?",
      options: ["Fetch from the origin", "Resolve the hostname", "Cache the reusable response"],
      answer: 0,
      explain: "Resolve the hostname → Check the edge key on a cold request → Fetch from the origin → Cache the reusable response."
    },
    {
      q: "A deployment changes all file names. What short-term effect is likely?",
      options: ["Guaranteed 100% hits", "Shorter physical distance", "A surge of cold misses"],
      answer: 2,
      explain: "New keys lack warmed entries."
    },
    {
      q: "What does anycast do?",
      options: [
        "Announces one IP from many places so users reach the nearest",
        "Encrypts DNS",
        "Sends one packet to all servers"
      ],
      answer: 0,
      explain: "Internet routing picks the closest announcement."
    },
    {
      q: "Why use versioned filenames like app.3f9c.js?",
      options: [
        "New versions get new cache keys, so no purge is needed",
        "They compress better",
        "Browsers require it"
      ],
      answer: 0,
      explain: "Each version is a distinct object."
    },
    {
      q: "Which header keeps a personalized page out of shared caches?",
      options: ["Cache-Control: private", "Cache-Control: public", "Content-Type"],
      answer: 0,
      explain: "Private responses must not be stored by shared caches."
    }
  ],
  project: {
    id: "edge-project",
    title: "Release a photo album",
    kind: "decision",
    instructions: `<p>Serve 2,000 public image requests per second with 95% hits. Handle a replacement image immediately.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "How would you test the decision and handle a failure?",
        rows: 3
      }
    ],
    checklist: [
      "My proposal answers every part of the brief.",
      "I explained my assumptions and showed any arithmetic.",
      "I included a verification step and a failure response."
    ],
    model: `<p>Plan for 100 origin reads per second in steady state. Publish the replacement under a new versioned name, update references and load test a cold cache.</p>`,
    hint: "A shared cache key that ignores user-specific content can serve the wrong response. Keep private responses out of public caches.",
    stretch: [
      "Raise the hit rate from 80% to 90%. Notice why the remaining origin traffic halves. Assume one origin fetch per miss."
    ]
  }
});
