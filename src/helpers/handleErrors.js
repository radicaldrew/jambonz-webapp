import { displayMessage } from '../api/errors';

//=============================================================================
// Turn a failed API call into something the user sees.
//
// A 401 is deliberately not handled here. The api client clears the session
// and notifies SessionExpiryHandler as soon as one comes back, so handling it
// again per call site would double up the redirect and the notification.
//=============================================================================

const handleErrors = ({ err, history, dispatch, redirect, setErrorMessage, fallbackMessage, preferFallback }) => {

  if (err && err.status === 401) {
    return;
  }

  const errorMessage = displayMessage(err, fallbackMessage, { preferFallback });

  if (setErrorMessage) {
    setErrorMessage(errorMessage);
  } else {
    dispatch({
      type: 'ADD',
      level: 'error',
      message: errorMessage,
    });
  }

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  if (redirect) {
    history.push(redirect);
  }
};

export default handleErrors;
