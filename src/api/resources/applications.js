import { get, post, put, del } from '../client';

//=============================================================================
// Applications
//=============================================================================

export const list = () => get('/Applications');

export const create = data => post('/Applications', data);

export const update = (sid, data) => put(`/Applications/${sid}`, data);

export const remove = sid => del(`/Applications/${sid}`);
