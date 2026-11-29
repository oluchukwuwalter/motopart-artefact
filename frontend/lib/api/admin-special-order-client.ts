import axios from "axios";

const configuredBackendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:3001/api/v1";

/**
 * The general apiClient uses /api/v1.
 *
 * Admin Special Order endpoints are registered by NestJS
 * outside the /api/v1 prefix:
 *
 *   /admin/special-orders
 *   /admin/special-orders/summary
 *   /admin/special-orders/:id
 *   /admin/special-orders/:id/approve
 *   /admin/special-orders/:id/decline
 *   /admin/special-orders/:id/request-information
 *
 * Therefore remove the trailing /api/v1 from the configured
 * backend URL for this client.
 */
const backendRoot = configuredBackendUrl.replace(/\/api\/v1\/?$/, "");

export const adminSpecialOrderApiClient = axios.create({
  baseURL: backendRoot,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

adminSpecialOrderApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      return Promise.reject(error);
    }

    console.error(
      "Admin Special Order API Error:",
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);