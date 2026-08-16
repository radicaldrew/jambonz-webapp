import { post, put } from '../client';

//=============================================================================
// Authentication
//=============================================================================

export const login = ({ username, password }) => (
  // A 401 here means these credentials are wrong, not that a session expired,
  // so the global session-expiry handling is opted out of.
  post('/login', { username, password }, { skipSessionExpiry: true })
);

export const changePassword = (userSid, { oldPassword, newPassword }) => (
  put(`/Users/${userSid}`, {
    old_password: oldPassword,
    new_password: newPassword,
  })
);
