import React, { useEffect } from 'react';
import InternalTemplate from '../../templates/InternalTemplate';
import TableContent from '../../blocks/TableContent.js';
import {
  accountsApi,
  applicationsApi,
  msTeamsTenantsApi,
  displayMessage,
} from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';
import useRequireLogin from '../../../hooks/useRequireLogin';

const MsTeamsTenantsList = () => {
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  useEffect(() => {
    document.title = `Microsoft Teams Tenants | Jambonz | Open Source CPAAS`;
  });

  //=============================================================================
  // Get data
  //=============================================================================
  const getMsTeamsTenants = async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      const [
        msTeamsTenants,
        accounts,
        applications,
      ] = await Promise.all([
        msTeamsTenantsApi.list(),
        accountsApi.list(),
        applicationsApi.list(),
      ]);

      const combinedData = msTeamsTenants.map(team => {
        const account     =     accounts.filter(a => a.account_sid      === team.account_sid    );
        const application = applications.filter(a => a.application_sid  === team.application_sid);
        return {
          sid:         team.ms_teams_tenant_sid,
          tenant_fqdn: team.tenant_fqdn,
          account:     account[0]     && account[0].name,
          application: application[0] && application[0].name,
        };
      });
      return(combinedData);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get Microsoft Teams Tenant data' });
    }
  };

  //=============================================================================
  // Delete Microsoft Teams Tenant
  //=============================================================================
  const formatTenantsToDelete = team => {
    return [
      { name: 'Domain Name:', content: team.tenant_fqdn || '[none]' },
      { name: 'Account:',     content: team.account     || '[none]' },
      { name: 'Application:', content: team.application || '[none]' },
    ];
  };
  const deleteTenant = async tenant => {
    try {
      if (!requireLogin()) {
        return;
      }
      await msTeamsTenantsApi.remove(tenant.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.log(err);
      return displayMessage(err, 'Unable to delete Microsoft Teams Tenant');
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      title="Microsoft Teams Tenants"
      addButtonText="Add a Microsoft Teams Tenant"
      addButtonLink="/internal/ms-teams-tenants/add"
    >
      <TableContent
        name="tenant"
        urlParam="ms-teams-tenants"
        getContent={getMsTeamsTenants}
        columns={[
          { header: 'Domain Name', key: 'tenant_fqdn' },
          { header: 'Account',     key: 'account'     },
          { header: 'Application', key: 'application' },
        ]}
        formatContentToDelete={formatTenantsToDelete}
        deleteContent={deleteTenant}
      />
    </InternalTemplate>
  );
};

export default MsTeamsTenantsList;
