import type { Page } from '@playwright/test';
import { test, expect, BOOKING_URL } from './fixtures';

const isDesktop = (page: Page) => page.viewportSize()!.width >= 768;
const cta = (page: Page) => page.getByRole('link', { name: /register for classes/i });
const menuButton = (page: Page) => page.getByRole('button', { name: /menu/i });
const opacity = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    let o = 1;
    for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
    return o;
  });

test.describe('handoff', () => {
  test('home to offerings to the booking site', async ({ page, context, external }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /sound baths/i }).click();
    await expect(page).toHaveURL(/\/offerings/);
    await expect(cta(page)).toHaveAttribute('href', BOOKING_URL);

    const [booking] = await Promise.all([context.waitForEvent('page'), cta(page).click()]);
    await expect(booking.getByRole('heading', { name: 'Booking stub' })).toBeVisible();
    expect(await booking.evaluate(() => window.opener)).toBeNull();
    expect(external).toEqual([`GET ${BOOKING_URL}`]);
    // The visitor can still get back to where they were.
    await expect(page).toHaveURL(/\/offerings/);
  });

  test('keyboard alone reaches and opens booking', async ({ page, context }) => {
    await page.goto('/offerings');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      if (await cta(page).evaluate((el) => el === document.activeElement)) break;
    }
    await expect(cta(page)).toBeFocused();
    await expect(cta(page)).toBeInViewport();
    const [booking] = await Promise.all([context.waitForEvent('page'), page.keyboard.press('Enter')]);
    await expect(booking).toHaveURL(BOOKING_URL);
  });

  test('says it leaves the site and offers another way through', async ({ page }) => {
    await page.goto('/offerings');
    await expect(cta(page)).toHaveAccessibleName(/new tab/i);
    await expect(page.locator('#in-person').getByRole('link', { name: 'hello@lmnoyoga.com' })).toHaveAttribute(
      'href',
      'mailto:hello@lmnoyoga.com'
    );
  });

  for (const path of ['/schedule', '/classes']) {
    test(`retired ${path} address leads to booking`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/offerings/);
      await expect(cta(page)).toBeVisible();
    });
  }

  test('unknown address offers a way back to booking', async ({ page }) => {
    const res = await page.goto('/no-such-page');
    expect(res!.status()).toBe(404);
    await page.getByRole('main').getByRole('link', { name: /offerings/i }).click();
    await expect(cta(page)).toBeVisible();
  });
});

test.describe('resilience', () => {
  test('booking is readable when scripts fail to load', async ({ page, context }) => {
    await context.route('**/_next/static/chunks/**', (r) => r.abort());
    await page.goto('/offerings');
    await expect.poll(() => opacity(page, 'a[href*="heartspace"]'), { timeout: 6000 }).toBeGreaterThan(0.9);
  });

  test('booking is readable with JavaScript off', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await ctx.newPage();
    await page.goto('/offerings');
    // Page scripts are off, so measure the painted result instead of polling in the page.
    await expect(async () => {
      expect(await opacity(page, 'a[href*="heartspace"]')).toBeGreaterThan(0.9);
    }).toPass({ timeout: 6000 });
    await ctx.close();
  });

  test('blocks far taller than the screen still appear', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 200 });
    await page.goto('/about');
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    const text = page.getByText('My journey in yoga');
    await text.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => opacity(page, '.reveal-slow'), { timeout: 5000 }).toBeGreaterThan(0.9);
  });

  test('reduced motion shows content without animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/offerings');
    expect(await opacity(page, 'a[href*="heartspace"]')).toBe(1);
    await expect.poll(() => opacity(page, 'h1'), { timeout: 500 }).toBe(1);
  });
});

test.describe('crash recovery', () => {
  test('a page crash can be retried', async ({ page }) => {
    // Break the reveal effect only: it is the one observer given a list of thresholds.
    await page.addInitScript(() => {
      const w = window as any;
      const Real = w.IntersectionObserver;
      w.broken = !localStorage.getItem('repaired');
      w.IntersectionObserver = class {
        constructor(cb: any, options: any) {
          if (w.broken && Array.isArray(options?.threshold)) throw new Error('synthetic failure');
          return new Real(cb, options);
        }
      };
    });
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /did not load/i })).toBeVisible();
    await expect(page.locator('nav')).toHaveCount(1);
    await page.evaluate(() => localStorage.setItem('repaired', '1'));
    await page.getByRole('button', { name: /try again/i }).click();
    await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();
  });

  test('a page that failed to download can be retried', async ({ page, context }) => {
    let online = true;
    await context.route('**/_next/static/chunks/app/offerings/**', (r) => (online ? r.continue() : r.abort()));
    online = false;
    await page.goto('/about');
    if (!isDesktop(page)) await menuButton(page).click();
    await page.locator('nav').getByRole('link', { name: 'Offerings' }).last().click();
    await expect(page.getByRole('heading', { name: /did not load/i })).toBeVisible();
    online = true;
    await page.getByRole('button', { name: /try again/i }).click();
    await expect(cta(page)).toBeVisible();
  });

  test('a layout crash can be retried', async ({ page }) => {
    test.skip(isDesktop(page), 'the menu used to cause the crash is only shown on narrow screens');
    await page.goto('/contact');
    await page.evaluate(() => {
      (window as any).matchMedia = () => {
        throw new Error('synthetic failure');
      };
    });
    await menuButton(page).click();
    await expect(page.getByRole('heading', { name: /did not load/i })).toBeVisible();
    await expect(page).toHaveTitle(/did not load/i);
    await page.getByRole('button', { name: /try again/i }).click();
    await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();
    // The crash must not leave the page locked behind the menu.
    await expect(page.locator('main')).not.toHaveAttribute('inert');
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });
});

test.describe('small screens', () => {
  for (const path of ['/', '/offerings', '/contact', '/about', '/no-such-page']) {
    test(`nothing is cut off on ${path}`, async ({ page }) => {
      await page.goto(path);
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('main a, main button, main input, main textarea, main p, main span, main h1, main h2, main h3')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 1 && (r.left < -1 || r.right > document.documentElement.clientWidth + 1);
          })
          .map((el) => el.textContent?.trim().slice(0, 40))
      );
      expect(cut).toEqual([]);
    });
  }

  test('controls on the booking path are at least 44px tall', async ({ page }) => {
    await page.goto('/offerings');
    const targets = [cta(page), page.getByRole('button', { name: /waitlist/i }), page.locator('input[type=email]')];
    if (!isDesktop(page)) targets.push(menuButton(page));
    for (const t of targets) {
      expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('menu', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(isDesktop(page), 'menu button is only shown on narrow screens');
    await page.goto('/offerings');
  });

  test('covers the screen after scrolling', async ({ page }) => {
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await page.waitForTimeout(700);
    await menuButton(page).click();
    const link = page.locator('nav').getByRole('link', { name: 'Contact' });
    await expect(link).toBeVisible();
    const panel = await link.evaluate((el) => {
      const r = el.closest('.fixed.inset-0')!.getBoundingClientRect();
      return { top: r.top, height: r.height, vh: innerHeight };
    });
    expect(panel.top).toBe(0);
    expect(panel.height).toBeGreaterThanOrEqual(panel.vh);
    await link.click();
    await expect(page).toHaveURL(/\/contact/);
    await expect(link).toBeHidden();
  });

  test('works from the keyboard and closes with Escape', async ({ page }) => {
    const button = menuButton(page);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('nav').getByRole('link', { name: 'About' })).toBeFocused();
    // Tabbing past the last item must not land on the page hidden underneath.
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(false);
    }
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('closes when the current page or logo is chosen', async ({ page }) => {
    const about = page.locator('nav').getByRole('link', { name: 'About' });
    await menuButton(page).click();
    await expect(about).toBeVisible();
    await page.locator('nav').getByRole('link', { name: 'LMNO' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(about).toBeHidden();
  });

  test('closes on Back within the same page', async ({ page }) => {
    await page.goto('/offerings#main');
    await page.evaluate(() => history.pushState(null, '', '#in-person'));
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    await page.goBack();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('main')).not.toHaveAttribute('inert');
  });

  test('every link can be tapped on a very short screen', async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 200 });
    await menuButton(page).click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toHaveCSS('opacity', '1');
    const hit = (name: string) =>
      menu.getByRole('link', { name }).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
      });
    expect(await hit('About')).toBe(true);
    // Scroll as a visitor would; Offerings then sits behind the header bar.
    await page.mouse.move(284, 150);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => hit('Contact')).toBe(true);
    await menu.evaluate((el) => {
      const link = [...el.querySelectorAll('a')].find((a) => a.textContent === 'Offerings')!;
      el.scrollTop += link.getBoundingClientRect().top - 30;
    });
    expect(await hit('Offerings')).toBe(true);
  });

  test('releases the page if the screen becomes wide', async ({ page }) => {
    await menuButton(page).click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.locator('main')).not.toHaveAttribute('inert');
    await cta(page).click({ trial: true });
  });
});

test.describe('forms', () => {
  /** mailto: navigations never become requests, so watch for them over CDP. */
  async function captureMailto(page: Page) {
    const seen: string[] = [];
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Page.enable');
    cdp.on('Page.frameRequestedNavigation', (e) => seen.push(e.url));
    return seen;
  }

  test('contact message is handed to email, not silently dropped', async ({ page, external }) => {
    await page.goto('/contact');
    const mail = await captureMailto(page);
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('Two spots & a mat?\nThanks');
    await page.getByRole('button', { name: /send/i }).click();

    await expect(page.getByText(/message received/i)).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText(/not sent yet/i);
    await expect.poll(() => mail.length).toBe(1);
    const url = new URL(mail[0]);
    expect(url.pathname).toBe('hello@lmnoyoga.com');
    expect(url.searchParams.get('body')).toContain('Two spots & a mat?\r\nThanks');
    expect(url.searchParams.get('body')).toContain('visitor@example.com');
    // The draft survives so it can be edited or retried.
    await expect(page.getByLabel('Message')).toHaveValue('Two spots & a mat?\nThanks');
    expect(external).toEqual([]);
  });

  test('waitlist request is handed to email, not silently dropped', async ({ page, external }) => {
    await page.goto('/offerings');
    const mail = await captureMailto(page);
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.keyboard.press('Enter');
    await expect(page.getByText(/you are on the list/i)).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText(/not sent yet/i);
    await expect.poll(() => mail.length).toBe(1);
    expect(new URL(mail[0]).searchParams.get('body')).toContain('visitor@example.com');
    expect(external).toEqual([]);
  });

  test('submitting again is announced again', async ({ page }) => {
    await page.goto('/contact');
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('Hello');
    const send = page.getByRole('button', { name: /send/i });
    await send.click();
    await expect(page.getByRole('status')).toContainText(/not sent yet/i);
    await page.getByRole('status').evaluate((el) => {
      new MutationObserver(() => ((window as any).announced = true)).observe(el, { childList: true, subtree: true, characterData: true });
    });
    await send.click();
    await expect.poll(() => page.evaluate(() => (window as any).announced)).toBe(true);
  });

  test('blank and malformed entries are stopped', async ({ page }) => {
    await page.goto('/contact');
    const mail = await captureMailto(page);
    await page.getByLabel('Name').fill('   ');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('   ');
    await page.getByRole('button', { name: /send/i }).click();
    await expect(page.getByLabel('Name')).toBeFocused();
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Message').fill('Hello');
    await page.getByLabel('Email').fill('nope');
    await page.getByRole('button', { name: /send/i }).click();
    await expect(page.getByLabel('Email')).toBeFocused();
    expect(mail).toEqual([]);
  });

  test('a very long message is not cut off by an email link', async ({ page }) => {
    await page.goto('/contact');
    const mail = await captureMailto(page);
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('long message '.repeat(300));
    await page.getByRole('button', { name: /send/i }).click();
    await expect(page.getByRole('status')).toContainText(/too long/i);
    expect(mail).toEqual([]);
    // Editing clears the outdated notice, and a shorter message goes through.
    await page.getByLabel('Message').fill('Short');
    await expect(page.getByRole('status')).toBeEmpty();
    await page.getByRole('button', { name: /send/i }).click();
    await expect.poll(() => mail.length).toBe(1);
  });

  test('submitting before scripts load still opens an email', async ({ page, context }) => {
    await context.route('**/_next/static/chunks/**', (r) => r.abort());
    await page.goto('/contact');
    const mail = await captureMailto(page);
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('Hello');
    await page.getByRole('button', { name: /send/i }).click({ force: true });
    await expect.poll(() => mail.length).toBe(1);
    expect(mail[0]).toMatch(/^mailto:hello@lmnoyoga\.com/);
  });

  test('message can be copied when no email app opens', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    await page.getByLabel('Name').fill('Test Visitor');
    await page.getByLabel('Email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('Hello');
    await page.getByRole('button', { name: /send/i }).click();
    await page.getByRole('button', { name: /copy/i }).click();
    await expect(page.getByRole('status')).toContainText(/copied/i);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Hello');
  });
});

test('moving back through fields keeps them clear of the header', async ({ page }) => {
  for (const [path, field] of [['/offerings', 'input[type=email]'], ['/contact', '#name'], ['/contact', '#email']]) {
    await page.goto(path);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const el = page.locator(field);
    // Room to scroll the field to the top on tall screens too.
    await page.addStyleTag({ content: 'body { padding-bottom: 100vh }' });
    await el.focus();
    await page.keyboard.press('Tab');
    // On screen but under the header: browsers only scroll a field like this
    // into the clear if told about the header.
    await el.evaluate((n) => scrollTo(0, n.getBoundingClientRect().top + scrollY - 8));
    expect((await el.boundingBox())!.y).toBeLessThan(80);
    await page.keyboard.press('Shift+Tab');
    await expect(el).toBeFocused();
    await expect.poll(async () => (await el.boundingBox())!.y).toBeGreaterThanOrEqual(80);
  }
});

test('sections can be found by heading', async ({ page }) => {
  await page.goto('/offerings');
  for (const name of ['In Person', 'Heart Space Studio', 'Virtual', 'Community Support']) {
    await expect(page.getByRole('heading', { name })).toHaveCount(1);
  }
});

test('focus is visible on booking controls', async ({ page }) => {
  await page.goto('/offerings');
  for (const sel of ['a[href*="heartspace"]', 'input[type=email]']) {
    const el = page.locator(sel);
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      if (await el.evaluate((n) => n === document.activeElement)) break;
    }
    await expect(el).toBeFocused();
    expect(await el.evaluate((n) => parseFloat(getComputedStyle(n).outlineWidth))).toBeGreaterThanOrEqual(2);
  }
});
