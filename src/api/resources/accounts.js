import { get, post, put, del } from '../client';

//=============================================================================
// Accounts and the collections hanging off them
//=============================================================================

export const list = () => get('/Accounts');

export const create = data => post('/Accounts', data);

export const update = (sid, data) => put(`/Accounts/${sid}`, data);

export const remove = sid => del(`/Accounts/${sid}`);

export const listApiKeys = sid => get(`/Accounts/${sid}/ApiKeys`);

export const listApplications = sid => get(`/Accounts/${sid}/Applications`);

export const listSpeechCredentials = sid => get(`/Accounts/${sid}/SpeechCredentials`);

export const listAlerts = (sid, params) => get(`/Accounts/${sid}/Alerts`, { params });

export const listRecentCalls = (sid, params) => (
  get(`/Accounts/${sid}/RecentCalls`, { params })
);

export const getRecentCall = (sid, sipCallId) => (
  get(`/Accounts/${sid}/RecentCalls/${sipCallId}`)
);

export const getRecentCallPcap = (sid, sipCallId) => (
  get(`/Accounts/${sid}/RecentCalls/${sipCallId}/pcap`, { responseType: 'blob' })
);

export const regenerateWebhookSecret = sid => (
  get(`/Accounts/${sid}/WebhookSecret`, { params: { regenerate: true } })
);

export const enableSubspaceTeleport = (sid, { destination }) => (
  post(`/Accounts/${sid}/SubspaceTeleport`, { destination })
);

export const disableSubspaceTeleport = sid => (
  del(`/Accounts/${sid}/SubspaceTeleport`)
);
