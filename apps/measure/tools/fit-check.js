// Phone-fit check for the lesson / Watch-how / #/watch cards (needs playwright, not a dependency). Serve apps/measure/public on :8795 first:
//   (cd apps/measure/public && python3 -m http.server 8795 &) ; node apps/measure/tools/fit-check.js 360x740,390x844,412x915 lesson|watchhow|watch
const { chromium } = require('playwright');
const OUT = '/tmp/measure-fit-';
const SIZES = { '360x740': [360, 740], '390x844': [390, 844], '412x915': [412, 915], '1280x800': [1280, 800], '844x390': [844, 390] };
const want = (process.argv[2] || '360x740,390x844,412x915').split(',');
const mode = process.argv[3] || 'lesson'; // lesson | watchhow | watch
const only = process.argv[4] ? process.argv[4].split(',') : null;
const samples = Number(process.argv[5] || 4);
const shots = new Set((process.env.SHOTS || '').split(',').filter(Boolean));
(async () => {
  const browser = await chromium.launch();
  const ids = await (async () => {
    const p = await browser.newPage(); await p.goto('http://localhost:8795/index.html#/');
    const v = await p.evaluate(async () => (await import('/js/measure.js')).LEVELS.map((l) => l.id)); await p.close(); return v;
  })();
  let fails = 0, total = 0;
  await Promise.all(want.map(async (sz) => {
    const [w, h] = SIZES[sz];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800 });
    const page = await ctx.newPage();
    for (const id of (only || ids)) {
      const url = mode === 'watch' ? `#/watch/${id}` : `#/play/${id}`;
      await page.goto('http://localhost:8795/index.html#/'); await page.evaluate((u) => { location.hash = u; }, url);
      if (mode === 'watchhow') {
        // go through the lesson card, then the first question's Watch how card (if any)
        await page.waitForSelector('[data-go]', { timeout: 5000 }).catch(() => {});
        await page.evaluate(() => document.querySelector('[data-go]')?.click());
        await page.waitForSelector('[data-got]', { timeout: 5000 }).catch(() => {});
      } else if (mode === 'lesson') await page.waitForSelector('[data-go], .explore-card', { timeout: 5000 }).catch(() => {});
      else await page.waitForSelector('.demo-box', { timeout: 5000 });
      if (!(await page.$('.demo-box'))) { console.log(sz, id, 'no demo'); continue; }
      let worst = { ctl: -1e9, art: -1e9, cap: -1e9, hud: -1e9 }, btnTop = 1e9, topOverlap = false;
      for (let i = 0; i < samples; i++) {
        await page.waitForTimeout(i === 0 ? 900 : 1800);
        const m = await page.evaluate(() => {
          const r = (s) => document.querySelector(s)?.getBoundingClientRect();
          const btn = r('[data-go]') || r('[data-got]') || r('.watch-card .btn.big');
          const dock = r('.dock');
          const watch = !!document.querySelector('.watch-screen'); const nxt = r('.watch-card > .row'); const lim = watch ? innerHeight : (dock && dock.height > 0 ? dock.top : (btn ? btn.top : innerHeight));
          return { ctl: r('.demo-controls')?.bottom, row: (document.querySelector('.watch-card > .row')?.getBoundingClientRect().bottom), art: r('.demo-art')?.bottom, cap: r('.demo-caption')?.bottom, hud: r('.demo-hud')?.bottom, stage: r('.demo-stage')?.bottom, btn: btn?.top, lim, vh: innerHeight, sh: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth };
        });
        for (const k of ['ctl', 'art', 'cap', 'hud', 'row']) worst[k] = Math.max(worst[k] ?? -1e9, m[k] ?? -1e9);
        btnTop = m.lim; worst.vh = m.vh; worst.sh = Math.max(worst.sh || 0, m.sh); worst.w = m.w;
      }
      total++;
      const lim = Math.min(btnTop, worst.vh);
      const bad = ['ctl', 'art', 'cap', 'hud', 'row'].filter((k) => worst[k] > lim + 0.5);
      const needScroll = mode !== 'watch' ? false : false;
      if (bad.length || worst.w > w + 1) { fails++; console.log('FAIL', sz, mode, id, 'over by', bad.map((k) => k + ':' + Math.round(worst[k] - lim)).join(' '), 'limit', Math.round(lim), 'vw-scroll', worst.w, 'docH', worst.sh); }
      else console.log('ok  ', sz, mode, id, 'ctl', Math.round(worst.ctl), 'lim', Math.round(lim));
      if (shots.has(id)) await page.screenshot({ path: `${OUT}${mode}-${id}-${sz}.png` });
    }
    await ctx.close();
  }));
  console.log(`done ${total} checks, ${fails} fail`);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
