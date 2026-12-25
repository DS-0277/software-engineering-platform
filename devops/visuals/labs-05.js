/* Consoles inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('rules-lab', {
    text: `<p>Right now, everybody can push straight to <code>main</code>. Complete <code>ruleset.json</code> so that a merge into <code>main</code> needs <b>one approval</b> and the green check <code>test</code>. Then send it:</p>
<p><code>gh api -X POST repos/harbour/cafe/rulesets --input ruleset.json</code></p>
<p>Afterwards try to push a commit directly to <code>main</code>.</p>`,
    open: ["ruleset.json",".github/workflows/test.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Add the menu and a test', { 'menu.txt': 'bun 3.20\n', '.github/workflows/test.yml': 'name: test\non: [push, pull_request]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - run: grep -q bun menu.txt\n', 'ruleset.json': '{\n  "name": "main is protected",\n  "target": "branch",\n  "enforcement": "active",\n  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },\n  "rules": [\n    { "type": "non_fast_forward" },\n    { "type": "pull_request",\n      "parameters": { "required_approving_review_count": 0 } },\n    { "type": "required_status_checks",\n      "parameters": {\n        "strict_required_status_checks_policy": true,\n        "required_status_checks": [] } }\n  ]\n}\n' }]] }, hub: {}}; },
    goals: [
      { t: 'A merge into main needs one approval', f: function (w, h) { return (((w.hub.rules.main || {}).reviews || 0) >= 1); } },
      { t: 'The check "test" must be green', f: function (w, h) { return (((w.hub.rules.main || {}).checks || []).indexOf('test') >= 0); } },
      { t: 'A direct push to main is refused', f: function (w, h) { return (w.log.some(function (l) { return /git push/.test(l.line) && l.code && /rule|protected|GH0/i.test(l.out); })); } }
    ],
    hint: '<code>"required_approving_review_count": 1</code> and <code>"required_status_checks": [ { "context": "test" } ]</code>.',
    solution: { files: {
      'ruleset.json': `{
  "name": "main is protected",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "non_fast_forward" },
    { "type": "pull_request",
      "parameters": { "required_approving_review_count": 1, "dismiss_stale_reviews_on_push": true } },
    { "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [ { "context": "test" } ] } }
  ]
}
`
    }, run: `gh api -X POST repos/harbour/cafe/rulesets --input ruleset.json
gh ruleset list
echo "tea 2.90" >> menu.txt
git commit -am "Add tea"
git push` }
  });
})();
