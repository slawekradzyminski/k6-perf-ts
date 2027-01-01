import { sleep } from 'k6';
import type { User } from '../api/users.ts';

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const randomItem = <T>(items: T[]): T | undefined => items[randomInt(0, items.length - 1)];

/** A user's pause between two actions */
export const thinkTime = () => sleep(randomInt(1, 4));

export const randomUser = (): User => {
  const id = `${Date.now().toString(36)}${randomInt(0, 36 ** 6).toString(36)}`;
  return {
    username: `k6-${id}`,
    email: `k6-${id}@example.com`,
    password: `Passw0rd-${id}`,
    firstName: 'Load',
    lastName: 'Tester',
  };
};
