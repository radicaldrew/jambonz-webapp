import React, { useState, useEffect, useContext, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import { NotificationDispatchContext } from '../../../contexts/NotificationContext';
import {
  accountsApi,
  applicationsApi,
  authApi,
  carriersApi,
  serviceProvidersApi,
  session,
  displayMessage,
} from '../../../api';
import SetupTemplate from '../../templates/SetupTemplate';
import Form from '../../elements/Form';
import Button from '../../elements/Button';
import Input from '../../elements/Input';
import FormError from '../../blocks/FormError';
import Loader from '../../blocks/Loader';

const CreatePassword = () => {
  let history = useHistory();
  const dispatch = useContext(NotificationDispatchContext);
  useEffect(() => {
    document.title = `Create Password | Jambonz | Open Source CPAAS`;
  });

  // Refs
  const refPassword = useRef(null);
  const refPasswordConfirm = useRef(null);

  // Form inputs
  const [ password,        setPassword        ] = useState('');
  const [ passwordConfirm, setPasswordConfirm ] = useState('');

  // Invalid form inputs
  const [ invalidPassword,        setInvalidPassword        ] = useState(false);
  const [ invalidPasswordConfirm, setInvalidPasswordConfirm ] = useState(false);

  const [ showLoader, setShowLoader ] = useState(true);
  const [ errorMessage, setErrorMessage ] = useState('');

  // Handle Password visibility
  // (not using PasswordInput because need to manage if password is visible here
  // because showing password hides passwordConfirm input)
  const [ showPassword, setShowPassword ] = useState(false);
  const toggleShowPassword = () => setShowPassword(!showPassword);

  useEffect(() => {
    const getAPIData = async () => {
      try {
        if (!session.getUserSid()) {

          if (!session.isAuthenticated()) {
            history.push('/');
            dispatch({
              type: 'ADD',
              level: 'error',
              message: 'You must log in to view that page.',
            });
            return;
          }

          dispatch({
            type: 'ADD',
            level: 'error',
            message: 'The create password page can only be used once.',
          });

          //-----------------------------------------------------------------------------
          // Get account data
          //-----------------------------------------------------------------------------
          const [
            serviceProviders,
            accounts,
            applications,
            voipCarriers,
          ] = await Promise.all([
            serviceProvidersApi.list(),
            accountsApi.list(),
            applicationsApi.list(),
            carriersApi.list(),
          ]);

          //-----------------------------------------------------------------------------
          // Determine where to route user
          //-----------------------------------------------------------------------------
          if (
            (serviceProviders.length > 1) ||
            (accounts.length         > 1) ||
            (accounts.length         < 1) ||
            (applications.length     > 1) ||
            (voipCarriers.length     > 0)
          ) {
            history.push('/internal/accounts');
            return;
          }

          // const { sip_realm, registration_hook } = accounts[0];

          // if (
          //   (!sip_realm || !registration_hook) &&
          //   !applications.length
          // ) {
          //   history.push('/configure-account');
          //   return;
          // }

          // if (!applications.length) {
          //   history.push('/create-application');
          //   return;
          // }

          // if (!voipCarriers.length) {
          //   history.push('/configure-sip-trunk');
          //   return;
          // }

          history.push('/internal/accounts');
        }
      } catch (err) {
        if (err.status !== 401) {
          setErrorMessage(displayMessage(err));
          console.log(err);
        }
      } finally {
        setShowLoader(false);
      }
    };
    getAPIData();
    // eslint-disable-next-line
  }, []);

  const handleSubmit = async e => {
    try {
      e.preventDefault();
      setErrorMessage('');
      setInvalidPassword(false);
      setInvalidPasswordConfirm(false);

      if (!password) {
        setErrorMessage('Please provide a password');
        setInvalidPassword(true);
        if (!passwordConfirm) {
          setInvalidPasswordConfirm(true);
        }
        refPassword.current.focus();
        return;
      }

      if (!showPassword && !passwordConfirm) {
        setErrorMessage('Both fields are required');
        setInvalidPasswordConfirm(true);
        refPasswordConfirm.current.focus();
        return;
      }

      if (!showPassword && password !== passwordConfirm) {
        setErrorMessage('Passwords do not match');
        setInvalidPassword(true);
        setInvalidPasswordConfirm(true);
        refPassword.current.focus();
        return;
      }

      if (
        (password.length < 6) ||
        (!/\d/.test(password)) ||
        (!/[a-zA-Z]/.test(password))
      ) {
        setErrorMessage(
          <div>
            Password must:
            <ul>
              <li>Be at least 6 characters</li>
              <li>Contain at least one letter</li>
              <li>Contain at least one number</li>
            </ul>
          </div>
        );
        setInvalidPassword(true);
        setInvalidPasswordConfirm(true);
        refPassword.current.focus();
        return;
      }

      const userSid = session.getUserSid();
      const oldPassword = session.getOldPassword();

      if (!oldPassword) {
        history.push('/');
        dispatch({
          type: 'ADD',
          level: 'error',
          message: 'Your session has expired. Please log in again.',
        });
        return;
      }

      const response = await authApi.changePassword(userSid, {
        oldPassword,
        newPassword: password,
      });

      session.endPasswordChange();

      if (response.user_sid) {
        session.setToken(response.token);
      }

      // history.push('/configure-account');
      history.push('/internal/accounts');

    } catch(err) {
      console.log(err);
      session.clearSession();
      history.push('/');
      setErrorMessage('something went wrong, please log in and try again');
    }
  };

  return (
    showLoader ? (
      <Loader height="309px" />
    ) : (
      <SetupTemplate
        title="Create Password"
        subtitle="You must create a new password"
      >
        <Form onSubmit={handleSubmit}>
          <Input
            large
            allowShowPassword={showPassword}
            showPassword={showPassword}
            toggleShowPassword={toggleShowPassword}
            type={showPassword ? "text" : "password"}
            name="password"
            id="password"
            placeholder="New Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => {
              if (!showPassword && e.getModifierState('CapsLock')) {
                setErrorMessage('CAPSLOCK is enabled!');
              } else {
                setErrorMessage('');
              }
            }}
            ref={refPassword}
            invalid={invalidPassword}
            autoFocus
          />
          {!showPassword && (
            <Input
              large
              allowShowPassword
              showPassword={showPassword}
              toggleShowPassword={toggleShowPassword}
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              placeholder="Confirm New Password"
              value={passwordConfirm}
              onChange={e => setPasswordConfirm(e.target.value)}
              onKeyDown={e => {
                if (!showPassword && e.getModifierState('CapsLock')) {
                  setErrorMessage('CAPSLOCK is enabled!');
                } else {
                  setErrorMessage('');
                }
              }}
              ref={refPasswordConfirm}
              invalid={invalidPasswordConfirm}
            />
          )}
          {errorMessage && (
            <FormError message={errorMessage} />
          )}
          <Button
            large
            fullWidth
          >
            Create Password
          </Button>
        </Form>
      </SetupTemplate>
    )
  );
};

export default CreatePassword;
