import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import { useDispatch, useSelector } from 'react-redux';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import useToast from '../../../Hooks/useToast';
import { startGuardarDocumentoExpediente } from '../../../Store/ExpedienteDigital/Thunks';
import ineType1Guide from '../../../assets/guia-ine-tipo-1.png';
import ineType2Guide from '../../../assets/guia-ine-tipo-2.png';
import ineType3Guide from '../../../assets/guia-ine-tipo-3.png';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const DOCUMENT_TYPES = [
    { value: '1', label: 'Tipo 1 · CIC e identificador del ciudadano', fields: [
        { name: 'CIC', label: 'Código de identificación de la credencial (CIC)' },
        { name: 'identificadorCiudadano', label: 'Identificador del ciudadano' },
    ] },
    { value: '2', label: 'Tipo 2 · CIC y OCR', fields: [
        { name: 'CIC', label: 'Código de identificación de la credencial (CIC)' },
        { name: 'OCR', label: 'OCR' },
    ] },
    { value: '3', label: 'Tipo 3 · Clave de elector, emisión y OCR', fields: [
        { name: 'claveElector', label: 'Clave de elector' },
        { name: 'numeroEmision', label: 'Número de emisión' },
        { name: 'numeroOCR', label: 'Número OCR' },
    ] },
];

const DOCUMENT_SIDES = [
    { key: 'front', title: 'IDENTIFICACION OFICIAL ANVERSO' },
    { key: 'back', title: 'IDENTIFICACION OFICIAL REVERSO' },
];
const INE_GUIDES = [
    { type: '1', label: 'Tipo 1 · CIC e identificador del ciudadano', image: ineType1Guide },
    { type: '2', label: 'Tipo 2 · CIC y OCR', image: ineType2Guide },
    { type: '3', label: 'Tipo 3 · Clave de elector, emisión y OCR', image: ineType3Guide },
];

const localDate = () => dayjs().format('YYYY-MM-DD');
const normalizeBase64 = (value = '') => value.startsWith('data:') ? value.split(',')[1] : value;

const CapturaIdentificacion = ({ onNext, onBack }) => {
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const solicitudId = useSelector((state) => state.prospectos?.solicitud?.idSolicitud ?? null);
    const bpSolicitud = useSelector((state) => state.sistema?.user ?? '');
    const expedienteDigital = useSelector((state) => state.expedienteDigital);
    const isSameSolicitud = expedienteDigital?.idSolicitud === solicitudId;
    const savedDocuments = isSameSolicitud ? expedienteDigital?.documentos ?? [] : [];
    const [ineType, setIneType] = useState('');
    const [fields, setFields] = useState({});
    const [files, setFiles] = useState({ front: null, back: null });
    const [previews, setPreviews] = useState({ front: '', back: '' });
    const [cotejado, setCotejado] = useState(false);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [imageToView, setImageToView] = useState(null);
    const [helpOpen, setHelpOpen] = useState(false);
    const inputs = { front: useRef(null), back: useRef(null) };

    const selectedType = DOCUMENT_TYPES.find((type) => type.value === ineType);
    const requiredFields = useMemo(() => selectedType?.fields ?? [], [selectedType]);
    const expirationDate = fields.fechaExpiracion || '';
    const isExpired = Boolean(expirationDate) && expirationDate < localDate();

    useEffect(() => {
        const nextPreviews = { front: '', back: '' };
        const nextFiles = { front: null, back: null };
        DOCUMENT_SIDES.forEach(({ key, title }) => {
            const document = savedDocuments.find((item) => item.idTipoDocumento === title);
            if (document?.base64) {
                const mimeType = document.form?.mimeType || 'image/jpeg';
                nextPreviews[key] = document.base64.startsWith('data:')
                    ? document.base64
                    : `data:${mimeType};base64,${normalizeBase64(document.base64)}`;
            }
        });
        setPreviews(nextPreviews);
        setFiles(nextFiles);

        const form = savedDocuments.find((item) => item.idTipoDocumento === DOCUMENT_SIDES[0].title)?.form;
        if (form) {
            const type = String(form.tipoINE || form.ID || '');
            setIneType(type);
            setFields(Object.fromEntries(Object.entries(form).filter(([key]) => ![
                'ID', 'tipoIdentificacion', 'tipoINE', 'Cotejado', 'Usuario', 'mimeType',
            ].includes(key))));
            setCotejado(Boolean(form.Cotejado));
            setSaved(DOCUMENT_SIDES.every(({ title }) => savedDocuments.some((item) => item.idTipoDocumento === title)));
        } else {
            setIneType('');
            setFields({});
            setCotejado(false);
            setSaved(false);
        }
    // Rehydrate only when switching to another solicitation or opening existing saved documents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [solicitudId, expedienteDigital?.idSolicitud]);

    useEffect(() => {
        const urls = {};
        Object.entries(files).forEach(([key, file]) => {
            if (file) urls[key] = URL.createObjectURL(file);
        });
        setPreviews((current) => ({ ...current, ...urls }));
        return () => Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
    }, [files]);

    const allFieldsComplete = requiredFields.every(({ name }) => String(fields[name] ?? '').trim())
        && Boolean(expirationDate)
        && !isExpired;
    const allImagesAvailable = DOCUMENT_SIDES.every(({ key, title }) => (
        Boolean(files[key]) || savedDocuments.some((document) => document.idTipoDocumento === title && document.base64)
    ));
    const canSave = Boolean(solicitudId)
        && Boolean(bpSolicitud)
        && Boolean(ineType)
        && allFieldsComplete
        && allImagesAvailable
        && cotejado
        && !saving;
    const canContinue = saved && !saving;

    const updateField = (name, value) => {
        setFields((current) => ({ ...current, [name]: value }));
        setSaved(false);
        setError('');
    };

    const selectImage = (side, event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Elige una imagen JPG, PNG o WEBP.');
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setError('Cada imagen puede pesar como máximo 5 MB.');
            return;
        }
        setFiles((current) => ({ ...current, [side]: file }));
        setSaved(false);
        setError('');
    };

    const imageToBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('No se pudo leer una de las imágenes.'));
        reader.readAsDataURL(file);
    });

    const handleSubmit = () => {
        onNext();
    }

    const handleSave = async () => {
        if (!solicitudId) return setError('No se encontró la solicitud activa.');
        if (!ineType) return setError('Selecciona el tipo de credencial INE.');
        if (!allImagesAvailable) return setError('Carga el anverso y el reverso de la identificación.');
        if (!allFieldsComplete) return setError(isExpired ? 'La identificación está vencida.' : 'Completa todos los datos de la identificación.');
        if (!cotejado) return setError('Confirma que cotejaste la identificación.');
        if (!bpSolicitud) return setError('No se encontró el usuario BP Solicitud.');

        setSaving(true);
        setError('');
        try {
            const nextPreviews = {};
            const form = {
                ID: ineType,
                tipoIdentificacion: 'ine',
                tipoINE: ineType,
                ...fields,
                fechaExpiracion: expirationDate,
                Cotejado: true,
                Usuario: String(bpSolicitud),
            };
            for (const { key, title } of DOCUMENT_SIDES) {
                const existing = savedDocuments.find((document) => document.idTipoDocumento === title);
                const file = files[key];
                const base64 = file ? await imageToBase64(file) : normalizeBase64(existing?.base64 || '');
                const mimeType = file?.type || existing?.form?.mimeType || 'image/jpeg';
                nextPreviews[key] = `data:${mimeType};base64,${base64}`;
                dispatch(startGuardarDocumentoExpediente({
                    base64,
                    idExpediente: expedienteDigital?.idExpediente ?? null,
                    idTipoDocumento: title,
                    form: { ...form, mimeType },
                }));
            }
            setSaved(true);
            setPreviews(nextPreviews);
            setFiles({ front: null, back: null });
            showToast('Identificación guardada en el expediente local.', 'success');
        } catch (saveError) {
            setError(saveError.message || 'No fue posible guardar la identificación.');
        } finally {
            setSaving(false);
        }
    };

    const handleTypeChange = (event) => {
        setIneType(event.target.value);
        setFields({});
        setSaved(false);
        setError('');
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <Box p={{ xs: 2, md: 4 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h5" gutterBottom>
                            CAPTURA IDENTIFICACION
                        </Typography>
                        <Typography fontSize={"10px"}>
                            ID De Evaluacion: {solicitudId}
                        </Typography>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1}>
                        <FormControl fullWidth required>
                            <InputLabel id="ine-type-select-label">Tipo de credencial INE</InputLabel>
                            <Select labelId="ine-type-select-label" value={ineType} label="Tipo de credencial INE" onChange={handleTypeChange}>
                                {DOCUMENT_TYPES.map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <IconButton
                            color="primary"
                            aria-label="Ayuda para localizar los datos de la INE"
                            title="¿Dónde encuentro CIC y OCR?"
                            onClick={() => setHelpOpen(true)}
                            sx={{ border: 1, borderColor: 'divider', flexShrink: 0 }}
                        >
                            <HelpOutlineIcon />
                        </IconButton>
                    </Box>

                    <Box display="grid" gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={{ xs: 1, sm: 2 }}>
                        {DOCUMENT_SIDES.map(({ key, title }) => (
                            <Card key={key} variant="outlined" sx={{ minWidth: 0 }}>
                                <CardContent sx={{ px: { xs: 1, sm: 2 }, '&:last-child': { pb: 2 } }}>
                                    <Stack spacing={1.5} alignItems="center">
                                        <Typography variant="subtitle1" textAlign="center" sx={{ minHeight: { xs: 44, sm: 'auto' }, display: 'flex', alignItems: 'center', justifyContent: 'center', overflowWrap: 'anywhere' }}>{title}</Typography>
                                        {previews[key] ? (
                                            <Box
                                                component="button"
                                                type="button"
                                                onClick={() => setImageToView({ src: previews[key], title })}
                                                aria-label={`Ampliar ${title}`}
                                                sx={{
                                                    position: 'relative',
                                                    width: '100%',
                                                    height: { xs: 145, sm: 210, md: 250 },
                                                    p: 0,
                                                    border: 0,
                                                    borderRadius: 1,
                                                    overflow: 'hidden',
                                                    cursor: 'zoom-in',
                                                    bgcolor: '#f5f7fa',
                                                    '&:hover .zoom-indicator': { opacity: 1 },
                                                }}
                                            >
                                                <Box component="img" src={previews[key]} alt={title} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                <Box className="zoom-indicator" sx={{ position: 'absolute', right: 8, bottom: 8, borderRadius: '50%', p: 0.75, display: 'flex', bgcolor: 'rgba(0,0,0,.58)', color: 'white', opacity: { xs: 1, sm: 0 }, transition: 'opacity .2s' }}>
                                                    <ZoomInIcon fontSize="small" />
                                                </Box>
                                            </Box>
                                        ) : (
                                            <Box height={{ xs: 145, sm: 210, md: 250 }} width="100%" display="grid" sx={{ placeItems: 'center', textAlign: 'center', bgcolor: '#f5f7fa', borderRadius: 1, px: 1 }} color="text.secondary">
                                                <Typography variant="body2">Carga el {key === 'front' ? 'anverso' : 'reverso'}</Typography>
                                            </Box>
                                        )}
                                        <input ref={inputs[key]} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => selectImage(key, event)} />
                                        <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => inputs[key].current?.click()}>
                                            {previews[key] ? 'Cambiar imagen' : 'Cargar imagen'}
                                        </Button>
                                    </Stack>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                        Formatos permitidos: JPG, PNG o WEBP. Tamaño máximo: 5 MB por imagen.
                    </Typography>

                    {selectedType && (
                        <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                            {requiredFields.map(({ name, label }) => (
                                <TextField key={name} label={label} value={fields[name] || ''} onChange={(event) => updateField(name, event.target.value.toUpperCase())} required fullWidth />
                            ))}
                            <DatePicker
                                label="Fecha de vencimiento"
                                format="DD/MM/YYYY"
                                value={expirationDate ? dayjs(expirationDate) : null}
                                onChange={(value) => updateField('fechaExpiracion', value?.isValid() ? value.format('YYYY-MM-DD') : '')}
                                minDate={dayjs()}
                                slotProps={{ textField: { required: true, fullWidth: true, error: isExpired, helperText: isExpired ? 'La identificación está vencida.' : '' } }}
                            />
                            <TextField label="Usuario (BP Solicitud)" value={bpSolicitud} disabled fullWidth />
                            <FormControlLabel
                                control={<Checkbox checked={cotejado} onChange={(event) => { setCotejado(event.target.checked); setSaved(false); }} />}
                                label="Cotejado"
                            />
                        </Box>
                    )}

                    {error && <Alert severity="error">{error}</Alert>}
                    {saved && <Alert severity="success">Anverso, reverso y datos guardados localmente.</Alert>}

                    <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="space-between" spacing={1}>
                        <Button onClick={onBack}>Regresar</Button>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                            <Button variant="outlined" onClick={handleSave} disabled={!canSave}>
                                {saving ? 'Guardando…' : 'Guardar identificación'}
                            </Button>
                            <Button variant="contained" onClick={()=>handleSubmit()} disabled={!canContinue}>Siguiente</Button>
                        </Stack>
                    </Stack>
                </Stack>
            </Box>
            <Dialog fullScreen open={Boolean(imageToView)} onClose={() => setImageToView(null)}>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Typography component="span" variant="h6">{imageToView?.title}</Typography>
                    <IconButton aria-label="Cerrar vista ampliada" onClick={() => setImageToView(null)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ display: 'grid', placeItems: 'center', bgcolor: '#111', p: { xs: 1, sm: 3 } }}>
                    {imageToView && (
                        <Box component="img" src={imageToView.src} alt={imageToView.title} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                </DialogContent>
            </Dialog>
            <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} fullWidth maxWidth="lg">
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Box>
                        <Typography component="div" variant="h6">Guía para localizar los datos de la INE</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {ineType ? `Referencia para ${selectedType?.label}.` : 'Selecciona tu tipo de credencial para ver su guía.'}
                        </Typography>
                    </Box>
                    <IconButton aria-label="Cerrar guía" onClick={() => setHelpOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    <Box display="grid" gridTemplateColumns={ineType ? '1fr' : { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }} gap={2}>
                        {(ineType ? INE_GUIDES.filter((guide) => guide.type === ineType) : INE_GUIDES).map((guide) => (
                            <Box key={guide.type} sx={{ minWidth: 0, textAlign: 'center' }}>
                                {!ineType && <Typography variant="subtitle1" fontWeight={600} mb={1}>{guide.label}</Typography>}
                                <Box component="img" src={guide.image} alt={`Guía ${guide.label}`} sx={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', bgcolor: '#f5f7fa', borderRadius: 1 }} />
                            </Box>
                        ))}
                    </Box>
                </DialogContent>
            </Dialog>
        </LocalizationProvider>
    );
};

export default CapturaIdentificacion;
