import React from 'react';
import { Box, Stack } from '@mui/material';
import AppLayout from '../../Layout/AppLayout';
import SolicitudesComponent from '../Components/SolicitudesComponent';
import CarouselHome from '../Components/CarouselHome';
import FraseDelDia from '../Components/FraseDelDia';
import TramitesComponents from '../Components/TramitesComponents';

const Home = () => (
    <AppLayout>
        <Box
            sx={{
                minHeight: '100%',
                width: '100%',
                bgcolor: '#f4f7fb',
                px: { xs: 1.5, sm: 2.5, lg: 4 },
                py: { xs: 2, sm: 3 },
            }}
        >
            <Stack spacing={{ xs: 2, sm: 3 }} sx={{ width: '100%', maxWidth: 1600, mx: 'auto' }}>
                <FraseDelDia />
                <CarouselHome />
                <SolicitudesComponent />
                <TramitesComponents />
            </Stack>
        </Box>
    </AppLayout>
);

export default Home;
