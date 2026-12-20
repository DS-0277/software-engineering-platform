// 3D labs for chapter 4 · Networking and delivery. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "subnets",
  title: "Private networks and subnets",
  scene: "network",
  x: "Subnets",
  y: "Addresses each",
  unit: "raw addresses",
  a: 4,
  b: 64,
  maxA: 8,
  maxB: 256,
  path: ["Gateway", "Routes", "Subnets"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Try four 64-address blocks. Compare their total with a /24. Use powers of two for valid equal-size IPv4 blocks.",
  guide: [
    "The network starts with one parent address range.",
    "Each route must point to an unambiguous range.",
    "The count includes addresses reserved by the provider."
  ],
  trial: [
    "Split each subnet",
    8,
    32,
    "Eight /27 ranges occupy the same raw address space as four /26 ranges. Reserved addresses may differ."
  ]
}, {
  id: "connectivity",
  title: "Connecting networks: peering, VPNs and private links",
  scene: "network",
  nodes: "a",
  x: "Networks",
  y: "Cost per link ($/month)",
  unit: "$ per month",
  a: 6,
  b: 10,
  maxA: 20,
  maxB: 50,
  path: ["Network", "Peering", "Network"],
  expr: "a*(a-1)/2*b",
  rule: "Count links as a(a−1)/2 and multiply by the cost per link",
  tryIt: "Start with 6 networks at $10 per link. Double to 12 networks and see the cost roughly quadruple.",
  guide: [
    "Each network on the left needs to reach the others.",
    "Every pair needs its own peering link in a full mesh.",
    "Links grow with the square of the number of networks."
  ],
  trial: [
    "Double the networks",
    12,
    10,
    "12 networks need 66 links: $660 a month, more than four times the 6-network cost. Hub-and-spoke would need 12 attachments."
  ]
}, {
  id: "loadbalancing",
  title: "Load balancers and health checks",
  scene: "network",
  nodes: "b",
  x: "Requests/s",
  y: "Healthy targets",
  unit: "requests/s per target",
  a: 1200,
  b: 4,
  maxA: 5000,
  maxB: 9,
  path: ["Clients", "Balancer", "Targets"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Start at 1,200 requests per second over 4 targets. Remove one target and watch the load on the others rise.",
  guide: [
    "Clients send every request to one address.",
    "The balancer picks a healthy target for each request.",
    "Each healthy target carries an equal share."
  ],
  trial: [
    "Fail a target",
    1200,
    3,
    "With one target out, each survivor carries 400 requests per second instead of 300. Make sure that still fits."
  ]
}, {
  id: "edge",
  title: "DNS, load balancing and CDNs",
  scene: "globe",
  x: "Reads per second",
  y: "Cache hit (%)",
  unit: "origin reads/s",
  a: 1000,
  b: 80,
  maxA: 5000,
  maxB: 100,
  path: ["Reader", "Edge", "Origin"],
  expr: "a*(100-b)/100",
  rule: "Multiply reads by the miss fraction",
  tryIt: "Raise the hit rate from 80% to 90%. Notice why the remaining origin traffic halves. Assume one origin fetch per miss.",
  guide: [
    "A viewer requests an asset by name.",
    "A hit ends at the edge. A miss continues to the origin.",
    "Only misses consume origin reads."
  ],
  trial: [
    "Warm the cache",
    1000,
    90,
    "A ten-point improvement halves origin load. Compare the second arc with the first."
  ]
});
