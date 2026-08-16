import React, { useState, createContext, useContext } from 'react';
import { serviceProvidersApi, displayMessage } from '../api';
import { NotificationDispatchContext } from './NotificationContext';

export const ShowMsTeamsStateContext = createContext();
export const ShowMsTeamsDispatchContext = createContext();

export function ShowMsTeamsProvider(props) {
  const dispatch = useContext(NotificationDispatchContext);
  const [ showMsTeams, setShowMsTeams ] = useState(false);

  const getMsTeamsData = async () => {
    try {
      const serviceProviders = await serviceProvidersApi.list();
      setShowMsTeams(Boolean(serviceProviders[0].ms_teams_fqdn));
    } catch (err) {
      dispatch({
        type: 'ADD',
        level: 'error',
        message: displayMessage(err),
      });
      console.log(err);
    }
  };

  return (
    <ShowMsTeamsStateContext.Provider value={showMsTeams}>
      <ShowMsTeamsDispatchContext.Provider value={getMsTeamsData}>
        {props.children}
      </ShowMsTeamsDispatchContext.Provider>
    </ShowMsTeamsStateContext.Provider>
  );
};
