import { register } from '../api/users.ts';
import { randomUser, thinkTime } from '../util/random.ts';

export const registerJourney = () => {
  register(randomUser());
  thinkTime();
};
