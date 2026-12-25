/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('the-wall', 'Two teams, two goals', 'wall-3d', 'Two sides of the harbour', 'Watch a release go over the wall, then take the wall away.');
  v('delivery-loop', 'A loop, not a line', 'loop-3d', 'The crate\'s journey', 'One crate, one change. Follow it around the harbour, and watch where it stands still.');
  v('measuring-delivery', 'Speed and stability together', 'dora-lab', 'The café\'s delivery dashboard', 'Change how the café works and watch all five numbers move.');
  v('culture-and-roles', 'You build it, you run it', 'roles-info', 'Who does what', 'Titles differ from company to company. The kinds of work are the same everywhere.');
  v('meet-harbour-cafe', 'The first release, by hand', 'release-by-hand', 'Release by hand', 'Follow the runbook on the café\'s only server. It works, as long as nobody makes a mistake.');
  // Chapter 2
  v('first-login', 'Finding your way', 'first-login-term', 'First login', 'A real Linux machine runs inside this page. Look around: nothing here can break.');
  v('text-tools', 'The six tools you will use every day', 'busy-log-term', 'Search a busy log', 'The web server\'s log holds thousands of lines. Ask it questions.');
  v('permissions', 'Every file has an owner', 'mode-lab', 'The permission decoder', 'Switch the letters, watch the number, and see what each person can do.');
  v('processes', 'What is a process?', 'process-family-3d', 'The family of processes', 'Watch parents, children, an orphan and a zombie, and see what PID 1 is for.');
  v('services', 'What each line does', 'unit-lab', 'Write a unit file', 'Complete the unit, start the service, and find out from the journal why it does not run.');
  v('resources', 'The disk', 'disk-term', 'Who filled the disk?', 'The café\'s disk is almost full. Find the culprit and make room without breaking anything.');
  v('ssh', 'A safe line to another computer', 'ssh-3d', 'The key and the gate', 'See how a key opens a gate without ever leaving your pocket, and how a jump host works.');
  v('linux-tickets', 'How to work through a ticket', 'tickets-term', 'Warm-up: ticket 0', 'One small ticket on the real machine, to practise the five steps.');
  // Chapter 3
  v('first-script', 'Running it', 'script-runner', 'Script runner', 'Write the smallest useful script and run it.');
  v('decisions-loops', 'Reading the example', 'tidy-term', 'Tidy the backups', 'Keep the newest three backups, delete the rest, and prove that your loop works.');
  v('fail-safely', 'Bash keeps going', 'line-four-lab', 'What happens when line 4 fails?', 'Switch the safety settings on and off, and watch how far the script runs.');
  v('json-yaml', 'The traps of YAML', 'yaml-trap-lab', 'YAML trap finder', 'Read each snippet and say what the machine will make of it.');
  v('bash-or-python', 'Each tool has its place', 'tool-picker-info', 'Pick the right tool', 'A short path from the job to the tool.');
})();
