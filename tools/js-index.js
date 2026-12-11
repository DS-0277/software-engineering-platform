/*
 * Rewrites the lesson and visuals <script> lists in javascript/index.html from the
 * files in javascript/lessons/ and javascript/visuals/.   Run: node tools/js-index.js
 */
const fs = require('fs');
const path = require('path');
const js = path.join(__dirname, '..', 'javascript');

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else if (e.name.endsWith('.js')) out.push(path.relative(js, full).split(path.sep).join('/'));
  }
  return out;
}
const lessons = walk(path.join(js, 'lessons')).filter((f) => !/chapters\.js$|final-quiz\.js$/.test(f));
const tail = ['lessons/chapters.js', 'lessons/final-quiz.js'].filter((f) => fs.existsSync(path.join(js, f)));
const visuals = walk(path.join(js, 'visuals'));
const order = visuals.filter((f) => f !== 'visuals/visuals.js').concat(['visuals/visuals.js']);

const tags = (list) => list.map((f) => '  <script src="' + f + '"></script>').join('\n');
let html = fs.readFileSync(path.join(js, 'index.html'), 'utf8');
html = html.replace(/<!-- lessons:start -->[\s\S]*?<!-- lessons:end -->/, '<!-- lessons:start -->\n' + tags(lessons.concat(tail)) + '\n  <!-- lessons:end -->');
html = html.replace(/<!-- visuals:start -->[\s\S]*?<!-- visuals:end -->/, '<!-- visuals:start -->\n' + tags(order) + '\n  <!-- visuals:end -->');
fs.writeFileSync(path.join(js, 'index.html'), html);
console.log('javascript/index.html: ' + (lessons.length + tail.length) + ' lesson files, ' + order.length + ' visuals files');
