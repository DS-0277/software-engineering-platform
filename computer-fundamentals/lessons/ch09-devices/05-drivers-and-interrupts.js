(function () {
  window.LESSONS.push({
    id: 'drivers-and-interrupts',
    title: 'How the OS Talks to Devices',
    summary: 'What happens behind every device: device drivers and why they exist, how the CPU finds out something happened (polling versus interrupts), DMA so devices can copy data without the CPU, memory-mapped I/O, plug and play and device IDs, Device Manager and System Information, and what to do when a device does not work.',
    sections: [
      {
        heading: 'Device drivers',
        html: `
          <p>There are thousands of different printers, graphics cards and Wi-Fi chips, each with its own commands. The operating system cannot know them all, so each device comes with a <b>driver</b>: a piece of software that knows how to talk to that hardware and offers the OS a standard interface ("print this page", "send this packet").</p>
          <p>Apps never talk to hardware directly. They ask the OS (for example, "write this file"), the OS asks the right driver, and the driver talks to the device. This layering (Chapter 1) means an app works with any printer that has a driver.</p>
          <p>Many devices follow standard <b>classes</b>, so one built-in driver handles them all: every USB keyboard, mouse, flash drive, webcam and headset uses the OS\'s class drivers, which is why they "just work". Graphics cards, printers with special features and some Wi-Fi chips need the maker\'s driver.</p>
          <p>Drivers run with high privileges in the kernel (Chapter 10), so a buggy driver can crash the whole system: a large share of Windows blue screens are caused by drivers.</p>`
      },
      {
        heading: 'Polling and interrupts',
        html: `
          <p>How does the CPU find out a key was pressed or a network packet arrived? Two ways:</p>
          <ul>
            <li><b>Polling</b>: the CPU keeps asking "anything new?" Simple, but wasteful when nothing happens, like checking your letterbox every minute.</li>
            <li><b>Interrupts</b>: the device sends a signal when it needs attention, like a doorbell. The CPU pauses what it was doing, saves its place, runs the driver\'s small <b>interrupt handler</b>, then carries on exactly where it left off.</li>
          </ul>
          <p>Interrupts let the CPU sleep or do useful work until something happens, which saves a lot of power. Timers also use interrupts: the OS sets one to fire every few milliseconds so it can switch between programs (Chapter 10). Very busy devices such as fast network cards combine the two, switching to polling when traffic is heavy so they are not interrupted millions of times a second.</p>`
      },
      {
        heading: 'DMA: copying without the CPU',
        html: `
          <p>Reading a 1 GB file byte by byte through the CPU would waste billions of instructions. Instead, the driver tells the device: "put the next 1 MB at this address in RAM, and interrupt me when done". The device copies the data straight into memory by itself: <b>DMA</b> (direct memory access). The CPU is free to do other work meanwhile, and only handles one interrupt at the end.</p>
          <p>SSDs, network cards, sound cards and GPUs all use DMA. Because DMA can write anywhere in memory, computers use an <b>IOMMU</b> to limit each device to its own areas, so a malicious Thunderbolt device cannot read your passwords from RAM.</p>
          <p>Devices also appear to the CPU as ranges of memory addresses (<b>memory-mapped I/O</b>): writing to a certain address does not store a value in RAM but sends a command to the device\'s registers.</p>`
      },
      {
        heading: 'Plug and play',
        html: `
          <p>When you plug in a USB or PCIe device, it tells the computer who it is with numbers: a <b>vendor ID</b> and <b>product ID</b> (for example, vendor 046D is Logitech) and a class (keyboard, storage, audio...). The OS looks for a matching driver, loads it and sets the device up: <b>plug and play</b>. If none is installed, Windows Update or the maker\'s website usually has it.</p>
          <p>You can see every device and its driver:</p>
          <ul>
            <li><b>Windows</b>: Device Manager (right-click the Start button). A yellow triangle means a driver problem.</li>
            <li><b>macOS</b>: System Information → Hardware (hold Option and choose the Apple menu).</li>
            <li><b>Linux</b>: <code>lsusb</code>, <code>lspci</code> and <code>dmesg</code> in a terminal.</li>
          </ul>`
      },
      {
        heading: 'When a device does not work',
        html: `
          <ol>
            <li><b>Physical first</b>: another cable, another port, power on, batteries charged, paired?</li>
            <li><b>Is it detected?</b> Look in Device Manager or System Information. Not listed at all suggests hardware, cable or port. Listed with a warning suggests a driver.</li>
            <li><b>Driver</b>: update, roll back (if it broke after an update), or uninstall and plug in again.</li>
            <li><b>Permissions</b>: on macOS and phones, cameras, microphones and screen recording need permission in Settings (lesson 3).</li>
            <li><b>Restart</b>: it really does clear stuck drivers and devices.</li>
            <li><b>Try another computer</b>: if the device fails there too, the device is the problem.</li>
          </ol>`
      }
    ],
    mistakes: [
      'Downloading drivers from random "driver updater" sites instead of the maker or Windows Update.',
      'Assuming a missing device is a driver problem when it does not even appear in Device Manager.',
      'Forgetting that macOS blocks the camera or microphone for an app until you allow it.',
      'Leaving an old graphics driver installed for years and missing fixes and performance gains.'
    ],
    recap: [
      'Drivers translate between the OS\'s standard requests and each device\'s commands.',
      'Class drivers make standard USB devices work without installing anything.',
      'Interrupts (a doorbell) beat polling (checking constantly) for most devices.',
      'DMA lets devices copy data to RAM by themselves; the IOMMU keeps them in bounds.',
      'Plug and play uses vendor and product IDs; Device Manager shows problems.'
    ],
    exercises: [
      {
        id: 'drv-est',
        kind: 'estimate',
        title: 'The cost of polling',
        instructions: '<p>A program polls a sensor 10,000 times a second, and each check costs about 2,000 CPU cycles. On a 3 GHz core, what <b>percentage</b> of the core does polling use, even when nothing happens?</p>',
        answer: 0.67,
        range: [0.6, 0.7],
        unit: '%',
        steps: '10,000 × 2,000 = 20,000,000 cycles a second. 20 M ÷ 3,000 M ≈ 0.0067 = <b>0.67%</b> of the core, all the time, and it stops the core from sleeping, which costs far more in battery.',
        hint: 'Cycles per second used ÷ cycles per second available.'
      },
      {
        id: 'drv-order',
        kind: 'scenario',
        type: 'order',
        title: 'Reading a file with DMA',
        instructions: '<p>Put the steps of reading a block from an SSD in order.</p>',
        items: [
          'The app asks the OS to read part of a file',
          'The OS passes the request to the SSD driver',
          'The driver tells the SSD which block to read and where in RAM to put it',
          'The SSD copies the data into RAM by DMA while the CPU does other work',
          'The SSD raises an interrupt to say it has finished',
          'The OS wakes the app, which now has its data'
        ],
        hint: 'App → OS → driver → device, then back with an interrupt.'
      },
      {
        id: 'drv-code',
        title: 'Find a driver',
        instructions: `<p>Write <code>findDriver(device, drivers)</code>. <code>device</code> is <code>{ vendor, product, cls }</code> (hex strings and a class name). <code>drivers</code> is a list of <code>{ name, vendor, product, cls }</code> where any field may be missing (meaning "any"). Prefer the most specific match: a driver matching vendor and product beats one matching only vendor, which beats one matching only the class. A driver matches only if every field it does specify is equal. Return the driver's name, or <code>'No driver'</code>.</p>`,
        starter: `function findDriver(device, drivers) {
}

const drivers = [
  { name: 'usb-hid (class driver)', cls: 'hid' },
  { name: 'logitech-generic', vendor: '046D' },
  { name: 'logitech-mx-master', vendor: '046D', product: 'C548' }
];
console.log(findDriver({ vendor: '046D', product: 'C548', cls: 'hid' }, drivers));`,
        solution: `function findDriver(device, drivers) {
  let best = null, bestScore = -1;
  for (const d of drivers) {
    const fields = ['vendor', 'product', 'cls'].filter((f) => f in d);
    if (!fields.every((f) => d[f] === device[f])) continue;
    const score = ('vendor' in d ? 2 : 0) + ('product' in d ? 2 : 0) + ('cls' in d ? 1 : 0);
    if (score > bestScore) { best = d; bestScore = score; }
  }
  return best ? best.name : 'No driver';
}

const drivers = [
  { name: 'usb-hid (class driver)', cls: 'hid' },
  { name: 'logitech-generic', vendor: '046D' },
  { name: 'logitech-mx-master', vendor: '046D', product: 'C548' }
];
console.log(findDriver({ vendor: '046D', product: 'C548', cls: 'hid' }, drivers));`,
        tests: `
          const drivers = [{ name: 'usb-hid (class driver)', cls: 'hid' }, { name: 'logitech-generic', vendor: '046D' }, { name: 'logitech-mx-master', vendor: '046D', product: 'C548' }];
          test('most specific wins', () => assertEqual(findDriver({ vendor: '046D', product: 'C548', cls: 'hid' }, drivers), 'logitech-mx-master'));
          test('vendor driver', () => assertEqual(findDriver({ vendor: '046D', product: 'AAAA', cls: 'hid' }, drivers), 'logitech-generic'));
          test('class driver', () => assertEqual(findDriver({ vendor: '1234', product: '0001', cls: 'hid' }, drivers), 'usb-hid (class driver)'));
          test('nothing matches', () => assertEqual(findDriver({ vendor: '1234', product: '0001', cls: 'audio' }, drivers), 'No driver'));
        `,
        hint: 'Skip drivers with any mismatching field, then give points for vendor and product.'
      }
    ],
    quiz: [
      { q: 'A device driver is…', options: ['A cable', 'Software that lets the OS talk to a specific device', 'The person who installs hardware', 'A type of CPU'], answer: 1, explain: 'It translates standard requests into device commands.' },
      { q: 'Why do USB keyboards work without installing anything?', options: ['They have no electronics', 'The OS has class drivers for standard device types', 'They use Bluetooth', 'They are built into the CPU'], answer: 1, explain: 'HID class.' },
      { q: 'An interrupt is…', options: ['A crash', 'A signal from a device asking the CPU for attention', 'A slow program', 'A network error'], answer: 1, explain: 'Like a doorbell.' },
      { q: 'What does DMA let a device do?', options: ['Copy data to or from RAM without the CPU moving each byte', 'Run apps', 'Overclock the CPU', 'Encrypt the disk'], answer: 0, explain: 'Direct memory access.' },
      { q: 'A yellow triangle in Windows Device Manager means…', options: ['The device is new', 'A driver or device problem', 'It is fast', 'It is wireless'], answer: 1, explain: 'Update or reinstall the driver.' },
      { q: 'A common cause of Windows blue screens is…', options: ['Buggy drivers running in the kernel', 'Too many browser tabs', 'A full Downloads folder', 'Dark mode'], answer: 0, explain: 'Drivers have high privileges.' }
    ],
    project: {
      id: 'drv-project',
      title: 'Polling versus interrupts',
      instructions: `<p>Simulate one second of a device that produces <code>events</code> (an array of times in ms, 0 to 999). Write:</p>
        <ul>
          <li><code>polling(events, intervalMs, costCycles)</code>: the CPU checks every <code>intervalMs</code> (at 0, interval, 2 × interval...) up to 999. Return <code>{ checks, cycles, avgDelay }</code>: number of checks, total cycles (checks × cost) and the average delay in ms between each event and the first check at or after it (rounded to one decimal).</li>
          <li><code>interrupts(events, costCycles)</code>: each event costs one handler run. Return <code>{ checks, cycles, avgDelay }</code> with <code>checks</code> equal to the number of events and <code>avgDelay</code> 0.</li>
        </ul>`,
      starter: `function polling(events, intervalMs, costCycles) {
}

function interrupts(events, costCycles) {
}

const events = [5, 120, 121, 500, 998];
console.log(polling(events, 10, 2000), interrupts(events, 3000));`,
      solution: `function polling(events, intervalMs, costCycles) {
  const checks = Math.floor(999 / intervalMs) + 1;
  let total = 0;
  for (const t of events) total += Math.ceil(t / intervalMs) * intervalMs - t;
  return { checks, cycles: checks * costCycles, avgDelay: events.length ? Math.round(total / events.length * 10) / 10 : 0 };
}

function interrupts(events, costCycles) {
  return { checks: events.length, cycles: events.length * costCycles, avgDelay: 0 };
}

const events = [5, 120, 121, 500, 998];
console.log(polling(events, 10, 2000), interrupts(events, 3000));`,
      tests: `
        const events = [5, 120, 121, 500, 998];
        test('polling every 10 ms', () => assertEqual(JSON.stringify(polling(events, 10, 2000)), JSON.stringify({ checks: 100, cycles: 200000, avgDelay: 3.2 })));
        test('interrupts', () => assertEqual(JSON.stringify(interrupts(events, 3000)), JSON.stringify({ checks: 5, cycles: 15000, avgDelay: 0 })));
        test('slower polling, longer delay', () => assertEqual(polling(events, 100, 2000).avgDelay, 51.2));
      `,
      hint: 'The first check at or after t is Math.ceil(t / interval) × interval. Checks happen at 0, interval, ... while ≤ 999.'
    }
  });
})();
