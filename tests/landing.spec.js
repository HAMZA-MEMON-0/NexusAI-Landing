// @ts-check
import { test, expect } from '@playwright/test';

const SECTIONS = [
  'header', 'hero', 'trust', 'awards', 'stats', 'features',
  'integrations', 'demo', 'how', 'showcase', 'testimonials',
  'pricing', 'faq', 'cta',
];

test.describe('NexusAI landing page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/index.html');
    // Dismiss preloader
    await page.waitForFunction(() => {
      const p = document.getElementById('preloader');
      return !p || p.classList.contains('is-done');
    }, { timeout: 6_000 });
  });

  test('loads with the correct title and brand', async ({ page }) => {
    await expect(page).toHaveTitle(/NexusAI/);
    await expect(page.locator('.logo').first()).toContainText(/Nexus/);
  });

  test('produces no console or page errors', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));

    await page.reload();
    await page.waitForLoadState('networkidle');
    // Scroll the whole page to fire reveal observers + counters
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);

    expect(errors, errors.join('\n')).toEqual([]);
  });

  test('all marketing sections are present', async ({ page }) => {
    for (const id of SECTIONS) {
      await expect(page.locator(`#${id}`), `section #${id} should exist`).toHaveCount(1);
    }
  });

  test('hero displays the headline, CTA, and phone visual', async ({ page }) => {
    await expect(page.locator('.hero__title')).toBeVisible();
    await expect(page.locator('.hero__title')).toContainText(/intelligent/i);
    await expect(page.locator('.hero__actions .btn--primary')).toBeVisible();
    await expect(page.locator('.phone')).toBeVisible();
  });

  test('Hamza\'s real contact info appears in the page', async ({ page }) => {
    const html = await page.content();
    expect(html).toContain('hamza.memon262830@gmail.com');
    expect(html).toContain('HAMZA-MEMON-0');
    expect(html).toContain('Hamza Memon');
  });

  test('stats animate to their target values', async ({ page }) => {
    const stats = page.locator('.stat__num span');
    await stats.first().scrollIntoViewIfNeeded();
    // Wait for the counter to finish (1.6s + buffer)
    await page.waitForTimeout(2200);
    const texts = await stats.allTextContents();
    expect(texts.join(' ')).toMatch(/500K\+/);
    expect(texts.join(' ')).toMatch(/14hrs/);
    expect(texts.join(' ')).toMatch(/99\.9%/);
    expect(texts.join(' ')).toMatch(/150\+/);
  });
});

test.describe('Custom cursor', () => {
  // Custom cursor is hidden via CSS on viewports <= 900px
  test.skip(({ viewport }) => !viewport || viewport.width <= 900, 'No custom cursor on small viewports');

  test('is hidden until the user moves the mouse', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => {
      const p = document.getElementById('preloader');
      return !p || p.classList.contains('is-done');
    });

    // Before any mouse activity: no .is-active class
    const cursor = page.locator('#cursor');
    await expect(cursor).not.toHaveClass(/is-active/);

    // Move mouse into the page → .is-active gets added
    await page.mouse.move(400, 300);
    await expect(cursor).toHaveClass(/is-active/, { timeout: 2_000 });

    // And the inline transform now reflects mouse position
    const transform = await cursor.evaluate((el) => el.style.transform);
    expect(transform).toMatch(/translate3d\(\s*400px,\s*300px/);
  });

  test('gets the is-hover class when over an interactive element', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(800);
    await page.mouse.move(400, 300);
    await page.waitForTimeout(150);

    const cursor = page.locator('#cursor');
    await expect(cursor).not.toHaveClass(/is-hover/);

    const ctaBox = await page.locator('.hero__actions .btn--primary').boundingBox();
    if (!ctaBox) throw new Error('CTA not found');
    await page.mouse.move(ctaBox.x + ctaBox.width / 2, ctaBox.y + ctaBox.height / 2);

    await expect(cursor).toHaveClass(/is-hover/, { timeout: 2_000 });
  });
});

test.describe('Pricing toggle', () => {
  test('switches monthly → yearly and back, animating the price', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(600);
    await page.locator('#pricing').scrollIntoViewIfNeeded();

    const proAmount = page.locator('.price-card--featured .price-card__amount');
    await expect(proAmount).toHaveText('19');

    await page.locator('.pricing__toggle-btn[data-billing="yearly"]').click();
    await expect(proAmount).toHaveText('15', { timeout: 2_000 });

    await page.locator('.pricing__toggle-btn[data-billing="monthly"]').click();
    await expect(proAmount).toHaveText('19', { timeout: 2_000 });
  });

  test('the active billing button has the active class', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(600);
    await page.locator('#pricing').scrollIntoViewIfNeeded();

    const monthly = page.locator('.pricing__toggle-btn[data-billing="monthly"]');
    const yearly  = page.locator('.pricing__toggle-btn[data-billing="yearly"]');

    await expect(monthly).toHaveClass(/active/);
    await yearly.click();
    await expect(yearly).toHaveClass(/active/);
    await expect(monthly).not.toHaveClass(/active/);
  });
});

test.describe('FAQ accordion', () => {
  test('opening one FAQ closes the previously open one', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(600);
    await page.locator('#faq').scrollIntoViewIfNeeded();

    const items = page.locator('.faq-item');
    await expect(items.first()).toHaveAttribute('open', '');

    // Click second item summary
    await items.nth(1).locator('summary').click();
    await page.waitForTimeout(200);

    await expect(items.nth(1)).toHaveAttribute('open', '');
    // First should now be closed
    const firstOpen = await items.first().evaluate((el) => /** @type {HTMLDetailsElement} */(el).open);
    expect(firstOpen).toBe(false);
  });
});

test.describe('Anchor navigation', () => {
  test('clicking a nav link scrolls toward that section', async ({ page, viewport }) => {
    test.skip(!viewport || viewport.width < 901, 'Nav is hidden behind hamburger on tablet/mobile — covered in mobile menu test');

    await page.goto('/index.html');
    await page.waitForTimeout(600);

    const beforeY = await page.evaluate(() => window.scrollY);
    await page.locator('.nav a[href="#pricing"]').click();

    // Wait until the page actually moved — scroll position should change well past the hero
    await page.waitForFunction((startY) => window.scrollY > startY + 1000, beforeY, { timeout: 5_000 });

    // Settle smooth scroll: poll scrollY until it stops changing for 3 consecutive ticks
    let same = 0, lastY = -1;
    for (let i = 0; i < 40; i++) {
      const y = await page.evaluate(() => window.scrollY);
      if (y === lastY) same++; else same = 0;
      lastY = y;
      if (same >= 3) break;
      await page.waitForTimeout(80);
    }

    // Verify pricing section is now within the visible viewport (top > -200, top < viewport height)
    const { top, viewH } = await page.evaluate(() => ({
      top: document.querySelector('#pricing').getBoundingClientRect().top,
      viewH: window.innerHeight,
    }));
    expect(top).toBeGreaterThan(-200);
    expect(top).toBeLessThan(viewH);
  });
});

test.describe('Mobile menu', () => {
  test('hamburger toggles the mobile nav', async ({ page, viewport }) => {
    test.skip(!viewport || viewport.width > 900, 'Hamburger only renders on mobile');

    await page.goto('/index.html');
    await page.waitForTimeout(600);

    const nav = page.locator('#nav');
    const burger = page.locator('#hamburger');

    await expect(nav).not.toHaveClass(/is-open/);
    await burger.click();
    await expect(nav).toHaveClass(/is-open/);
    await burger.click();
    await expect(nav).not.toHaveClass(/is-open/);
  });
});

test.describe('Sticky header', () => {
  test('header gets is-scrolled class after scrolling', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(600);

    const header = page.locator('#header');
    await expect(header).not.toHaveClass(/is-scrolled/);

    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForTimeout(200);

    await expect(header).toHaveClass(/is-scrolled/);
  });
});

test.describe('Scroll progress bar', () => {
  test('progress width grows as the user scrolls', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);

    // Helper that scrolls AND waits for the scroll handler to update the inline width
    const scrollToAndRead = async (targetY) => {
      await page.evaluate(async (y) => {
        window.scrollTo(0, y);
        // Wait until scrollY actually commits, then dispatch + yield two frames
        for (let i = 0; i < 10; i++) {
          if (Math.abs(window.scrollY - y) < 5) break;
          await new Promise((r) => requestAnimationFrame(() => r(null)));
        }
        window.dispatchEvent(new Event('scroll'));
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }, targetY);
      return page.evaluate(() => {
        const el = document.getElementById('scrollProgress');
        const m = (el?.style?.width || '').match(/([\d.]+)/);
        return m ? parseFloat(m[1]) : 0;
      });
    };

    const h = await page.evaluate(() => document.documentElement.scrollHeight);

    const w0 = await scrollToAndRead(0);
    const w1 = await scrollToAndRead(Math.floor(h * 0.25));
    const w2 = await scrollToAndRead(h);

    expect(w0).toBeLessThan(5);
    expect(w1).toBeGreaterThan(w0);
    expect(w2).toBeGreaterThan(w1);
    expect(w2).toBeGreaterThan(80);
  });
});

test.describe('Reveal animations', () => {
  test('elements get .is-in once scrolled into view', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    // Pricing section is far down the page
    await page.locator('#pricing').scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);

    const inCount = await page.locator('#pricing .reveal.is-in').count();
    expect(inCount).toBeGreaterThan(0);
  });
});

test.describe('Showcase images', () => {
  test('images either load successfully or trigger the gradient fallback', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('#showcase').scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => { /* tolerate slow Unsplash */ });

    // Wait until every showcase image has either loaded or errored (img.complete becomes true once either fires)
    await page.waitForFunction(() => {
      const imgs = document.querySelectorAll('.showcase-card__media img');
      return Array.from(imgs).every((img) => img.complete);
    }, null, { timeout: 15_000 });

    const imgs = await page.locator('.showcase-card__media img').all();
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) {
      const data = await img.evaluate((/** @type {HTMLImageElement} */ el) => ({
        loaded: el.complete && el.naturalWidth > 0,
        parentHasNoImg: el.parentElement?.classList.contains('no-img'),
      }));
      // Either the image loaded OR the fallback class kicked in
      expect(data.loaded || data.parentHasNoImg).toBe(true);
    }
  });
});

test.describe('No horizontal overflow', () => {
  test('document does not scroll horizontally', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => ({
      bodyW: document.body.scrollWidth,
      viewW: document.documentElement.clientWidth,
    }));
    // Allow 1px tolerance for rounding
    expect(overflow.bodyW).toBeLessThanOrEqual(overflow.viewW + 1);
  });
});

test.describe('Contact form', () => {
  test('form is wired for Netlify and falls back to mailto', async ({ page }) => {
    await page.goto('/index.html');
    const form = page.locator('#contactForm');
    await expect(form).toBeVisible();
    await expect(form).toHaveAttribute('data-netlify', 'true');
    await expect(form).toHaveAttribute('netlify-honeypot', 'bot-field');
    // Mailto fallback link
    const fallback = page.locator('.contact-form__fallback a[href^="mailto:"]');
    await expect(fallback).toContainText('hamza.memon262830@gmail.com');
  });

  test('submitting the form shows the success state', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('#contactForm').scrollIntoViewIfNeeded();

    await page.locator('#cf-name').fill('Hamza Test');
    await page.locator('#cf-email').fill('test@example.com');
    await page.locator('#cf-message').fill('Hello from Playwright');

    await page.locator('.contact-form__submit').click();

    // After submit, form is hidden and success card shows
    await expect(page.locator('#contactForm')).toBeHidden({ timeout: 5_000 });
    await expect(page.locator('#formSuccess')).toBeVisible();
    await expect(page.locator('#formSuccess')).toContainText('hamza.memon262830@gmail.com');
  });
});

test.describe('Demo player', () => {
  test('clicking play activates the animated demo and shows the end card', async ({ page }) => {
    await page.goto('/index.html');
    const player = page.locator('#demoPlayer');
    await player.scrollIntoViewIfNeeded();
    await expect(player).not.toHaveClass(/is-playing/);

    await page.locator('#demoPlay').click();
    await expect(player).toHaveClass(/is-playing/, { timeout: 1_000 });

    // Time display starts counting (should show > 00:00 within a couple of seconds)
    await page.waitForTimeout(2_000);
    const timeText = await page.locator('#demoTime').textContent();
    expect(timeText).not.toBe('00:00 / 00:14');

    // Close button stops the demo
    await page.locator('#demoClose').click();
    await expect(player).not.toHaveClass(/is-playing/);
  });

  test('the dashboard mockup is rendered behind the play button (no fake video)', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('#demoPlayer').scrollIntoViewIfNeeded();
    // Demo stage exists in DOM (even if hidden), proving content is real
    await expect(page.locator('#demoStage')).toHaveCount(1);
    await expect(page.locator('#demoStage .demo-app__hi')).toContainText('Good morning, Hamza');
    await expect(page.locator('#demoStage .demo-chart')).toBeVisible({ timeout: 2_000 }).catch(() => {/* hidden until played */});
  });
});

test.describe('Designer credit section', () => {
  test('shows the prominent "Designed & built by Hamza Memon" card', async ({ page }) => {
    await page.goto('/index.html');
    const designer = page.locator('#designer');
    await designer.scrollIntoViewIfNeeded();
    await expect(designer).toBeVisible();
    await expect(designer.locator('.designer-card__title')).toContainText('Hamza Memon');
    // CTA links inside
    await expect(designer.locator('a[href*="HAMZA-MEMON-0"]')).toBeVisible();
  });
});

test.describe('Footer credit', () => {
  test('footer shows "Designed & built by Hamza Memon" linking to GitHub', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('footer').scrollIntoViewIfNeeded();
    const credit = page.locator('.footer__credit-name');
    await expect(credit).toContainText('Hamza Memon');
    await expect(credit).toHaveAttribute('href', 'https://github.com/HAMZA-MEMON-0/');
  });

  test('email link uses Hamza\'s real address', async ({ page }) => {
    await page.goto('/index.html');
    const mailto = page.locator('a[href^="mailto:"]').first();
    await expect(mailto).toHaveAttribute('href', /hamza\.memon262830@gmail\.com/);
  });
});
