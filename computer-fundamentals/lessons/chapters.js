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
  }
];
