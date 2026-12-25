/* Chapter 5: Git for delivery teams. */
(function () {
  'use strict';
  function commit(x, z, tag, tint, more) { return ['t_ball', Object.assign({ x: x, y: 0.12, z: z, s: 0.9, tint: tint, tag: tag, vis: 0, info: ['A commit', 'One saved step in the history of the project.'] }, more || {})]; }
  KT3D.lab('tracks-3d', {
    set: 'dock', view: { pitch: 0.55, dist: 13 },
    actors: {
      a0: ['t_post', { x: -5, z: -0.6, s: 0.5, tint: 'teal' }], a1: ['t_post', { x: 5, z: -0.6, s: 0.5, tint: 'teal', tag: 'main', info: ['main', 'The main line. Every release starts from here.'] }],
      main: ['line', { a: 'a0', b: 'a1' }],
      m1: commit(-4, -0.6, '', 'teal', { vis: 1 }), m2: commit(-1.6, -0.6, '', 'teal'), m3: commit(0.8, -0.6, '', 'teal'), m4: commit(3.2, -0.6, '', 'teal'),
      b1: commit(-2.8, 0.9, 'a small change', 'persimmon'), b2: commit(-0.4, 0.9, 'another one', 'mustard'), b3: commit(2, 0.9, 'a third one', 'plum'), b4: commit(3.4, 1.9, '', 'persimmon'),
      l1: ['line', { a: 'm1', b: 'b1', vis: 0 }], l2: ['line', { a: 'b1', b: 'm2', vis: 0 }], l3: ['line', { a: 'm2', b: 'b2', vis: 0 }], l4: ['line', { a: 'b2', b: 'm3', vis: 0 }], l5: ['line', { a: 'm3', b: 'b3', vis: 0 }], l6: ['line', { a: 'b3', b: 'm4', vis: 0 }],
      l7: ['line', { a: 'b1', b: 'b2', vis: 0 }], l8: ['line', { a: 'b2', b: 'b3', vis: 0 }],
      ship: ['t_ship', { x: 4.3, z: -2.6, s: 0.7, tint: 'lake', tag: 'the live café', info: ['Production', 'It gets a new version whenever main has one.'] }],
      flag: ['lever', { x: 0.4, z: 2, s: 0.9, vis: 0, tag: 'flag: off', info: ['A feature flag', 'A switch in the code. Off means that guests notice nothing.'] }]
    },
    scenes: [
      { tab: 'Short branches', code: 'git switch -c bun-price\ngit push\ngh pr create --fill\ngh pr merge --squash', start: ['The main line', 'One branch for one small change.'], steps: [
        { t: 'Branch off', p: 'The branch starts from the newest state of main.', line: [1], do: { b1: { vis: 1 }, l1: { vis: 1 } } },
        { t: 'Back within a day', p: 'Main has hardly moved, so there is nothing to argue about.', line: [4], do: { m2: { vis: 1 }, l2: { vis: 1 }, ship: { idle: 'bob', tag: 'release 1' } } },
        { t: 'And again', p: 'The next person already starts from a main that contains the first change.', do: { b2: { vis: 1 }, l3: { vis: 1 }, m3: { vis: 1 }, l4: { vis: 1 }, ship: { tag: 'release 2' } } },
        { t: 'A steady rhythm', p: 'Small steps, small risks, many releases. If one of them breaks something, you know at once which.', do: { b3: { vis: 1 }, l5: { vis: 1 }, m4: { vis: 1 }, l6: { vis: 1 }, ship: { tag: 'release 3' } } }
      ] },
      { tab: 'One long branch', start: ['It will be ready soon', 'A big feature starts on its own branch.'], steps: [
        { t: 'Week one', p: 'The branch and main are still close to each other.', do: { b1: { vis: 1, tag: 'week 1' }, l1: { vis: 1 }, m2: { vis: 1, tag: 'Sam’s change' } } },
        { t: 'Week three', p: 'Main moves on. Nobody has tried whether both sides still fit.', do: { b2: { vis: 1, tag: 'week 3' }, l7: { vis: 1 }, m3: { vis: 1, tag: 'Kim’s change' } } },
        { t: 'Week six: the merge', p: 'Both sides changed the same files again and again.', do: { b3: { vis: 1, tag: 'week 6' }, l8: { vis: 1 }, m4: { vis: 1, tag: '40 conflicts', tone: 'red', idle: 'shake', tint: 'red' }, l6: { vis: 1 }, ship: { idle: 'shake', tag: 'no release for a week', tone: 'red' } }, pop: ['red', 'Flow broken: six weeks collide', 'The work was not the problem. The waiting was.', 2, 'See the other way'] }
      ] },
      { tab: 'Large feature, small steps', set: { flag: { vis: 1 } }, start: ['A feature that takes weeks', 'It goes into main in pieces, behind a switch.'], steps: [
        { t: 'Piece one', p: 'It is merged on the first day. The flag is off, so guests see nothing.', do: { b1: { vis: 1, tag: 'piece 1' }, l1: { vis: 1 }, m2: { vis: 1 }, l2: { vis: 1 } } },
        { t: 'Piece two and three', p: 'Everybody works with the new code already, and conflicts stay small.', do: { b2: { vis: 1, tag: 'piece 2' }, l3: { vis: 1 }, m3: { vis: 1 }, l4: { vis: 1 }, b3: { vis: 1, tag: 'piece 3' }, l5: { vis: 1 }, m4: { vis: 1 }, l6: { vis: 1 } } },
        { t: 'Switch it on', p: 'Ready? Then turn the switch. No merge, no release, and back again in a second if something is wrong.', do: { flag: { idle: 'glow', tag: 'flag: on', tone: 'green' }, ship: { idle: 'bob', tag: 'new feature live', tone: 'green' } } }
      ] }
    ]
  });

  HARBOUR.pick('next-version-lab', {
    items: [
      { title: 'the library is at 2.4.1', lang: 'text', code: 'fix: round prices to two digits', q: 'Which version comes next?', options: [['2.4.2', 'A repair, and nothing else changed. The last number goes up.', true], ['2.5.0', 'Nothing new was added.', false], ['3.0.0', 'Nobody has to change their code.', false]] },
      { title: 'the library is at 2.4.2', lang: 'text', code: 'fix: spelling in an error message\nfeat: add gift cards', q: 'Two changes, one release. Which number?', options: [['2.4.3', 'There is something new in it.', false], ['2.5.0', 'The strongest change decides. The patch number starts at zero again.', true], ['2.5.2', 'The lower number is always set back to zero.', false]] },
      { title: 'the API is at 1.9.0', lang: 'text', code: 'feat!: the field "price" is now called "amount"', q: 'Which version comes next?', options: [['1.10.0', 'Everybody who reads "price" would break without any warning.', false], ['2.0.0', 'Something existing works differently: major.', true], ['1.9.1', 'This is much more than a repair.', false]] },
      { title: 'numbers, not decimals', lang: 'text', code: '1.9.0\n1.10.0', q: 'Which of the two is newer?', options: [['1.9.0', 'It would be if these were decimal numbers.', false], ['1.10.0', 'Each part is a number of its own, and 10 comes after 9.', true]] },
      { title: 'previews', lang: 'text', code: '3.0.0-rc.1\n3.0.0\n3.0.0-rc.2', q: 'Which order is right, oldest first?', options: [['3.0.0, rc.1, rc.2', 'A preview comes before the finished version.', false], ['rc.1, rc.2, 3.0.0', 'Everything after a hyphen marks a version before the final one.', true], ['rc.1, 3.0.0, rc.2', 'Both previews come first.', false]] },
      { title: 'the first number is a zero', lang: 'text', code: '0.7.3', q: 'What does a version below 1.0.0 promise?', options: [['The same as any other', 'Below 1.0.0, special rules apply.', false], ['Nothing yet: anything may change at any time', 'Many projects use the second number for breaking changes then. Pin such a dependency exactly.', true], ['That it is free', 'The version says nothing about the price.', false]] }
    ]
  });

  KTINFO.sheet('repos-info', { title: 'One repository or four', sub: 'The same café, sorted in two ways.', c: 'lake', blocks: [
    { cols: [
      { title: 'One repository', c: 'teal', tree: ['`cafe`', 'one pipeline that tests what changed', [['`web`', 'website'], ['`api`', 'orders and menu'], ['`worker`', 'emails'], ['`infra`', 'servers and settings']]] },
      { title: 'Four repositories', c: 'persimmon', tree: ['`harbour`', 'four pipelines, four sets of rules', [['`cafe-web`', 'released daily'], ['`cafe-api`', 'released daily'], ['`cafe-worker`', 'released monthly'], ['`cafe-infra`', 'only the platform team']]] }
    ] },
    { title: 'What everyday work feels like', head: ['Situation', 'One repository', 'Four repositories'], table: [
      ['A change in the API and the website', 'One pull request', 'Two, merged in the right order'],
      ['A quick build', 'Only if the pipeline knows what changed', 'By itself'],
      ['Updating a shared library', 'Once, for everybody', 'Publish a version, then update each'],
      ['Different rights per part', 'CODEOWNERS', 'Rights per repository'],
      ['A new colleague', 'One clone, everything is there', 'Which one do I need?']
    ] },
    { title: 'How to decide', path: [
      ['Do the parts change together most of the time?', 'One repository', 'One change, one review.'],
      ['Do different teams release at different times?', 'Several', 'Along the borders between the teams.'],
      ['Are you still unsure?', 'One repository', 'Splitting later is easier than joining.']
    ] },
    { note: 'Things that change together should live together.' }
  ] });
})();
