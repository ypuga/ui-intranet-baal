import React from 'react';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

const CRITERIA = [
  { value: 'CURP', label: 'CURP' },
  { value: 'NOMBRE', label: 'Nombre' },
  { value: 'RFC', label: 'RFC' },
  { value: 'TELEFONO', label: 'Teléfono' },
  { value: 'ID_CLIENTE_UNICO', label: 'ID cliente único' },
];

export default function RowRadioButtonsGroup({ handleCriterioChange }) {
  const [criterio, setCriterio] = React.useState('');

  const handleCriterio = (_event, value) => {
    if (!value) return;
    setCriterio(value);
    handleCriterioChange(value);
  };

  return (
    <Box>
      <FormLabel component="div" sx={{ mb: 1.25, fontSize: 14, fontWeight: 700, color: 'text.primary' }}>
        Buscar por
      </FormLabel>
      <ToggleButtonGroup
        exclusive
        value={criterio}
        onChange={handleCriterio}
        aria-label="Criterio de búsqueda"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          '& .MuiToggleButtonGroup-grouped': {
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '10px !important',
            m: 0,
          },
          '& .MuiToggleButton-root': {
            px: 1.75,
            py: 0.85,
            color: 'text.secondary',
            fontSize: 13,
            fontWeight: 650,
            textTransform: 'none',
          },
          '& .MuiToggleButton-root.Mui-selected': {
            color: 'primary.dark',
            bgcolor: 'primary.light',
          },
          '& .MuiToggleButton-root.Mui-selected:hover': {
            bgcolor: 'primary.light',
          },
        }}
      >
        {CRITERIA.map(({ value, label }) => (
          <ToggleButton key={value} value={value} aria-label={label}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
