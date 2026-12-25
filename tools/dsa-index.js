/*
 * Rewrites the lesson and visuals <script> lists in data-structures-algorithms/index.html from the
 * files in data-structures-algorithms/lessons/ and data-structures-algorithms/visuals/.   Run: node tools/dsa-index.js
 */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data-structures-algorithms');

function walk(d) {
  let out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else if (e.name.endsWith('.js')) out.push(path.relative(dir, full).split(path.sep).join('/'));
  }
  return out;
}
const lessons = walk(path.join(dir, 'lessons')).filter((f) => !/chapters\.js$|final-quiz\.js$/.test(f));
const tail = ['lessons/chapters.js', 'lessons/final-quiz.js'].filter((f) => fs.existsSync(path.join(dir, f)));
// the toolkits are the Kotlin course's (index.html names them); the rooms in sets/ load when a lab needs them
const TOOLS = [];
const visuals = walk(path.join(dir, 'visuals')).filter((f) => !f.startsWith('visuals/sets/') && !/^visuals\/(algo|town)\.js$/.test(f));
const order = TOOLS.concat(visuals.filter((f) => !TOOLS.includes(f) && f !== 'visuals/visuals.js'), ['visuals/visuals.js'])
  .filter((f) => fs.existsSync(path.join(dir, f)));

const tags = (list) => list.map((f) => '  <script src="' + f + '"></script>').join('\n');
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
html = html.replace(/<!-- lessons:start -->[\s\S]*?<!-- lessons:end -->/, '<!-- lessons:start -->\n' + tags(lessons.concat(tail)) + '\n  <!-- lessons:end -->');
html = html.replace(/<!-- visuals:start -->[\s\S]*?<!-- visuals:end -->/, '<!-- visuals:start -->\n' + tags(order) + '\n  <!-- visuals:end -->');
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('data-structures-algorithms/index.html: ' + (lessons.length + tail.length) + ' lesson files, ' + order.length + ' visuals files');
