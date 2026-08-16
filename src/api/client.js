import axios from 'axios';
import { getToken, clearSession } from './session';
import { toApiError } from './errors';

//=============================================================================
// HTTP client
//
// One axios instance for the whole app. It owns the two things every call site
// used to repeat by hand: the API base URL and the Authorization header.
//=============================================================================

export const client = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

//-----------------------------------------------------------------------------
// Attach credentials
//-----------------------------------------------------------------------------
client.interceptors.request.use(config => {
  const token = getToken();
  if (token && !(config.headers && config.headers.Authorization)) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

//-----------------------------------------------------------------------------
// Session expiry
//
// A 401 is not something an individual call site can meaningfully recover
// from -- the session is gone. The client clears it once and tells anyone who
// registered, rather than each component re-implementing the same cleanup.
//-----------------------------------------------------------------------------
const sessionExpiredHandlers = new Set();

export const onSessionExpired = handler => {
  sessionExpiredHandlers.add(handler);
  return () => sessionExpiredHandlers.delete(handler);
};

const notifySessionExpired = () => {
  sessionExpiredHandlers.forEach(handler => {
    try {
      handler();
    } catch (err) {
      // A misbehaving subscriber must not swallow the original API error.
      if (process.env.NODE_ENV === 'development') {
        console.error(err);
      }
    }
  });
};

client.interceptors.response.use(
  response => response,
  error => {
    const apiError = toApiError(error);
    // `skipSessionExpiry` is for calls where a 401 means "these credentials
    // are wrong", not "the session you had is gone" -- logging in, mainly.
    const optedOut = Boolean(error.config && error.config.skipSessionExpiry);
    if (apiError.isUnauthorized && !optedOut) {
      clearSession();
      notifySessionExpired();
    }
    return Promise.reject(apiError);
  },
);

//-----------------------------------------------------------------------------
// Verb helpers
//
// These return the response body directly. Resource modules are the only
// things that should call them; components call the resource modules.
//-----------------------------------------------------------------------------
const request = async config => {
  const response = await client(config);
  return response.data;
};

export const get = (url, config) => request({ ...config, method: 'get', url });

export const post = (url, data, config) => (
  request({ ...config, method: 'post', url, data })
);

export const put = (url, data, config) => (
  request({ ...config, method: 'put', url, data })
);

export const del = (url, config) => request({ ...config, method: 'delete', url });

export default client;
