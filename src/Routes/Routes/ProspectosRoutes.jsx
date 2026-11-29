import React from 'react';
import { Route, Routes } from 'react-router-dom';
import AltaClientePage from '../../App/Prospectos/Pages/AltaClientePage';
import ProspectosSolicitudesPage from '../../App/Prospectos/Pages/ProspectosSolicitudesPage';
import SolicitudCreditoPromotor from "../../App/Clientes/Pages/SolicitudCreditoPromotor.jsx";

const ProspectosRoutes = () => {
  return (
    <Routes>
      <Route path="altaCliente" element={<AltaClientePage />} />
      <Route path="historial" element={<ProspectosSolicitudesPage />} />
      <Route path="prospectos" element={<SolicitudCreditoPromotor />} />
    </Routes>
  );
};

export default ProspectosRoutes;
