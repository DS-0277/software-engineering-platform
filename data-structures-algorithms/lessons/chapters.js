/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'thinking',
    title: 'Thinking in Algorithms',
    summary: 'What a data structure and an algorithm are, the Python you need, counting steps, making a plan from a problem, and knowing that your answer is right.',
    lessons: ['what-is-dsa', 'python-you-need', 'counting-steps', 'problem-to-plan', 'is-it-correct']
  },
  {
    id: 'big-o',
    title: 'Big-O: How Cost Grows',
    summary: 'How to say what an algorithm costs, how to read it from the code, and how to check it with a clock.',
    lessons: ['growth', 'reading-cost', 'logarithms', 'memory-cost', 'bounds', 'measuring']
  },
  {
    id: 'arrays',
    title: 'Arrays and Strings',
    summary: 'How arrays lie in memory, what each operation costs, and five patterns that solve most array problems: prefix sums, two pointers, sliding window, running best and partitioning.',
    lessons: ['array-memory', 'insert-delete', 'dynamic-arrays', 'grids', 'strings-as-arrays', 'prefix-sums', 'two-pointers', 'sliding-window', 'best-subarray', 'array-problems']
  },
  {
    id: 'linked-lists',
    title: 'Linked Lists',
    summary: 'Items that hold on to each other instead of sitting side by side. You build one, turn it round, and find loops in it.',
    lessons: ['nodes-links', 'insert-delete-nodes', 'doubly-linked', 'reverse-merge', 'fast-slow', 'array-or-list', 'linked-problems']
  },
  {
    id: 'stacks-queues',
    title: 'Stacks and Queues',
    summary: 'Two simple rules, last in first out and first in first out, and the surprising number of problems they solve.',
    lessons: ['stacks', 'stacks-at-work', 'queues', 'deques', 'monotonic-stack', 'window-maximum', 'stack-queue-problems']
  },
  {
    id: 'hash-tables',
    title: 'Hash Tables',
    summary: 'The most useful structure of all: find anything by its key in about one step. You build one, break one and repair it.',
    lessons: ['hashing-idea', 'collisions', 'load-factor', 'build-hash-table', 'sets-counting', 'good-keys', 'hash-problems']
  },
  {
    id: 'recursion',
    title: 'Recursion and Divide and Conquer',
    summary: 'A function that calls itself, on a smaller problem each time. You learn to trust it, to measure it and to know when not to use it.',
    lessons: ['thinking-recursively', 'call-stack', 'recursion-trees', 'divide-and-conquer', 'recursive-cost', 'recursion-or-loop', 'recursion-problems']
  },
  {
    id: 'searching',
    title: 'Searching',
    summary: 'Twenty questions are enough for a million items. Binary search is short, famous for its small mistakes, and useful far beyond sorted lists.',
    lessons: ['binary-search', 'boundaries', 'rotated-lists', 'search-the-answer', 'search-problems']
  },
  {
    id: 'sorting',
    title: 'Sorting',
    summary: 'Sorted data makes almost everything easier. You learn how to get there, from the simple ways to the ones that real languages use.',
    lessons: ['simple-sorts', 'merge-sort', 'quicksort', 'quickselect', 'counting-sorts', 'stability', 'real-sorts', 'sorting-problems']
  },
  {
    id: 'trees',
    title: 'Trees',
    summary: 'Data with branches: families, folders, menus, web pages. You learn to walk through them and to search in them.',
    lessons: ['what-is-a-tree', 'depth-first', 'level-order', 'tree-problems-method', 'search-trees', 'delete-from-tree', 'ancestors-rebuild', 'tree-problems']
  },
  {
    id: 'balanced-trees',
    title: 'Balanced Trees',
    summary: 'Trees that never become a long chain. You see how AVL trees, red-black trees, B-trees and skip lists keep every search short.',
    lessons: ['trees-go-wrong', 'rotations-avl', 'red-black', 'b-trees', 'skip-lists', 'choose-ordered']
  },
  {
    id: 'heaps',
    title: 'Heaps and Priority Queues',
    summary: 'The most urgent parcel first. A heap keeps only as much order as it needs, and that makes it quick.',
    lessons: ['binary-heap', 'build-heap', 'heapsort', 'top-k', 'running-median', 'heap-problems']
  },
  {
    id: 'text-search',
    title: 'Tries and Text Search',
    summary: 'Trees made of letters, and clever ways to find a word in a long text without reading anything twice.',
    lessons: ['tries', 'autocomplete', 'simple-search', 'kmp', 'rolling-hashes', 'suffix-arrays', 'text-problems']
  },
  {
    id: 'graphs',
    title: 'Graphs',
    summary: 'Towns and roads, friends and friends of friends, tasks that wait for other tasks. All of them are the same thing.',
    lessons: ['what-is-a-graph', 'storing-graphs', 'breadth-first', 'graph-depth-first', 'regions', 'cycles-colours', 'topological-sort', 'weak-points', 'graph-problems']
  },
  {
    id: 'shortest-paths',
    title: 'Shortest Paths and Networks',
    summary: 'Roads have lengths, pipes have sizes, and cables cost money. Find the best way, the cheapest net and the biggest flow.',
    lessons: ['dijkstra', 'bellman-ford', 'floyd-warshall', 'a-star', 'union-find', 'spanning-trees', 'max-flow', 'which-graph-algorithm', 'network-problems']
  },
  {
    id: 'greedy',
    title: 'Greedy Algorithms',
    summary: 'Take the best step now and never look back. Sometimes that is perfect, and sometimes it is a trap.',
    lessons: ['greedy-idea', 'exchange-argument', 'intervals', 'huffman', 'greedy-problems']
  },
  {
    id: 'backtracking',
    title: 'Backtracking and Games',
    summary: 'Try a choice, go on, and take it back if it leads nowhere. This solves puzzles, and it plays games perfectly.',
    lessons: ['try-every-choice', 'subsets-permutations', 'pruning', 'queens-sudoku', 'branch-and-bound', 'minimax', 'backtracking-problems']
  },
  {
    id: 'dynamic-programming',
    title: 'Dynamic Programming',
    summary: 'Solve each small question once, write the answer down, and build the big answer from the small ones.',
    lessons: ['memoization', 'tabulation', 'dp-method', 'one-dimension', 'grid-dp', 'knapsack', 'longest-increasing', 'comparing-texts', 'more-shapes', 'dp-problems']
  },
  {
    id: 'bits-numbers-chance',
    title: 'Bits, Numbers and Chance',
    summary: 'Small tricks with switches, remainders and dice. They make slow programs quick.',
    lessons: ['bit-tricks', 'primes-and-divisors', 'remainders', 'counting', 'randomness', 'bits-problems']
  },
  {
    id: 'advanced-structures',
    title: 'Advanced Structures',
    summary: 'Seven clever tools for special jobs: caches, sums that change, tiny memories, and the shape around a cloud of points.',
    lessons: ['lru-cache', 'segment-trees', 'fenwick-trees', 'bloom-filters', 'counting-streams', 'sweep-and-hull', 'advanced-problems']
  },
  {
    id: 'hard-problems',
    title: 'Hard Problems',
    summary: 'For some problems nobody knows a quick exact way. How to notice it, and what to do then.',
    lessons: ['p-and-np', 'spotting-hard', 'good-enough']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Six programs from beginning to end: a route planner, a search box, a file compressor, a text comparison, a build system and a maze.',
    lessons: ['cap-routes', 'cap-search', 'cap-compressor', 'cap-compare', 'cap-build', 'cap-maze']
  },
  {
    id: 'interview',
    title: 'Interview Prep and Final Exam',
    summary: 'Choose the right structure, see the pattern behind a problem, talk while you think, and find your weak spots before the exam.',
    lessons: ['choosing-structures', 'recognising-patterns', 'talking-through', 'mock-interviews', 'dsa-review']
  }
];
