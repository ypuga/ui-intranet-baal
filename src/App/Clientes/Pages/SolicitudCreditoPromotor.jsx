import React, { useState } from 'react'
import AppLayout from "../../Layout/AppLayout.jsx";
import {Box} from "@mui/material";
import StepperComponent from "../../Global/Components/StepperAltaClienteComponent.jsx";
import {cuentaClientesSteps, solicitudCreditosPromotores} from "../../../Data/Steps.js";
import BusquedaCliente from "../../Global/Views/BusquedaCliente.jsx";
import DatosPersonalesSolicitudPromotores from "../Views/DatosPersonalesSolicitudPromotores.jsx";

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
                </Box>
            </Box>
        </AppLayout>
    );

}

export default SolicitudCreditoPromotor;