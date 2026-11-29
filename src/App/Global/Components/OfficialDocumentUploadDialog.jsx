import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    FormControlLabel,
    TextField,
    Typography,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useSelector } from 'react-redux';
import ineType1Guide from '../../../assets/guia-ine-tipo-1.png';
import ineType2Guide from '../../../assets/guia-ine-tipo-2.png';
import ineType3Guide from '../../../assets/guia-ine-tipo-3.png';
import passportGuide from '../../../assets/guia-pasaporte.png';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MEXICO_STATES = [
    'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas',
    'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México',
    'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit',
    'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí',
    'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán',
    'Zacatecas',
];

const getLocalDateString = () => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
};

const INE_TYPE_FIELDS = {
    '1': [
        { name: 'CIC', label: 'Código de identificación de la credencial (CIC)' },
        { name: 'identificadorCiudadano', label: 'Identificador del ciudadano' },
    ],
    '2': [
        { name: 'CIC', label: 'Código de identificación de la credencial (CIC)' },
        { name: 'OCR', label: 'OCR' },
    ],
    '3': [
        { name: 'claveElector', label: 'Clave de elector' },
        { name: 'numeroEmision', label: 'Número de emisión' },
        { name: 'numeroOCR', label: 'Número OCR' },
    ],
};

const DOCUMENT_FIELDS = {
    pasaporte: [
        { name: 'numeroPasaporte', label: 'Número de pasaporte' },
        { name: 'OCR', label: 'OCR (MRZ)' },
        { name: 'clavePais', label: 'Clave del país' },
    ],
    licencia: [
        { name: 'estadoLicencia', label: 'Estado de la licencia' },
        { name: 'folio', label: 'Folio' },
        { name: 'fechaEmision', label: 'Fecha de emisión', type: 'date' },
        { name: 'fechaExpiracion', label: 'Fecha de expiración', type: 'date' },
    ],
};

const getDocumentFields = (documentType, ineType) => {
    if (documentType === 'ine') {
        return [...(INE_TYPE_FIELDS[ineType] || []), { name: 'fechaExpiracion', label: 'Fecha de vencimiento', type: 'date' }];
    }
    if (documentType === 'pasaporte') {
        return [...DOCUMENT_FIELDS.pasaporte, { name: 'fechaExpiracion', label: 'Fecha de vencimiento', type: 'date' }];
    }
    return DOCUMENT_FIELDS.licencia;
};

const OfficialDocumentUploadDialog = ({ open, document, onClose, onSave }) => {
    const fileInputRef = useRef(null);
    const [documentType, setDocumentType] = useState('ine');
    const [ineType, setIneType] = useState('');
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [formValues, setFormValues] = useState({});
    const [cotejado, setCotejado] = useState(false);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const bpSolicitud = useSelector((state) => state.sistema?.user ?? '');

    const fields = useMemo(() => getDocumentFields(documentType, ineType), [documentType, ineType]);
    const expiryDate = formValues.fechaExpiracion || '';
    const isExpired = Boolean(expiryDate) && expiryDate < getLocalDateString();
    const hasValidIssueDate = documentType !== 'licencia'
        || !formValues.fechaEmision
        || !expiryDate
        || formValues.fechaEmision <= expiryDate;
    const hasCompleteForm = fields.every(({ name }) => String(formValues[name] || '').trim())
        && (documentType !== 'ine' || Boolean(ineType));
    const canSave = Boolean(file)
        && hasCompleteForm
        && cotejado
        && Boolean(bpSolicitud)
        && !isExpired
        && hasValidIssueDate;
    const guide = documentType === 'pasaporte'
        ? passportGuide
        : documentType === 'ine'
            ? ({ '1': ineType1Guide, '2': ineType2Guide, '3': ineType3Guide }[ineType] || null)
            : null;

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
        setDocumentType('ine');
        setIneType('');
        setFile(null);
        setFormValues({});
        setCotejado(false);
        setError('');
    }, [open]);

    const handleDocumentTypeChange = (event) => {
        setDocumentType(event.target.value);
        setIneType('');
        setFormValues({});
        setCotejado(false);
        setError('');
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files?.[0];
        event.target.value = '';
        if (!selectedFile) return;
        if (!selectedFile.type.startsWith('image/')) {
            setError('Selecciona un archivo de imagen.');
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
        const missingField = fields.find(({ name }) => !String(formValues[name] || '').trim());
        const idTipoDocumento = document?.title ?? '';
        if (!file) {
            setError('Selecciona el documento que vas a cargar.');
            return;
        }
        if (documentType === 'ine' && !ineType) {
            setError('Selecciona el tipo de credencial INE.');
            return;
        }
        if (missingField) {
            setError(`Completa el campo: ${missingField.label}.`);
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
        if (isExpired) {
            setError('El documento está vencido. La fecha de expiración debe ser hoy o posterior.');
            return;
        }
        if (documentType === 'licencia' && formValues.fechaEmision > formValues.fechaExpiracion) {
            setError('La fecha de emisión debe ser anterior a la fecha de expiración.');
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
            const form = {
                ID: documentType === 'ine' ? ineType : documentType,
                ...formValues,
                tipoIdentificacion: documentType,
                Cotejado: cotejado,
                Usuario: bpSolicitud,
                ...(documentType === 'ine' ? { tipoINE: ineType } : {}),
            };
            await onSave({
                base64,
                idExpediente: document?.idExpediente ?? null,
                idTipoDocumento,
                form,
            });
            onClose();
        } catch (saveError) {
            setError(saveError.message || 'No fue posible guardar el documento.');
        } finally {
            setSaving(false);
        }
    };

    const documentTitle = document?.title || 'Identificación oficial';

    return (
        <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle>Cargar {documentTitle}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.5}>
                    <FormControl fullWidth>
                        <InputLabel id="official-document-type-label">Tipo de identificación</InputLabel>
                        <Select
                            labelId="official-document-type-label"
                            value={documentType}
                            label="Tipo de identificación"
                            onChange={handleDocumentTypeChange}
                        >
                            <MenuItem value="ine">INE</MenuItem>
                            <MenuItem value="pasaporte">Pasaporte</MenuItem>
                            <MenuItem value="licencia">Licencia de conducir</MenuItem>
                        </Select>
                    </FormControl>

                    {documentType === 'ine' && (
                        <FormControl fullWidth>
                            <InputLabel id="ine-type-label">Tipo de credencial INE</InputLabel>
                            <Select
                                labelId="ine-type-label"
                                value={ineType}
                                label="Tipo de credencial INE"
                                onChange={(event) => {
                                    setIneType(event.target.value);
                                    setFormValues({});
                                    setCotejado(false);
                                    setError('');
                                }}
                            >
                                <MenuItem value="1">Tipo 1 · CIC e identificador del ciudadano</MenuItem>
                                <MenuItem value="2">Tipo 2 · CIC y OCR</MenuItem>
                                <MenuItem value="3">Tipo 3 · Clave de elector, emisión y OCR</MenuItem>
                            </Select>
                        </FormControl>
                    )}

                    {guide && (
                        <Box component="img" src={guide} alt={`Guía para ${documentType === 'ine' ? `INE tipo ${ineType}` : 'pasaporte'}`} sx={{ width: '100%', maxHeight: 280, objectFit: 'contain', bgcolor: '#f5f7fa', borderRadius: 1 }} />
                    )}

                    <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                        {fields.map(({ name, label, type }) => name === 'estadoLicencia' ? (
                            <FormControl key={name} fullWidth required>
                                <InputLabel id="license-state-label">{label}</InputLabel>
                                <Select
                                    labelId="license-state-label"
                                    label={label}
                                    value={formValues[name] || ''}
                                    onChange={(event) => {
                                        setFormValues((current) => ({ ...current, [name]: event.target.value }));
                                        setError('');
                                    }}
                                >
                                    {MEXICO_STATES.map((state) => <MenuItem key={state} value={state}>{state}</MenuItem>)}
                                </Select>
                            </FormControl>
                        ) : (
                            <TextField
                                key={name}
                                label={label}
                                type={type || 'text'}
                                value={formValues[name] || ''}
                                onChange={(event) => {
                                    const value = name === 'folio'
                                        ? event.target.value.toUpperCase()
                                        : event.target.value;
                                    setFormValues((current) => ({ ...current, [name]: value }));
                                    setError('');
                                }}
                                inputProps={name === 'folio' ? { style: { textTransform: 'uppercase' } } : undefined}
                                required
                                fullWidth
                                error={(name === 'fechaExpiracion' && isExpired) || (name === 'fechaEmision' && !hasValidIssueDate)}
                                helperText={name === 'fechaExpiracion' && isExpired
                                    ? 'El documento está vencido.'
                                    : (name === 'fechaEmision' && !hasValidIssueDate ? 'Debe ser anterior a la fecha de expiración.' : undefined)}
                                InputLabelProps={type === 'date' ? { shrink: true } : undefined}
                            />
                        ))}
                    </Box>

                    <TextField
                        label="Usuario (BP Solicitud)"
                        value={bpSolicitud}
                        fullWidth
                        disabled
                    />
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
                            accept="image/*"
                            hidden
                            onChange={handleFileChange}
                        />
                        <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => fileInputRef.current?.click()}>
                            {file ? 'Cambiar imagen' : 'Seleccionar imagen'}
                        </Button>
                        <Typography variant="caption" display="block" mt={0.75}>
                            Formatos permitidos: imágenes. Tamaño máximo: 5 MB.
                        </Typography>
                    </Box>

                    {file && (
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>{file.name}</Typography>
                            <Box component="img" src={previewUrl} alt="Vista previa del documento" sx={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain', border: '1px solid #ddd' }} />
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

export default OfficialDocumentUploadDialog;
