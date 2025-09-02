// src/services/drive-service.js
// Servicio para la integración con Google Drive

const { google } = require('googleapis');
const fs = require('fs-extra');
const path = require('path');

class DriveService {
  constructor(config = {}) {
    this.config = {
      clientId: config.clientId || process.env.GOOGLE_CLIENT_ID,
      clientSecret: config.clientSecret || process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: config.redirectUri || 'http://localhost:3000/oauth2callback',
      inputFolderId: config.inputFolderId || process.env.GOOGLE_DRIVE_INPUT_FOLDER_ID,
      outputFolderId: config.outputFolderId || process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID,
      ...config
    };
    
    this.auth = null;
    this.drive = null;
    this.isAuthenticated = false;
  }

  /**
   * Inicializa el servicio de Google Drive
   */
  async initialize() {
    try {
      console.log('Inicializando servicio de Google Drive...');
      
      // Configurar OAuth2 client
      this.auth = new google.auth.OAuth2(
        this.config.clientId,
        this.config.clientSecret,
        this.config.redirectUri
      );
      
      // Verificar si tenemos credenciales almacenadas
      if (process.env.GOOGLE_DRIVE_REFRESH_TOKEN) {
        this.auth.setCredentials({
          refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN
        });
        this.isAuthenticated = true;
        console.log('Autenticado con Google Drive usando credenciales almacenadas');
      } else {
        console.warn('No se encontraron credenciales de Google Drive. La autenticación debe realizarse manualmente.');
      }
      
      // Inicializar el cliente de Drive
      this.drive = google.drive({ version: 'v3', auth: this.auth });
      
      console.log('Servicio de Google Drive inicializado');
    } catch (error) {
      console.error('Error inicializando servicio de Google Drive:', error);
      throw error;
    }
  }

  /**
   * Genera la URL de autenticación para OAuth2
   * @param {Array} scopes - Scopes de permisos requeridos
   * @returns {string} URL de autenticación
   */
  generateAuthUrl(scopes = ['https://www.googleapis.com/auth/drive']) {
    return this.auth.generateAuthUrl({
      access_type: 'offline',
      scope: scopes
    });
  }

  /**
   * Intercambia el código de autorización por tokens
   * @param {string} code - Código de autorización
   * @returns {Promise<Object>} Tokens de acceso
   */
  async getToken(code) {
    try {
      const { tokens } = await this.auth.getToken(code);
      this.auth.setCredentials(tokens);
      this.isAuthenticated = true;
      return tokens;
    } catch (error) {
      console.error('Error obteniendo tokens de Google Drive:', error);
      throw error;
    }
  }

  /**
   * Cierra la conexión con Google Drive
   */
  async close() {
    try {
      console.log('Cerrando conexión con Google Drive...');
      this.isAuthenticated = false;
      this.drive = null;
      this.auth = null;
      console.log('Conexión con Google Drive cerrada');
    } catch (error) {
      console.error('Error cerrando conexión con Google Drive:', error);
      throw error;
    }
  }

  /**
   * Sube una solicitud a la carpeta de entrada de Drive
   * @param {Object} request - Solicitud a subir
   * @returns {Promise<Object>} Resultado de la subida
   */
  async uploadRequestToInputFolder(request) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log(`Subiendo solicitud ${request.request_id} a carpeta de entrada`);
      
      // Crear archivo JSON con la solicitud
      const requestContent = JSON.stringify(request, null, 2);
      const buffer = Buffer.from(requestContent, 'utf-8');
      
      // Subir archivo a Google Drive
      const fileMetadata = {
        name: `${request.request_id}.json`,
        parents: [this.config.inputFolderId],
        description: `Solicitud de contenido multimedia para escena ${request.scene_id}`
      };
      
      const media = {
        mimeType: 'application/json',
        body: buffer
      };
      
      const response = await this.drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, name, webViewLink'
      });
      
      return {
        file_id: response.data.id,
        file_name: response.data.name,
        request_id: request.request_id,
        uploaded_at: new Date().toISOString(),
        drive_url: response.data.webViewLink
      };
    } catch (error) {
      console.error('Error subiendo solicitud a carpeta de entrada:', error);
      throw error;
    }
  }

  /**
   * Verifica la carpeta de salida en busca de resultados procesados
   * @returns {Promise<Array>} Lista de archivos en la carpeta de salida
   */
  async checkOutputFolder() {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log('Verificando carpeta de salida en Google Drive');
      
      // Listar archivos en la carpeta de salida
      const response = await this.drive.files.list({
        q: `'${this.config.outputFolderId}' in parents and trashed = false`,
        fields: 'files(id, name, mimeType, createdTime, size)',
        orderBy: 'createdTime desc'
      });
      
      return response.data.files || [];
    } catch (error) {
      console.error('Error verificando carpeta de salida:', error);
      throw error;
    }
  }

  /**
   * Descarga un archivo de la carpeta de salida
   * @param {string} fileId - ID del archivo en Drive
   * @returns {Promise<Object>} Archivo descargado
   */
  async downloadOutputFile(fileId) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log(`Descargando archivo ${fileId} de carpeta de salida`);
      
      // Obtener metadatos del archivo
      const metadataResponse = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, size'
      });
      
      // Descargar contenido del archivo
      const contentResponse = await this.drive.files.get({
        fileId: fileId,
        alt: 'media'
      }, { responseType: 'arraybuffer' });
      
      return {
        file_id: fileId,
        file_name: metadataResponse.data.name,
        mime_type: metadataResponse.data.mimeType,
        size: metadataResponse.data.size,
        content: Buffer.from(contentResponse.data),
        downloaded_at: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error descargando archivo ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Elimina un archivo de Google Drive
   * @param {string} fileId - ID del archivo a eliminar
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteFile(fileId) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log(`Eliminando archivo ${fileId} de Google Drive`);
      
      await this.drive.files.delete({
        fileId: fileId
      });
      
      return true;
    } catch (error) {
      console.error(`Error eliminando archivo ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Verifica si hay resultados procesados para una solicitud específica
   * @param {string} requestId - ID de la solicitud
   * @returns {Promise<Object|null>} Resultados encontrados o null
   */
  async checkForProcessedRequest(requestId) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log(`Buscando resultados procesados para solicitud ${requestId}`);
      
      // Buscar archivos en la carpeta de salida que coincidan con el request ID
      const response = await this.drive.files.list({
        q: `'${this.config.outputFolderId}' in parents and trashed = false and name contains '${requestId}'`,
        fields: 'files(id, name, mimeType, createdTime, size)',
        orderBy: 'createdTime desc'
      });
      
      const files = response.data.files || [];
      
      if (files.length > 0) {
        // Retornar el primer archivo encontrado
        return {
          file_id: files[0].id,
          file_name: files[0].name,
          mime_type: files[0].mimeType,
          created_time: files[0].createdTime,
          size: files[0].size
        };
      }
      
      return null;
    } catch (error) {
      console.error(`Error buscando resultados para solicitud ${requestId}:`, error);
      throw error;
    }
  }
  
  /**
   * Crea las carpetas necesarias en Google Drive si no existen
   * @returns {Promise<Object>} Información de las carpetas creadas
   */
  async setupFolders() {
    try {
      if (!this.isAuthenticated) {
        throw new Error('No autenticado con Google Drive');
      }
      
      console.log('Configurando carpetas de Google Drive');
      
      // Crear carpeta de entrada si no existe
      if (!this.config.inputFolderId) {
        const inputFolder = await this.createFolder('WebtoonNarrador_Input');
        this.config.inputFolderId = inputFolder.id;
        console.log(`Carpeta de entrada creada: ${inputFolder.name} (${inputFolder.id})`);
      }
      
      // Crear carpeta de salida si no existe
      if (!this.config.outputFolderId) {
        const outputFolder = await this.createFolder('WebtoonNarrador_Output');
        this.config.outputFolderId = outputFolder.id;
        console.log(`Carpeta de salida creada: ${outputFolder.name} (${outputFolder.id})`);
      }
      
      return {
        inputFolderId: this.config.inputFolderId,
        outputFolderId: this.config.outputFolderId
      };
    } catch (error) {
      console.error('Error configurando carpetas de Google Drive:', error);
      throw error;
    }
  }
  
  /**
   * Crea una carpeta en Google Drive
   * @param {string} folderName - Nombre de la carpeta
   * @returns {Promise<Object>} Información de la carpeta creada
   */
  async createFolder(folderName) {
    try {
      const fileMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder'
      };
      
      const response = await this.drive.files.create({
        resource: fileMetadata,
        fields: 'id, name'
      });
      
      return {
        id: response.data.id,
        name: response.data.name
      };
    } catch (error) {
      console.error(`Error creando carpeta ${folderName}:`, error);
      throw error;
    }
  }
}

module.exports = { DriveService };