import React, { useState, useEffect, useContext, useCallback } from 'react';
import InternalTemplate from '../../templates/InternalTemplate';
import TableContent from '../../blocks/TableContent.js';
import phoneNumberFormat from '../../../helpers/phoneNumberFormat';
import { ServiceProviderValueContext } from '../../../contexts/ServiceProviderContext';
import {
  phoneNumbersApi,
  serviceProvidersApi,
  displayMessage,
} from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';
import useRequireLogin from '../../../hooks/useRequireLogin';

const PhoneNumbersList = () => {
  const currentServiceProvider = useContext(ServiceProviderValueContext);
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();

  useEffect(() => {
    document.title = `Phone Number Routing | Jambonz | Open Source CPAAS`;
  }, []);

  //=============================================================================
  // Get phone numbers
  //=============================================================================
  const getPhoneNumbers = useCallback(async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      if(!currentServiceProvider) return [];
      const [
        phoneNumbers,
        accounts,
        applications,
        sipTrunks,
      ] = await Promise.all([
        serviceProvidersApi.listPhoneNumbers(currentServiceProvider),
        serviceProvidersApi.listAccounts(currentServiceProvider),
        serviceProvidersApi.listApplications(currentServiceProvider),
        serviceProvidersApi.listVoipCarriers(currentServiceProvider),
      ]);

      // sort all applications and store to state for use in bulk editing
      const allApplications = [...applications, ];
      allApplications.sort((a, b) => {
        let valA = (a.name && a.name.toLowerCase()) || '';
        let valB = (b.name && b.name.toLowerCase()) || '';
        const result = valA > valB ? 1 : valA < valB ? -1 : 0;
        return result;
      });
      const applicationsForBulk = allApplications.map(app => ({
        name: app.name,
        application_sid: app.application_sid,
      }));
      applicationsForBulk.push({
        name: '- None -',
        application_sid: null,
      });
      setApplications(applicationsForBulk);

      const combinedData = phoneNumbers.map((p, i) => {
        const account     =     accounts.filter(a => a.account_sid      === p.account_sid      );
        const application = applications.filter(a => a.application_sid  === p.application_sid  );
        const sipTrunk    =    sipTrunks.filter(a => a.voip_carrier_sid === p.voip_carrier_sid );
        return {
          sid:         p.phone_number_sid,
          number:      phoneNumberFormat(p.number),
          account:     account[0]     && account[0].name,
          application: application[0] && application[0].name,
          sipTrunk:    sipTrunk[0]    && sipTrunk[0].name,
        };
      });
      return(combinedData);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get phone number data' });
    }
  }, [currentServiceProvider, handleApiError, requireLogin]);

  //=============================================================================
  // Delete phone number
  //=============================================================================
  const formatPhoneNumberToDelete = p => {
    return [
      { name: 'Number:',      content: p.number      || '[none]' },
      { name: 'SIP Trunk:',   content: p.sipTrunk    || '[none]' },
      { name: 'Account:',     content: p.account     || '[none]' },
      { name: 'Application:', content: p.application || '[none]' },
    ];
  };
  const deletePhoneNumber = async phoneNumber => {
    try {
      if (!requireLogin()) {
        return;
      }
      await phoneNumbersApi.remove(phoneNumber.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.log(err);
      return displayMessage(err, 'Unable to delete phone number');
    }
  };

  //=============================================================================
  // Bulk Edit Applications
  //=============================================================================
  const [ applications, setApplications ] = useState([]);
  const handleBulkEditApplications = async (phoneNumberSids, application) => {
    try {
      if (!requireLogin()) {
        return;
      }
      await phoneNumbersApi.assignApplication(
        phoneNumberSids,
        application.application_sid,
      );
      return true;
    } catch (err) {
      handleApiError(err);
      return false;
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      title="Phone Number Routing"
      addButtonText="Add a Phone Number"
      addButtonLink="/internal/phone-numbers/add"
    >
      <TableContent
        withCheckboxes
        name="phone number"
        urlParam="phone-numbers"
        getContent={getPhoneNumbers}
        columns={[
          { header: 'Number',      key: 'number'      },
          { header: 'SIP Trunk',   key: 'sipTrunk'    },
          { header: 'Account',     key: 'account'     },
          { header: 'Application', key: 'application' },
        ]}
        formatContentToDelete={formatPhoneNumberToDelete}
        deleteContent={deletePhoneNumber}
        bulkMenuItems={applications}
        bulkAction={handleBulkEditApplications}
      />
    </InternalTemplate>
  );
};

export default PhoneNumbersList;
