import {
  getToken,
  setToken,
  isAuthenticated,
  getUserSid,
  getOldPassword,
  startPasswordChange,
  endPasswordChange,
  clearSession,
} from './session';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('token', () => {
  it('round trips a token', () => {
    setToken('abc123');
    expect(getToken()).toBe('abc123');
    expect(isAuthenticated()).toBe(true);
  });

  it('reports no session when there is no token', () => {
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });

  it('ignores an empty token rather than storing it', () => {
    setToken('abc123');
    setToken(undefined);
    expect(getToken()).toBe('abc123');
  });
});

describe('password change', () => {
  it('keeps the forced-change values out of localStorage', () => {
    startPasswordChange({ userSid: 'user-1', oldPassword: 'hunter2' });

    expect(getUserSid()).toBe('user-1');
    expect(getOldPassword()).toBe('hunter2');
    expect(localStorage.getItem('user_sid')).toBeNull();
    expect(localStorage.getItem('old_password')).toBeNull();
  });

  it('clears only the password-change values when it ends', () => {
    setToken('abc123');
    startPasswordChange({ userSid: 'user-1', oldPassword: 'hunter2' });

    endPasswordChange();

    expect(getUserSid()).toBeNull();
    expect(getOldPassword()).toBeNull();
    expect(getToken()).toBe('abc123');
  });
});

describe('clearSession', () => {
  it('empties both stores', () => {
    setToken('abc123');
    startPasswordChange({ userSid: 'user-1', oldPassword: 'hunter2' });

    clearSession();

    expect(getToken()).toBeNull();
    expect(getUserSid()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });
});
