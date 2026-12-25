/* Chapter 26: the targets of the five capstone projects, each on one page. */
(function () {
  'use strict';
  KTINFO.sheet('pipeline-target', { title: 'From commit to signed image', sub: 'Two workflows, five gates', c: 'teal', blocks: [
    { title: 'The way of a change', strip: [['Pull request', 'Only tests. No secrets, nothing is pushed anywhere.'], ['The gate', 'Without a green `test`, the button stays grey.'], ['Merge to main', 'The release starts by itself.'], ['Build once', 'One image, named after the commit.'], ['Scan', 'A severe, repairable hole: red, and the end.'], ['Push and sign', 'Digest, SBOM, signature, provenance.']] },
    { title: 'What stops the way?', head: ['Gate', 'Stops', 'Does not stop'], table: [['`npm test`', 'a broken recipe', 'an outdated library'], ['actionlint', 'a typo in the workflow', 'a wrong idea'], ['Trivy', 'a known hole', 'a new kind of attack'], ['Signature check', 'somebody else\'s image', 'your own mistakes'], ['Ruleset', 'a push past everything', 'a careless approval']] },
    { cols: [{ title: 'What each job may do', c: 'plum', list: [['test', '`contents: read`, nothing else'], ['image', 'in addition `packages: write`, `id-token: write`, `attestations: write`']] }, { title: 'You are finished when', c: 'moss', list: [['a red test', 'blocks the merge'], ['a hole', 'blocks the push'], ['the digest', 'has a signature'], ['the image', 'is under 320 MB and not root']] }] },
    { note: 'Build once, check it, and pass on exactly that. Whoever builds again starts again.' }
  ] });
  KTINFO.sheet('move-target', { title: 'Harbour Café in the cluster', sub: 'Who talks to whom?', c: 'lake', blocks: [
    { title: 'From the guest to the disk', flow: [['Gateway', '`cafe.example`: `/` and `/api`'], ['web', 'two copies, port 8080'], ['api', 'two copies, port 3000'], ['db', 'one copy, port 5432, with a disk']] },
    { title: 'What each part needs', head: ['', 'web', 'api', 'worker', 'db'], table: [['Kind', 'Deployment', 'Deployment', 'Deployment', 'StatefulSet'], ['Copies', '2', '2', '1', '1'], ['Service', '✓', '✓', '✕ nobody calls it', '✓'], ['Readiness probe', '`/`', '`/readyz`', '✕', 'recommended'], ['Secret', '✕', '✓ `url`', '✓ `url`', '✓ `password`'], ['Budget', '✓', '✓', '✕', '✕'], ['Let in', 'everybody', 'everybody', 'nobody', 'api, worker']] },
    { title: 'The order', c: 'persimmon', strip: [['Database', 'Secret, disk, Service. Test: write, delete the pod, read.'], ['API and worker', 'They wait patiently until the database answers.'], ['Website and Gateway', 'Now guests can get in.'], ['Budgets', 'So nobody takes away both copies at once.'], ['Walls', 'Last. Test with `nc` who gets through.']] },
    { note: 'After each step: look, whether it works. Then you always know which step was wrong.' }
  ] });
  KTINFO.sheet('environments-target', { title: 'Three environments, one module', sub: 'Equal where possible, different where necessary', c: 'plum', blocks: [
    { title: 'Where everything is', tree: ['infra/', 'one repository', [['modules/cafe/', 'the description, only once', [['main.tf', 'network, subnet, servers, database']]], ['envs/', 'a small file each', [['test/', 'its own state `test.tfstate`'], ['staging/', 'its own state `staging.tfstate`'], ['prod/', 'its own state `prod.tfstate`']]]]] },
    { title: 'The four lines that differ', head: ['', 'test', 'staging', 'prod'], table: [['`servers`', '1', '1', '3'], ['`size`', 'small', 'small', 'medium'], ['`backup_days`', '1', '7', '30'], ['State', 'its own', 'its own', 'its own']] },
    { cols: [{ title: 'Pull request', c: 'lake', strip: [['init, validate', 'Is the code correct?'], ['plan', 'What would happen? For all three.'], ['Nothing is built', 'A human reads the plan.']] }, { title: 'After the merge', c: 'moss', strip: [['plan again', 'The world may have changed.'], ['apply', 'Exactly this plan, one environment at a time each.'], ['Look', 'Does the console show what the plan promised?']] }] },
    { note: 'A fourth environment is a folder with ten lines. If it takes more, the module is not finished.' }
  ] });
  KTINFO.sheet('gitops-target', { title: 'The way of a release', sub: 'The same way for a good and a bad version', c: 'moss', blocks: [
    { pair: [
      { title: 'Version 2.0.0', c: 'moss', text: 'Everything is all right.', rows: [['git push', 'the only thing you do'], ['OutOfSync', 'Argo CD sees the change, and synchronises'], ['20 %', 'one of five copies is new'], ['errors: 0.1 %', 'three measurements, all good'], ['60 %, then 100 %', 'finished, nobody was awake']] },
      { title: 'Version 1.6.0', c: 'red', text: 'Every third request fails.', rows: [['git push', 'exactly the same'], ['OutOfSync', 'exactly the same'], ['20 %', 'only a fifth of the guests is affected'], ['errors: 35 %', 'two bad measurements', 1], ['Degraded', 'back to 1.5.0, by itself', 1], ['git revert', 'so that Git tells the truth again']] }
    ] },
    { title: 'Who does what?', list: [['Git', 'knows which version is wanted'], ['Argo CD', 'makes the cluster equal to it'], ['Argo Rollouts', 'shifts the guests over in steps'], ['Prometheus', 'measures'], ['AnalysisTemplate', 'decides by a number that you agreed on beforehand']] },
    { title: 'Guests who notice an error with 1.6.0', bars: [['Everybody at once', 35, 'without a canary, until somebody wakes up'], ['Canary 20 %', 7, 'and only for about a minute']], unit: ' %' },
    { note: 'Try the bad version first. Only then do you know that the brake works.' }
  ] });
  KTINFO.sheet('night-target', { title: 'The night plan', sub: 'For the wall next to the telephone', c: 'rose', blocks: [
    { title: 'The first ten minutes', strip: [['03:12 Take it', 'Say: "I have it." Now everybody knows who is responsible.'], ['03:13 Tell the guests', 'Two sentences, and the time of the next news.'], ['03:14 Look from the outside', 'What do guests see? Since when? All, or some?'], ['03:16 What has changed?', 'Releases, settings, certificates, nodes.'], ['03:18 Undo it', 'Rollback first, understand later.'], ['03:20 Look again', 'Is **everything** good, also what nobody sees?'.replace(/\*\*(.*?)\*\*/, '<b>$1</b>')]] },
    { title: 'From the outside inwards', path: [['Does the name still lead here?', 'no: DNS', '`dig`, and the last change to the domain'], ['Does somebody answer?', 'no: Gateway, Service, endpoints', '`kubectl get endpointslices`'], ['Do the pods run?', 'no: events, logs of the previous start', '`kubectl logs --previous`'], ['Do they answer correctly?', 'no: version, settings, database', '`kubectl rollout history`'], ['Are the nodes there?', 'no: kubelet, disk, memory', '`kubectl get nodes`']] },
    { cols: [{ title: 'Never at night', c: 'red', list: [['Three changes at once', 'you will not know which one helped'], ['A new version', 'only the old one is tested'], ['Deleting data', 'not without a copy'], ['Alone for an hour', 'fetch somebody']] }, { title: 'In the morning', c: 'teal', list: [['Timeline', 'from the channel, not from memory'], ['Causes', 'several, without names'], ['Two actions', 'with a person and a date'], ['Sleep', 'whoever was up begins later']] }] },
    { note: 'If two things are broken, you will notice the louder one. So at the end, go through the whole list once more.' }
  ] });
})();
