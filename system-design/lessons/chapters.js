/*
 * The System Design course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'sd-foundations',
    title: 'Foundations of System Design',
    summary: 'What system design is, the design process, requirements and scale, back-of-the-envelope estimates, latency and throughput, scalability, availability, and the design canvas used in every later chapter.',
    lessons: ['what-is-system-design', 'design-process', 'requirements-scale', 'estimation', 'latency-throughput', 'scalability', 'availability', 'sd-canvas']
  },
  {
    id: 'request-path',
    title: 'The Request Path',
    summary: 'What happens between a tap and an answer: DNS, connections and handshakes, CDNs, proxies, and why geography sets a floor on latency.',
    lessons: ['request-life', 'dns', 'cdn', 'proxies', 'geography']
  }
];
