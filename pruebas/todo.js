// Todo de una vez, antes de publicar: node pruebas/todo.js
const { spawn, spawnSync } = require('child_process'), path = require('path'), f = (x) => path.join(__dirname, x);
if (spawnSync(process.execPath, [f('comprobar.js')], { stdio: 'inherit' }).status) process.exit(1);      // si algo está roto, no merece la pena seguir
let mal = 0, n = 2; for (const x of ['ver.js', 'medir.js']) spawn(process.execPath, [f(x), ...(x === 'medir.js' ? process.argv.slice(2) : [])], { stdio: 'inherit' }).on('exit', (c) => { mal ||= c; if (!--n) process.exit(mal ? 1 : 0); });
