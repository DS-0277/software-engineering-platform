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
  // Chapter 7
  v('build-once', 'The same crate for every dock', 'three-docks-3d', 'One crate, three docks', 'Move one build through test and staging to production, and see what happens when each dock packs its own.');
  v('environments', 'Drift', 'works-in-staging', 'Why does it work in staging?', 'The same build, two environments, and only one of them works.');
  v('delivery-deployment', 'Two meanings of CD', 'two-cds-info', 'The two CDs', 'What each one needs, and which one fits you.');
  v('release-strategies', 'Never everybody at once', 'piers-3d', 'Moving traffic between piers', 'Watch the three strategies with a good version and with a bad one.');
  v('database-changes', 'Expand and contract', 'rename-live', 'Rename a column live', 'Two versions of the café use one database. Rename the column without breaking either of them.');
  v('feature-flags', 'What this gives you', 'flag-room', 'Flag control room', 'Turn the switches for the café, and see who gets what.');
  v('rolling-back', 'Ten minutes after the release', 'ten-minutes', 'Ten minutes after the release', 'Look at each situation and decide.');
  // Chapter 8
  v('vms-to-containers', 'Two ways to share one machine', 'houses-cabins-3d', 'Houses and cabins', 'Four programs, one island. See what you build in each way, and what happens in a storm.');
  v('namespaces', 'Make a private room', 'private-room-term', 'Make a private room', 'This is a real Linux kernel in your page. Try the commands below, one after the other.');
  v('cgroups', 'Hit the limit', 'hit-limit-term', 'Hit the limit', 'Build a group with 20 megabytes of memory, then start a program that never has enough.');
  v('cgroups', 'Memory is hard, CPU is soft', 'throttle-dials', 'CPU or memory?', 'Set the limits for a program and see whether it becomes slow, dies, or is fine.');
  v('overlay', 'Sheets of glass', 'glass-layers-3d', 'Look through the glass', 'Read, change and delete a file, and watch in which layer it really happens.');
  v('by-hand', 'Change the root', 'by-hand-term', 'A container without Docker', 'In `/srv/images/harbour` there is a small image: a folder with a few hundred small programs. Step inside, one ingredient at a time.');
  v('docker-stack', 'A chain of command', 'chain-command-3d', 'The chain of command', 'Follow one `docker run` from the keyboard to the running process.');
  // Chapter 9
  v('first-dockerfile', 'The dot at the end', 'dockerfile-bench', 'The Dockerfile bench', 'Write the file, build, run, and see each layer appear.');
  v('build-cache', 'What has not changed is not done again', 'which-layers-dials', 'Which layers are rebuilt?', 'Choose what has changed and how the Dockerfile is ordered. The bars show the time of each step.');
  v('multi-stage', 'The workshop stays at home', 'workshop-crate-3d', 'The workshop and the shipping crate', 'Build the café\'s website in one image, then in two stages. Watch what gets on board.');
  v('base-images', 'You move into a furnished house', 'base-images-info', 'Base images compared', 'The same program on five foundations.');
  v('startup-signals', 'Process 1 has duties', 'ten-seconds-lab', 'Why does it take 10 seconds to stop?', 'A container that says goodbye badly. Measure, find the reason, repair.');
  v('platforms', 'Two languages of processors', 'two-crates-3d', 'One label, two crates', 'One name in the registry, and each server takes the right crate. Then see what happens when one is missing.');
  v('tags-registries', 'A good plan for tags', 'moved-tag-term', 'The tag that moved', 'See with your own eyes that the same name can mean two different things.');
  v('dockerfile-break-fix', 'How to read a Dockerfile', 'dockerfile-review', 'Five image reviews', 'Read the snippet, find the worst line, and learn why.');
  // Chapter 10
  v('container-lifecycle', 'The ten commands', 'command-bench', 'The command bench', 'One container, its whole life. Follow the tasks from the start to the end.');
  v('docker-volumes', 'The cabin is torn down, the warehouse stays', 'warehouse-3d', 'The warehouse behind the cabin', 'Update the database, with and without a volume.');
  v('docker-networks', 'A small network of its own', 'footbridges-3d', 'Footbridges between the cabins', 'Who reaches whom? Connect the café\'s containers, and pull up the bridge to the database.');
  v('docker-compose', 'Settings and profiles', 'one-machine-lab', 'Harbour Café on one machine', 'Complete the file, and bring the café to life with one command.');
  v('compose-dev', 'The inner loop', 'inner-loop-lab', 'The inner loop', 'Change the code and see it live, without building anything by hand.');
  v('container-hardening', 'Five locks', 'lock-down-dials', 'Lock it down', 'An attacker is in the container. Set the locks and see which of their plans still work.');
  v('docker-break-fix', 'The same five questions every time', 'first-look-steps', 'The way of a request', 'Where can it break between the browser and the program? Go through the stations.');
  // Chapter 11
  v('why-kubernetes', 'The price', 'need-it-info', 'Do you need it?', 'Start with your situation, not with the tool.');
  v('desired-state', 'Two ways of giving orders', 'harbour-plan-3d', 'The harbour master\'s plan', 'The plan says three. Take a cabin away, add one by hand, change the plan, and watch the harbour master.');
  v('cluster-parts', 'Tower and rafts', 'control-tower-3d', 'The control tower', 'Click on the parts. Then switch one off and see what still works.');
  v('kubectl-manifests', 'Let it write the first draft', 'cluster-console', 'The cluster console', 'Three small tasks with the most important commands. The board shows the cluster live.');
  v('k8s-pods', 'A raft with one or more cabins', 'pods-raft-3d', 'Cabins on one raft', 'What belongs into one pod, and what does not? See a sidecar, an init container, and a bad idea.');
  v('labels-namespaces', 'Stickers instead of lists', 'selector-matcher', 'The selector matcher', 'Put together a selector and see which pods it finds.');
  v('what-happens-apply', 'Seven stations', 'follow-order-3d', 'Follow the order', 'Accompany one Deployment through the tower and out to the raft.');
  // Chapter 12
  v('k8s-deployments', 'Three floors', 'self-healing-3d', 'A cabin falls, another one rises', 'Lose a pod, lose a whole raft, and bring out a new version. Who reacts to what?');
  v('k8s-rollouts', 'Pod by pod', 'rollout-tuner', 'Tune the rollout', 'Ten copies, 60 % of them needed at noon. Turn the numbers: how long does it take, and how close does it get?');
  v('k8s-probes', 'Three different questions', 'probe-tuner', 'Probe tuner', 'A program with a slow start and a database that sometimes hiccups. Set the probes so that neither guests nor restarts suffer.');
  v('k8s-shutdown', 'The last two seconds', 'quiet-deploy', 'A deploy nobody notices', 'Twenty guests per second ask for the menu. Bring out new versions until not a single one is lost.');
  v('k8s-statefulsets', 'When the copies are not all the same', 'numbered-berths-3d', 'Numbered berths', 'Start three databases, lose one, make it smaller again. What happens to the chests?');
  v('k8s-jobs', 'Not everything is a website', 'which-workload-info', 'Which workload?', 'One look at the question, one look at the answer.');
  v('workloads-break-fix', 'Two commands find most of it', 'read-the-events', 'Read the events', 'Six real outputs. What is the cause?');
  // Chapter 13
  v('pod-addresses', 'Every cabin has its own address', 'streets-3d', 'Streets between the rafts', 'Send a letter from one cabin to another: on the same raft, on another one, and to a cabin that no longer exists.');
  v('k8s-services', 'One desk, many workers', 'service-desk-3d', 'One desk, many workers', 'Guests at the desk, a new worker, a tired one, and a desk that nobody is standing behind.');
  v('k8s-dns', 'Every Service has a name', 'name-finder', 'What does this name reach?', 'The same Services exist in several namespaces. Where are you asking from, and what do you type?');
  v('gateway-api', 'The harbour gate', 'harbour-gate-3d', 'The harbour gate', 'Guests with different wishes at one gate. Then split them between two versions, and close the wrong door.');
  v('ingress-migration', 'Which way?', 'migrate-rules', 'Migrate the rules', 'Six old annotations. Which part of the Gateway API replaces them?');
  v('network-policies', 'Two rules that you must know', 'draw-the-walls', 'Draw the walls', 'Open only the doors the café needs, and see what a burglar in the website still reaches.');
  v('network-break-fix', 'From the inside to the outside', 'way-to-the-pod', 'The way to the pod', 'Five stations, five typical errors. What does each one look like from outside?');
  // Chapter 14
  v('configmaps', 'When does a change arrive?', 'who-sees-it', 'Which pods see the change?', 'Choose how a setting is used, and wait. Who has the new value, and after how long?');
  v('k8s-secrets', 'A safe made of glass', 'glass-safe-3d', 'The glass safe', 'Who can see the password? Look at the four places where it lies open, and close them.');
  v('k8s-volumes', 'A cloakroom for data', 'claim-ticket-3d', 'The claim ticket', 'From the wish to the disk, a move to another raft, and two different endings.');
  v('k8s-backups', 'Two numbers and one rule', 'restore-drill', 'The restore drill', 'A snapshot, an accident, and a clock that is running.');
  v('databases-on-k8s', 'The operator: a colleague made of code', 'run-or-rent-info', 'Run it or rent it?', 'Two ways side by side, with their costs and their work.');
  // Chapter 15
  v('requests-limits', 'What a pod asks for, and what it may take', 'loading-rafts-3d', 'Loading the rafts', 'Crates with and without a weight on the label. What happens when a raft is overloaded?');
  v('placing-pods', '2. Repel: taints and tolerations', 'place-the-pods', 'Place the pods', 'Four pods, three nodes with different properties. Turn the rules, and see who ends up where.');
  v('scaling-pods', 'A thermostat for copies', 'lunch-rush', 'The lunch rush', 'Traffic becomes five times as high after one minute. Will the café manage it?');
  v('right-sizing', 'The most expensive number in the cluster', 'request-tuner', 'Request tuner', 'A week of measurements of three programs. Find the numbers: safe and still not wasteful.');
  v('scaling-nodes', 'Pods need rafts', 'new-rafts-3d', 'New rafts arrive', 'The lunch rush needs more rafts than there are. Watch them arrive, and leave again in the evening. Then a cheap raft is called back.');
  v('node-maintenance', 'The disruption budget', 'empty-a-node', 'Empty a node safely', 'All copies on one raft, guests at the door. Drain it once without, and once with a budget.');
  // Chapter 16
  v('k8s-rbac', 'Four objects, one sentence', 'can-they-delete-it', 'Can they delete it?', 'Four people and programs, four sets of rights. Ask the cluster instead of guessing.');
  v('pod-security', 'Three levels, one label', 'pass-the-inspection', 'Pass the inspection', 'The namespace is on "restricted". The inspector refuses the pods. Work through the list.');
  v('policy-as-code', 'The last check before the notebook', 'gatekeeper-3d', 'The gatekeeper', 'Three parcels arrive at the gate. One is allowed in, one is completed, one is sent back.');
  v('k8s-attack-paths', 'Attackers do not think in lists', 'stolen-badge-3d', 'One stolen badge', 'A visitor finds a badge in the café kitchen. Follow the way to the master key, and then shut the doors.');
  // Chapter 17
  v('cluster-options', 'Three questions first', 'cluster-options-info', 'Where does the cluster come from?', 'Small, rented or self-built: what you get, and what you have to do yourself.');
  v('cluster-upgrades', 'Before you begin', 'refit-3d', 'A refit without closing', 'The café stays open while the harbour gets new rafts, one after the other. And what happens if you take two at the same time?');
  v('k8s-troubleshooting', 'Do not guess, narrow down', 'decision-tree-info', 'The decision tree', '"The café does not answer." Seven questions, and each one has a command.');
  v('pods-wont-start', 'The status is the first clue', 'name-that-failure', 'Name that failure', 'Eight outputs from real days. What is the cause? Decide in ten seconds each.');
  v('sick-clusters', 'First question: which half is ill?', 'storm-in-the-tower-3d', 'Storm in the control tower', 'The tower is dark. What still works, what does not? And what happens when a raft sinks?');
  v('operators-crds', 'What makes a good loop', 'write-a-control-loop', 'Write a control loop', 'A script with ten lines becomes a controller. Something is missing. Switch it on, and then try to fool it.');
  v('cluster-break-fix', 'The rules of the night', 'on-call-night', '22:40, call 1', '"Half of our pods are gone, and the other half is crowded."');
  // Chapter 18
  v('copy-paste-problem', 'What is really different?', 'templates-or-patches-info', 'Templates or patches?', 'Two answers to the same problem, and when each one fits.');
  v('first-chart', 'What is in a chart?', 'chart-preview', 'A live preview with the real Helm', 'Change the values, and see at once what Helm makes of it. This is Helm\'s own template engine, running in this page.');
  v('chart-templates', 'Whole blocks: toYaml and nindent', 'fix-the-indent', 'Fix the indent', 'A template with three typical space mistakes. The real Helm tells you when it fits.');
  v('sharing-charts', 'Look inside first', 'chart-review', 'Chart review', 'Six excerpts from strangers\' charts. Harmless, or a reason to say no?');
  v('kustomize-overlays', 'Base and overlay', 'overlay-builder', 'Overlay builder', 'Build the overlay for production, layer by layer. The real Kustomize shows the result.');
  // Chapter 19
  v('gitops-idea', 'Four rules', 'ledger-and-dock-3d', 'The ledger and the dock', 'Pushing or fetching? And what happens when somebody quietly moves a crate at night?');
  v('argo-cd', 'Two traffic lights', 'argo-console', 'The Argo CD console', 'An application, two traffic lights, and a cluster that defends itself.');
  v('gitops-repos', 'Promoting is a one-line change', 'promote-a-release', 'Promote a release', 'Version 2.0.0 has proved itself in the test environment. Let it walk, step by step, only through Git.');
  v('gitops-secrets', 'The contradiction', 'secret-approaches-info', 'Three approaches', 'Encrypt it, or only write down where it lies?');
  v('automatic-canaries', 'Why the normal rollout is not enough', 'test-pier-3d', 'The test pier', 'A new boat first takes ten guests. Who decides whether the others follow? Watch a good and a bad version.');
  v('flux-and-choosing', 'The other big one', 'argo-or-flux-info', 'Argo CD and Flux side by side', 'The same tasks, two characters. What suits your team?');
  // Chapter 20
  v('clicking-to-code', 'Say what should exist', 'harbour-blueprint-3d', 'The harbour blueprint', 'Two harbours, set up by hand. Then two from one blueprint. What happens when a storm takes one of them?');
  v('first-configuration', 'The four commands', 'plan-and-apply-bench', 'Plan and apply bench', 'Describe, plan, apply. And then the experiment: what does the same command do a second time?');
  v('tofu-expressions', 'Several of the same kind', 'expression-bench', 'Expression bench', 'Ask OpenTofu for a value before you build something with it.');
  v('tofu-state', 'Why there is a register', 'harbour-register-3d', 'The harbour register', 'The code says "one boat". The register says which one. What happens when two people write in it at the same time, or when a page is missing?');
  v('tofu-modules', 'When a module is too much', 'extract-a-module', 'Extract a module', 'Two services, twice the same text. Pull it out, without a single server being rebuilt.');
  v('safe-changes', 'Reading a plan, from the bottom to the top', 'spot-the-disaster', 'Spot the disaster in the plan', 'Six plans are waiting for your approval. Some of them must not go through.');
  v('tofu-pipelines', 'Separate, so that a mistake stays small', 'three-harbours-3d', 'Three harbours, one blueprint', 'A change travels from the pull request through three harbours. And at night, somebody goes round and compares.');
  v('tofu-tests', 'Not just before, but always', 'write-the-test', 'Write the test', 'The code looks harmless. Your tests are to find out which two promises it does not keep.');
  v('iac-tools', 'How one became two', 'iac-tools-info', 'Tools compared', 'Language, state, licence: what is different, and which question leads to which tool.');
  v('tofu-break-fix', 'First look, then act', 'five-tickets', 'Ticket 1: "Locked since yesterday"', 'A pipeline crashed in the middle of its work. Now nobody gets any further.');
  // Chapter 21
  v('ansible-basics', 'Running twice, harmlessly', 'playbook-runner', 'Playbook runner', 'Two web servers, still empty. Run a playbook twice and compare the last lines.');
  v('ansible-roles', 'Which value wins?', 'build-a-role', 'Build a role', 'A long playbook becomes a short one. The result on the server must stay exactly the same.');
  v('machine-images', 'Mend it, or replace it?', 'mend-or-replace-3d', 'Mend it or replace it', 'Three boats need a new engine. One team repairs them at sea, the other builds new ones in the dock.');
  // Chapter 22
  v('why-observe', '"It is slow"', 'lighthouse-3d', 'The lighthouse', 'Three kinds of signals from the same harbour. Which one tells you what?');
  v('prometheus-metrics', 'Too many labels', 'scrape-and-store', 'Scrape and store', 'Three services show their numbers. Your Prometheus does not know any of them yet.');
  v('promql', 'The usual mistakes', 'query-bench', 'Query bench', 'Real PromQL. Eight questions about three hours at the café.');
  v('grafana-dashboards', 'Small things with a large effect', 'dashboard-builder', 'Dashboard builder', 'Real queries, a real dashboard file. Build the first row.');
  v('logs', 'LogQL', 'log-explorer', 'Log explorer', '900 lines, one question: why do some orders fail?');
  v('traces-otel', 'Where does the time go?', 'parcel-trace-3d', 'A parcel with a tracking tag', 'One order goes through four stations. Without a tag, nobody knows where it was lying about.');
  v('alerting', 'A rule', 'alert-tuner', 'Alert tuner', 'Three hours of history: two real problems and two false alarms. Set the rules so that only the real ones wake somebody.');
  v('observe-break-fix', 'A way through the data', 'find-the-cause', 'Find the cause: incident 1', '"Every third order fails. Only sometimes. When I try again, it works."');
  // Chapter 23
  v('slos', 'The budget decides', 'error-budget-dials', 'Error budget planner', 'Set a goal, let a month happen, and see what you may still do.');
  v('on-call', 'Being on call without breaking', 'healthy-rotation', 'A healthy rotation', 'The week, the rules, and warning signs.');
  v('running-incidents', 'Roles', 'storm-room-3d', 'The storm room', 'The same storm, once without and once with roles.');
  v('blameless-reviews', 'Several causes', 'review-workshop', 'Write the review', 'Five passages from a first draft. Which version helps the team?');
  v('load-testing', 'k6', 'raise-the-tide', 'Raise the tide', 'More and more guests. Where does it break, and what do you need for the festival?');
  v('chaos-engineering', 'An experiment, not vandalism', 'planned-storm-3d', 'The planned storm', 'The same storm, once planned and once not.');
  v('disaster-recovery', 'Four ways to recover', 'recovery-plan-dials', 'Recovery plan', 'Choose a way, choose a disaster. Does it fit what the kitchen wants?');
  // Chapter 24
  v('security-in-pipeline', 'Four questions first', 'security-stages', 'Checks at each stage', 'What finds what, and where does it stop?');
  v('managing-secrets', 'Once pushed, always burnt', 'leaked-key', 'Respond to a leaked key', 'It is 09:00. A key of the cloud has been in the repository since last night.');
  v('scanning-images', 'Sort in four questions', 'triage-report', 'Triage the report', '246 findings in the café\'s image. With three moves, almost everything is gone.');
  v('sbom-signing', 'Three papers for each crate', 'sealed-crate-3d', 'The sealed crate', 'From the workshop to the ship. Where can somebody exchange the content?');
  v('pipeline-attacks', 'Three real cases', 'impostor-crate-3d', 'The impostor crate', 'Same number on the crate, and still from the wrong harbour.');
  // Chapter 25
  v('platform-engineering', 'The problem with "You build it, you run it"', 'harbour-office-3d', 'The harbour office', 'Three captains want to dock. Once with tickets, once with a paved road.');
  v('cloud-cost', 'Three steps, in this order', 'cut-the-bill', 'Cut the bill', 'More than 800 dollars a month. Half of it helps nobody.');
  v('ai-in-operations', 'Where it goes wrong', 'ai-pull-request', 'Review the AI\'s pull request', '"Scale the API to four copies, and add automatic scaling. All tests passed!"');
  // Chapter 26
  v('capstone-pipeline', 'The assignment', 'pipeline-target', 'The target on one page', 'From the commit to the signed image: who checks what, and what stops the way.');
  v('capstone-kubernetes', 'The assignment', 'move-target', 'The café in the cluster', 'Who talks to whom, and what each part needs.');
  v('capstone-environments', 'The assignment', 'environments-target', 'Three environments, one module', 'What is equal everywhere, and which four lines differ.');
  v('capstone-gitops', 'The assignment', 'gitops-target', 'The way of a release', 'A good version and a bad one, side by side.');
  v('capstone-bad-night', 'The assignment', 'night-target', 'The night plan', 'A page to hang next to the telephone.');
  // Chapter 27
  v('concept-questions', 'What is really being asked', 'question-deck', 'The question deck', 'Eighteen questions that come up again and again. Aloud, against the clock.');
  v('troubleshooting-interviews', 'How it works', 'interview-room', 'The interview room', 'Three conversations. After each answer, you see how it goes down.');
  v('design-interviews', 'What is being tested here', 'design-one-page', 'The answer on one page', 'The clock, the main road, the decisions, the arithmetic.');
  v('certifications', 'Is it worth it?', 'exam-map', 'Which chapter for which exam?', 'The three most important exams, their weights, and what this course does not cover.');
  v('devops-review', 'The whole course in ten sentences', 'gap-finder', 'The gap finder', 'Rate yourself honestly, and get a list with links.');
})();
