import React, { useMemo, useState } from 'react';
import {
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid2,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import { cardsData, estadosMexico, generos } from '../../../Data/SucursalesData';
import { useLoading } from '../../../Hooks/LoadingContext';
import useToast from '../../../Hooks/useToast';
import { startGetCurpInfo } from '../../../Store/Datos/Thunks';
import { startObtenerClienteInfo } from '../../../Store/Clientes/Thunks';
import { startCreateNewSolicitud, startSaveProspectoPersonalData } from '../../../Store/Prospectos/Thunks';

const normalizeText = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();

const normalizeState = (value) => {
    const normalized = normalizeText(value).replace(/\s+/g, ' ');
    const aliases = {
        'MICHOACAN DE OCAMPO': 'MICHOACÁN',
        'COAHUILA DE ZARAGOZA': 'COAHUILA',
        'VERACRUZ DE IGNACIO DE LA LLAVE': 'VERACRUZ',
        'MEXICO': 'ESTADO DE MÉXICO',
        'DISTRITO FEDERAL': 'CIUDAD DE MÉXICO',
    };
    if (aliases[normalized]) return aliases[normalized];
    return estadosMexico.find((state) => normalizeText(state) === normalized) || '';
};

const valueFrom = (source, ...keys) => {
    for (const key of keys) {
        if (source?.[key] !== undefined && source?.[key] !== null) return source[key];
    }
    return '';
};

const normalizeGender = (value) => {
    const gender = normalizeText(value);
    if (['M', 'HOMBRE', 'MASCULINO'].includes(gender)) return 'MASCULINO';
    if (['F', 'MUJER', 'FEMENINO'].includes(gender)) return 'FEMENINO';
    return '';
};

const dateForInput = (value) => {
    if (!value) return '';
    const raw = String(value).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formFromCustomer = (customer, curp) => {
    const names = String(valueFrom(customer, 'nombres', 'Nombres', 'nombre', 'Nombre') || '').trim().split(/\s+/).filter(Boolean);
    return {
        curp: valueFrom(customer, 'curp', 'CURP') || curp,
        primerNombre: valueFrom(customer, 'primerNombre', 'PrimerNombre') || names[0] || '',
        segundoNombre: valueFrom(customer, 'segundoNombre', 'SegundoNombre') || names.slice(1).join(' '),
        apellidoPaterno: valueFrom(customer, 'apellidoPaterno', 'ApellidoPaterno'),
        apellidoMaterno: valueFrom(customer, 'apellidoMaterno', 'ApellidoMaterno'),
        fechaNacimiento: dateForInput(valueFrom(customer, 'fechaNacimiento', 'FechaNacimiento')),
        genero: normalizeGender(valueFrom(customer, 'genero', 'sexo', 'Sexo')),
        estadoNacimiento: normalizeState(valueFrom(customer, 'estadoNacimiento', 'entidadNacimiento', 'EntidadNacimiento')),
        rfc: valueFrom(customer, 'rfc', 'RFC'),
    };
};

const formFromCurp = (info, curp) => ({
    curp,
    primerNombre: info?.primerNombre || '',
    segundoNombre: info?.segundoNombre || '',
    apellidoPaterno: info?.apellidoPaterno || '',
    apellidoMaterno: info?.apellidoMaterno || '',
    fechaNacimiento: info?.fechaNacimiento || '',
    genero: info?.genero || '',
    estadoNacimiento: normalizeState(info?.estadoNacimiento),
    rfc: info?.rfc || '',
});

const initialValues = {
    curp: '', primerNombre: '', segundoNombre: '', apellidoPaterno: '', apellidoMaterno: '',
    fechaNacimiento: '', genero: '', estadoNacimiento: '', rfc: '',
};

const getFieldLocks = (values) => Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, Boolean(value)])
);

const validationSchema = Yup.object({
    curp: Yup.string().required('Ingresa la CURP').length(18, 'La CURP debe tener 18 caracteres'),
    primerNombre: Yup.string().required('Requerido'),
    apellidoPaterno: Yup.string().required('Requerido'),
    fechaNacimiento: Yup.string().required('Requerido'),
    genero: Yup.string().required('Requerido'),
    estadoNacimiento: Yup.string().required('Selecciona el estado de nacimiento'),
    rfc: Yup.string().required('Requerido'),
});

const DatosPersonalesSolicitudPromotores = ({ onNext, handleStep }) => {
    const dispatch = useDispatch();
    const { isLoading, startLoading, stopLoading } = useLoading();
    const { showToast } = useToast();
    const [customerKind, setCustomerKind] = useState('');
    const [idClienteUnico, setIdClienteUnico] = useState(null);
    const [productDialogOpen, setProductDialogOpen] = useState(false);
    const [lookupComplete, setLookupComplete] = useState(false);
    const [savingProduct, setSavingProduct] = useState(null);
    const [pendingFormValues, setPendingFormValues] = useState(initialValues);
    const [fieldLocks, setFieldLocks] = useState({});

    const products = useMemo(() => cardsData.filter(({ idProducto }) => [125, 127].includes(idProducto)), []);

    const lookupCurp = async (curp, setValues) => {
        startLoading();
        setLookupComplete(false);
        setCustomerKind('');
        setIdClienteUnico(null);
        setFieldLocks({});
        try {
            const customerResp = await dispatch(startObtenerClienteInfo('CURP', curp, 'PERSONAL_DATA'));
            const rawCustomer = customerResp?.data?.response || customerResp?.data;
            const customer = Array.isArray(rawCustomer)
                ? rawCustomer[0]
                : rawCustomer?.cliente || rawCustomer;
            const customerId = valueFrom(customer, 'idClienteUnico', 'ID_CLIENTE_UNICO', 'idCliente');

            if ((customerResp?.status === 200 || customerResp?.status === 'OK') && customerId) {
                const customerValues = { ...initialValues, ...formFromCustomer(customer, curp) };
                setValues(customerValues);
                setFieldLocks(getFieldLocks(customerValues));
                setCustomerKind('alameda');
                setIdClienteUnico(customerId);
                setLookupComplete(true);
                return;
            }

            const curpInfo = await dispatch(startGetCurpInfo(curp));
            if (!curpInfo?.isValid) {
                showToast('No fue posible obtener información con la CURP ingresada.', 'error', 'top-center');
                return;
            }
            const curpValues = { ...initialValues, ...formFromCurp(curpInfo, curp) };
            setValues(curpValues);
            setFieldLocks(getFieldLocks(curpValues));
            setCustomerKind('nuevo');
            setLookupComplete(true);
        } catch (error) {
            showToast('No fue posible consultar la CURP. Intenta nuevamente.', 'error', 'top-center');
        } finally {
            stopLoading();
        }
    };

    const resetLookup = (resetForm) => {
        resetForm({ values: initialValues });
        setLookupComplete(false);
        setCustomerKind('');
        setIdClienteUnico(null);
        setFieldLocks({});
        setPendingFormValues(initialValues);
    };

    const createApplication = async (product, values) => {
        setSavingProduct(product.idProducto);
        try {
            const createResp = await dispatch(startCreateNewSolicitud({
                idProduct: product.idProducto,
                sameIne: false,
                idClienteUnico: idClienteUnico || null,
            }));
            if (createResp?.status !== 200 && createResp?.status !== 'OK') {
                showToast(createResp?.message || 'No se pudo iniciar la solicitud.', 'error', 'top-center');
                return;
            }

            if (customerKind === 'nuevo') {
                const productName = product.idProducto === 125 ? 'TDC ALAMEDA MASTER CARD' : 'TDC ALAMEDA GOLD';
                const saveResp = await dispatch(startSaveProspectoPersonalData({ ...values, producto: productName }));
                if (saveResp?.status !== 200 && saveResp?.status !== 'OK') {
                    showToast(saveResp?.message || 'La solicitud inició, pero no se pudieron guardar los datos personales.', 'error', 'top-center');
                    return;
                }
            }
            setProductDialogOpen(false);
            onNext();
        } catch (error) {
            showToast(error?.message || 'No se pudo iniciar la solicitud.', 'error', 'top-center');
        } finally {
            setSavingProduct(null);
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} handleStepOne={handleStep}>
        <Box p={{ xs: 2, sm: 4 }} minHeight="100%" display="flex" flexDirection="column">
            <Dialog open={productDialogOpen} onClose={() => !savingProduct && setProductDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Selecciona la tarjeta de crédito</DialogTitle>
                <DialogContent>
                    <Typography color="text.secondary" mb={2}>Elige el producto para iniciar la solicitud.</Typography>
                    <Grid2 container spacing={2}>
                        {products.map((product) => (
                            <Grid2 key={product.idProducto} size={{ xs: 12, sm: 6 }}>
                                <Card variant="outlined" sx={{ height: '100%', borderRadius: 3, overflow: 'hidden' }}>
                                    <CardActionArea
                                        onClick={() => createApplication(product, pendingFormValues)}
                                        disabled={Boolean(savingProduct)}
                                        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                                    >
                                        <CardMedia component="img" image={product.image} alt={product.altText} sx={{ height: { xs: 150, sm: 190 }, objectFit: 'contain', p: 2, bgcolor: 'white' }} />
                                        <CardContent sx={{ flex: 1, width: '100%' }}>
                                            <Typography variant="h6" fontWeight={700}>{product.idProducto === 125 ? 'TDC ALAMEDA MASTER CARD' : 'TDC ALAMEDA GOLD'}</Typography>
                                            <Typography color="text.secondary" mt={1}>{product.minIncome}</Typography>
                                        </CardContent>
                                    </CardActionArea>
                                    {savingProduct === product.idProducto && <Box display="flex" justifyContent="center" pb={2}><CircularProgress size={24} /></Box>}
                                </Card>
                            </Grid2>
                        ))}
                    </Grid2>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setProductDialogOpen(false)} disabled={Boolean(savingProduct)}>Cancelar</Button>
                </DialogActions>
            </Dialog>

            <Typography variant="h5" fontWeight={700} gutterBottom>INFORMACIÓN PERSONAL DEL SOLICITANTE</Typography>
            <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={(values) => {
                setPendingFormValues(values);
                setProductDialogOpen(true);
            }}>
                {({ values, errors, touched, setValues, setFieldValue, handleChange, handleBlur, handleSubmit, isValid, resetForm }) => {
                    const field = (name, label, options = {}) => (
                        <TextField
                            fullWidth name={name} label={label} value={values[name]} onChange={handleChange} onBlur={handleBlur}
                            error={Boolean(touched[name] && errors[name])} helperText={touched[name] && errors[name]}
                            disabled={!lookupComplete || customerKind === 'alameda' || fieldLocks[name] || options.disabled}
                            inputProps={options.inputProps}
                        />
                    );
                    return (
                        <form onSubmit={handleSubmit}>
                            <Grid2 container spacing={2}>
                                <Grid2 size={{ xs: 12, md: 8 }}>
                                    <TextField
                                        fullWidth label="CURP" value={values.curp}
                                        onChange={(event) => setFieldValue('curp', event.target.value.toUpperCase().replace(/\s/g, ''))}
                                        inputProps={{ maxLength: 18 }} error={Boolean(touched.curp && errors.curp)}
                                        helperText={touched.curp && errors.curp}
                                        disabled={lookupComplete}
                                    />
                                </Grid2>
                                <Box size={{ xs: 12, md: 4 }} width={"100%"}>
                                    <Box display="flex" justifyContent="flex-end">
                                        {lookupComplete ? (
                                            <Button variant="text" disabled={isLoading} onClick={() => resetLookup(resetForm)}>
                                                Consultar otra CURP
                                            </Button>
                                        ) : (
                                            <Button variant="outlined" disabled={values.curp.length !== 18 || isLoading}
                                                onClick={() => lookupCurp(values.curp, setValues)}>
                                                {isLoading ? <CircularProgress size={22} /> : 'Consultar CURP'}
                                            </Button>
                                        )}
                                    </Box>
                                </Box>
                                {lookupComplete && (
                                    <>
                                        <Grid2 size={{ xs: 12, sm: 6 }}>
                                            <TextField fullWidth size="small" label="Tipo de solicitante" value={customerKind === 'alameda' ? 'Cliente Alameda' : 'Nuevo solicitante'} InputProps={{ readOnly: true }} />
                                        </Grid2>
                                        <Grid2 size={{ xs: 12, sm: 6 }}>
                                            <TextField fullWidth size="small" label="Cliente único" value={idClienteUnico || 'No aplica'} InputProps={{ readOnly: true }} />
                                        </Grid2>
                                    </>
                                )}
                                {lookupComplete && <>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>{field('primerNombre', 'Primer nombre')}</Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>{field('segundoNombre', 'Segundo nombre')}</Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>{field('apellidoPaterno', 'Apellido paterno')}</Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>{field('apellidoMaterno', 'Apellido materno')}</Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>
                                        <DatePicker
                                            label="Fecha de nacimiento"
                                            format="DD/MM/YYYY"
                                            value={values.fechaNacimiento ? dayjs(values.fechaNacimiento) : null}
                                            onChange={(date) => setFieldValue('fechaNacimiento', date?.isValid() ? date.format('YYYY-MM-DD') : '')}
                                            disabled={customerKind === 'alameda' || fieldLocks.fechaNacimiento}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    name: 'fechaNacimiento',
                                                    onBlur: handleBlur,
                                                    error: Boolean(touched.fechaNacimiento && errors.fechaNacimiento),
                                                    helperText: touched.fechaNacimiento && errors.fechaNacimiento,
                                                },
                                            }}
                                        />
                                    </Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>
                                        <TextField select fullWidth name="genero" label="Género" value={values.genero} onChange={handleChange} onBlur={handleBlur} disabled={customerKind === 'alameda' || fieldLocks.genero} error={Boolean(touched.genero && errors.genero)} helperText={touched.genero && errors.genero}>
                                            {generos.map((genero) => <MenuItem key={genero} value={genero}>{genero}</MenuItem>)}
                                        </TextField>
                                    </Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>
                                        <TextField select fullWidth name="estadoNacimiento" label="Estado de nacimiento" value={values.estadoNacimiento} onChange={handleChange} onBlur={handleBlur} disabled={customerKind === 'alameda' || fieldLocks.estadoNacimiento} error={Boolean(touched.estadoNacimiento && errors.estadoNacimiento)} helperText={touched.estadoNacimiento && errors.estadoNacimiento}>
                                            {estadosMexico.map((estado) => <MenuItem key={estado} value={estado}>{estado}</MenuItem>)}
                                        </TextField>
                                    </Grid2>
                                    <Grid2 size={{ xs: 12, sm: 6 }}>{field('rfc', 'RFC', { inputProps: { maxLength: 13 } })}</Grid2>
                                    <Grid2 size={12} display="flex" justifyContent="flex-end" mt={2}>
                                        <Button type="submit" variant="contained" size="large" disabled={!isValid}>Continuar</Button>
                                    </Grid2>
                                </>}
                            </Grid2>
                        </form>
                    );
                }}
            </Formik>
        </Box>
        </LocalizationProvider>
    );
};

export default DatosPersonalesSolicitudPromotores;
