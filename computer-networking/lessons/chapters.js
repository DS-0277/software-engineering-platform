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
  },
  {
    id: 'wifi',
    title: 'Wi-Fi',
    summary: 'Radio in plain words, sharing the air, generations, security, roaming, and planning where the access points go.',
    lessons: ['radio', 'sharing-air', 'wifi-generations', 'wifi-security', 'many-aps', 'planning', 'fix-wifi']
  },
  {
    id: 'ipv4',
    title: 'IPv4 addresses and subnets',
    summary: 'Masks, gateways, subnetting by hand, networks of different sizes, and special addresses.',
    lessons: ['address-mask', 'near-or-far', 'subnetting', 'vlsm', 'special-addresses', 'set-address', 'subnet-drill']
  },
  {
    id: 'ipv6',
    title: 'IPv6',
    summary: 'New addresses, neighbours without ARP, addresses that devices build themselves, and living with both versions.',
    lessons: ['why-ipv6', 'v6-kinds', 'v6-neighbours', 'v6-getting', 'v6-plan', 'v6-both']
  },
  {
    id: 'dhcp-nat-icmp',
    title: 'DHCP, NAT and ICMP',
    summary: 'How addresses are handed out and translated, and what the network tells you when something goes wrong.',
    lessons: ['dhcp', 'dhcp-relay', 'nat', 'nat-traversal', 'ping-traceroute', 'pmtud', 'fix-internet']
  },
  {
    id: 'routing',
    title: 'Routing',
    summary: 'How a router finds the way, how you tell it the way, and how routers tell each other.',
    lessons: ['routing-table', 'router-console', 'static-routes', 'backup-gateway', 'dynamic-routing', 'fix-routing']
  },
  {
    id: 'ospf',
    title: 'OSPF',
    summary: 'The routing protocol that most companies use inside their own network.',
    lessons: ['ospf-map', 'ospf-setup', 'ospf-neighbours', 'ospf-costs', 'fix-ospf']
  },
  {
    id: 'bgp',
    title: 'BGP and how the internet fits together',
    summary: 'How tens of thousands of separate networks become one internet, and what happens when one of them says something wrong.',
    lessons: ['internet-map', 'bgp-sessions', 'bgp-paths', 'bgp-incidents', 'bgp-security', 'anycast-cables', 'fix-bgp']
  },
  {
    id: 'tcp-udp',
    title: 'TCP and UDP',
    summary: 'How data gets to the right program, in the right order, at the right speed, although packets get lost all the time.',
    lessons: ['ports-sockets', 'udp', 'handshake', 'reliable', 'flow-control', 'congestion', 'tcp-states', 'fix-tcp']
  },
  {
    id: 'quic',
    title: 'QUIC and newer transports',
    summary: 'Why the web is moving away from TCP after forty years, and what the new way of sending can do.',
    lessons: ['why-quic', 'quic-inside', 'quic-migration', 'choosing-transport']
  },
  {
    id: 'net-programming',
    title: 'Network programming in Python',
    summary: 'Write your own clients and servers, and watch the packets that every line of code sends.',
    lessons: ['tcp-client', 'tcp-server', 'framing', 'udp-retries', 'many-clients', 'design-protocol']
  },
  {
    id: 'dns',
    title: 'DNS',
    summary: 'How a name becomes an address, who answers for it, and what to do when the answer is wrong.',
    lessons: ['name-tree', 'dns-lookup', 'dns-records', 'dig-nslookup', 'run-a-zone', 'dnssec', 'private-dns', 'fix-dns']
  },
  {
    id: 'tls',
    title: 'TLS and HTTPS',
    summary: 'What the padlock promises, how two strangers agree on a secret, and how to keep certificates in order.',
    lessons: ['http-or-https', 'tls-tools', 'tls-handshake', 'certificates', 'acme', 'modern-tls', 'fix-tls']
  },
  {
    id: 'http',
    title: 'HTTP on the wire',
    summary: 'Three versions of the same language, the machines in between, and where the time goes.',
    lessons: ['http-1', 'http-2', 'http-3', 'proxies', 'cdns', 'long-lived', 'http-timing']
  },
  {
    id: 'services',
    title: 'Mail, files, time and voice',
    summary: 'The services behind everyday work, each with its own way over the network.',
    lessons: ['email', 'email-auth', 'ssh-files', 'clocks', 'voice-video']
  },
  {
    id: 'security',
    title: 'Network security',
    summary: 'Who can reach what, and how you keep strangers out without locking yourself out.',
    lessons: ['attack-surface', 'access-lists', 'stateful-firewalls', 'local-attacks', 'zero-trust', 'who-may-connect', 'ddos', 'watching', 'fix-rules']
  },
  {
    id: 'vpns',
    title: 'VPNs and tunnels',
    summary: 'One private network over other people\'s cables: packets inside packets, IPsec between two sites, WireGuard on a laptop, and the tickets that come with them.',
    lessons: ['tunnels', 'ipsec', 'wireguard', 'remote-access', 'fix-vpn']
  },
  {
    id: 'wide-areas',
    title: 'Offices, data centres and wide areas',
    summary: 'Networks as a whole: an office with two of everything, a data centre full of equal paths, several lines between sites, and who may go first when it gets tight.',
    lessons: ['office-design', 'data-centres', 'overlays', 'connecting-sites', 'quality-of-service', 'ai-clusters']
  },
  {
    id: 'linux-cloud-mobile',
    title: 'Linux, cloud, mobile and satellite networks',
    summary: 'A switch, a router and whole networks inside one Linux machine, the packet\'s way through the kernel, and what lies under a cloud, a mobile network and a satellite line.',
    lessons: ['linux-networking', 'network-namespaces', 'kernel-path', 'under-the-cloud', 'mobile-networks', 'satellite-networks']
  },
  {
    id: 'running-networks',
    title: 'Running and automating networks',
    summary: 'Building a network takes days, running it takes years. Good records, a watchful eye, changes that can be taken back, and programs that do the boring part: with Python, Ansible, RESTCONF, and an AI assistant that is kept on a lead.',
    lessons: ['network-records', 'monitoring', 'safe-changes', 'python-automation', 'ansible-networks', 'restconf', 'sdn-controllers', 'ai-network-ops']
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    summary: 'A method instead of luck: find the fault, prove it, repair it, and stay calm while others are standing behind you.',
    lessons: ['troubleshooting-method', 'troubleshooting-toolbox', 'troubleshooting-slow', 'troubleshooting-now-and-then', 'not-the-network', 'fix-everything']
  },
  {
    id: 'network-capstones',
    title: 'Capstone projects',
    summary: 'Five complete jobs from the plan to the handover. No new material: here, everything you have learned comes together.',
    lessons: ['capstone-office', 'capstone-sites', 'capstone-shop', 'capstone-lockdown', 'capstone-tool']
  },
  {
    id: 'network-interviews',
    title: 'Interview prep and final exam',
    summary: 'Show what you can do: answer clearly, search aloud, design on a whiteboard. And at the end, 100 questions.',
    lessons: ['network-concept-questions', 'network-troubleshooting-interviews', 'network-design-interviews', 'network-certifications', 'network-review']
  }
];
