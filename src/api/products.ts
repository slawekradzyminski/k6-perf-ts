import { check } from 'k6';
import http from 'k6/http';
import { API_URL } from '../config.ts';
import { params } from './params.ts';

export interface Product {
  id: number;
  name: string;
  price: number;
}

export const getProducts = (token: string): Product[] => {
  const res = http.get(`${API_URL}/products`, params('GET /products', token));
  const ok = check(res, {
    'get products status is 200': r => r.status === 200,
  });
  const products = ok ? (res.json() as unknown as Product[]) : [];
  check(products, {
    'there are products to buy': p => p.length > 0,
  });
  return products;
};

export const getProduct = (id: number, token: string) => {
  const res = http.get(`${API_URL}/products/${id}`, params('GET /products/{id}', token));
  check(res, {
    'get product status is 200': r => r.status === 200,
  });
};
