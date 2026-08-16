/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/react-in-jsx-scope */
import React, { useContext, useState, useEffect } from "react";
import moment from "moment";
import styled from "styled-components/macro";
import InternalTemplate from "../../templates/InternalTemplate";
import Button from "../../../components/elements/Button";
import InputGroup from "../../../components/elements/InputGroup";
import Label from "../../../components/elements/Label";
import Select from "../../../components/elements/Select";
import AntdTable from "../../../components/blocks/AntdTable";
import { ServiceProviderValueContext } from '../../../contexts/ServiceProviderContext';
import { accountsApi, serviceProvidersApi } from '../../../api';
import useApiErrorHandler from '../../../hooks/useApiErrorHandler';

const StyledButton = styled(Button)`
  & > span {
    height: 2rem;
  }
`;

const StyledInputGroup = styled(InputGroup)`
  padding: 1rem 1rem 0;
`;

const AccountSelect = styled(Select)`
  min-width: 150px;
`;

const AlertsIndex = () => {
  const handleApiError = useApiErrorHandler();
  const currentServiceProvider = useContext(ServiceProviderValueContext);

  // Table props
  const [alertsData, setAlertsData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowCount, setRowCount] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Filter values
  const [account, setAccount] = useState("");
  const [accountList, setAccountList] = useState([]);
  const [attemptedAt, setAttemptedAt] = useState("today");

  //=============================================================================
  // Define Table props
  //=============================================================================
  const Columns = [
    {
      title: "Date",
      dataIndex: "time",
      key: "time",
      width: 250,
    },
    {
      title: "Message",
      dataIndex: "message",
      key: "message",
      width: 250,
    },
  ];
  const { height } = window.screen;

  const renderPagination = (page, type, originElement) => {
    let node = originElement;

    switch (type) {
      case "page":
        node = <StyledButton gray={currentPage !== page}>{page}</StyledButton>;
        break;
      case "prev":
        node = <StyledButton>{`<`}</StyledButton>;
        break;
      case "next":
        node = <StyledButton>{`>`}</StyledButton>;
        break;
      default:
    }

    return node;
  };
  //=============================================================================
  // Get alerts
  //=============================================================================
  const getAlerts = async () => {
    let isMounted = true;
    try {
      let filter = {
        page: currentPage,
        count: rowCount,
      };

      if (!account) {
        setAlertsData([]);
        setTotalCount(0);
        return;
      }

      setLoading(true);

      switch (attemptedAt) {
        case "today":
          filter.start = moment().startOf("date").toISOString();
          break;
        case "7d":
          filter.days = 7;
          break;
        default:
      }

      const alerts = await accountsApi.listAlerts(account, { ...filter });

      if (isMounted) {
        const { total, data } = alerts;
        const simplififedAlerts = data.map((alert, index) => ({
          ...alert,
          id: index,
          time: alert.time
            ? moment(alert.time).format("YYYY MM.DD hh:mm a")
            : "",
          message: alert.message,
        }));

        setAlertsData(simplififedAlerts);
        setTotalCount(total);
      }
    } catch (err) {
      handleApiError(err);
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (currentPage === 1) {
      getAlerts();
    } else {
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, attemptedAt]);

  useEffect(() => {
    getAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, rowCount]);

  useEffect(() => {
    if (currentServiceProvider) {
      const getAccounts = async () => {
        let isMounted = true;

        try {
          setLoading(true);
          const accounts = await serviceProvidersApi.listAccountsSorted(currentServiceProvider);

          setAccountList(accounts);
          setAccount(accounts.length ? accounts[0].account_sid : "");
        } catch (err) {
          handleApiError(err);
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      };

      getAccounts();
    } else {
      setAccountList([]);
    }
  }, [currentServiceProvider]);

  return (
    <InternalTemplate title="Alerts">
      <StyledInputGroup flexEnd space>
        <Label indented htmlFor="account">
          Account
        </Label>
        <AccountSelect
          name="account"
          id="account"
          value={account}
          onChange={(e) => setAccount(e.target.value)}
        >
          {accountList.map((acc) => (
            <option key={acc.account_sid} value={acc.account_sid}>{acc.name}</option>
          ))}
        </AccountSelect>
        <Label middle htmlFor="daterange">
          Date
        </Label>
        <Select
          name="daterange"
          id="daterange"
          value={attemptedAt}
          onChange={(e) => setAttemptedAt(e.target.value)}
        >
          <option value="today">today</option>
          <option value="7d">last 7d</option>
        </Select>
      </StyledInputGroup>
      <AntdTable
        dataSource={alertsData}
        columns={Columns}
        rowKey="id"
        loading={loading}
        pagination={{
          position: ["bottomCenter"],
          onChange: (page, size) => {
            setCurrentPage(page);
            setRowCount(size);
          },
          showTotal: (total) => `Total: ${total} records`,
          current: currentPage,
          total: totalCount,
          pageSize: rowCount,
          pageSizeOptions: [25, 50, 100],
          showSizeChanger: true,
          itemRender: renderPagination,
          showLessItems: true,
        }}
        scroll={{ y: Math.max(height - 660, 200) }}
      />
    </InternalTemplate>
  );
};

export default AlertsIndex;
