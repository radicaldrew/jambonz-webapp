import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import useRequireLogin from '../../../hooks/useRequireLogin';
import SetupTemplate from '../../templates/SetupTemplate';
import Button from '../../elements/Button';

const SetupComplete = () => {
  const history = useHistory();
  const requireLogin = useRequireLogin();
  useEffect(() => {
    document.title = `Setup Complete | Jambonz | Open Source CPAAS`;
  });

  useEffect(() => {
    requireLogin();
  }, [requireLogin]);

  return (
    <SetupTemplate
      title="Setup Complete!"
      progress={4}
    >
      <Button
        large
        fullWidth
        onClick={() => {
          history.push('/internal/accounts');
        }}
      >
        Continue to account
      </Button>
    </SetupTemplate>
  );
};

export default SetupComplete;
