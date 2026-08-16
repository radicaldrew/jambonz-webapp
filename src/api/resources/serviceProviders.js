import { get, post, put, del } from '../client';

//=============================================================================
// Service providers
//
// A service provider scopes most of the other resources, so several of the
// "list X" calls live here rather than on X itself.
//=============================================================================

export const list = () => get('/ServiceProviders');

export const create = data => post('/ServiceProviders', data);

export const update = (sid, data) => put(`/ServiceProviders/${sid}`, data);

export const remove = sid => del(`/ServiceProviders/${sid}`);

export const listAccounts = sid => get(`/ServiceProviders/${sid}/Accounts`);

export const listApplications = sid => get(`/ServiceProviders/${sid}/Applications`);

export const listPhoneNumbers = sid => get(`/ServiceProviders/${sid}/PhoneNumbers`);

export const listVoipCarriers = sid => get(`/ServiceProviders/${sid}/VoipCarriers`);

export const addPredefinedCarrier = (sid, predefinedCarrierSid) => (
  post(`/ServiceProviders/${sid}/PredefinedCarriers/${predefinedCarrierSid}`)
);

//-----------------------------------------------------------------------------
// Sorted by name -- every consumer of listAccounts wanted this.
//-----------------------------------------------------------------------------
export const listAccountsSorted = async sid => {
  const accounts = await listAccounts(sid);
  return (accounts || []).slice().sort((a, b) => a.name.localeCompare(b.name));
};
