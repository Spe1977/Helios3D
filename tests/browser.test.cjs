// Optional production checks. Build first, then run with Playwright and its Chromium installed:
// node --test tests/browser.test.cjs
// Set CHROMIUM_PATH to use a system Chromium instead of the Playwright download.
const assert = require('node:assert/strict');
const {before, after, test} = require('node:test');
const {chromium} = require('playwright');

let server;
let browser;
let origin;

before(async () => {
  const {preview} = await import('vite');
  server = await preview({
    preview: {host: '127.0.0.1', port: 0, open: false},
  });
  origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
});

after(async () => {
  await browser?.close();
  await server?.close();
});

async function openApp(t, options = {}, blockScene = false) {
  const context = await browser.newContext(options);
  t.after(() => context.close());
  const errors = [];
  const external = [];
  const page = await context.newPage();
  // Babylon checks the touch capacity during module initialization.
  const cdp = options.hasTouch ? await context.newCDPSession(page) : null;
  await cdp?.send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  page.setDefaultTimeout(15000);
  page.on('pageerror', (err) => errors.push(err.message));
  if (!blockScene) {
    page.on('console', (message) => {
      if (message.type() === 'error' || /GL_INVALID|shader error|context lost/i.test(message.text())) {
        errors.push(message.text());
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.status() + ' ' + res.url());
    });
  }
  t.after(() => {
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      external.push(url.origin);
      return route.abort();
    }
    if (blockScene && /\/solarSystemScene-.*\.js$/.test(url.pathname)) {
      return route.abort();
    }
    return route.continue();
  });
  await page.goto(origin);
  await page.locator('[data-ready="true"]').waitFor();
  return {context, page, errors, external, cdp};
}

test('A cached launch renders the 3D scene offline without third-party requests', async (t) => {
  const {context, page, errors, external} = await openApp(t);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await page.locator('[data-ready="true"] [data-body-id]').first().waitFor();
  await page.getByText(/Modalità offline attiva/).waitFor();
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
});

test('A failed scene import leaves the catalog usable without an unhandled rejection', async (t) => {
  const {page, errors} = await openApp(t, {serviceWorkers: 'block'}, true);
  await page.getByText('Rendering 3D non disponibile').waitFor();
  await page.getByTestId('catalog-sidebar').getByRole('button', {name: /^Terra /}).click();
  await page.getByTestId('live-telemetry-section').waitFor();
  assert.deepEqual(errors, []);
});

test('Cinema, install guide, dock and date picker fit mobile and tablet viewports', async (t) => {
  const {page, errors} = await openApp(t, {
    viewport: {width: 390, height: 844},
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15',
  });
  await page.keyboard.press('Space');
  await page.getByRole('button', {name: 'Installa su iOS'}).click();
  const screen = {x: 0, y: 0, ...page.viewportSize()};
  assert.deepEqual(await page.getByRole('dialog').boundingBox(), screen);
  await page.keyboard.press('Escape');
  await page.keyboard.press('h');
  await page.getByTestId('zen-restore-btn').waitFor();
  assert.deepEqual(await page.locator('canvas').boundingBox(), screen);
  await page.keyboard.press('h');
  await page.getByTestId('epoch-picker-trigger').click();
  await page.getByTestId('epoch-overlay-toggle-spacecraft').click();

  for (const [width, height] of [[320, 568], [667, 375], [1024, 600], [1280, 720]]) {
    await page.setViewportSize({width, height});
    const picker = page.getByTestId('epoch-picker-popover');
    const bounds = await picker.boundingBox();
    assert.ok(bounds.y >= 52 && bounds.y + bounds.height <= height, 'picker at ' + width);
    await page.getByTestId('epoch-spacecraft-quick-btn-parker_solar_probe').scrollIntoViewIfNeeded();
    const overflow = await page.getByTestId('simulation-dock').evaluate(
      (dock) => dock.scrollWidth - dock.clientWidth,
    );
    assert.equal(overflow, 0, 'dock at ' + width);
    const overlap = await page.locator('header').evaluate((header) => {
      const buttons = Array.from(header.querySelectorAll('button'), (b) => b.getBoundingClientRect())
        .filter((rect) => rect.width > 0);
      return buttons.some((rect, i) => i > 0 && rect.left < buttons[i - 1].right);
    });
    assert.equal(overlap, false, 'header at ' + width);
  }
  assert.deepEqual(errors, []);
});

test('Playback at 12 days/s follows real time in both directions with software WebGL', async (t) => {
  const {page, errors} = await openApp(t, {viewport: {width: 390, height: 844}});
  const button = (name) => page.getByRole('button', {name, exact: true});
  await button('Metti in pausa').click();
  for (const rate of [12, -12]) {
    if (rate < 0) {
      await button('Controlli e livelli').click();
      await button('Inverti tempo').click();
      await page.keyboard.press('Escape');
    }
    await page.getByTestId('epoch-picker-trigger').click();
    const date = page.getByTestId('epoch-date-input');
    await date.fill('2000-01-01');
    await page.keyboard.press('Escape');
    await button('Avvia simulazione').click();
    const start = performance.now();
    await page.waitForTimeout(5000);
    await button('Metti in pausa').click();
    const seconds = (performance.now() - start) / 1000;
    await page.getByTestId('epoch-picker-trigger').click();
    const days = (Date.parse(await date.inputValue()) - Date.UTC(2000, 0, 1)) / 86400000;
    t.diagnostic(days + ' simulated days in ' + seconds.toFixed(2) + ' s');
    assert.ok(Math.abs(days - seconds * rate) < 4, 'elapsed days should follow real time');
    await page.keyboard.press('Escape');
  }
  assert.deepEqual(errors, []);
});

test('A two-finger pinch zooms once and does not select the Sun on release', async (t) => {
  const {page, cdp} = await openApp(t, {hasTouch: true, viewport: {width: 900, height: 700}});
  await page.keyboard.press('Space');
  const canvas = await page.locator('canvas').boundingBox();
  const x = canvas.x + canvas.width / 2;
  const y = canvas.y + canvas.height / 2;
  const sun = page.locator('[data-body-id="sun"]');
  const initial = await sun.boundingBox();
  // At a fixed angle the projected height of the Sun label scales with zoom.
  const originalHeight = y - initial.y - initial.height;
  const fingers = (offset) => [{x: x - offset, y, id: 1}, {x: x + offset, y, id: 2}];
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: fingers(20)});
  for (const offset of [25, 30, 35, 40]) {
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: fingers(offset)});
  }
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  await page.waitForFunction(({y, originalHeight}) => {
    const box = document.querySelector('[data-body-id="sun"]')?.getBoundingClientRect();
    return box && y - box.bottom > 1.95 * originalHeight;
  }, {y, originalHeight});
  const zoomed = await sun.boundingBox();
  assert.ok((y - zoomed.y - zoomed.height) / originalHeight < 2.2);
  assert.equal(await page.getByTestId('inspector-panel').count(), 0);
});

test('Keyboard body selection permanently clears the spacecraft inspector', async (t) => {
  const {page} = await openApp(t);
  await page.getByTestId('epoch-picker-trigger').click();
  await page.getByTestId('epoch-overlay-toggle-spacecraft').click();
  await page.getByTestId('epoch-spacecraft-quick-btn-voyager_1').click();
  await page.getByTestId('spacecraft-inspector-panel').waitFor();
  await page.keyboard.press(']');
  const inspector = page.getByTestId('inspector-panel');
  await inspector.getByRole('button', {name: 'Chiudi', exact: true}).click();
  assert.equal(await page.getByTestId('spacecraft-inspector-panel').count(), 0);
});

test('A selected probe comes into close view at launch and releases the camera on rewind', async (t) => {
  const {page} = await openApp(t);
  const picker = page.getByTestId('epoch-picker-trigger');
  const date = page.getByTestId('epoch-date-input');
  await page.keyboard.press('Space');
  await picker.click();
  await date.fill('1977-09-04');
  await page.getByTestId('epoch-overlay-toggle-spacecraft').click();
  await page.getByTestId('epoch-spacecraft-quick-btn-voyager_1').click();
  const launch = page.getByTestId('spacecraft-jump-launch');
  await launch.click();
  await page.getByTestId('spacecraft-sun-distance').waitFor();
  // The label is anchored above the marker in world space. Its projected
  // separation from the center distinguishes close framing from the overview.
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas').getBoundingClientRect();
    const label = document.querySelector('[data-spacecraft-id="voyager_1"]')?.getBoundingClientRect();
    return label && Math.abs(label.x + label.width / 2 - canvas.width / 2) < 3 &&
      label.bottom < canvas.top + canvas.height * 0.42;
  });
  await picker.click();
  await date.fill('1900-09-04');
  await page.keyboard.press('Escape');
  await launch.waitFor();
  await page.waitForFunction(() => {
    const sun = document.querySelector('[data-body-id="sun"]')?.getBoundingClientRect();
    return sun && Math.abs(sun.x + sun.width / 2 - innerWidth / 2) < 3;
  });
  assert.equal(await page.getByTestId('spacecraft-label-voyager_1').count(), 0);
});

test('Space activates a focused button and leaves playback alone', async (t) => {
  const {page} = await openApp(t);
  await page.getByRole('button', {name: 'Switch to English'}).press('Space');
  assert.equal(await page.locator('[data-lang]').getAttribute('data-lang'), 'en');
  assert.ok(await page.getByRole('button', {name: 'Pause simulation'}).isVisible());
});

test('Fractional speed is preserved in the dock and mobile controls in both languages', async (t) => {
  const {page} = await openApp(t);
  await page.getByRole('slider').press('ArrowRight');
  const trigger = page.getByTestId('epoch-picker-trigger');
  assert.match(await trigger.innerText(), /12,5 g\/s/);
  await page.getByRole('button', {name: 'Switch to English'}).click();
  await page.setViewportSize({width: 390, height: 844});
  await page.getByRole('button', {name: 'Controls & layers'}).click();
  assert.match(await trigger.innerText(), /12\.5 d\/s/);
  assert.match(await page.getByTestId('mobile-controls-popover').innerText(), /12\.5 d\/s/);
});

test('Escape dismisses only the iOS guide and returns focus to install', async (t) => {
  const {page} = await openApp(t, {userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'});
  await page.keyboard.press(']');
  const install = page.getByRole('button', {name: 'Installa su iOS'});
  await install.click();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.ok(await page.getByTestId('inspector-panel').isVisible());
  assert.ok(await install.evaluate((button) => document.activeElement === button));
  await install.click();
  await page.keyboard.press('h');
  assert.equal(await page.locator('[data-zen]').getAttribute('data-zen'), 'false');
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('dialog').evaluate((d) => d.contains(document.activeElement)));
  }
  await page.keyboard.press('Escape');
  for (const id of ['epoch-picker-trigger', 'astro-overlays-trigger']) {
    const trigger = page.getByTestId(id);
    await trigger.click();
    await install.press('Enter');
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.ok(await trigger.evaluate((button) => document.activeElement === button));
    assert.ok(await page.getByTestId('inspector-panel').isVisible());
  }
});

test('Comparison swaps bodies when selecting the current target', async (t) => {
  const {page} = await openApp(t);
  const catalog = page.getByTestId('catalog-sidebar');
  await catalog.getByRole('button', {name: /^Marte /}).click();
  await page.locator('nav').getByRole('button', {name: 'Confronta'}).click();
  await page.locator('select').selectOption('venus');
  await catalog.getByRole('button', {name: /^Venere /}).click();
  const inspector = page.getByTestId('inspector-panel');
  assert.equal(await inspector.getByRole('img').getAttribute('aria-label'), 'Venere vs Marte');
  assert.equal(await inspector.locator('option[value="venus"]').count(), 0);
});

test('Corrupt stored preferences and impossible quiz records fall back safely', async (t) => {
  const {page} = await openApp(t, {storageState: {cookies: [], origins: [{origin, localStorage: [
    {name: 'helios3d_lang', value: '"xx"'},
    {name: 'helios3d_lim', value: '1'},
    {name: 'helios3d_overlays', value: '{'},
    {name: 'helios3d_quiz_best', value: '999.5'},
  ]}]}});
  assert.equal(await page.locator('[data-lim]').getAttribute('data-lim'), 'false');
  await page.locator('nav').getByRole('button', {name: 'Quiz 3D'}).click();
  assert.match(await page.getByTestId('quiz-banner').innerText(), /Record: 0/);
});

test('Catalog, inspector tabs, moon visibility and comparison reset stay synchronized', async (t) => {
  const {page} = await openApp(t);
  const catalog = page.getByTestId('catalog-sidebar');
  const moons = page.getByRole('button', {name: 'Lune', exact: true});
  await moons.click();
  await catalog.getByRole('button', {name: /^Luna /}).click();
  assert.equal(await moons.getAttribute('aria-pressed'), 'true');
  await moons.click();
  assert.equal(await page.getByTestId('inspector-panel').count(), 0);
  await catalog.getByRole('button', {name: /^Terra /}).click();
  const tabs = page.getByTestId('inspector-panel').getByRole('tab');
  await tabs.first().press('ArrowRight');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
  await tabs.nth(1).press('End');
  assert.ok(await page.locator('select').isVisible());
  await page.keyboard.press('r');
  await catalog.getByRole('button', {name: /^Marte /}).click();
  assert.equal(await tabs.first().getAttribute('aria-selected'), 'true');
});

test('Production layout fits seven viewport sizes with LIM, spacecraft, quiz and both languages', async (t) => {
  const {page} = await openApp(t, {hasTouch: true, userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)'});
  const sizes = [[320, 568], [390, 844], [667, 375], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]];
  await page.keyboard.press('Space');
  await page.getByRole('button', {name: 'LIM', exact: true}).click();
  await page.getByRole('button', {name: 'Nascondi', exact: true}).click();
  await page.getByTestId('epoch-picker-trigger').click();
  await page.getByTestId('epoch-overlay-toggle-spacecraft').click();
  await page.getByTestId('epoch-spacecraft-quick-btn-parker_solar_probe').click();
  const failures = [];
  for (const language of ['it', 'en']) {
    if (language === 'en') await page.getByRole('button', {name: /Switch to English/}).click();
    for (const [width, height] of sizes) {
      await page.setViewportSize({width, height});
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      const issues = await page.evaluate(() => {
        const result = [];
        for (const selector of ['header', '[data-testid="simulation-dock"]', '[data-testid="spacecraft-inspector-panel"]']) {
          const el = document.querySelector(selector);
          const box = el.getBoundingClientRect();
          if (el.scrollWidth > el.clientWidth || box.left < 0 || box.right > innerWidth || box.bottom > innerHeight || box.top < 0) {
            result.push(selector + ' overflow');
          }
          if (el.tagName === 'ASIDE') {
            const scroll = el.querySelector('.observatory-scroll');
            if (scroll.clientHeight < 60 || scroll.scrollWidth > scroll.clientWidth) {
              result.push('inspector ' + scroll.clientHeight + 'px, excess ' + (scroll.scrollWidth - scroll.clientWidth));
            }
          } else {
            const controls = Array.from(el.querySelectorAll('button, input'), (b) => b.getBoundingClientRect())
              .filter((r) => r.width > 0);
            if (controls.some((r, i) => i && r.left < controls[i - 1].right - 0.1)) result.push(selector + ' overlap');
          }
        }
        if (document.documentElement.lang !== document.querySelector('[data-lang]').dataset.lang) result.push('language');
        return result;
      });
      if (issues.length) failures.push({width, height, language, issues});
    }
  }
  await page.getByRole('button', {name: 'Catalog', exact: true}).click();
  await page.locator('nav button').nth(2).click();
  for (const [width, height] of sizes.slice(3)) {
    await page.setViewportSize({width, height});
    const catalog = await page.getByTestId('catalog-sidebar').boundingBox();
    const quiz = await page.getByTestId('quiz-banner').boundingBox();
    if (quiz.x < catalog.x + catalog.width) failures.push({width, height, issue: 'quiz covers catalog'});
  }
  assert.deepEqual(failures, []);
});
