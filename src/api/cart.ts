import { check } from 'k6';
import http from 'k6/http';
import { API_URL } from '../config.ts';
import { params } from './params.ts';

export const ADD_TO_CART = 'POST /cart/items';

export const addToCart = (productId: number, token: string) => {
  const res = http.post(`${API_URL}/cart/items`, JSON.stringify({ productId, quantity: 1 }), params(ADD_TO_CART, token));
  check(res, {
    'add to cart status is 200': r => r.status === 200,
  });
};

export const getCart = (token: string, expectedItems: number) => {
  const res = http.get(`${API_URL}/cart`, params('GET /cart', token));
  check(res, {
    'get cart status is 200': r => r.status === 200,
    'cart has the added items': r => r.status === 200 && r.json('totalItems') === expectedItems,
  });
};

export const clearCart = (token: string) => {
  const res = http.del(`${API_URL}/cart`, null, params('DELETE /cart', token));
  check(res, {
    'clear cart status is 204': r => r.status === 204,
  });
};
