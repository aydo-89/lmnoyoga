import { test as base, expect } from '@playwright/test';

export const BOOKING_URL = 'https://www.heartspacetherapy.org/sound-bathing-with-liane-1';

/**
 * Every request that leaves the local server is answered here, so a test can
 * never reach the real booking site. `external` lists what was attempted.
 */
export const test = base.extend<{ external: string[] }>({
  external: [
    async ({ context, baseURL }, use) => {
      const external: string[] = [];
      await context.route(
        (url) => url.origin !== new URL(baseURL!).origin,
        async (route) => {
          const url = route.request().url();
          external.push(`${route.request().method()} ${url}`);
          if (url === BOOKING_URL) {
            await route.fulfill({
              contentType: 'text/html',
              body: '<!doctype html><title>Booking stub</title><h1>Booking stub</h1>',
            });
          } else {
            await route.abort();
          }
        }
      );
      await use(external);
    },
    { auto: true },
  ],
});

export { expect };
