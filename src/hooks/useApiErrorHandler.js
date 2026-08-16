import { useCallback, useContext } from 'react';
import { useHistory } from 'react-router-dom';
import { NotificationDispatchContext } from '../contexts/NotificationContext';
import handleErrors from '../helpers/handleErrors';

//=============================================================================
// handleErrors with history and dispatch already wired up.
//
//   const handleApiError = useApiErrorHandler();
//   ...
//   catch (err) { handleApiError(err, { fallbackMessage: 'Unable to ...' }); }
//=============================================================================

const useApiErrorHandler = () => {
  const history = useHistory();
  const dispatch = useContext(NotificationDispatchContext);

  return useCallback((err, options = {}) => {
    handleErrors({ err, history, dispatch, ...options });
  }, [history, dispatch]);
};

export default useApiErrorHandler;
