//=============================================================================
// Session storage
//
// Single place that knows where credentials live. Nothing outside this module
// should touch localStorage/sessionStorage for auth-related values.
//=============================================================================

const TOKEN_KEY        = 'token';
const USER_SID_KEY     = 'user_sid';
const OLD_PASSWORD_KEY = 'old_password';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = token => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const isAuthenticated = () => Boolean(getToken());

//-----------------------------------------------------------------------------
// Values needed by the forced password change flow. These live in
// sessionStorage on purpose so they do not survive the browser tab.
//-----------------------------------------------------------------------------
export const getUserSid = () => sessionStorage.getItem(USER_SID_KEY);

export const getOldPassword = () => sessionStorage.getItem(OLD_PASSWORD_KEY);

export const startPasswordChange = ({ userSid, oldPassword }) => {
  sessionStorage.setItem(USER_SID_KEY, userSid);
  sessionStorage.setItem(OLD_PASSWORD_KEY, oldPassword);
};

export const endPasswordChange = () => {
  sessionStorage.removeItem(USER_SID_KEY);
  sessionStorage.removeItem(OLD_PASSWORD_KEY);
};

export const clearSession = () => {
  localStorage.clear();
  sessionStorage.clear();
};
