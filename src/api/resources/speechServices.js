import { get, post, put, del } from '../client';

//=============================================================================
// Speech credentials
//
// Credentials are always addressed through their service provider; the
// account-scoped list is a read-only view of the ones an account can use.
//=============================================================================

export const listForServiceProvider = serviceProviderSid => (
  get(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials`)
);

export const listForAccount = accountSid => (
  get(`/Accounts/${accountSid}/SpeechCredentials`)
);

export const getCredential = (serviceProviderSid, sid) => (
  get(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials/${sid}`)
);

export const create = (serviceProviderSid, data) => (
  post(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials`, data)
);

export const update = (serviceProviderSid, sid, data) => (
  put(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials/${sid}`, data)
);

export const remove = (serviceProviderSid, sid) => (
  del(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials/${sid}`)
);

export const test = (serviceProviderSid, sid) => (
  get(`/ServiceProviders/${serviceProviderSid}/SpeechCredentials/${sid}/test`)
);
