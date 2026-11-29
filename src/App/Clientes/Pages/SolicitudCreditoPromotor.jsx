import React, { useState } from 'react'
import AppLayout from "../../Layout/AppLayout.jsx";
import {Box} from "@mui/material";
import StepperComponent from "../../Global/Components/StepperAltaClienteComponent.jsx";
import {solicitudCreditosPromotores} from "../../../Data/Steps.js";
import DatosPersonalesSolicitudPromotores from "../Views/DatosPersonalesSolicitudPromotores.jsx";
import AltaBanqueroPersonal from "../../Global/Views/AltaBanqueroPersonal.jsx";
import AltaCertificacionContacto from "../../Global/Views/AltaCertificacionContacto.jsx";
import AltaDomicilioData from "../../Global/Views/AltaDomicilioData.jsx";
import CapturaIdentificacion from "../Views/CapturaIdentificacion.jsx";
import AltaBuroCredito from "../../Global/Views/AltaBuroCredito.jsx";
import AltaKyC from "../../Global/Views/AltaKyC.jsx";
import AltaReferenciasCliente from "../../Global/Views/AltaReferenciasCliente.jsx";

const SolicitudCreditoPromotor = () => {

    const [activeStep, setActiveStep] = useState(0);

    const handleNext = () => {
        setActiveStep((prevStep) => Math.min(prevStep + 1, 12));
    };

    const handleBack = () => {
        setActiveStep((prevStep) => Math.max(prevStep - 1, 0));
    };

    const handleStep = (step) => {
        setActiveStep(step);
    }


    return (
        <AppLayout>
            <Box
                width="100%"
                height="100vh"
                display="flex"
                sx={{ overflow: 'hidden' }}
            >
                <Box width="300px" height="100%" sx={{ borderRight: '1px solid #e0e0e0' }}>
                    <StepperComponent activeStep={activeStep} steps={solicitudCreditosPromotores} />
                </Box>
                <Box
                    flex={1}
                    height="100%"
                    display="flex"
                    flexDirection="column"
                    sx={{ overflow: 'auto' }}
                >
                    {activeStep === 0 && (
                        <DatosPersonalesSolicitudPromotores onNext={handleNext}  handleStep={handleStep} />
                    )}
                    {activeStep === 1 && (
                        <AltaBanqueroPersonal onNext={handleNext} handleStep={handleStep} />
                    )}
                    {activeStep === 2 && (
                        <AltaCertificacionContacto onNext={handleNext} onBack={handleBack}/>
                    )}
                    {activeStep === 3 && (
                        <AltaDomicilioData onNext={handleNext} onBack={handleBack}/>
                    )}
                    {activeStep === 4 && (
                        <CapturaIdentificacion onNext={handleNext} onBack={handleBack} />
                    )}
                    {activeStep === 5 && (
                        <AltaBuroCredito onNext={handleNext} onBack={handleBack} />
                    )}
                    {activeStep === 6 && (
                        <AltaKyC onNext={handleNext} onBack={handleBack} />
                    )}
                    {activeStep === 7 && (
                        <AltaReferenciasCliente onNext={handleNext} onBack={handleBack} />
                    )}
                </Box>
            </Box>
        </AppLayout>
    );

}

export default SolicitudCreditoPromotor;
