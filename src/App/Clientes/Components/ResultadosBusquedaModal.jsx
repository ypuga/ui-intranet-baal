import * as React from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import { Alert, Box, CircularProgress, Divider, Grid2, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import useToast from '../../../Hooks/useToast';
import { startSetSameIne } from '../../../Store/Prospectos/Thunks';
import SolicitudesApi from '../../../Api/SolicitudesApi';

const getImageDataUrl = (base64 = '') => {
    if (typeof base64 !== 'string' || !base64.trim()) return '';
    const value = base64.trim();
    if (/^data:image\//i.test(value)) return value;

    const imageBase64 = value.replace(/^data:[^,]+,/, '').replace(/\s/g, '');
    const mimeType = imageBase64.startsWith('/9j/')
        ? 'image/jpeg'
        : imageBase64.startsWith('iVBORw0KGgo')
            ? 'image/png'
            : imageBase64.startsWith('R0lGOD')
                ? 'image/gif'
                : imageBase64.startsWith('UklGR')
                    ? 'image/webp'
                    : 'image/jpeg';

    return `data:${mimeType};base64,${imageBase64}`;
};

const getDocumentLabel = (document) => String(
    document?.idTipoDocumento || document?.title || document?.titulo || ''
).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();


const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(3),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(2),
    },
}));

const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: '#fff',
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: 'center',
    color: theme.palette.text.secondary,
    ...theme.applyStyles('dark', {
        backgroundColor: '#1A2027',
    }),
}));

const ResultadosBusquedaModal = ({ open, handleClose }) => {

    const {showToast} = useToast();
    const {cliente, banqueroPersonal} = useSelector(state=>state.clientes);
    const dispatch = useDispatch();
    const [identificacion, setIdentificacion] = React.useState({ anverso: '', reverso: '' });
    const [loadingIdentificacion, setLoadingIdentificacion] = React.useState(false);
    const [errorIdentificacion, setErrorIdentificacion] = React.useState('');
    const [previewImage, setPreviewImage] = React.useState(null);

    React.useEffect(() => {
        if (!open) {
            setPreviewImage(null);
            return undefined;
        }

        let isActive = true;
        const loadIdentification = async () => {
            setIdentificacion({ anverso: '', reverso: '' });
            setErrorIdentificacion('');
            setLoadingIdentificacion(false);

            if (cliente?.idClienteUnico == null || cliente.idClienteUnico === '') {
                setErrorIdentificacion('No se encontró el ID de Cliente Único para consultar la identificación.');
                return;
            }

            setLoadingIdentificacion(true);
            const response = await SolicitudesApi.getIdentificacionCliente(cliente.idClienteUnico);
            if (!isActive) return;

            if (response.status !== 'OK' && response.status !== 200 && response.status !== '200') {
                setErrorIdentificacion(response.message || 'No fue posible consultar la identificación oficial.');
                setLoadingIdentificacion(false);
                return;
            }

            const documents = Array.isArray(response.data) ? response.data : [];
            const frontDocument = documents.find((document) => {
                const label = getDocumentLabel(document);
                return label.includes('IDENTIFICACION') && label.includes('ANVERSO');
            });
            const backDocument = documents.find((document) => {
                const label = getDocumentLabel(document);
                return label.includes('IDENTIFICACION') && label.includes('REVERSO');
            });

            const anverso = getImageDataUrl(frontDocument?.base64);
            const reverso = getImageDataUrl(backDocument?.base64);
            setIdentificacion({ anverso, reverso });
            if (!anverso || !reverso) {
                setErrorIdentificacion('No se encontraron ambas imágenes de la identificación oficial.');
            }
            setLoadingIdentificacion(false);
        };

        loadIdentification().catch((error) => {
            if (!isActive) return;
            setErrorIdentificacion(error.message || 'No fue posible consultar la identificación oficial.');
            setLoadingIdentificacion(false);
        });

        return () => {
            isActive = false;
        };
    }, [open, cliente?.idClienteUnico]);

    const hasIdentificationImages = Boolean(identificacion.anverso && identificacion.reverso);
    const openImagePreview = (src, label) => setPreviewImage({ src, label });
    const handlePreviewKeyDown = (event, src, label) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openImagePreview(src, label);
        }
    };

    const handleClick =(sameIne)=>{
        if (sameIne && !hasIdentificationImages) return;
        dispatch(startSetSameIne(sameIne))
        if (sameIne == false) {
            showToast('Se le solicitara la identificacion oficial junto con la documentacion.', 'info', 'top-center');
        }
        handleClose(true);
    }

    return (
        <BootstrapDialog
            onClose={() => null}
            aria-labelledby="customized-dialog-title"
            open={open}
            maxWidth="lg"
            disableEscapeKeyDown
            fullWidth
        >
            <DialogTitle>CONSULTA DE CLIENTES</DialogTitle>
            <DialogContent dividers>
                <Box p={1}>
                    <Item>
                        <Typography textAlign='start'>Resultados de busqueda</Typography>
                        <br />
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>ID CLIENTE UNICO</strong></TableCell>
                                    <TableCell><strong>NOMBRE DEL CLIENTE</strong></TableCell>
                                    <TableCell><strong>CURP</strong></TableCell>
                                    <TableCell><strong>BANQUERO PERSONAL</strong></TableCell>
                                    <TableCell><strong>SUCURSAL DE ORIGEN</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <TableRow>
                                    <TableCell>{cliente.idClienteUnico}</TableCell>
                                    <TableCell>{cliente?.primerNombre+' '+cliente?.segundoNombre+' '+cliente?.apellidoPaterno+' '+cliente?.apellidoMaterno}</TableCell>
                                    <TableCell>{cliente?.curp}</TableCell>
                                    <TableCell>{banqueroPersonal?.bpOrigen}</TableCell>
                                    <TableCell>{banqueroPersonal?.sucOrigen}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </Item>
                    <br />
                    <Box width="100%" display="flex" flexDirection="column" justifyContent='space-between'>
                        <Grid2 container spacing={2} style={{ width: '100%' }}>
                            <Grid2 item xs={8}>
                                <Item>
                                    <Box>
                                        <Typography fontSize={"20px"}><strong>IDENTIFICACION OFICIAL DEL CLIENTE</strong></Typography>
                                        <Typography>ANVERSO</Typography>
                                        <Divider />
                                        <Box width={"100%"} padding={"10px"}>
                                            {loadingIdentificacion
                                                ? <CircularProgress />
                                                : identificacion.anverso
                                                    ? <Box component="img" src={identificacion.anverso} alt="Ampliar identificación oficial, anverso" role="button" tabIndex={0} onClick={() => openImagePreview(identificacion.anverso, 'Identificación oficial, anverso')} onKeyDown={(event) => handlePreviewKeyDown(event, identificacion.anverso, 'Identificación oficial, anverso')} sx={{ width: '100%', maxWidth: 420, maxHeight: 300, objectFit: 'contain', cursor: 'zoom-in' }} />
                                                    : <Typography color="text.secondary">Imagen de anverso no disponible</Typography>}
                                        </Box>
                                    </Box>
                                </Item>
                            </Grid2>
                            <Grid2 item xs={8}>
                                <Item>
                                    <Box>
                                        <Typography fontSize={"20px"}><strong>IDENTIFICACION OFICIAL DEL CLIENTE</strong></Typography>
                                        <Typography>REVERSO</Typography>
                                        <Divider />
                                        <Box width={"100%"} padding={"10px"}>
                                            {loadingIdentificacion
                                                ? <CircularProgress />
                                                : identificacion.reverso
                                                    ? <Box component="img" src={identificacion.reverso} alt="Ampliar identificación oficial, reverso" role="button" tabIndex={0} onClick={() => openImagePreview(identificacion.reverso, 'Identificación oficial, reverso')} onKeyDown={(event) => handlePreviewKeyDown(event, identificacion.reverso, 'Identificación oficial, reverso')} sx={{ width: '100%', maxWidth: 420, maxHeight: 300, objectFit: 'contain', cursor: 'zoom-in' }} />
                                                    : <Typography color="text.secondary">Imagen de reverso no disponible</Typography>}
                                        </Box>
                                    </Box>
                                </Item>
                            </Grid2>
                        </Grid2>
                    </Box>
                </Box>
                {errorIdentificacion && <Alert severity="warning" sx={{ mt: 2 }}>{errorIdentificacion}</Alert>}
            </DialogContent>
            <Box sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'flex-end',
                flexDirection: 'column',
                padding: '10px',
                height: '100%',
            }}>
                <Typography textAlign='end'>¿Favor de confirmar si la identificación oficial sigue vigente y es la misma?</Typography>
                <Box sx={{ marginTop: 'auto', display: 'flex', marginTop: '10px', justifyContent: 'flex-end' }}>
                    <Button onClick={()=>handleClick(false)} disabled={loadingIdentificacion} variant="outlined" color="error" sx={{ marginLeft: '10px' }}>
                        {hasIdentificationImages ? 'No es la misma o no está vigente' : 'Documentación incompleta'}
                    </Button>
                    {hasIdentificationImages && (
                        <Button onClick={()=>handleClick(true)} disabled={loadingIdentificacion} variant="outlined" sx={{ marginLeft: '10px' }} color="primary">
                            Sí es la misma y está vigente
                        </Button>
                    )}
                </Box>
            </Box>

            <Dialog open={Boolean(previewImage)} onClose={() => setPreviewImage(null)} maxWidth="xl" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {previewImage?.label}
                    <Button onClick={() => setPreviewImage(null)}>Cerrar</Button>
                </DialogTitle>
                <DialogContent dividers sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {previewImage && (
                        <Box component="img" src={previewImage.src} alt={previewImage.label} sx={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain' }} />
                    )}
                </DialogContent>
            </Dialog>
        </BootstrapDialog>
    )
}

export default ResultadosBusquedaModal
