import { useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import ContactPhoneOutlinedIcon from '@mui/icons-material/ContactPhoneOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import AppLayout from '../../Layout/AppLayout';
import RowRadioButtonsGroup from '../Components/RowRadioButtonsGroup';
import { useLoading } from '../../../Hooks/LoadingContext';
import { useDispatch } from 'react-redux';
import { startObtenerClienteInfo } from '../../../Store/Clientes/Thunks';
import useToast from '../../../Hooks/useToast';

const SEARCH_LABELS = {
    NOMBRE: 'Nombre del cliente',
    CURP: 'CURP',
    RFC: 'RFC',
    TELEFONO: 'Teléfono',
    ID_CLIENTE_UNICO: 'ID Cliente Único',
};

const isFlagSet = (value) => value === true || value === 1 || ['true', 's', 'si', 'sí', '1'].includes(String(value).toLowerCase());

const formatDate = (value) => {
    if (!value) return 'No disponible';
    const normalizedValue = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T12:00:00`
        : value;
    const date = new Date(normalizedValue);
    if (Number.isNaN(date.getTime())) return 'No disponible';
    return date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
};

const InfoField = ({ label, value }) => (
    <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {label}
        </Typography>
        <Typography variant="body1" sx={{ mt: 0.35, overflowWrap: 'anywhere', fontWeight: 500 }}>
            {value || 'No disponible'}
        </Typography>
    </Box>
);

const InfoSection = ({ icon, title, fields }) => (
    <Box
        component="section"
        sx={{
            minWidth: 0,
            p: { xs: 2, sm: 2.5 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2.5,
            backgroundColor: 'background.paper',
        }}
    >
        <Stack direction="row" alignItems="center" spacing={1.25} mb={2}>
            <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
            <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            {fields.map((field) => <InfoField key={field.label} {...field} />)}
        </Box>
    </Box>
);

const ClientProfile = ({ generalInfo, personalData, contactData, bpData }) => {
    const personalName = [
        personalData?.primerNombre,
        personalData?.segundoNombre,
        personalData?.apellidoPaterno,
        personalData?.apellidoMaterno,
    ].filter(Boolean).join(' ');
    const generalName = [
        generalInfo?.primerNombre,
        generalInfo?.segundoNombre,
        generalInfo?.apellidoPaterno,
        generalInfo?.apellidoMaterno,
    ].filter(Boolean).join(' ');
    const clientName = personalName || generalName || generalInfo?.nombreCompleto || generalInfo?.nombre || 'Cliente encontrado';
    const clientId = personalData?.idClienteUnico ?? generalInfo?.idClienteUnico ?? '—';
    const hasActiveStatus = generalInfo?.clienteActivo != null;
    const active = isFlagSet(generalInfo?.clienteActivo);
    const blacklisted = isFlagSet(generalInfo?.listaNegra);
    const overdue = isFlagSet(generalInfo?.carteraVencida);
    const initials = clientName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

    return (
        <Paper
            elevation={0}
            sx={{
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                backgroundColor: 'background.paper',
            }}
        >
            <Box
                sx={{
                    p: { xs: 2.5, sm: 3.5 },
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 2.5,
                    background: 'linear-gradient(120deg, var(--mui-palette-primary-light), var(--mui-palette-background-paper) 72%)',
                }}
            >
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, fontSize: 22 }}>
                    {initials || <PersonOutlineIcon />}
                </Avatar>
                <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                    <Typography variant="overline" color="text.secondary" fontWeight={700} lineHeight={1.4}>
                        Perfil de cliente
                    </Typography>
                    <Typography variant="h5" fontWeight={750} sx={{ overflowWrap: 'anywhere' }}>
                        {clientName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                        ID Cliente Único: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{clientId}</Box>
                    </Typography>
                </Box>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                    <Chip size="small" label={!hasActiveStatus ? 'Estado no disponible' : active ? 'Activo' : 'Inactivo'} color={active ? 'success' : 'default'} variant="outlined" />
                    {blacklisted && <Chip size="small" label="Lista negra" color="error" variant="outlined" />}
                    {overdue && <Chip size="small" label="Cartera vencida" color="warning" variant="outlined" />}
                </Stack>
            </Box>

            <Divider />

            <Box sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                <InfoSection
                    icon={<BadgeOutlinedIcon />}
                    title="Datos generales"
                    fields={[
                        { label: 'CURP', value: personalData?.curp || generalInfo?.curp },
                        { label: 'RFC', value: personalData?.rfc || generalInfo?.rfc },
                        { label: 'Fecha de alta', value: formatDate(generalInfo?.fechaAlta) },
                        { label: 'Género', value: personalData?.genero },
                    ]}
                />
                <InfoSection
                    icon={<ContactPhoneOutlinedIcon />}
                    title="Contacto"
                    fields={[
                        { label: 'Teléfono', value: contactData?.noTelefono },
                        { label: 'Correo electrónico', value: contactData?.email },
                    ]}
                />
                <InfoSection
                    icon={<PersonOutlineIcon />}
                    title="Datos personales"
                    fields={[
                        { label: 'Fecha de nacimiento', value: formatDate(personalData?.fechaNacimiento) },
                        { label: 'Nombre completo', value: clientName },
                    ]}
                />
                <InfoSection
                    icon={<BusinessOutlinedIcon />}
                    title="Banquero personal"
                    fields={[
                        { label: 'BP de origen', value: bpData?.bpOrigen },
                        { label: 'Sucursal de origen', value: bpData?.sucOrigen },
                    ]}
                />
            </Box>
        </Paper>
    );
};

const ClientesPage = () => {
    const [criterio, setCriterio] = useState('');
    const [referencia, setReferencia] = useState('');
    const [showClient, setShowClient] = useState(false);
    const [generalInfo, setGeneralInfo] = useState(null);
    const [contactData, setContactData] = useState(null);
    const [personalData, setPersonalData] = useState(null);
    const [bpData, setBpData] = useState(null);

    const dispatch = useDispatch();
    const { isLoading, startLoading, stopLoading } = useLoading();
    const { showToast } = useToast();

    const clearResults = () => {
        setShowClient(false);
        setGeneralInfo(null);
        setContactData(null);
        setPersonalData(null);
        setBpData(null);
    };

    const handleCriterioChange = (value) => {
        setCriterio(value);
        setReferencia('');
        clearResults();
    };

    const resetSearch = () => {
        setReferencia('');
        clearResults();
    };

    const searchClient = async (event) => {
        event?.preventDefault();
        const searchValue = referencia.trim().toUpperCase();
        if (!criterio || !searchValue) {
            showToast('Selecciona un criterio e ingresa un dato para buscar.', 'info', 'top-center');
            return;
        }

        startLoading();
        clearResults();
        try {
            const response = await dispatch(startObtenerClienteInfo(criterio, searchValue, 'GENERAL'));
            if (response?.status !== 200 && response?.status !== 'OK') {
                clearResults();
                showToast('No encontramos un cliente con esos datos.', 'warning', 'top-center');
                return;
            }

            setGeneralInfo(response.data);
            setShowClient(true);

            const [personalResponse, contactResponse, bpResponse] = await Promise.all([
                dispatch(startObtenerClienteInfo(criterio, searchValue, 'PERSONAL_DATA')),
                dispatch(startObtenerClienteInfo(criterio, searchValue, 'CONTACTO')),
                dispatch(startObtenerClienteInfo(criterio, searchValue, 'BP')),
            ]);

            setPersonalData(personalResponse?.status === 200 || personalResponse?.status === 'OK' ? personalResponse.data : null);
            setContactData(contactResponse?.status === 200 || contactResponse?.status === 'OK' ? contactResponse.data : null);
            setBpData(bpResponse?.status === 200 || bpResponse?.status === 'OK' ? bpResponse.data : null);
        } catch (error) {
            clearResults();
            showToast('Ocurrió un error al consultar al cliente.', 'error', 'top-center');
        } finally {
            stopLoading();
        }
    };

    return (
        <AppLayout>
            <Box
                sx={{
                    maxWidth: 1240,
                    mx: 'auto',
                    px: { xs: 1.5, sm: 3 },
                    py: { xs: 2.5, sm: 4 },
                    minHeight: 'calc(100vh - 40px)',
                    backgroundColor: 'background.default',
                }}
            >
                <Stack direction="row" alignItems="center" spacing={2} mb={3.5}>
                    <Avatar variant="rounded" sx={{ width: 52, height: 52, borderRadius: 2.5, bgcolor: 'primary.light', color: 'primary.dark' }}>
                        <PersonSearchOutlinedIcon />
                    </Avatar>
                    <Box>
                        <Typography component="h1" variant="h4" fontWeight={750} letterSpacing="-0.03em">
                            Buscador de clientes
                        </Typography>
                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                            Consulta la información del cliente por cualquiera de sus datos.
                        </Typography>
                    </Box>
                </Stack>

                <Paper
                    component="form"
                    onSubmit={searchClient}
                    elevation={0}
                    sx={{ p: { xs: 2, sm: 3 }, mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
                >
                    <Typography variant="h6" fontWeight={700}>
                        Buscar un cliente
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2.5 }}>
                        Elige un criterio y escribe el dato que quieres consultar.
                    </Typography>

                    <RowRadioButtonsGroup handleCriterioChange={handleCriterioChange} />

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mt={2.5} alignItems={{ sm: 'flex-start' }}>
                        <TextField
                            label={criterio ? SEARCH_LABELS[criterio] || 'Referencia' : 'Dato de búsqueda'}
                            placeholder={criterio === 'NOMBRE' ? 'Ej. Ana López' : 'Ingresa el dato'}
                            fullWidth
                            disabled={!criterio || isLoading}
                            value={referencia}
                            onChange={(event) => setReferencia(event.target.value.toUpperCase())}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Stack direction="row" spacing={1} sx={{ width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}>
                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                disabled={!criterio || !referencia.trim() || isLoading}
                                startIcon={<SearchIcon />}
                                sx={{ minWidth: { sm: 170 }, minHeight: 56, flex: { xs: 1, sm: 'initial' } }}
                            >
                                Buscar cliente
                            </Button>
                            {(showClient || referencia) && (
                                <Button type="button" variant="outlined" size="large" onClick={resetSearch} sx={{ minHeight: 56 }}>
                                    Limpiar
                                </Button>
                            )}
                        </Stack>
                    </Stack>
                </Paper>

                {showClient && generalInfo && (
                    <Box>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
                            <Typography variant="h6" fontWeight={700}>Resultado de búsqueda</Typography>
                            <Chip label="Cliente encontrado" size="small" color="success" variant="outlined" />
                        </Stack>
                        <ClientProfile
                            generalInfo={generalInfo}
                            personalData={personalData}
                            contactData={contactData}
                            bpData={bpData}
                        />
                    </Box>
                )}
            </Box>
        </AppLayout>
    );
};

export default ClientesPage;
