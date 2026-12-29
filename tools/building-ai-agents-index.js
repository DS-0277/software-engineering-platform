/*
 * Rewrites the lesson and visuals <script> lists in building-ai-agents/index.html from the
 * files in building-ai-agents/lessons/ and building-ai-agents/visuals/.   Run: node tools/building-ai-agents-index.js
 */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'building-ai-agents');

function walk(d) {
  let out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else if (e.name.endsWith('.js')) out.push(path.relative(dir, full).split(path.sep).join('/'));
  }
  return out;
}
// the kit in Python, packed so that the page can hand it to every run
fs.writeFileSync(path.join(dir, 'engine', 'spoke.py.js'), '/* made from engine/spoke.py by tools/building-ai-agents-index.js */\nwindow.SPOKE_PY = ' + JSON.stringify(fs.readFileSync(path.join(dir, 'engine', 'spoke.py'), 'utf8')) + ';\n');
const lessons = walk(path.join(dir, 'lessons')).filter((f) => !/chapters\.js$|final-quiz\.js$/.test(f));
const tail = ['lessons/chapters.js', 'lessons/final-quiz.js'].filter((f) => fs.existsSync(path.join(dir, f)));
// the visual toolkits belong to other courses (index.html names them); the rooms in sets/ load when a lab needs them
const TOOLS = ['visuals/flow.js'];
const visuals = walk(path.join(dir, 'visuals')).filter((f) => !f.startsWith('visuals/sets/'));
const order = TOOLS.concat(visuals.filter((f) => !TOOLS.includes(f) && f !== 'visuals/visuals.js'), ['visuals/visuals.js'])
  .filter((f) => fs.existsSync(path.join(dir, f)));

const tags = (list) => list.map((f) => '  <script src="' + f + '"></script>').join('\n');
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
html = html.replace(/<!-- lessons:start -->[\s\S]*?<!-- lessons:end -->/, '<!-- lessons:start -->\n' + tags(lessons.concat(tail)) + '\n  <!-- lessons:end -->');
html = html.replace(/<!-- visuals:start -->[\s\S]*?<!-- visuals:end -->/, '<!-- visuals:start -->\n' + tags(order) + '\n  <!-- visuals:end -->');
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('building-ai-agents/index.html: ' + (lessons.length + tail.length) + ' lesson files, ' + order.length + ' visuals files');
