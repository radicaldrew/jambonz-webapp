//=============================================================================
// API layer
//
// Components import from here, never from axios directly:
//
//   import { accountsApi, ApiError } from '../../api';
//   const accounts = await accountsApi.list();
//
// Layering is one-way -- components -> resources -> client -> session/errors.
//=============================================================================

import * as accountsApi from './resources/accounts';
import * as apiKeysApi from './resources/apiKeys';
import * as applicationsApi from './resources/applications';
import * as authApi from './resources/auth';
import * as carriersApi from './resources/carriers';
import * as msTeamsTenantsApi from './resources/msTeamsTenants';
import * as phoneNumbersApi from './resources/phoneNumbers';
import * as sbcsApi from './resources/sbcs';
import * as serviceProvidersApi from './resources/serviceProviders';
import * as speechServicesApi from './resources/speechServices';
import * as session from './session';

export {
  session,
  accountsApi,
  apiKeysApi,
  applicationsApi,
  authApi,
  carriersApi,
  msTeamsTenantsApi,
  phoneNumbersApi,
  sbcsApi,
  serviceProvidersApi,
  speechServicesApi,
};

export { ApiError, displayMessage } from './errors';
export { onSessionExpired } from './client';
