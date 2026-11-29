import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { FolderOpenOutlined, InboxOutlined, TaskAltOutlined } from '@mui/icons-material';
import {
    Box,
    Chip,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { startGetTramites } from '../../../Store/Front/Thunks';
import useToast from '../../../Hooks/useToast';

const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('es-MX');
};

const getStatus = (value) => {
    const status = String(value || '').trim().toUpperCase();
    const label = status.replace(/_/g, ' ') || 'Sin estatus';
    if (['EN_TRAMITE', 'EN PROCESO', 'PENDIENTE'].includes(status)) return { label, color: 'info' };
    if (['COMPLETADO', 'FINALIZADO', 'TERMINADO'].includes(status)) return { label, color: 'success' };
    if (['CANCELADO', 'RECHAZADO', 'ERROR'].includes(status)) return { label, color: 'error' };
    return { label, color: 'default' };
};

const TramitesComponents = () => {
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const dispatch = useDispatch();
    const { showToast } = useToast();

    const obtenerTramites = async () => {
        try {
            const resp = await dispatch(startGetTramites());
            if (resp?.status === 200 || resp?.status === 'OK') {
                setData(resp?.data || []);
            } else {
                showToast(resp?.message || 'No fue posible cargar los trámites.', 'error', 'top-center');
            }
        } catch (error) {
            showToast(error?.message || 'No fue posible cargar los trámites.', 'error', 'top-center');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        obtenerTramites();
    }, []);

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
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} mb={2}>
                <Stack direction="row" alignItems="center" spacing={1.25}>
                    <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: '#e8f5f3', color: '#008c83' }}>
                        <FolderOpenOutlined />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight={700} color="#18334d">Trámites activos</Typography>
                        <Typography variant="body2" color="text.secondary">Seguimiento de solicitudes en proceso</Typography>
                    </Box>
                </Stack>
                <Chip
                    label={isLoading ? '…' : data.length}
                    size="small"
                    sx={{ minWidth: 36, fontWeight: 700, color: '#00796f', bgcolor: '#e8f5f3' }}
                />
            </Stack>

            <TableContainer component={Box} sx={{ overflowX: 'auto', border: '1px solid #e9edf2', borderRadius: 2.5 }}>
                <Table sx={{ minWidth: 850 }} aria-label="Trámites activos">
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#f7f9fc' }}>
                            {['Fecha', 'ID solicitud', 'Producto', 'Nombre del prospecto', 'Teléfono', 'Estatus'].map((label) => (
                                <TableCell
                                    key={label}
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
                                    {Array.from({ length: 6 }).map((__, cellIndex) => (
                                        <TableCell key={cellIndex} sx={{ py: 1.75 }}><Skeleton width={cellIndex === 3 ? '85%' : '65%'} /></TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : data.length > 0 ? (
                            data.map((tramite, index) => {
                                const status = getStatus(tramite?.status);
                                return (
                                    <TableRow
                                        key={tramite?.idSolicitud || `${tramite?.fechaSolicitud}-${index}`}
                                        hover
                                        sx={{ '&:last-child td': { borderBottom: 0 }, '&:hover': { bgcolor: '#f9fbfe' } }}
                                    >
                                        <TableCell sx={{ py: 1.8, color: '#54677a', whiteSpace: 'nowrap' }}>{formatDate(tramite?.fechaSolicitud)}</TableCell>
                                        <TableCell sx={{ py: 1.8, color: '#54677a', fontWeight: 600, whiteSpace: 'nowrap' }}>{tramite?.idSolicitud || '—'}</TableCell>
                                        <TableCell sx={{ py: 1.8, color: '#18334d', fontWeight: 600, minWidth: 170 }}>{tramite?.nombreProducto || '—'}</TableCell>
                                        <TableCell sx={{ py: 1.8, color: '#283b4d', fontWeight: 500, minWidth: 210 }}>{tramite?.nombreCompleto || '—'}</TableCell>
                                        <TableCell sx={{ py: 1.8, color: '#54677a', whiteSpace: 'nowrap' }}>{tramite?.telefono || 'No proporcionado'}</TableCell>
                                        <TableCell sx={{ py: 1.8, whiteSpace: 'nowrap' }}>
                                            <Chip
                                                icon={<TaskAltOutlined />}
                                                label={status.label}
                                                color={status.color}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 600, '& .MuiChip-icon': { fontSize: 16 } }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} sx={{ py: 5, borderBottom: 0 }}>
                                    <Stack alignItems="center" spacing={0.75} color="#8a99a8">
                                        <InboxOutlined sx={{ fontSize: 32 }} />
                                        <Typography variant="body2" fontWeight={600}>No hay trámites activos</Typography>
                                        <Typography variant="caption">Los trámites en curso aparecerán aquí.</Typography>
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

export default TramitesComponents;
