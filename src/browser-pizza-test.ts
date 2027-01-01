import { browser } from 'k6/browser';
import { check } from 'k6';
import exec from 'k6/execution';
import type { Options } from 'k6/options';

const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';

export const options: Options = {
  scenarios: {
    ui: {
      executor: 'shared-iterations',
      vus: 1,
      iterations: 1,
      options: {
        browser: {
          type: 'chromium',
        },
      },
    },
  },
  // Without a threshold, k6 exits with 0 even when checks fail
  thresholds: {
    checks: ['rate>0.95'],
  },
};

export default async () => {
  const page = await browser.newPage();

  try {
    await page.goto(BASE_URL);
    const heading = await page.getByRole('heading', { level: 1 }).textContent();
    check(heading, {
      'home page heading is shown': text => text === 'Looking to break out of your pizza routine?',
    });

    await page.getByRole('button', { name: 'Pizza, Please!' }).click();

    const recommendation = page.locator('#recommendations');
    await recommendation.waitFor({ state: 'visible', timeout: 10_000 });
    const text = await recommendation.textContent();
    check(text, {
      'a pizza is recommended': text => text?.includes('Ingredients') === true,
    });
  } catch (error) {
    // An exception alone only ends the iteration, k6 would still exit with 0
    exec.test.fail(`Browser iteration failed: ${error}`);
  } finally {
    await page.close();
  }
};
