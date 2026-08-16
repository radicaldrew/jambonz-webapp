import React, { useEffect, useContext } from 'react';
import InternalTemplate from '../../templates/InternalTemplate';
import TableContent from '../../blocks/TableContent.js';
import { ServiceProviderValueContext } from '../../../contexts/ServiceProviderContext';
import {
  accountsApi,
  applicationsApi,
  msTeamsTenantsApi,
  phoneNumbersApi,
  serviceProvidersApi,
  displayMessage,
} from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';
import useRequireLogin from '../../../hooks/useRequireLogin';

const AccountsList = () => {
  const currentServiceProvider = useContext(ServiceProviderValueContext);
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  useEffect(() => {
    document.title = `Accounts | Jambonz | Open Source CPAAS`;
  });

  //=============================================================================
  // Get accounts
  //=============================================================================
  const getAccounts = async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      if(!currentServiceProvider) return [];
      const accounts = await serviceProvidersApi.listAccounts(currentServiceProvider);
      const simplifiedAccounts = accounts.map(a => ({
        sid:         a.account_sid,
        name:        a.name,
        sip_realm:   a.sip_realm,
        url_reg:     a.registration_hook && a.registration_hook.url,
        url_queue:   a.queue_event_hook && a.queue_event_hook.url,
        subspace_enabled: a.subspace_sip_teleport_id ? 'Enabled' : ''
      }));
      return(simplifiedAccounts);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get account data' });
    }
  };

  //=============================================================================
  // Delete account
  //=============================================================================
  const formatAccountToDelete = account => {
    const items = [
      { name: 'Name:'                  , content: account.name      || '[none]' },
      { name: 'SIP Realm:'             , content: account.sip_realm || '[none]' },
      { name: 'Registration Webhook:'  , content: account.url_reg   || '[none]' },
    ];
    return items;
  };
  const deleteAccount = async accountToDelete => {
    try {
      if (!requireLogin()) {
        return;
      }

      // Check if any application, phone number, or MS Teams tenant uses this account
      // or if the account has any API keys
      const [
        applications,
        phoneNumbers,
        msTeamsTenants,
        apiKeys,
      ] = await Promise.all([
        applicationsApi.list(),
        phoneNumbersApi.list(),
        msTeamsTenantsApi.list(),
        accountsApi.listApiKeys(accountToDelete.sid),
      ]);

      const accountApps = applications.filter(app => (
        app.account_sid === accountToDelete.sid
      ));
      const accountPhoneNumbers = phoneNumbers.filter(p => (
        p.account_sid === accountToDelete.sid
      ));
      const accountMsTeamsTenants = msTeamsTenants.filter(tenant => (
        tenant.account_sid === accountToDelete.sid
      ));
      let errorMessages = [];
      for (const app of accountApps) {
        errorMessages.push(`Application: ${app.name}`);
      }
      for (const num of accountPhoneNumbers) {
        errorMessages.push(`Phone Number: ${num.number}`);
      }
      for (const tenant of accountMsTeamsTenants) {
        errorMessages.push(`Microsoft Teams Tenant: ${tenant.tenant_fqdn}`);
      }
      for (const apiKey of apiKeys) {
        const maskLength = apiKey.token.length - 4;
        const maskedPortion = apiKey.token.substring(0, maskLength).replace(/[a-zA-Z0-9]/g, '*');
        const revealedPortion = apiKey.token.substring(maskLength);
        const maskedToken = `${maskedPortion}${revealedPortion}`;
        errorMessages.push(`API Key: ${maskedToken}`);
      }
      if (errorMessages.length) {
        return (
          <React.Fragment>
            <p style={{ margin: '0.5rem 0' }}>
              This account cannot be deleted because it is in use by:
            </p>
            <ul style={{ margin: '0.5rem 0' }}>
              {errorMessages.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </React.Fragment>
        );
      }

      // Delete account
      await accountsApi.remove(accountToDelete.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.log(err);
      return displayMessage(err, 'Unable to delete account');
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      title="Accounts"
      addButtonText="Add an Account"
      addButtonLink="/internal/accounts/add"
    >
      <TableContent
        name="account"
        urlParam="accounts"
        getContent={getAccounts}
        columns={[
          { header: 'Name',                 key: 'name'      },
          { header: 'AccountSid',           key: 'sid'       },
          { header: 'SIP Realm',            key: 'sip_realm' },
          { header: 'Registration Webhook', key: 'url_reg'       },
          { header: 'Queue Event Webhook',  key: 'url_queue'       }
        ]}
        formatContentToDelete={formatAccountToDelete}
        deleteContent={deleteAccount}
      />
    </InternalTemplate>
  );
};

export default AccountsList;
