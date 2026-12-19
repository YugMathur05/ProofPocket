
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true
});

let csrfToken = null;
let csrfPromise = null;

export async function refreshCsrfToken() {
  if (!csrfPromise) {
    csrfPromise = api.get("/auth/csrf")
      .then(({ data }) => {
        csrfToken = data?.csrfToken || null;

        if (!csrfToken) {
          throw new Error("CSRF token was not received");
        }

        return csrfToken;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();

  if (!["get", "head", "options"].includes(method)) {
    if (!csrfToken) {
      await refreshCsrfToken();
    }

    config.headers = config.headers || {};
    config.headers["X-CSRF-Token"] = csrfToken;
  }

  // Set JSON content type only for non-FormData requests.
  if (!(config.data instanceof FormData)) {
    config.headers = config.headers || {};
    config.headers["Content-Type"] = "application/json";
  } else {
    // Let the browser set multipart boundary automatically.
    delete config.headers["Content-Type"];
  }

  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    const status = error?.response?.status;
    const message = String(
      error?.response?.data?.message || ""
    ).toLowerCase();

    if (status === 403 && message.includes("csrf")) {
      csrfToken = null;
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

export default api;
