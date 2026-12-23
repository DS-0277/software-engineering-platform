// 25.21 · one codebase, three releases
FWFLOW.labs.push({
  id: 'fl-release-flow', lesson: 'fl-ship', kicker: 'Workflow · a release', title: 'One codebase, three releases',
  brief: 'From a version tag to phones, browsers and desktops. The last steps show the two things that stop a release most often.',
  w: 960, h: 400,
  nodes: [
    { id: 'tag', x: 15, y: 165, w: 140, h: 66, label: 'Tag v1.5.0', sub: 'one commit', color: '#5a3f2a', shape: 'doc' },
    { id: 'test', x: 195, y: 165, w: 150, h: 66, label: 'Tests', sub: 'analyze, test', color: '#d99a12' },
    { id: 'mac', x: 395, y: 30, w: 160, h: 66, label: 'Mac runner', sub: 'build ipa', color: '#7a4b78' },
    { id: 'lin', x: 395, y: 165, w: 160, h: 66, label: 'Linux runner', sub: 'appbundle, web', color: '#5f8a2e' },
    { id: 'win', x: 395, y: 300, w: 160, h: 66, label: 'Windows runner', sub: 'build windows', color: '#3f7fb3' },
    { id: 'sign', x: 605, y: 30, w: 140, h: 66, label: 'Signature', sub: 'from the secrets', color: '#c4677a' },
    { id: 'store', x: 795, y: 30, w: 150, h: 66, label: 'App stores', sub: 'review, then 1%', color: '#d9622b' },
    { id: 'host', x: 795, y: 165, w: 150, h: 66, label: 'Web host', sub: 'live at once', color: '#17807a' },
    { id: 'inst', x: 795, y: 300, w: 150, h: 66, label: 'Installer', sub: 'setup or msix', color: '#3f7fb3' }
  ],
  edges: [{ from: 'tag', to: 'test' }, { from: 'test', to: 'mac' }, { from: 'test', to: 'lin' }, { from: 'test', to: 'win' }, { from: 'mac', to: 'sign' }, { from: 'lin', to: 'sign' }, { from: 'sign', to: 'store' }, { from: 'lin', to: 'host' }, { from: 'win', to: 'inst' }],
  steps: [
    { title: 'A tag starts everything', text: 'version: 1.5.0+28 is in pubspec.yaml, and the tag v1.5.0 points to exactly this commit.', on: ['tag'] },
    { title: 'Tests first', text: 'dart format, flutter analyze and flutter test. If one of them is red, nothing is built.', on: ['tag', 'test'], go: [['tag', 'test']] },
    { title: 'Three computers at the same time', text: 'The iPhone version needs a Mac, the Windows version needs Windows. Android and the web can be built on Linux.', on: ['mac', 'lin', 'win'], go: [['test', 'mac'], ['test', 'lin'], ['test', 'win']] },
    { title: 'The web is live in minutes', text: 'The folder build/web is copied to the host. Everybody has the new version at the next visit.', on: ['lin', 'host'], go: [['lin', 'host']] },
    { title: 'Phones: signature and review', text: 'Certificate and keystore come from the secret store. Then the stores have a look, and the release starts with 1% of the users.', on: ['mac', 'lin', 'sign', 'store'], go: [['mac', 'sign'], ['lin', 'sign'], ['sign', 'store']] },
    { title: 'Desktop: an installer', text: 'The whole Release folder is packed and signed, so that Windows does not warn about it.', on: ['win', 'inst'], go: [['win', 'inst']] },
    { title: 'Refused: the build number', text: 'Somebody forgot to raise +27 to +28. The store already knows this number and refuses the upload.', on: ['sign', 'store'], bad: ['store'] },
    { title: 'Stopped: the lost keystore', text: 'The upload key was only on a laptop, and that laptop is gone. Google can replace an upload key, but it takes days. Keep it in the secret store and in a safe.', on: ['sign'], bad: ['sign'] }
  ]
});
