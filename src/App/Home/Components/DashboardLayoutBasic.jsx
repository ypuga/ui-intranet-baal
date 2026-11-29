import * as React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import logoBow from '../../../assets/NLBOW.png';
import { createTheme } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import AssuredWorkloadIcon from '@mui/icons-material/AssuredWorkload';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import SavingsIcon from '@mui/icons-material/Savings';
import { useNavigate, useLocation } from 'react-router-dom';
import { AccountBalanceWallet, AddCard, ChecklistRtl, CreditCard, Money } from '@mui/icons-material';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import { useDispatch, useSelector } from 'react-redux';
import { logOutApp } from '../../../Store/Authetication/Thunks';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';

const NAVIGATION = [
  {
    segment: 'home',
    title: 'Inicio',
    icon: <DashboardIcon />,
  },
  {
    kind: 'header',
    title: 'Prospectos',
  },
  {
    segment: 'prospectos/altaCliente',
    title: 'Alta de cliente',
    icon: <AssuredWorkloadIcon />,
  },
  {
    kind: 'divider',
  },
  {
    kind: 'header',
    title: 'Clientes',
  },
  {
    segment: 'clientes/solicitar',
    title: 'Nueva Solicitud',
    icon: <ChecklistRtl />,
    children: [
      {
        segment: 'cuenta-clientes',
        title: 'Cuenta',
        icon: <SavingsIcon />,
      },
      {
        segment: 'tdc',
        title: 'Tarjeta de crédito',
        icon: <CreditCard />,
      },
      {
        segment: 'crp',
        title: 'Crédito personal',
        icon: <Money />,
      },
      {
        segment: 'crm',
        title: 'Crédito moto',
        icon: <TwoWheelerIcon />,
      },
      {
        segment: 'portabilidad-nomina',
        title: 'Portabilidad de nómina',
        icon: <RequestQuoteIcon />,
      },
    ],
  },
  {
    segment: 'finalizar',
    title: 'Finalizar trámites',
    icon: <AssignmentTurnedInIcon />,
    children: [
      {
        segment: 'tdc',
        title: 'Tarjeta de crédito',
        icon: <AddCard />,
      },
      {
        segment: 'crm',
        title: 'Crédito moto',
        icon: <TwoWheelerIcon />,
      },
    ]
  },
  {
    kind: 'divider',
  },
  {
    kind: 'header',
    title: 'Ejecutivos',
  },
  {
    segment: 'ejecutivo/cartera',
    title: 'Cartera de clientes',
    icon: <AccountBalanceWallet />,
  },
  {
    segment: 'ejecutivo/clientes',
    title: 'Buscador de clientes',
    icon: <PersonSearchIcon />,
  },
];

const PROMOTOR_CREDITOS_NAVIGATION = [
  {
    segment: 'home',
    title: 'Inicio',
    icon: <DashboardIcon />,
  },
  {
    segment: 'prospectos/prospectos',
    title: 'Solicitud de tarjeta de crédito',
    icon: <CreditCard />,
  },
  {
    segment: 'ejecutivo/cartera',
    title: 'Cartera de clientes',
    icon: <AccountBalanceWallet />,
  },
  {
    segment: 'ejecutivo/clientes',
    title: 'Buscador de clientes',
    icon: <PersonSearchIcon />,
  },
];

const demoTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-toolpad-color-scheme',
  },
  defaultColorScheme: 'light',
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#1769AA', dark: '#0E4F83', light: '#E6F2FC', contrastText: '#FFFFFF' },
        secondary: { main: '#008C83', dark: '#006B64', light: '#E0F4F1', contrastText: '#FFFFFF' },
        background: { default: '#F4F7FB', paper: '#FFFFFF' },
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    h6: { fontWeight: 700, letterSpacing: '-0.02em' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 1440,
      lg: 1600,
      xl: 1920,
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.vars.palette.background.paper,
          borderColor: theme.vars.palette.divider,
          backdropFilter: 'blur(14px)',
        }),
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: { minHeight: 68 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.vars.palette.background.paper,
          backgroundImage: 'none',
          borderColor: theme.vars.palette.divider,
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          marginBlock: 3,
          paddingBlock: 10,
          transition: 'background-color 160ms ease, color 160ms ease',
          '&:hover': { backgroundColor: 'var(--mui-palette-action-hover)' },
          '&.Mui-selected': {
            backgroundColor: 'var(--mui-palette-primary-light)',
            '&:hover': { backgroundColor: 'var(--mui-palette-primary-light)' },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: { minWidth: 42 },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.vars.palette.text.secondary,
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          lineHeight: 2.4,
          textTransform: 'uppercase',
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
  },
});

function DemoPageContent() {
  return (
    <Box
      sx={{
        py: 4,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
    </Box>
  );
}

function DashboardLayoutBasic({ window, children }) {
  const [pathname, setPathname] = React.useState('/Home');
  const dispatch = useDispatch();
  const { titleName, profile } = useSelector(state => state.sistema);
  const navigate = useNavigate();
  const location = useLocation();
  const navigation = React.useMemo(() => {
    const normalizedProfile = String(profile || '').trim().toUpperCase();

    if (normalizedProfile === 'PROMOTOR_CREDITOS') {
      return PROMOTOR_CREDITOS_NAVIGATION;
    }

    if (normalizedProfile === 'EJECUTIVO_CUENTA' || normalizedProfile === 'GERENTE_SUCURSAL') {
      return NAVIGATION;
    }

    return [];
  }, [profile]);

  React.useEffect(() => {
    setPathname(location.pathname);
  }, [location]);


  const [session, setSession] = React.useState({
    user: {
      name: titleName,
      email: profile,
    },
  });

  React.useEffect(() => {
    if (titleName && profile) {
      setSession({
        user: {
          name: titleName,
          email: profile.replace('_',' '),
        },
      });
    }
  }, [titleName, profile]);

  const router = React.useMemo(() => {
    return {
      pathname,
      searchParams: new URLSearchParams(),
      navigate: (path) => navigate(path),
    };
  }, [pathname, navigate]);

  const demoWindow = window !== undefined ? window() : undefined;

  const authentication = React.useMemo(() => {
    return {
      signIn: () => {
        setSession({
          user: {
            name: titleName,
            email: profile,
          },
        });
      },
      signOut: () => {
        dispatch(logOutApp());
        setSession(null);
      },
    };
  }, [dispatch, profile, titleName]);

  return (
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={navigation}
      router={router}
      theme={demoTheme}
      window={demoWindow}
      branding={{
        logo: <Box component="img" src={logoBow} alt="Banco Alameda" sx={{ display: 'block', height: 34, width: 'auto', objectFit: 'contain' }} />,
        title: '',
      }}
    >
      <DashboardLayout
        slotProps={{
          toolbarAccount: {
            localeText: {
              signInLabel: 'Iniciar sesión',
              signOutLabel: 'Cerrar sesión',
            },
            slotProps: {
              iconButton: {
                sx: {
                  border: '1px solid var(--mui-palette-divider)',
                  transition: 'transform 160ms ease, box-shadow 160ms ease',
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: 2 },
                },
              },
              signOutButton: {
                color: 'error',
                sx: { borderRadius: 2, px: 2, textTransform: 'none' },
              },
            },
          },
        }}
      >
        {children ? children : <DemoPageContent pathname={pathname} />}
      </DashboardLayout>
    </AppProvider>
  );
}

DashboardLayoutBasic.propTypes = {
  window: PropTypes.func,
  children: PropTypes.node,
};

export default DashboardLayoutBasic;
