// src/ui/views/DashboardView.js
// Vista del dashboard principal

import React from 'react';

const DashboardView = ({ projects, onProjectSelect }) => {
  return (
    <div className="dashboard-view">
      <h1>¡Bienvenido a Webtoon Narrador!</h1>
      <p>Este es el entorno de desarrollo integrado para crear webtoons narrados.</p>
      
      <div className="dashboard-section">
        <h2>Para comenzar:</h2>
        <ol>
          <li>Crea un nuevo proyecto usando el panel izquierdo</li>
          <li>Ingresa tu historia en el editor de texto</li>
          <li>Usa el chatbot para ejecutar comandos de procesamiento</li>
          <li>Genera contenido multimedia automáticamente</li>
          <li>Edita y ajusta según tus preferencias</li>
        </ol>
      </div>
      
      <div className="dashboard-section">
        <h2>Proyectos recientes:</h2>
        {projects.length > 0 ? (
          <div className="recent-projects">
            {projects.slice(0, 3).map(project => (
              <div 
                key={project.id} 
                className="project-card"
                onClick={() => onProjectSelect(project)}
              >
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="project-status">
                  <span className={`status-${project.status}`}>{project.status}</span>
                  <span>{project.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No hay proyectos aún. ¡Crea tu primer proyecto para comenzar!</p>
        )}
      </div>
      
      <div className="dashboard-section">
        <h2>Características del sistema:</h2>
        <ul>
          <li>Procesamiento de texto con reconocimiento de entidades</li>
          <li>Generación automática de imágenes y audio</li>
          <li>Ensamblaje de videos con sincronización</li>
          <li>Edición programática de contenido multimedia</li>
          <li>Asistente de IA con Mistral 7B integrado</li>
        </ul>
      </div>
    </div>
  );
};

export default DashboardView;