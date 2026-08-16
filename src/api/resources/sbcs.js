import { get } from '../client';

//=============================================================================
// SBCs
//=============================================================================

export const list = () => get('/Sbcs');

export const listForServiceProvider = serviceProviderSid => (
  get('/Sbcs', { params: { service_provider_sid: serviceProviderSid } })
);
