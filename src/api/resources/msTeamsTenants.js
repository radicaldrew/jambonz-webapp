import { get, post, put, del } from '../client';

//=============================================================================
// Microsoft Teams tenants
//=============================================================================

export const list = () => get('/MicrosoftTeamsTenants');

export const create = data => post('/MicrosoftTeamsTenants', data);

export const update = (sid, data) => put(`/MicrosoftTeamsTenants/${sid}`, data);

export const remove = sid => del(`/MicrosoftTeamsTenants/${sid}`);
