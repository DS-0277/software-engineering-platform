/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'networks',
    title: 'What a network is',
    summary: 'Two computers and a cable, packets, layers, the four numbers behind speed, and the company this course follows.',
    lessons: ['two-computers', 'packets', 'layers', 'speed', 'birch-lab']
  },
  {
    id: 'reading-packets',
    title: 'Reading packets',
    summary: 'Binary and hex, every byte of a real frame, capture tools and filters, and five cases to solve.',
    lessons: ['binary-hex', 'packet-bytes', 'capturing', 'capture-detective']
  },
  {
    id: 'cables',
    title: 'Cables, fibre and signals',
    summary: 'Copper, glass, bits on the line, racks and power, and how to find a bad cable.',
    lessons: ['copper', 'fibre', 'signals', 'racks-power', 'bad-cable']
  },
  {
    id: 'ethernet',
    title: 'Ethernet and switches',
    summary: 'Frames, MAC addresses, how a switch learns, ARP, your first switch console, and frame sizes.',
    lessons: ['frames', 'how-switches-learn', 'arp', 'switch-console', 'frame-size', 'fix-ethernet']
  },
  {
    id: 'vlans',
    title: 'VLANs and loops',
    summary: 'Several networks on one switch, trunks, routing between them, spanning tree, bundled links, and finding neighbours.',
    lessons: ['vlans-why', 'trunks', 'inter-vlan', 'loops', 'rapid-stp', 'etherchannel', 'neighbours', 'fix-vlans']
  }
];
