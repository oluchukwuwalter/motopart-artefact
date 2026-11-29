import { cookies } from 'next/headers';
import { CustomerHeaderClient } from './CustomerHeaderClient';

export async function CustomerHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;

  let initialUser = null;

  if (token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = Buffer.from(base64, 'base64').toString('utf-8');
      
      initialUser = JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Failed to decode token in header:', error);
    }
  }
  return <CustomerHeaderClient initialUser={initialUser} />;
}