import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Typography, LinearProgress } from '@mui/material';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DownloadIcon from '@mui/icons-material/Download';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import IneAnverso from '../../../assets/INE_ANVERSO.png'
import IneReverso from '../../../assets/INE_REVERSO.jpeg'
import { useDispatch, useSelector } from 'react-redux';
import { startGuardarDocumentoExpediente } from '../../../Store/ExpedienteDigital/Thunks';
import OfficialDocumentUploadDialog from '../Components/OfficialDocumentUploadDialog';
import GenericDocumentUploadDialog from '../Components/GenericDocumentUploadDialog';
import { startGetClientDocumentation } from '../../../Store/Prospectos/Thunks';
import useToast from '../../../Hooks/useToast';

const DocumentsProgress = ({onNext, documents: initialDocuments}) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [documents, setDocuments] = useState(Array.isArray(initialDocuments) ? initialDocuments : []);
    const [documentsLoading, setDocumentsLoading] = useState(!Array.isArray(initialDocuments));
    const [documentsError, setDocumentsError] = useState('');
    const [selectedDocument, setSelectedDocument] = useState(null);
    const dispatch = useDispatch();
    const {showToast} = useToast();
    const {solicitud} = useSelector(state=>state.prospectos);
    const expedienteDigital = useSelector((state) => state.expedienteDigital);

    useEffect(() => {
        if (Array.isArray(initialDocuments)) {
            setDocuments(initialDocuments);
            setCurrentStep(0);
            setDocumentsLoading(false);
            setDocumentsError('');
            return undefined;
        }

        let isActive = true;
        const loadDocuments = async () => {
            setDocuments([]);
            setCurrentStep(0);
            setDocumentsError('');
            if (solicitud?.idSolicitud == null) {
                setDocumentsError('No se encontró el ID de solicitud para consultar los documentos requeridos.');
                setDocumentsLoading(false);
                return;
            }

            setDocumentsLoading(true);
            const response = await dispatch(startGetClientDocumentation());
            if (!isActive) return;

            if (response?.status !== 'OK' && response?.status !== 200 && response?.status !== '200') {
                setDocumentsError(response?.message || 'No fue posible consultar los documentos requeridos.');
                setDocumentsLoading(false);
                return;
            }

            const requiredDocuments = Array.isArray(response.data) ? response.data : [];
            setDocuments(requiredDocuments);
            if (requiredDocuments.length === 0) {
                setDocumentsError('La solicitud no tiene documentos requeridos para cargar.');
            }
            setDocumentsLoading(false);
        };

        loadDocuments().catch((error) => {
            if (!isActive) return;
            setDocumentsError(error.message || 'No fue posible consultar los documentos requeridos.');
            setDocumentsLoading(false);
        });

        return () => {
            isActive = false;
        };
    }, [dispatch, initialDocuments, solicitud?.idSolicitud]);

    const isDocumentUploaded = (document) => Boolean(document && (
        document.uploaded
        || (expedienteDigital.idSolicitud === solicitud.idSolicitud
            && expedienteDigital.documentos.some((savedDocument) => (
                savedDocument.idTipoDocumento === document.title
            )))
    ));

    const handleSaveDocument = async (payload) => {
        dispatch(startGuardarDocumentoExpediente(payload));
        setDocuments((current) => current.map((doc) => doc.title === payload.idTipoDocumento
            ? { ...doc, uploaded: true }
            : doc));
        showToast('Documento guardado en el expediente digital.', 'success', 'top-center');
    };
    

    const handleNextStep = () => {
        const currentDocument = documents[currentStep];
        if (!isDocumentUploaded(currentDocument)) return;

        if (currentStep < documents.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onNext();
        }
    };

    const currentDocument = documents[currentStep];
    const canGoNext = isDocumentUploaded(currentDocument);
    const uploadedDocumentsCount = documents.filter(isDocumentUploaded).length;
    const progressPercentage = documents.length
        ? Math.round((uploadedDocumentsCount / documents.length) * 100)
        : 0;

    return (
        <>
        <Box
            p={4}
            height="100%"
            display="flex"
            flexDirection="column"
            sx={{ '& .MuiTextField-root': { m: 1 } }}
        >
            <Typography variant="h5" gutterBottom>
                EXPEDIENTE DIGITAL
            </Typography>
            <Typography fontSize={"10px"}>
                ID De Evaluacion: {solicitud.idSolicitud}
            </Typography>
            <Box width="100%" mb={4} mt={5}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                    Progreso: {progressPercentage}%
                </Typography>
                <LinearProgress variant="determinate" value={progressPercentage} />
            </Box>

            {documentsLoading && (
                <Box display="flex" justifyContent="center" width="100%" mb={3}>
                    <CircularProgress size={28} />
                </Box>
            )}
            {documentsError && <Alert severity={documents.length === 0 ? 'warning' : 'error'} sx={{ mb: 3 }}>{documentsError}</Alert>}

            <Box
                display="flex"
                flexWrap="wrap"
                justifyContent="center"
                gap={2}
                width="100%"
                mb={4}
            >
                {documents.map((doc, index) => (
                    (() => {
                    const isUploaded = isDocumentUploaded(doc);
                    return (
                    <Box
                    key={doc.id || index}
                     sx={{
                        width: '150px',
                        height: '220px',
                        border: '1px solid',
                        borderColor: isUploaded ? 'green' : 'grey.400',
                        borderRadius: 2,
                        p: 1,
                        backgroundColor: isUploaded ? 'green.50' : 'white',
                    }}>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            key={doc.id || index}   
                        >
                            {isUploaded ?
                            <CheckCircleIcon sx={{ width: '50px', height: '50px', color: 'green' }} />
                            :
                            <>
                            {doc.title?.toUpperCase().includes('ANVERSO') ?
                            <img src={IneAnverso} style={{width: '80px', height: '50px'}}/>
                            : doc.title?.toUpperCase().includes('REVERSO') ?
                            <img src={IneReverso} style={{width: '80px', height: '50px'}}/>
                            :
                            <InsertDriveFileIcon sx={{ width: '50px', height: '50px', color:'#0c82cf' }} />
                            }
                            </>
                            }
                            <Box p={1}>
                                <Typography textAlign={"center"} fontSize={"10px"}>{doc.title}</Typography>
                            </Box>
                            {doc.print?
                            <Button fullWidth variant="outlined">
                                <DownloadIcon style={{ marginRight: 8 }} /> DESCARGAR
                            </Button>
                            :null
                            }
                            <hr />
                            {doc.scan?
                            <Button disabled={currentStep !== index || isUploaded} onClick={() => setSelectedDocument(doc)} fullWidth variant="outlined">
                                <FileUploadIcon style={{ marginRight: 8 }} /> CARGAR
                            </Button>
                            :null
                            }
                        </Box>
                    </Box>
                    );
                    })()
                ))}
            </Box>
            <Box
            sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                margin:'20px'
            }}
            >
                <Button color='info' size='large'>Descargar todos los documentos</Button>
            </Box>
            <Button
                variant="contained"
                size="large"
                color="primary"
                disabled={!canGoNext}
                onClick={handleNextStep}
            >
                {currentStep < documents.length - 1 ? 'SIGUIENTE' : 'FINALIZAR'}
            </Button>
        </Box>
        <OfficialDocumentUploadDialog
            open={Boolean(selectedDocument && selectedDocument.title?.toUpperCase().includes('IDENTIFICACION OFIC'))}
            document={selectedDocument}
            onClose={() => setSelectedDocument(null)}
            onSave={handleSaveDocument}
        />
        <GenericDocumentUploadDialog
            open={Boolean(selectedDocument && !selectedDocument.title?.toUpperCase().includes('IDENTIFICACION OFIC'))}
            document={selectedDocument}
            onClose={() => setSelectedDocument(null)}
            onSave={handleSaveDocument}
        />
        </>
    );
};

export default DocumentsProgress;
