import { get, post, put, del } from '../client';

//=============================================================================
// Phone numbers
//=============================================================================

export const list = () => get('/PhoneNumbers');

export const create = data => post('/PhoneNumbers', data);

export const update = (sid, data) => put(`/PhoneNumbers/${sid}`, data);

export const remove = sid => del(`/PhoneNumbers/${sid}`);

//-----------------------------------------------------------------------------
// Bulk assignment from the phone numbers table. Sequential on purpose: the
// list can be long and the API is not expecting a burst.
//-----------------------------------------------------------------------------
export const assignApplication = async (sids, applicationSid) => {
  for (const sid of sids) {
    await update(sid, { application_sid: applicationSid });
  }
};
