const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const three = path.resolve(require.resolve('three'), '../..');

// Serve the same files as GitHub Pages, without network access or a running server.
async function open(browser, options = {}, missing = '', mainThread = false) {
  const page = await browser.newPage(options);
  if (mainThread)
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.transferControlToOffscreen = undefined;
    });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === missing) return route.abort();
    if (url.host === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/three@0.169.0/'))
      return route.fulfill({
        path: path.join(three, url.pathname.slice('/npm/three@0.169.0/'.length)),
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    if (url.host !== 'localhost') return route.fulfill({ body: '', contentType: 'text/css' });
    return route.fulfill({
      path: path.join(root, url.pathname === '/' ? 'index.html' : url.pathname.slice(1)),
    });
  });
  await page.goto('http://localhost/');
  return { page, errors };
}
async function run() {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const local = await browser.newPage({ locale: 'es-ES', reducedMotion: 'reduce' });
    const problems = [];
    local.on('pageerror', (error) => problems.push(error.message));
    local.on('console', (message) => {
      if (message.text().startsWith('Missing scene asset')) problems.push(message.text().slice(0, 100));
    });
    await local.context().setOffline(true);
    await local.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await local.waitForFunction(() => window.__dioramaReady);
    assert.equal(await local.locator('#msg').count(), 0);
    await local.locator('#props [data-id="skills"]').click();
    assert.equal(await local.locator('#pl').getAttribute('href'), '#skills');
    assert.deepEqual(problems, []);
    await local.close();
    console.log('Offline file:// launch OK');
    const fallback = await open(browser, { javaScriptEnabled: false });
    assert.ok((await fallback.page.locator('#time li').count()) > 0);
    assert.ok(await fallback.page.locator('#top').isHidden());
    await fallback.page.close();
    const offline = await open(
      browser,
      { locale: 'es-ES' },
      '/npm/three@0.169.0/build/three.module.js',
      true,
    );
    await offline.page.waitForSelector('#msg:not([data-i])');
    assert.ok((await offline.page.locator('#msg').textContent()).includes('habitación'));
    assert.ok((await offline.page.locator('#stackGrid article').count()) > 0);
    await offline.page.close();
    let targets;
    for (const mobile of [true, false]) {
      const { page, errors } = await open(
        browser,
        {
          viewport: mobile ? { width: 390, height: 844 } : { width: 1024, height: 720 },
          isMobile: mobile,
          hasTouch: mobile,
          locale: 'es-ES',
          reducedMotion: mobile ? 'no-preference' : 'reduce',
        },
        mobile ? '/models/nature/Pine_1.gltf' : '',
        !mobile,
      );
      await page.waitForFunction(() => window.__dioramaReady);
      // On mobile verify real worker frames, including pause/resume off screen.
      const worker = page.workers()[0];
      if (mobile) {
        assert.ok(worker);
        await worker.evaluate(() => {
          self.framesRendered = 0;
          const gl = WebGL2RenderingContext.prototype;
          const fence = gl.fenceSync;
          gl.fenceSync = function (...args) {
            self.framesRendered++;
            return fence.apply(this, args);
          };
        });
      }
      const state = () =>
        mobile
          ? worker.evaluate(() => ({ frames: self.framesRendered }))
          : page.evaluate(async () => {
              const { clock, renderer, scene } = await import('/js/scene/renderer.js');
              return {
                time: clock.elapsedTime,
                frames: renderer.info.render.frame,
                batches: scene.children.filter((o) => o.isInstancedMesh).length,
                overflow: document.documentElement.scrollWidth > innerWidth,
              };
            });
      const initial = await state();
      if (!mobile) assert.ok(initial.batches > 0 && !initial.overflow);
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.getElementById('c').classList.contains('live'),
        ),
      );
      assert.equal(await page.locator('html').getAttribute('lang'), 'es');
      assert.ok(await page.locator('#stickyNav').evaluate((el) => el.inert));
      if (!mobile) {
        // Project the same points the user can click on the canvas.
        const points = await page.evaluate(async () => {
          const { scene, camera, canvas } = await import('/js/scene/renderer.js');
          const { tvMat } = await import('/js/scene/television.js');
          scene.updateMatrixWorld();
          const project = (object) => {
            const v = object.getWorldPosition(camera.position.clone()).project(camera);
            return [((1 + v.x) * canvas.clientWidth) / 2, ((1 - v.y) * canvas.clientHeight) / 2];
          };
          return {
            tv: project(scene.getObjectByProperty('material', tvMat)),
            dog: project(scene.children.find((o) => o.userData.id === 'mega')),
          };
        });
        targets = points;
        for (const color of ['6be585', 'ff9c6b', 'a98bff']) {
          await page.mouse.click(...points.tv);
          assert.equal(
            await page.evaluate(async () =>
              (await import('/js/scene/television.js')).tvLight.color.getHexString(),
            ),
            color,
          );
        }
        await page.mouse.click(...points.dog);
        assert.ok(
          await page.evaluate(async () => (await import('/js/scene/interactions.js')).egg.t0 >= 0),
        );
      }
      for (const id of ['about', 'skills', 'path', 'contact']) {
        await page.locator('#props [data-id="' + id + '"]').click();
        assert.equal(await page.locator('#pl').getAttribute('href'), '#' + id);
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => document.activeElement.dataset.id), id);
      }
      await page.locator('.stage-top [data-l=en]').click();
      assert.equal(await page.locator('html').getAttribute('lang'), 'en');
      if (mobile) {
        assert.ok((await page.locator('.stack-card.reveal').count()) > 0);
        const session = await page.context().newCDPSession(page);
        for (const [type, y] of [
          ['touchStart', 450],
          ['touchMove', 380],
          ['touchMove', 310],
          ['touchEnd', 0],
        ])
          await session.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: y ? [{ x: 180, y }] : [],
          });
        await page.waitForFunction(() => scrollY > 0);
      }
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await page.waitForSelector('#stickyNav.visible');
      await page.waitForTimeout(300);
      const paused = await state();
      await page.waitForTimeout(400);
      assert.deepEqual(await state(), paused);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      if (mobile) {
        const deadline = Date.now() + 10000;
        while ((await state()).frames <= paused.frames && Date.now() < deadline)
          await page.waitForTimeout(100);
        assert.ok((await state()).frames > paused.frames);
      } else
        await page.waitForFunction(
          async (frames) => (await import('/js/scene/renderer.js')).renderer.info.render.frame > frames,
          paused.frames,
        );
      assert.deepEqual(errors, []);
      console.log(
        mobile ? 'Mobile, touch and partial model failure OK' : 'Desktop and reduced motion OK',
      );
      await page.close();
    }
    const { page, errors } = await open(browser, {
      viewport: { width: 1024, height: 720 },
      locale: 'es-ES',
    });
    await page.waitForFunction(() => window.__dioramaReady);
    const worker = page.workers()[0];
    assert.ok(worker);
    await page.mouse.move(...targets.tv);
    await page.waitForFunction(() => document.querySelector('#tip').style.opacity === '1');
    const before = await page.locator('#tip').textContent();
    await page.mouse.click(...targets.tv);
    await page.mouse.move(...targets.dog);
    await page.waitForFunction((text) => document.querySelector('#tip').textContent !== text, before);
    await page.mouse.click(...targets.dog);
    await page.waitForFunction(() => document.querySelector('.flash').style.opacity !== '');
    await page.mouse.move(350, 350);
    await page.mouse.down();
    await page.mouse.move(520, 360, { steps: 5 });
    await page.mouse.up();
    await page.setViewportSize({ width: 768, height: 850 });
    await page.waitForTimeout(300);
    assert.deepEqual(errors, []);
    assert.equal(page.workers()[0], worker);
    await page.close();
    console.log('Worker, hover, TV, Mega, dragging and resize OK');
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
