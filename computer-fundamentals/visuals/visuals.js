/*
 * Which picture or widget appears where in the Computer Fundamentals course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: How a Computer Works
  w('what-is-a-computer', 'Inside the box', 'pc-explode-3d', 'Pull a computer apart', 'Slide to separate the parts, then click one to see what it does.');
  w('ipos-cycle', 'Following one keypress', 'keypress-story', 'One keypress, from finger to screen', 'Step through the journey. Watch where the letter lives at each step.');
  w('ipos-cycle', 'Memory versus storage', 'ram-vs-storage', 'RAM, storage and the power cut', 'Type, save and cut the power. What survives?');
  w('von-neumann', 'The parts', 'von-neumann-story', 'The parts and the buses', 'Step through one ADD instruction travelling between the CPU and memory.');
  w('von-neumann', 'Meet the toy computer', 'toy-machine', 'The toy computer', 'Pick a program and press Next phase to watch fetch, decode and execute. You can edit the program and the inputs too.');
  w('history-of-computers', 'Personal computers to smartphones', 'history-timeline', 'Two hundred years of computing', 'Click a year, or step through with the arrows.');
  w('history-of-computers', "Moore's law and its limits", 'moore-3d', "Moore's law in 3D", 'Each bar is a real chip; the brown dot is what Moore\'s law predicts. Switch between scales.');
  w('layers-of-abstraction', 'The stack, bottom to top', 'abstraction-stack-3d', 'Clicking Save, layer by layer', 'Step down the stack, or click a layer, to see what "Save" looks like there.');
  // Chapter 2: Binary and Data
  w('bits-and-bytes', 'Counting in binary', 'byte-switches', 'Eight switches, one byte', 'Flip the switches. The same eight bits are read five different ways below.');
  w('number-systems', 'Decimal to binary and back', 'base-converter', 'Base converter', 'Type a number in any base and see the method, step by step.');
  w('number-systems', 'Hexadecimal', 'colour-cube-3d', 'The RGB colour cube', 'Every colour on a screen is a point in this cube: one byte each of red, green and blue. Move the sliders and watch the hex code.');
  w('data-units', '1,000 or 1,024?', 'drive-size', 'Where did my space go?', 'The same drive, counted two ways.');
  w('data-units', 'Bits for speed, bytes for size', 'download-timer', 'How long will it take?', 'Pick a file and a connection, then start the download.');
  w('text-encoding', 'UTF-8', 'utf8-inspector', 'UTF-8 inspector', 'Pick a sample or type anything. Each box is one character, with its code point and its bytes.');
  w('media-encoding', 'Images are grids of pixels', 'pixel-zoom', 'Pixels and bit depth', 'Zoom in, click a pixel, and slide the bit depth down.');
  w('media-encoding', 'Sound as samples', 'sampling-lab', 'The sampling lab', 'Change how often and how precisely the wave is measured. The orange line is what a computer would store.');
  w('negative-and-decimal-numbers', "Negative numbers: two's complement", 'number-wheel', 'The 4-bit number wheel', 'Step around the wheel and watch where it overflows. Switch between signed and unsigned.');
  w('negative-and-decimal-numbers', 'Why 0.1 + 0.2 is not 0.3', 'float-explorer', 'Inside a floating-point number', 'Pick a sample or type a number. See its 64 bits and the value that is really stored.');

  // Chapter 3: Logic and Circuits
  w('boolean-logic', 'Truth tables', 'gate-playground', 'Gate playground', 'Pick a gate and flip the inputs. The truth table highlights the row you are on. The last tab checks De Morgan\'s law.');
  w('transistors-and-gates', 'A switch controlled by electricity', 'transistor-3d', 'A transistor, close up', 'Slide the gate voltage and watch the channel open. Switch between the two kinds.');
  w('transistors-and-gates', 'Two kinds, working as a pair', 'cmos-gates', 'Gates made of transistors', 'Flip the inputs and see which transistors conduct.');
  w('adders', 'The full adder', 'full-adder-circuit', 'A full adder', 'Flip A, B and the carry-in. Orange wires carry a 1.');
  w('adders', 'Ripple-carry adders', 'ripple-adder-3d', 'An 8-bit ripple-carry adder', 'Choose two numbers and press Add. Watch the carry travel from right to left.');
  w('memory-circuits', 'Feedback: a circuit that remembers', 'sr-latch', 'An SR latch', 'Set, release, reset and release. The value stays when both inputs are 0.');
  w('memory-circuits', 'Flip-flops', 'clock-timing', 'Latch or flip-flop?', 'Click the D row to change the data. Compare when each one changes.');
  // Chapter 4: The CPU
  w('inside-the-cpu', 'The parts of a CPU core', 'register-cpu', 'A register CPU with flags', 'Pick a program and step through it. Watch the PC, the registers and the Z and N flags change.');
  w('inside-the-cpu', 'A real processor chip', 'cpu-die-3d', 'Inside a processor package', 'Lift the lid, then click a block on the die.');
  w('clock-and-performance', 'Instructions per cycle', 'perf-calculator', 'Clock × IPC: which chip wins?', 'Set the clock, IPC and cores of two chips, and switch between a one-thread job and a job that uses every core.');
  w('clock-and-performance', 'Power and heat', 'thermal-throttle', 'Boost, heat and throttling', 'The same chip with three kinds of cooling. Watch how long it can hold its boost clock.');
  w('cores-and-threads', 'Hyper-threading', 'cores-threads-3d', 'Four cores, with and without SMT', 'Switch SMT on and off. The small cubes are each core\'s execution units.');
  w('cores-and-threads', "Amdahl's law", 'amdahl-lab', "Amdahl's law", 'Change how much of the job is parallel and how many cores you have.');
  w('cpu-cache', 'Levels: L1, L2 and L3', 'cache-ladder-3d', 'How far away is the data?', 'Send a request to each level and compare the round trips, in real time and on a human scale.');
  w('cpu-cache', 'How a cache finds data', 'cache-sim', 'A cache, access by access', 'Pick an access pattern and a cache shape, then step through. Green squares are hits, orange are misses.');
  w('pipelining', 'A five-stage pipeline', 'pipeline-lab', 'Pipeline lab', 'Compare no pipelining with a five-stage pipeline, and switch forwarding on and off.');
  w('pipelining', 'Branch prediction', 'branch-predictor', 'A 2-bit branch predictor', 'Pick a branch pattern and step through. Watch the counter learn, and see which patterns fool it.');
  w('instruction-sets', 'CISC and RISC', 'isa-compare', 'One function, three instruction sets', 'The same C function compiled for x86-64, ARM64 and RISC-V, with the real machine-code bytes.');
  w('instruction-sets', 'RISC-V and encoding', 'riscv-encoder', 'Build a RISC-V instruction', 'Pick an operation and registers, and watch the 32 bits being assembled.');
  // Chapter 5: Other Processing Units
  w('the-gpu', 'CPU versus GPU', 'cpu-gpu-race', 'CPU versus GPU: colour every pixel', 'Both must colour the same image. Who finishes first?');
  w('the-gpu', 'The graphics pipeline', 'graphics-pipeline', 'From triangle to pixels', 'Step through the pipeline on a tiny 16 × 16 screen.');
  w('vram-and-graphics', 'What fills VRAM', 'vram-budget', 'Will it fit in VRAM?', 'Pick a resolution and a card, then turn up the textures or add an AI model.');
  w('vram-and-graphics', 'Anatomy of a graphics card', 'gpu-card-3d', 'Inside a graphics card', 'Slide to take it apart, then click the parts.');
  w('gpu-computing', 'Why AI runs on GPUs', 'matmul-grid', 'Multiplying matrices', 'Compare one core, eight cores and a GPU filling the result matrix.');
  w('gpu-computing', 'When the GPU is not worth it', 'gpu-offload', 'When does the GPU win?', 'Change the copy cost and see where the GPU starts to beat the CPU.');
  w('npus-and-accelerators', 'Low precision and quantisation', 'quantize-lab', 'Quantisation lab', 'Switch formats to see the size of a 7-billion-parameter model and how far the weights move.');
  w('soc-fpga-asic', 'What is inside an SoC', 'soc-3d', 'A phone chip at work', 'Pick a task to see which blocks wake up. Click a block for details.');
  // Chapter 6: Memory
  w('ram', 'Channels and bandwidth', 'ram-bandwidth', 'Speed, channels and latency', 'Pick a memory kit and how many channels are filled.');
  w('ram', 'How RAM is packaged', 'dimm-3d', 'Memory modules', 'Switch between a desktop stick, a laptop stick and soldered memory. Click the parts.');
  w('memory-hierarchy', 'The levels', 'memory-pyramid', 'The memory pyramid', 'Switch what the labels show, and click a level.');
  w('virtual-memory', 'The page table, the MMU and the TLB', 'page-table-sim', 'Two processes, one RAM', 'Choose a process and slide the virtual address. Watch the page table and the TLB.');
  w('swap-and-oom', 'When RAM fills up', 'memory-pressure', 'Fill up the RAM', 'Open apps on an 8 GB laptop and watch compression, swap and memory pressure.');
  w('stack-and-heap', 'The heap', 'stack-heap-viz', 'Stack, heap and garbage', 'Step through a small program and watch frames and objects come and go.');
  // Chapter 7: Storage
  w('hdd-and-ssd', 'How a hard disk works', 'hdd-3d', 'A hard disk at work', 'Compare reading eight small scattered files with one file stored in a continuous run.');
  w('hdd-and-ssd', 'How an SSD works', 'ssd-3d', 'Inside an SSD', 'Switch between an M.2 NVMe stick and a 2.5-inch SATA SSD. Click the parts.');
  w('flash-memory', 'SLC, MLC, TLC and QLC', 'cell-levels', 'How many levels can one cell hold?', 'Switch the cell type and add wear. Watch the gaps between levels shrink.');
  w('flash-memory', 'Pages, blocks and erase', 'flash-blocks', 'Pages, blocks and garbage collection', 'Write, edit and delete files, then clean up. Try it with TRIM on and off.');
  w('storage-speed', 'Sequential versus random', 'drive-compare', 'Five drives, three jobs', 'Pick a job and race the drives.');
  w('storage-speed', 'IOPS, latency and queue depth', 'iops-lab', 'Block size and queue depth', 'Slide the block size and the number of requests in flight.');
  w('file-systems', 'Fragmentation', 'fs-blocks', 'Files, blocks and fragments', 'Save, grow and delete files, then defragment. Switch between a hard disk and an SSD.');
  w('partitions-and-raid', 'RAID levels', 'raid-lab', 'RAID: fail a drive', 'Pick a RAID level, then click drives to make them fail.');
  w('backups', 'The 3-2-1 rule', 'backup-scenarios', 'Which copy survives?', 'Pick a backup setup and a disaster.');
  // Chapter 8: Motherboard, buses and ports
  w('the-motherboard', 'The main parts', 'motherboard-3d', 'A motherboard, part by part', 'Switch between ATX, Micro-ATX and Mini-ITX. Click any part.');
  w('pcie-and-buses', 'From parallel to serial', 'serial-parallel', 'Why fast links are serial', 'Turn up the clock speed and watch the parallel bits drift apart.');
  w('pcie-and-buses', 'Slots and lane budgets', 'lane-map', 'Sharing out the CPU\'s lanes', 'Pick a PCIe generation, then add a second SSD or graphics card.');
  w('firmware-and-boot', 'The boot sequence', 'boot-sequence', 'From power button to login', 'Pick a problem, press the power button, and see where the start-up stops.');
  w('usb-and-thunderbolt', 'USB speeds and names', 'usb-chain', 'The slowest link wins', 'Choose the port, the cable and the drive, and see how long a copy takes.');
  w('usb-and-thunderbolt', 'Power Delivery and charging', 'pd-charger', 'How USB-C chargers negotiate', 'Pick a charger, a device and a cable.');
  w('video-network-audio', 'How much bandwidth a screen needs', 'display-bandwidth', 'Will this screen fit down the cable?', 'Pick a resolution, refresh rate and colour depth.');
  w('power', 'Sizing and efficiency', 'psu-builder', 'Plan a power supply', 'Pick a CPU, a graphics card and an efficiency rating.');
  // Chapter 9: Input, output and devices
  w('keyboards-and-mice', 'Inside a keyboard', 'key-matrix', 'A key matrix being scanned', 'Click keys to hold them. Switch layouts, and try three corners of a rectangle with no diodes.');
  w('displays', 'Pixels and subpixels', 'subpixel-zoom', 'Zoom into a screen', 'Mix a colour with the three subpixels, and zoom in and out.');
  w('displays', 'Refresh rate and the framebuffer', 'tearing-sim', 'Tearing, V-Sync and adaptive sync', 'Change the game\'s frame rate and the sync mode.');
  w('displays', 'Panel types', 'panel-3d', 'Inside LCD and OLED panels', 'Pull the layers apart and click them.');
  w('touch-and-sensors', 'Capacitive touchscreens', 'touch-grid', 'Where is the finger?', 'Click to place fingers on the sensor grid.');
  w('touch-and-sensors', 'Camera sensors', 'bayer-demo', 'From light to a colour photo', 'Step from the scene to the raw sensor numbers and back to a photo.');
  w('printers-and-output', 'RGB for screens, CMYK for paper', 'cmyk-mixer', 'Light versus ink', 'Mix a colour and see it as light and as ink.');
  w('drivers-and-interrupts', 'Polling and interrupts', 'interrupt-vs-poll', 'Checking versus being told', 'Compare polling at different intervals with interrupts.');
  w('what-an-os-does', 'Kernel and user space', 'syscall-3d', 'A request through the layers', 'Pick a request and watch it cross from the app into the kernel and down to the hardware.');
  w('processes-and-threads', 'Process states', 'process-states', 'The life of a process', 'Step a process through ready, running, waiting and done.');
  w('processes-and-threads', 'Creating processes', 'process-tree', 'The process family tree', 'Click a process to see its parent, then end it and see what happens to its children.');
  w('scheduling', 'Scheduling strategies', 'scheduler-sim', 'Who runs next?', 'Compare three schedulers on the same jobs. Change job lengths, the time slice and the switch cost.');
  w('users-and-permissions', 'Unix permissions', 'permission-bits', 'rwx, bit by bit', 'Click the boxes to build a permission and see its chmod number.');
  w('concurrency', 'Race conditions', 'race-sim', 'The lost update', 'Step two threads by hand, then run a thousand random runs with and without a lock.');
  w('concurrency', 'Deadlock', 'deadlock-sim', 'Stuck forever', 'Two threads, two locks. Try opposite and same lock order.');
  w('shell-and-terminal', 'Moving around and handling files', 'terminal-sim', 'A safe practice terminal', 'Type real commands into a pretend file system: cd, ls, cat, grep, pipes and >.');
  w('os-family-tree', 'The Unix branch', 'family-timeline', 'Fifty years of operating systems', 'Click a system to see where it came from. Dashed lines mean shared ideas rather than shared code.');
  w('os-family-tree', 'Kernel versus the rest', 'os-stack-3d', 'Six systems, three kernels', 'Each stack is kernel, libraries and what you see. Pick a kernel to find the systems built on it.');
  w('windows-tour', 'Drives, paths and system folders', 'folder-map', 'The main folders on each system', 'Click a folder to see its full path and what lives there.');
  w('macos-tour', 'Apps, bundles and installing', 'app-bundle', 'Inside a Mac app', 'Open an app bundle like Finder\'s Show Package Contents, then uninstall it and see what stays behind.');
  w('linux-tour', 'Package managers and dependencies', 'apt-sim', 'A package manager at work', 'Install, remove and autoremove packages and watch the dependency graph.');
  w('mobile-os', 'Sandboxes and permissions', 'phone-sandbox-3d', 'Every app in its own box', 'Pick what an app tries to do and see the sandbox and permissions decide.');
  w('mobile-os', 'Battery and background limits', 'battery-sim', 'Why phones stop apps in the background', 'A rough model of a day\'s battery: compare apps polling with push notifications and deep sleep.');
  w('choosing-an-os', 'The same task, five ways', 'same-task', 'One task, five systems', 'Pick a task and see how to do it on each system.');
  w('choosing-an-os', 'Small differences, real bugs', 'portability-check', 'Will this file name work everywhere?', 'Type a file name (and optionally another file in the same folder) and check it on each system.');
  w('levels-of-language', 'Levels of language', 'language-ladder-3d', 'The ladder of languages', 'The same program at four levels, from Python down to the numbers the CPU runs.');
  w('levels-of-language', 'Three ways to translate', 'translate-race', 'Compile first, or start at once?', 'A rough model of total time for compiled, interpreted and JIT code as the job grows.');
  w('assembly-and-assemblers', 'How an assembler works', 'assembler-stepper', 'Watch a two-pass assembler', 'Step through pass 1 (symbol table) and pass 2 (machine code), then run the result on the toy computer.');
  w('how-compilers-work', 'Lexing and parsing', 'parse-tree', 'Tokens and the syntax tree', 'Type an expression and see its tokens and tree, or the error the lexer or parser reports.');
  w('how-compilers-work', 'Optimisation', 'optimiser', 'What the optimiser does', 'Switch optimisations on and off and watch the loop get cheaper.');
  w('interpreters-and-bytecode', 'Bytecode and virtual machines', 'stack-vm', 'A stack machine at work', 'An expression is compiled to bytecode; step the virtual machine and watch the stack.');
  w('jit-and-runtimes', 'Guessing and backing out', 'jit-warmup', 'Warm-up and deoptimisation', 'Time per call for one function under a JIT, and what happens when its types change.');
  w('jit-and-runtimes', 'Garbage collection', 'gc-heap-3d', 'Mark and sweep', 'Allocate objects, drop a variable, then mark and sweep the heap.');
  w('linking-and-loading', 'From many files to one program', 'linker-sim', 'The linker joins the pieces', 'Switch object files and libraries in and out and see which links succeed.');
  w('virtualization-basics', 'Two kinds of hypervisor', 'hypervisor-stack-3d', 'Type 1 and type 2 hypervisors', 'Switch between bare-metal and hosted hypervisors and click a layer to see what it does.');
  w('virtualization-basics', 'Sharing the hardware', 'consolidation', 'Many VMs on one server', 'Pack VMs onto a 32-core server and see when overcommitting CPU stops working.');
  w('hypervisors', 'Run directly, trap the dangerous parts', 'trap-emulate', 'Trap and emulate', 'Step through guest code: most instructions run directly; a few cause costly VM exits.');
  w('hypervisors', 'Live migration', 'migration-sim', 'Moving a running VM', 'Memory is copied in rounds while the VM runs; each round is smaller, until a short pause finishes the job.');
  w('using-vms', 'Snapshots and clones', 'snapshot-layers', 'Snapshots are layers', 'Write to the disk, take snapshots and revert, and watch the copy-on-write layers.');
  w('using-vms', 'Network modes', 'net-modes', 'NAT, bridged and host-only', 'Pick a network mode and see who can reach whom.');
  w('containers', 'Namespaces: what a process can see', 'namespace-view', 'One machine, three views', 'The same processes seen from the host and from inside two containers.');
  w('containers', 'Containers versus VMs', 'vm-vs-container-3d', 'VMs and containers side by side', 'The same apps as VMs and as containers: count the layers, memory and start time.');
  w('docker-basics', 'Layers and the build cache', 'layer-cache-3d', 'Which layers rebuild?', 'Change a file and rebuild: cached layers fade, rebuilt ones slide in. Then try the slow order.');
  w('cloud-and-orchestration', 'Orchestration: running many containers', 'reconcile-sim', 'An orchestrator at work', 'Crash pods, kill a node, scale up or deploy a new version, then reconcile until actual matches desired.');
  w('loading-a-page', 'Layout, paint and composite', 'render-pipeline-3d', 'The rendering pipeline', 'Pick a change to a page and see which stages the browser must run again.');
  w('loading-a-page', 'Scripts that block', 'load-waterfall', 'Blocking, defer and async', 'The same page loaded three ways: watch when the first paint happens.');
  w('devtools', 'Two ways to look at a page', 'source-vs-dom', 'View Page Source vs Inspect', 'Run the page\'s JavaScript and click around: the live DOM changes, the source never does.');
  w('devtools', 'Elements and Console', 'devtools-tour', 'A quick DevTools tour', 'What the Elements, Console, Network and Application panels show.');
  w('cookies', 'Sessions and logins', 'cookie-flow', 'A login session, step by step', 'Follow the cookie from login to logout, and see what HttpOnly hides from scripts.');
  w('cookies', 'First-party and third-party', 'tracking-sim', 'How third-party cookies track you', 'Visit sites that embed the same ad company and watch it build a profile, then block third-party cookies.');
  w('web-storage', 'Each site gets its own box: the origin', 'storage-3d', 'Every origin has its own drawers', 'Close tabs, restart, clear cookies or clear site data, and see which drawers empty.');
  w('web-storage', 'localStorage and sessionStorage', 'tabs-storage', 'Two tabs, two kinds of storage', 'Save values in one tab and see what the other tab can read.');
  w('browser-cache', 'Checking: ETags and 304', 'http-cache-sim', 'The cache on your next visit', 'Change the time since your last visit, deploy a new version, and compare fingerprinted names with plain ones.');
  w('saving-progress', 'This course is the example', 'progress-inspector', 'Your own saved progress', 'Read this course\'s real saved data (read only), then see how the loader copes with broken or old data.');
  w('what-is-the-internet', 'The physical internet', 'internet-path-3d', 'A packet\'s journey', 'Send a photo across the world in packets, then cut an undersea cable and watch them reroute.');
  w('what-is-the-internet', 'Packets: data in small pieces', 'packet-split', 'Split, send, reassemble', 'Type a message, split it into packets, send them (shuffled, one lost) and put them back together.');
  w('ip-addresses-and-dns', 'Private addresses and NAT', 'nat-sim', 'Many devices, one public address', 'Send requests from devices at home and watch the router\'s NAT table, then try connecting in from outside.');
  w('ip-addresses-and-dns', 'DNS: names to numbers', 'dns-lookup', 'A DNS lookup, step by step', 'Follow a lookup from your laptop to the root, .com and example.com servers, then see the cache at work.');
  w('packets-and-protocols', 'Protocols and layers', 'layers-3d', 'Envelopes inside envelopes', 'Wrap a web request in TCP, IP and Wi-Fi layers, one at a time.');
  w('packets-and-protocols', 'Bandwidth and latency', 'latency-bandwidth', 'Bandwidth or latency?', 'Change the line speed and the distance to the server and see what each kind of job is waiting on.');
  w('http-and-https', 'Requests and responses', 'http-explorer', 'Requests and responses', 'Pick a situation and read the real HTTP request and response, with its status code.');
  w('http-and-https', 'HTTPS: private and proven', 'https-view', 'What HTTPS hides', 'Compare what a snooper on café Wi-Fi sees with HTTP and HTTPS, and check four certificates.');
  w('home-networks', 'Ethernet and Wi-Fi', 'wifi-house', 'Wi-Fi around the house', 'Choose a band, move the router and add a mesh node to get signal into every room.');
  w('security-basics', 'Threats, vulnerabilities and risk', 'risk-matrix', 'Rank the risks', 'Move each threat\'s likelihood and impact and watch the ranking change.');
  w('security-basics', 'Defence in depth', 'defence-layers-3d', 'Layers of defence', 'Launch four kinds of attack, then switch layers off and see which ones get through.');
  w('passwords-and-mfa', 'What makes a password strong', 'password-meter', 'How long to crack?', 'Type a password and compare online guessing with an attacker holding stolen hashes.');
  w('passwords-and-mfa', 'How sites store passwords: salted hashes', 'hash-salt-demo', 'Plain, hashed, salted', 'See what a stolen database reveals with each way of storing passwords.');
  w('encryption', 'Scrambling with a key', 'caesar-wheel', 'Break the Caesar cipher', 'Change the key, then watch letter counts and brute force give the message away.');
  w('encryption', 'Symmetric and public-key encryption', 'keys-3d', 'One key or a padlock?', 'Step through sending a locked box with a shared key, then with a public padlock.');
  w('malware-and-updates', 'Updates: closing the holes', 'worm-spread-3d', 'A worm meets your patches', 'Set how many machines are patched, release the worm and watch it spread.');
  w('malware-and-updates', 'Backups beat ransomware', 'ransomware-sim', 'Which backups survive?', 'Pick your backups, let ransomware strike and try to restore.');
  w('phishing-and-scams', 'Reading a web address', 'url-inspector', 'Who is this site really?', 'Type or pick an address and see which part decides who owns it.');
  w('web-and-app-security', 'Injection: when data becomes code', 'injection-lab', 'Data becomes code', 'Try attack inputs on a login box and a comment box, then turn on the fix.');
  w('web-and-app-security', 'Firewalls and exposed services', 'firewall-sim', 'First match wins', 'Turn rules on and off and see which connections get through.');
  w('why-computers-slow-down', 'The bottleneck', 'bottleneck-pipe-3d', 'The narrowest pipe', 'Make one stage at a time four times faster and see which upgrade really helps.');
  w('why-computers-slow-down', 'How far apart the speeds are', 'latency-ladder', 'The speed ladder', 'Compare cache, RAM, SSD, hard drive and network, in real time and at human scale.');
  w('monitoring-tools', 'Reading CPU usage', 'task-manager-sim', 'A task manager', 'Pick a situation, sort by each resource to find the culprit, and try ending tasks.');
  w('monitoring-tools', 'Disk, network and energy', 'activity-graphs', 'Four graphs, five situations', 'Watch CPU, memory, disk and network change with what the computer is doing.');
  w('speeding-things-up', 'Start-up apps and background helpers', 'startup-trimmer', 'Trim the start-up list', 'Switch start-up apps off and watch the boot time and memory shrink.');
  w('speeding-things-up', 'The browser is usually the heaviest app', 'browser-tabs-ram', 'Tabs, extensions and RAM', 'Open more tabs and extensions, turn on sleeping tabs, and see when the computer starts swapping.');
  w('troubleshooting-method', 'Divide and conquer', 'divide-conquer-3d', 'Halve the suspects', 'A fault is hidden somewhere between the browser and the website. Find it in as few tests as possible.');
  w('common-problems', 'No internet', 'network-doctor', 'The no-internet doctor', 'Answer a few questions and follow the path to the likely fault.');
  w('errors-and-logs', 'Logs and log levels', 'log-explorer', 'Read a log', 'Filter by level and search to find the first error and the clue just before it.');
  w('errors-and-logs', 'Error codes', 'error-decoder', 'Decode an error', 'Pick or type an error code to see what it means and what to try.');
  w('choose-a-computer', 'From needs to a specification', 'pc-builder-3d', 'Build it for them', 'Pick a person, then choose each part to fit their tasks and budget.');
  w('program-the-toy-computer', 'The machine, one more time', 'toy-ide', 'The toy computer workbench', 'Edit a program, set the inputs, then step through it or run it to the end.');
  w('set-up-a-new-computer', 'Protect the accounts', 'setup-shield', 'Which threats are covered?', 'Switch set-up steps on and see which threats each one defends against.');
  w('the-whole-journey', 'Pressing the key', 'journey-3d', 'From key press to web page', 'Follow one press of Enter through every layer of the course, with the time each step adds.');
})();
