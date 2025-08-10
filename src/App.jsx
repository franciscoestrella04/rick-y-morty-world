import { useState, useEffect, useRef } from 'react';
import useFetch from './hooks/useFetch';
import useDebounce from './hooks/useDebounce';
import ResidentCard from './components/ResidentCard';
import './App.css';

const MAX_LOCATION_ID = 126;
// ¡Ahora son 5 residentes por página!
const RESIDENTS_PER_PAGE = 5;

function App() {
  const [locationId, setLocationId] = useState(null);
  const [inputSearchText, setInputSearchText] = useState('');
  const [inputError, setInputError] = useState(null);

  const [residentsData, setResidentsData] = useState([]);
  const [residentsLoading, setResidentsLoading] = useState(false);
  const [residentsError, setResidentsError] = useState(null);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearchText = useDebounce(inputSearchText, 500);

  // Generar un ID de locación aleatorio al montar el componente por primera vez
  useEffect(() => {
    if (!locationId) {
      const randomId = Math.floor(Math.random() * MAX_LOCATION_ID) + 1;
      setLocationId(randomId);
    }
  }, []);

  // Construimos la URL de la API para la locación principal (por ID)
  const API_URL = locationId
    ? `https://rickandmortyapi.com/api/location/${locationId}`
    : null;

  const { data: locationData, loading, error } = useFetch(API_URL);

  // useEffect para buscar sugerencias por nombre
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchText.trim() !== '') {
        try {
          const response = await fetch(`https://rickandmortyapi.com/api/location/?name=${debouncedSearchText}`);
          if (!response.ok) {
            if (response.status === 404) {
              setSuggestions([]);
            } else {
              throw new Error(`Error al buscar sugerencias: ${response.statusText}`);
            }
          } else {
            const data = await response.json();
            setSuggestions(data.results || []);
            setShowSuggestions(true);
          }
        } catch (err) {
          console.error("Error fetching suggestions:", err);
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchText]);

  // useEffect para obtener los datos de los residentes cuando locationData cambia
  useEffect(() => {
    const fetchResidents = async () => {
      if (locationData && locationData.residents.length > 0) {
        setResidentsLoading(true);
        setResidentsError(null);
        setCurrentPage(1); // Reiniciar paginación al cargar nueva locación
        setTotalPages(Math.ceil(locationData.residents.length / RESIDENTS_PER_PAGE));

        try {
          const residentPromises = locationData.residents.map(url => fetch(url).then(res => {
            if (!res.ok) throw new Error(`Error fetching resident ${url}: ${res.statusText}`);
            return res.json();
          }));
          
          const fetchedResidents = await Promise.all(residentPromises);
          setResidentsData(fetchedResidents);
        } catch (err) {
          console.error("Error fetching residents:", err);
          setResidentsError(err);
        } finally {
          setResidentsLoading(false);
        }
      } else if (locationData && locationData.residents.length === 0) {
        setResidentsData([]);
        setResidentsLoading(false);
        setCurrentPage(1);
        setTotalPages(1);
      }
    };

    fetchResidents();
  }, [locationData]);

  // LÓGICA DE PAGINACIÓN: Calcular qué residentes mostrar en la página actual
  const indexOfLastResident = currentPage * RESIDENTS_PER_PAGE;
  const indexOfFirstResident = indexOfLastResident - RESIDENTS_PER_PAGE;
  const currentResidents = residentsData.slice(indexOfFirstResident, indexOfLastResident);

  // Funciones para cambiar de página
  const goToNextPage = () => {
    setCurrentPage(prevPage => Math.min(prevPage + 1, totalPages));
  };

  const goToPrevPage = () => {
    setCurrentPage(prevPage => Math.max(prevPage - 1, 1));
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(Math.max(1, Math.min(pageNumber, totalPages)));
  };

  const handleSuggestionClick = (id) => {
    setLocationId(id);
    setInputSearchText('');
    setSuggestions([]);
    setShowSuggestions(false);
    setInputError(null);
  };

  const handleInputChange = (e) => {
    setInputSearchText(e.target.value);
    setInputError(null);
  };

  if (loading && !locationData) {
    return <div className="App loading-state">[ Procesando... ] Cargando locación...</div>;
  }

  if (error) {
    return <div className="App error-state">[ ! ERROR CRÍTICO ! ] No se pudo establecer conexión.</div>;
  }

  if (!locationData) return null;

  return (
    <div className="App">
      <h1>WELCOME TO 
          RICK & MORTY'S WORLD </h1>

      <div className="search-container">
        <input
          type="text"
          value={inputSearchText}
          onChange={handleInputChange}
          placeholder="> Ingrese nombre de locación..."
          className="location-search-input"
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul className="suggestions-list">
            {suggestions.map((loc) => (
              <li key={loc.id} onClick={() => handleSuggestionClick(loc.id)}>
                {loc.name} - {loc.type} (ID: {loc.id})
              </li>
            ))}
          </ul>
        )}
        {showSuggestions && suggestions.length === 0 && debouncedSearchText.trim() !== '' && (
            <p className="no-suggestions-message">[ Búsqueda fallida ] Locación no encontrada. </p>
        )}
      </div>

      {inputError && <p className="input-error-message">ALERTA: {inputError}</p>}

      {locationData && (
        <div className="location-info">
          <h2> Conectando a: {locationData.name}</h2>
          <p><span className="property-label-location">[ TIPO ]</span> {locationData.type}</p>
          <p><span className="property-label-location">[ DIMENSIÓN ]</span> {locationData.dimension}</p>
          <p><span className="property-label-location">[ RESIDENTES ]</span> {locationData.residents.length}</p>
        </div>
      )}

      <div className="residents-list">
        <h3>[ REGISTRO DE RESIDENTES ]</h3>
        {residentsLoading ? (
          <p className="loading-state">~ Sincronizando datos de residentes...</p>
        ) : residentsError ? (
          <p className="error-state">ERROR: No se pudieron cargar los registros de residentes.</p>
        ) : residentsData.length === 0 && locationData.residents.length === 0 ? (
          <p className="no-residents-found">No se encontraron registros de vida en esta locación.</p>
        ) : residentsData.length === 0 && locationData.residents.length > 0 ? (
            <p className="no-residents-found">No se encontraron datos para los residentes de esta locación.</p>
        ) : (
          <>
            <div className="resident-cards-container">
              {currentResidents.map((resident) => (
                <ResidentCard key={resident.id} residentUrl={`https://rickandmortyapi.com/api/character/${resident.id}`} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination-controls">
                <button 
                  onClick={goToPrevPage} 
                  disabled={currentPage === 1}
                  className="pagination-button"
                >
                  ANTERIOR
                </button>
                <div className="page-numbers">
                  {/* Generar los números de página que se mostrarán */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`page-number-button ${currentPage === page ? 'active' : ''}`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={goToNextPage} 
                  disabled={currentPage === totalPages}
                  className="pagination-button"
                >
                  SIGUIENTE
                </button>
              </div>
            )}
          </>
        )}
      </div>

    </div>
  );
}

export default App;
