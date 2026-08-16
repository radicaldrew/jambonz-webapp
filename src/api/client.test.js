import client, { get, post, onSessionExpired } from './client';
import { ApiError } from './errors';
import { setToken, getToken } from './session';

//-----------------------------------------------------------------------------
// Drive the client through a stub adapter so the interceptors are exercised
// without any network.
//-----------------------------------------------------------------------------
const respondWith = ({ status = 200, data = {} } = {}) => jest.fn(config => (
  Promise.resolve({ status, data, headers: {}, config })
));

const failWith = ({ status, msg }) => jest.fn(config => {
  const err = new Error(`Request failed with status code ${status}`);
  err.config = config;
  err.response = { status, data: msg === undefined ? {} : { msg }, config };
  return Promise.reject(err);
});

const originalAdapter = client.defaults.adapter;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  client.defaults.adapter = originalAdapter;
});

describe('request interceptor', () => {
  it('attaches the stored token', async () => {
    setToken('abc123');
    const adapter = respondWith({ data: [{ account_sid: '1' }] });
    client.defaults.adapter = adapter;

    await get('/Accounts');

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer abc123');
  });

  it('sends no Authorization header when there is no token', async () => {
    const adapter = respondWith();
    client.defaults.adapter = adapter;

    await post('/login', { username: 'u', password: 'p' });

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
  });
});

describe('verb helpers', () => {
  it('return the response body rather than the axios response', async () => {
    setToken('abc123');
    client.defaults.adapter = respondWith({ data: [{ account_sid: '1' }] });

    await expect(get('/Accounts')).resolves.toEqual([{ account_sid: '1' }]);
  });
});

describe('response interceptor', () => {
  it('rejects with an ApiError carrying the status and server message', async () => {
    setToken('abc123');
    client.defaults.adapter = failWith({ status: 422, msg: 'sip_realm is taken' });

    const err = await get('/Accounts').catch(e => e);

    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(422);
    expect(err.message).toBe('sip_realm is taken');
  });

  it('clears the session and notifies subscribers on a 401', async () => {
    setToken('abc123');
    const onExpired = jest.fn();
    const unsubscribe = onSessionExpired(onExpired);
    client.defaults.adapter = failWith({ status: 401 });

    await get('/Accounts').catch(() => {});

    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(getToken()).toBeNull();
    unsubscribe();
  });

  it('stops notifying once unsubscribed', async () => {
    setToken('abc123');
    const onExpired = jest.fn();
    onSessionExpired(onExpired)();
    client.defaults.adapter = failWith({ status: 401 });

    await get('/Accounts').catch(() => {});

    expect(onExpired).not.toHaveBeenCalled();
  });

  it('leaves the session alone for a 401 that opted out', async () => {
    setToken('abc123');
    const onExpired = jest.fn();
    const unsubscribe = onSessionExpired(onExpired);
    client.defaults.adapter = failWith({ status: 401 });

    const err = await post('/login', {}, { skipSessionExpiry: true }).catch(e => e);

    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    expect(onExpired).not.toHaveBeenCalled();
    expect(getToken()).toBe('abc123');
    unsubscribe();
  });

  it('does not let a throwing subscriber swallow the original error', async () => {
    setToken('abc123');
    const unsubscribe = onSessionExpired(() => {
      throw new Error('subscriber blew up');
    });
    client.defaults.adapter = failWith({ status: 401, msg: 'expired' });

    const err = await get('/Accounts').catch(e => e);

    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    unsubscribe();
  });
});
