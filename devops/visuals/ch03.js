/* Chapter 3: shell scripting. */
(function () {
  'use strict';
  HARBOUR.dials('line-four-lab', {
    intro: 'A release script with six lines. Decide which line fails and which safety settings stand at the top.',
    controls: [
      { id: 'bad', label: 'What goes wrong', options: [['cp', 'Line 4: the disk is full'], ['var', 'Line 3: a typing mistake in a variable'], ['pipe', 'Line 2: the database dump crashes'], ['none', 'Nothing']] },
      { id: 'e', label: 'set -e', options: [['off', 'off'], ['on', 'on: stop at a failure']] },
      { id: 'u', label: 'set -u', options: [['off', 'off'], ['on', 'on: stop at unset variables']] },
      { id: 'p', label: 'set -o pipefail', options: [['off', 'off'], ['on', 'on: every part of a pipe counts']] }
    ],
    run: function (v) {
      var L = [['systemctl stop cafe', 'the café is closed'], ['pg_dump cafe | gzip > orders.gz', 'a backup of the orders'], ['echo "releasing $VERSION"', 'a message'], ['cp new/* /srv/cafe/', 'the new version'], ['rm -r new', 'the source is deleted'], ['systemctl start cafe', 'the café is open again']];
      var failAt = { cp: 3, 'var': 2, pipe: 1, none: 9 }[v.bad], stops = v.bad === 'cp' ? v.e === 'on' : v.bad === 'var' ? v.u === 'on' : v.bad === 'pipe' ? v.e === 'on' && v.p === 'on' : false;
      var rows = [['Line', 'What happens']].concat(L.map(function (l, i) {
        var s = stops && i > failAt ? '<i>never runs</i>' : i === failAt ? (stops ? '<b>fails, and the script stops here</b>' : v.bad === 'var' ? '<b>prints "releasing " and goes on</b>' : v.bad === 'pipe' ? '<b>writes an empty backup, counts as success</b>' : '<b>fails halfway, and nobody stops</b>') : l[1];
        return ['<code>' + (i + 1) + ' ' + l[0].replace(/&/g, '&amp;') + '</code>', s];
      }));
      var lost = !stops && v.bad === 'cp', silent = !stops && v.bad !== 'none';
      return { stops: stops, bad: silent, table: rows, text: v.bad === 'none' ? 'Everything went well. The settings cost nothing on a good day.' : stops ? 'Exit code 1. The script stopped in time, and whoever started it knows.' : 'Exit code 0. The script reports success!',
        note: lost ? 'Line 5 then deleted the only complete copy, and line 6 started half a version.' : silent && v.bad === 'pipe' ? (v.e === 'on' ? '<code>-e</code> alone does not help: <code>gzip</code> ended well, and only the last part of a pipe counts.' : 'You will notice the empty backup on the day you need it.') : silent ? 'A wrong variable name is an empty text. In a line with <code>rm -rf</code> it would have been a disaster.' : stops ? 'The café is still stopped, though. A <code>trap</code> could start the old version again.' : 'Now let something fail.' };
    },
    goals: [['Make the script stop when the disk is full', function (v, r) { return v.bad === 'cp' && r.stops; }], ['Make it notice the typing mistake', function (v, r) { return v.bad === 'var' && r.stops; }], ['Make it notice the crashed dump. One setting is not enough', function (v, r) { return v.bad === 'pipe' && r.stops; }]]
  });
  HARBOUR.pick('yaml-trap-lab', {
    items: [
      { title: 'the Norway problem', lang: 'yaml', code: 'countries:\n  - dk\n  - no\n  - se', q: 'What does an old YAML reader make of the second country?', options: [['The text "no"', 'Newer readers do that. Older ones read yes, no, on and off as true and false.', false], ['The value false', 'Many readers still follow the old rules of YAML 1.1. Write <code>"no"</code>.', true], ['An error', 'It is perfectly valid, and that is the trouble.', false]] },
      { title: 'the lost zero', lang: 'yaml', code: 'strategy:\n  matrix:\n    python: [3.9, 3.10, 3.11]', q: 'Which versions will be tested?', options: [['3.9, 3.10 and 3.11', 'It looks like that, but numbers drop the last zero.', false], ['3.9, 3.1 and 3.11', '3.10 is the number 3.1. Write <code>["3.9", "3.10", "3.11"]</code>.', true], ['Only 3.9', 'The list is read completely.', false]] },
      { title: 'two spaces', lang: 'yaml', code: 'server:\n  host: 0.0.0.0\nport: 3000', q: 'Which port does <code>server</code> have?', options: [['3000', 'The line is not indented, so it does not belong to server.', false], ['None: port stands beside server, not in it', 'The file is valid, and the setting is silently ignored.', true], ['The file is broken', 'YAML sees nothing wrong with it.', false]] },
      { title: 'the missing space', lang: 'yaml', code: 'image:nginx\nreplicas: 2', q: 'What is wrong?', options: [['Nothing', 'There must be a space after the colon to make a pair.', false], ['The first line is a text, not a pair, so the file cannot be read', 'Write <code>image: nginx</code>.', true], ['Values need quotes', 'Simple texts do not need quotes.', false]] },
      { title: 'text over several lines', lang: 'yaml', code: 'run: |\n  npm ci\n  npm test\nnote: >\n  one\n  long line', q: 'What is the difference between <code>|</code> and <code>></code>?', options: [['<code>|</code> keeps the line breaks, <code>></code> joins the lines', 'Scripts need <code>|</code>, long sentences like <code>></code>.', true], ['<code>|</code> is a comment', 'Comments start with #.', false], ['There is none', 'With <code>></code>, the two commands would become one line.', false]] },
      { title: 'the same key twice', lang: 'yaml', code: 'env:\n  PORT: "3000"\nenv:\n  MODE: production', q: 'What do many tools do with this?', options: [['They join both parts', 'YAML does not merge equal keys.', false], ['They keep only the last one, so PORT is gone', 'Some tools report an error, many do not. A linter finds it.', true], ['They keep only the first one', 'Usually the later one wins.', false]] }
    ]
  });
  KTINFO.sheet('tool-picker-info', { title: 'Pick the right tool', sub: 'Start from the job, not from the language you like best.', c: 'moss', blocks: [
    { title: 'Four questions', path: [
      ['Is it one command, or two?', 'Just type it', 'Write it into the runbook, so that others find it.'],
      ['Does it call programs one after the other?', 'Bash', 'With `set -euo pipefail` and ShellCheck.'],
      ['Does it read, compare or build data?', 'Python', 'JSON, dates, API calls, tests.'],
      ['Do many teams install it on many machines?', 'Go', 'One file, no dependencies, easy to hand out.']
    ] },
    { cols: [
      { title: 'A good Bash script', c: 'teal', list: [['Short', 'Under about a hundred lines.'], ['Quoted', '`"$name"`, everywhere.'], ['Repeatable', 'A second run does no harm.'], ['Loud', 'It fails with a code and a message.']] },
      { title: 'Time to move on', c: 'persimmon', list: [['Lists in lists', 'You fight with arrays.'], ['Riddles', 'Nobody can read the `sed` lines.'], ['No tests', 'Everyone is afraid to touch it.'], ['Text as data', 'You cut JSON with `grep`.']] }
    ] },
    { title: 'A line in a crontab', c: 'plum', head: ['`30`', '`7`', '`*`', '`*`', '`1-5`', '`/srv/report.sh`'], table: [['minute', 'hour', 'day', 'month', 'weekday', 'on working days at 07:30']] },
    { note: 'Whatever you choose: keep it in Git, let a linter read it, and let a machine start it.' }
  ] });
})();
