import exec from 'k6/execution';
import type { Options } from 'k6/options';
import { ADD_TO_CART } from './api/cart.ts';
import { register, type User } from './api/users.ts';
import { BASE_URL, isSmoke } from './config.ts';
import { registerJourney } from './journeys/register.ts';
import { shopperJourney } from './journeys/shopper.ts';
import { randomUser } from './util/random.ts';

const SHOPPERS_PER_SECOND = 1;
const MAX_SHOPPERS = isSmoke ? 1 : 100;
const REGISTERING_USERS = isSmoke ? 1 : 2;

const load: Options['scenarios'] = {
  shoppers: {
    executor: 'ramping-arrival-rate',
    exec: 'shoppers',
    startRate: 0,
    timeUnit: '1s',
    preAllocatedVUs: 50,
    maxVUs: MAX_SHOPPERS,
    stages: [
      { target: SHOPPERS_PER_SECOND, duration: '1m' },
      { target: SHOPPERS_PER_SECOND, duration: '2m' },
      { target: 0, duration: '1m' },
    ],
    gracefulStop: '1m', // let the last shoppers finish
  },
  registrations: {
    executor: 'constant-vus',
    exec: 'registrations',
    vus: REGISTERING_USERS,
    duration: '2m',
  },
};

const smoke: Options['scenarios'] = {
  shoppers: { executor: 'shared-iterations', exec: 'shoppers', vus: 1, iterations: 1 },
  registrations: { executor: 'shared-iterations', exec: 'registrations', vus: 1, iterations: 1 },
};

export const options: Options = {
  scenarios: isSmoke ? smoke : load,
  setupTimeout: '2m',
  thresholds: {
    checks: ['rate==1'],
    http_req_duration: ['p(95)<2000'],
    [`http_req_duration{name:${ADD_TO_CART}}`]: ['p(95)<500'],
  },
};

// One user per VU, so that two shoppers never share a cart
export const setup = (): User[] => {
  const users = Array.from({ length: MAX_SHOPPERS + REGISTERING_USERS }, randomUser);
  for (const user of users) {
    if (!register(user)) {
      exec.test.abort(`Cannot register a user, is awesome-localstack running at ${BASE_URL}?`);
    }
  }
  return users;
};

export const shoppers = (users: User[]) => shopperJourney(users[exec.vu.idInTest - 1]!);

export const registrations = () => registerJourney();
