/**
 * Portfolio smoke / E2E: real Chromium, 104 facts, i18n, responsive navigation,
 * no broken local links, and desktop/mobile render snapshots.
 * Requires: npx playwright install chromium; npm run build:resume
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageURL = pathToFileURL(path.join(root, 'index.html')).href;
const outDir = path.join(root, 'artifacts', 'portfolio');
fs.mkdirSync(outDir, { recursive: true });

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const resume = JSON.parse(fs.readFileSync(path.join(root, 'data/resume.json'), 'utf8'));
assert.equal(resume.experience[0].title.zh, 'AI 數據工程師');
assert.equal(resume.experience[1].end, '2026/09');
assert.equal(resume.experience[0].end.zh, '2026/12');
assert.equal(resume.profile.title.en, 'Machine Vision & Applied Engineering');
assert.ok(resume.projects.some(project => project.name.en.includes('Anime4K')));
assert.ok(resume.projects.some(project => project.name.en === 'PackingAutoRecorder'));
const anime4kProject = resume.projects.find(project => project.name.en.includes('Anime4K'));
const packingRecorderProject = resume.projects.find(project => project.name.en === 'PackingAutoRecorder');
assert.ok(anime4kProject.stack.includes('C#') && anime4kProject.stack.includes('.NET 9'),
  'C# / .NET 9 should remain attributed to Anime4K');
assert.ok(packingRecorderProject.stack.includes('Python') && packingRecorderProject.stack.includes('C++ / DirectShow'),
  'PackingAutoRecorder must be represented as Python + C++ / DirectShow');
assert.ok(!packingRecorderProject.stack.includes('C#'),
  'C# must not be attributed to PackingAutoRecorder');
const packingRecorderCardStart = html.indexOf('<h3>PackingAutoRecorder</h3>');
const packingRecorderCardEnd = html.indexOf('</article>', packingRecorderCardStart);
const packingRecorderCard = html.slice(packingRecorderCardStart, packingRecorderCardEnd);
assert.ok(packingRecorderCard.includes('<span>Python</span>') &&
  packingRecorderCard.includes('<span>C++ / DirectShow</span>'),
  'Homepage PackingAutoRecorder card must show Python + C++ / DirectShow');
assert.ok(!packingRecorderCard.includes('<span>C#</span>'),
  'Homepage must not show C# as a PackingAutoRecorder technology');
assert.ok(!JSON.stringify(resume.projects).includes('AOI'), 'Unfinished AOI concept must not appear as a completed résumé project');
assert.ok(html.includes('9.2%') && html.includes('7%'));
assert.ok(!html.includes('2023/07 – 至今'));
assert.ok(html.includes('<body id="top">') && !html.includes('<header class="site-header" id="top">'), 'Return-to-top target must not be the sticky header');
assert.ok(html.includes('styles.css?v=20261225-portfolio-v2') &&
  html.includes('script.js?v=20261225-portfolio-v2'), 'New styles and scripts must bypass previously cached asset URLs');
assert.ok(!/id="motion-(replay|toggle|preference-note)"/.test(html),
  'Portfolio should never display developer-facing animation controls');
for (const snippet of [
  'TOWARD PHYSICAL AI', '從感知出發，', '走向智慧系統。',
  'Physical AI', 'Machine Vision &amp; Spatial Perception',
  'Surrogate Modeling &amp; Optimization', 'AI-native SDLC',
  '國立臺北科技大學 · 自動化科技碩士', '研究與演算法', '專案實作'
]) assert.ok(html.includes(snippet), 'Missing user-approved positioning copy: ' + snippet);
assert.ok(resume.profile.summary.zh.includes('Physical AI') && resume.profile.summary.zh.includes('空間感知'));
assert.ok(!/Physical AI 專家|Physical AI expert/i.test(resume.profile.summary.zh + resume.profile.summary.en),
  'Physical AI must be framed as a development direction, not a claimed specialization');


const portraitAsset = path.join(root, 'assets/joe-hsu-profile.webp');
assert.ok(fs.statSync(portraitAsset).size >= 65000, 'Portrait was overcompressed: expected at least 65 KB');
assert.equal((html.match(/class="career-entry"/g) || []).length, 3);
assert.ok(!html.includes('id="impact"') && !html.includes('id="approach"'), 'Duplicate page sections removed');
for (const token of ['−9.2%', '−7%']) {
  assert.equal(html.split(token).length - 1, 1, token + ' must appear once on the homepage');
}
for (const token of ['9.2%', '7%', '15%', '10%']) {
  assert.equal((JSON.stringify(resume).match(new RegExp('"' + token.replace('.', '\\.') + '"', 'g')) || []).length, 1, token + ' belongs only in résumé highlights');
}
assert.ok(!html.includes('github.com/ematchorganization/WMS_Center'), 'Never expose private WMS source URL in portfolio');
assert.ok(!(JSON.stringify(resume).includes('github.com/ematchorganization/WMS_Center')), 'Private WMS URL must not appear in resume PDF source');
assert.ok(html.includes('class="project-private-note"'), 'Ongoing software project should be marked without a public source link');
assert.ok(html.includes('Anime4K') && html.includes('Sobel') && html.includes('Unsharp Mask') && html.includes('LockBits'), 'Anime4K should demonstrate concrete image-processing algorithms');
assert.ok(html.includes('PackingAutoRecorder') && html.includes('Pilot validation'), 'PackingAutoRecorder should be presented as an ongoing engineering project');
assert.ok(html.includes('id="methodology"') && html.includes('Agentic Coding'), 'Engineering methodology section should be present');
for (const framework of ['development', 'quality', 'governance']) {
  assert.ok(html.includes('data-framework="' + framework + '"'), 'Missing AI-native framework: ' + framework);
}
assert.ok(html.includes('NEXT / ENTERPRISE-READY') && html.includes('非業界統一標準'), 'Distinguish project practice from enterprise-readiness goals');
assert.ok(!html.includes('PCB Hybrid AOI') && !html.includes('CommerceOS'), 'Unfinished or non-public projects must not appear as portfolio projects');

for (const href of ['resume.html', 'Joe_Hsu_Resume_ZH.pdf', 'Joe_Hsu_Resume_EN.pdf', 'styles.css', 'script.js', 'assets/joe-hsu-profile.webp']) {
  assert.ok(fs.existsSync(path.join(root, href)), 'Missing linked asset: ' + href);
}

const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  // The shared ChatGPT link accidentally included #case-study and skipped
  // the first-screen intro. Only that tracked homepage link is normalized.
  const trackedLanding = await browser.newPage({
    viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference'
  });
  await trackedLanding.goto(pageURL + '?utm_source=chatgpt.com#case-study', { waitUntil: 'domcontentloaded' });
  await trackedLanding.waitForTimeout(120);
  assert.equal(await trackedLanding.evaluate(() => location.hash), '',
    'ChatGPT-shared homepage link should discard accidental #case-study');
  assert.ok(await trackedLanding.evaluate(() => window.scrollY <= 2),
    'ChatGPT-shared link must start at hero, not the research case study');
  assert.ok(await trackedLanding.locator('#hero-title').isVisible(),
    'Engineering introduction must be visible at first load');
  const heroMotionStart = await trackedLanding.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).transform
  );
  await trackedLanding.waitForTimeout(300);
  const heroMotionEnd = await trackedLanding.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).transform
  );
  assert.notEqual(heroMotionStart, heroMotionEnd,
    'Hero should visibly move after opening the normalized desktop landing page');
  await trackedLanding.close();

  const directCase = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await directCase.goto(pageURL + '#case-study', { waitUntil: 'load' });
  await directCase.waitForFunction(() => window.scrollY > 350);
  assert.equal(await directCase.evaluate(() => location.hash), '#case-study',
    'Intentional direct deep links must still work');
  await directCase.close();

  // Desktop regression of PR #11: explicit motion preference must survive
  // removal of the UI buttons in PR #12, including on Windows reduced-motion.
  const reducedContext = await browser.newContext({
    viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce'
  });
  const reducedDesktop = await reducedContext.newPage();
  await reducedDesktop.goto(pageURL, { waitUntil: 'domcontentloaded' });
  assert.equal(await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).animationName), 'none',
    'New users must still respect the operating-system reduced-motion default');
  assert.equal(await reducedDesktop.locator('html').evaluate(el =>
    el.classList.contains('motion-opt-in')), false);

  await reducedDesktop.goto(pageURL + '?motion=on', { waitUntil: 'domcontentloaded' });
  assert.equal(await reducedDesktop.evaluate(() => localStorage.getItem('joe-portfolio-motion')), 'on');
  assert.equal(await reducedDesktop.locator('html').evaluate(el =>
    el.classList.contains('motion-opt-in')), true);
  await reducedDesktop.waitForFunction(() =>
    document.documentElement.classList.contains('motion-enabled') &&
    document.documentElement.classList.contains('motion-ready'));
  assert.equal(await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).animationName), 'opted-hero-arrive',
    'Explicit opt-in restores hero animation in desktop reduced-motion mode');
  assert.equal(await reducedDesktop.locator('.diagram-connector').first().evaluate(el =>
    getComputedStyle(el, '::before').animationName), 'opted-data-travel',
    'Explicit opt-in restores continuous research flow on desktop');
  const reducedStart = await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).transform);
  await reducedDesktop.waitForTimeout(280);
  const reducedEnd = await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).transform);
  assert.notEqual(reducedStart, reducedEnd,
    'Desktop motion opt-in should create measurable movement');

  // The legacy setting is remembered even after the activation URL is gone.
  await reducedDesktop.goto(pageURL, { waitUntil: 'domcontentloaded' });
  assert.equal(await reducedDesktop.locator('html').evaluate(el =>
    el.classList.contains('motion-opt-in')), true);
  assert.equal(await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).animationName), 'opted-hero-arrive',
    'Desktop motion must persist without keeping a URL parameter');

  await reducedDesktop.goto(pageURL + '?motion=off', { waitUntil: 'domcontentloaded' });
  assert.equal(await reducedDesktop.evaluate(() => localStorage.getItem('joe-portfolio-motion')), 'off');
  assert.equal(await reducedDesktop.locator('#hero-title').evaluate(el =>
    getComputedStyle(el).animationName), 'none',
    'User can revoke their site-specific motion choice');
  assert.equal(await reducedDesktop.locator('#motion-replay, #motion-toggle').count(), 0,
    'The old UI buttons remain removed');
  await reducedContext.close();

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', err => errors.push('desktop: ' + err.message));
  await desktop.goto(pageURL, { waitUntil: 'domcontentloaded' });
  await desktop.evaluate(() => document.fonts.ready);
  assert.match(await desktop.locator('#hero-title').innerText(), /從感知出發|From Perception/);
  // Motion should feel subtle on normal devices, without hiding page content.
  await desktop.waitForFunction(() => document.documentElement.classList.contains('motion-enabled'));
  assert.match(
    await desktop.locator('.hero h1').evaluate(el => getComputedStyle(el).animationName),
    /hero-arrive/,
    'Hero has a real CSS entrance animation'
  );
  assert.equal(await desktop.locator('.project-card.motion-reveal').count(), 2);
  assert.equal(await desktop.locator('.hero-headline-line').count(), 2);
  assert.equal(await desktop.locator('.hero-narrative p').count(), 1);
  assert.equal(await desktop.locator('.hero-capability').count(), 4);
  assert.match(await desktop.locator('#methodology-title').innerText(), /AI 原生軟體工程|AI-native Software Engineering/);
  assert.equal(await desktop.locator('#motion-replay, #motion-toggle, #motion-preference-note').count(), 0);
  assert.equal(await desktop.locator('.hero-buttons a').count(), 2);
  assert.equal(await desktop.locator('.hero-buttons a[href="#case-study"]').count(), 1);
  assert.equal(await desktop.locator('.hero-buttons a[href="#projects"]').count(), 1);
  const heroTitleFontSize = await desktop.locator('#hero-title').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(heroTitleFontSize <= 46, 'Heading must fit beside desktop portrait without awkward wrapping');

  const diagramFlow = await desktop.locator('.diagram-connector').first().evaluate(el =>
    getComputedStyle(el, '::before').animationName
  );
  assert.equal(diagramFlow, 'data-travel', 'Research diagram must show moving signal flow');
  const preScroll = await desktop.locator('.project-card').first().evaluate(el => ({
    opacity: Number(getComputedStyle(el).opacity),
    top: el.getBoundingClientRect().top,
    vh: window.innerHeight,
    visible: el.classList.contains('is-visible')
  }));
  if (preScroll.top > preScroll.vh * .92) {
    assert.ok(preScroll.opacity < 0.2,
      'Below-the-fold project should start hidden before reveal: ' + JSON.stringify(preScroll));
  }
  await desktop.locator('.project-card').first().scrollIntoViewIfNeeded();
  await desktop.waitForFunction(() => document.querySelector('.project-card')?.classList.contains('is-visible'));
  await desktop.waitForFunction(() => Number(getComputedStyle(document.querySelector('.project-card')).opacity) >= 0.98);
  assert.ok(await desktop.locator('.project-card').first().isVisible(), 'Revealed project remains readable');

  const htmlSource = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const internalLabel of ['HOW I CREATE VALUE', 'METHOD / 01—04', '沒有把研究模擬與正式導入混為一談', '職務名稱及期間依 2026 年']) {
    assert.ok(!htmlSource.includes(internalLabel), 'Internal-facing copy leaked into portfolio: ' + internalLabel);
  }
  assert.ok(htmlSource.includes('SIMULATION') && htmlSource.includes('−9.2%'), 'Research shows the simulated outcome');
  assert.ok(htmlSource.includes('FIELD VALIDATION') && htmlSource.includes('−7%'), 'Research shows the field-verified outcome');
  assert.match(await desktop.locator('#contact').innerText(), /機器視覺|machine vision/i);
  assert.equal(await desktop.locator('.case-result').count(), 2, 'Research contains the two validated outcome figures');
  assert.equal(await desktop.locator('#impact').count(), 0, 'Remove duplicated metric section');
  assert.equal(await desktop.locator('#approach').count(), 0, 'Remove repeated capability cards');
  assert.equal(await desktop.locator('.project-card').count(), 2);
  assert.equal(await desktop.locator('.method-card').count(), 3);
  for (const framework of ['development', 'quality', 'governance']) {
    assert.equal(await desktop.locator('.method-card[data-framework="' + framework + '"]').count(), 1);
  }
  assert.equal(await desktop.locator('.method-card .method-evidence').count(), 3);
  assert.equal(await desktop.locator('.method-roadmap').count(), 1);
  assert.equal(await desktop.locator('.portrait-caption').count(), 0, 'No repeated portrait identity labels');
  assert.equal(await desktop.locator('.hero-mini').count(), 0, 'No second skills list in the hero');
  assert.equal(await desktop.locator('.case-method').count(), 0, 'Diagram is the single model pipeline illustration');
  assert.equal(await desktop.locator('.project-card').nth(1).locator('a').count(), 0, 'Private project must not link to repository');
  const portrait = desktop.locator('.portrait-showcase .portrait-photo');
  assert.equal(await portrait.count(), 1, 'Prominent hero portrait required');
  assert.ok(await portrait.evaluate(img => img.complete && img.naturalWidth >= 1100 && img.naturalHeight >= 1300), 'High-resolution original portrait must load');
  const portraitRect = await portrait.boundingBox();
  assert.ok(portraitRect.width >= 260 && portraitRect.height >= 260, 'Portrait must be prominently displayed on desktop');

  assert.equal(await desktop.locator('.career-entry').count(), 3);
  assert.equal(await desktop.locator('h1').count(), 1, 'One semantic H1');
  await desktop.emulateMedia({ reducedMotion: 'reduce' });
  // Accessible reduced motion must immediately remove animation and never
  // leave lower-page elements translucent or offset offscreen.
  assert.equal(
    await desktop.locator('.hero h1').evaluate(el => getComputedStyle(el).animationName),
    'none', 'No hero animation when reduced-motion is requested'
  );
  assert.equal(await desktop.locator('.diagram-connector').first().evaluate(el =>
    getComputedStyle(el, '::before').display), 'none',
    'Research signal should respect reduced-motion setting');
  assert.equal(await desktop.locator('#motion-toggle, #motion-replay').count(), 0);

  const reducedRevealStyles = await desktop.locator('.motion-reveal').evaluateAll(nodes =>
    nodes.map(el => ({ opacity: getComputedStyle(el).opacity, transform: getComputedStyle(el).transform }))
  );
  assert.ok(reducedRevealStyles.every(s => s.opacity === '1' && s.transform === 'none'),
    'Reduced-motion content should be fully visible and stationary');

  await desktop.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await desktop.waitForFunction(() => window.scrollY > 500);
  await desktop.locator('.site-footer .back-to-top').click();
  await desktop.waitForFunction(() => window.scrollY <= 2);
  assert.ok(await desktop.evaluate(() => window.scrollY <= 2), 'Footer return-to-top must scroll to document origin');
  await desktop.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' }));
  await desktop.locator('.brand').click();
  await desktop.waitForFunction(() => window.scrollY <= 2);
  const anchors = await desktop.locator('a[href^="#"]').evaluateAll(nodes =>
    nodes.map(a => a.getAttribute('href')).filter(Boolean));
  for (const anchor of anchors) {
    assert.ok(await desktop.locator('[id="' + anchor.slice(1) + '"]').count(), 'Missing anchor: ' + anchor);
  }
  await desktop.locator('[data-language="zh"]').click();
  await desktop.screenshot({ path: path.join(outDir, 'desktop-zh.png'), fullPage: true, animations: 'disabled' });
  await desktop.locator('[data-language="en"]').click();
  assert.equal(await desktop.locator('html').getAttribute('lang'), 'en');
  assert.equal(await desktop.locator('[data-language="en"]').getAttribute('aria-pressed'), 'true');
  assert.match(await desktop.locator('#hero-title').innerText(), /From Perception/);
  assert.equal(await desktop.title(), 'Joe Hsu | Toward Physical AI');
  assert.equal(await desktop.locator('.hero-buttons a[href="#projects"]').count(), 1);
  await desktop.locator('[data-language="zh"]').click();
  assert.equal(await desktop.title(), '許應良 Joe Hsu｜Toward Physical AI');
  assert.equal(await desktop.locator('.header-resume').getAttribute('href'), 'resume.html');

  const noJavaScript = await browser.newPage({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  await noJavaScript.goto(pageURL, { waitUntil: 'load' });
  assert.equal(await noJavaScript.locator('.project-card').first().evaluate(el => getComputedStyle(el).opacity),
    '1', 'Content stays visible without JavaScript');
  assert.equal(await noJavaScript.locator('.hero-buttons a').count(), 2);
  await noJavaScript.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  mobile.on('pageerror', err => errors.push('mobile: ' + err.message));
  await mobile.goto(pageURL, { waitUntil: 'domcontentloaded' });
  assert.equal(await mobile.locator('#motion-toggle, #motion-replay').count(), 0);
  assert.equal(await mobile.locator('#mobile-menu').isVisible(), false);
  await mobile.locator('#menu-toggle').click();
  assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'), 'true');
  assert.equal(await mobile.locator('#mobile-menu').isVisible(), true);
  await mobile.locator('#mobile-menu a[href="#projects"]').click();
  assert.equal(await mobile.locator('#mobile-menu').isVisible(), false);
  await mobile.locator('[data-language="en"]').click();
  assert.match(await mobile.locator('#hero-title').innerText(), /From Perception/);
  assert.equal(await mobile.locator('.hero-capability').count(), 4);
  // Test more than one iPhone width, languages, and the smallest 320px viewport.
  // Global overflow:hidden can hide a bug; inspect visible text/card bounds, not just scrollWidth.
  for (const width of [320, 360, 375, 390, 430, 768, 1024]) {
    await mobile.setViewportSize({ width, height: 844 });
    for (const language of ['zh', 'en']) {
      await mobile.locator('[data-language="' + language + '"]').click();
      const layout = await mobile.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const selectors = [
          '.brand','.header-actions','.hero-main','.hero h1','.hero-headline-line',
          '.hero-story','.hero-conviction','.hero-belief','.hero-capabilities','.hero-capability','.hero-buttons','.portrait-showcase','.portrait-frame',
          '.portrait-caption','.metric','.metric-label','.section-heading',
          '.value-card','.value-card h3','.case-grid','.case-main',
          '.case-diagram','.diagram-block','.case-result','.case-method',
          '.project-card','.project-card h3','.method-card','.research-focus','.career-entry','.career-details',
          '.contact-email','.contact-email strong','.footer-inner'
        ];
        const outliers = [];
        for (const selector of selectors) {
          for (const node of document.querySelectorAll(selector)) {
            const css = getComputedStyle(node);
            if (css.display === 'none' || css.visibility === 'hidden') continue;
            const rect = node.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            if (rect.left < -2 || rect.right > vw + 2) {
              outliers.push(selector + ': left=' + rect.left.toFixed(1) + ', right=' + rect.right.toFixed(1));
            }
          }
        }
        const brand = document.querySelector('.brand')?.getBoundingClientRect();
        const actions = document.querySelector('.header-actions')?.getBoundingClientRect();
        return {
          width: vw,
          viewport: window.innerWidth,
          htmlWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          outliers,
          headerOverlap: brand && actions ? brand.right > actions.left + 1 : false
        };
      });
      assert.ok(layout.htmlWidth <= layout.width + 2, width + '/' + language + ': document overflows by ' + (layout.htmlWidth - layout.width));
      assert.deepEqual(layout.outliers, [], width + '/' + language + ': clipped page elements');
      assert.equal(layout.headerOverlap, false, width + '/' + language + ': navigation controls overlap');
      const headlineLines = await mobile.locator('#hero-title').evaluate(el => {
        const css = getComputedStyle(el);
        return el.getBoundingClientRect().height / parseFloat(css.lineHeight);
      });
      assert.ok(headlineLines <= (width <= 360 ? 5.2 : 4.2),
        width + '/' + language + ': oversized headline or awkward wrapping: ' + headlineLines);

    }
  }
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.locator('[data-language="en"]').click();
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  await mobile.evaluate(() => scrollTo(0, 0));
  await mobile.screenshot({ path: path.join(outDir, 'mobile-en.png'), fullPage: true, animations: 'disabled' });
  await mobile.locator('[data-language="zh"]').click();
  await mobile.screenshot({ path: path.join(outDir, 'mobile-zh.png'), fullPage: true, animations: 'disabled' });
  await mobile.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await mobile.waitForFunction(() => window.scrollY > 500);
  await mobile.locator('.site-footer .back-to-top').click();
  await mobile.waitForFunction(() => window.scrollY <= 2);
  assert.ok(await mobile.evaluate(() => window.scrollY <= 2), 'Mobile return-to-top must reach zero');
  assert.deepEqual(errors, [], 'No browser JavaScript errors');
  console.log('Portfolio E2E OK: desktop/mobile, bilingual, navigation, assets, 104 facts, no horizontal overflow.');
} finally {
  await browser.close();
}
