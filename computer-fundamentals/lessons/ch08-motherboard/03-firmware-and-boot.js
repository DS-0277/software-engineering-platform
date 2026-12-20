(function () {
  window.LESSONS.push({
    id: 'firmware-and-boot',
    title: 'BIOS, UEFI and Booting',
    summary: 'What happens between pressing the power button and seeing the login screen: firmware (the old BIOS and modern UEFI), the power-on self-test, firmware settings, the boot order, boot loaders and the EFI system partition, Secure Boot, and how Macs and phones boot.',
    sections: [
      {
        heading: 'Firmware',
        html: `
          <p>When the power comes on, RAM is empty and the operating system is just files on a drive. Something has to run first. That something is <b>firmware</b>: software stored in a flash chip on the motherboard, which the CPU starts executing from a fixed address the moment it gets power.</p>
          <p>Firmware sits between hardware and software: it is software, but it ships with the board and rarely changes. Updating it ("flashing the BIOS") can add support for new CPUs or fix security holes.</p>`
      },
      {
        heading: 'BIOS and UEFI',
        html: `
          <table class="tbl">
            <tr><th></th><th>BIOS (1981 to about 2010)</th><th>UEFI (modern)</th></tr>
            <tr><td>Runs in</td><td>16-bit mode, 1 MB of memory</td><td>32 or 64-bit mode, all memory</td></tr>
            <tr><td>Finds the OS by</td><td>Running the first 512-byte sector of the drive (MBR)</td><td>Reading a boot loader file from the EFI system partition</td></tr>
            <tr><td>Partition table</td><td>MBR (2 TB limit)</td><td>GPT (Chapter 7)</td></tr>
            <tr><td>Settings screen</td><td>Text only, keyboard</td><td>Graphical, with mouse</td></tr>
            <tr><td>Security</td><td>None</td><td>Secure Boot</td></tr>
          </table>
          <p>People still say "BIOS" when they mean UEFI. Both are reached by pressing a key during startup, commonly <kbd>Del</kbd>, <kbd>F2</kbd>, <kbd>F10</kbd> or <kbd>F12</kbd> (boot menu). Windows can also restart into it from Settings → Recovery → Advanced startup.</p>`
      },
      {
        heading: 'The boot sequence',
        html: `
          <ol>
            <li><b>Power on</b>: the power supply signals "power good"; the CPU starts running the firmware.</li>
            <li><b>POST</b> (power-on self-test): the firmware checks and sets up the CPU, RAM, graphics and other devices. Problems are reported with beeps, lights or codes; a computer that does nothing at all often fails here (bad RAM seating is a classic).</li>
            <li><b>Find a boot device</b>: follow the <b>boot order</b> set in the firmware (for example, USB stick first, then the internal SSD).</li>
            <li><b>Boot loader</b>: UEFI loads a small program from the EFI system partition, such as Windows Boot Manager or GRUB on Linux. With several systems installed, it shows a menu.</li>
            <li><b>Kernel</b>: the boot loader loads the operating system's kernel into RAM and jumps to it.</li>
            <li><b>OS start-up</b>: the kernel starts drivers and system services (Chapter 10), then the login screen.</li>
          </ol>`
      },
      {
        heading: 'Settings worth knowing',
        html: `
          <ul>
            <li><b>Boot order</b> and the one-time <b>boot menu</b>: to start an installer from a USB stick.</li>
            <li><b>XMP / EXPO</b>: run memory at its rated speed instead of a slow default (Chapter 6).</li>
            <li><b>Virtualisation</b> (Intel VT-x, AMD-V/SVM): needed for virtual machines and WSL (Chapter 13); sometimes off by default.</li>
            <li><b>Secure Boot</b> and <b>TPM</b>: required by Windows 11.</li>
            <li><b>Fan curves</b>, power-on after a power cut, and temperature readouts.</li>
          </ul>
          <p>Change one thing at a time. If the computer will not start after a change, "clear CMOS" (a jumper or button on the board) resets the settings to defaults.</p>`
      },
      {
        heading: 'Secure Boot and the TPM',
        html: `
          <p><b>Malware that loads before the OS</b> (a bootkit) can hide from antivirus software entirely. <b>Secure Boot</b> prevents that: UEFI checks the digital signature of every boot loader and kernel before running it, and refuses anything not signed by a trusted key (Microsoft\'s, or a Linux distribution\'s signed shim).</p>
          <p>The <b>TPM</b> (trusted platform module) is a small security chip (or part of the CPU) that stores encryption keys and records measurements of what booted. BitLocker on Windows uses it to unlock the drive automatically only if the boot chain has not been tampered with.</p>`
      },
      {
        heading: 'Macs and phones',
        html: `
          <p>Apple Silicon Macs, iPhones and Android phones use a <b>chain of trust</b> that starts in read-only <b>boot ROM</b> inside the chip, which cannot be changed. Each stage checks the signature of the next: boot ROM → low-level boot loader → iBoot (Apple) or the bootloader (Android) → kernel. A Mac\'s startup options appear by holding the power button; Android phones can "unlock the bootloader" to install other systems, which wipes the phone and weakens this chain.</p>`
      }
    ],
    mistakes: [
      'Unplugging the computer during a firmware update: it can leave the board unable to start.',
      'Turning off Secure Boot "to fix" a problem and leaving it off.',
      'Forgetting to enable virtualisation in the firmware, then wondering why virtual machines will not start.',
      'Changing many settings at once, so you cannot tell which one broke the boot.'
    ],
    recap: [
      'Firmware in a flash chip runs first and starts the hardware.',
      'UEFI replaced BIOS: 64-bit, GPT, graphical settings and Secure Boot.',
      'Boot sequence: power on → POST → boot order → boot loader → kernel → OS services → login.',
      'Useful settings: boot order, XMP/EXPO, virtualisation, Secure Boot, TPM.',
      'Secure Boot and chains of trust check signatures so malware cannot load before the OS.'
    ],
    exercises: [
      {
        id: 'boot-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the boot in order',
        instructions: '<p>Arrange the steps from pressing the power button to the login screen.</p>',
        items: [
          'The CPU starts running firmware from the motherboard\'s flash chip',
          'POST checks the CPU, RAM and devices',
          'The firmware picks a drive from the boot order',
          'The boot loader runs from the EFI system partition',
          'The kernel is loaded into RAM and starts',
          'Drivers and services start, then the login screen appears'
        ],
        hint: 'Firmware first, operating system last.'
      },
      {
        id: 'boot-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which setting?',
        instructions: '<p>Which firmware setting solves each problem?</p>',
        buckets: ['Boot order / boot menu', 'XMP or EXPO', 'Virtualisation', 'Secure Boot and TPM'],
        items: [
          { text: 'You want to install Linux from a USB stick', bucket: 'Boot order / boot menu', why: 'Start from the stick.' },
          { text: 'Your 6000 MT/s RAM shows as 4800', bucket: 'XMP or EXPO', why: 'Load the memory profile.' },
          { text: 'A virtual machine app says hardware acceleration is unavailable', bucket: 'Virtualisation', why: 'VT-x or AMD-V is off.' },
          { text: 'The Windows 11 installer says this PC does not meet the requirements', bucket: 'Secure Boot and TPM', why: 'Both are required.' }
        ],
        hint: 'Match the symptom to the hardware feature.'
      },
      {
        id: 'boot-code',
        title: 'Follow the boot order',
        instructions: `<p>Write <code>pickBoot(order, devices)</code>. <code>order</code> is a list of device names in priority order; <code>devices</code> maps each name to <code>{ present, bootable, signed }</code>. Also take a third argument <code>secureBoot</code> (true or false). Return the first device that is present and bootable (and, with Secure Boot on, signed), or <code>'No bootable device'</code>.</p>`,
        starter: `function pickBoot(order, devices, secureBoot) {
}

const devs = { usb: { present: true, bootable: true, signed: false }, ssd: { present: true, bootable: true, signed: true } };
console.log(pickBoot(['usb', 'ssd'], devs, true), pickBoot(['usb', 'ssd'], devs, false));`,
        solution: `function pickBoot(order, devices, secureBoot) {
  for (const name of order) {
    const d = devices[name];
    if (!d || !d.present || !d.bootable) continue;
    if (secureBoot && !d.signed) continue;
    return name;
  }
  return 'No bootable device';
}

const devs = { usb: { present: true, bootable: true, signed: false }, ssd: { present: true, bootable: true, signed: true } };
console.log(pickBoot(['usb', 'ssd'], devs, true), pickBoot(['usb', 'ssd'], devs, false));`,
        tests: `
          const devs = { usb: { present: true, bootable: true, signed: false }, ssd: { present: true, bootable: true, signed: true }, net: { present: true, bootable: false, signed: true } };
          test('Secure Boot skips the unsigned stick', () => assertEqual(pickBoot(['usb', 'ssd'], devs, true), 'ssd'));
          test('without Secure Boot the stick wins', () => assertEqual(pickBoot(['usb', 'ssd'], devs, false), 'usb'));
          test('missing device skipped', () => assertEqual(pickBoot(['dvd', 'ssd'], devs, true), 'ssd'));
          test('nothing bootable', () => assertEqual(pickBoot(['net'], devs, false), 'No bootable device'));
        `,
        hint: 'Loop through the order, skip anything missing, not bootable, or unsigned when Secure Boot is on.'
      }
    ],
    quiz: [
      { q: 'Where is the firmware stored?', options: ['On the SSD', 'In a flash chip on the motherboard', 'In RAM', 'In the cloud'], answer: 1, explain: 'It must run before any drive is read.' },
      { q: 'POST stands for…', options: ['Power-on self-test', 'Program operating system task', 'Primary OS transfer', 'Post-boot cleanup'], answer: 0, explain: 'Checks hardware at startup.' },
      { q: 'A UEFI computer finds the operating system by…', options: ['Running sector 0 of the drive', 'Loading a boot loader file from the EFI system partition', 'Asking the internet', 'Reading the TPM'], answer: 1, explain: 'BIOS used the MBR sector.' },
      { q: 'Secure Boot protects against…', options: ['Slow boot times', 'Malware that loads before the operating system', 'Phishing emails', 'Overheating'], answer: 1, explain: 'It checks signatures of boot loaders and kernels.' },
      { q: 'To start an OS installer from a USB stick you usually…', options: ['Use the boot menu or change the boot order', 'Format the SSD first', 'Disable the CPU', 'Remove the RAM'], answer: 0, explain: 'Often F12 or F8 at startup.' },
      { q: 'What does "clear CMOS" do?', options: ['Wipes the SSD', 'Resets firmware settings to defaults', 'Updates Windows', 'Removes viruses'], answer: 1, explain: 'A rescue after a bad setting.' }
    ],
    project: {
      id: 'boot-project',
      kind: 'decision',
      title: 'Diagnose three computers that will not start',
      instructions: `<p>For each, say which stage of the boot sequence failed, why, and what to try.</p>
        <ul>
          <li><b>Ana</b> built a new PC. Fans spin and lights come on, but nothing appears on screen and a red "DRAM" light stays lit on the board.</li>
          <li><b>Ben</b> sees the maker\'s logo, then "No bootable device found. Insert boot media."</li>
          <li><b>Cleo</b> sees the logo and the Windows spinner, then a blue screen with "INACCESSIBLE_BOOT_DEVICE" after she changed a storage setting in the firmware.</li>
        </ul>`,
      prompts: [
        { label: 'Ana: stage, cause, fix', rows: 3 },
        { label: 'Ben: stage, cause, fix', rows: 3 },
        { label: 'Cleo: stage, cause, fix', rows: 3 }
      ],
      checklist: [
        'Ana: POST fails at memory; reseat RAM, try one stick, check slots and compatibility',
        'Ben: the firmware found no boot loader; check the boot order, that the SSD is detected, and the EFI partition',
        'Cleo: the kernel started but cannot reach its drive with the new setting; undo the change (for example RAID/RST back to AHCI)',
        'Uses the stages of the boot sequence to narrow the problem down'
      ],
      model: `<p><b>Ana</b>: POST stopped at the memory check (that is what the DRAM light means). Reseat the RAM firmly until it clicks, try one stick in the slot the manual recommends, and check the board supports that memory. Updating the firmware can help with newer RAM.</p>
        <p><b>Ben</b>: POST passed, but no device in the boot order had a boot loader. Check in the firmware that the SSD is detected and first in the boot order; if it is, the EFI partition may be damaged, so use the installer\'s repair tools.</p>
        <p><b>Cleo</b>: the boot loader and kernel ran, but the kernel no longer has the right driver for the drive in the new mode. Change the setting back (for example, from RAID/Intel RST back to AHCI) and Windows will start again.</p>`,
      hint: 'How far did each one get? Lights only, logo, or Windows starting?'
    }
  });
})();
