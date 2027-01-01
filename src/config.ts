// The gateway of awesome-localstack; it serves the frontend and every API
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:8081';
export const API_URL = `${BASE_URL}/api/v1`;

// WORKLOAD=smoke runs every journey once, the default is the load profile
export const isSmoke = __ENV.WORKLOAD === 'smoke';
