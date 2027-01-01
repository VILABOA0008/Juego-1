// Abre el juego en un Chrome sin ventana, lo toca como con el dedo y hace fotos en pruebas/salida.
//   node pruebas/ver.js                        repaso entero: móvil pequeño, móvil, tumbado y ordenador
//   node pruebas/ver.js --web                  lo mismo con la versión publicada
//   node pruebas/ver.js --pasos mis.json       pasos propios: tam, movil, dedo, toca, js, ms, foto
//   node pruebas/ver.js --informe informe.txt  carga la partida de un informe copiado del juego, en su misma pantalla
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), { RAIZ } = require('./base.js');
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, SAL = path.join(__dirname, 'salida'), duerme = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((f) => fs.existsSync(f));
const url = process.argv.includes('--web') ? 'https://vilaboa0008.github.io/Juego-1/' : 'file:///' + encodeURI(RAIZ.replace(/\\/g, '/')) + '/index.html';
const SE = [375, 667, 2], pon = 'localStorage.clear();J.partida.salta("bateria");J.partida.cajas[0].ap.sensor=1;J.partida.cajas[0].ponPrograma("RFC");J.pinta()';
const ancho = 'document.documentElement.scrollWidth<=innerWidth||"SE SALE DE LADO: "+document.documentElement.scrollWidth', panel = '(()=>{const a=document.querySelector(".secciones").getBoundingClientRect().bottom,b=document.querySelector(".dock").getBoundingClientRect().top;return Math.round(b-a)})()';
// Publica una investigación con cuatro ratas y la de control, tras diez minutos menos un poco.
const PUBLICA = `(()=>{const p=J.partida;p.salta('bateria');p.marcha=[];const r=p.empieza('discriminacion')||1;r.cajas=[0,1,2,3];for(let i=0;i<9*3600;i++)p.paso(1/60);r.t=1e5;r.m.pct=100;p.publicar('discriminacion');const c=document.querySelectorAll('.curvas canvas');return c.length===4&&document.querySelector('#ficha .clave')&&document.querySelector('#cfRato').textContent==='10 minutos'||'NO SALEN LAS CURVAS AL PUBLICAR: '+c.length+' '+document.querySelector('#cfRato')?.textContent})()`;
const REPASO = [
  { tam: SE, movil: 1, js: pon, ms: 900, foto: 'se' }, { js: `window.__p=${panel};1` }, { dedo: [190, 360, 0, -300], js: `${panel}>window.__p+200||"NO SUBE TODO al arrastrar sobre la rata"`, foto: 'se-arriba' },
  { js: 'document.querySelector("#pCaja").scrollTop=1e5;1', ms: 300 }, { js: '(()=>{const e=[...document.querySelector("#pCaja").children].filter(x=>!x.hidden).pop().getBoundingClientRect().bottom,b=document.querySelector(".dock").getBoundingClientRect().top;return e<=b+1||"EL FINAL DEL PANEL QUEDA TAPADO"})()' },
  { dedo: [190, 100, 0, 400] }, ...['arbol', 'investigaciones', 'aparatos', 'rumbo', 'estudios', 'dudas'].flatMap((h) => [{ js: `location.hash="${h}";1`, ms: 700 }, { js: ancho, foto: 'se-' + h }]),
  { js: 'location.hash="juego";1', ms: 500 }, { js: 'document.querySelector("#masZoom").click();document.querySelector("#masZoom").click();1', ms: 900, foto: 'se-zoom' },
  { js: 'JSON.parse(J.informe(J.partida)).partida.cajas.length>0||"EL INFORME SALE VACÍO"' }, { js: 'new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<1500?requestAnimationFrame(f):r(n/1.5>40||"VA LENTO: "+Math.round(n/1.5)+" cuadros por segundo")};f()})' },
  { tam: [667, 375, 2], movil: 1, js: ancho, ms: 700, foto: 'tumbado' }, { tam: [390, 844, 2], movil: 1, js: ancho, ms: 700, foto: 'movil' }, { tam: [1280, 800, 1], js: ancho, ms: 900, foto: 'ordenador' },
  { js: `J.partida.mira(0);J.partida.empieza('discriminacion');for(let i=0;i<9000;i++)J.partida.paso(1/60);J.pinta();document.querySelector('#registro').scrollIntoView();!document.querySelector('#claveControl').hidden||'FALTA LA CURVA DE CONTROL'`, ms: 500, foto: 'curva-control' }, { js: `J.partida.mira(J.partida.control.i);J.pinta();scrollTo(0,0);document.querySelector('#bolita').hidden||'SE PUEDE DAR COMIDA A LA DE CONTROL'`, ms: 500, foto: 'control' }, { js: `document.querySelector('#aLab').click();1`, ms: 900, foto: 'lab' }, { js: `document.querySelector('#aLab').click();J.partida.mira(0);1` },
  { js: `document.querySelectorAll('#velocidades button')[2].click();document.querySelector('#velocidades [aria-pressed="true"]').textContent==='×3'||'LA VELOCIDAD NO CAMBIA'` }, { js: `document.querySelector('#partidas').click();document.querySelector('[data-copia="1"]').click();document.querySelectorAll('[data-abre]').length===1||'NO GUARDA LA COPIA'`, foto: 'partidas' },
  { js: `(()=>{const b=document.querySelector('[data-abre]');J.partida.dinero=1;b.click();b.click();return J.partida.dinero>1&&!document.querySelector('#ficha').open||'NO CARGA LA COPIA'})()` }, { js: PUBLICA, ms: 600, foto: 'curvas' }, { js: `document.querySelector('#cfMenos').click();1`, ms: 300, foto: 'curvas-lejos' }, { tam: SE, movil: 1, js: `document.querySelector('#ficha').close();1` }, { js: PUBLICA, ms: 600, foto: 'se-curvas' }, { js: `document.querySelector('#ficha').close();document.querySelector('#partidas').click();1`, ms: 300, foto: 'se-partidas' },
];
(async () => {
  fs.mkdirSync(SAL, { recursive: true }); let pasos = arg('--pasos') ? JSON.parse(fs.readFileSync(arg('--pasos'))) : REPASO, mal = 0; const fotos = [];
  if (arg('--informe')) {
    const I = JSON.parse(fs.readFileSync(arg('--informe'), 'utf8').trim()); console.log(`Versión ${I.version}, ${I.pantalla.join('×')}, ${I.fps} cuadros por segundo\n${I.navegador}\nFallos: ${I.fallos.length ? '' : 'ninguno'}`); I.fallos.forEach((f) => console.log('  ' + f.join('  ')));
    console.log('Lo último que pasó:'); I.hechos.slice(-40).forEach((h) => console.log('  ' + h.join('  '))); console.log('La rata:', JSON.stringify(I.rata), '\nEn marcha:', JSON.stringify(I.faltas));
    const g = { 'skinner-alfa-2': I.partida, 'skinner-ajustes': I.ajustes }, movil = I.pantalla[0] < 820 || I.pantalla[1] < 500;
    pasos = [{ tam: I.pantalla, movil, js: `J.partida.guardar=()=>{};localStorage.clear();for(const [k,v] of Object.entries(${JSON.stringify(g)}))if(v)localStorage.setItem(k,JSON.stringify(v));location.reload();1`, ms: 2000 }, { js: 'location.hash="juego";1', ms: 800, foto: 'informe' }];
  }
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'razon-')), port = 9300 + Math.floor(Math.random() * 600), ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + perfil, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let pag; for (let i = 0; i < 50 && !pag; i++) { try { pag = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* aún no */ } if (!pag) await duerme(150); }
    const ws = new WebSocket(pag.webSocketDebuggerUrl), espera = {}; await new Promise((r) => (ws.onopen = r)); let id = 0;
    ws.onmessage = (m) => { const d = JSON.parse(m.data); espera[d.id]?.(d); if (d.method === 'Runtime.exceptionThrown') { mal++; console.log('ERROR', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); } };
    const s = (method, params = {}) => new Promise((r) => { espera[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), toque = (type, p) => s('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
    const evalua = async (js) => { const { result: r } = await s('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) { mal++; console.log('ERROR', r.exceptionDetails.exception?.description, '\n  en', js.slice(0, 120)); } return r.result?.value; };
    await s('Runtime.enable'); await s('Page.enable'); await s('Page.navigate', { url }); await duerme(1500);
    for (const p of pasos) {
      if (p.tam) { await s('Emulation.setDeviceMetricsOverride', { width: p.tam[0], height: p.tam[1], deviceScaleFactor: p.tam[2] || 1, mobile: !!p.movil }); await s('Emulation.setTouchEmulationEnabled', { enabled: !!p.movil }); await duerme(200); }
      if (p.dedo) { const [x, y, dx, dy] = p.dedo; await toque('touchStart', [x, y]); for (let i = 1; i <= 12; i++) { await toque('touchMove', [x + dx * i / 12, y + dy * i / 12]); await duerme(16); } await duerme(80); await toque('touchEnd'); await duerme(500); }
      if (p.toca) { await toque('touchStart', p.toca); await duerme(40); await toque('touchEnd'); await duerme(200); }
      if (p.js) { const v = await evalua(p.js); if (pasos === REPASO) { if (typeof v === 'string') { mal++; console.log('MAL ', v); } } else if (v !== undefined && v !== 1) console.log('=>', typeof v === 'object' ? JSON.stringify(v) : v); }
      await duerme(p.ms ?? 250);
      if (p.foto) { const r = await s('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SAL, p.foto + '.png'), Buffer.from(r.result.data, 'base64')); fotos.push([p.foto, r.result.data]); }
    }
    // Todas juntas en una sola imagen, para mirarlas de un vistazo.
    if (fotos.length > 1) {
      const f = path.join(SAL, 'todas.html'); fs.writeFileSync(f, `<body style="margin:8px;background:#777;display:flex;flex-wrap:wrap;gap:8px;font:14px sans-serif;color:#fff">${fotos.map(([n, d]) => `<div>${n}<br><img src="data:image/png;base64,${d}" style="height:430px"></div>`).join('')}`);
      await s('Emulation.setTouchEmulationEnabled', { enabled: false }); await s('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false }); await s('Page.navigate', { url: 'file:///' + encodeURI(f.replace(/\\/g, '/')) }); await duerme(900);
      const alto = Math.min(1500, await evalua('document.body.scrollHeight+16')); await s('Emulation.setDeviceMetricsOverride', { width: 1600, height: alto, deviceScaleFactor: 1, mobile: false }); await duerme(200);
      const r = await s('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SAL, 'todas.png'), Buffer.from(r.result.data, 'base64')); fs.rmSync(f);
    }
    ws.close(); console.log(mal ? `${mal} cosas mal en el navegador.` : 'El navegador, bien.', fotos.length ? `Fotos en pruebas/salida (${fotos.length > 1 ? 'todas.png las junta' : fotos[0][0] + '.png'}).` : '');
  } finally { ch.kill(); await duerme(400); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5 }); } catch { /* lo borrará Windows */ } }
  process.exit(mal ? 1 : 0);
})();
