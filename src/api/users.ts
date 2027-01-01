import { check } from 'k6';
import http from 'k6/http';
import { API_URL } from '../config.ts';
import { params } from './params.ts';

export interface User {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export const register = (user: User): boolean => {
  const res = http.post(`${API_URL}/users/signup`, JSON.stringify(user), params('POST /users/signup'));
  return check(res, {
    'register status is 201': r => r.status === 201,
  });
};

export const login = ({ username, password }: User): string => {
  const res = http.post(`${API_URL}/users/signin`, JSON.stringify({ username, password }), params('POST /users/signin'));
  const ok = check(res, {
    'login status is 200': r => r.status === 200,
  });
  return ok ? (res.json('token') as string) : '';
};

export const getMe = (token: string, username: string) => {
  const res = http.get(`${API_URL}/users/me`, params('GET /users/me', token));
  check(res, {
    'get me status is 200': r => r.status === 200,
    'get me returns the signed-in user': r => r.status === 200 && r.json('username') === username,
  });
};

export const getUsers = (token: string) => {
  const res = http.get(`${API_URL}/users`, params('GET /users', token));
  check(res, {
    'get users status is 200': r => r.status === 200,
  });
};
