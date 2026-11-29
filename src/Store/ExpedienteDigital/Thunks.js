import SolicitudesApi from '../../Api/SolicitudesApi';
import {
    guardarDocumentoExpediente,
    setDocumentosExpediente,
    setIdExpediente,
} from './ExpedienteDigital';

export const startGuardarDocumentoExpediente = (documentData) => {
    return (dispatch, getState) => {
        const idSolicitud = getState().prospectos?.solicitud?.idSolicitud ?? null;
        const documento = {
            base64: documentData.base64,
            idExpediente: documentData.idExpediente ?? null,
            idTipoDocumento: documentData.idTipoDocumento,
            form: documentData.form,
        };

        dispatch(guardarDocumentoExpediente({ idSolicitud, documento }));
        return documento;
    };
};

const isSuccessful = (status) => status === 'OK' || (Number(status) >= 200 && Number(status) < 300);

export const startCrearExpedienteYEnviarDocumentos = (idClienteUnico, tipoExpediente = 1) => {
    return async (dispatch, getState) => {
        if (idClienteUnico == null || idClienteUnico === '') {
            return { status: 400, message: 'No se encontró el ID de Cliente Único para crear el expediente.' };
        }

        const createResponse = await SolicitudesApi.createNewExpediente(idClienteUnico, tipoExpediente);
        if (!isSuccessful(createResponse.status)) {
            return createResponse;
        }

        const responseData = createResponse.data;
        const expedienteValue = typeof responseData === 'object' && responseData !== null
            ? responseData.idExpediente ?? responseData.expediente ?? responseData.id
            : responseData;
        if (expedienteValue == null || expedienteValue === '') {
            return {
                status: 500,
                message: 'La respuesta al crear el expediente no contiene un ID de expediente válido.',
            };
        }
        const idExpediente = Number(expedienteValue);
        if (!Number.isInteger(idExpediente)) {
            return {
                status: 500,
                message: 'La respuesta al crear el expediente no contiene un ID de expediente válido.',
            };
        }

        dispatch(setIdExpediente(idExpediente));
        const documentosActuales = getState().expedienteDigital.documentos;
        const documentosPendientes = documentosActuales.filter((documento) => (
            documento.idExpediente == null || documento.idExpediente === ''
        ));
        const documentosAEnviar = documentosPendientes.map((documento) => ({
            base64: documento.base64,
            idExpediente,
            idTipoDocumento: documento.idTipoDocumento,
            form: documento.form,
        }));

        if (documentosAEnviar.length === 0) {
            return { status: 200, message: 'Expediente creado; no hay documentos locales para enviar.' };
        }

        const saveResponse = await SolicitudesApi.saveDocumentacion(documentosAEnviar);
        if (isSuccessful(saveResponse.status)) {
            const documentosEnviados = new Set(documentosAEnviar.map((documento) => documento.idTipoDocumento));
            const documentosActualizados = getState().expedienteDigital.documentos.map((documento) => (
                documentosEnviados.has(documento.idTipoDocumento)
                    ? { ...documento, idExpediente }
                    : documento
            ));
            dispatch(setDocumentosExpediente(documentosActualizados));
        }

        return saveResponse;
    };
};
