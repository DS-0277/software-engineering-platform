/* Chapter 14: connecting tools. */
(function () {
  'use strict';
  STUDIO.bench('which-command', [
    ['"What was issue 63 about?"', [['<code>gh issue view 63</code>', 'One issue, 20 lines.'], ['<code>gh issue list --limit 500</code>', '500 titles for one answer.'], ['Open the page in the browser and take a picture', 'It works, but costs ten times as much.']], 0],
    ['"How many loaves have been ordered for Saturday?"', [['Read the whole orders table', '2,000 rows on the shelf, and then adding up in the head.'], ['<code>sqlite3 test/data.db "SELECT SUM(qty) FROM orders WHERE item = \'rye\'"</code>', 'One number. The database does the adding up.'], ['Ask Abel', 'He\'s asleep.']], 1],
    ['"Where is <code>closed</code> used?"', [['<code>rg -n "closed\\(" src</code>', 'Two lines with file and number.'], ['<code>cat src/*.js</code>', 'All the files, just to search in them.'], ['<code>ls -R</code>', 'Shows names, not contents.']], 0],
    ['"What are the stalls in this JSON file called?"', [['<code>cat stalls.json</code>', '900 lines, six names.'], ['<code>jq -r ".stalls[].name" stalls.json</code>', 'Six lines.'], ['Write a program', 'For six names?']], 1],
    ['"What changed between 2.7 and 2.8?"', [['<code>git diff v2.7 v2.8</code>', '3,000 lines. Later, perhaps.'], ['<code>git log --oneline v2.7..v2.8</code>', '14 lines. First an overview, then what\'s interesting.'], ['Compare both folders by hand', 'No.']], 1],
    ['"Which stalls haven\'t confirmed yet?" Every Thursday.', [['Explain the query each time', 'For the fourth time.'], ['<code>npm run unconfirmed</code>, a small script of your own', 'Written once, tested, and Mara can use it as well.'], ['An MCP server of your own', 'For one question?']], 1]]);

  BENCH.steps('add-a-server', { steps: [
    { t: '1. The question first', p: '"The agent should be able to look up distances and colours in the design." So: reading only.', cards: [['Decided', 'which question', 'teal']] },
    { t: '2. Who offers it?', p: 'The maker of the design tool itself. The address is on its documentation page, not in a forum.', cards: [['Decided', 'whom I trust', 'persimmon']] },
    { t: '3. Adding it', p: 'For this project, so that everybody has it. The configuration goes into Git, the sign-in doesn\'t.', html: '<pre>claude mcp add --scope project --transport http \\\n  designs https://mcp.example.com</pre>', cards: [['Decided', 'for whom', 'lake']] },
    { t: '4. Signing in', p: '<code>/mcp</code>, choose the server, sign in through the browser. There, you see what it asks for. "Read files" is enough. "Change files" isn\'t needed.', cards: [['Decided', 'which rights', 'plum']] },
    { t: '5. The first question', p: '"What\'s the distance between the cards on the start page?" Answer: 24 pixels, <code>space-m</code>. That\'s right.', cards: [['Checked', 'against the design', 'moss'], ['Cost', '1,100 tokens', 'mustard']] },
    { t: '6. A line in the instructions', p: '"Look up colours and distances in the design (server: designs). Use the names of the variables, not the numbers."', cards: [['Decided', 'when it\'s used', 'teal']] }] });

  SCREENS.same('mcp-in-tools', { what: 'Connect the server "designs" for this project',
    claude: ['claude mcp add --scope project \\\n  --transport http designs https://mcp.example.com\n\n// writes .mcp.json:\n{ "mcpServers": { "designs": {\n    "type": "http",\n    "url": "https://mcp.example.com" } } }', '<code>/mcp</code> shows the state and signs you in.'],
    codex: ['# .codex/config.toml in the project\n[mcp_servers.designs]\nurl = "https://mcp.example.com"\n\n$ codex mcp login designs', '<code>codex mcp list</code> shows them all.'],
    grok: ['$ grok mcp add --transport http designs \\\n    https://mcp.example.com --scope project\n\n# writes .grok/config.toml:\n[mcp_servers.designs]\nurl = "https://mcp.example.com"', '<code>/mcps</code> shows them, and signs you in through the browser.'] });

  var SV = [['err', 'Error reports', 6, 22], ['des', 'Designs', 9, 9], ['git', 'Code host', 18, 31], ['cal', 'Calendar', 7, 1], ['sup', 'Super Tools', 26, 0]];
  STUDIO.choose('server-budget', { text: 'Connected', items: SV.map(function (s) { return [s[0], s[1]]; }), show: function (on) { var k = 14, u = 0; SV.forEach(function (s) { if (on.indexOf(s[0]) >= 0) { k += s[2]; u += s[3]; } }); return { cards: [['Used before you say a word', k + 'k', k > 50 ? 'persimmon' : k > 32 ? 'mustard' : 'moss'], ['Calls last month', u + ' of 63', 'teal'], ['Tokens per useful call', u ? Math.round((k - 14) * 400 / u) : 'none', 'lake']], say: k > 60 ? '<b>80k gone, and nobody has asked anything yet.</b> And there are 153 tools to choose from.' : u >= 53 && k <= 40 ? '<b>Nearly all the calls, for less than half the space.</b>' : 'Switch on what was really used.', tone: k > 60 ? 'bad' : u >= 53 && k <= 40 ? 'good' : '' }; }, goals: [['Cover at least 53 of the 63 calls with 40k at most', function (on) { var k = 14, u = 0; SV.forEach(function (s) { if (on.indexOf(s[0]) >= 0) { k += s[2]; u += s[3]; } }); return u >= 53 && k <= 40; }]], solve: ['err', 'git'] });

  var at = STUDIO.at, V = { dist: 12.8, pitch: 0.34, y: 1.5, z: 0.4 };
  var A = { ph: at('t_phone', -4.3, 0.6, 'rose', 'Bea calls', ['Bea', '"My number is wrong!"'], { s: 0.9 }), iss: at('t_letter', -4.3, 1.5, 'mustard', '', ['Issue 63', 'Phone number loses its zero.'], { vis: 0, s: 1.0 }), bot: ['bot', { x: -1.6, z: 1.8, tag: 'the agent', tone: 'teal' }], br: at('t_plank', 0.6, 2.0, 'teal', '', ['Branch 63-phone-zero', 'The number is in the name.'], { vis: 0, s: 0.75 }), ch: at('t_sieve', 1.4, 0.3, 'moss', 'npm run check', ['The check', 'The same for everybody.'], { s: 0.9 }), you: ['ann', { x: 4.4, z: 2.0, s: 1.05, tag: 'you', tone: 'rose' }], gate: at('t_door', 3.0, 0.7, 'persimmon', 'main', ['main', 'Only you open this door.'], { s: 0.85 }) };
  KT3D.lab('issue-to-pull-request', { set: 'joinery', view: V, actors: A, scenes: [
    { tab: 'With a number', start: ['Bea calls', 'You write an issue: steps, expected, seen. It gets the number 63.'], steps: [
      { t: 'Issue 63', p: 'The agent reads it itself: <code>gh issue view 63</code>. You don\'t have to copy anything.', do: { iss: { vis: 1, hop: 0.5, x: -2.8, z: 1.4, tag: 'issue 63', tone: 'mustard' } } },
      { t: 'Branch 63-phone-zero', p: 'A test that turns red, then the repair.', do: { br: { vis: 1, hop: 0.4, tag: '63-phone-zero', tone: 'teal' }, bot: { x: -0.7, z: 1.9 } } },
      { t: 'The check', p: 'Green. The pull request says: "Closes #63".', do: { br: { x: 1.4, z: 1.3, tint: 'green', tag: 'closes #63', tone: 'moss', hop: 0.4 }, ch: { idle: 'nod' } } },
      { t: 'You open the door', p: 'Read, merged. The issue closes by itself, and Bea gets a message.', do: { br: { x: 3.0, z: 1.0, hop: 0.6 }, you: { idle: 'nod' }, ph: { idle: 'nod', tag: '"It\'s right now!"', tone: 'moss' }, iss: { tint: 'green', tag: '63: closed', tone: 'moss' } } }] },
    { tab: 'Without a thread', start: ['Bea calls', '"I\'ll just quickly tell the agent."'], steps: [
      { t: 'In the chat', p: '"The phone thing at Bea\'s, please." It gets repaired. The branch is called <code>fix-2</code>.', do: { br: { vis: 1, hop: 0.4, tag: 'fix-2', tone: 'dark', tint: 'grey' }, bot: { x: -0.7, z: 1.9 } } },
      { t: 'Merged', p: 'Commit: "Small fixes". It works.', do: { br: { x: 3.0, z: 1.0, hop: 0.6, tag: 'small fixes', tone: 'dark' } } },
      { t: 'In June', p: '"Why is the phone number a text here? That\'s wrong, isn\'t it?" Somebody "repairs" it.', do: { you: { idle: 'shake' }, br: { tint: 'red', idle: 'shake', tag: 'why?', tone: 'red' }, ph: { idle: 'shake', tag: '"Again!"', tone: 'red' } }, pop: ['red', 'Flow broken: nobody knows the reason', 'The change is there, but the way back to Bea\'s call is missing. A number in the branch, commit and pull request costs three seconds.', 0, 'With the number'] }] }] });

  SCREENS.path('connection-path', { text: 'Think of something that your agent can\'t get at.', start: 'often', on: {
    often: ['How often do you need it?', [['Once or twice', ['Nothing', 'Copy it. The lightest connection is none.', 'walnut']], ['Every week or more', 'cli']]],
    cli: ['Is there a command line tool for it?', [['Yes, and it\'s installed', ['One line in the instructions', '"For X, use this command." The agent can do the rest.', 'moss']], ['No, but I can get at the data', 'same'], ['No, only a web page with a sign-in', 'who']]],
    same: ['Is it always roughly the same question?', [['Yes', ['A script in the project', 'With --help, short output and a test. People can use it, too.', 'teal']], ['No, always different ones', 'who']]],
    who: ['Is there a server from the maker?', [['Yes', ['A finished MCP server', 'Reading only, scope as small as possible, and look at it again after a month.', 'lake']], ['No, and several teams need it', ['Your own MCP server', 'Built once, the same for all. Needs somebody who looks after it.', 'plum']], ['No, only I need it', ['Reconsider', 'Is there an export? A file that you can put there once a week? That\'s often enough.', 'mustard']]]] } });
})();
