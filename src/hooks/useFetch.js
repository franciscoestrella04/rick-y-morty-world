// src/hooks/useFetch.js
import { useState, useEffect } from 'react';

// Nuestro custom hook `useFetch` que recibe una URL como argumento
const useFetch = (url) => {
  // Estado para almacenar los datos obtenidos de la API
  const [data, setData] = useState(null);
  // Estado para indicar si la petición está en curso (cargando)
  const [loading, setLoading] = useState(true);
  // Estado para almacenar cualquier error que ocurra durante la petición
  const [error, setError] = useState(null);

  // useEffect se ejecuta cuando el componente se monta o cuando la URL cambia
  useEffect(() => {
    // Definimos una función asíncrona para hacer la petición
    const fetchData = async () => {
      try {
        setLoading(true); // Ponemos loading a true antes de la petición
        const response = await fetch(url); // Hacemos la petición a la URL
        
        // Si la respuesta no es OK (ej. 404, 500), lanzamos un error
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json(); // Parseamos la respuesta a JSON
        setData(result); // Guardamos los datos en el estado
      } catch (err) {
        setError(err); // Capturamos y guardamos cualquier error
      } finally {
        setLoading(false); // Siempre ponemos loading a false al finalizar (éxito o error)
      }
    };

    // Si la URL existe, ejecutamos nuestra función de fetching
    if (url) {
      fetchData();
    }
  }, [url]); // Este efecto se re-ejecuta si la URL cambia

  // Retornamos los estados que nuestro componente necesitará
  return { data, loading, error };
};

export default useFetch;