(function () {
  window.LESSONS.push({
    id: 'what-is-a-computer',
    title: 'What Is a Computer?',
    summary: 'A computer is a machine that follows stored instructions to turn input into output. Hardware, software and firmware, the main parts inside the box, the many shapes computers come in, and the kinds of software that run on them.',
    sections: [
      {
        heading: 'A machine that follows instructions',
        html: `
          <p>A <b>computer</b> is a machine that takes in data, works on it by following a list of instructions, keeps results, and gives something back. The list of instructions is called a <b>program</b>, and the important word is <b>stored</b>: the program sits inside the machine, in memory, and can be swapped for a different one in a moment.</p>
          <p>That is what separates a computer from other clever machines:</p>
          <ul>
            <li>A <b>pocket calculator</b> can only do the jobs wired into it. You cannot install a music player on it.</li>
            <li>A <b>washing machine timer</b> follows steps, but always the same few programs, fixed at the factory.</li>
            <li>A <b>computer</b> is <b>general-purpose</b>: the same hardware writes essays, plays films, runs games and trains AI models, just by loading a different program.</li>
          </ul>
          <p>This idea, one machine that becomes any machine by changing its program, was described by Alan Turing in 1936 and built into real hardware in the late 1940s. You will meet it properly in the lesson on the von Neumann design.</p>`
      },
      {
        heading: 'Hardware, software and firmware',
        html: `
          <p>Everything in a computer falls into one of three groups:</p>
          <table class="tbl">
            <tr><th></th><th>What it is</th><th>Examples</th><th>Can you change it?</th></tr>
            <tr><td><b>Hardware</b></td><td>The physical parts you can touch</td><td>Processor, memory chips, SSD, screen, keyboard, cables</td><td>Only by swapping parts</td></tr>
            <tr><td><b>Software</b></td><td>Programs and data, stored as bits</td><td>Windows, macOS, a browser, a game, a document</td><td>Easily: install, update, delete</td></tr>
            <tr><td><b>Firmware</b></td><td>Software stored in a chip on a piece of hardware, that makes that hardware work</td><td>The BIOS/UEFI that starts a PC, the code inside an SSD, a keyboard or a TV remote</td><td>Rarely, with a special "firmware update"</td></tr>
          </table>
          <p>A good way to remember it: hardware is the <b>body</b>, software is the <b>thoughts</b>, and firmware is the <b>reflexes</b> built into each organ, so it works before any thinking starts.</p>
          <p>Between hardware and the rest of the software sit <b>device drivers</b>: small programs that teach the operating system how to talk to one particular printer, graphics card or webcam. You will meet them again in Chapter 9.</p>`,
        tip: 'If a device "only works after you install the driver", the hardware was fine all along: the operating system just did not know how to talk to it.'
      },
      {
        heading: 'Inside the box',
        html: `
          <p>Open a desktop computer and you find the same main parts every time. Laptops and phones have them too, just squeezed together, often onto one board or even one chip.</p>
          <ul>
            <li><b>CPU (processor):</b> follows the program's instructions, billions per second. The "brain".</li>
            <li><b>RAM (memory):</b> fast, temporary workspace for the programs and data in use right now. Emptied when the power goes off.</li>
            <li><b>Storage (SSD or hard drive):</b> keeps files and installed programs when the power is off. Much bigger and slower than RAM.</li>
            <li><b>GPU (graphics processor):</b> draws the screen and does massively parallel maths (games, video, AI).</li>
            <li><b>Motherboard:</b> the big circuit board that connects everything, with slots, sockets, wiring and ports.</li>
            <li><b>Power supply (PSU):</b> turns mains electricity into the steady low voltages the parts need.</li>
            <li><b>Cooling:</b> fans and heat sinks that carry away the heat the chips make.</li>
          </ul>
          <p>Use the scene below to pull the computer apart and find each part. Later chapters give each one a whole chapter of its own.</p>`
      },
      {
        heading: 'Many shapes of computer',
        html: `
          <p>Computers come in very different sizes, but they all share the same parts and ideas:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>What makes it different</th></tr>
            <tr><td><b>Desktop</b></td><td>Separate screen and keyboard, easy to upgrade, plenty of room for cooling.</td></tr>
            <tr><td><b>Laptop</b></td><td>Everything in one portable case with a battery; parts are smaller and often soldered on.</td></tr>
            <tr><td><b>Phone and tablet</b></td><td>A whole computer on one chip (a <i>system on a chip</i>, or SoC), with a touchscreen, radios and sensors.</td></tr>
            <tr><td><b>Server</b></td><td>No screen; sits in a data centre rack serving many users at once, built to run 24/7.</td></tr>
            <tr><td><b>Embedded computer</b></td><td>A tiny computer inside another product: a microwave, a car (a modern car has dozens), a smart bulb. Usually runs one program forever.</td></tr>
            <tr><td><b>Supercomputer</b></td><td>Thousands of servers joined by very fast links, working on one huge problem (weather, physics, AI training).</td></tr>
          </table>
          <p>There are far more embedded computers in the world than laptops and phones put together. Most of them you never notice.</p>`
      },
      {
        heading: 'Kinds of software',
        html: `
          <p>Software is usually split into two families:</p>
          <ul>
            <li><b>System software</b> runs the computer itself: the <b>operating system</b> (Windows, macOS, Linux, Android, iOS), device drivers, firmware, and utilities such as backup or disk tools.</li>
            <li><b>Application software</b> (apps) does jobs for people: browsers, word processors, games, music players, banking apps.</li>
          </ul>
          <p>The operating system sits in the middle. Apps never talk to the hardware directly; they ask the operating system ("open this file", "draw this window", "send this over the network"), and the operating system uses drivers to do it. That is why the same app can run on thousands of different computer models. Chapters 10 and 11 are all about operating systems.</p>`
      }
    ],
    mistakes: [
      'Calling storage "memory": a phone with "128 GB" has 128 GB of storage; its memory (RAM) is more like 8 GB.',
      'Thinking firmware is hardware because it lives in a chip: it is software, and it can have bugs and get updates.',
      'Assuming a faster CPU fixes every slow computer: the bottleneck may be RAM, storage or the network (Chapter 17).',
      'Thinking only laptops and phones are computers: routers, cars, TVs and washing machines are full of them.'
    ],
    recap: [
      'A computer follows a stored program, so one machine can do many jobs.',
      'Hardware is physical; software is programs and data; firmware is software built into hardware.',
      'The main parts: CPU, RAM, storage, GPU, motherboard, power supply and cooling.',
      'Phones, laptops, servers and embedded devices all share the same basic design.',
      'System software (the operating system, drivers, firmware) runs the machine; applications do jobs for people.'
    ],
    exercises: [
      {
        id: 'wic-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Hardware, software or firmware?',
        instructions: '<p>Sort each item into the right group.</p>',
        buckets: ['Hardware', 'Software', 'Firmware'],
        items: [
          { text: 'A stick of RAM', bucket: 'Hardware', why: 'A physical part.' },
          { text: 'The web browser you are using', bucket: 'Software', why: 'An application, installed and updated freely.' },
          { text: 'The UEFI that starts your PC before Windows loads', bucket: 'Firmware', why: 'Stored in a chip on the motherboard; it runs first.' },
          { text: 'A USB cable', bucket: 'Hardware', why: 'You can touch it.' },
          { text: 'macOS', bucket: 'Software', why: 'An operating system is software.' },
          { text: 'The control program inside an SSD that decides where data goes', bucket: 'Firmware', why: 'It ships inside the drive and makes that hardware work.' },
          { text: 'A photo you took', bucket: 'Software', why: 'Data stored as bits counts as software in this sense, not hardware.' }
        ],
        hint: 'Can you touch it? Does it live inside one device and make it work?'
      },
      {
        id: 'wic-shape',
        kind: 'scenario',
        type: 'choice',
        title: 'Which kind of computer?',
        instructions: '<p>A company needs a computer that sits in a locked room, has no screen, and answers requests from 50,000 customers day and night. Which kind fits?</p>',
        options: [
          { text: 'A gaming desktop', why: 'Built for one person at a desk, with a powerful GPU it does not need.' },
          { text: 'A server', why: 'Yes. Servers run without screens, serve many users, and are built to stay on 24/7.' },
          { text: 'An embedded computer', why: 'Embedded computers run one small job inside a product; they are far too small.' },
          { text: 'A tablet', why: 'Personal, battery-powered and not built for heavy continuous load.' }
        ],
        answer: 1,
        hint: 'No screen, many users, always on.'
      },
      {
        id: 'wic-family',
        kind: 'scenario',
        type: 'sort',
        title: 'System or application software?',
        instructions: '<p>Sort each program.</p>',
        buckets: ['System software', 'Application software'],
        items: [
          { text: 'Windows 11', bucket: 'System software', why: 'An operating system.' },
          { text: 'A printer driver', bucket: 'System software', why: 'Lets the OS talk to hardware.' },
          { text: 'Spotify', bucket: 'Application software', why: 'Does a job (music) for a person.' },
          { text: 'A spreadsheet app', bucket: 'Application software', why: 'A tool for people.' },
          { text: 'The disk-checking utility built into the OS', bucket: 'System software', why: 'A utility that looks after the computer itself.' },
          { text: 'A photo-editing app', bucket: 'Application software', why: 'A tool for people.' }
        ],
        hint: 'Does it run the computer, or do a job for you?'
      }
    ],
    quiz: [
      { q: 'What makes a computer "general-purpose"?', options: ['It is very fast', 'It runs a stored program that can be swapped for another', 'It has a screen', 'It is connected to the internet'], answer: 1, explain: 'Changing the program changes what the machine does.' },
      { q: 'Firmware is…', options: ['A kind of hardware', 'Software stored in a chip on a device, that makes the device work', 'An app store', 'A type of cable'], answer: 1, explain: 'For example the UEFI on a motherboard or the code inside an SSD.' },
      { q: 'Which part keeps your files when the power is off?', options: ['RAM', 'The CPU cache', 'Storage (SSD or hard drive)', 'The GPU'], answer: 2, explain: 'RAM is emptied at power-off; storage keeps data.' },
      { q: 'A phone is advertised with "128 GB". That is its…', options: ['RAM', 'Storage', 'Processor speed', 'Screen size'], answer: 1, explain: 'Phones usually have about 4 to 12 GB of RAM.' },
      { q: 'Why can one app run on thousands of different computer models?', options: ['Apps contain drivers for every device', 'Apps ask the operating system, which uses drivers to talk to the hardware', 'All computers have identical hardware', 'Apps run in the cloud'], answer: 1, explain: 'The OS hides the hardware differences.' },
      { q: 'Which is an embedded computer?', options: ['A laptop', 'A data-centre server', 'The controller inside a microwave oven', 'A supercomputer'], answer: 2, explain: 'A small computer built into another product, running one job.' }
    ],
    project: {
      id: 'wic-project',
      kind: 'decision',
      title: 'Take a look at your own computer',
      instructions: `<p>Find out what is inside the computer or phone you are using right now, and write it down. Where to look:</p>
        <ul>
          <li><b>Windows:</b> Settings → System → About (processor, RAM, device type), and Settings → System → Storage.</li>
          <li><b>macOS:</b> Apple menu → About This Mac, then More Info (chip, memory, storage).</li>
          <li><b>Linux:</b> Settings → About, or run <code>lscpu</code>, <code>free -h</code> and <code>df -h</code> in a terminal.</li>
          <li><b>Android:</b> Settings → About phone. <b>iPhone or iPad:</b> Settings → General → About.</li>
        </ul>
        <p>Keep your answers: you will come back to them in later chapters (CPU, memory, storage and performance).</p>`,
      prompts: [
        { label: 'Device, operating system and version', rows: 2 },
        { label: 'Processor (CPU or chip) and how many cores, if shown', rows: 2 },
        { label: 'RAM (memory) and storage size, and how much storage is free', rows: 2 },
        { label: 'One thing that surprised you, or a question you want answered later in the course', rows: 2 }
      ],
      checklist: [
        'You found the operating system and its version.',
        'You named the processor or chip (for example "Intel Core i5-1235U" or "Apple M2").',
        'You kept RAM and storage apart: RAM is usually 4 to 64 GB, storage 64 GB to several TB.',
        'You noted free storage space (a nearly full drive can slow a computer down).',
        'You wrote down at least one question to check later in the course.'
      ],
      model: `<ul>
        <li><b>Device:</b> a laptop running Windows 11 Home, version 24H2.</li>
        <li><b>Processor:</b> Intel Core i5-1235U, 10 cores (2 performance + 8 efficiency), 12 threads.</li>
        <li><b>Memory and storage:</b> 16 GB RAM; 512 GB SSD with 140 GB free.</li>
        <li><b>Question:</b> why does the processor have 10 cores but 12 threads? (Answered in Chapter 4.)</li>
      </ul>`,
      hint: 'Look in your device\'s "About" page first; it lists most of this on one screen.'
    }
  });
})();
