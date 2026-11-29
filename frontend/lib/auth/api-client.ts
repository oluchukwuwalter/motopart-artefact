import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'https://api.yourdomain.com/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add this Interceptor to quiet the 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the status is 401, we know the user isn't logged in.
    // We reject the promise (so AuthProvider can catch it), 
    // but we DON'T log an error.
    if (error.response?.status === 401) {
      return Promise.reject(error);
    }

    // For any other error (500, 403, 404, etc.), log it normally
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);