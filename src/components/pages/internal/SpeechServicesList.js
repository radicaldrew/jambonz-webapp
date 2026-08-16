/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components/macro';

import InternalTemplate from '../../templates/InternalTemplate';
import TableContent from '../../../components/blocks/TableContent';
import { ServiceProviderValueContext } from '../../../contexts/ServiceProviderContext';
import InputGroup from '../../../components/elements/InputGroup';
import Select from '../../../components/elements/Select';
import {
  serviceProvidersApi,
  speechServicesApi,
  displayMessage,
} from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';
import useRequireLogin from '../../../hooks/useRequireLogin';

const FilterLabel = styled.span`
  color: #231f20;
  text-align: right;
  font-size: 14px;
  margin-left: 1rem;
  margin-right: 0.5rem;
`;

const StyledInputGroup = styled(InputGroup)`
  padding: 1rem 1rem 0;

  @media (max-width: 767.98px) {
    display: grid;
    grid-template-columns: auto 1fr auto 1fr;
    grid-row-gap: 1rem;
  }

  @media (max-width: 575.98px) {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-row-gap: 1rem;
  }
`;

const AccountSelect = styled(Select)`
  min-width: 150px;
`;

const SpeechServicesList = () => {
  const currentServiceProvider = useContext(ServiceProviderValueContext);
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  const location = useLocation();
  const locationAccountSid = new URLSearchParams(location.search).get('account_sid');

  const [accountSid, setAccountSid] = useState('');
  const [accountList, setAccountList] = useState([]);

  //=============================================================================
  // Get accounts
  //=============================================================================
  useEffect(() => {
    if (currentServiceProvider) {
      const getAccounts = async () => {
        try {
          setAccountList(await serviceProvidersApi.listAccountsSorted(currentServiceProvider));

          if (locationAccountSid) {
            setAccountSid(locationAccountSid);
          }
        } catch (err) {
          handleApiError(err);
        }
      };

      getAccounts();
    } else {
      setAccountList([]);
    }
  }, [currentServiceProvider]);

  //=============================================================================
  // Get speech services
  //=============================================================================
  const getSpeechServices = async () => {
    try {
      if (!requireLogin()) {
        return;
      }

      if(!currentServiceProvider) return [];

      const speechServices = accountSid
        ? await speechServicesApi.listForAccount(accountSid)
        : await speechServicesApi.listForServiceProvider(currentServiceProvider);

      const credentialTestPromises = speechServices.map(s => {
        if (s.use_for_stt || s.use_for_tts) {
          return speechServicesApi.test(
            currentServiceProvider,
            s.speech_credential_sid,
          );
        }
        return null;
      });

      const testResposes = await Promise.all(credentialTestPromises);

      const cleanedUpSpeechServices = speechServices.map((s, i) => {
        const testResults = testResposes[i];

        let content = null;
        let title = null;

        if (s.use_for_tts && s.use_for_stt) {

          if (testResults.tts.status === 'ok' && testResults.stt.status === 'ok') {
            content = 'ok';
            title = 'Connection test successful';
          } else {
            content = 'fail';

            if (testResults.tts.reason && testResults.stt.reason) {

              if (testResults.tts.reason === testResults.stt.reason) {
                title = testResults.tts.reason;
              } else {
                title = `TTS: ${testResults.tts.reason}. STT: ${testResults.stt.reason}`;
              }

            } else if (testResults.tts.reason) {
              title = `TTS: ${testResults.tts.reason}`;

            } else if (testResults.stt.reason) {
              title = `STT: ${testResults.stt.reason}`;
            }
          }

        } else if (s.use_for_tts) {

          content = testResults.tts.status;
          title = testResults.tts.status === 'ok'
            ? 'Connection test successful'
            : testResults.tts.reason;

        } else if (s.use_for_stt) {

          content = testResults.stt.status;
          title = testResults.stt.status === 'ok'
            ? 'Connection test successful'
            : testResults.stt.reason;

        }

        const { last_used } = s;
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
          sid: s.speech_credential_sid,
          vendor: s.vendor,
          usage: (s.use_for_tts && s.use_for_stt) ? 'TTS/STT'
                : s.use_for_tts ? 'TTS'
                : s.use_for_stt ? 'STT'
                : 'Not in use',
          last_used: lastUsedString,
          status: {
            type: 'status',
            content,
            title,
          },
        };
      });
      return(cleanedUpSpeechServices);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get speech services' });
    }
  };

  //=============================================================================
  // Delete speech service
  //=============================================================================
  const formatSpeechServiceToDelete = s => {
    return [
      { name: 'Vendor',    content: s.vendor    || '[none]' },
      { name: 'Usage',     content: s.usage     || '[none]' },
      { name: 'Last Used', content: s.last_used || 'Never' },
    ];
  };
  const deleteSpeechService = async speechServiceToDelete => {
    try {
      if (!requireLogin()) {
        return;
      }

      // Delete speech service
      await speechServicesApi.remove(currentServiceProvider, speechServiceToDelete.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.error(err);
      return displayMessage(err, 'Unable to delete speech service');
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      type="normalTable"
      title="Speech Services"
      addButtonText="Add Speech Service"
      addButtonLink="/internal/speech-services/add"
    >
      <StyledInputGroup flexEnd space>
        <FilterLabel htmlFor="account">Used By:</FilterLabel>
        <AccountSelect
          name="account"
          id="account"
          value={accountSid}
          onChange={e => setAccountSid(e.target.value)}
        >
          <option value="">
            All accounts
          </option>
          {accountList.map((acc) => (
            <option key={acc.account_sid} value={acc.account_sid}>{acc.name}</option>
          ))}
        </AccountSelect>
      </StyledInputGroup>
      <TableContent
        normalTable
        name="speech service"
        urlParam="speech-services"
        getContent={getSpeechServices}
        columns={[
          { header: 'Vendor',    key: 'vendor',    bold: true          },
          { header: 'Usage',     key: 'usage',                         },
          { header: 'Last Used', key: 'last_used',                     },
          { header: 'Status',    key: 'status',    textAlign: 'center' },
        ]}
        formatContentToDelete={formatSpeechServiceToDelete}
        deleteContent={deleteSpeechService}
      />
    </InternalTemplate>
  );
};

export default SpeechServicesList;
