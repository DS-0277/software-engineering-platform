/* Chapter 28: AI in every phase. */
(function () {
  'use strict';
  KTINFO.sheet('map-by-phase', { title: 'AI by phase', sub: 'What it does well, and what you have to check', c: 'teal', blocks: [{ table: [['Analysis', 'Summaries, missing questions', 'Was that really said? By whom?'], ['Design', 'Drafts, arguments against your idea', 'Does it fit your team and your budget?'], ['Implementation', 'Known patterns, explaining, small tickets', 'Edges, rights, errors, packages'], ['Testing', 'Odd cases, invented data', 'Does the test check the rule, or the code?'], ['Deployment', 'Explaining red pipelines, release notes', 'Never let it press the button alone'], ['Maintenance', 'Maps of old code, updates', 'Is the comment lying? Did the behaviour change?']], head: ['Phase', 'Good for', 'Check'] }, { note: 'The question isn\'t "Can it do that?" but "How will I notice if it\'s wrong?"' }] });
  BENCH.spot('find-what-it-made-up', { text: 'Noor\'s helper has summarised the talk with Paul. Click every requirement that isn\'t backed up by what was said.', head: ['The helper\'s requirement', 'What was said'], rows: [
    ['Paul can print a label with name and plant', '"I need the label, with the name and what plant it is. Nothing else."'],
    ['Paul gets a dashboard with statistics', '(nothing about it)'],
    ['The program works without internet', '"On Tuesday the internet was gone for two hours. That mustn\'t matter."'],
    ['At most 14 visits a day', '"Lena can do fourteen, then that\'s it."'],
    ['Up to 14 days without internet', '"... gone for two hours."'],
    ['Customers can rate Paul with stars', '(nothing about it)'],
    ['A visit can be booked at the desk', '"Half of them just come in and ask."'],
    ['Labels are printed automatically at 8:00', '"I print them when the person\'s standing there. Otherwise I\'ve got leftovers."'],
    ['The writing on the screen is large', '"I don\'t want to have to put my glasses on every time."'],
    ['Paul sees who has paid', '"I have to see at a glance whether it\'s been paid."'],
    ['Sign-in with fingerprint', '"Just not another password, please."']],
    wrong: { '1,0': '<b>Made up.</b> It\'s in thousands of lists of requirements, so it\'s in this one too.', '4,0': '<b>The number\'s been invented.</b> Two hours have become 14 days. That would be a completely different program.', '5,0': '<b>Made up,</b> and Paul wouldn\'t be pleased.', '7,0': '<b>The opposite was said.</b> The word "print" was right, the sentence isn\'t.', '10,0': '<b>A solution instead of a need.</b> Paul doesn\'t want another password. How that\'s solved is up to the design: a card, a PIN, staying signed in.' }, end: 'Five of eleven, and all of them sounded good. <b>No sentence in the source, no requirement.</b>' });
})();
