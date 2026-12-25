// node check.cjs <folder>: opens the first lesson of each topic (one browser, all topics side by side) and logs which recordings play
const { chromium } = require('/Users/shalone/quickstart/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const dir = process.argv[2], WHO = { numbers: 'bear', shapes: 'cat', colors: 'rabbit', patterns: 'songbird', compare: 'elephant', twenty: 'sheep', estimate: 'squirrel' };
(async () => {
  const missing = new Set();
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(dir, u === '/' ? 'index.html' : u);
    if (!fs.existsSync(f)) { missing.add(u); r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const args = ['--autoplay-policy=no-user-gesture-required', '--mute-audio'];
  const b = await chromium.launch({ channel: 'chrome', args }).catch(() => chromium.launch({ args }));
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const out = await Promise.all(Object.entries(WHO).map(async ([t, who]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.PLAYED = []; const o = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { let hit = null; for (const w in (window.SAID || {})) for (const i in SAID[w]) if (SAID[w][i] === this.src) hit = w + '/' + i;
        const e = { hit: hit || 'other:' + (this.src || '').slice(0, 40), ok: false }; PLAYED.push(e); this.addEventListener('timeupdate', () => { if (this.currentTime > 0) e.ok = true; }); return o.call(this); }; });
    try {
      await p.goto(url); await p.click(`#app a[href="#/t/${t}"]`);
      const l = p.locator('#app a[href^="#/play/"]').first(); await l.waitFor({ timeout: 8000 }); await l.click();
      await p.waitForTimeout(6000);
      const r = await p.evaluate(() => ({ hash: location.hash, played: PLAYED, have: Object.fromEntries(Object.entries(window.SAID || {}).map(([k, v]) => [k, Object.keys(v).length])) }));
      await p.screenshot({ path: path.join(dir, '..', `shot-${t}.png`) });
      return `${t} (${who}, ${r.have[who] || 0} recordings) ${r.hash} ${JSON.stringify(r.played)} ${errs.join(' | ')}`;
    } catch (e) { return `${t} FAILED ${e.message.split('\n')[0]} ${errs.join(' | ')}`; } finally { await c.close(); }
  }));
  console.log(out.join('\n')); console.log('missing files:', [...missing].join(' ') || 'none');
  await b.close(); srv.close(); process.exit(0);
})();
