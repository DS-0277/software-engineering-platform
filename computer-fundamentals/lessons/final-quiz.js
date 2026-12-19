/*
 * The Computer Fundamentals final exam (grows as chapters are added; Chapters 1 to 3 so far).
 */
window.FINAL_QUIZ = {
  title: 'Final exam',
  summary: 'Questions from every chapter, mixing ideas, scenarios and numbers. You need 70% to pass, and you can retake it as often as you like.',
  questions: [
    // Chapter 1: How a Computer Works
    { q: 'What makes a computer different from a pocket calculator?', options: ['It is faster', 'It runs a stored program that can be swapped, so it can do any job', 'It has a screen', 'It uses electricity'], answer: 1, explain: 'General-purpose because the program is stored and replaceable.' },
    { q: 'The UEFI that starts a PC is an example of…', options: ['Hardware', 'Application software', 'Firmware', 'A driver'], answer: 2, explain: 'Software stored in a chip on the motherboard.' },
    { q: 'You type for an hour without saving and the power goes off. Your typing was lost because it was only in…', options: ['The SSD', 'RAM', 'The GPU', 'The keyboard'], answer: 1, explain: 'RAM is volatile; Save copies to storage.' },
    { q: 'Which is an input device?', options: ['A speaker', 'A printer', 'A microphone', 'A monitor'], answer: 2, explain: 'It brings data in.' },
    { q: 'In the stored-program design, where do instructions live?', options: ['In a separate wired panel', 'In the same memory as the data', 'Only on the hard drive', 'Inside the keyboard'], answer: 1, explain: 'Von Neumann\'s key idea.' },
    { q: 'Which register holds the address of the next instruction?', options: ['Accumulator', 'Program counter', 'Instruction register', 'Stack'], answer: 1, explain: 'Fetch reads from the address in the PC.' },
    { q: 'On the course\'s toy computer, what does 620 do?', options: ['ADD cell 20', 'Jump to cell 20 if ACC is zero', 'Output 620', 'Store into cell 20'], answer: 1, explain: '6 = JZ.' },
    { q: 'The von Neumann bottleneck is eased mainly by…', options: ['Bigger screens', 'Caches close to the CPU', 'More USB ports', 'Larger SSDs'], answer: 1, explain: 'Most memory accesses then stay inside the CPU.' },
    { q: 'What did the transistor replace?', options: ['Punched cards', 'Vacuum tubes', 'Hard drives', 'Keyboards'], answer: 1, explain: 'Smaller, cooler, more reliable switches.' },
    { q: 'Moore\'s law is about…', options: ['Clock speeds doubling', 'Transistor counts doubling about every two years', 'Prices doubling', 'Screens doubling in size'], answer: 1, explain: 'An observation that held for about 50 years.' },
    { q: 'Why did CPUs become multi-core around 2005?', options: ['Software demanded it', 'Raising clock speed further made chips too hot, so extra transistors went into more cores', 'Moore\'s law stopped', 'Cores are cheaper than transistors'], answer: 1, explain: 'Dennard scaling ended.' },
    { q: 'Which layer is the contract between hardware and software?', options: ['The application', 'The instruction set', 'The file system', 'The transistor'], answer: 1, explain: 'Chips that share an ISA run the same software.' },
    // Chapter 2: Binary and Data
    { q: 'How many patterns can 10 bits make?', options: ['10', '100', '1,024', '2,048'], answer: 2, explain: '2¹⁰.' },
    { q: 'What is 11001 in decimal?', options: ['25', '19', '11001', '13'], answer: 0, explain: '16 + 8 + 1.' },
    { q: 'What is 0xFF in decimal?', options: ['15', '16', '255', '256'], answer: 2, explain: '15 × 16 + 15.' },
    { q: 'One hex digit stands for exactly…', options: ['2 bits', '4 bits', '8 bits', '16 bits'], answer: 1, explain: 'That is why a byte is two hex digits.' },
    { q: 'A file of 400 MB on a 40 Mbps connection takes at least…', options: ['10 s', '80 s', '16 s', '400 s'], answer: 1, explain: '400 × 8 = 3,200 Mb ÷ 40 = 80 s.' },
    { q: 'A "512 GB" SSD shows as 476 GB in Windows. Why?', options: ['It is faulty', 'Windows counts in 1,024s but still says GB', 'Windows hides 36 GB', 'The SSD shrinks over time'], answer: 1, explain: '512 × 10⁹ ÷ 2³⁰ ≈ 476.' },
    { q: 'How many bytes does "€" take in UTF-8?', options: ['1', '2', '3', '4'], answer: 2, explain: 'U+20AC is in the 3-byte range.' },
    { q: '"naïve" shows as "naÃ¯ve". The fix is to…', options: ['Change the font', 'Read the text as UTF-8, the encoding it was written in', 'Use a bigger screen', 'Delete the accent'], answer: 1, explain: 'Mojibake comes from decoding with the wrong encoding.' },
    { q: 'A raw 1000 × 1000 image with 3 bytes per pixel is about…', options: ['3 KB', '1 MB', '3 MB', '3 GB'], answer: 2, explain: '3,000,000 bytes.' },
    { q: 'Which format would you use for a screenshot of text?', options: ['JPEG', 'MP3', 'PNG', 'H.264'], answer: 2, explain: 'Lossless keeps sharp edges.' },
    { q: 'In 8-bit two\'s complement, 10000000 is…', options: ['128', '−0', '−128', '−1'], answer: 2, explain: 'The top bit is worth −128.' },
    { q: 'Why should money not be stored in floating point?', options: ['Floats are slow', 'Decimal fractions like 0.1 cannot be stored exactly, so totals drift', 'Floats cannot be negative', 'Banks forbid it'], answer: 1, explain: 'Use integer cents or a decimal type.' },
    // Chapter 3: Logic and Circuits
    { q: 'A XOR B is 1 when…', options: ['Both are 1', 'The inputs are different', 'Both are 0', 'Always'], answer: 1, explain: 'Exclusive or.' },
    { q: 'NOT (A AND B) is the same as…', options: ['NOT A AND NOT B', 'NOT A OR NOT B', 'A OR B', 'A XOR B'], answer: 1, explain: 'De Morgan\'s law.' },
    { q: 'An nMOS transistor conducts when its gate is…', options: ['0', '1', 'Disconnected', 'Hot'], answer: 1, explain: 'pMOS is the opposite.' },
    { q: 'Why is NAND the favourite gate in chips?', options: ['It is the only gate', 'It is cheap (4 transistors) and can build every other gate', 'It never switches', 'It stores data'], answer: 1, explain: 'Universal and cheap in CMOS.' },
    { q: 'A half adder\'s outputs are…', options: ['sum = A AND B, carry = A OR B', 'sum = A XOR B, carry = A AND B', 'sum = A OR B, carry = NOT A', 'sum = NOT B, carry = A'], answer: 1, explain: 'Compare with the truth table of one binary column.' },
    { q: 'What makes a circuit able to remember a bit?', options: ['A faster clock', 'Feedback: outputs wired back into inputs, as in a latch', 'More XOR gates', 'A bigger power supply'], answer: 1, explain: 'Cross-coupled gates hold their state.' },
    { q: 'A D flip-flop captures its input…', options: ['Continuously', 'On the rising edge of the clock', 'Only at power-on', 'When the output is 0'], answer: 1, explain: 'Like a photo taken on the beat.' },
    { q: 'Main memory (RAM sticks) uses…', options: ['SRAM: 6 transistors per bit', 'DRAM: 1 transistor and a capacitor per bit, refreshed regularly', 'Flip-flops', 'Flash'], answer: 1, explain: 'Dense and cheap; caches use SRAM.' },
    { q: 'What does the program counter hold?', options: ['The number of running programs', 'The last result', 'The address of the next instruction', 'The clock speed'], answer: 2, explain: 'A jump writes a new address into it.' },
    { q: 'A core at 3 GHz with an IPC of 4 runs how many instructions per second?', options: ['7 billion', '12 billion', '3 billion', '0.75 billion'], answer: 1, explain: 'IPC × clock = 4 × 3 billion.' },
    { q: 'Why does a thin laptop often slow down during a long video export?', options: ['The SSD fills up', 'Video export only uses one core', 'The battery runs out of threads', 'Thermal throttling: it reaches its temperature limit and lowers its clock'], answer: 3, explain: 'Cooling sets the sustained speed.' },
    { q: '"8 cores, 16 threads" means…', options: ['8 physical cores, each running 2 threads with SMT (hyper-threading)', '16 physical cores', '8 cores and 8 GPUs', '16 cores with half disabled'], answer: 0, explain: 'SMT adds roughly 15 to 30%, not double.' },
    { q: 'A job is 75% parallel. What is the most any number of cores can speed it up?', options: ['75×', '4×', '7.5×', 'Unlimited'], answer: 1, explain: '1 ÷ (1 − 0.75) = 4 (Amdahl\'s law).' },
    { q: 'Which is usually the fastest and smallest cache?', options: ['L2', 'L3', 'L1', 'RAM'], answer: 2, explain: 'L1 is per core and about 1 ns away.' },
    { q: 'What happens when the branch predictor guesses wrong?', options: ['The program gives a wrong result', 'The CPU restarts', 'Nothing', 'The wrongly started work is flushed and the right path fetched, costing time'], answer: 3, explain: 'Only time is lost, about 15 to 20 cycles.' },
    { q: 'Why can\'t an app built only for x86-64 run natively on an Apple Silicon Mac?', options: ['Apple Silicon uses the ARM instruction set, so the machine code means something different; Rosetta 2 translates it', 'Macs block all old apps', 'x86 apps need more RAM', 'Apple Silicon has no registers'], answer: 0, explain: 'Different ISAs, different machine code.' }
  ]
};
