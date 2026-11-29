import axios from 'axios';

export const specialOrderApiClient = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_SPECIAL_ORDER_BACKEND_URL ||
    'http://localhost:3001',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});