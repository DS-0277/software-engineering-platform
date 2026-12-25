/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Thinking in Algorithms
  v('what-is-dsa', 'Two words, one idea', 'two-ways-3d', 'Two ways to find a parcel', 'The same eight parcels, stored twice. Watch how many doors have to open.');
  v('python-you-need', 'What you should already know', 'python-page', 'The Python of this course on one page');
  v('counting-steps', 'Why not just use a stopwatch?', 'step-counter', 'The step counter', 'Use your own list. Look for the first item, the last item and one that is not there.');
  v('problem-to-plan', 'Five questions before the first line', 'plan-builder', 'The plan builder', 'Put the steps of a plan in order, then test the plan against strange inputs.');
  v('is-it-correct', 'A fact that never breaks', 'invariant-checker', 'The invariant checker', 'One loop is right, and one has a small mistake. Watch the invariant to catch it.');

  // Chapter 2: Big-O: How Cost Grows
  v('growth', 'The question behind Big-O', 'growth-hills-3d', 'The growth hills', 'Six algorithms get the same input. Make the input bigger and watch the towers.');
  v('reading-cost', 'Four patterns', 'cost-reader', 'The cost reader', 'Read each program and choose its Big-O. Then see the steps for real.');
  v('logarithms', 'Halving', 'halving-3d', 'Halving the pile', 'Sixteen parcels, one is the right one. Every question removes half of them.');
  v('memory-cost', 'Extra space', 'space-map', 'Time and space on one page');
  v('bounds', 'Three ways to ask', 'which-bound', 'Which bound is it?');
  v('measuring', 'Time it with growing inputs', 'timing-bench', 'The timing bench', 'Choose two programs and an input size. Where is the point at which the clever one wins?');

  // Chapter 3: Arrays and Strings
  v('array-memory', 'A row of equal boxes', 'pigeonholes-3d', 'The wall of pigeonholes', 'Somebody asks what is in box 5. Watch how the clerk finds it without counting.');
  v('insert-delete', 'Everyone shuffles along', 'shuffle-3d', 'Everyone shuffles along', 'A parcel wants to go into the middle. Then one leaves. Count who has to move.');
  v('dynamic-arrays', 'The problem with fixed boxes', 'grow-player', 'Watch it grow', 'Append one item after another. Change how much bigger the new place is.');
  v('grids', 'The four neighbours', 'grid-walker', 'The grid walker', 'Four walks through one grid. Watch the edges move inwards in the spiral.');
  v('strings-as-arrays', 'Read like a list, change like a copy', 'string-costs', 'The cost of string work');
  v('prefix-sums', 'The running total', 'range-totals', 'Range totals', 'Choose a range. Two numbers from the running total are enough.');
  v('two-pointers', 'From both ends', 'two-walkers-3d', 'Two walkers on one street', 'House numbers go up along the street. Find two houses whose numbers add up to 20.');
  v('sliding-window', 'A window that grows and shrinks', 'window-slider', 'The window slider', 'Type your own word. The window grows on the right and shrinks on the left.');
  v('best-subarray', 'Is my past worth keeping?', 'running-best', 'The running best', 'Choose your own gains and losses. Watch when the row starts fresh.');
  v('array-problems', 'How to work on a problem set', 'array-patterns', 'Which pattern fits?', 'Read the task and choose the pattern. You do not have to solve it.');

  // Chapter 4: Linked Lists
  v('nodes-links', 'A chain instead of a row', 'parcel-train-3d', 'The parcel train', 'Every wagon knows only the wagon behind it. Walk to wagon 3, then put a new one in front.');
  v('insert-delete-nodes', 'Insert after a node', 'relink-lab', 'Relink the wagons', 'Put wagon X between B and C. Choose the order of the steps.');
  v('doubly-linked', 'Links in both directions', 'double-train-3d', 'Wagons coupled both ways', 'Take out the wagon in the middle, without starting at the engine.');
  v('reverse-merge', 'Three names are enough', 'reversal-stepper', 'The reversal stepper', 'Follow the three names through your own list.');
  v('fast-slow', 'Is there a loop?', 'two-trains-3d', 'Two trains on a loop', 'The red train is twice as fast. See where they meet, and find where the loop begins.');
  v('array-or-list', 'The table', 'array-vs-list', 'Array and linked list, side by side');
  v('linked-problems', 'Before you start', 'fix-links', 'Fix the broken links', 'Four programs damaged their list. Find the line that did it.');

  // Chapter 5: Stacks and Queues
  v('stacks', 'Last in, first out', 'tray-tower-3d', 'The tray tower', 'Put trays on, take them off, and try to take one from an empty tower.');
  v('stacks-at-work', 'Working out an expression', 'expression-stepper', 'The expression stepper', 'Type your own sum. Watch which operators have to wait.');
  v('queues', 'A round counter', 'round-counter-3d', 'The round counter', 'Parcels arrive and leave. Nobody moves, only the front does.');
  v('deques', 'Open at both ends', 'stack-queue-deque', 'Stack, queue or deque?');
  v('monotonic-stack', 'The largest rectangle under a skyline', 'skyline-stepper', 'The skyline stepper', 'Houses wait on the stack until a lower one comes. Then their rectangle is finished.');
  v('window-maximum', 'Who can still win?', 'window-queue', 'The window with a queue', 'Candidates join at the back. Losers leave at the back, old ones at the front.');
  v('stack-queue-problems', 'The question behind all of them', 'waiting-patterns', 'Which pattern fits?', 'Who is waiting, and who leaves first?');

  // Chapter 6: Hash Tables
  v('hashing-idea', 'From key to box', 'sorting-office-3d', 'The sorting office', 'Every parcel goes through the machine, which prints a box number on it.');
  v('collisions', 'It is not bad luck', 'two-parcels-3d', 'Two parcels, one slot', 'Ben and Cleo both get box 3. See two ways to solve it.');
  v('load-factor', 'How full is it?', 'fill-it-up', 'Fill it up', 'Add keys and watch the searches get longer. Then let the table grow.');
  v('build-hash-table', 'The trap when you remove', 'probe-stepper', 'The probe stepper', 'Add, find and remove keys in 8 boxes. Try removing without a tombstone.');
  v('sets-counting', 'Pattern 4: what belongs together?', 'hashing-patterns', 'Four patterns on one page');
  v('good-keys', 'A bad day: everything in one box', 'break-the-hash', 'Break the hash', 'You are the attacker. Find keys that all land in one box.');
  v('hash-problems', 'The question that helps', 'hash-patterns', 'Which pattern fits?', 'Choose what the dictionary should hold.');

  // Chapter 7: Recursion and Divide and Conquer
  v('thinking-recursively', 'Crates inside crates', 'crates-3d', 'Crates inside crates', 'Each crate asks the crates inside it, and waits for their answers.');
  v('call-stack', 'A note for each call', 'call-stack-player', 'The call stack player', 'Watch the notes pile up on the way down and disappear on the way back.');
  v('recursion-trees', 'Two calls inside one', 'branching-tree-3d', 'The branching tree', 'Each call becomes a ball in the tree. Look for balls with the same number.');
  v('divide-and-conquer', 'Three steps', 'split-combine', 'Split and combine', 'The biggest number and the largest sum, found by halves.');
  v('recursive-cost', 'Write down what one call does', 'three-shapes', 'Three common shapes');
  v('recursion-or-loop', 'Three cases', 'convert-it', 'Convert it', 'Choose the loop that does the same as the recursion.');
  v('recursion-problems', 'A recipe', 'find-base-case', 'Find the base case', 'Which first line saves the function?');

  // Chapter 8: Searching
  v('binary-search', 'Binary search', 'long-shelf-3d', 'The long shelf', 'Find number 70, first step by step, then by halves.');
  v('boundaries', 'Look for a border, not for a number', 'boundary-finder', 'The border finder', 'Green means yes, grey means no. Watch the border get caught between lo and hi.');
  v('rotated-lists', 'A rotated list', 'which-half', 'Which half is sorted?', 'Look for a number in a list that was cut and swapped.');
  v('search-the-answer', 'The right-sized van', 'right-van-3d', 'The right-sized van', 'Try a size, count the trips, and halve the range.');
  v('search-problems', 'Before you start', 'search-patterns', 'Which pattern fits?', 'Linear, border, half that is sorted, or searching the answer?');

  // Chapter 9: Sorting
  v('simple-sorts', 'Three simple ideas', 'sort-player', 'The sort player', 'Three sorts on your own numbers. Compare the counts on a list that is almost sorted.');
  v('merge-sort', 'Join two sorted belts', 'merging-belts-3d', 'The merging belts', 'Two sorted belts become one.');
  v('quicksort', 'The gate', 'pivot-gate-3d', 'The pivot gate', 'Watch the smaller ones collect at the left.');
  v('quickselect', 'Half of quicksort', 'narrow-it-down', 'Narrow it down', 'Watch how the range gets smaller until only the answer is left.');
  v('counting-sorts', 'Letter bins', 'letter-bins-3d', 'The letter bins', 'Two rounds through the bins sort all two-digit numbers.');
  v('stability', 'Stable or not', 'sort-decisions', 'A sort is a chain of questions');
  v('real-sorts', 'Introsort: quicksort with a safety net', 'sorts-compared', 'All sorts compared');
  v('sorting-problems', 'What does sorting give you?', 'sorting-race', 'The sorting race', 'Four sorts, the same numbers. Guess the winner before you press Start.');

  // Chapter 10: Trees
  v('what-is-a-tree', 'Nodes, parents, children', 'town-oak-3d', 'The town\'s oak', 'Learn the words at a tree with name tags.');
  v('depth-first', 'Three orders', 'traversal-player', 'The traversal player', 'The same walk, three orders. Type your own tree.');
  v('level-order', 'First come, first served', 'lanterns-3d', 'The lanterns light up', 'The queue at the bottom shows who is next.');
  v('tree-problems-method', 'Values travel up', 'values-up', 'Values travel up', 'Height, diameter and best path. See what each node reports.');
  v('search-trees', 'One rule', 'left-right-3d', 'Smaller left, bigger right', 'Send a new parcel down the tree until it finds a free place.');
  v('delete-from-tree', 'Three cases', 'delete-stepper', 'The delete stepper', 'Choose any key and see which case it is.');
  v('ancestors-rebuild', 'Rebuild a tree from two lists', 'rebuild-tree', 'Rebuild from two lists', 'Watch how the preorder names the root and the inorder splits the rest.');
  v('tree-problems', 'Four questions', 'which-traversal', 'Which traversal?', 'Match each task with the walk that fits.');

  // Chapter 11: Balanced Trees
  v('trees-go-wrong', 'The order decides', 'leaning-tree-3d', 'The leaning tree', 'The same keys in two different orders.');
  v('rotations-avl', 'The rotation', 'rotate-it-back', 'Rotate it back', 'Add keys and choose the right rotation when the tree leans.');
  v('red-black', 'The rules', 'colour-checker', 'The colour checker', 'Click a node to change its colour until all rules are kept.');
  v('b-trees', 'Steps that cost a lot', 'wide-cabinet-3d', 'The wide cabinet', 'Each drawer holds many cards. Three pulls are enough for millions.');
  v('skip-lists', 'Express lanes', 'express-lanes-3d', 'The express lanes', 'Find 45 with a few hops.');
  v('choose-ordered', 'The four questions', 'ordered-compared', 'Ordered structures compared');

  // Chapter 12: Heaps and Priority Queues
  v('binary-heap', 'The rule', 'urgent-parcels-3d', 'Urgent parcels rise', 'Add a parcel and watch it climb. Then take the top one.');
  v('build-heap', 'From the bottom up', 'heapify-stepper', 'The heapify stepper', 'Start in the middle of the list and go backwards.');
  v('heapsort', 'The idea', 'heap-and-array', 'Heap and array together', 'The same data as a tree and as a list. The green part is finished.');
  v('top-k', 'The podium', 'podium-3d', 'The podium', 'Six runners, three places. Watch who is asked to leave.');
  v('running-median', 'Two halves', 'balance-heaps', 'Balance the heaps', 'Add numbers and watch the two heaps stay equal.');
  v('heap-problems', 'Signs of a heap', 'heap-patterns', 'Which pattern fits?', 'One heap, a heap of size k, two heaps, or no heap at all?');

  // Chapter 13: Tries and Text Search
  v('tries', 'Follow the letters', 'signposts-3d', 'Branching signposts', 'Add words one by one. Which part of the path is already there?');
  v('autocomplete', 'Two steps', 'type-and-watch', 'Type and watch', 'Type a beginning. Each word has a number: how often people look for it.');
  v('simple-search', 'Slide and compare', 'slide-the-pattern', 'Slide the pattern', 'Choose your own text and pattern. Watch how often a letter is read again.');
  v('kmp', 'The failure table', 'failure-table-stepper', 'Failure table stepper', 'First build the table, then search. The pointer in the text never moves back.');
  v('rolling-hashes', 'Like a number with digits', 'sliding-stamp-3d', 'The sliding stamp', 'The stamp prints one number for each window. Watch what leaves and what comes in.');
  v('suffix-arrays', 'The other way round', 'text-to-suffix-array', 'From a text to a suffix array', 'How "banana" becomes a list of six numbers.');
  v('text-problems', 'Which one is prepared?', 'which-search', 'Which search fits?', 'Put each job on the right shelf.');

  // Chapter 14: Graphs
  v('what-is-a-graph', 'Nodes and edges', 'town-map-3d', 'The town map', 'Look at the same town as three kinds of graph.');
  v('storing-graphs', 'Three ways', 'three-ways-to-store', 'Three ways to store the same town', 'Same town, three forms, and what each one costs.');
  v('breadth-first', 'Ring by ring', 'news-spreads-3d', 'News spreads through town', 'Follow the queue. Who hears it when?');
  v('graph-depth-first', 'The explorer\'s string', 'explorers-string-3d', 'The explorer\'s string', 'Watch the string get longer and shorter again.');
  v('regions', 'Maps and pictures', 'flood-the-map', 'Flood the map', 'Click fields to make land and water. Then watch the islands being counted.');
  v('cycles-colours', 'Two colours', 'colour-the-houses', 'Colour the houses', 'Click a house to change its colour. Can you finish all three towns?');
  v('topological-sort', 'Kahn\'s way', 'assembly-line-3d', 'The parcel assembly line', 'The numbers show how many things each task still waits for.');
  v('weak-points', 'Bridges and cut nodes', 'which-road-matters', 'Which road matters most?', 'Click a road or a house to close it. Find all bridges and all cut nodes.');
  v('graph-problems', 'First ask: what is a node?', 'model-it', 'Model it as a graph', 'Choose the nodes, the edges and the method for each story.');

  // Chapter 15: Shortest Paths and Networks
  v('dijkstra', 'The idea', 'postal-van-3d', 'The postal van', 'Which place is finished next? Watch the times change.');
  v('bellman-ford', 'Relax every edge, again and again', 'relax-the-edges', 'Relax the edges', 'Go through the list of edges, round after round. Change the costs and see what happens.');
  v('floyd-warshall', 'A table of all distances', 'distance-table-stepper', 'Distance table stepper', 'Change the numbers and watch each place being allowed as a stop.');
  v('a-star', 'Add an estimate', 'guided-van-3d', 'The guided van', 'Compare how many fields the two methods look at.');
  v('union-find', 'Groups that only grow', 'join-hands-3d', 'Neighbours join hands', 'Watch who points to whom, and how the way up gets short.');
  v('spanning-trees', 'Kruskal: the cheapest cable first', 'wiring-the-town-3d', 'Wiring the town', 'Take the cheapest cable. But not if it only closes a circle.');
  v('max-flow', 'Find a way, fill it, repeat', 'pipes-3d', 'Water through the pipes', 'Fill way after way. Then see the narrow place that limits everything.');
  v('which-graph-algorithm', 'Ask in this order', 'algorithm-map', 'The map of graph algorithms', 'From the question to the method, with the costs.');
  v('network-problems', 'Before you begin', 'which-graph-method', 'Which algorithm fits?', 'Read the story and choose the method.');

  // Chapter 16: Greedy Algorithms
  v('greedy-idea', 'A simple idea', 'greedy-or-not', 'Greedy or not?', 'Choose your coins. Greedy is compared with the real best answer.');
  v('exchange-argument', 'The exchange argument', 'swap-and-compare', 'Swap and compare', 'The proof for the queue at the post office, step by step.');
  v('intervals', 'The most meetings in one hall', 'meeting-hall-3d', 'The meeting hall', 'Try three rules for the same requests. Which one fits the most meetings?');
  v('huffman', 'How to build the best tree', 'code-tree-3d', 'Building the code tree', 'Join the two smallest again and again. Then read the codes.');
  v('greedy-problems', 'Before you trust your rule', 'find-the-counterexample', 'Find the counterexample', 'Each rule sounds good. Which input destroys it?');

  // Chapter 17: Backtracking and Games
  v('try-every-choice', 'Choose, explore, take back', 'hedge-maze-3d', 'The hedge maze', 'Follow the clerk. Where does a choice have to be taken back?');
  v('subsets-permutations', 'Three questions', 'choice-tree-player', 'Choice tree player', 'The same letters, three questions, three trees.');
  v('pruning', 'Stop early', 'cut-the-branches', 'Cut the branches', 'Compare the tree with and without the scissors.');
  v('queens-sudoku', 'The queens', 'queens-board-3d', 'Queens on the board', 'Row by row on a 4 × 4 board. Watch a queen being taken back.');
  v('branch-and-bound', 'Branch and bound', 'work-saved', 'Work saved', 'How much is left after each trick?');
  v('minimax', 'Two players', 'noughts-and-crosses', 'Play against minimax', 'You are X. The numbers show what each of your moves is worth. Can you win?');
  v('backtracking-problems', 'Before you write', 'subsets-or-permutations', 'Subsets or permutations?', 'Which shape does each problem have, and how big does it get?');

  // Chapter 18: Dynamic Programming
  v('memoization', 'The same question a thousand times', 'folding-tree-3d', 'The tree that folds up', 'See the same questions again and again. Then switch on the notes.');
  v('tabulation', 'From the bottom up', 'table-filler', 'The table filler', 'Fill the table for the stairs. Then see how little of it is needed.');
  v('dp-method', 'The five questions', 'five-questions', 'The five questions', 'One problem from the question to the finished code.');
  v('one-dimension', 'Coin change', 'coin-change-stepper', 'Coin change stepper', 'Choose your coins and fill the row.');
  v('grid-dp', 'Count the ways', 'tiles-light-up-3d', 'The tiles light up', 'Each tile adds the one above and the one to its left.');
  v('knapsack', 'Whole parcels only', 'packing-van-3d', 'Packing the van', 'Fill the table parcel by parcel. Which one is worth its place?');
  v('longest-increasing', 'Patience piles', 'patience-piles', 'Patience piles', 'Lay your own numbers on piles and count them.');
  v('comparing-texts', 'Edit distance', 'edit-distance-grid', 'The edit distance grid', 'Type two words and watch the table. Then follow the way back.');
  v('more-shapes', 'What can a state be?', 'state-shapes', 'The shapes of states', 'Six kinds of states, and how to recognise them.');
  v('dp-problems', 'Name the state', 'name-the-state', 'Name the state', 'Which sentence describes the box best?');

  // Chapter 19: Bits, Numbers and Chance
  v('bit-tricks', 'A row of switches', 'switchboard', 'The switchboard', 'Flip the switches and try the tricks on your own number.');
  v('primes-and-divisors', 'All primes at once', 'sieve-tiles-3d', 'The sieve of tiles', 'Turn over all multiples. What stays is prime.');
  v('remainders', 'Calculating with a clock', 'clock-arithmetic', 'Clock arithmetic', 'Add, multiply and raise to powers on your own clock.');
  v('counting', 'Two questions', 'which-count', 'Which count?', 'Two questions lead to one of four formulas.');
  v('randomness', 'A fair shuffle', 'fair-shuffle', 'Is the shuffle fair?', 'Shuffle thousands of times and compare the bars.');
  v('bits-problems', 'Before you start', 'which-trick-fits', 'Which trick fits?', 'Sort the problems by the idea that helps.');

  // Chapter 20: Advanced Structures
  v('lru-cache', 'A shelf with little room', 'crowded-shelf-3d', 'The crowded shelf', 'Three places, many wishes. Watch who has to leave.');
  v('segment-trees', 'A tournament of sums', 'segment-tree-player', 'The segment tree', 'Ask for any part, change a number, and watch how few nodes are touched.');
  v('fenwick-trees', 'A row of boxes with a secret', 'which-boxes-add-up', 'Which boxes add up?', 'Choose the boxes for a sum yourself. The bits tell you which.');
  v('bloom-filters', 'A card with stamps', 'stamp-card-3d', 'The stamp card', 'Three stamps for each name. Then ask for a name that was never there.');
  v('counting-streams', 'Too much to write down', 'small-memory', 'Small memory, close answers', 'Four sketches, what they answer and what they cost.');
  v('sweep-and-hull', 'The fence round the town', 'town-fence-3d', 'The fence round the town', 'Post by post, and out goes every post that bends inwards.');
  v('advanced-problems', 'Signs', 'which-structure-fits', 'Which structure fits?', 'Put each job on the shelf of its tool.');

  // Chapter 21: Hard Problems
  v('p-and-np', 'Two kinds of work', 'problem-classes', 'Four kinds of problems', 'From easy to impossible, with an example for each.');
  v('spotting-hard', 'Twins that look alike', 'hard-or-not', 'Hard or not?', 'Look closely. One word makes the difference.');
  v('good-enough', 'Four ways to live with hard problems', 'long-route-3d', 'The postman\'s long route', 'Start with a tangle. Cut it open until no crossing is left.');

  // Chapter 22: Capstone Projects
  v('cap-routes', 'What we are building', 'play-routes', 'The finished planner', 'Choose the stops and close a road. The program plans again.');
  v('cap-search', 'What we are building', 'play-search', 'The finished search box', 'Type a few letters. Then make a mistake on purpose.');
  v('cap-compressor', 'What we are building', 'play-huffman', 'The finished compressor', 'Type a text. See the codes and how many bits are saved.');
  v('cap-compare', 'What we are building', 'play-diff', 'The finished tool', 'Change the text on the right and watch the lines.');
  v('cap-build', 'What we are building', 'play-build', 'The finished build system', 'Change a file, then build. Only the orange parts are made again.');
  v('cap-maze', 'What we are building', 'play-maze', 'The finished maze', 'Make a maze, walk through it with the arrow keys, or let the program show the way.');

  // Chapter 23: Interview Prep and Final Exam
  v('choosing-structures', 'Ask about the work, not about the data', 'structure-chooser', 'The chooser', 'From the question to the structure, with the cost of each.');
  v('recognising-patterns', 'Read for signals', 'pattern-finder', 'The pattern finder', 'Read the problem, choose the pattern, and see which words gave it away.');
  v('talking-through', 'What they want to know', 'interview-plan', 'The 45-minute plan', 'What to do when, and what to say.');
  v('mock-interviews', 'How to practise', 'interview-room', 'The interview room', 'Take a seat. The clock starts when you are ready.');
  v('dsa-review', 'Where are your gaps?', 'weak-spots', 'Where are your gaps?', 'One question from each chapter, then a report with links.');
})();
