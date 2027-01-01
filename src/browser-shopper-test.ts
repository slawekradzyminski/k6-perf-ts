import { browser } from 'k6/browser';
import { check } from 'k6';
import exec from 'k6/execution';
import type { Options } from 'k6/options';
import { register, type User } from './api/users.ts';
import { BASE_URL } from './config.ts';
import { randomUser } from './util/random.ts';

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
  thresholds: {
    checks: ['rate==1'],
  },
};

export const setup = (): User => {
  const user = randomUser();
  if (!register(user)) {
    exec.test.abort(`Cannot register a user, is awesome-localstack running at ${BASE_URL}?`);
  }
  return user;
};

/** The shopper journey in a real browser: sign in, add a product, open the cart */
export default async (user: User) => {
  const page = await browser.newPage();

  try {
    await page.goto(`${BASE_URL}/login`);
    await page.getByTestId('login-username-input').fill(user.username);
    await page.getByTestId('login-password-input').fill(user.password);
    await page.getByTestId('login-submit-button').click();

    const welcome = page.getByTestId('home-welcome-title');
    await welcome.waitFor();
    check(await welcome.textContent(), {
      'the user is welcomed by name': text => text?.includes(user.firstName) === true,
    });

    await page.goto(`${BASE_URL}/products`);
    const product = page.getByTestId('product-item').first();
    const name = await product.getByTestId('product-name').textContent();
    await product.getByTestId('product-add-button').click();
    await product.getByTestId('product-card-cart-quantity').waitFor();

    await page.goto(`${BASE_URL}/cart`);
    const cart = page.getByTestId('cart-content');
    await cart.waitFor();
    check(await cart.textContent(), {
      'the product is in the cart': text => name !== null && text?.includes(name) === true,
    });
  } catch (error) {
    // An exception alone only ends the iteration, k6 would still exit with 0
    exec.test.fail(`Browser iteration failed: ${error}`);
  } finally {
    await page.close();
  }
};
