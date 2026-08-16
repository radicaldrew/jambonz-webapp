/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components/macro';

import InternalTemplate from '../../templates/InternalTemplate';
import TableContent from '../../blocks/TableContent.js';
import sortSipGateways from '../../../helpers/sortSipGateways';
import { ServiceProviderValueContext } from '../../../contexts/ServiceProviderContext';
import InputGroup from '../../../components/elements/InputGroup';
import Select from '../../../components/elements/Select';
import {
  carriersApi,
  serviceProvidersApi,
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

const CarriersList = () => {
  const currentServiceProvider = useContext(ServiceProviderValueContext);
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  const location = useLocation();
  const locationAccountSid = new URLSearchParams(location.search).get('account_sid');

  const [accountSid, setAccountSid] = useState('');
  const [accountList, setAccountList] = useState([]);

  useEffect(() => {
    document.title = `Carriers | Jambonz | Open Source CPAAS`;
  }, []);

  //=============================================================================
  // Get accounts
  //=============================================================================
  useEffect(() => {
    if (currentServiceProvider) {
      const getAccounts = async () => {
        try {
          const accounts = await serviceProvidersApi.listAccountsSorted(currentServiceProvider);

          if (locationAccountSid) {
            setAccountSid(locationAccountSid);
          }

          setAccountList(accounts);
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
  // Get sip trunks
  //=============================================================================
  const getCarriers = async () => {
    try {
      if (!requireLogin()) {
        return;
      }
      if(!currentServiceProvider) return [];
      if (!accountList.length) return [];
      // Get all SIP trunks
      const trunks = await serviceProvidersApi.listVoipCarriers(currentServiceProvider);

      const trunkResultsFiltered = accountSid ?
        trunks.filter(t => t.account_sid === accountSid) :
        trunks.filter(t => t.account_sid === null);

      // Add appropriate gateways to each trunk
      const trunkMap = {};
      for (const t of trunkResultsFiltered) {
        trunkMap[t.voip_carrier_sid] = await carriersApi.listSipGateways(t.voip_carrier_sid);
      }

      const trunksWithGateways = trunkResultsFiltered.map(t => {
        const gateways = trunkMap[t.voip_carrier_sid] || [];
        sortSipGateways(gateways);
        return {
          ...t,
          gateways,
        };
      });

      const simplifiedCarriers = trunksWithGateways.map(t => ({
        sid:            t.voip_carrier_sid,
        name:           t.name,
        status:    t.is_active === 1 ? "active" : "inactive",
        gatewaysConcat: `${
          t.gateways.filter((item) => item.inbound === 1).length
        } inbound, ${
          t.gateways.filter((item) => item.outbound === 1).length
        } outbound`,
        gatewaysList:   t.gateways.map(g => `${g.ipv4}:${g.port}`),
        gatewaysSid:    t.gateways.map(g => g.sip_gateway_sid),
      }));
      return(simplifiedCarriers);
    } catch (err) {
      handleApiError(err, { fallbackMessage: 'Unable to get SIP trunk data' });
    }
  };

  //=============================================================================
  // Delete sip trunk
  //=============================================================================
  const formatCarrierToDelete = trunk => {
    const gatewayName = trunk.gatewaysList.length > 1
      ? 'SIP Gateways:'
      : 'SIP Gateway:';

      return [
      { name: 'Name:',        content: trunk.name        || '[none]' },
      { name: 'Status:', content: trunk.status || '[none]' },
      { name: gatewayName, content: trunk.gatewaysConcat || '[none]' },
    ];
  };
  const deleteCarrier = async carrierToDelete => {
    try {
      if (!requireLogin()) {
        return;
      }
      // delete associated gateways
      for (const sid of carrierToDelete.gatewaysSid) {
        await carriersApi.removeSipGateway(sid);
      }
      // delete sip trunk
      await carriersApi.remove(carrierToDelete.sid);
      return 'success';
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.log(err);
      return displayMessage(err, 'Unable to delete SIP trunk');
    }
  };

  //=============================================================================
  // Render
  //=============================================================================
  return (
    <InternalTemplate
      title="Carriers"
      addButtonText="Add a Carrier"
      addButtonLink="/internal/carriers/add"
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
        name="Carrier"
        urlParam="carriers"
        getContent={getCarriers}
        columns={[
          { header: 'Name',         key: 'name'           },
          { header: 'Status', key: 'status' },
          { header: 'Gateways', key: 'gatewaysConcat' },
        ]}
        formatContentToDelete={formatCarrierToDelete}
        deleteContent={deleteCarrier}
      />
    </InternalTemplate>
  );
};

export default CarriersList;
