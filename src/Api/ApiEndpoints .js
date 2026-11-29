
export class ApiEndpoints  {

    static BASE_URL = 'http://192.168.5.179:8200/baalap/api/v1';

    static SOLICITUDES = {
        NEW_SOLICITUD: this.BASE_URL+'/prospecto/solicitud/new',
        NEXT_STEP: this.BASE_URL+'/prospecto/solicitud/next/',
        POST_PERSONAL_DATA: this.BASE_URL+'/prospecto/personalData/save/',
        POST_PERSONAL_BANKING: this.BASE_URL+'/prospecto/bp/save/',
        SAVE_CONTACT_INFO: this.BASE_URL+'/prospecto/contacto/save/',
        CERTIFY_CONTACTO_INFO: this.BASE_URL+'/prospecto/contacto/certifica/',
        SAVE_ADRESS_DATA: this.BASE_URL+'/prospecto/domicilio/save/',
        SAVE_KYC_DATA: this.BASE_URL+'/prospecto/kyc/save/',
        SAVE_FISCAL_DATA: this.BASE_URL+'/prospecto/fiscalData/save/',
        SAVE_BENEFICIARIES: this.BASE_URL+'/prospecto/beneficiarios/save/',
        GET_DOCUMENTATION: this.BASE_URL+'/prospecto/documentos/',
        GET_IDENTIFICACION_CLIENTE: this.BASE_URL+'/prospecto/documentos/identificacion/',
        NEW_EXPEDIENTE: this.BASE_URL+'/prospecto/documentos/new-expediente/',
        SAVE_DOCUMENTATION: this.BASE_URL+'/prospecto/documentos/save',
        SAVE_BURO_CREDITO: this.BASE_URL+'/prospecto/buro/save/',
        SAVE_REFERENCIAS: this.BASE_URL+'/prospecto/referencias/save/',
        ALTA_SOLICITUD_CREDITO: this.BASE_URL+'/prospecto/solicitud/envio/solicitudCredito/',
        DELETE_SOLICITUD: this.BASE_URL+'/prospecto/solicitud/',
        RETOMAR_SOLICITUD: this.BASE_URL+'/busquedas/prospectos/retomar/',
        OBTENER_SOLICITUD: this.BASE_URL+'/prospecto/solicitud/',
        UPDATE_ESTATUS: this.BASE_URL+'/prospecto/solicitud/status/',
        PERSONAL_DATA: this.BASE_URL+'/prospecto/personalData/solicitud',
    }   

    static CLIENTES = {
        ALTA_CLIENTE: this.BASE_URL+'/cliente/cliente/alta/',
        ALTA_CUENTA_CLIENTE: this.BASE_URL+ '/cliente/cuentas/alta/',
        ASIGNAR_TDD: this.BASE_URL+'/cliente/tarjeta/asignar/debito/',
        ASIGNAR_TDC: this.BASE_URL+'/cliente/tarjeta/asignar/credito/',
        OBTENER_CLIENTE: this.BASE_URL+'/busquedas/clientes/',
        OBTENER_CARTERA: this.BASE_URL+'/cliente/cliente/cartera/',
        ALTA_CREDITO: this.BASE_URL+'/cliente/creditos/alta/',
        OBTENER_CUENTAS_CLIENTE: this.BASE_URL+'/cliente/cuentas/cliente/',
        OBTENER_CREDITOS_CLIENTE: this.BASE_URL+'/cliente/creditos/cliente/',
        OBTENER_BENEFICIARIOS_CLIENTE: this.BASE_URL+'/prospecto/beneficiarios/cu/',
        CERTIFICACION_PHONE: this.BASE_URL+'/cliente/cliente/contacto/certificar/telefono/',
        OBTENER_OFERTAS_CLIENTE: this.BASE_URL+'/cliente/cliente/ofertas/',
        CANCELAR_CUENTA_CLIENTE: this.BASE_URL+'/cliente/cuentas/cliente/cancelar/',
        SOLICITUD_PORTABILIDAD_NOMINA: this.BASE_URL + '/portabilidad/save',
    }

    static FRONT = {
        FRONT_SOLICITUDES: this.BASE_URL+'/front/solicitudes',
        FRONT_TRAMITES: this.BASE_URL+'/front/tramites',
        FRONT_FRASE: this.BASE_URL+'/front/frase',
    }

}
