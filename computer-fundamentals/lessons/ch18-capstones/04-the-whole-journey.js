(function () {
  window.LESSONS.push({
    id: 'the-whole-journey',
    title: 'Capstone: From Key Press to Web Page',
    summary: 'The whole course in one story: what happens, layer by layer, between pressing Enter on a web address and seeing the page. Input devices, interrupts, the OS and processes, memory, the browser, DNS and packets, HTTPS, the server, rendering on the GPU and pixels on the screen, and where things can go wrong.',
    sections: [
      {
        heading: 'Pressing the key',
        html: `
          <ol>
            <li>Your finger closes a switch in the keyboard\'s matrix; its microcontroller turns it into a <b>scan code</b> and sends it over USB or Bluetooth (Chapter 9).</li>
            <li>The USB controller raises an <b>interrupt</b>; the CPU pauses, and the OS\'s keyboard <b>driver</b> reads the code (Chapters 8 and 10).</li>
            <li>The OS turns it into a "key pressed: Enter" event and delivers it to the <b>process</b> that owns the focused window: the browser (Chapter 10).</li>
            <li>All of this is binary in registers and memory, switched by billions of transistors (Chapters 2 and 3).</li>
          </ol>`
      },
      {
        heading: 'Inside the browser and the OS',
        html: `
          <ul>
            <li>The browser\'s code (compiled machine code, plus a JIT for page JavaScript; Chapter 12) runs on the CPU, fetching and executing instructions through its caches (Chapter 4).</li>
            <li>It checks its <b>cache</b> and cookies for the site (Chapter 14), using RAM managed by the OS with virtual memory (Chapter 6).</li>
            <li>It may read cached files from the <b>SSD</b> through the file system (Chapter 7).</li>
            <li>Each tab is a sandboxed process (Chapters 10 and 16), scheduled on the CPU cores alongside everything else.</li>
          </ul>`
      },
      {
        heading: 'Across the internet',
        html: `
          <ol>
            <li><b>DNS</b> turns the name into an IP address, usually from a cache (Chapter 15).</li>
            <li>The browser opens a <b>TCP</b> (or QUIC) connection and performs the <b>TLS</b> handshake: certificate check, public-key exchange, then fast symmetric encryption (Chapters 15 and 16).</li>
            <li>The <b>HTTP request</b> travels as packets: through Wi-Fi to the router, NAT, the provider, exchange points and maybe an undersea cable (Chapter 15).</li>
            <li>A <b>server</b>, often a VM or container in a cloud data centre (Chapter 13), runs code that builds the response and sends it back.</li>
          </ol>`
      },
      {
        heading: 'Back to pixels',
        html: `
          <ul>
            <li>The browser parses HTML into the DOM, applies CSS, runs JavaScript, lays out the page and paints it (Chapter 14).</li>
            <li>The <b>GPU</b> composites the layers into a frame in VRAM (Chapter 5).</li>
            <li>The display controller sends the frame over HDMI, DisplayPort or the internal panel link, and the screen\'s pixels change at its refresh rate (Chapter 9).</li>
            <li>The whole round trip usually takes a few hundred milliseconds, most of it waiting on the network (Chapter 17\'s speed ladder).</li>
          </ul>`
      },
      {
        heading: 'Where it can go wrong',
        html: `
          <table class="tbl">
            <tr><th>Layer</th><th>Symptom</th><th>Where you learned to fix it</th></tr>
            <tr><td>Keyboard / driver</td><td>Key does nothing</td><td>Chapters 9 and 17</td></tr>
            <tr><td>Memory pressure</td><td>Browser sluggish, swapping</td><td>Chapters 6 and 17</td></tr>
            <tr><td>DNS / network</td><td>"Server not found", timeouts</td><td>Chapters 15 and 17</td></tr>
            <tr><td>TLS</td><td>Certificate warning</td><td>Chapters 15 and 16</td></tr>
            <tr><td>Server</td><td>5xx error</td><td>Chapters 13 and 17</td></tr>
            <tr><td>Rendering</td><td>Blank or broken page</td><td>Chapter 14 (DevTools)</td></tr>
          </table>
          <p>Knowing every layer is what lets you troubleshoot calmly: you can always ask "how far did it get?" and look one layer further.</p>`
      }
    ],
    mistakes: [
      'Thinking "the internet" is one thing rather than many layers.',
      'Blaming the network for a problem that is in the browser (or the other way round).',
      'Forgetting that most of the time is spent waiting on the network.',
      'Ignoring certificate warnings.',
      'Not asking "how far did it get?" when troubleshooting.'
    ],
    recap: [
      'A key press becomes a scan code, an interrupt, a driver event and a browser event.',
      'The browser runs on the CPU, uses RAM, caches and the SSD, in a sandboxed process.',
      'DNS, TCP/QUIC, TLS and HTTP carry the request across the internet to a server.',
      'The browser renders and the GPU composites the pixels you see.',
      'Every layer is a place to look when something breaks.'
    ],
    exercises: [
      {
        id: 'cjrn-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the journey in order',
        instructions: '<p>Order these events from pressing Enter to seeing the page.</p>',
        items: [
          'The keyboard sends a scan code',
          'The OS driver handles the interrupt and passes the key to the browser',
          'DNS turns the name into an IP address',
          'TCP and TLS connections are set up',
          'The HTTP request reaches the server, which replies',
          'The browser builds the DOM and lays out the page',
          'The GPU composites the frame and the screen shows it'
        ],
        hint: 'Input, OS, name lookup, connection, request, render, display.'
      },
      {
        id: 'cjrn-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which layer is failing?',
        instructions: '<p>Match each symptom to the layer most likely at fault.</p>',
        buckets: ['Device and OS', 'Network and DNS', 'Security (TLS)', 'Server', 'Browser rendering'],
        items: [
          { text: 'Typing does nothing in any app', bucket: 'Device and OS', why: 'Not specific to the browser.' },
          { text: '"DNS_PROBE_FINISHED_NXDOMAIN"', bucket: 'Network and DNS', why: 'The name could not be found.' },
          { text: '"Your connection is not private" (certificate expired)', bucket: 'Security (TLS)', why: 'The certificate check failed.' },
          { text: '502 Bad Gateway', bucket: 'Server', why: '5xx: the server side failed.' },
          { text: 'The page loads but the layout is broken and DevTools shows a JavaScript error', bucket: 'Browser rendering', why: 'The response arrived; rendering failed.' },
          { text: 'Everything is slow and the disk light is constantly on', bucket: 'Device and OS', why: 'Swapping or disk bottleneck.' }
        ],
        hint: 'How far did the request get?'
      },
      {
        id: 'cjrn-code',
        title: 'Add up the journey',
        instructions: `<p>Each step of the journey is <code>{ name, ms, cached }</code>. Write <code>pageTime(steps)</code> returning the total milliseconds, where a step with <code>cached: true</code> costs only 1 ms. Then write <code>slowest(steps)</code> returning the name of the step that costs the most (after caching).</p>`,
        starter: `function pageTime(steps) {
}

function slowest(steps) {
}

const visit = [
  { name: 'key and OS', ms: 5, cached: false },
  { name: 'DNS', ms: 40, cached: true },
  { name: 'TCP + TLS', ms: 120, cached: false },
  { name: 'server', ms: 80, cached: false },
  { name: 'download', ms: 60, cached: false },
  { name: 'render', ms: 50, cached: false }
];
console.log(pageTime(visit), slowest(visit));`,
        solution: `function cost(s) {
  return s.cached ? 1 : s.ms;
}

function pageTime(steps) {
  return steps.reduce((sum, s) => sum + cost(s), 0);
}

function slowest(steps) {
  let best = null;
  for (const s of steps) if (!best || cost(s) > cost(best)) best = s;
  return best ? best.name : null;
}

const visit = [
  { name: 'key and OS', ms: 5, cached: false },
  { name: 'DNS', ms: 40, cached: true },
  { name: 'TCP + TLS', ms: 120, cached: false },
  { name: 'server', ms: 80, cached: false },
  { name: 'download', ms: 60, cached: false },
  { name: 'render', ms: 50, cached: false }
];
console.log(pageTime(visit), slowest(visit));`,
        tests: `
          const v = [{ name: 'key and OS', ms: 5, cached: false }, { name: 'DNS', ms: 40, cached: true }, { name: 'TCP + TLS', ms: 120, cached: false }, { name: 'server', ms: 80, cached: false }, { name: 'download', ms: 60, cached: false }, { name: 'render', ms: 50, cached: false }];
          test('total', () => assertEqual(pageTime(v), 316));
          test('slowest', () => assertEqual(slowest(v), 'TCP + TLS'));
          test('cold DNS', () => assertEqual(pageTime([{ name: 'DNS', ms: 40, cached: false }]), 40));
          test('cached wins nothing', () => assertEqual(slowest([{ name: 'a', ms: 500, cached: true }, { name: 'b', ms: 3, cached: false }]), 'b'));
        `,
        hint: 'A helper cost(step) keeps both functions simple.'
      }
    ],
    quiz: [
      { q: 'What tells the CPU that a key was pressed?', options: ['A DNS lookup', 'An interrupt from the input controller', 'The GPU', 'A cookie'], answer: 1, explain: 'The driver then reads the scan code.' },
      { q: 'Which step turns a website name into an IP address?', options: ['TLS', 'DNS', 'HTML parsing', 'NAT'], answer: 1, explain: 'Usually answered from a cache.' },
      { q: 'Where does most of the time go when loading a page from far away?', options: ['Pressing the key', 'Network round trips', 'The GPU', 'The keyboard driver'], answer: 1, explain: 'Milliseconds of network vs nanoseconds of CPU.' },
      { q: 'Which part draws the final frame?', options: ['The SSD', 'The GPU', 'The router', 'The DNS server'], answer: 1, explain: 'It composites layers into VRAM.' },
      { q: 'A certificate warning points to which layer?', options: ['Keyboard', 'TLS / security', 'GPU', 'RAM'], answer: 1, explain: 'Do not click past it.' }
    ],
    project: {
      id: 'cjrn-project',
      kind: 'decision',
      title: 'Explain it to a newcomer',
      instructions: '<p>Write a one-page explanation, for someone who has never studied computers, of what happens when they tap a link to a news article on their phone, from the touch to the article appearing. Mention at least eight course chapters, in plain words, and end with one thing that could go wrong at three different layers.</p>',
      prompts: [
        { label: 'The touch and the phone (input, OS, CPU, memory)', rows: 4 },
        { label: 'The trip to the server and back (DNS, packets, HTTPS, servers)', rows: 4 },
        { label: 'Drawing the article (browser, GPU, screen)', rows: 3 },
        { label: 'Three things that could go wrong', rows: 3 }
      ],
      checklist: [
        'Touchscreen and interrupt/driver',
        'OS, processes, CPU and memory',
        'DNS, packets, Wi-Fi/mobile, router',
        'HTTPS and certificates',
        'Server (VM/container in a data centre)',
        'Rendering, GPU and screen',
        'Three failures at different layers'
      ],
      model: '<p><b>Touch:</b> the screen\'s grid senses your finger (Ch 9), the touch controller interrupts the CPU and the OS hands the tap to the browser app, a process in its own sandbox (Ch 10, 16). The browser\'s code runs on the CPU using RAM and caches (Ch 4, 6).</p><p><b>Trip:</b> DNS finds the news site\'s address (Ch 15); the phone connects over Wi-Fi or mobile data; TLS checks the certificate and encrypts the connection (Ch 16); the request crosses the internet in packets to a server, a virtual machine in a data centre (Ch 13), which sends the article back.</p><p><b>Drawing:</b> the browser builds the page (Ch 14), the GPU composites it (Ch 5) and the screen lights its pixels (Ch 9).</p><p><b>Could go wrong:</b> no signal (network), expired certificate (security), server overloaded with a 503 (server).</p>',
      hint: 'Follow the data: touch, phone, network, server, phone, screen.'
    }
  });
})();
