/* The fixed file Tampermonkey takes the watcher from on a laptop set up by PC Doctor (fix watcher_ready). Run ONCE per file name: node tools/build_watch_tm.js <n>.
   Never change a published watch-tm-<n>.json: its hash is in PC Doctor and Tampermonkey refuses another one. No need to for a new watcher: the watcher updates itself. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..'), n = process.argv[2] || '1', out = path.join(root, 'watch-tm-' + n + '.json');
const sha = t => crypto.createHash('sha256').update(t, 'utf8').digest('hex');
/* Tampermonkey's own "1:" hash: every value as type:value, arrays in order, object values by sorted key (checked in Tampermonkey 5.5.1) */
const hash = v => v === null || typeof v !== 'object' ? sha(typeof v + ':' + v) : sha((Array.isArray(v) ? v : Object.keys(v).sort().map(k => v[k])).map(hash).join(''));
if (!fs.existsSync(out)) { const U = 'https://harshgujjar.github.io/davan-attendance/business-watch.user.js', src = fs.readFileSync(path.join(root, 'business-watch.user.js'));
  fs.writeFileSync(out, JSON.stringify({ version: '1', scripts: [{ name: 'My Business watcher (Meesho)', enabled: true, position: 1, file_url: U, options: { check_for_updates: true }, source: src.toString('base64'), requires: [] }] })); }
console.log(path.basename(out), '1:' + hash(JSON.parse(fs.readFileSync(out, 'utf8'))));
