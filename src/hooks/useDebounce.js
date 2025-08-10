// src/hooks/useDebounce.js
import { useState, useEffect } from 'react';

// Este hook toma un valor y un retraso (delay)
const useDebounce = (value, delay) => {
  // Estado para el valor "debounced"
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Establecer un temporizador (timeout) que actualizará el valor debounced
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Función de limpieza:
    // Si el valor cambia antes de que expire el temporizador,
    // limpiamos el temporizador anterior para evitar que se ejecute.
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Re-ejecutar el efecto si el valor o el delay cambian

  return debouncedValue;
};

export default useDebounce;