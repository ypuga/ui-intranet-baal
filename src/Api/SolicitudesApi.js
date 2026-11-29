import axios from "axios";
import { ApiEndpoints } from "./ApiEndpoints ";

const createNewSolicitud = async (data) => {
    try {
        const resp = await axios.post(ApiEndpoints.SOLICITUDES.NEW_SOLICITUD, data);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
};

const savePersonalData = async (idSolicitud, data) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.POST_PERSONAL_DATA}${idSolicitud}`, data);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const data = error.response?.data || '';
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            data,
            message
        };
    }
}

const savePersonalBanking = async (idSolicitud, data) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.POST_PERSONAL_BANKING}${idSolicitud}`, data);
        return {
            status: resp?.data?.statusCode,
            message: resp?.data?.message,
            data: resp?.data?.response
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const data = error.response?.data || '';
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            data,
            message
        };
    }
}

const saveContactInfo = async (idSolicitud, data) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_CONTACT_INFO}${idSolicitud}`, data);
        return {
            status: resp?.data?.statusCode,
            message: resp?.data?.message,
            data: resp?.data?.response
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const data = error.response?.data || '';
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            data,
            message
        };
    }
}

const certificaContacto = async (idSolicitud) => {
    try {
        const resp = await axios.put(`${ApiEndpoints.SOLICITUDES.CERTIFY_CONTACTO_INFO}${idSolicitud}`);
        return {
            status: resp?.data?.statusCode,
            message: resp?.data?.message,
            data: resp?.data?.response
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const data = error.response?.data || '';
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            data,
            message
        };
    }
}

const next = async (idSolicitud) => {
    try {
        const resp = await axios.put(`${ApiEndpoints.SOLICITUDES.NEXT_STEP}${idSolicitud}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
};

const saveDomicilio = async (idSolicitud, domicilioData) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_ADRESS_DATA}${idSolicitud}`, domicilioData);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const altaKyc = async (idSolicitud, kycData) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_KYC_DATA}${idSolicitud}`, kycData);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const saveFiscalData = async (idSolicitud, fiscalData) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_FISCAL_DATA}${idSolicitud}`, fiscalData);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const saveBeneficiarios = async (idSolicitud, beneficiariosData) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_BENEFICIARIES}${idSolicitud}`, beneficiariosData);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const getDocumentacion = async (idSolicitud) => {
    try {
        const resp = await axios.get(`${ApiEndpoints.SOLICITUDES.GET_DOCUMENTATION}${idSolicitud}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const getIdentificacionCliente = async (idClienteUnico) => {
    try {
        const resp = await axios.get(
            `${ApiEndpoints.SOLICITUDES.GET_IDENTIFICACION_CLIENTE}${encodeURIComponent(idClienteUnico)}`
        );
        return {
            status: resp?.data?.statusCode ?? resp.status,
            message: resp?.data?.message ?? resp.message,
            data: resp?.data?.response ?? [],
        };
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: error.response?.data?.message || error.message || 'Error al consultar la identificación oficial',
            data: [],
        };
    }
}

const createNewExpediente = async (idClienteUnico, idExpediente) => {
    try {
        const resp = await axios.post(
            `${ApiEndpoints.SOLICITUDES.NEW_EXPEDIENTE}${encodeURIComponent(idClienteUnico)}`,
            null,
            { params: { expediente: idExpediente } }
        );
        return {
            status: resp?.data?.statusCode ?? resp.status,
            message: resp?.data?.message ?? resp.message,
            data: resp?.data?.response ?? resp.data
        };
    } catch (error) {
        return {
            status: error.response?.status || 500,
            data: error.response?.data || '',
            message: error.response?.data?.message || error.message || 'Error desconocido al crear el expediente'
        };
    }
}

const saveDocumentacion = async (data) => {
    try {
        const resp = await axios.post(ApiEndpoints.SOLICITUDES.SAVE_DOCUMENTATION, data, {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        });
        return {
            status: resp?.data?.statusCode ?? resp.status,
            message: resp?.data?.message ?? resp.message,
            data: resp?.data?.response ?? resp.data
        };
    } catch (error) {
        return {
            status: error.response?.status || 500,
            data: error.response?.data || '',
            message: error.response?.data?.message || error.message || 'Error desconocido al guardar la documentación'
        };
    }
}

const saveBuroCredito = async (idSolicitud, data) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_BURO_CREDITO}${idSolicitud}`, data);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const saveReferencias = async (idSolicitud, referencias) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.SAVE_REFERENCIAS}${idSolicitud}`, referencias);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const altaSolicitudCredito = async (idSolicitud) => {
    try {
        const resp = await axios.post(`${ApiEndpoints.SOLICITUDES.ALTA_SOLICITUD_CREDITO}${idSolicitud}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const delteSolicitud = async (idSolicitud) => {
    try {
        const resp = await axios.delete(`${ApiEndpoints.SOLICITUDES.DELETE_SOLICITUD}${idSolicitud}`);
        const responseBody = resp?.data || {};
        return {
            status: responseBody.statusCode || resp.status,
            statusCode: responseBody.statusCode,
            message: responseBody.message || resp.statusText,
            data: responseBody.response
        };
    } catch (error) {
        console.log("error", error);
        const responseBody = error.response?.data || {};
        const status = responseBody.statusCode || error.response?.status || 500;
        const message = responseBody.message || error.message || 'Error desconocido al eliminar la solicitud';
        return {
            status,
            statusCode: responseBody.statusCode,
            message
        };
    }
}

const retomarSolicitud = async (curp, idProducto) => {
    try {
        const resp = await axios.get(`${ApiEndpoints.SOLICITUDES.RETOMAR_SOLICITUD}${curp}/${idProducto}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const obtenerSolicitud = async (idSolicitud) => {
    try {
        const resp = await axios.get(`${ApiEndpoints.SOLICITUDES.OBTENER_SOLICITUD}${idSolicitud}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const updateEstatuSolicitud = async (idSolicitud, status) => {
    try {
        const resp = await axios.get(`${ApiEndpoints.SOLICITUDES.UPDATE_ESTATUS}${idSolicitud}?status=${status}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}

const getPersonalDataProspecto = async (curp) => {
    try {
        const resp = await axios.get(`${ApiEndpoints.SOLICITUDES.PERSONAL_DATA}?curp=${curp}`);
        return {
            status: resp.status,
            message: resp.message,
            data: resp.data.response
        };
    } catch (error) {
        console.log("error", error);
        const status = error.response?.status || 500;
        const message = error.response?.data?.message || error.message || 'Error desconocido al crear la solicitud';
        return {
            status,
            message
        };
    }
}


export default {
    createNewSolicitud, next, savePersonalData, savePersonalBanking, saveContactInfo,
    certificaContacto, saveDomicilio, altaKyc, saveFiscalData, saveBeneficiarios, getDocumentacion,
    saveBuroCredito, saveReferencias, altaSolicitudCredito, delteSolicitud, retomarSolicitud,
    obtenerSolicitud, updateEstatuSolicitud, getPersonalDataProspecto, getIdentificacionCliente,
    createNewExpediente, saveDocumentacion
};
