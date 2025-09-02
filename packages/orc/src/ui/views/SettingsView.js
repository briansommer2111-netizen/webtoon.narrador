// src/ui/views/SettingsView.js
// Vista de configuración y gestión de ajustes para Webtoon Narrador

import React, { useState, useEffect } from 'react';

const SettingsView = ({ currentSettings, onSaveSettings, onResetSettings }) => {
  const [settings, setSettings] = useState(currentSettings || {});
  const [isSaving, setIsSaving] = useState(false);
  const [saveResult, setSaveResult] = useState(null);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    setSettings(currentSettings || {});
  }, [currentSettings]);

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveResult(null);
    
    try {
      await onSaveSettings(settings);
      setSaveResult({ success: true, message: 'Configuración guardada exitosamente' });
    } catch (error) {
      setSaveResult({ success: false, message: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('¿Estás seguro de que quieres restablecer todos los ajustes a sus valores predeterminados?')) {
      onResetSettings();
    }
  };

  const renderGeneralSettings = () => (
    <div className="settings-section">
      <h3>Configuración General</h3>
      
      <div className="form-group">
        <label>Idioma de la Interfaz</label>
        <select
          value={settings.general?.language || 'es'}
          onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
          className="form-select"
        >
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Tema</label>
        <select
          value={settings.general?.theme || 'dark'}
          onChange={(e) => handleSettingChange('general', 'theme', e.target.value)}
          className="form-select"
        >
          <option value="dark">Oscuro</option>
          <option value="light">Claro</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            checked={settings.general?.autoSave || false}
            onChange={(e) => handleSettingChange('general', 'autoSave', e.target.checked)}
          />
          Guardado automático
        </label>
      </div>
      
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            checked={settings.general?.notifications || true}
            onChange={(e) => handleSettingChange('general', 'notifications', e.target.checked)}
          />
          Notificaciones
        </label>
      </div>
    </div>
  );

  const renderPerformanceSettings = () => (
    <div className="settings-section">
      <h3>Configuración de Rendimiento</h3>
      
      <div className="form-group">
        <label>Nivel de Registro</label>
        <select
          value={settings.performance?.logLevel || 'info'}
          onChange={(e) => handleSettingChange('performance', 'logLevel', e.target.value)}
          className="form-select"
        >
          <option value="error">Error</option>
          <option value="warn">Advertencia</option>
          <option value="info">Información</option>
          <option value="debug">Depuración</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Tamaño Máximo de Archivo de Registro (MB)</label>
        <input
          type="number"
          min="1"
          max="100"
          value={settings.performance?.maxLogSize || 10}
          onChange={(e) => handleSettingChange('performance', 'maxLogSize', parseInt(e.target.value))}
          className="form-input"
        />
      </div>
      
      <div className="form-group">
        <label>Número de Archivos de Registro a Conservar</label>
        <input
          type="number"
          min="1"
          max="20"
          value={settings.performance?.logFilesToKeep || 5}
          onChange={(e) => handleSettingChange('performance', 'logFilesToKeep', parseInt(e.target.value))}
          className="form-input"
        />
      </div>
      
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            checked={settings.performance?.enableMetrics || true}
            onChange={(e) => handleSettingChange('performance', 'enableMetrics', e.target.checked)}
          />
          Habilitar Métricas de Rendimiento
        </label>
      </div>
    </div>
  );

  const renderAIAssistantSettings = () => (
    <div className="settings-section">
      <h3>Configuración del Asistente de IA</h3>
      
      <div className="form-group">
        <label>Modelo de IA</label>
        <select
          value={settings.ai?.model || 'mistral-7b'}
          onChange={(e) => handleSettingChange('ai', 'model', e.target.value)}
          className="form-select"
        >
          <option value="mistral-7b">Mistral 7B</option>
          <option value="llama-2-7b">Llama 2 7B</option>
          <option value="gpt-3.5">GPT-3.5 (API)</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Temperatura</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={settings.ai?.temperature || 0.7}
          onChange={(e) => handleSettingChange('ai', 'temperature', parseFloat(e.target.value))}
          className="form-slider"
        />
        <span className="slider-value">{settings.ai?.temperature || 0.7}</span>
      </div>
      
      <div className="form-group">
        <label>Máximo de Tokens</label>
        <input
          type="number"
          min="100"
          max="4000"
          value={settings.ai?.maxTokens || 2000}
          onChange={(e) => handleSettingChange('ai', 'maxTokens', parseInt(e.target.value))}
          className="form-input"
        />
      </div>
      
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            checked={settings.ai?.enableChatHistory || true}
            onChange={(e) => handleSettingChange('ai', 'enableChatHistory', e.target.checked)}
          />
          Habilitar Historial de Chat
        </label>
      </div>
    </div>
  );

  const renderStorageSettings = () => (
    <div className="settings-section">
      <h3>Configuración de Almacenamiento</h3>
      
      <div className="form-group">
        <label>Ruta de Directorio de Proyectos</label>
        <input
          type="text"
          value={settings.storage?.projectsPath || './projects'}
          onChange={(e) => handleSettingChange('storage', 'projectsPath', e.target.value)}
          className="form-input"
        />
      </div>
      
      <div className="form-group">
        <label>Ruta de Directorio Temporal</label>
        <input
          type="text"
          value={settings.storage?.tempPath || './temp'}
          onChange={(e) => handleSettingChange('storage', 'tempPath', e.target.value)}
          className="form-input"
        />
      </div>
      
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            checked={settings.storage?.autoCleanup || true}
            onChange={(e) => handleSettingChange('storage', 'autoCleanup', e.target.checked)}
          />
          Limpieza Automática de Archivos Temporales
        </label>
      </div>
      
      <div className="form-group">
        <label>Conservar Archivos Temporales (días)</label>
        <input
          type="number"
          min="1"
          max="30"
          value={settings.storage?.tempRetentionDays || 7}
          onChange={(e) => handleSettingChange('storage', 'tempRetentionDays', parseInt(e.target.value))}
          className="form-input"
        />
      </div>
    </div>
  );

  return (
    <div className="settings-view">
      <div className="view-header">
        <h1>Configuración</h1>
        <div className="header-actions">
          <button 
            className="btn-secondary"
            onClick={handleResetSettings}
          >
            Restablecer Valores Predeterminados
          </button>
        </div>
      </div>

      <div className="settings-content">
        {/* Settings Navigation */}
        <div className="settings-nav">
          <button 
            className={activeTab === 'general' ? 'active' : ''}
            onClick={() => setActiveTab('general')}
          >
            General
          </button>
          <button 
            className={activeTab === 'performance' ? 'active' : ''}
            onClick={() => setActiveTab('performance')}
          >
            Rendimiento
          </button>
          <button 
            className={activeTab === 'ai' ? 'active' : ''}
            onClick={() => setActiveTab('ai')}
          >
            Asistente de IA
          </button>
          <button 
            className={activeTab === 'storage' ? 'active' : ''}
            onClick={() => setActiveTab('storage')}
          >
            Almacenamiento
          </button>
        </div>

        {/* Settings Form */}
        <div className="settings-form">
          {activeTab === 'general' && renderGeneralSettings()}
          {activeTab === 'performance' && renderPerformanceSettings()}
          {activeTab === 'ai' && renderAIAssistantSettings()}
          {activeTab === 'storage' && renderStorageSettings()}

          <div className="form-actions">
            <button 
              className="btn-primary"
              onClick={handleSaveSettings}
              disabled={isSaving}
            >
              {isSaving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>

          {saveResult && (
            <div className={`save-result ${saveResult.success ? 'success' : 'error'}`}>
              {saveResult.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;