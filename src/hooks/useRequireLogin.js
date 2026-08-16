import { useCallback, useContext } from 'react';
import { useHistory } from 'react-router-dom';
import { NotificationDispatchContext } from '../contexts/NotificationContext';
import { isAuthenticated } from '../api/session';

//=============================================================================
// Guard for handlers that need a logged in user.
//
//   const requireLogin = useRequireLogin();
//   ...
//   if (!requireLogin()) return;
//
// Returns true when there is a session, otherwise sends the user back to the
// login page with a notification and returns false.
//=============================================================================

const useRequireLogin = () => {
  const history = useHistory();
  const dispatch = useContext(NotificationDispatchContext);

  return useCallback(() => {
    if (isAuthenticated()) {
      return true;
    }
    history.push('/');
    dispatch({
      type: 'ADD',
      level: 'error',
      message: 'You must log in to view that page.',
    });
    return false;
  }, [history, dispatch]);
};

export default useRequireLogin;
