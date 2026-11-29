import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useSelector } from 'react-redux';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const GenericDocumentUploadDialog = ({ open, document, onClose, onSave }) => {
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [cotejado, setCotejado] = useState(false);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const bpSolicitud = useSelector((state) => state.sistema?.user ?? '');

    const canSave = Boolean(file) && cotejado && Boolean(bpSolicitud);

    useEffect(() => {
        if (!file) {
            setPreviewUrl('');
            return undefined;
        }
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    useEffect(() => {
        if (open) return;
        setFile(null);
        setCotejado(false);
        setError('');
    }, [open]);

    const handleFileChange = (event) => {
        const selectedFile = event.target.files?.[0];
        event.target.value = '';
        if (!selectedFile) return;
        if (selectedFile.type !== 'application/pdf') {
            setError('Selecciona un archivo PDF.');
            setFile(null);
            return;
        }
        if (selectedFile.size > MAX_FILE_SIZE) {
            setError('El archivo no puede superar los 5 MB.');
            setFile(null);
            return;
        }
        setError('');
        setFile(selectedFile);
    };

    const handleSave = async () => {
        if (!file) {
            setError('Selecciona el documento que vas a cargar.');
            return;
        }
        if (!cotejado) {
            setError('Confirma que cotejaste el documento.');
            return;
        }
        if (!bpSolicitud) {
            setError('No se encontró el usuario BP Solicitud en el estado de autenticación.');
            return;
        }

        setSaving(true);
        setError('');
        try {
            const base64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result).split(',')[1]);
                reader.onerror = () => reject(new Error('No fue posible leer el archivo seleccionado.'));
                reader.readAsDataURL(file);
            });

            await onSave({
                base64,
                idExpediente: document?.idExpediente ?? null,
                idTipoDocumento: document?.title ?? '',
                form: {
                    Cotejado: true,
                    Usuario: bpSolicitud,
                },
            });
            onClose();
        } catch (saveError) {
            setError(saveError.message || 'No fue posible guardar el documento.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle>Cargar {document?.title || 'documento'}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.5}>
                    <Typography variant="body2">
                        Selecciona el PDF del documento. El tamaño máximo permitido es 5 MB.
                    </Typography>
                    <TextField label="Usuario (BP Solicitud)" value={bpSolicitud} fullWidth disabled />
                    <FormControlLabel
                        control={<Checkbox checked={cotejado} onChange={(event) => {
                            setCotejado(event.target.checked);
                            setError('');
                        }} />}
                        label="Cotejado"
                    />
                    <Box>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,.pdf"
                            hidden
                            onChange={handleFileChange}
                        />
                        <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => fileInputRef.current?.click()}>
                            {file ? 'Cambiar documento' : 'Seleccionar PDF'}
                        </Button>
                    </Box>
                    {file && (
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>{file.name}</Typography>
                            <Box component="iframe" src={previewUrl} title="Vista previa del PDF" sx={{ width: '100%', height: 360, border: '1px solid #ddd' }} />
                        </Box>
                    )}
                    {error && <Alert severity="error">{error}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={saving}>Cancelar</Button>
                <Button variant="contained" onClick={handleSave} disabled={saving || !canSave}>
                    {saving ? 'Guardando…' : 'Guardar documento'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GenericDocumentUploadDialog;
