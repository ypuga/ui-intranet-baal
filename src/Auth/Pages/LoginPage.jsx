import { Box, CssBaseline } from '@mui/material';
import React from 'react';
import HeaderLogin from '../Components/HeaderLogin';
import LoginView from '../Views/LoginView';
import LoginBackground from '../../assets/LoginBackground.png';

const LoginPage = () => {
  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          width: '100%',
          minHeight: '100vh',
          boxSizing: 'border-box',
          backgroundImage: `url(${LoginBackground})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            padding: '50px',
            width: '50vh',
            marginTop: '50px',
            marginLeft: '15px',
            borderRadius: '10px',
            backgroundColor: 'white',
            boxShadow:
              'rgba(0, 0, 0, 0.07) 0px 1px 2px, rgba(0, 0, 0, 0.07) 0px 2px 4px, rgba(0, 0, 0, 0.07) 0px 4px 8px, rgba(0, 0, 0, 0.07) 0px 8px 16px, rgba(0, 0, 0, 0.07) 0px 16px 32px, rgba(0, 0, 0, 0.07) 0px 32px 64px;',
          }}
        >
          <HeaderLogin />
          <Box>
            <LoginView />
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default LoginPage;
