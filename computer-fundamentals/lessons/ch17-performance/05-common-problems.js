(function () {
  window.LESSONS.push({
    id: 'common-problems',
    title: 'Fixing Common Problems',
    summary: 'Step-by-step approaches to the problems everyone meets: no internet, a computer that will not turn on or start, a frozen or crashing system, a full disk, Bluetooth and printer trouble, and a phone that drains its battery, with safe mode and recovery tools as a last resort.',
    sections: [
      {
        heading: 'No internet',
        html: `
          <p>Work outward from your device to the internet (Chapter 15):</p>
          <ol>
            <li><b>Is it just one site?</b> Try another site. If only one fails, check its status page.</li>
            <li><b>Is it just this device?</b> Try a phone on the same Wi-Fi.</li>
            <li><b>Device only</b>: toggle Wi-Fi off and on, forget and rejoin the network, restart, check aeroplane mode, disable VPN.</li>
            <li><b>All devices</b>: look at the router\'s lights, restart the router (unplug for 30 seconds), check cables, then check your provider\'s outage page.</li>
            <li>"Connected, no internet" usually means the router is fine but the link to the provider is down, or DNS is failing.</li>
          </ol>`
      },
      {
        heading: 'Won\'t turn on, won\'t start',
        html: `
          <p>These are different problems (Chapter 8):</p>
          <ul>
            <li><b>Nothing at all</b> (no lights, no fan): power. Try another socket and charger, charge for 30 minutes, check the cable. On a desktop, check the power supply switch.</li>
            <li><b>Lights and fans, but no picture</b>: the screen or graphics. Try an external monitor; check the display cable and input.</li>
            <li><b>Logo, then stuck or an error</b>: the OS or the drive. Unplug USB devices (it may be trying to boot from them), then use recovery: Windows Recovery Environment (it appears after failed starts), macOS Recovery (hold the power button on Apple silicon), or a Linux live USB.</li>
            <li>Repeated beeps or blinking lights are <b>codes</b>: look them up for your model.</li>
          </ul>`
      },
      {
        heading: 'Freezes, crashes and blue screens',
        html: `
          <ul>
            <li><b>One app crashes</b>: update it; if it crashes on one file, try another file; reset its settings; reinstall.</li>
            <li><b>The whole system freezes</b> or shows a <b>blue screen</b> (Windows) or restarts with a "your computer restarted because of a problem" message (macOS): usually drivers, faulty hardware, or overheating. Note the <b>stop code</b> on the blue screen, check what changed recently, and update or roll back drivers.</li>
            <li><b>Safe mode</b> starts the OS with only essential drivers and no start-up apps. If the problem disappears in safe mode, the cause is something that normally loads at start-up.</li>
            <li>Random crashes under load can mean failing RAM or heat; Windows Memory Diagnostic and temperature monitors help confirm.</li>
          </ul>`
      },
      {
        heading: 'Disk full, Bluetooth and printers',
        html: `
          <ul>
            <li><b>"Disk full"</b>: open the storage view, sort by size, empty the Recycle Bin or Trash, clear Downloads, offload old videos and phone backups, run Disk Clean-up (Windows) or check "System Data" (macOS) after a restart.</li>
            <li><b>Bluetooth won\'t connect</b>: make sure the device is in pairing mode and charged, toggle Bluetooth, "forget" the device and pair again, and keep it close. Many devices pair to only one host at a time.</li>
            <li><b>Printer</b>: is it on the same network, with paper and ink, and no error light? Clear the print queue, restart the printer and the computer, then remove and re-add the printer to refresh its driver.</li>
          </ul>`
      },
      {
        heading: 'Phones and the last resorts',
        html: `
          <ul>
            <li><b>Battery drains fast</b>: Settings → Battery shows which app is responsible; check location and background refresh; batteries also wear out after a few hundred cycles (Battery Health on iPhone).</li>
            <li><b>Phone hot and slow</b>: close heavy apps, remove its case while charging, update the OS, free storage.</li>
          </ul>
          <p>Last resorts, in order of how much they reset:</p>
          <ol>
            <li><b>Reset the app or its settings</b>.</li>
            <li><b>System restore / roll back</b> an update or driver.</li>
            <li><b>Reset this PC</b> keeping files, or reinstall the OS.</li>
            <li><b>Factory reset</b>: erases everything. Only with a tested backup (Chapter 7).</li>
          </ol>`
      }
    ],
    mistakes: [
      'Restarting the router when only one device is offline.',
      'Treating "won\'t turn on" and "won\'t start" as the same problem.',
      'Ignoring the stop code on a blue screen.',
      'Leaving a USB stick in so the computer tries to boot from it.',
      'Factory resetting without a backup.'
    ],
    recap: [
      'No internet: one site, one device or everything? Work outward.',
      'No power, no picture and no OS start are different problems.',
      'Note error and stop codes; safe mode isolates start-up causes.',
      'Disk full: sort by size; Bluetooth and printers: forget and re-add.',
      'Use the smallest reset that fixes it; factory reset only with a backup.'
    ],
    exercises: [
      {
        id: 'fix-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where is the fault?',
        instructions: '<p>Where should you look first?</p>',
        buckets: ['Power', 'Display', 'Operating system / drive', 'Network'],
        items: [
          { text: 'Laptop shows no lights at all when you press the power button', bucket: 'Power', why: 'No signs of life.' },
          { text: 'Fans spin and the keyboard lights up, but the screen stays black', bucket: 'Display', why: 'It is running, nothing is shown.' },
          { text: 'The logo appears, then "No bootable device"', bucket: 'Operating system / drive', why: 'It cannot find something to start.' },
          { text: 'Everything works except websites, on all devices', bucket: 'Network', why: 'A shared connection problem.' },
          { text: 'Desktop PC dead after a power cut; the switch on the back is off', bucket: 'Power', why: 'Check the supply switch and socket.' },
          { text: 'Windows restarts into "Automatic Repair" every time', bucket: 'Operating system / drive', why: 'Boot is failing.' }
        ],
        hint: 'How far does it get: nothing, running but dark, starting, or online?'
      },
      {
        id: 'fix-code',
        title: 'A network troubleshooting helper',
        instructions: `<p>Write <code>diagnose(c)</code> for a check-list object <code>c = { oneSiteOnly, otherDevicesWork, wifiConnected, routerLightsOk, providerOutage }</code> returning the first matching advice:</p>
          <ol>
            <li><code>oneSiteOnly</code> → <code>'site'</code> (check that site\'s status)</li>
            <li><code>otherDevicesWork</code> and not <code>wifiConnected</code> → <code>'rejoin'</code></li>
            <li><code>otherDevicesWork</code> → <code>'device'</code> (restart device, check VPN)</li>
            <li><code>providerOutage</code> → <code>'wait'</code></li>
            <li>not <code>routerLightsOk</code> → <code>'router'</code> (restart router, check cables)</li>
            <li>otherwise → <code>'provider'</code> (call the provider)</li>
          </ol>`,
        starter: `function diagnose(c) {
}

console.log(diagnose({ oneSiteOnly: false, otherDevicesWork: true, wifiConnected: false, routerLightsOk: true, providerOutage: false }));`,
        solution: `function diagnose(c) {
  if (c.oneSiteOnly) return 'site';
  if (c.otherDevicesWork && !c.wifiConnected) return 'rejoin';
  if (c.otherDevicesWork) return 'device';
  if (c.providerOutage) return 'wait';
  if (!c.routerLightsOk) return 'router';
  return 'provider';
}

console.log(diagnose({ oneSiteOnly: false, otherDevicesWork: true, wifiConnected: false, routerLightsOk: true, providerOutage: false }));`,
        tests: `
          const base = { oneSiteOnly: false, otherDevicesWork: false, wifiConnected: true, routerLightsOk: true, providerOutage: false };
          test('site', () => assertEqual(diagnose({ ...base, oneSiteOnly: true }), 'site'));
          test('rejoin', () => assertEqual(diagnose({ ...base, otherDevicesWork: true, wifiConnected: false }), 'rejoin'));
          test('device', () => assertEqual(diagnose({ ...base, otherDevicesWork: true }), 'device'));
          test('outage', () => assertEqual(diagnose({ ...base, providerOutage: true, routerLightsOk: false }), 'wait'));
          test('router', () => assertEqual(diagnose({ ...base, routerLightsOk: false }), 'router'));
          test('provider', () => assertEqual(diagnose(base), 'provider'));
        `,
        hint: 'A chain of ifs in exactly the listed order.'
      }
    ],
    quiz: [
      { q: 'Only your laptop has no internet; your phone on the same Wi-Fi is fine. First step?', options: ['Restart the router', 'Check the laptop\'s Wi-Fi connection and rejoin', 'Call the provider', 'Buy a new router'], answer: 1, explain: 'The network works for others.' },
      { q: 'Fans spin, but the screen is black. Try…', options: ['A new power supply', 'An external monitor', 'Reinstalling Windows', 'A new mouse'], answer: 1, explain: 'It is running; check the display.' },
      { q: 'Safe mode is useful because it…', options: ['Makes the PC faster forever', 'Starts with only essential drivers and no start-up apps', 'Deletes viruses automatically', 'Backs up files'], answer: 1, explain: 'If the problem vanishes, a start-up item is the cause.' },
      { q: 'What should you note on a Windows blue screen?', options: ['The colour', 'The stop code', 'The time', 'Nothing'], answer: 1, explain: 'Search it with what changed recently.' },
      { q: 'Before a factory reset you must…', options: ['Have a tested backup', 'Update the BIOS', 'Remove the battery', 'Nothing'], answer: 0, explain: 'It erases everything.' }
    ],
    project: {
      id: 'fix-project',
      kind: 'decision',
      title: 'A one-page help sheet',
      instructions: '<p>Write a fridge-door help sheet for a relative: for each of four problems (no internet, computer won\'t start, a frozen app, printer won\'t print), give three to five short numbered steps they can follow alone, and when to call you.</p>',
      prompts: [
        { label: 'No internet', rows: 3 },
        { label: 'Computer won\'t start', rows: 3 },
        { label: 'Frozen app', rows: 2 },
        { label: 'Printer won\'t print', rows: 3 },
        { label: 'When to call for help', rows: 2 }
      ],
      checklist: [
        'Simple checks first in every list',
        'Distinguishes one device vs all devices for internet',
        'Distinguishes no power vs no picture vs stuck at logo',
        'Safe way to end a frozen app',
        'Clear "stop and call" rules (data at risk, strange messages asking for money)'
      ],
      model: '<p><b>No internet:</b> 1) try another website; 2) try your phone on Wi-Fi; 3) if only the computer: turn Wi-Fi off and on, then restart it; 4) if everything: unplug the router for 30 seconds and wait 3 minutes.</p><p><b>Won\'t start:</b> 1) check the plug and charger; 2) unplug USB sticks; 3) hold power for 10 seconds, then press again; 4) if the screen stays black but lights are on, call me.</p><p><b>Frozen app:</b> wait 30 seconds; then Ctrl+Shift+Esc, pick the app, End task.</p><p><b>Printer:</b> paper, ink, error light? Turn printer and computer off and on; try printing again.</p><p><b>Call me:</b> if anything asks for money or remote access, if files seem missing, or before resetting anything.</p>',
      hint: 'Short steps, simplest first, and a clear point to stop.'
    }
  });
})();
