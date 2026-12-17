/* Still frames of the built project at chosen seconds, without a render: the page's own timeline is seeked in a headless
   browser and each timed element is shown or hidden as the renderer would. For checking every shot before a long render.
   Run through tools/stills.py, which sets PPT (puppeteer-core), CHROME (the headless browser) and DESK_INDEX (index.html).
     node stills.js <out folder> <seconds> [seconds ...] */
const path = require('path'), {pathToFileURL} = require('url'), pp = require(process.env.PPT);
(async () => {
  const [, , outDir, ...times] = process.argv;
  const browser = await pp.launch({executablePath: process.env.CHROME, headless: /headless-shell/i.test(process.env.CHROME) ? 'shell' : true, args: ['--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', '--hide-scrollbars']});
  const page = await browser.newPage(); await page.setViewport({width: 1920, height: 1080, deviceScaleFactor: 0.5});
  page.on('pageerror', e => console.log('PAGEERROR', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto(pathToFileURL(process.env.DESK_INDEX).href, {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  for (const t of times) {
    await page.evaluate(async t => {
      window.__timelines['operator-desk'].seek(t, false); const waits = [];
      document.querySelectorAll('.clip').forEach(n => {
        const s = +n.dataset.start, d = +n.dataset.duration, on = t >= s && t < s + d; n.style.visibility = on ? 'visible' : 'hidden';
        if (n.tagName === 'VIDEO' && on) { const want = (+n.dataset.mediaStart || 0) + (t - s); if (Math.abs(n.currentTime - want) > .01) waits.push(new Promise(r => { n.addEventListener('seeked', r, {once: true}); setTimeout(r, 3000); n.currentTime = want; })); }
      });
      await Promise.all(waits); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, +t);
    await page.screenshot({path: path.join(outDir, 't' + (+t).toFixed(2).padStart(7, '0') + '.jpg'), type: 'jpeg', quality: 84});
  }
  await browser.close();
})();
