import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    idSolicitud: null,
    idExpediente: null,
    documentos: [],
};

export const expedienteDigitalSlice = createSlice({
    name: 'expedienteDigital',
    initialState,
    reducers: {
        guardarDocumentoExpediente: (state, action) => {
            const { idSolicitud, documento } = action.payload;

            if (state.idSolicitud !== idSolicitud) {
                state.idSolicitud = idSolicitud;
                state.idExpediente = null;
                state.documentos = [];
            }

            const existingIndex = state.documentos.findIndex(
                (savedDocument) => savedDocument.idTipoDocumento === documento.idTipoDocumento
            );

            if (existingIndex === -1) {
                state.documentos.push(documento);
            } else {
                state.documentos[existingIndex] = documento;
            }
        },
        setIdExpediente: (state, action) => {
            state.idExpediente = action.payload;
        },
        setDocumentosExpediente: (state, action) => {
            state.documentos = action.payload;
        },
        limpiarExpedienteDigital: () => initialState,
    },
});

export const {
    guardarDocumentoExpediente,
    setIdExpediente,
    setDocumentosExpediente,
    limpiarExpedienteDigital,
} = expedienteDigitalSlice.actions;

export default expedienteDigitalSlice.reducer;
