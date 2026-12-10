/*
 * Rewrites the lesson and visuals <script> lists in python/index.html from the
 * files in python/lessons/ and python/visuals/.   Run: node tools/python-index.js
 */
const fs = require('fs');
const path = require('path');
const py = path.join(__dirname, '..', 'python');

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else if (e.name.endsWith('.js')) out.push(path.relative(py, full).split(path.sep).join('/'));
  }
  return out;
}
const lessons = walk(path.join(py, 'lessons')).filter((f) => !/chapters\.js$|final-quiz\.js$/.test(f));
const tail = ['lessons/chapters.js', 'lessons/final-quiz.js'].filter((f) => fs.existsSync(path.join(py, f)));
const visuals = walk(path.join(py, 'visuals'));
const order = ['visuals/kit.js'].concat(visuals.filter((f) => f !== 'visuals/kit.js' && f !== 'visuals/visuals.js'), ['visuals/visuals.js'])
  .filter((f) => fs.existsSync(path.join(py, f)));

const tags = (list) => list.map((f) => '  <script src="' + f + '"></script>').join('\n');
let html = fs.readFileSync(path.join(py, 'index.html'), 'utf8');
html = html.replace(/<!-- lessons:start -->[\s\S]*?<!-- lessons:end -->/, '<!-- lessons:start -->\n' + tags(lessons.concat(tail)) + '\n  <!-- lessons:end -->');
html = html.replace(/<!-- visuals:start -->[\s\S]*?<!-- visuals:end -->/, '<!-- visuals:start -->\n' + tags(order) + '\n  <!-- visuals:end -->');
fs.writeFileSync(path.join(py, 'index.html'), html);
console.log('python/index.html: ' + (lessons.length + tail.length) + ' lesson files, ' + order.length + ' visuals files');
