import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
    AssignmentOutlined,
    DeleteOutline,
    InboxOutlined,
} from '@mui/icons-material';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import { startGetSolicitudes } from '../../../Store/Front/Thunks';
import { startDeleteTramite } from '../../../Store/Prospectos/Thunks';
import useToast from '../../../Hooks/useToast';

const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('es-MX');
};

const SolicitudesComponent = () => {
    const dispatch = useDispatch();
    const [solicitudesData, setSolicitudesData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSolicitud, setSelectedSolicitud] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const { showToast } = useToast();

    const obtenerSolicitudes = async () => {
        try {
            const resp = await dispatch(startGetSolicitudes());
            if (resp?.status === 200 || resp?.status === 'OK') {
                setSolicitudesData(resp?.data || []);
            } else {
                showToast(resp?.message || 'No fue posible cargar las solicitudes.', 'error', 'top-center');
            }
        } catch (error) {
            showToast(error?.message || 'No fue posible cargar las solicitudes.', 'error', 'top-center');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        obtenerSolicitudes();
    }, []);

    const confirmDeleteSolicitud = async () => {
        if (!selectedSolicitud?.idSolicitud || isDeleting) return;
        setIsDeleting(true);
        try {
            const resp = await dispatch(startDeleteTramite(selectedSolicitud.idSolicitud));
            if (resp?.status === 'OK') {
                setSolicitudesData((current) => current.filter((solicitud) => solicitud.idSolicitud !== selectedSolicitud.idSolicitud));
                showToast(resp?.message || 'La solicitud se eliminó correctamente.', 'success', 'top-center');
                setSelectedSolicitud(null);
            } else {
                showToast(resp?.message || 'No fue posible eliminar la solicitud.', 'error', 'top-center');
            }
        } catch (error) {
            showToast(error?.message || 'No fue posible eliminar la solicitud.', 'error', 'top-center');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Paper
            component="section"
            elevation={0}
            sx={{
                width: '100%',
                p: { xs: 1.75, sm: 2.5, md: 3 },
                borderRadius: { xs: 2.5, sm: 3 },
                border: '1px solid #e5eaf0',
                bgcolor: 'background.paper',
                boxShadow: '0 8px 24px rgba(31, 55, 80, 0.055)',
            }}
        >
            <Dialog
                open={Boolean(selectedSolicitud)}
                onClose={() => !isDeleting && setSelectedSolicitud(null)}
                aria-labelledby="delete-solicitud-title"
                aria-describedby="delete-solicitud-description"
                PaperProps={{ sx: { borderRadius: 3, p: 0.5, minWidth: { sm: 390 } } }}
            >
                <DialogTitle id="delete-solicitud-title" sx={{ fontWeight: 700 }}>Eliminar solicitud</DialogTitle>
                <DialogContent>
                    <DialogContentText id="delete-solicitud-description">
                        ¿Seguro que deseas eliminar la solicitud?
                    </DialogContentText>
                    {selectedSolicitud?.idSolicitud && (
                        <Typography variant="body2" color="text.secondary" mt={1}>
                            Folio: {selectedSolicitud.idSolicitud}
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setSelectedSolicitud(null)} disabled={isDeleting}>No, regresar</Button>
                    <Button onClick={confirmDeleteSolicitud} color="error" variant="contained" disabled={isDeleting}>
                        {isDeleting ? 'Eliminando…' : 'Sí, eliminar'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} mb={2}>
                <Stack direction="row" alignItems="center" spacing={1.25}>
                    <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: '#eaf3fb', color: '#1769aa' }}>
                        <AssignmentOutlined />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight={700} color="#18334d">Solicitudes activas</Typography>
                        <Typography variant="body2" color="text.secondary">Solicitudes en espera de atención</Typography>
                    </Box>
                </Stack>
                <Chip
                    label={isLoading ? '…' : solicitudesData.length}
                    size="small"
                    sx={{ minWidth: 36, fontWeight: 700, color: '#1769aa', bgcolor: '#eaf3fb' }}
                />
            </Stack>

            <TableContainer component={Box} sx={{ overflowX: 'auto', border: '1px solid #e9edf2', borderRadius: 2.5 }}>
                <Table sx={{ minWidth: 690 }} aria-label="Solicitudes activas">
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#f7f9fc' }}>
                            {['Fecha', 'Producto', 'Nombre del prospecto', 'Teléfono', ''].map((label, index) => (
                                <TableCell
                                    key={label || `action-${index}`}
                                    align={index === 4 ? 'right' : 'left'}
                                    sx={{ py: 1.5, borderBottomColor: '#e9edf2', color: '#65788a', fontWeight: 700, fontSize: 11, letterSpacing: 0.65, textTransform: 'uppercase', whiteSpace: 'nowrap' }}
                                >
                                    {label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 3 }).map((_, index) => (
                                <TableRow key={`loading-${index}`}>
                                    {Array.from({ length: 5 }).map((__, cellIndex) => (
                                        <TableCell key={cellIndex} sx={{ py: 1.75 }}><Skeleton width={cellIndex === 2 ? '85%' : '65%'} /></TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : solicitudesData.length > 0 ? (
                            solicitudesData.map((sol, index) => (
                                <TableRow
                                    key={sol?.idSolicitud || `${sol?.fechaSolicitud}-${index}`}
                                    hover
                                    sx={{ '&:last-child td': { borderBottom: 0 }, '&:hover': { bgcolor: '#f9fbfe' } }}
                                >
                                    <TableCell sx={{ py: 1.8, color: '#54677a', whiteSpace: 'nowrap' }}>{formatDate(sol?.fechaSolicitud)}</TableCell>
                                    <TableCell sx={{ py: 1.8, color: '#18334d', fontWeight: 600, minWidth: 170 }}>{sol?.nombreProducto || '—'}</TableCell>
                                    <TableCell sx={{ py: 1.8, color: '#283b4d', fontWeight: 500, minWidth: 210 }}>{sol?.nombreCompleto || '—'}</TableCell>
                                    <TableCell sx={{ py: 1.8, color: '#54677a', whiteSpace: 'nowrap' }}>{sol?.telefono || 'No proporcionado'}</TableCell>
                                    <TableCell align="right" sx={{ py: 1.2, width: 64 }}>
                                        <Tooltip title="Eliminar solicitud">
                                            <span>
                                                <IconButton
                                                    aria-label="Eliminar solicitud"
                                                    disabled={!sol?.idSolicitud}
                                                    onClick={() => setSelectedSolicitud(sol)}
                                                    sx={{ color: '#c74343', '&:hover': { bgcolor: '#fff0f0' } }}
                                                >
                                                    <DeleteOutline />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} sx={{ py: 5, borderBottom: 0 }}>
                                    <Stack alignItems="center" spacing={0.75} color="#8a99a8">
                                        <InboxOutlined sx={{ fontSize: 32 }} />
                                        <Typography variant="body2" fontWeight={600}>No hay solicitudes activas</Typography>
                                        <Typography variant="caption">Las nuevas solicitudes aparecerán aquí.</Typography>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default SolicitudesComponent;
