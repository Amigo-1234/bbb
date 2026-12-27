/**
 * Responsive + carousel accessibility checks against a running preview.
 *   npm run build && npm run preview -- --port 4321 &
 *   CHROMIUM_PATH=/path/to/chrome npm test
 */
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL ?? 'http://localhost:4321/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
// Never contact Google's ad servers from tests: it would keep the network busy (breaking
// "networkidle") and could register as invalid traffic on the live AdSense account.
const AD_HOSTS = /googlesyndication\.com|doubleclick\.net|googleadservices\.com|adtrafficquality\.google|fundingchoicesmessages\.google\.com|google\.com\/(adsense|pagead)/;
{
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (opts) => {
    const ctx = await newContext(opts);
    await ctx.route(AD_HOSTS, (route) => route.abort());
    return ctx;
  };
  browser.newPage = async (opts) => {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    page.on('close', () => ctx.close().catch(() => {}));
    return page;
  };
}
let failures = 0;
const check = (ok, msg) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`);
  if (!ok) failures++;
};

// 1. No horizontal overflow at common widths
for (const width of [320, 360, 390, 768, 1024, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const { sw, vw, offenders } = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [...document.querySelectorAll('body *')]
      // decorative art inside overflow:hidden sections is clipped by design
      .filter((e) => !e.closest('[data-track], [data-clip]') && e.getBoundingClientRect().right > vw + 1)
      .slice(0, 3)
      .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute('class')} (${Math.round(e.getBoundingClientRect().right)}px)`);
    return { sw: document.documentElement.scrollWidth, vw, offenders };
  });
  check(sw <= vw && offenders.length === 0, `${width}px: no horizontal overflow ${offenders.join(' ')}`);
  // Tap targets: buttons and nav controls at least 44px
  if (width === 390) {
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('button, .btn, .carousel__btn')]
        .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5)
        .map((e) => e.className),
    );
    check(small.length === 0, `390px: controls are at least 44px tall ${small.join(', ')}`);
  }
  await page.close();
}

// 2. Carousels: keyboard, buttons, autoplay pause
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(2600); // let the hero entrance finish
const carousels = page.locator('[data-carousel]');
const count = await carousels.count();
check(count === 2, `found ${count} carousels (Hall of Excellence, What’s on)`);
for (let i = 0; i < count; i++) {
  const c = carousels.nth(i);
  const label = await c.getAttribute('aria-label');
  await c.scrollIntoViewIfNeeded();
  const pause = c.locator('[data-toggle]');
  if (await pause.isVisible()) await pause.click(); // stop autoplay so it cannot interfere
  const current = () => c.locator('[data-current]').textContent();
  await c.locator('[data-track]').focus();
  await page.keyboard.press('Home'); // autoplay may already have moved on: start from slide 1
  await page.waitForTimeout(900);
  await c.locator('[data-next]').click();
  await page.waitForTimeout(700);
  check((await current()) === '02', `${label}: next button advances`);
  await c.locator('[data-track]').focus();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(700);
  check((await current()) === '01', `${label}: ArrowLeft goes back`);
  await page.keyboard.press('End');
  await page.waitForTimeout(900);
  const total = await c.locator('[data-total]').textContent();
  check((await current()) === total, `${label}: End jumps to last slide`);
}
await page.close();

// 3. Hero: one full-bleed photograph behind the copy, transparent header over it
for (const [label, opts] of [
  ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ['tablet', { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
]) {
  const hp = await browser.newPage(opts);
  await hp.goto(BASE, { waitUntil: 'networkidle' });
  await hp.waitForTimeout(2800);
  const r = await hp.evaluate(() => {
    const box = (s) => document.querySelector(s).getBoundingClientRect();
    const hero = box('.hero'), img = box('.hero__bg img'), header = box('.header'), title = box('.hero__title'), cta = box('.hero__ctas');
    return {
      covers: img.left <= 0 && img.right >= document.documentElement.clientWidth && Math.abs(img.top - hero.top) < 1 && Math.abs(img.bottom - hero.bottom) < 1,
      underHeader: hero.top <= header.top + 1,
      copyInside: title.top > header.bottom && cta.bottom <= hero.bottom,
      transparent: getComputedStyle(document.querySelector('.header')).backgroundColor === 'rgba(0, 0, 0, 0)',
      titleColor: getComputedStyle(document.querySelector('.hero__title')).color,
    };
  });
  check(r.covers, `hero ${label}: photograph fills the whole hero`);
  check(r.underHeader, `hero ${label}: photograph extends behind the header`);
  check(r.copyInside, `hero ${label}: headline and CTAs sit inside the hero, below the header`);
  check(r.transparent && r.titleColor === 'rgb(255, 255, 255)', `hero ${label}: transparent header, light headline at rest`);
  await hp.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 200));
  await hp.waitForTimeout(500);
  check(!(await hp.locator('.header').evaluate((h) => h.hasAttribute('data-on-hero'))), `hero ${label}: header turns solid past the hero`);
  await hp.close();
}

// Desktop header: brand, link pill and actions never collide
for (const width of [1280, 1366, 1440, 1920]) {
  const dp = await browser.newPage({ viewport: { width, height: 900 } });
  await dp.goto(BASE, { waitUntil: 'networkidle' });
  const g = await dp.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { brand: r('.brand').right, navL: r('.nav ul').left, navR: r('.nav ul').right, act: r('.header__actions').left, menu: getComputedStyle(document.querySelector('.menu-btn')).display };
  });
  check(g.brand + 8 <= g.navL && g.navR + 8 <= g.act && g.menu === 'none', `${width}px: desktop header items fit without overlapping`);
  await dp.close();
}

// Desktop "More" menu and the two external BIA sites in the navigation
{
  const np = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await np.goto(new URL('fees', BASE).href, { waitUntil: 'networkidle' });
  const extOk = await np.evaluate(() =>
    ['https://www.biajupeb.org.ng/register'].every((u) => {
      const a = document.querySelector(`.nav a[href="${u}"]`);
      return a && a.target === '_blank' && /noopener/.test(a.rel) && document.querySelector(`#mobile-menu a[href="${u}"]`);
    }) &&
      // Accommodation goes to our own /accommodation page, which links on to BIA's accommodation website.
      !!document.querySelector('.nav a[href="/accommodation"]') && !!document.querySelector('#mobile-menu a[href="/accommodation"]') &&
      !!document.querySelector('footer a[href="https://www.biaaccomodations.com.ng"][target="_blank"]'),
  );
  await np.click('[data-more-btn]');
  const opened = await np.locator('#nav-more').isVisible();
  const items = await np.locator('#nav-more a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  await np.keyboard.press('Escape');
  const closed = !(await np.locator('#nav-more').isVisible()) && (await np.evaluate(() => document.activeElement?.hasAttribute('data-more-btn')));
  check(extOk && opened && closed && ['/bia-jupeb-history-academic-achievements', '/success-stories', '/awards', '/gallery', '/services', '/tutorials', '/faq', '/team', '/contact'].every((h) => items.includes(h)),
    'navigation: Register online opens in a new tab, Accommodation goes to /accommodation (footer links BIA Accommodation); “More” menu opens, lists the other pages and closes with Escape');
  await np.close();
}

// 4. Mobile slide-in menu: opens, traps focus, makes the page inert, closes with Escape and the scrim
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await m.goto(BASE, { waitUntil: 'networkidle' });
await m.waitForTimeout(2600);
await m.click('[data-menu-btn]');
check(await m.locator('#mobile-menu').isVisible(), 'mobile menu opens');
await m.waitForTimeout(1700);
check((await m.locator('[data-menu-btn]').getAttribute('aria-expanded')) === 'true', 'mobile menu button reports expanded');
check(await m.locator('.drawer__link').last().evaluate((el) => getComputedStyle(el).transform === 'none'), 'mobile menu links animate in');
check(await m.locator('.drawer__panel').evaluate((el) => Math.round(el.getBoundingClientRect().right) === innerWidth && Math.round(el.getBoundingClientRect().left) === 0), 'mobile menu panel slides fully in');
check(await m.evaluate(() => document.activeElement?.classList.contains('drawer__link')), 'focus moves into the menu');
check(await m.evaluate(() => document.querySelector('main').inert), 'page behind the menu is inert');
await m.keyboard.press('Escape');
await m.waitForTimeout(700);
check(!(await m.locator('#mobile-menu').isVisible()), 'mobile menu closes with Escape');
check(await m.evaluate(() => document.activeElement?.hasAttribute('data-menu-btn') && !document.querySelector('main').inert), 'focus returns to the menu button; page is interactive again');
const tm = await browser.newPage({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true });
await tm.goto(BASE, { waitUntil: 'networkidle' });
await tm.click('[data-menu-btn]');
await tm.waitForTimeout(1300);
check(await tm.locator('.drawer__panel').evaluate((el) => el.getBoundingClientRect().width <= 460 && Math.round(el.getBoundingClientRect().right) === innerWidth), 'tablet: menu is a side panel on the right');
await tm.mouse.click(40, 600);
await tm.waitForTimeout(700);
check(!(await tm.locator('#mobile-menu').isVisible()), 'tablet: tapping the dimmed page closes the menu');
await tm.close();
await m.close();

// 5. Motion layer (GSAP + ScrollTrigger)
const opacity = (page, sel) => page.locator(sel).first().evaluate((el) => Number(getComputedStyle(el).opacity));
const scrollThrough = async (page) => {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.6);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForTimeout(2200);
};
const hiddenContent = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main img, main dd, footer p')]
      .filter((el) => {
        let n = el;
        while (n && n !== document.body) {
          const cs = getComputedStyle(n);
          if (cs.visibility === 'hidden' || Number(cs.opacity) < 0.99) {
            // inactive hero captions and dimmed (not-yet-reached) steps are intentional
            if (n.matches('figcaption, .is-past, .is-past *')) return false;
            return true;
          }
          n = n.parentElement;
        }
        return false;
      })
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} "${el.textContent.trim().slice(0, 30)}"`),
  );

for (const [label, opts] of [
  ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
]) {
  const page = await browser.newPage(opts);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => msg.type() === 'warning' && msg.text().includes('[motion]') && errors.push(msg.text()));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  check((await page.evaluate(() => document.documentElement.dataset.motion)) === 'running', `${label}: GSAP motion layer initialised`);
  await page.waitForTimeout(2600);
  check((await opacity(page, '.hero__title')) === 1 && (await opacity(page, '.hero__bg')) === 1, `${label}: hero entrance completes visible`);
  check(!(await page.evaluate(() => document.documentElement.classList.contains('js-motion'))), `${label}: pre-hide class released`);
  await scrollThrough(page);
  const stuck = await hiddenContent(page);
  check(stuck.length === 0, `${label}: all content visible after scrolling ${stuck.join(' | ')}`);
  check((await page.locator('#success [data-achiever]').count()) >= 1 && (await opacity(page, '#success .hall__title')) === 1, `${label}: Hall of Excellence band is visible after the hero`);
  const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
  check(sw <= vw, `${label}: no horizontal overflow after animations`);
  check(errors.length === 0, `${label}: no script errors ${errors.join(' | ')}`);
  await page.close();
}

// Reduced motion: no motion layer, nothing hidden, no split markup
const rmm = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await rmm.goto(BASE, { waitUntil: 'networkidle' });
check((await rmm.evaluate(() => document.documentElement.dataset.motion)) === 'reduced', 'reduced motion: motion layer stands down');
check((await hiddenContent(rmm)).length === 0, 'reduced motion: all content visible without scrolling');
check((await rmm.locator('.hero__title [aria-hidden]').count()) === 0, 'reduced motion: headline is not split');
await rmm.close();

// JavaScript disabled: content fully visible, journey readable
const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
const nojs = await ctx.newPage();
await nojs.goto(BASE, { waitUntil: 'networkidle' });
check((await hiddenContent(nojs)).length === 0, 'no JavaScript: all content visible');
check((await nojs.locator('.ess__steps > li').count()) === 4 && (await nojs.locator('#success [data-achiever]').count()) >= 1, 'no JavaScript: achievers and admission steps readable');
await ctx.close();

// 6. Success-stories page, accessibility and privacy
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const STORIES = new URL('success-stories', BASE).href;

for (const [label, opts] of [
  ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
]) {
  const page = await browser.newPage(opts);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => msg.type() === 'warning' && msg.text().includes('[motion]') && errors.push(msg.text()));
  await page.goto(STORIES, { waitUntil: 'networkidle' });
  check((await page.evaluate(() => document.documentElement.dataset.motion)) === 'running', `stories ${label}: motion layer initialised`);
  await page.waitForTimeout(2800);
  check((await opacity(page, '.sh__title')) === 1, `stories ${label}: hero visible after entrance`);
  check((await page.locator('.plate').count()) === 3, `stories ${label}: three featured achievements`);
  await scrollThrough(page);
  const stuck = await hiddenContent(page);
  check(stuck.length === 0, `stories ${label}: all content visible after scrolling ${stuck.join(' | ')}`);
  const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
  check(sw <= vw, `stories ${label}: no horizontal overflow`);

  // Filters
  const total = await page.locator('.ledger__row').count();
  await page.locator('[data-filter="law"]').click();
  await page.waitForTimeout(900);
  const visibleLaw = await page.locator('.ledger__row:visible').count();
  const lawRows = await page.locator('.ledger__row[data-category="law"]').count();
  check(visibleLaw === lawRows && lawRows > 0 && lawRows < total, `stories ${label}: Law filter shows only law results (${visibleLaw}/${total})`);
  check((await page.locator('[data-filter="law"]').getAttribute('aria-pressed')) === 'true', `stories ${label}: active filter announced via aria-pressed`);
  await page.locator('[data-filter="all"]').click();
  await page.waitForFunction((n) => [...document.querySelectorAll('.ledger__row')].filter((r) => r.checkVisibility({ visibilityProperty: true })).length === n, total, { timeout: 3000 }).catch(() => {});
  check((await page.locator('.ledger__row:visible').count()) === total, `stories ${label}: All restores every result`);
  check(errors.length === 0, `stories ${label}: no script errors ${errors.join(' | ')}`);
  await page.close();
}

// Accessibility (axe-core): no serious or critical violations on either page
for (const [name, url] of [['home', BASE], ['stories', STORIES]]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ['violations'] });
    return r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.nodes.length})`);
  });
  check(violations.length === 0, `${name}: no serious/critical accessibility violations ${violations.join(', ')}`);
  await page.close();
}

// No-JS and reduced motion on the stories page
{
  const ctx2 = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p = await ctx2.newPage();
  await p.goto(STORIES, { waitUntil: 'networkidle' });
  check((await hiddenContent(p)).length === 0, 'stories no JavaScript: all content visible');
  check(!(await p.locator('[data-filters]').isVisible()), 'stories no JavaScript: filter bar hidden, full list shown');
  await ctx2.close();
  const rm2 = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await rm2.goto(STORIES, { waitUntil: 'networkidle' });
  await rm2.locator('[data-filter="medicine"]').click();
  check(
    (await rm2.locator('.ledger__row:visible').count()) === (await rm2.locator('.ledger__row[data-category="medicine"]').count()),
    'stories reduced motion: filters still work',
  );
  check((await hiddenContent(rm2)).length === 0, 'stories reduced motion: content visible');
  await rm2.close();
}

// Privacy: no student name from the legacy testimonials appears anywhere in V2
{
  const legacy = readFileSync(new URL('../../BOMA JUPEB PROJECT/index.html', import.meta.url), 'utf8')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  const names = [...legacy.matchAll(/Congratulations to you!\s*(.+?)\s*BIA JUPEB Alumn/g)]
    .map((m) => m[1].trim())
    .filter((n) => n.length > 3);
  // Students whose records are consent-granted (name allowed) may be named; every other legacy name must stay out.
  const granted = JSON.parse(readFileSync(new URL('../content/achievements/records.json', import.meta.url), 'utf8')).records
    .filter((r) => r.consent.status === 'granted' && (r.consent.allow ?? ['name']).includes('name'))
    .flatMap((r) => [r.name, (r.review ?? '').match(/V1 caption name: ([^.]+)\./)?.[1]].filter(Boolean).map((n) => n.toLowerCase()));
  const page = await browser.newPage();
  let leaked = [];
  for (const url of [BASE, STORIES]) {
    await page.goto(url, { waitUntil: 'networkidle' });
    const html = (await page.content()).toLowerCase();
    leaked.push(...names.filter((n) => !granted.includes(n.toLowerCase()) && html.includes(n.toLowerCase())));
  }
  check(names.length > 10 && leaked.length === 0, `privacy: none of ${names.length} legacy student names published ${leaked.join(', ')}`);
  await page.close();
}

// 7. Launch readiness: indexing, guides, redirects, build contents, contacts
{
  const { existsSync, readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const guideSlugs = ['jupeb-guide', 'jupeb-unilag-admission', 'jupeb-vs-ijmb', 'awaiting-result-jupeb-2026', 'jupeb-past-questions'];
  for (const path of ['', 'success-stories', 'hall-of-excellence', 'team', 'fees', 'timetable', 'cbt-practice', 'gallery', 'contact', 'guides', ...guideSlugs.map((g) => `guides/${g}`)]) {
    const res = await page.goto(new URL(path, BASE).href, { waitUntil: 'networkidle' });
    const robots = await page.locator('meta[name="robots"]').count();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    const h1 = await page.locator('h1').count();
    check(res.status() === 200 && robots === 0 && canonical?.startsWith('https://biajupeb.com.ng/') && h1 === 1, `/${path}: 200, indexable, canonical, one h1`);
    check((await page.locator('.preview-banner').count()) === 0 && !(await page.content()).includes('Design preview'), `/${path}: no preview markers`);
  }
  // Accessibility on a guide page
  await page.goto(new URL('guides/jupeb-guide', BASE).href, { waitUntil: 'networkidle' });
  await page.addScriptTag({ content: axeSource });
  const v = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id));
  check(v.length === 0, `guide: no serious/critical accessibility violations ${v.join(', ')}`);
  // 404 page exists and is noindex
  const html404 = readFileSync(join(dist, '404.html'), 'utf8');
  check(html404.includes('noindex'), '404 page exists and is noindex');
  // robots + sitemap
  const robotsTxt = readFileSync(join(dist, 'robots.txt'), 'utf8');
  check(/Allow: \//.test(robotsTxt) && !/Disallow: \/\s*$/m.test(robotsTxt) && robotsTxt.includes('sitemap.xml'), 'robots.txt allows indexing and lists the sitemap');
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>https:\/\/biajupeb\.com\.ng(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  check(locs.length >= 8 && locs.every((l) => existsSync(join(dist, l === '/' ? 'index.html' : `${l}/index.html`))), `sitemap lists ${locs.length} URLs that all exist`);
  // Redirect destinations (and #anchors) exist in the build; both vercel.json files agree
  const cfgA = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const cfgB = JSON.parse(readFileSync(new URL('../../BOMA JUPEB PROJECT/vercel.json', import.meta.url), 'utf8'));
  check(JSON.stringify(cfgA.redirects) === JSON.stringify(cfgB.redirects), 'both vercel.json files define identical redirects');
  check(!JSON.stringify(cfgA).includes('noindex') && !JSON.stringify(cfgB).includes('noindex'), 'vercel.json files carry no noindex headers');
  // Host rule: www.biajupeb.com.ng → biajupeb.com.ng, same path, permanent; it must match only the www host.
  // Two rules: "/:path*" does not match the bare homepage on Vercel, so "/" has its own.
  const hostRules = cfgA.redirects.filter((r) => r.has);
  const wwwOnly = (r) => r.has.length === 1 && r.has[0].type === 'host' && r.has[0].value === 'www.biajupeb.com.ng' && r.permanent === true;
  check(
    hostRules.length === 2 &&
      hostRules.every(wwwOnly) &&
      hostRules.some((r) => r.source === '/' && r.destination === 'https://biajupeb.com.ng/') &&
      hostRules.some((r) => r.source === '/:path*' && r.destination === 'https://biajupeb.com.ng/:path*'),
    'www.biajupeb.com.ng permanently redirects to biajupeb.com.ng (homepage and every path)',
  );
  const legacy = cfgA.redirects.filter((r) => !r.has);
  const bad = legacy.filter(({ destination }) => {
    const [path, hash] = destination.split('#');
    const file = join(dist, path === '/' ? 'index.html' : `${path}/index.html`);
    if (!existsSync(file)) return true;
    return hash ? !readFileSync(file, 'utf8').includes(`id="${hash}"`) : false;
  });
  // 20 V1 .html addresses + renamed pages (Dec 2026: /robotic-reading-system → /bia-robotic-reading-system).
  check(legacy.length === 21 && bad.length === 0, `all ${legacy.length} legacy redirects resolve ${bad.map((b) => b.source).join(', ')}`);
  // No legacy V1 / sensitive files in the build output
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f).slice(dist.length))));
  walk(dist);
  const sensitive = files.filter((f) => /admin|firebase|profile|private|signin|signup|keep|text\.html|assets\/images\/(testii|scroll)|\.env/i.test(f));
  check(sensitive.length === 0, `build output contains no legacy or sensitive files ${sensitive.slice(0, 5).join(', ')}`);
  const builtText = files.filter((f) => /\.(html|js|css|json|xml|txt)$/.test(f)).map((f) => readFileSync(join(dist, f), 'utf8')).join('\n');
  check(!/AIzaSy|firebaseapp|apiKey/.test(builtText), 'build output contains no Firebase keys or config');
  // Only the contacts in Boma's October 2026 staff list are published
  const official = ['7012388184', '8164329204', '9134190829', '8021047735', '8103113275', '9045616337', '9022684754', '7073551210'];
  const phones = [...new Set([...builtText.matchAll(/tel:\+234(\d{10})/g)].map((m) => m[1]))];
  check(phones.length === official.length && phones.every((p) => official.includes(p)), `only Boma's confirmed staff numbers are published (${phones.length})`);
  const wa = [...new Set([...builtText.matchAll(/wa\.me\/234(\d{10})/g)].map((m) => m[1]))].sort();
  check(JSON.stringify(wa) === JSON.stringify(['7012388184']), `WhatsApp links go only to numbers identified as WhatsApp (${wa.join(', ')})`);
  await page.close();
}

// 8. Phase 4: achievements privacy, image performance, hero layout, action bar
{
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const recordsFile = JSON.parse(readFileSync(new URL('../content/achievements/records.json', import.meta.url), 'utf8'));
  const recs = recordsFile.records;
  const pendingNames = recs
    .filter((r) => r.consent.status !== 'granted')
    .flatMap((r) => [r.name, ...(r.names ?? [])])
    .filter(Boolean)
    .flatMap((n) => [n, ...n.split(/\s+/).filter((w) => w.length > 5 && /^[A-Z]/.test(w) && !/^(Medicine|Surgery|Science|Business|University)$/i.test(w))]);
  const all = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : all.push(join(d, f))));
  walk(dist);
  const text = all.filter((f) => /\.(html|js|css|json|xml|txt)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n').toLowerCase();
  // Words that are also part of a consented name (e.g. a shared first name) are not evidence of a leak.
  const consentedWords = recs.filter((r) => r.consent.status === 'granted' && r.name).flatMap((r) => r.name.toLowerCase().replace(/[()]/g, '').split(/\s+/));
  // Staff names approved for /team (some staff are also alumni; their unconsented results stay unpublished).
  const staffNames = JSON.parse(readFileSync(new URL('../content/team/team.json', import.meta.url), 'utf8')).people.map((x) => x.name);
  consentedWords.push(...staffNames.flatMap((n) => n.toLowerCase().replace(/[()]/g, '').split(/\s+/)));
  // Whole words only: a name token such as "Bright" must not match CSS like "brightness".
  const esc = (w) => w.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
  const hasWord = (n) => new RegExp('(^|[^a-z])' + esc(n.toLowerCase()) + '($|[^a-z])').test(text);
  const leaked = [...new Set(pendingNames.filter((n) => !n.toLowerCase().split(/\s+/).every((w) => consentedWords.includes(w)) && hasWord(n)))];
  check(recs.length >= 43 && leaked.length === 0, `privacy: no unconsented student name (${pendingNames.length} name tokens) appears anywhere in the build ${leaked.slice(0, 5).join(', ')}`);
  // Image files only: the history page's URL (/bia-jupeb-history-academic-achievements) legitimately contains the word.
  check(!all.some((f) => /\.(jpe?g|png|webp|avif|gif|heic)$/i.test(f) && /testii|originals|achievements/i.test(f)), 'privacy: no archived achievement image is emitted into the build');
  const publishedDir = new URL('../src/assets/achievements/published/', import.meta.url).pathname;
  const publishedFiles = readdirSync(publishedDir).filter((f) => !f.startsWith('.'));
  const granted = recs.filter((r) => r.consent.status === 'granted' && r.publishedImage).flatMap((r) => [r.publishedImage, r.publishedOriginal, ...(r.gallery ?? []).flatMap((g) => [g.file, g.original])].filter(Boolean));
  check(publishedFiles.length === granted.length && publishedFiles.every((f) => granted.includes(f)), `consent: published images (${publishedFiles.length}) match consent-granted records (${granted.length})`);
  check(recs.every((r) => r.points == null && !('recordedPoints' in r)), 'records carry no unverified point totals (points stay null until BIA confirms the scale)');

  // Image performance on first load (mobile)
  for (const path of ['', 'success-stories']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    let imgBytes = 0;
    let largest = 0;
    page.on('response', async (r) => {
      if (r.request().resourceType() === 'image') {
        const len = Number(r.headers()['content-length'] ?? (await r.body().catch(() => Buffer.alloc(0))).length);
        imgBytes += len;
        largest = Math.max(largest, len);
      }
    });
    await page.goto(new URL(path, BASE).href, { waitUntil: 'networkidle' });
    const imgs = await page.evaluate(() =>
      [...document.images].map((i) => ({
        dims: i.hasAttribute('width') && i.hasAttribute('height'),
        lazy: i.loading === 'lazy',
        top: i.getBoundingClientRect().top,
        prio: i.getAttribute('fetchpriority'),
        modern: (i.closest('picture')?.querySelector('source[type="image/avif"]')) !== null,
      })),
    );
    check(imgs.every((i) => i.dims), `/${path}: every image has width/height (no layout shift)`);
    check(imgs.filter((i) => i.top > 1200).every((i) => i.lazy), `/${path}: images below the first screen load lazily`);
    check(imgs.some((i) => i.prio === 'high' && !i.lazy), `/${path}: hero image is eager with high fetch priority`);
    check(imgs.every((i) => i.modern), `/${path}: every photograph offers AVIF/WebP`);
    check(imgBytes < 1_400_000 && largest < 450_000, `/${path}: first-load images ${(imgBytes / 1024).toFixed(0)} KB, largest ${(largest / 1024).toFixed(0)} KB at 2x`);
    await page.close();
  }

  // Hero layout on iPhone-sized screen: photo and headline both in the first screen
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(BASE, { waitUntil: 'networkidle' });
  await m.waitForTimeout(2800);
  const hero = await m.evaluate(() => {
    const img = document.querySelector('.hero__bg').getBoundingClientRect();
    const h1 = document.querySelector('.hero__title').getBoundingClientRect();
    const copy = document.querySelector('.hero__copy').getBoundingClientRect();
    return { imgTop: img.top, imgH: img.height, imgW: img.width, copyTop: copy.top, h1Bottom: h1.bottom, vw: innerWidth };
  });
  check(hero.imgTop < 60 && hero.imgH > 560 && Math.round(hero.imgW) === hero.vw, `mobile hero: full-bleed photograph from the top of the screen (${Math.round(hero.imgH)}px tall)`);
  check(hero.copyTop > hero.imgTop && hero.copyTop < hero.imgTop + hero.imgH && hero.h1Bottom < 844, 'mobile hero: copy sits on the photograph; headline in the first screen');
  // Action bar: hidden while hero CTAs are visible, shown mid-page, hidden at the enquiry section
  const barHidden = () => m.locator('[data-actionbar]').evaluate((el) => el.hasAttribute('data-hidden'));
  await m.evaluate(() => document.querySelector('.hero__ctas').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await m.waitForTimeout(600);
  check(await barHidden(), 'action bar hides while the hero admissions buttons are on screen');
  await m.evaluate(() => document.getElementById('programme').scrollIntoView({ behavior: 'instant' }));
  await m.waitForTimeout(600);
  check(!(await barHidden()), 'action bar appears once the hero buttons scroll away');
  await m.evaluate(() => document.getElementById('apply').scrollIntoView({ behavior: 'instant' }));
  await m.waitForTimeout(600);
  check(await barHidden(), 'action bar hides again at the enquiry section');
  await m.close();

  // Desktop hero: photo bleeds to the right edge with the inset photograph
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(BASE, { waitUntil: 'networkidle' });
  await d.waitForTimeout(2800);
  const dh = await d.evaluate(() => {
    const t = document.querySelector('.hero__bg').getBoundingClientRect();
    const inset = document.querySelector('.hero__inset');
    return { left: t.left, right: t.right, vw: document.documentElement.clientWidth, inset: inset && getComputedStyle(inset).display !== 'none' && Number(getComputedStyle(inset).opacity) === 1 };
  });
  check(dh.left <= 0 && Math.abs(dh.right - dh.vw) <= 1 && dh.inset, 'desktop hero: photograph spans edge to edge with the BIA seal');
  await d.close();
}

// 9. Official 2026/27 fees, tutorials and timetable
{
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const FEES = new URL('fees', BASE).href;
  const TT = new URL('timetable', BASE).href;
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))));
  walk(dist);
  const text = files.filter((f) => /\.(html|js|css|json|xml|txt)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');

  // Outdated figures are gone; bank details never published
  check(!/₦40,000|₦437,000|₦421,000|₦250,000/.test(text), 'no outdated fees (₦40,000 registration, old school/tutorial split) remain');
  // Account numbers are compared by SHA-256 so the test itself never publishes them.
  const { createHash } = await import('node:crypto');
  const BANK = new Set(['52cb9d856a26daf2e42602b592d40f18daefd3379ba4816e971f93a5ef75b6b9', '61c30873ffc5d143bf5d8bda2f98d307af9b260d9dde60f1910e7910c503168d']);
  const tenDigit = text.match(/\d{10}/g) ?? [];
  check(!tenDigit.some((n) => BANK.has(createHash('sha256').update(n).digest('hex'))) && !/\bUBA\b|account number/i.test(text), 'no bank account details are published');
  check(!/pay online|pay now|checkout|card payment/i.test(text) && !/<form[^>]+action=/i.test(text), 'no online payment claims or payment forms');

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  for (const url of [BASE, FEES]) {
    await page.goto(url, { waitUntil: 'networkidle' });
    const where = url === BASE ? 'home' : '/fees';
    const reg = await page.locator('[data-registration]').first().textContent();
    check(reg === '₦45,000', `${where}: registration fee shows ₦45,000`);
    if (url === BASE) {
      const ess = await page.locator('#programme').innerText();
      check(/₦686,700/.test(ess) && /Non-Science ₦671,000/.test(ess) && /₦25,000/.test(ess) && !/₦687,000|₦287,000/.test(ess) && (await page.locator('#programme a[href="/fees"]').count()) >= 1,
        'home: admissions essentials summarise fees (Science and Non-Science totals, tutorials) and link to /fees');
      continue;
    }
    const sci = await page.locator('[data-stream="science"]').first().innerText();
    const non = await page.locator('[data-stream="non-science"]').first().innerText();
    check(
      sci.includes('₦235,000') && sci.includes('₦686,700') && !sci.includes('₦219,000') && !sci.includes('₦671,000') &&
        non.includes('₦219,000') && !non.includes('₦235,000') && !non.includes('₦686,700'),
      `${where}: Science and Non-Science fees are separate and correct`,
    );
    // Non-Science total confirmed by Boma (15 Dec 2026); the disputed instalment sum (₦687,000) stays hidden.
    check(
      (await page.locator('[data-stream="non-science"] [data-total]').first().textContent()) === '₦671,000' &&
        (await page.locator('[data-total-pending]').count()) === 0 && !/₦687,000/.test(await page.locator('main').innerText()),
      `${where}: Non-Science total shows ₦671,000 and the disputed instalment sum stays hidden`,
    );
    const tut = page.locator('[data-fees="tutorials"]').first();
    check(
      (await tut.locator('[data-tutorial-one-time]').textContent()) === '₦150,000' &&
        (await tut.locator('[data-tutorial-monthly]').textContent()).startsWith('₦25,000') &&
        (await tut.locator('[data-tutorial-form]').textContent()).includes('₦5,000'),
      `${where}: tutorial package shows ₦150,000, ₦25,000/month and the ₦5,000 form`,
    );
    const tutText = await tut.innerText();
    check(
      (await page.locator('[data-fees="programme"] [data-fees="tutorials"], [data-fees="tutorials"] [data-fees="programme"]').count()) === 0 &&
        !/₦686,700|₦671,000|₦45,000/.test(tutText),
      `${where}: tutorials (B) are presented separately from the admission programme (A)`,
    );
    const plan = await page.locator('[data-fees="instalments"]').innerText();
    check(
      /First instalment/.test(plan) && /admissions office confirms/i.test(plan) && !/₦200,000|₦287,000/.test(plan),
      `${where}: instalment plan shows the stages without unverified amounts`,
    );
  }
  // Fees reachable from the header on every page
  check((await page.locator('header a[href="/fees"], #mobile-menu a[href="/fees"]').count()) >= 1 && (await page.locator('a[href="/timetable"]').count()) >= 1, 'fees and timetable are linked from the navigation');
  await page.close();

  // Timetable: rendered rows match the official image
  const expected = {
    Mon: ['8:00 AM – 7:00 PM|Self Study & Lectures'],
    Tue: ['8am – 1pm|Self Study', '2pm – 3pm|PHY GOV BUS', '3pm – 4pm|CHM ECO CRS', '4pm – 5pm|BIO ACC LIT F/MTH', '5pm – 7pm|Special Private Class'],
    Wed: ['8:00 AM – 7:00 PM|Self Study & Lectures'],
    Thu: ['8am – 1pm|Self Study', '2pm – 3pm|PHY GOV BUS', '3pm – 4pm|CHM ECO CRS', '4pm – 5pm|BIO ACC LIT F/MTH', '5pm – 7pm|Special Private Class'],
    Fri: ['8am – 1pm|Self Study', '2:30 PM – 7:30 PM|Marathon 001 for SFS Students'],
    Sat: ['10:00 AM – 4:00 PM|001 & 002 Tests'],
    Sun: ['2:00 PM – 7:00 PM|Marathon 002 for SFS Students'],
  };
  for (const [label, opts] of [
    ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
    ['320px', { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }],
    ['desktop', { viewport: { width: 1440, height: 900 } }],
  ]) {
    const p = await browser.newPage(opts);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(TT, { waitUntil: 'networkidle' });
    const rendered = await p.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-timetable="first-semester"] .tt__day')].map((d) => [
          d.dataset.day,
          [...d.querySelectorAll('.tt__s')].map((s) => {
            const time = s.querySelector('.tt__time')?.textContent.trim();
            const what = s.querySelector('.tt__title')?.textContent.trim() ?? [...s.querySelectorAll('.tt__subjects abbr, .tt__subjects .tt__code')].map((a) => a.textContent).join(' ');
            return `${time}|${what}`;
          }),
        ]),
      ),
    );
    check(JSON.stringify(rendered) === JSON.stringify(expected), `timetable ${label}: first semester matches the official timetable`);
    const read = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const cards = [...document.querySelectorAll('.tt__s')].filter((e) => e.offsetParent);
      const tiny = [...document.querySelectorAll('.tt__s *')].filter((e) => e.offsetParent && e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12);
      return {
        overflow: document.documentElement.scrollWidth > vw,
        narrow: cards.filter((c) => c.getBoundingClientRect().width < 120).length,
        tiny: tiny.length,
        img: document.querySelectorAll('.tt__days img').length,
      };
    });
    check(!read.overflow && read.narrow === 0 && read.tiny === 0 && read.img === 0, `timetable ${label}: readable without zooming (text ≥ 12px, cards ≥ 120px, no image-only timetable)`);
    check(errors.length === 0, `timetable ${label}: no script errors ${errors.join(' | ')}`);
    if (label === 'mobile') {
      const chips = await p.evaluate(() => [...document.querySelectorAll('.tt__jump a')].filter((a) => a.offsetParent).map((a) => a.getBoundingClientRect().height));
      check(chips.length >= 7 && chips.every((h) => h >= 44), 'timetable mobile: day shortcuts are at least 44px tall');
      // Tabs: keyboard switches between timetables
      const tab1 = p.locator('[role="tab"]').first();
      await tab1.focus();
      await p.keyboard.press('ArrowRight');
      check(
        (await p.locator('#panel-weekend').isVisible()) && !(await p.locator('#panel-first-semester').isVisible()) &&
          (await p.locator('[role="tab"]').nth(1).getAttribute('aria-selected')) === 'true',
        'timetable tabs: ArrowRight shows the next timetable (weekends)',
      );
      const original = await p.locator('#panel-pre-resumption .tt__original [data-doc-open]').getAttribute('href');
      const res = await p.request.get(new URL(original, TT).href);
      check(res.ok() && (res.headers()['content-type'] ?? '').startsWith('image/'), 'timetable: official image is available as an optional full view');
    }
    await p.close();
  }
  // No JavaScript: both timetables shown in full
  {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.goto(TT, { waitUntil: 'networkidle' });
    check((await p.locator('#panel-first-semester').isVisible()) && (await p.locator('#panel-pre-resumption').isVisible()), 'timetable no JavaScript: both timetables visible');
    await ctx.close();
  }
  // Accessibility
  for (const url of [FEES, TT]) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.addScriptTag({ content: axeSource });
    const v = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => `${x.id} (${x.nodes.length})`));
    check(v.length === 0, `${new URL(url).pathname}: no serious/critical accessibility violations ${v.join(', ')}`);
    await p.close();
  }
}

// 10. Phase 5: brand identity, founder, location, directions video, official documents
{
  const { readdirSync, statSync, createReadStream } = await import('node:fs');
  const { join } = await import('node:path');
  const { createHash } = await import('node:crypto');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))));
  walk(dist);
  const textFiles = files.filter((f) => /\.(html|js|css|json|xml|txt|vtt)$/.test(f));
  const builtText = textFiles.map((f) => readFileSync(f, 'utf8')).join('\n');

  // Location consistency
  // Bariga appears only as the administrative office Boma confirmed (Oct 2026); the old V1 spelling is gone
  check(!/Lady Lag/i.test(builtText) && [...builtText.matchAll(/Bariga/g)].every((m) => (builtText.slice(m.index - 40, m.index).includes('Shomolu/') || builtText.slice(m.index - 6, m.index) === 'Ilaje ')), 'Bariga appears only as the confirmed administrative office address (or the Ilaje Bariga area on BIA\'s accommodation flyer)');
  const pages = ['', 'fees', 'timetable', 'success-stories', 'guides', 'guides/jupeb-guide'];
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  for (const path of pages) {
    await p.goto(new URL(path, BASE).href, { waitUntil: 'domcontentloaded' });
    const ld = await p.evaluate(() => JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null'));
    const footer = await p.locator('footer address', { hasText: '12 Ameen Street' }).innerText();
    check(
      ld?.address?.streetAddress === '12 Ameen Street' && /Abule-Oja, Akoka/.test(ld.address.addressLocality) &&
        JSON.stringify(ld.telephone) === JSON.stringify(['+2347012388184', '+2348164329204', '+2349134190829']) &&
        footer.includes('12 Ameen Street') && footer.includes('Abule-Oja, Akoka'),
      `/${path}: structured data and footer carry the official Akoka address and contacts`,
    );
  }
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  const maps = await p.locator('#location a[href*="google.com/maps"]').getAttribute('href');
  check(decodeURIComponent((maps ?? '').replace(/\+/g, ' ')).includes('12 Ameen Street, Abule-Oja, Akoka'), 'map link points to 12 Ameen Street, Abule-Oja, Akoka');
  check((await p.locator('a[href="https://wa.me/2347012388184"]').count()) >= 1, 'WhatsApp link uses the official number');

  // Homepage sections an applicant needs, in one page
  const ids = await p.evaluate(() => ['success', 'programme', 'tutorials', 'calendar', 'founder', 'location', 'faq', 'apply'].filter((id) => !document.getElementById(id) && !document.querySelector(`[aria-labelledby="${id}"]`)));
  check(ids.length === 0, `homepage covers achievers, admissions essentials (fees, tutorials, dates), founder, location, FAQ and enquiry ${ids.join(', ')}`);
  for (const href of ['/hall-of-excellence', '/fees', '/timetable', '/success-stories', '/contact']) {
    check((await p.locator(`header a[href="${href}"], #mobile-menu a[href="${href}"]`).count()) >= 1, `navigation links to ${href}`);
  }

  // Directions video
  const v = await p.evaluate(() => {
    const el = document.querySelector('#location video');
    return el && {
      controls: el.controls, playsinline: el.playsInline, preload: el.getAttribute('preload'), poster: el.getAttribute('poster') ?? el.dataset.poster,
      src: el.querySelector('source')?.getAttribute('src'), track: el.querySelector('track[kind="captions"]')?.getAttribute('src'),
      transcript: document.querySelectorAll('.loc__transcript li').length,
    };
  });
  check(v && v.controls && v.playsinline && v.preload === 'none' && v.poster && v.transcript >= 15, 'directions video: native controls, plays inline, lazy (preload none), poster and transcript');
  const vid = await p.request.get(new URL(v.src, BASE).href);
  const vtt = await (await p.request.get(new URL(v.track, BASE).href)).text();
  const poster = await p.request.get(new URL(v.poster, BASE).href);
  check(vid.ok() && (await vid.body()).length > 5e6 && poster.ok(), 'directions video file and poster are served');
  check(vtt.startsWith('WEBVTT') && (vtt.match(/-->/g) ?? []).length >= 15 && vtt.includes('Seventh Day Adventist'), 'directions video has a WebVTT caption track');
  check(!/Igbobi|Main Gate|turn left/i.test(await p.locator('.routes').textContent()), 'written directions only use steps stated in the video');

  // Brand: official badge in header, hero, footer; BIA red sections
  const brand = await p.evaluate(() => ({
    headerLogo: !!document.querySelector('header .logo'),
    heroSeal: document.querySelector('.hero__seal [role="img"]')?.getAttribute('aria-label') ?? '',
    footerSeal: !!document.querySelector('footer .badge-seal'),
    aboutBg: getComputedStyle(document.querySelector('.ess__card--red')).backgroundColor,
    noticeBg: getComputedStyle(document.querySelector('.notice')).backgroundColor,
  }));
  check(brand.headerLogo && /Boma’s Intellectual Academy/.test(brand.heroSeal) && brand.footerSeal, 'official BIA badge appears in header, hero and footer');
  check(brand.aboutBg === 'rgb(216, 0, 0)' && brand.noticeBg === 'rgb(216, 0, 0)', 'BIA red (#D80000, sampled from the official logo) used for brand sections');
  const icon = await p.request.get(new URL('favicon.svg', BASE).href);
  check(icon.ok() && (await icon.text()).includes('#d80000'), 'favicon uses the official badge');

  // Mobile hero: the seal never covers the headline
  for (const width of [320, 390]) {
    const m = await browser.newPage({ viewport: { width, height: 760 }, reducedMotion: 'reduce' });
    await m.goto(BASE, { waitUntil: 'domcontentloaded' });
    const hit = await m.evaluate(() => {
      const a = document.querySelector('.hero__seal').getBoundingClientRect();
      const blocks = [...document.querySelectorAll('.hero__copy > *')].map((e) => e.getBoundingClientRect());
      return blocks.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
    });
    check(!hit, `${width}px: hero seal does not overlap the hero text`);
    await m.close();
  }

  // Photography: no photograph repeated on the homepage
  const photos = await p.evaluate(() =>
    [...document.querySelectorAll('main picture img')].map((i) => (i.getAttribute('src') ?? '').split('/').pop().split('.')[0]),
  );
  const dupes = photos.filter((x, i) => photos.indexOf(x) !== i);
  check(photos.length >= 10 && dupes.length === 0, `homepage uses ${photos.length} photographs/documents with none repeated ${dupes.join(', ')}`);
  await p.close();

  // Official documents: gallery opens accessibly; redacted derivatives only
  const f = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await f.goto(new URL('fees', BASE).href, { waitUntil: 'networkidle' });
  const thumbs = f.locator('#documents [data-doc-open]');
  check((await thumbs.count()) >= 4, `/fees: ${await thumbs.count()} official payment-advice pages in the document gallery`);
  // Documents printing unverified totals are withheld until Boma confirms them.
  check(
    !(await import('node:fs')).readdirSync(new URL('../dist/_astro/', import.meta.url)).some((x) => /non-science-p2|payment-plan/.test(x)) && (await f.locator('#documents img[alt*="671,000"], #documents img[alt*="instalment" i]').count()) === 0,
    '/fees: documents with unverified totals (Non-Science page 2, payment plan) are not shipped',
  );
  await thumbs.first().click();
  const dlg = f.locator('#documents dialog');
  check(await dlg.isVisible(), '/fees: document opens in a dialog');
  const loaded = await f.locator('#documents dialog img').evaluate((img) => new Promise((r) => (img.complete && img.naturalWidth ? r(img.naturalWidth) : img.addEventListener('load', () => r(img.naturalWidth), { once: true }))));
  check(loaded >= 1000, `/fees: full-size document loads (${loaded}px wide)`);
  await f.keyboard.press('Escape');
  check(!(await dlg.isVisible()) && (await f.evaluate(() => document.activeElement?.hasAttribute('data-doc-open'))), '/fees: Escape closes the document and returns focus');
  await f.close();
  const md5 = (file) => new Promise((r) => { const h = createHash('md5'); createReadStream(file).on('data', (d) => h.update(d)).on('end', () => r(h.digest('hex'))); });
  const forbidden = ['f684959125b3ca1ca4458e6bf8e95fd3', '17df33fd1d5fe9b23a991c1379992057']; // unredacted package + timetable originals
  const hashes = await Promise.all(files.filter((x) => /\.(jpe?g|png|webp|avif)$/.test(x)).map(md5));
  check(!hashes.some((h) => forbidden.includes(h)), 'unredacted originals (with bank details) are not in the build');
  // Approved downloads: BIA's own BIA-RRS methodology and practice guide, plus the sample BIA-RRS notes
  // Hon. Dr MedicBoma sent for the site (17 Dec 2026). Nothing else may ship as PDF/MOV.
  const approvedDownloads = ['downloads/BIA-RRS-Official-Methodology-v2.4.pdf', 'downloads/BIA-RRS-in-Practice.pdf'];
  const approvedNotes = /(^|\/)downloads\/bia-rrs-notes\/bia-rrs-[a-z0-9-]+\.pdf$/;
  check(!files.some((x) => /\.(pdf|mov)$/i.test(x) && !approvedDownloads.some((a) => x.endsWith(a)) && !approvedNotes.test(x)), 'archived originals (PDF/MOV) are not published; only approved downloads');
  check(files.filter((x) => approvedNotes.test(x)).length === 10, 'the 10 sample BIA-RRS notes ship as downloads');
}

// 11. Phase 6: photography, ribbon, Life at BIA gallery, private media, Core Web Vitals
{
  const { readdirSync, statSync, existsSync, readFileSync: rf } = await import('node:fs');
  const { join } = await import('node:path');
  const { createHash } = await import('node:crypto');
  const { execSync } = await import('node:child_process');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const priv = new URL('../private-media/', import.meta.url).pathname;
  const walk = (d, out = []) => (existsSync(d) ? readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f), out) : out.push(join(d, f)))) : null, out);
  const sha = (f) => createHash('sha256').update(rf(f)).digest('hex');

  // Private review media never reaches the public build or git
  const privHashes = new Set(walk(priv).filter((f) => !/dist-review|\.ts$/.test(f)).map(sha));
  const distFiles = walk(dist);
  const leaked = distFiles.filter((f) => privHashes.has(sha(f)));
  const distText = distFiles.filter((f) => f.endsWith('.html')).map((f) => rf(f, 'utf8')).join('');
  check(leaked.length === 0 && !distText.includes('Private review'), `no private original or unpublished photo reaches the build (${privHashes.size} private files checked)`);
  const tracked = execSync('git ls-files', { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' });
  check(!/^private-media\//m.test(tracked) && rf(new URL('../.gitignore', import.meta.url), 'utf8').includes('private-media/'), 'private-media/ is gitignored and nothing in it is tracked');
  // Only the 15 approved Phase 6 photographs (plus 3 video posters) are published — no duplicates, screenshots or extras
  const approved = ['p031', 'p041', 'p047', 'p053', 'p054', 'p059', 'p060', 'p064', 'p080', 'p086', 'p096', 'p106', 'p112', 'p123', 'p124', 'v010-poster', 'v011-poster', 'v012-poster'];
  const p6 = readdirSync(new URL('../src/assets/photos/phase6/', import.meta.url)).map((f) => f.replace(/\.jpg$/, '')).sort();
  check(JSON.stringify(p6) === JSON.stringify(approved), `only the ${approved.length} approved Phase 6 images are in the site assets`);
  const batch1 = ['p001', 'p007', 'p013', 'p015', 'p020', 'p023', 'p024', 'p027', 'p035', 'p046', 'p056', 'p075', 'p077', 'p082', 'p088', 'p103', 'p111'];
  const g1 = readdirSync(new URL('../src/assets/photos/gallery/', import.meta.url)).map((f) => f.replace(/\.jpg$/, '')).sort();
  check(JSON.stringify(g1) === JSON.stringify(batch1) && g1.every((f) => !rf(new URL(`../src/assets/photos/gallery/${f}.jpg`, import.meta.url)).includes(Buffer.from('Exif\0\0'))), `gallery batch 1: only the ${batch1.length} approved, de-duplicated photos are published, without EXIF`);
  const exifFree = p6.every((f) => !rf(new URL(`../src/assets/photos/phase6/${f}.jpg`, import.meta.url)).includes(Buffer.from('Exif\0\0')));
  check(exifFree, 'published photographs carry no EXIF metadata (no GPS or device data)');

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const requested = [];
  m.on('request', (r) => requested.push(r.url()));
  await m.goto(BASE, { waitUntil: 'networkidle' });

  // Gallery: lazy tiles, lightbox loads the large image only when opened
  const tiles = m.locator('[data-life-open]');
  const n = await tiles.count();
  const lazy = await m.evaluate(() => [...document.querySelectorAll('.life__grid img')].every((i) => i.loading === 'lazy' && i.width && i.height));
  const firstLarge = await tiles.first().getAttribute('href');
  check(n >= 4 && lazy && !requested.some((u) => u.endsWith(firstLarge)), `gallery: ${n} lazy tiles; full-size images not downloaded until opened`);
  await tiles.first().scrollIntoViewIfNeeded();
  await tiles.first().click();
  const dlg = m.locator('.life__dialog');
  await m.waitForTimeout(400);
  const w1 = await dlg.locator('img').evaluate((i) => new Promise((r) => (i.complete && i.naturalWidth ? r(i.naturalWidth) : i.addEventListener('load', () => r(i.naturalWidth), { once: true }))));
  check((await dlg.isVisible()) && w1 >= 800, `gallery: lightbox opens with a ${w1}px image`);
  await m.keyboard.press('ArrowRight');
  check((await dlg.locator('[data-life-count]').textContent()) === `2 / ${n}`, 'gallery: arrow keys move between photographs');
  await m.keyboard.press('Escape');
  check(!(await dlg.isVisible()) && (await m.evaluate(() => document.activeElement?.hasAttribute('data-life-open'))), 'gallery: Escape closes and returns focus');
  const vreq = requested.filter((u) => /\.(mp4|mov)(\?|$)/.test(u));
  check(vreq.length === 0, `no video is downloaded before a visitor presses play ${vreq.join(', ')}`);
  // Lesson videos now live in /gallery (section 12 covers playback).
  await m.close();

  // 320px: gallery, band and ribbon fit
  const s3 = await browser.newPage({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await s3.goto(BASE, { waitUntil: 'networkidle' });
  const fit = await s3.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll('.life__item, .band, .mode__photo, .lessons')].filter((e) => e.getBoundingClientRect().right > vw + 1).length === 0 && document.documentElement.scrollWidth <= vw;
  });
  check(fit, '320px: photography sections fit without sideways scrolling');
  await s3.close();

  // Core Web Vitals (lab): throttled 4G + 4x CPU on a mid-range phone viewport
  const cwv = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const cdp = await cwv.context().newCDPSession(cwv);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cwv.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await cwv.goto(BASE, { waitUntil: 'load' });
  await cwv.waitForTimeout(3500);
  const vitals = await cwv.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
  check(vitals.lcp > 0 && vitals.lcp < 4000 && vitals.cls < 0.1, `Core Web Vitals (throttled 4G, 4x CPU): LCP ${vitals.lcp} ms, CLS ${vitals.cls}`);
  await cwv.close();
}

// 12. Phase 7: /gallery
{
  const GAL = new URL('gallery', BASE).href;
  const g = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const req = [];
  g.on('request', (r) => req.push(r.url()));
  const errs = [];
  g.on('pageerror', (e) => errs.push(e.message));
  await g.goto(GAL, { waitUntil: 'networkidle' });
  const info = await g.evaluate(() => {
    const items = [...document.querySelectorAll('.mg__item')];
    const srcs = items.map((li) => li.querySelector('img').getAttribute('src').split('/').pop().split('.')[0]);
    return {
      total: items.length,
      visible: items.filter((li) => !li.hidden).length,
      videos: items.filter((li) => li.querySelector('[data-kind="video"]')).length,
      dupes: srcs.filter((x, i) => srcs.indexOf(x) !== i),
      hiddenSrcs: items.filter((li) => li.hidden).map((li) => li.querySelector('img').getAttribute('src')),
    };
  });
  check(info.total === 45 && info.videos === 4 && info.dupes.length === 0, `gallery: ${info.total - info.videos} photos and ${info.videos} videos, none repeated`);
  check(info.visible === 12 && !info.hiddenSrcs.some((s) => req.some((u) => u.endsWith(s))), 'gallery: first batch of 12; later batches are not downloaded');
  check(!req.some((u) => /\.mp4/.test(u)), 'gallery: no video downloaded before it is played');

  const chip = (id) => g.locator(`[data-filter="${id}"]`);
  await chip('videos').click();
  const vids = await g.evaluate(() => [...document.querySelectorAll('.mg__item:not([hidden])')].map((li) => li.dataset.cat));
  check(vids.length === 4 && vids.every((c) => c === 'videos') && (await chip('videos').getAttribute('aria-pressed')) === 'true', 'gallery: Videos filter shows only the 4 videos (aria-pressed)');
  await chip('student-life').click();
  const sl = await g.evaluate(() => [...document.querySelectorAll('.mg__item:not([hidden])')].map((li) => li.dataset.cat));
  check(sl.length === 6 && sl.every((c) => c === 'student-life') && !(await g.locator('[data-mg-more]').isVisible()), 'gallery: Student Life filter shows its 6 photographs, no "Show more" when nothing is left');
  check((await chip('celebrations').count()) === 0 && !(await g.locator('.mg__chip', { hasText: 'soon' }).count()), 'gallery: categories with no items (Academic Celebrations) are not offered as filters');
  await chip('all').click();
  await g.locator('[data-mg-more]').click();
  check((await g.locator('.mg__item:not([hidden])').count()) === 24 && (await g.evaluate(() => document.activeElement?.closest('.mg__item')?.dataset.i)) === '12', 'gallery: "Show more" loads the next batch and moves focus to it');
  check((await g.locator('[data-mg-status]').textContent()).includes('of 45'), 'gallery: filter status is announced (aria-live)');

  // Lightbox: keyboard, swipe, Esc, focus return
  const first = g.locator('.mg__item:not([hidden]) a[data-kind="photo"]').first();
  await first.click();
  const lb = g.locator('[data-mg-lb]');
  const w = await lb.locator('img').evaluate((i) => new Promise((r) => (i.complete && i.naturalWidth ? r(i.naturalWidth) : i.addEventListener('load', () => r(i.naturalWidth), { once: true }))));
  check((await lb.isVisible()) && w >= 800, `gallery lightbox: opens full screen with a ${w}px image`);
  await g.keyboard.press('ArrowRight');
  check((await lb.locator('[data-mg-count]').textContent()) === '2 / 45', 'gallery lightbox: arrow keys navigate');
  const box = await lb.locator('[data-mg-stage]').boundingBox();
  await g.evaluate(({ x, y }) => {
    const s = document.querySelector('[data-mg-stage]');
    s.dispatchEvent(new PointerEvent('pointerdown', { clientX: x + 250, clientY: y, bubbles: true }));
    s.dispatchEvent(new PointerEvent('pointerup', { clientX: x + 60, clientY: y, bubbles: true }));
  }, { x: box.x, y: box.y + box.height / 2 });
  check((await lb.locator('[data-mg-count]').textContent()) === '3 / 45', 'gallery lightbox: swipe left moves to the next item');
  await g.keyboard.press('Escape');
  check(!(await lb.isVisible()) && (await g.evaluate(() => !!document.activeElement?.closest('.mg__item'))), 'gallery lightbox: Escape closes and returns focus to the grid');

  // Video plays in the lightbox only when chosen
  await chip('videos').click();
  const before = req.filter((u) => /\.mp4/.test(u)).length;
  await g.locator('.mg__item:not([hidden]) a').first().click();
  await g.waitForTimeout(500);
  const v = await g.evaluate(() => { const el = document.querySelector('[data-mg-stage] video'); return el && { controls: el.controls, inline: el.playsInline }; });
  check(before === 0 && v?.controls && v?.inline && req.filter((u) => /\.mp4/.test(u)).length >= 1, 'gallery: a video is fetched only when played, with native controls');
  await g.keyboard.press('Escape');
  await g.waitForTimeout(300); // the dialog's close event is dispatched asynchronously
  check((await g.locator('[data-mg-stage] video').count()) === 0, 'gallery: closing the viewer stops and removes the video');
  check(errs.length === 0, `gallery: no script errors ${errs.join(' | ')}`);
  await g.close();

  // No JavaScript: everything visible, filters hidden, links go to the files
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const nj = await ctx.newPage();
  await nj.goto(GAL, { waitUntil: 'domcontentloaded' });
  check((await nj.locator('.mg__item:not([hidden])').count()) === 45 && !(await nj.locator('[data-mg-filters]').isVisible()), 'gallery no JavaScript: all 45 items visible, filter bar hidden');
  await ctx.close();

  // 320px fit, accessibility, Core Web Vitals
  const s3 = await browser.newPage({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await s3.goto(GAL, { waitUntil: 'networkidle' });
  check(await s3.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'gallery 320px: no sideways scrolling');
  await s3.addScriptTag({ content: axeSource });
  const v2 = await s3.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => `${x.id} (${x.nodes.length})`));
  check(v2.length === 0, `gallery: no serious/critical accessibility violations ${v2.join(', ')}`);
  await s3.close();
  const cw = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const cdp = await cw.context().newCDPSession(cw);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cw.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await cw.goto(GAL, { waitUntil: 'load' });
  await cw.waitForTimeout(3500);
  const vit = await cw.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), img: performance.getEntriesByType('resource').filter((e) => e.initiatorType === 'img').reduce((t, e) => t + e.transferSize, 0) }));
  check(vit.lcp < 4000 && vit.cls < 0.1, `gallery Core Web Vitals (throttled 4G, 4x CPU): LCP ${vit.lcp} ms, CLS ${vit.cls}, images on load ${Math.round(vit.img / 1024)} KB`);
  await cw.close();

  // Homepage links to the gallery
  const h = await browser.newPage();
  await h.goto(BASE, { waitUntil: 'domcontentloaded' });
  check((await h.locator('a.explore[href="/gallery"]').count()) === 1 && (await h.locator('header a[href="/gallery"]').count()) >= 1, 'homepage: "Explore Life at BIA" link and navigation lead to /gallery');
  await h.close();
}

// 13. /contact — Boma's staff directory and two official locations
{
  const CON = new URL('contact', BASE).href;
  const STAFF = [
    ['Chief Executive', 'Hon. Boma', ['+2347012388184']],
    ['Co-Founder & COO', 'Sir Holly', ['+2348164329204']],
    ['Personal Assistant', 'Miss Damaris', ['+2349134190829']],
    ['JUPEB Secretary', 'Miss Gloria', ['+2348021047735']],
    ['Office Manager', 'Mr. Great', ['+2348103113275', '+2349045616337']],
    ['JUPEB Academic Officer', 'Mr. Victor', ['+2349022684754', '+2347073551210']],
  ];
  for (const width of [320, 390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 768, hasTouch: width < 768, reducedMotion: 'reduce' });
    await p.goto(CON, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
    check(r.sw <= r.vw, `/contact ${width}px: no horizontal overflow`);
    if (width === 390) {
      const cards = await p.locator('[data-staff] > li').evaluateAll((els) => els.map((e) => ({ text: e.textContent, tels: [...e.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href').slice(4)), wa: [...e.querySelectorAll('a[href^="https://wa.me/"]')].map((a) => a.getAttribute('href')) })));
      const ok = cards.length === STAFF.length && STAFF.every(([role, name, tels], i) => cards[i].text.includes(role) && (!name || cards[i].text.includes(name)) && JSON.stringify(cards[i].tels) === JSON.stringify(tels));
      check(ok, `/contact: ${cards.length} staff entries with the exact roles, names and tap-to-call numbers Boma supplied`);
      const was = cards.flatMap((c) => c.wa);
      check(was.length === 0, '/contact: no WhatsApp links in the staff directory (the only staff WhatsApp number belonged to the former receptionist)');
      const text = await p.locator('main').innerText();
      check(!/Esther/i.test(text), '/contact: Miss Esther is not listed as Personal Assistant');
      check(!/Alice|Temiloluwa|9167505810|0916 750 5810|7049733518|7048065326/i.test(text), '/contact: former receptionists and their numbers are removed');
      check(
        /12 Ameen Street/.test(text) && /Abule-Oja, Akoka/.test(text) && /near UNILAG/.test(text) && /56 Igi Olugbin Street/.test(text) && /Shomolu\/Bariga, Lagos/.test(text) &&
          /official meetings, business enquiries, partnerships and consultations/.test(text) && /JUPEB physical tutorials, academic activities and student learning/.test(text) && /Directly opposite AP Petrol Station/.test(text),
        '/contact: both official locations (tutorial centre and administrative office) are shown with the landmark',
      );
      check((await p.locator('main a[href*="maps"]').count()) === 0, '/contact: no unverified map links');
      const small = await p.locator('main a[href^="tel:"], main a[href^="https://wa.me/"]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
      check(small === 0, '/contact: every phone link is at least 44px tall');
      await p.addScriptTag({ content: axeSource });
      const v = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => `${x.id} (${x.nodes.length})`));
      check(v.length === 0, `/contact: no serious/critical accessibility violations ${v.join(', ')}`);
      // Footer: both addresses, contact link
      const foot = await p.locator('footer.footer').innerText();
      check(/12 Ameen Street/.test(foot) && /56 Igi Olugbin Street, Shomolu\/Bariga/.test(foot) && /official meetings/.test(foot) && /JUPEB physical tutorials/.test(foot) && (await p.locator('footer a[href="/contact"]').count()) >= 1, 'footer: both addresses and a link to /contact');
      const credit = await p.locator('footer.footer [data-credit]').evaluateAll((a) => a.map((x) => ({ href: x.getAttribute('href'), target: x.target, rel: x.rel, line: x.parentElement.textContent.replace(/\s+/g, ' ').trim(), inBase: !!x.closest('.footer__base'), w: x.getBoundingClientRect().width })));
      const cbtLinks = await p.evaluate(() => ({ nav: !!document.querySelector('header a[href="/cbt-practice"], #mobile-menu a[href="/cbt-practice"]'), foot: !!document.querySelector('footer a[href="/cbt-practice"]') }));
      check(cbtLinks.nav && cbtLinks.foot, 'CBT Practice linked from the navigation and the footer');
      check(credit.length === 1 && credit[0].href === 'https://amigodev.com.ng' && credit[0].target === '_blank' && /noopener/.test(credit[0].rel) && credit[0].line === 'Website developed by AmigoDev' && credit[0].inBase && credit[0].w > 0, 'footer: one discreet "Website developed by AmigoDev" credit in the base row, linking to amigodev.com.ng');
    }
    await p.close();
  }
  const h = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await h.goto(BASE, { waitUntil: 'domcontentloaded' });
  check((await h.locator('main a[href="/contact"]').count()) >= 1 && (await h.locator('main [data-staff]').count()) === 0, 'homepage: links to /contact without repeating the full staff directory');
  const order = async (sel) => (await h.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('href')))).filter((x) => x.startsWith('tel:')).slice(0, 3);
  const main = ['tel:+2347012388184', 'tel:+2348164329204', 'tel:+2349134190829'];
  check(JSON.stringify(await order('.team a')) === JSON.stringify(main) && JSON.stringify(await order('footer.footer a')) === JSON.stringify(main) && (await h.locator('header a[href^="tel:"]').first().getAttribute('href')) === main[0], 'main contacts in Boma\'s order (Boma, Sir Holly, Miss Damaris) on the homepage and footer; header calls Boma');
  const homeText = await h.locator('body').innerText();
  check(!/Esther/i.test(homeText), 'homepage: no outdated staff names');
  await h.close();
}

// 14. Homepage redesign: achievements first; Hall of Excellence; testimonials; V1 archive catalogue
{
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const HALL = new URL('hall-of-excellence', BASE).href;
  const recs = JSON.parse(readFileSync(new URL('../content/achievements/records.json', import.meta.url), 'utf8')).records;
  const aaa = recs.filter((r) => r.grade === 'AAA' && r.kind === 'student-portrait');

  // Homepage: compact, achievers immediately after the hero
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await m.goto(BASE, { waitUntil: 'networkidle' });
  const pos = await m.evaluate(() => {
    const top = (sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY;
    const main = [...document.querySelectorAll('main > section')].map((x) => x.id || x.className.split(' ')[0]);
    return { hall: top('#success'), h: document.documentElement.scrollHeight, order: main };
  });
  check(pos.order[0] === 'hero' && pos.order[1] === 'success', `homepage: Hall of Excellence follows the hero (${pos.order.slice(0, 4).join(' → ')})`);
  check(pos.hall < 844 * 1.3, `homepage: achievers start within ~1 phone screen (${Math.round(pos.hall)}px)`);
  // Budget raised from 18 to 20 screens for the What’s on slider (Nov 2026), then to 22 for the
  // BIA-RRS band and the staff board, both requested by BIA (Dec 2026), then to 23 for the accommodation
  // band (BIA's accommodation strategy asks for it on the homepage, Dec 2026), then to 24 for BIA's own
  // intro text (Boma, 17 Dec 2026); still well under the original 33.
  check(pos.h < 844 * 24, `homepage: reduced scrolling on phones (${(pos.h / 844).toFixed(1)} screens, was 33)`);
  check((await m.locator('#success [data-achiever]').count()) === aaa.length, 'homepage: AAA achiever cards come from records.json');
  check((await m.locator('#success a[href="/hall-of-excellence"]').count()) >= 1 && (await m.locator('header a[href="/hall-of-excellence"], #mobile-menu a[href="/hall-of-excellence"]').count()) >= 1, 'Hall of Excellence linked from the homepage band and the navigation');
  const hc = m.locator('.hall__carousel');
  const hcInfo = await hc.evaluate((c) => {
    const t = c.querySelector('[data-track]');
    const first = t.querySelector('[data-slide]').getBoundingClientRect();
    return { scroll: t.scrollWidth > t.clientWidth, tab: t.tabIndex, role: c.getAttribute('aria-roledescription'), peek: first.width < t.clientWidth * 0.9, btns: c.querySelectorAll('[data-prev], [data-next]').length, total: c.querySelector('[data-total]').textContent };
  });
  check(hcInfo.role === 'carousel' && hcInfo.scroll && hcInfo.tab === 0 && hcInfo.btns === 2 && hcInfo.peek && Number(hcInfo.total) === aaa.length,
    `homepage: Hall carousel (V2 carousel) swipes, peeks the next card, has arrows, a counter (${hcInfo.total}) and a focusable track`);
  const smallBtns = await hc.locator('[data-prev], [data-next]').evaluateAll((b) => b.filter((x) => x.getBoundingClientRect().height < 44 || x.getBoundingClientRect().width < 44).length);
  check(smallBtns === 0, 'homepage: Hall carousel arrows are at least 44px');
  check((await m.locator('#success [data-ach-track], #success [data-ach-viewer]').count()) === 0, 'homepage: Hall cards keep their single-photo design (gallery only on the Hall page)');
  await m.close();

  // Hall page
  const h = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const res = await h.goto(HALL, { waitUntil: 'networkidle' });
  check(res.status() === 200 && /16 Points/.test(await h.locator('h1').innerText()), '/hall-of-excellence: 200, titled "16 Points (AAA) Achievers"');
  const cards = await h.locator('[data-session] [data-achiever]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.achiever, text: e.textContent })));
  check(cards.length === aaa.length && cards.every((c) => /AAA/.test(c.text)), `/hall-of-excellence: one card per recorded AAA result (${cards.length})`);
  // 15-point (AAB) achievers: their own section after the AAA sessions; never mixed into AAA or the homepage
  const aab = recs.filter((x) => x.grade === 'AAB' && x.kind === 'student-portrait');
  const aabInfo = await h.evaluate(() => {
    const sec = document.querySelector('[data-grade-section="AAB"]');
    if (!sec) return null;
    const sessions = [...document.querySelectorAll('[data-session]')];
    const after = sessions.every((x) => x.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING);
    const before = !!(sec.compareDocumentPosition(document.querySelector('.hhow')) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { title: sec.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), after, before, cards: [...sec.querySelectorAll('[data-achiever]')].map((e) => ({ id: e.dataset.achiever, text: e.textContent, ribbon: e.querySelector('.ach__ribbon').textContent.trim() })) };
  });
  check(aabInfo && aabInfo.title === '15 Points (AAB) Achievers' && aabInfo.after && aabInfo.before, '/hall-of-excellence: "15 Points (AAB) Achievers" section sits beneath the AAA achievers');
  check(aabInfo && aabInfo.cards.length === aab.length && aabInfo.cards.every((c) => /AAB/.test(c.text) && c.ribbon === 'Two As, one B' && !/Straight As/.test(c.text)), `/hall-of-excellence: one card per AAB result, labelled AAB, never "Straight As" (${aabInfo?.cards.length})`);
  check(aab.filter((x) => x.consent.status === 'granted').every((x) => aabInfo?.cards.some((c) => c.id === x.id && c.text.includes(x.name) && c.text.includes(x.course))), '/hall-of-excellence: consented AAB achievers are named with their course');
  // 14-point achievers: announced as "14/16 Points" without grade letters; shown as announced, never with invented letters
  const fourteen = recs.filter((x) => x.kind === 'student-portrait' && /^14\s*\/\s*16\b/.test(x.reportedResult ?? ''));
  const f14 = await h.evaluate(() => {
    const sec = document.querySelector('[data-grade-section="14"]');
    if (!sec) return null;
    const aabSec = document.querySelector('[data-grade-section="AAB"]');
    return { title: sec.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), afterAab: !aabSec || !!(aabSec.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING), cards: [...sec.querySelectorAll('[data-achiever]')].map((e) => ({ id: e.dataset.achiever, text: e.textContent, big: e.querySelector('.ach__grade [aria-hidden]')?.textContent.trim(), sr: e.querySelector('.ach__grade .sr-only')?.textContent.trim(), ribbon: e.querySelector('.ach__ribbon').textContent.trim() })) };
  });
  check(fourteen.length === 0 || (f14 && f14.title === '14 Points Achievers' && f14.afterAab), '/hall-of-excellence: "14 Points Achievers" section sits beneath the AAB achievers');
  check(fourteen.length === 0 || (f14.cards.length === fourteen.length && f14.cards.every((c) => { const x = fourteen.find((y) => y.id === c.id); return x && c.big === '14/16' && c.sr.startsWith(x.reportedResult) && c.text.includes(x.name) && c.text.includes(x.course) && (x.grade ? c.ribbon === `Grades ${x.grade}` : c.ribbon === '14 of 16 points' && !/\b[A-E]{3}\b/.test(c.text)); })),
    `/hall-of-excellence: 14-point cards all show "14/16" as announced, with name, course and BIA's grade letters only where supplied (${f14?.cards.length ?? 0})`);
  // 13-point achievers: their own section beneath the 14-point section, shown as announced
  const thirteen = recs.filter((x) => x.kind === 'student-portrait' && /^13\s*\/\s*16\b/.test(x.reportedResult ?? ''));
  const f13 = await h.evaluate(() => {
    const sec = document.querySelector('[data-grade-section="13"]');
    if (!sec) return null;
    const above = document.querySelector('[data-grade-section="14"]');
    return { title: sec.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), after14: !above || !!(above.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING), cards: [...sec.querySelectorAll('[data-achiever]')].map((e) => ({ id: e.dataset.achiever, text: e.textContent, big: e.querySelector('.ach__grade [aria-hidden]')?.textContent.trim(), ribbon: e.querySelector('.ach__ribbon').textContent.trim() })) };
  });
  check(thirteen.length === 0 || (f13 && f13.title === '13 Points Achievers' && f13.after14 && f13.cards.length === thirteen.length && f13.cards.every((c) => { const x = thirteen.find((y) => y.id === c.id); return x && c.big === '13/16' && c.text.includes(x.name) && c.text.includes(x.course) && (x.grade ? c.ribbon === `Grades ${x.grade}` : c.ribbon === '13 of 16 points'); })),
    `/hall-of-excellence: "13 Points Achievers" section beneath the 14-point section, each card showing "13/16" as announced (${f13?.cards.length ?? 0})`);
  // 12-, 11- and 10-point achievers: their own sections, in descending order beneath the 13-point section
  for (const [pts, prev] of [['12', '13'], ['11', '12'], ['10', '11']]) {
    const want = recs.filter((x) => x.kind === 'student-portrait' && new RegExp(`^${pts}\\s*/\\s*16\\b`).test(x.reportedResult ?? ''));
    const sec = await h.evaluate(([pts, prev]) => {
      const s = document.querySelector(`[data-grade-section="${pts}"]`);
      if (!s) return null;
      const above = document.querySelector(`[data-grade-section="${prev}"]`);
      const before = !!(s.compareDocumentPosition(document.querySelector('.hhow')) & Node.DOCUMENT_POSITION_FOLLOWING);
      return { title: s.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), afterPrev: !above || !!(above.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING), before, cards: [...s.querySelectorAll('[data-achiever]')].map((e) => ({ id: e.dataset.achiever, text: e.textContent, big: e.querySelector('.ach__grade [aria-hidden]')?.textContent.trim(), ribbon: e.querySelector('.ach__ribbon').textContent.trim(), img: !!e.querySelector('img') })) };
    }, [pts, prev]);
    check(want.length === 0 || (sec && sec.title === `${pts} Points Achievers` && sec.afterPrev && sec.before && sec.cards.length === want.length && sec.cards.every((c) => { const x = want.find((y) => y.id === c.id); return x && c.big === `${pts}/16` && c.text.includes(x.name) && c.text.includes(x.course) && c.text.includes(x.university) && c.img && (x.grade ? c.ribbon === `Grades ${x.grade}` : c.ribbon === `${pts} of 16 points` && !/\b[A-E]{3}\b/.test(c.text)); })),
      `/hall-of-excellence: "${pts} Points Achievers" section beneath the ${prev}-point section, each card with photo, name, course, university and "${pts}/16" as announced (${sec?.cards.length ?? 0})`);
  }
  const ids = await h.locator('[data-achiever]').evaluateAll((els) => els.map((e) => e.dataset.achiever));
  check(ids.length === new Set(ids).size, `/hall-of-excellence: no student appears twice (${ids.length} cards)`);
  const withOriginal = recs.find((x) => x.consent.status === 'granted' && x.publishedOriginal);
  if (withOriginal) {
    const srcs = await h.locator(`[data-achiever="${withOriginal.id}"]`).evaluate((e) => ({ card: e.querySelector('[data-ach-track] img').getAttribute('src'), viewer: e.querySelector('[data-ach-viewer] img').getAttribute('src') }));
    check(srcs.card.includes(withOriginal.publishedImage.replace(/\.jpg$/, '')) && srcs.viewer.includes(withOriginal.publishedOriginal.replace(/\.jpg$/, '')), '/hall-of-excellence: cards use the web-ready crop; the full-screen viewer uses the original photograph');
  }
  const sessions = await h.locator('[data-session]').evaluateAll((els) => els.map((e) => e.dataset.session));
  const known = [...new Set(aaa.map((r) => r.session).filter(Boolean))].sort().reverse();
  check(JSON.stringify(sessions.filter((x) => x !== 'unconfirmed')) === JSON.stringify(known) && (aaa.some((r) => !r.session) ? sessions.at(-1) === 'unconfirmed' : true), `/hall-of-excellence: grouped by session, newest first, unconfirmed last (${sessions.join(', ')})`);
  check(!(await h.content()).match(/20XX|Placeholder|data-placeholder-section/), '/hall-of-excellence: no placeholder content in a production build');
  const r = await h.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
  check(r.sw <= r.vw, '/hall-of-excellence 390px: no horizontal overflow');
  await h.addScriptTag({ content: axeSource });
  const v = await h.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id));
  check(v.length === 0, `/hall-of-excellence: no serious/critical accessibility violations ${v.join(', ')}`);

  // Photo galleries: every consented photograph, primary first; swipe, counter and full-screen viewer
  const expected = recs.filter((x) => (['AAA', 'AAB'].includes(x.grade) || /^1[0-4]\s*\/\s*16\b/.test(x.reportedResult ?? '')) && x.kind === 'student-portrait' && x.consent.status === 'granted' && x.publishedImage).map((x) => ({ id: x.id, n: 1 + (x.gallery ?? []).length }));
  const galleries = await h.locator('[data-achiever]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.achiever, slides: e.querySelectorAll('[data-ach-track] [data-ach-open]').length, viewer: e.querySelectorAll('[data-ach-viewer] img').length, count: e.querySelector('.ach__count')?.textContent.trim() ?? null })));
  check(expected.every((x) => { const g = galleries.find((c) => c.id === x.id); return g && g.slides === x.n && g.viewer === x.n && (x.n > 1 ? g.count === `1 / ${x.n}` : g.count === null); }) && galleries.filter((g) => g.slides).length === expected.length,
    `/hall-of-excellence: each named achiever shows all of their photographs (${expected.filter((x) => x.n > 1).map((x) => `${x.id}: ${x.n}`).join(', ')})`);
  const multi = expected.find((x) => x.n > 1);
  if (multi) {
    const card = h.locator(`[data-achiever="${multi.id}"]`);
    await card.scrollIntoViewIfNeeded();
    const track = card.locator('[data-ach-track]');
    await track.evaluate((t) => t.scrollTo({ left: t.clientWidth, behavior: 'instant' }));
    await h.waitForTimeout(200);
    const swiped = await card.evaluate((c) => ({ count: c.querySelector('[data-ach-index]').textContent, img: (() => { const i = c.querySelectorAll('[data-ach-track] img')[1]; return i.complete && i.naturalWidth > 0; })() }));
    await h.waitForFunction((id) => { const i = document.querySelectorAll(`[data-achiever="${id}"] [data-ach-track] img`)[1]; return i.complete && i.naturalWidth > 0; }, multi.id, { timeout: 10000 }).catch(() => {});
    check(swiped.count === '2', `/hall-of-excellence mobile: swiping a card moves its counter to 2 / ${multi.n}`);
    await track.evaluate((t) => t.scrollTo({ left: 0, behavior: 'instant' }));
    await card.locator('[data-ach-open]').first().click();
    const dlg = card.locator('[data-ach-viewer]');
    await h.waitForFunction((id) => { const i = document.querySelector(`[data-achiever="${id}"] [data-ach-viewer] img`); return i.complete && i.naturalWidth > 0; }, multi.id, { timeout: 10000 }).catch(() => {});
    const opened = await dlg.evaluate((d) => { const r = d.getBoundingClientRect(); const i = d.querySelector('img'); return { open: d.open, full: r.width >= innerWidth - 1 && r.height >= innerHeight - 1, loaded: i.complete && i.naturalWidth > 0, count: d.querySelector('[data-achv-count]').textContent, sw: document.documentElement.scrollWidth <= innerWidth }; });
    check(opened.open && opened.full && opened.loaded && opened.count === `1 / ${multi.n}` && opened.sw, '/hall-of-excellence mobile: tapping a photo opens it full screen with a counter');
    await h.addScriptTag({ content: axeSource });
    const vd = await h.evaluate(async () => (await window.axe.run(document.querySelector('[data-ach-viewer][open]'), { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id));
    check(vd.length === 0, `/hall-of-excellence: full-screen viewer has no serious/critical accessibility violations ${vd.join(', ')}`);
    await h.keyboard.press('ArrowRight');
    await h.waitForTimeout(300);
    await h.waitForFunction((id) => { const i = document.querySelectorAll(`[data-achiever="${id}"] [data-ach-viewer] img`)[1]; return i.complete && i.naturalWidth > 0; }, multi.id, { timeout: 10000 }).catch(() => {});
    const next = await dlg.evaluate((d) => ({ count: d.querySelector('[data-achv-count]').textContent, img: (() => { const i = d.querySelectorAll('img')[1]; return i.complete && i.naturalWidth > 0; })() }));
    check(next.count === `2 / ${multi.n}` && next.img, '/hall-of-excellence: arrow keys move through photographs in the viewer');
    await h.keyboard.press('Escape');
    await h.waitForTimeout(300);
    check(!(await dlg.evaluate((d) => d.open)) && (await card.evaluate((c) => c.querySelector('[data-ach-index]').textContent)) === '2', '/hall-of-excellence: Escape closes the viewer and the card shows the last photo viewed');
  }
  await h.close();

  // Desktop: hover arrows step through a card's photographs
  if (multi) {
    const dsk = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await dsk.goto(HALL, { waitUntil: 'networkidle' });
    const card = dsk.locator(`[data-achiever="${multi.id}"]`);
    await card.scrollIntoViewIfNeeded();
    await card.locator('.ach__photo').hover();
    await card.locator('.ach__nav--next').click();
    await dsk.waitForTimeout(300);
    check((await card.evaluate((c) => c.querySelector('[data-ach-index]').textContent)) === '2', '/hall-of-excellence desktop: the next arrow shows the second photograph');
    await card.locator('[data-ach-open]').nth(1).click();
    const d = await card.locator('[data-ach-viewer]').evaluate((x) => ({ open: x.open, count: x.querySelector('[data-achv-count]').textContent }));
    check(d.open && d.count === `2 / ${multi.n}`, '/hall-of-excellence desktop: the viewer opens on the photograph that was clicked');
    const ov = await dsk.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    check(ov, '/hall-of-excellence 1440px: no horizontal overflow');
    await dsk.close();
  }

  // Privacy: no unconsented name or photo anywhere; no placeholders in production
  const dist = new URL('../dist/', import.meta.url).pathname;
  const all = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : all.push(join(d, f))));
  walk(dist);
  const html = all.filter((f) => f.endsWith('.html')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const pendingNames = aaa.filter((x) => x.consent.status !== 'granted').map((x) => x.name).filter(Boolean);
  check(!pendingNames.some((n) => html.includes(n)), `privacy: no unconsented AAA achiever is named (${pendingNames.length} withheld)`);
  {
    // Extra photographs are appended to the student's existing record: never a second record, never a replaced portrait
    const pub = new URL('../src/assets/achievements/published/', import.meta.url).pathname;
    const withGallery = recs.filter((x) => (x.gallery ?? []).length);
    check(withGallery.every((x) => x.publishedImage && x.gallery.every((g) => readdirSync(pub).includes(g.file) && g.file !== x.publishedImage)), `records: gallery photos sit beside each student's original portrait (${withGallery.map((x) => x.id).join(', ')})`);
    const kept = { 'v1-019': ['v1-019-boma-2026-10.jpg', 'Eka Emmanuel'], 'v1-026': ['v1-026-boma-2026-10.jpg', 'Amodu Rofiat Oluwabusayomi'], 'v1-037': ['v1-037-boma-2026-10.jpg', 'O.S Ayo Yusuf Jomiloju'], 'boma-2026-ayeni-tenioluwa': ['boma-2026-ayeni-tenioluwa-boma-2026-10.jpg', 'Ayeni Tenioluwa Oluwasekemi'] };
    check(Object.entries(kept).every(([id, [img, name]]) => { const x = recs.find((y) => y.id === id); return x && x.publishedImage === img && x.name === name && x.grade === 'AAA' && x.points == null; }) && new Set(recs.map((x) => x.name).filter(Boolean)).size === recs.filter((x) => x.name).length,
      'records: original portraits, names and grades kept; points still unconfirmed; no duplicate student records');
  }
  check(!/data-placeholder-section|ach--placeholder|tst--placeholder|Awaiting a verified record/.test(html), 'production build contains no layout placeholders');
  const pageSrc = ['index.astro', 'hall-of-excellence.astro', 'success-stories.astro'].map((f) => readFileSync(new URL(`../src/pages/${f}`, import.meta.url), 'utf8')).join('\n');
  check(!/<(AchieverCard|TestimonialCard)[^>]*placeholder/.test(pageSrc), 'Hall and testimonials render only genuine records — no placeholder cards, even on preview');
  const tst = JSON.parse(readFileSync(new URL('../content/testimonials/testimonials.json', import.meta.url), 'utf8')).records;
  const shown = tst.filter((t) => t.consent.status === 'granted' && (t.consent.allow ?? ['name', 'photo', 'result']).includes('quote'));
  check((await (async () => { const p = await browser.newPage(); await p.goto(BASE); const n = await p.locator('[data-testimonial]').count(); await p.close(); return n; })()) === Math.min(3, shown.length), `homepage: shows only consented testimonials (${shown.length} of ${tst.length})`);

  // V1 archive catalogue: every testii/slider/scroll file recorded and recoverable
  const cat = JSON.parse(readFileSync(new URL('../content/v1-archive/catalogue.json', import.meta.url), 'utf8'));
  check(cat.count.testii === 43 && cat.count.slider === 16 && cat.count.scroll === 32 && cat.items.every((i) => /^[0-9a-f]{64}$/.test(i.sha256)), 'V1 archive: 91 testimonial assets catalogued with SHA-256');
  check(cat.items.filter((i) => i.folder === 'testii').every((i) => recs.some((r) => r.id === i.recordId)), 'V1 archive: every testii file is linked to an achievement record');
  check(!all.some((f) => /testii|scroll\/|slider\/|v1-archive/.test(f)), 'V1 archive images are not published in the build');
}

// 14b. /cbt-practice — promotes BIA's CBT app (biacbtapp.com.ng); links out, never embeds
{
  for (const [w, label] of [[390, 'mobile'], [1440, 'desktop']]) {
    const c = await browser.newPage({ viewport: { width: w, height: 900 }, isMobile: w < 800, reducedMotion: 'reduce' });
    const res = await c.goto(new URL('cbt-practice', BASE).href, { waitUntil: 'networkidle' });
    const info = await c.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.content ?? '',
      h1: document.querySelectorAll('h1').length,
      starts: [...document.querySelectorAll('main a')].filter((a) => a.getAttribute('href') === 'https://biacbtapp.com.ng' && /Start practising/.test(a.textContent) && a.target === '_blank' && /noopener/.test(a.rel)).length,
      internal: ['/guides/jupeb-past-questions', '/timetable', '/hall-of-excellence'].every((h) => document.querySelector(`main a[href^="${h}"]`)),
      iframes: document.querySelectorAll('iframe').length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    check(res.status() === 200 && /JUPEB & JAMB Practice Questions/.test(info.title) && /instant grading/.test(info.desc) && info.h1 === 1, `/cbt-practice ${label}: SEO title, description and one h1`);
    check(info.starts >= 2 && info.internal && info.iframes === 0, `/cbt-practice ${label}: Start practising buttons open biacbtapp.com.ng in a new tab; internal links; no embedded app`);
    check(!info.overflow, `/cbt-practice ${label}: no horizontal overflow`);
    if (w === 390) {
      await c.addScriptTag({ content: axeSource });
      const v = await c.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id));
      check(v.length === 0, `/cbt-practice: no serious/critical accessibility violations ${v.join(', ')}`);
    }
    await c.close();
  }
  const hp = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: 'reduce' });
  await hp.goto(BASE, { waitUntil: 'networkidle' });
  const promo = await hp.evaluate(() => ({ start: !!document.querySelector('#cbt a[href="https://biacbtapp.com.ng"]'), more: !!document.querySelector('#cbt a[href="/cbt-practice"]'), beforeFaq: !!(document.querySelector('#cbt').compareDocumentPosition(document.getElementById('faq')) & Node.DOCUMENT_POSITION_FOLLOWING) }));
  check(promo.start && promo.more && promo.beforeFaq, 'homepage: CBT practice promo (Start practising + How it works) sits before the FAQ');
  await hp.close();
}

// 15. /team — staff directory from BIA's official role documents
{
  const team = JSON.parse(readFileSync(new URL('../content/team/team.json', import.meta.url), 'utf8')).people;
  const t = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const res = await t.goto(new URL('team', BASE).href, { waitUntil: 'networkidle' });
  for (const img of await t.locator('.tcard__avatar img').all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((i) => i.complete || new Promise((r) => i.addEventListener('load', r, { once: true })));
  }
  const cards = await t.locator('[data-member]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.member, text: e.textContent, open: !!e.querySelector('details')?.open, imgs: e.querySelectorAll('img').length, photoOk: [...e.querySelectorAll('.tcard__avatar img')].every((i) => i.complete && i.naturalWidth > 0 && i.alt === `Portrait of ${e.querySelector('h3').textContent.trim()}` && Math.round(i.getBoundingClientRect().width) === 68 && Math.round(i.getBoundingClientRect().height) === 68), initials: e.querySelector('.tcard__avatar:not(.tcard__avatar--photo)')?.textContent.trim() ?? null, tel: e.querySelectorAll('a[href^="tel:"], a[href^="mailto:"]').length, items: e.querySelectorAll('details li').length })));
  check(res.status() === 200 && team.length === 16 && cards.length === 16, `/team: all ${cards.length} staff profiles shown`);
  {
    const { readdirSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const all = [];
    const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : all.push(join(d, f))));
    walk(new URL('../dist/', import.meta.url).pathname);
    const html = all.filter((f) => f.endsWith('.html')).map((f) => readFileSync(f, 'utf8')).join('\n').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    check(!/Temiloluwa/i.test(html), 'site: the former receptionist is not listed anywhere');
    check(/Olukoga Sunday Oluwemimo \(Sir Holly\) Co-Founder and Chief Operating Officer \(COO\)/.test(html) && !/Sir Holly and the (Chief Operating Officer|COO)/.test(html) && !/Admissions Sir Holly|Sir Holly Admissions/.test(html), 'site: Sir Holly is shown as Co-Founder and COO everywhere; no outdated title remains');
    check(/Busari Muideen Oyebamiji \(Hon\. Dr\. Boma\) Founder and Chief Executive Officer \(CEO\)/.test(html) && /does not refer to an earned doctorate or a public office/.test(html), 'site: Hon. Dr. Boma is shown as Founder and CEO, with the brand-identity note');
  }
  check(team.every((p) => { const c = cards.find((x) => x.id === p.id); return c && c.text.includes(p.name) && c.text.includes(p.title) && c.items === p.sections.reduce((n, s) => n + s.items.length, 0); }), '/team: every profile shows its full name, official position and every documented responsibility');
  const withPhoto = ['busari-muideen-oyebamiji', 'olukoga-sunday-oluwemimo', 'ibitoye-esther', 'abolade-victor', 'divine-igbokwe', 'grace-damaris-igbani', 'jomiloju-samuel-ayo-yusuf', 'caleb-aghedo', 'adenusi-gloria', 'williams-favour-ogunbayo', 'achief-halimat-anuoluwapo', 'ighofimoni-gabriel-oghenekevwe', 'nwokwe-onyedikachi'];
  check(cards.every((c) => !c.open && c.tel === 0), '/team: responsibilities start collapsed; no invented contact details');
  check(cards.every((c) => (withPhoto.includes(c.id) ? c.imgs === 1 && !c.initials : c.imgs === 0 && /^[A-Z]{2}$/.test(c.initials ?? ''))), '/team: portraits only on the thirteen matched profiles; initials for everyone else');
  { const av = cards.find((c) => c.id === 'abolade-victor'); check(av && av.text.includes('Academic Director') && av.items === 20 && av.imgs === 1, '/team: Academic Director profile shows his photo, title and all 20 official responsibilities'); }
  check(cards.every((c) => c.photoOk), '/team: every portrait loads, is a 68px circle crop and has its name as alt text');
  await t.locator('[data-member] summary').first().click();
  check(await t.locator('[data-member] details').first().evaluate((d) => d.open), '/team: a profile expands to show its responsibilities');
  const r = await t.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
  check(r.sw <= r.vw, '/team 390px: no horizontal overflow');
  await t.addScriptTag({ content: axeSource });
  const v = await t.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id));
  check(v.length === 0, `/team: no serious/critical accessibility violations ${v.join(', ')}`);
  // Sticky department bar: follows the auto-hiding header (no gap above it) and never hides a heading after a tap
  for (const path of ['team', 'hall-of-excellence']) {
    const q = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    await q.goto(new URL(path, BASE).href, { waitUntil: 'networkidle' });
    const bar = path === 'team' ? '.tnav' : '.hnav';
    if (!(await q.locator(bar).count())) { await q.close(); continue; }
    const geo = () => q.evaluate((sel) => { const h = document.querySelector('header.header').getBoundingClientRect(); const n = document.querySelector(sel).getBoundingClientRect(); return { hBottom: Math.round(h.bottom), nTop: Math.round(n.top), nBottom: Math.round(n.bottom) }; }, bar);
    await q.mouse.wheel(0, 1600); await q.waitForTimeout(900);
    const down = await geo();
    await q.mouse.wheel(0, -200); await q.waitForTimeout(900);
    const up = await geo();
    check(down.hBottom <= 0 && Math.abs(down.nTop) <= 1 && Math.abs(up.nTop - up.hBottom) <= 1, `/${path} mobile: department bar sits flush under the header, and at the top when the header hides (down ${down.nTop}px, up ${up.nTop}px vs header ${up.hBottom}px)`);
    const links = await q.locator(`${bar} a`).evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    const hidden = [];
    for (const href of links) {
      await q.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await q.waitForTimeout(300);
      await q.locator(`${bar} a[href="${href}"]`).click(); await q.waitForTimeout(1600);
      const r = await q.evaluate(([sel, id]) => { const h = document.querySelector(`${id} h2`).getBoundingClientRect(); const n = document.querySelector(sel).getBoundingClientRect(); const hd = document.querySelector('header.header').getBoundingClientRect(); return { headTop: h.top, covered: h.top < Math.max(n.bottom, hd.bottom) - 1, visible: h.bottom < innerHeight }; }, [bar, href]);
      if (r.covered || !r.visible) hidden.push(`${href}@${Math.round(r.headTop)}`);
    }
    check(hidden.length === 0, `/${path} mobile: tapping each section link shows its heading below the bar (${links.length} links) ${hidden.join(' ')}`);
    await q.close();
  }
  await t.goto(BASE, { waitUntil: 'domcontentloaded' });
  check((await t.locator('header a[href="/team"], #mobile-menu a[href="/team"]').count()) >= 1 && (await t.locator('footer a[href="/team"]').count()) >= 1 && (await t.locator('#founder a[href="/team"], main a[href="/team"]').count()) >= 1, '/team linked from navigation, footer and the homepage founder section');
  await t.close();
}

// 11. AdSense readiness: policy pages, one canonical URL per page, sitemap coverage, no ad code while ads are off
{
  const { readdirSync, statSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');
  const dist = new URL('../dist/', import.meta.url).pathname;
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const htmlFiles = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.html') && htmlFiles.push(join(d, f))));
  walk(dist);
  const pageUrl = (f) => {
    const rel = f.slice(dist.length).replace(/index\.html$/, '').replace(/\/$/, '');
    return 'https://biajupeb.com.ng/' + rel;
  };
  const indexable = htmlFiles.filter((f) => !/noindex/.test(readFileSync(f, 'utf8')));
  const missing = indexable.map(pageUrl).filter((u) => !locs.includes(u));
  check(missing.length === 0, `every indexable page is in sitemap.xml ${missing.join(' ')}`);
  const badCanon = indexable
    .map((f) => [pageUrl(f), readFileSync(f, 'utf8').match(/<link rel="canonical" href="([^"]+)"/)?.[1]])
    .filter(([u, c]) => u !== c);
  check(badCanon.length === 0, `canonical URL matches the sitemap URL on every page (no trailing slash) ${badCanon.map((p) => p.join(' ≠ ')).join(' | ')}`);
  const unbuilt = locs.filter((u) => !indexable.map(pageUrl).includes(u));
  check(unbuilt.length === 0, `every sitemap URL is a built, indexable page ${unbuilt.join(' ')}`);

  const legal = ['/about', '/privacy', '/cookies', '/terms'];
  const noFooterLinks = indexable.filter((f) => {
    const s = readFileSync(f, 'utf8');
    const footer = s.slice(s.indexOf('<footer'));
    return !['/privacy', '/cookies', '/terms', '/about'].every((h) => footer.includes(`href="${h}"`));
  });
  check(noFooterLinks.length === 0, `About, Privacy, Cookie and Terms pages linked from every page's footer ${noFooterLinks.length} missing`);

  const privacy = readFileSync(join(dist, 'privacy/index.html'), 'utf8');
  check(
    /Third-party vendors, including Google, use cookies to serve ads/.test(privacy) &&
      /Google’s use of advertising cookies enables it and its partners/.test(privacy) &&
      privacy.includes('https://www.google.com/settings/ads') &&
      privacy.includes('https://policies.google.com/technologies/partner-sites') &&
      /Nigeria Data Protection Act 2023/.test(privacy),
    'privacy policy carries Google’s required AdSense disclosures and NDPA 2023 rights',
  );

  const adsEnabled = /client:\s*'ca-pub-\d{16}'/.test(readFileSync(new URL('../src/data/ads.ts', import.meta.url), 'utf8'));
  if (adsEnabled) {
    const pub = readFileSync(new URL('../src/data/ads.ts', import.meta.url), 'utf8').match(/client:\s*'(ca-pub-\d{16})'/)[1];
    const adsTxt = existsSync(join(dist, 'ads.txt')) ? readFileSync(join(dist, 'ads.txt'), 'utf8') : '';
    const indexable404 = readFileSync(join(dist, '404.html'), 'utf8');
    const missing = indexable.filter((f) => {
      const s = readFileSync(f, 'utf8');
      return !s.includes(`adsbygoogle.js?client=${pub}`) || !s.includes(`<meta name="google-adsense-account" content="${pub}"`);
    });
    check(
      adsTxt.trim() === `google.com, ${pub.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0` && missing.length === 0 && !/adsbygoogle|google-adsense-account/.test(indexable404),
      `ads switched on: ads.txt, AdSense script and verification tag on every indexable page, none on the 404 ${missing.length} missing`,
    );
  }
  if (!adsEnabled) {
    const withAds = htmlFiles.filter((f) => /adsbygoogle|googlesyndication|google-adsense-account/.test(readFileSync(f, 'utf8')));
    check(withAds.length === 0 && !existsSync(join(dist, 'ads.txt')), 'ads switched off: no ad script, slots, verification tag or ads.txt in the build');
  }

  // Official email (confirmed by BIA): published consistently; the PA-card misspelling never appears
  const EMAIL = 'bomasintellectualacademy@gmail.com';
  const allText = htmlFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
  const home = readFileSync(join(dist, 'index.html'), 'utf8');
  const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  check(
    ld.email === EMAIL &&
      ['contact/index.html', 'privacy/index.html', 'terms/index.html', 'index.html'].every((f) => readFileSync(join(dist, f), 'utf8').includes(`mailto:${EMAIL}`)) &&
      !/bomaintellectualacademy@/i.test(allText),
    'official email in structured data, footer, contact and policy pages; misspelling absent',
  );
  check(!/written (consent|permission)\b(?! from)/i.test(allText.replace(/without our written permission/g, '')), 'no unverified "written consent" claims about students');

  // Guides: substantial, distinct, with FAQs; gated instalment amounts never shown
  const guideFiles = readdirSync(join(dist, 'guides')).filter((d) => statSync(join(dist, 'guides', d)).isDirectory());
  const thin = [];
  for (const slug of guideFiles) {
    const s = readFileSync(join(dist, 'guides', slug, 'index.html'), 'utf8');
    const prose = s.match(/<div class="prose"[^>]*>([\s\S]*?)<aside/)?.[1] ?? '';
    const words = prose.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    const ok = words >= 400 && /Frequently asked questions/.test(prose) && /<time datetime="\d{4}-\d{2}-\d{2}"/.test(s) && /href='\/(guides|fees|timetable|cbt-practice)/.test(prose) && !/₦(200,000|287,000|400,000)/.test(prose);
    if (!ok) thin.push(`${slug} (${words} words)`);
  }
  // Search & sharing: every indexable page has a 1200×630 share image and only valid JSON-LD
  {
    const bad = [];
    for (const f of indexable) {
      const s = readFileSync(f, 'utf8');
      const og = s.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      if (!og || !og.startsWith('https://biajupeb.com.ng/') || !existsSync(join(dist, new URL(og).pathname))) bad.push(`${pageUrl(f)} og:image`);
      for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        try { const j = JSON.parse(m[1]); if (!j['@type']) bad.push(`${pageUrl(f)} ld no @type`); } catch { bad.push(`${pageUrl(f)} invalid JSON-LD`); }
      }
    }
    const homeTypes = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])['@type']);
    const guideLd = readFileSync(join(dist, 'guides/jupeb-guide/index.html'), 'utf8');
    check(
      bad.length === 0 && ['EducationalOrganization', 'WebSite', 'Course', 'EducationEvent', 'FAQPage'].every((t) => homeTypes.includes(t)) && /"@type":"Article"/.test(guideLd) && /"@type":"BreadcrumbList"/.test(guideLd),
      `search: share images on every page; valid JSON-LD (organisation, website, course, event, FAQ, articles, breadcrumbs) ${bad.slice(0, 4).join(' | ')}`,
    );
  }
  // Services and new schedules: on the homepage, linked, nothing invented
  {
    const svc = readFileSync(join(dist, 'services/index.html'), 'utf8');
    const tt = readFileSync(join(dist, 'timetable/index.html'), 'utf8');
    const ok =
      ['id="private-classes"', 'id="jamb"', 'id="sat"', 'id="igcse"', 'id="study-abroad"', 'id="past-questions"', 'id="accommodation"'].every((s) => svc.includes(s)) &&
      (svc.match(/class="scores__n num/g) ?? []).length === 18 &&
      /International registration/.test(svc) &&
      ['₦50,000', '₦20,000', '₦5,000', '₦150,000'].every((p) => svc.includes(p)) &&
      /id="lecture-banks"/.test(svc) &&
      /id="utme-free"/.test(svc) &&
      ['/services#jamb', '/services#sat', '/services#igcse', '/services#study-abroad', '/services#past-questions', '/services#accommodation'].every((h) => home.includes(`href="${h}"`)) &&
      /id="panel-weekend"/.test(tt) && /id="panel-online"/.test(tt) && /13 December 2026/.test(tt);
    check(ok, 'services page (JAMB, SAT registration, IGCSE & A-Level, study abroad, past questions, accommodation) linked from the homepage; weekend & online timetables; only BIA’s published UTME prices');
  }
  // 2025/2026 results announcement: on the Hall page, linked from the homepage, BIA's wording, 60 students
  {
    const hall = readFileSync(join(dist, 'hall-of-excellence/index.html'), 'utf8');
    const sec = hall.match(/<section[^>]*id="results-2025-2026"[\s\S]*?<\/section>\s*(?=<nav|<div class="hbody")/)?.[0] ?? '';
    const rows = (sec.match(/class="ra__name"/g) ?? []).length;
    check(
      rows === 60 &&
        /154 out of 157 BIA JUPEB students met the cut-off for 200 Level admission consideration, subject to university requirements/.test(sec.replace(/<!--.*?-->/g, '').replace(/\s+/g, ' ')) &&
        sec.includes('https://www.tiktok.com/@bomaacademylimited/photo/7710724799684709652') &&
        !/tiktok\.com\/embed|embed\.js/.test(hall) &&
        home.includes('/hall-of-excellence#results-2025-2026') &&
        /Sodolamu Comfort<\/span>/.test(sec.split(/<h3[^>]*>\s*<span[^>]*>14</)[0].split(/<h3[^>]*>\s*<span[^>]*>15</)[1] ?? ''),
      `2025/2026 results: 60 students on the Hall page with BIA's wording, TikTok linked (not embedded), homepage link, Sodolamu at 15 (${rows} rows)`,
    );
  }
  // Grading: explained consistently (out of 16, grade points + 1) without touching published results
  {
    const ug = readFileSync(join(dist, 'guides/jupeb-unilag-admission/index.html'), 'utf8');
    const rows = [...ug.matchAll(/<th scope="row"[^>]*>([A-E]{3})<\/th><td[^>]*>[^<]*<\/td><td[^>]*>(\d+)<\/td>/g)];
    const pts = { A: 5, B: 4, C: 3, D: 2, E: 1 };
    const okRows = rows.length >= 4 && rows.every(([, g, t]) => [...g].reduce((s, c) => s + pts[c], 0) + 1 === Number(t));
    check(okRows && /out of <strong>16 points<\/strong>/.test(ug) && /Results are announced out of 16 points/.test(home), 'grading explained consistently: results out of 16 = grade points + 1 (guide table and homepage FAQ)');
    const withSources = guideFiles.filter((slug) => /<h2[^>]*>Sources<\/h2>/.test(readFileSync(join(dist, 'guides', slug, 'index.html'), 'utf8')));
    check(withSources.length === 6, 'every guide lists its sources (BIA documents, external sources where used)');
  }
  check(guideFiles.length === 6 && thin.length === 0, `all 6 guides are substantial (≥400 words), dated, with FAQs and internal links, and show no gated amounts ${thin.join(', ')}`);
  {
    const gp = await browser.newPage({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const wide = [];
    for (const slug of guideFiles) {
      await gp.goto(new URL(`guides/${slug}`, BASE).href, { waitUntil: 'domcontentloaded' });
      const sw = await gp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (sw > 0) wide.push(slug);
    }
    check(wide.length === 0, `guides fit a 320px screen (tables scroll inside their box) ${wide.join(' ')}`);
    await gp.close();
  }

  for (const path of legal) {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const res = await page.goto(new URL(path.slice(1), BASE).href, { waitUntil: 'networkidle' });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.addScriptTag({ content: axeSource });
    const v = await page.evaluate(async () =>
      (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => x.id),
    );
    check(res.status() === 200 && sw <= 0 && v.length === 0, `${path}: loads, fits 320px, no serious accessibility issues ${v.join(', ')}`);
    await page.close();
  }
}

await browser.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
