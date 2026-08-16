import { post, del } from '../client';

//=============================================================================
// API keys
//
// Note the casing: the API exposes these at /Apikeys, not /ApiKeys.
//=============================================================================

export const create = accountSid => post('/Apikeys', { account_sid: accountSid });

export const remove = sid => del(`/Apikeys/${sid}`);
