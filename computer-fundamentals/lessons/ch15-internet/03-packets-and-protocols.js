(function () {
  window.LESSONS.push({
    id: 'packets-and-protocols',
    title: 'Packets, Ports and Protocols',
    summary: 'The rules that move data: protocols as agreed languages, the layers of the internet stack in brief, TCP for reliable delivery versus UDP for speed, ports that pick the right program, and the difference between bandwidth and latency.',
    sections: [
      {
        heading: 'Protocols and layers',
        html: `
          <p>A <b>protocol</b> is an agreed set of rules for talking, like the rules for addressing an envelope. The internet uses many, stacked in <b>layers</b> so each one solves one problem and relies on the one below (the same idea as the layers of abstraction in Chapter 1):</p>
          <table class="tbl">
            <tr><th>Layer</th><th>Job</th><th>Examples</th></tr>
            <tr><td><b>Application</b></td><td>What the program wants to say</td><td>HTTP (web), SMTP and IMAP (email), DNS</td></tr>
            <tr><td><b>Transport</b></td><td>Deliver to the right program, reliably or quickly</td><td>TCP, UDP, QUIC</td></tr>
            <tr><td><b>Internet</b></td><td>Address and route packets across networks</td><td>IP (v4 and v6)</td></tr>
            <tr><td><b>Link</b></td><td>Send bits across one physical hop</td><td>Ethernet, Wi-Fi, 5G</td></tr>
          </table>
          <p>Each layer wraps the one above in its own header, like envelopes inside envelopes. A web page request becomes HTTP inside TCP inside IP inside a Wi-Fi frame.</p>`
      },
      {
        heading: 'TCP and UDP',
        html: `
          <p>IP alone just does its best: packets can be lost, duplicated or arrive in the wrong order. The transport layer decides what to do about it.</p>
          <table class="tbl">
            <tr><th></th><th>TCP</th><th>UDP</th></tr>
            <tr><td>Connection</td><td>Sets one up first with a three-way <b>handshake</b> (SYN, SYN-ACK, ACK)</td><td>None: just send</td></tr>
            <tr><td>Delivery</td><td>Numbers every byte, waits for acknowledgements, resends what is lost, puts it all in order</td><td>No guarantees: lost is lost</td></tr>
            <tr><td>Speed</td><td>Slower to start, slows down when the network is busy</td><td>Fast and simple</td></tr>
            <tr><td>Used for</td><td>Web pages, email, file downloads: every byte must arrive</td><td>Video calls, live games, DNS: late data is useless anyway</td></tr>
          </table>
          <p>Newer web traffic increasingly uses <b>QUIC</b>, which builds TCP-like reliability on top of UDP to start connections faster.</p>`
      },
      {
        heading: 'Ports: which program?',
        html: `
          <p>An IP address gets a packet to the right computer, but that computer runs many programs. A <b>port</b> number (0 to 65535) picks the program, like a flat number in a building.</p>
          <table class="tbl">
            <tr><th>Port</th><th>Usually</th></tr>
            <tr><td>80 / 443</td><td>HTTP / HTTPS (web)</td></tr>
            <tr><td>53</td><td>DNS</td></tr>
            <tr><td>22</td><td>SSH (remote terminal, Chapter 10)</td></tr>
            <tr><td>25, 587, 993</td><td>Email sending and reading</td></tr>
          </table>
          <p>Your browser uses a random high port for its side of each connection. A <b>firewall</b> (Chapter 16) decides which ports may be reached at all. That is why a server listening on port 3000 inside a container needs a published port to be reachable (Chapter 13).</p>`
      },
      {
        heading: 'Bandwidth and latency',
        html: `
          <p>Two numbers describe how "fast" a connection is, and they are different things:</p>
          <ul>
            <li><b>Bandwidth</b>: how much data per second, such as 100 Mbit/s. The width of the pipe. It matters for big downloads and video quality.</li>
            <li><b>Latency</b>: how long one packet takes to get there and back (the <b>round-trip time</b>), such as 20 ms. The length of the pipe. It matters for web pages, games and calls.</li>
          </ul>
          <p>Latency has a hard floor set by physics: light in fibre covers about 200 km per millisecond, so London to Sydney and back can never take less than about 170 ms. A page needing ten round trips feels slow on a far-away server however much bandwidth you buy. That is why big sites copy content to servers near you (CDNs, covered in the System Design course).</p>
          <p>Try <code>ping example.com</code> to measure round-trip time, and <code>traceroute</code> (<code>tracert</code> on Windows) to see each router along the way.</p>`
      }
    ],
    mistakes: [
      'Thinking more bandwidth always makes web pages faster; latency often matters more.',
      'Using TCP for live voice where late data is worthless, or UDP for files that must arrive complete.',
      'Forgetting that a server needs the right port open to be reachable.',
      'Confusing an IP address (which computer) with a port (which program).'
    ],
    recap: [
      'Protocols are agreed rules, stacked in layers: application, transport, internet, link.',
      'TCP: handshake, acknowledgements, resends, ordering. UDP: fast, no guarantees.',
      'Ports pick the program on a computer: 443 for HTTPS, 53 for DNS, 22 for SSH.',
      'Bandwidth is data per second; latency is round-trip time, limited by distance.'
    ],
    exercises: [
      {
        id: 'pkt-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'TCP or UDP?',
        instructions: '<p>Which transport suits each job better?</p>',
        buckets: ['TCP', 'UDP'],
        items: [
          { text: 'Downloading a software update', bucket: 'TCP', why: 'Every byte must arrive.' },
          { text: 'A live video call', bucket: 'UDP', why: 'A late frame is useless; skip it.' },
          { text: 'Loading a web page over HTTPS (classic)', bucket: 'TCP', why: 'Reliable, in order.' },
          { text: 'Player positions in a fast online game', bucket: 'UDP', why: 'Only the newest position matters.' },
          { text: 'Sending an email', bucket: 'TCP', why: 'Must arrive complete.' },
          { text: 'A quick DNS question', bucket: 'UDP', why: 'One small packet; just ask again if lost.' }
        ],
        hint: 'Is late or missing data acceptable?'
      },
      {
        id: 'pkt-est',
        kind: 'estimate',
        title: 'The speed of light limit',
        instructions: '<p>Light in fibre travels about 200 km per millisecond. A server is 6,000 km away by cable. What is the smallest possible round-trip time in milliseconds?</p>',
        answer: 60,
        range: [55, 65],
        unit: 'ms',
        steps: ['One way: 6,000 ÷ 200 = 30 ms.', 'Round trip: 2 × 30 = 60 ms.', 'Real networks add more for routers and indirect paths.'],
        hint: 'There and back.'
      },
      {
        id: 'pkt-code',
        title: 'Download time',
        instructions: `<p>Write <code>fetchTime(kb, mbps, rttMs, roundTrips)</code> returning milliseconds to fetch a file: <code>roundTrips × rttMs</code> for the handshakes and requests, plus transfer time for <code>kb</code> kilobytes at <code>mbps</code> megabits per second (1 KB = 8,000 bits, 1 Mbit = 1,000,000 bits). Round to the nearest millisecond.</p>`,
        starter: `function fetchTime(kb, mbps, rttMs, roundTrips) {
}

console.log(fetchTime(100, 50, 40, 3));`,
        solution: `function fetchTime(kb, mbps, rttMs, roundTrips) {
  const transfer = (kb * 8000) / (mbps * 1000000) * 1000;
  return Math.round(roundTrips * rttMs + transfer);
}

console.log(fetchTime(100, 50, 40, 3));`,
        tests: `
          test('small file', () => assertEqual(fetchTime(100, 50, 40, 3), 136));
          test('big file', () => assertEqual(fetchTime(100000, 100, 20, 3), 8060));
          test('latency dominates', () => assertEqual(fetchTime(10, 1000, 150, 4), 600));
        `,
        hint: 'Bits to send divided by bits per second gives seconds; convert to milliseconds.'
      }
    ],
    quiz: [
      { q: 'Which layer moves packets across networks using addresses?', options: ['Application', 'Transport', 'Internet (IP)', 'Link'], answer: 2, explain: 'IP addresses and routing.' },
      { q: 'TCP guarantees…', options: ['The lowest latency', 'Data arrives complete and in order, resending what is lost', 'Encryption', 'Nothing'], answer: 1, explain: 'UDP makes no such promise.' },
      { q: 'A port number tells a computer…', options: ['Which country the packet came from', 'Which program the data is for', 'How fast to send', 'Which cable to use'], answer: 1, explain: '443 for HTTPS, 53 for DNS.' },
      { q: 'Latency is…', options: ['Data per second', 'The time for a packet to get there and back', 'The size of a file', 'The number of routers'], answer: 1, explain: 'Bandwidth is the width; latency the length.' },
      { q: 'Why can a far-away server never have very low latency?', options: ['Servers are slow', 'Signals cannot travel faster than light', 'IPv4 is old', 'Packets are too big'], answer: 1, explain: 'About 200 km per ms in fibre.' }
    ],
    project: {
      id: 'pkt-project',
      title: 'Reliable delivery',
      instructions: `<p>Simulate a simple reliable sender. <code>send(count, lost)</code> sends packets 0 to count − 1 in rounds. In each round it sends every packet not yet acknowledged, in order. A packet is lost if <code>lost</code> contains the pair <code>'seq@round'</code> (e.g. <code>'2@1'</code> means packet 2 is lost in round 1); otherwise it is acknowledged. Return <code>{ rounds, sent }</code>: the number of rounds until all are acknowledged, and the total number of packets sent. Stop after 10 rounds at most.</p>`,
      starter: `function send(count, lost) {
}

console.log(send(4, ['1@1', '3@1', '3@2']));`,
      solution: `function send(count, lost) {
  const acked = new Set();
  let rounds = 0, sent = 0;
  while (acked.size < count && rounds < 10) {
    rounds++;
    for (let s = 0; s < count; s++) {
      if (acked.has(s)) continue;
      sent++;
      if (!lost.includes(s + '@' + rounds)) acked.add(s);
    }
  }
  return { rounds, sent };
}

console.log(send(4, ['1@1', '3@1', '3@2']));`,
      tests: `
        test('with losses', () => assertEqual(JSON.stringify(send(4, ['1@1', '3@1', '3@2'])), '{"rounds":3,"sent":7}'));
        test('no losses', () => assertEqual(JSON.stringify(send(5, [])), '{"rounds":1,"sent":5}'));
        test('nothing to send', () => assertEqual(JSON.stringify(send(0, [])), '{"rounds":0,"sent":0}'));
      `,
      hint: 'Keep a set of acknowledged packets; each round resend the rest.'
    }
  });
})();
