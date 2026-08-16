import { get, post, put, del } from '../client';

//=============================================================================
// Carriers (voip carriers) and their SIP / SMPP gateways
//=============================================================================

export const list = () => get('/VoipCarriers');

export const getCarrier = sid => get(`/VoipCarriers/${sid}`);

export const remove = sid => del(`/VoipCarriers/${sid}`);

//-----------------------------------------------------------------------------
// Carriers are created and updated under their service provider, but deleted
// and read from the flat collection. That asymmetry is the API's, not ours.
//-----------------------------------------------------------------------------
export const createForServiceProvider = (serviceProviderSid, data) => (
  post(`/ServiceProviders/${serviceProviderSid}/VoipCarriers`, data)
);

export const updateForServiceProvider = (serviceProviderSid, sid, data) => (
  put(`/ServiceProviders/${serviceProviderSid}/VoipCarriers/${sid}`, data)
);

export const listPredefined = () => get('/PredefinedCarriers');

//-----------------------------------------------------------------------------
// SIP gateways
//-----------------------------------------------------------------------------
export const listSipGateways = voipCarrierSid => (
  get('/SipGateways', { params: { voip_carrier_sid: voipCarrierSid } })
);

export const createSipGateway = data => post('/SipGateways', data);

export const updateSipGateway = (sid, data) => put(`/SipGateways/${sid}`, data);

export const removeSipGateway = sid => del(`/SipGateways/${sid}`);

//-----------------------------------------------------------------------------
// SMPP gateways
//-----------------------------------------------------------------------------
export const listSmppGateways = voipCarrierSid => (
  get('/SmppGateways', { params: { voip_carrier_sid: voipCarrierSid } })
);

export const createSmppGateway = data => post('/SmppGateways', data);

export const updateSmppGateway = (sid, data) => put(`/SmppGateways/${sid}`, data);

export const removeSmppGateway = sid => del(`/SmppGateways/${sid}`);

export const listSmpps = () => get('/Smpps');
