// Builds calculator.html (the Price Calculator app) from src/calculator.src.html + the CALC block and shared functions of business.html,
// so My Business and the app always give the same numbers. Version and date come from calc-version.json.
//   node tools/build_calc.js           write calculator.html
//   node tools/build_calc.js --check   only say if calculator.html is behind (then: raise "ver" in calc-version.json and build)
const fs = require('fs'), vm = require('vm'), R = __dirname + '/../', biz = fs.readFileSync(R + 'business.html', 'utf8'), v = JSON.parse(fs.readFileSync(R + 'calc-version.json', 'utf8'));
const lines = biz.split('\n');
function fn(name) {   // a function starts at the beginning of a line; lines are added until it is complete
  const i = lines.findIndex(l => l.startsWith('function ' + name + '(') || l.startsWith('async function ' + name + '('));
  if (i < 0) throw new Error('function ' + name + ' is not in business.html');
  for (let n = 1; n < 40; n++) { const t = lines.slice(i, i + n).join('\n'); try { new vm.Script(t); return t; } catch (e) {} }
  throw new Error('function ' + name + ' could not be read');
}
const block = biz.slice(biz.indexOf('/* CALC start'), biz.indexOf('/* CALC end */')), put = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(a); return s.split(a).join(b); };
let s = fs.readFileSync(R + 'src/calculator.src.html', 'utf8');
s = s.replace(/\/\*@FN ([^@]+)@\*\//, (m, l) => l.split(',').map(fn).join('\n').replace(/\$/g, '$')); s = put(s, '/*@CALC@*/', block);
s = put(s, '@VER@', v.ver); s = put(s, '@DATE@', v.date); s = put(s, '@STAMP@', v.stamp);
const old = fs.existsSync(R + 'calculator.html') ? fs.readFileSync(R + 'calculator.html', 'utf8') : '';
if (process.argv[2] === '--check') { console.log(old === s ? 'calculator.html is up to date' : 'calculator.html is BEHIND: raise "ver" in calc-version.json, then node tools/build_calc.js'); process.exit(old === s ? 0 : 1); }
fs.writeFileSync(R + 'calculator.html', s); console.log('calculator.html v' + v.ver, s.length);
