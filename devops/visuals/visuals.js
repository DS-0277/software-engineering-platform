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
  // Chapter 4
  v('ports', 'An address and a door', 'berths-3d', 'The harbour berths', 'See why a program that works on the server cannot be reached from outside.');
  v('dns', 'TTL: how long an answer lives', 'dns-move', 'Change a record and wait', 'Move the café to a new server, and watch the old answer linger.');
  v('reverse-proxy', 'Reading the example', 'nginx-bench', 'Nginx config bench', 'Edit a real-looking Nginx configuration, test it, reload it, and send requests.');
  v('tls', 'Two promises', 'seal-3d', 'The seal inspector', 'Follow a browser as it checks a certificate, and see three ways in which it fails.');
  v('firewalls', 'One layer at a time', 'detective', 'Connection detective', 'Four addresses, four different reasons. Find each one with the layer method.');
  // Chapter 5
  v('branching', 'Three ways to work', 'tracks-3d', 'Tracks into the main line', 'Send short and long branches into the same main line, and watch what happens.');
  v('protected-branches', 'main must always work', 'rules-lab', 'Set the branch rules', 'Write a ruleset, send it to GitHub, and see that it really stops you.');
  v('versions', 'A name for a state', 'next-version-lab', 'Which version comes next?', 'Look at real changes and choose the number.');
  v('repositories', 'The question', 'repos-info', 'Side by side', 'The same café in one repository and in four.');
  // Chapter 6
  v('what-is-ci', 'The two letters', 'inspection-3d', 'The inspection line', 'Send changes through the checks, and see what a red light is good for.');
  v('first-workflow', 'Jobs know nothing of each other', 'workflow-runner', 'Workflow runner', 'Write a workflow, push it, and read what really happened.');
  v('test-order', 'A pyramid of checks', 'pyramid-3d', 'The pyramid on the quay', 'Send broken changes through the checks, and see where each one is caught.');
  v('faster-pipelines', 'One exception', 'shorten-pipeline', 'The 24-minute pipeline', 'Everything runs in one long row. Bring it under ten minutes.');
  v('sharing-pipelines', 'Across many repositories', 'dry-lab', 'Remove the copy-paste', 'Three jobs, the same four steps in each. Write them once.');
  v('pipeline-secrets', 'Secrets', 'borrowed-key-3d', 'The borrowed key', 'Compare a password in the drawer with a key that is made for one job and melts afterwards.');
  v('runners', 'Who does the work?', 'runners-info', 'Which runner?', 'Hosted, large, your own: what each costs and what each asks of you.');
  v('gitlab-jenkins', 'Reading an old Jenkinsfile', 'translate-lab', 'Translate the pipeline', 'Take a GitHub workflow to GitLab, with the same behaviour.');
  v('ci-break-fix', 'A method for red pipelines', 'red-1', 'Pipeline 1: the file nobody accepts', 'GitHub does not even start the jobs.');
})();
