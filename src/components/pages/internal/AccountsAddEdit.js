import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import InternalTemplate from '../../templates/InternalTemplate';
import AccountForm from '../../forms/AccountForm';
import TableContent from '../../blocks/TableContent.js';
import { accountsApi, apiKeysApi, displayMessage } from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';
import useRequireLogin from '../../../hooks/useRequireLogin';

const AccountsAddEdit = () => {
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  let { account_sid } = useParams();
  const pageTitle = account_sid ? 'Edit Account' : 'Add Account';
  useEffect(() => {
    document.title = `${pageTitle} | Jambonz | Open Source CPAAS`;
  });

  //=============================================================================
  // Get API keys
  //=============================================================================
  const getApiKeys = async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      const results = await accountsApi.listApiKeys(account_sid);
      const simplifiedApiKeys = results.map(a => {
        const { token } = a;
        const maskLength = token.length - 4;
        const maskedPortion = token.substring(0, maskLength).replace(/[a-zA-Z0-9]/g, '*');
        const revealedPortion = token.substring(maskLength);
        const maskedToken = `${maskedPortion}${revealedPortion}`;

        const { last_used } = a;
        let lastUsedString = 'Never used';
        if (last_used) {
          const currentDate = new Date();
          const lastUsedDate = new Date(last_used);
          currentDate.setHours(0,0,0,0);
          lastUsedDate.setHours(0,0,0,0);
          const daysDifference = Math.round((currentDate - lastUsedDate) / 1000 / 60 / 60 / 24);
          lastUsedString = daysDifference > 1
            ? `${daysDifference} days ago`
            : daysDifference === 1
              ? 'Yesterday'
              : daysDifference === 0
                ? 'Today'
                : 'Never used';
        }

        return {
          sid: a.api_key_sid,
          token: {
            type: 'masked',
            masked: maskedToken,
            revealed: token,
          },
          last_used: {
            type: 'normal',
            content: lastUsedString,
          },
        };
      });
      return(simplifiedApiKeys);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get API key data' });
    }
  };

  //=============================================================================
  // Create API key
  //=============================================================================
  const createApiKey = async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      const result = await apiKeysApi.create(account_sid);
      return result.token;
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to create API key' });
      if (err.status !== 401) {
        return 'error';
      }
    }
  };

  //=============================================================================
  // Delete API key
  //=============================================================================
  const formatApiKeyToDelete = apiKey => {
    const items = [
      { name: 'API Key:'   , content: apiKey.token.masked      || '[none]'     },
      { name: 'Last Used:' , content: apiKey.last_used.content || 'Never used' },
    ];
    return items;
  };
  const deleteApiKey = async apiKeyToDelete => {
    try {
      if (!requireLogin()) {
        return;
      }
      await apiKeysApi.remove(apiKeyToDelete.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.log(err);
      return displayMessage(err, 'Unable to delete API key');
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      type="form"
      title={pageTitle}
      breadcrumbs={[
        { name: 'Accounts', url: '/internal/accounts' },
        { name: pageTitle },
      ]}
      additionalTable={account_sid && (
        <TableContent
          name="API key"
          getContent={getApiKeys}
          columns={[
            { header: 'API Key',   key: 'token',     width: '27rem', fontWeight: 'normal' },
            { header: 'Last Used', key: 'last_used', width: '10rem' },
          ]}
          addContent={createApiKey}
          formatContentToDelete={formatApiKeyToDelete}
          deleteContent={deleteApiKey}
          rowsHaveDeleteButtons
        />
      )}
    >
      <AccountForm
        type={account_sid ? 'edit' : 'add'}
        account_sid={account_sid}
      />
    </InternalTemplate>
  );
};

export default AccountsAddEdit;
