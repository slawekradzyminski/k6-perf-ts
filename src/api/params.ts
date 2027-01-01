import type { Params } from 'k6/http';

// `name` groups requests in the results, for example all /products/{id} URLs
export const params = (name: string, token?: string): Params => ({
  tags: { name },
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
});
