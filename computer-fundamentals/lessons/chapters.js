/*
 * The Computer Fundamentals course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'how-computers-work',
    title: 'How a Computer Works',
    summary: 'What a computer is, hardware, software and firmware, the input, process, store and output cycle, the stored-program (von Neumann) design with a toy computer you can program, a short history of computing, and the layers of abstraction that make it all manageable.',
    lessons: ['what-is-a-computer', 'ipos-cycle', 'von-neumann', 'history-of-computers', 'layers-of-abstraction']
  },
  {
    id: 'binary-data',
    title: 'Binary and Data',
    summary: 'Bits and bytes, binary, hexadecimal and octal, units like KB, KiB and Mbps (and why a 1 TB drive shows 931 GB), how text is stored (ASCII, Unicode, UTF-8), how images, sound and video become numbers, and negative and decimal numbers (two\'s complement and floating point).',
    lessons: ['bits-and-bytes', 'number-systems', 'data-units', 'text-encoding', 'media-encoding', 'negative-and-decimal-numbers']
  },
  {
    id: 'logic-circuits',
    title: 'Logic and Circuits',
    summary: 'How switches become a computer: Boolean logic and truth tables, transistors and the CMOS gates built from them, adders that do arithmetic with gates, and latches, flip-flops and registers that remember, kept in step by the clock.',
    lessons: ['boolean-logic', 'transistors-and-gates', 'adders', 'memory-circuits']
  },
  {
    id: 'cpu',
    title: 'The CPU',
    summary: 'How a processor really works: the parts of a core and the fetch, decode and execute cycle, clock speed, IPC, boost, power, heat and throttling, cores, threads and hyper-threading with Amdahl\'s law, the L1, L2 and L3 caches, pipelining and branch prediction, and the x86, ARM, Apple Silicon and RISC-V instruction sets.',
    lessons: ['inside-the-cpu', 'clock-and-performance', 'cores-and-threads', 'cpu-cache', 'pipelining', 'instruction-sets']
  },
  {
    id: 'processing-units',
    title: 'Other Processing Units',
    summary: 'The specialists beside the CPU: the GPU and its graphics pipeline, VRAM, integrated versus dedicated graphics and unified memory, GPUs for AI and other general computing, NPUs, TPUs and low-precision AI maths, and systems on a chip, FPGAs and ASICs.',
    lessons: ['the-gpu', 'vram-and-graphics', 'gpu-computing', 'npus-and-accelerators', 'soc-fpga-asic']
  },
  {
    id: 'memory',
    title: 'Memory',
    summary: 'Working memory from the chip to the program: RAM types, DDR speeds, channels and latency, the memory hierarchy from registers to the cloud, virtual memory, pages and page tables, swap, compression and running out of memory, and how programs use the stack and the heap (and leak memory).',
    lessons: ['ram', 'memory-hierarchy', 'virtual-memory', 'swap-and-oom', 'stack-and-heap']
  },
  {
    id: 'storage',
    title: 'Storage',
    summary: 'Where files live when the power is off: hard disks and SSDs, SATA and NVMe, how flash memory stores bits and wears out, sequential and random speed, IOPS and queue depth, file systems (NTFS, APFS, ext4, FAT32, exFAT), partitions, formatting and RAID, and backups that actually save you.',
    lessons: ['hdd-and-ssd', 'flash-memory', 'storage-speed', 'file-systems', 'partitions-and-raid', 'backups']
  },
  {
    id: 'motherboard',
    title: 'Motherboard, Buses and Ports',
    summary: 'How the parts connect and start: the motherboard and its form factors, buses and PCI Express lanes, BIOS, UEFI, Secure Boot and the boot sequence, USB, USB-C and Thunderbolt, HDMI, DisplayPort, Ethernet and audio ports, and power supplies, chargers and batteries.',
    lessons: ['the-motherboard', 'pcie-and-buses', 'firmware-and-boot', 'usb-and-thunderbolt', 'video-network-audio', 'power']
  },
  {
    id: 'devices',
    title: 'Input, Output and Devices',
    summary: 'How the computer meets the world: keyboards, mice and touchpads, displays from pixels to OLED and refresh rates, touchscreens, cameras and phone sensors, printers, speakers and other output, and how the operating system talks to every device with drivers, interrupts and DMA.',
    lessons: ['keyboards-and-mice', 'displays', 'touch-and-sensors', 'printers-and-output', 'drivers-and-interrupts']
  },
  {
    id: 'os-core',
    title: 'Operating System Core Concepts',
    summary: 'What the operating system really does: the kernel, user mode and system calls, processes and threads, scheduling and context switches, the file tree, users and permissions, race conditions, locks and deadlock, and the shell and terminal.',
    lessons: ['what-an-os-does', 'processes-and-threads', 'scheduling', 'users-and-permissions', 'concurrency', 'shell-and-terminal']
  },
  {
    id: 'os-tour',
    title: 'A Tour of Operating Systems',
    summary: 'The systems you will actually meet: the Unix and Windows NT families, then Windows, macOS, Linux, Android and iOS in turn, with their folders, apps, settings, security and tools, and how to work across them and choose between them.',
    lessons: ['os-family-tree', 'windows-tour', 'macos-tour', 'linux-tour', 'mobile-os', 'choosing-an-os']
  },
  {
    id: 'translators',
    title: 'Translators, Compilers and Interpreters',
    summary: 'How the code people write becomes something a CPU can run: machine code and assembly, assemblers, the stages of a compiler, interpreters and bytecode virtual machines, JIT compilers and garbage collection, and linking, loading and build tools. You will build an assembler, a tiny compiler and a stack VM for the toy computer.',
    lessons: ['levels-of-language', 'assembly-and-assemblers', 'how-compilers-work', 'interpreters-and-bytecode', 'jit-and-runtimes', 'linking-and-loading']
  },
  {
    id: 'virtualization',
    title: 'Virtualization and Containers',
    summary: 'How one physical computer is shared: virtual machines and hypervisors (type 1 and type 2), trap and emulate, hardware support, snapshots and network modes, then containers with namespaces and cgroups, Docker images, layers and Compose, and where it all leads: cloud VMs, Kubernetes, serverless, microVMs and WSL 2.',
    lessons: ['virtualization-basics', 'hypervisors', 'using-vms', 'containers', 'docker-basics', 'cloud-and-orchestration']
  },
  {
    id: 'browsers',
    title: 'How Browsers Work',
    summary: 'What happens inside the browser: loading and drawing a page, DevTools and the difference between Inspect and View Page Source, cookies and sessions, localStorage, sessionStorage and IndexedDB, the HTTP cache and service workers, and how web apps (this course included) save your progress.',
    lessons: ['loading-a-page', 'devtools', 'cookies', 'web-storage', 'browser-cache', 'saving-progress']
  },
  {
    id: 'internet',
    title: 'Internet Basics',
    summary: 'A light tour of how the internet works, ahead of the full networking course: a network of networks and its cables, packets, IP addresses, NAT and DNS, protocol layers, TCP and UDP, ports, bandwidth and latency, HTTP and HTTPS, and your home network and Wi-Fi.',
    lessons: ['what-is-the-internet', 'ip-addresses-and-dns', 'packets-and-protocols', 'http-and-https', 'home-networks']
  },
  {
    id: 'security',
    title: 'Security Fundamentals',
    summary: 'Keeping computers, data and people safe: threats, risk and defence in depth, passwords, password managers, MFA and passkeys, encryption, hashing and signatures, malware, updates and ransomware-proof backups, phishing and scams, and a light first look at web and app security.',
    lessons: ['security-basics', 'passwords-and-mfa', 'encryption', 'malware-and-updates', 'phishing-and-scams', 'web-and-app-security']
  },
  {
    id: 'performance',
    title: 'Performance and Troubleshooting',
    summary: 'Making computers fast and fixing them when they break: bottlenecks and the speed ladder, Task Manager, Activity Monitor and htop, practical speed-ups and upgrades, a step-by-step troubleshooting method, fixes for everyday problems, and reading error messages and logs.',
    lessons: ['why-computers-slow-down', 'monitoring-tools', 'speeding-things-up', 'troubleshooting-method', 'common-problems', 'errors-and-logs']
  },
  {
    id: 'capstones',
    title: 'Capstones and Final Exam',
    summary: 'Pull the whole course together: choose the right computer for real people, write programs for the toy computer, set up and secure a new machine from first boot, and follow a key press all the way to a web page. Then take the final exam, with questions from every chapter.',
    lessons: ['choose-a-computer', 'program-the-toy-computer', 'set-up-a-new-computer', 'the-whole-journey']
  }
];
