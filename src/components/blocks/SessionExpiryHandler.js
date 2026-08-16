import { useContext, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { NotificationDispatchContext } from '../../contexts/NotificationContext';
import { onSessionExpired } from '../../api/client';

//=============================================================================
// Reacts to the api client reporting an expired session.
//
// Renders nothing. It has to live inside the Router so it can use history,
// which is why this is a component rather than a call in App.
//=============================================================================

const SessionExpiryHandler = () => {
  const history = useHistory();
  const dispatch = useContext(NotificationDispatchContext);

  useEffect(() => (
    onSessionExpired(() => {
      history.push('/');
      dispatch({
        type: 'ADD',
        level: 'error',
        message: 'Your session has expired. Please log in and try again.',
      });
    })
  ), [history, dispatch]);

  return null;
};

export default SessionExpiryHandler;
