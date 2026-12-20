(function () {
  window.LESSONS.push({
    id: 'home-networks',
    title: 'Home Networks and Wi-Fi',
    summary: 'The network you use every day: modem, router, switch and access point, Ethernet versus Wi-Fi, the 2.4, 5 and 6 GHz bands, what speed tests really measure, and a simple order for fixing "the internet is not working".',
    sections: [
      {
        heading: 'The boxes in your home',
        html: `
          <p>Most homes have one box from the ISP that is really several devices in one:</p>
          <table class="tbl">
            <tr><th>Part</th><th>Job</th></tr>
            <tr><td><b>Modem</b> (or fibre ONT)</td><td>Turns the signal on the ISP\'s line (DSL, cable, fibre light) into ordinary network data.</td></tr>
            <tr><td><b>Router</b></td><td>Joins your home network to the internet: hands out private addresses with DHCP and does NAT (Lesson 2).</td></tr>
            <tr><td><b>Switch</b></td><td>The Ethernet sockets on the back: connects wired devices to each other.</td></tr>
            <tr><td><b>Access point</b></td><td>The Wi-Fi radio: connects wireless devices.</td></tr>
            <tr><td><b>Firewall</b></td><td>Blocks unwanted connections from outside (Chapter 16).</td></tr>
          </table>
          <p>Bigger homes add <b>mesh</b> nodes, extra access points that talk to each other so the Wi-Fi covers every room.</p>`
      },
      {
        heading: 'Ethernet and Wi-Fi',
        html: `
          <p><b>Ethernet</b> (a cable) is fast, steady and has very low latency. <b>Wi-Fi</b> is radio: convenient, but shared, and weakened by distance, walls, floors and neighbours\' networks on the same channels.</p>
          <table class="tbl">
            <tr><th>Wi-Fi band</th><th>Range</th><th>Speed</th><th>Notes</th></tr>
            <tr><td><b>2.4 GHz</b></td><td>Longest, best through walls</td><td>Slowest</td><td>Crowded; used by many smart-home gadgets</td></tr>
            <tr><td><b>5 GHz</b></td><td>Medium</td><td>Fast</td><td>The everyday choice for phones and laptops</td></tr>
            <tr><td><b>6 GHz</b> (Wi-Fi 6E and 7)</td><td>Shortest</td><td>Fastest</td><td>Quiet, wide channels; needs newer devices</td></tr>
          </table>
          <p>For a games console, a work-from-home desk or a TV that streams 4K, a cable is still the most reliable choice.</p>`
      },
      {
        heading: 'What a speed test measures',
        html: `
          <p>A speed test reports three numbers:</p>
          <ul>
            <li><b>Download</b> (Mbit/s): bandwidth towards you. Streaming and downloads.</li>
            <li><b>Upload</b> (Mbit/s): bandwidth away from you. Video calls and cloud backups. Often much lower than download.</li>
            <li><b>Ping</b> (ms): latency to the test server (Lesson 3). Games and calls.</li>
          </ul>
          <p>It measures the whole path: your Wi-Fi, your router, the ISP and the test server. A slow result on Wi-Fi next to a fast result on a cable means the problem is the Wi-Fi, not the ISP. Remember the units: 100 Mbit/s is about 12.5 megabytes per second (Chapter 2).</p>`
      },
      {
        heading: 'When the internet is not working',
        html: `
          <p>Work from the nearest thing outwards, one step at a time:</p>
          <ol>
            <li><b>Is it just one site or app?</b> Try another site. If others work, the problem is that site.</li>
            <li><b>Is it just this device?</b> Try a phone on the same Wi-Fi. If others work, toggle Wi-Fi on this device or restart it.</li>
            <li><b>Is the device on the network?</b> Check it has an address and can reach the router.</li>
            <li><b>Is it DNS?</b> If sites fail by name but <code>ping 1.1.1.1</code> works, change DNS server (Lesson 2).</li>
            <li><b>Is it the router or the line?</b> Restart the router and modem, wait two minutes. Check the ISP\'s status page from your phone\'s mobile data.</li>
          </ol>
          <p>Each step cuts the possible causes in half, the same divide-and-conquer approach as troubleshooting anything else (Chapter 17).</p>`
      }
    ],
    mistakes: [
      'Blaming the ISP when the real problem is weak Wi-Fi in one room.',
      'Reading 100 Mbit/s as 100 megabytes per second.',
      'Restarting everything first instead of finding which part failed.',
      'Putting the router in a cupboard behind metal and walls.'
    ],
    recap: [
      'The home box is usually modem, router, switch, access point and firewall in one.',
      'Ethernet is fast and steady; Wi-Fi is shared radio weakened by distance and walls.',
      '2.4 GHz reaches further, 5 and 6 GHz go faster.',
      'Speed tests show download, upload and ping across the whole path.',
      'Troubleshoot from the nearest thing outwards, one step at a time.'
    ],
    exercises: [
      {
        id: 'wifi-order',
        kind: 'scenario',
        type: 'order',
        title: 'Fix it in order',
        instructions: '<p>"Nothing loads on my laptop." Put the checks in a sensible order, nearest first.</p>',
        items: [
          'Try a different website',
          'Try another device on the same Wi-Fi',
          'Check the laptop has an address and can reach the router',
          'Test whether names fail but IP addresses work (DNS)',
          'Restart the router and modem, then check the ISP\'s status page'
        ],
        hint: 'Start with the smallest, quickest check.'
      },
      {
        id: 'wifi-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which band or cable?',
        instructions: '<p>Pick the best connection for each device.</p>',
        buckets: ['Ethernet cable', '5 or 6 GHz Wi-Fi', '2.4 GHz Wi-Fi'],
        items: [
          { text: 'A games console next to the router', bucket: 'Ethernet cable', why: 'Lowest latency and most stable.' },
          { text: 'A phone in the living room', bucket: '5 or 6 GHz Wi-Fi', why: 'Fast, good range indoors.' },
          { text: 'A smart plug in the garden shed', bucket: '2.4 GHz Wi-Fi', why: 'Longest range; tiny data needs.' },
          { text: 'A desktop PC used for video calls all day, in the same room', bucket: 'Ethernet cable', why: 'Reliable upload and latency.' },
          { text: 'A new laptop near a Wi-Fi 6E router', bucket: '5 or 6 GHz Wi-Fi', why: 'Fast and quiet.' }
        ],
        hint: 'Distance, speed and how much a cable is practical.'
      },
      {
        id: 'wifi-code',
        title: 'Diagnose the problem',
        instructions: `<p>Write <code>diagnose(c)</code> where <code>c</code> has true/false checks: <code>otherSitesWork</code>, <code>otherDevicesWork</code>, <code>hasAddress</code>, <code>ipWorks</code> (pinging 1.1.1.1), <code>namesWork</code>. Return the first matching answer in this order: <code>'that site'</code> if other sites work; <code>'this device'</code> if other devices work; <code>'no network address'</code> if it has no address; <code>'DNS'</code> if IP works but names do not; otherwise <code>'router or ISP'</code>.</p>`,
        starter: `function diagnose(c) {
}

console.log(diagnose({ otherSitesWork: false, otherDevicesWork: false, hasAddress: true, ipWorks: true, namesWork: false }));`,
        solution: `function diagnose(c) {
  if (c.otherSitesWork) return 'that site';
  if (c.otherDevicesWork) return 'this device';
  if (!c.hasAddress) return 'no network address';
  if (c.ipWorks && !c.namesWork) return 'DNS';
  return 'router or ISP';
}

console.log(diagnose({ otherSitesWork: false, otherDevicesWork: false, hasAddress: true, ipWorks: true, namesWork: false }));`,
        tests: `
          const base = { otherSitesWork: false, otherDevicesWork: false, hasAddress: true, ipWorks: false, namesWork: false };
          test('dns', () => assertEqual(diagnose(Object.assign({}, base, { ipWorks: true })), 'DNS'));
          test('site', () => assertEqual(diagnose(Object.assign({}, base, { otherSitesWork: true })), 'that site'));
          test('device', () => assertEqual(diagnose(Object.assign({}, base, { otherDevicesWork: true })), 'this device'));
          test('address', () => assertEqual(diagnose(Object.assign({}, base, { hasAddress: false })), 'no network address'));
          test('router', () => assertEqual(diagnose(base), 'router or ISP'));
        `,
        hint: 'Check the conditions in the order given and return at the first match.'
      }
    ],
    quiz: [
      { q: 'Which part of a home router hands out private addresses?', options: ['The modem', 'DHCP in the router', 'The switch', 'The firewall'], answer: 1, explain: 'And NAT shares the public address.' },
      { q: 'Which Wi-Fi band reaches furthest through walls?', options: ['2.4 GHz', '5 GHz', '6 GHz', 'They are equal'], answer: 0, explain: 'Lower frequencies travel further but carry less.' },
      { q: '100 Mbit/s is roughly…', options: ['100 MB/s', '12.5 MB/s', '1 GB/s', '800 MB/s'], answer: 1, explain: 'Divide bits by 8 for bytes.' },
      { q: 'Wi-Fi is slow in the bedroom but fast by the router. The problem is most likely…', options: ['The ISP', 'Wi-Fi signal strength in that room', 'DNS', 'The website'], answer: 1, explain: 'A mesh node or a better router position helps.' },
      { q: 'Sites fail by name but ping 1.1.1.1 works. What has failed?', options: ['The cable', 'DNS', 'The screen', 'HTTPS'], answer: 1, explain: 'Try another DNS resolver.' }
    ],
    project: {
      id: 'wifi-project',
      kind: 'decision',
      title: 'Plan a better home network',
      instructions: '<p>A family of four lives in a three-floor house. The ISP router sits in the hall on the ground floor. Upstairs bedrooms get poor Wi-Fi, one person works from home with video calls all day in the attic, and the TV in the lounge buffers 4K films. Plan improvements.</p>',
      prompts: [
        { label: 'Where to put equipment, and what to add', rows: 4 },
        { label: 'What gets a cable and what stays on Wi-Fi', rows: 3 },
        { label: 'How you will check it worked', rows: 2 }
      ],
      checklist: [
        'Router moved to a central, open spot if possible',
        'Mesh nodes or access points on upper floors',
        'Cable (or powerline/mesh backhaul) for the attic desk and the TV',
        'Speed tests on Wi-Fi and cable in each room, before and after',
        'Upload and ping checked for the video calls, not just download'
      ],
      model: '<p><b>Equipment:</b> move the router off the floor to a central spot; add a three-node mesh system (ground, first floor, attic), with the nodes joined by Ethernet where possible.</p><p><b>Cable vs Wi-Fi:</b> run Ethernet to the attic desk (or a wired mesh node) and to the TV; phones and laptops stay on 5 GHz Wi-Fi; smart gadgets on 2.4 GHz.</p><p><b>Check:</b> run speed tests in every room before and after, noting download, upload and ping; make a test video call from the attic.</p>',
      hint: 'Fix the weakest links first: distance and the devices that need steady connections.'
    }
  });
})();
