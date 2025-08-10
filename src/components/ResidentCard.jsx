// src/components/ResidentCard.jsx
import React from 'react';
import useFetch from '../hooks/useFetch';
import './ResidentCard.css'; // Usamos el CSS que creamos

// Un componente para mostrar cada propiedad del residente de forma modular
const ResidentDetail = ({ label, value }) => (
  <p>
    <span className="property-label">{label}:</span> {value}
  </p>
);

// Componente principal para la tarjeta del residente
const ResidentCard = ({ residentUrl }) => {
  // Usamos el hook useFetch para obtener los datos
  const { data: resident, loading, error } = useFetch(residentUrl);

  // Estados de carga, error y sin datos
  if (loading) {
    return (
      <div className="resident-card loading">
        <div className="loading-animation"></div>
        <p>Cargando datos de residente...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="resident-card error">
        <p>Error de conexión</p>
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="resident-card no-data">
        <p>Datos no disponibles</p>
      </div>
    );
  }

  // Determinamos la clase CSS para el estado
  const statusClass = resident.status.toLowerCase();

  return (
    <div className="resident-card">
      <div className="resident-image-container">
        <img
          src={resident.image}
          alt={resident.name}
          className="resident-image"
        />
        {/* Indicador de estado en la esquina superior izquierda de la imagen */}
        <div className={`resident-status-indicator status-${statusClass}`}>
          <span>{resident.status}</span>
        </div>
      </div>
      <div className="resident-details">
        {/* Título y una línea de diseño */}
        <h4>{resident.name}</h4>
        <div className="data-line"></div>
        
        {/* Uso del componente modular para mostrar la información */}
        <ResidentDetail
          label="Estado"
          value={<span className={`status-text status-${statusClass}`}>{resident.status}</span>}
        />
        <ResidentDetail label="Origen" value={resident.origin.name} />
        <ResidentDetail label="Especie" value={resident.species} />
        <ResidentDetail label="Episodios" value={resident.episode.length} />
      </div>
    </div>
  );
};

export default ResidentCard;