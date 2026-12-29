/*
 * catalog.js: the tool chooser's list (desk "stack"). Scores from 1 (poor) to 5 (very good); more is always better, so "price 5" means cheap.
 * They are this course's own judgement for one person or a small team, not measurements. Learners may change them. Check them again when the date is old.
 */
(function (root) {
  'use strict';
  var DATE = 'December 2026';
  function list(crits, rows) { return { date: DATE, crits: crits, options: rows.map(function (r) { var s = {}; crits.forEach(function (c, i) { s[c[0]] = r[3][i]; }); return { id: r[0], n: r[1], note: r[2], s: s }; }) }; }
  root.STACKS = {
    tools: list([['term', 'Works from the terminal', 'Scripts, servers, any editor'], ['see', 'Everything in one window', 'Reading, editing and reviewing changes'], ['hand', 'Hand work off', 'Runs elsewhere and comes back with a pull request'], ['safe', 'Fine control', 'Permissions, hooks, sandbox'], ['price', 'Cheap to start', 'What a careful month costs'], ['way', 'Easy way out', 'Open source, open files, change of model']], [
      ['claude', 'Claude Code', 'Terminal, editors, desktop, web', [5, 4, 4, 5, 3, 3]], ['codex', 'Codex', 'Terminal, editors, desktop, cloud', [5, 4, 5, 4, 3, 4]], ['grok', 'Grok Build', 'An editor with agents, and a terminal tool', [4, 5, 4, 3, 3, 2]], ['copilot', 'GitHub Copilot', 'Lives in GitHub and in many editors', [3, 4, 5, 3, 4, 3]], ['kiro', 'Kiro', 'An editor that starts from specifications', [3, 4, 2, 3, 3, 2]], ['opencode', 'OpenCode', 'Open source, any model with a key', [5, 2, 1, 3, 4, 5]]])
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.STACKS;
})(typeof window !== 'undefined' ? window : globalThis);
