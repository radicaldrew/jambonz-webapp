import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sbcsApi } from '../../api';
import useApiErrorHandler from '../../hooks/useApiErrorHandler';
import useRequireLogin from '../../hooks/useRequireLogin';
// import { ServiceProviderValueContext } from '../../contexts/ServiceProviderContext';

const Container = styled.div`
  margin-top: 0.25rem;
  ${props => props.centered && `
    display: flex;
    flex-direction: column;
    align-items: center;
    & ul {
      padding: 0;
      margin-bottom: 0;
    }
  `}
`;

const Sbcs = props => {
  const handleApiError = useApiErrorHandler();
  const requireLogin = useRequireLogin();
  // const currentServiceProvider = useContext(ServiceProviderValueContext);
  const [ sbcs, setSbcs ] = useState('');
  useEffect(() => {
    const getAPIData = async () => {
      try {
        if (!requireLogin()) {
          return;
        }
        // setSbcs(await sbcsApi.listForServiceProvider(currentServiceProvider));
        setSbcs(await sbcsApi.list());
      } catch (err) {
        handleApiError(err);
      }
    };
    getAPIData();
    // eslint-disable-next-line
  }, []);

  const text = 'Have your SIP trunking provider(s) send calls to';
  return (
    sbcs.length > 1
      ? <Container centered={props.centered}>
          {text}:
          <ul>
            {sbcs.map(sbc => (
              <li key={sbc.sbc_address_sid}>
                {`${sbc.ipv4}:${sbc.port}`}
              </li>
            ))}
          </ul>
        </Container>
      : sbcs.length === 1
        ? <Container>
            {text} {sbcs[0].ipv4}:{sbcs[0].port}
          </Container>
        : null
  );
};

export default Sbcs;
