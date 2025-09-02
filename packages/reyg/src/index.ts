// src/index.ts
// Punto de entrada principal del módulo REyG (Reconocimiento de Entidades y Guionizado)

import path from 'path';

// Importar componentes principales
import { TextProcessor } from './core/text-processor';
import { EntityExtractor } from './core/entity-extractor';
import { SceneSegmenter } from './core/scene-segmenter';
import { NarrativeAnalyzer } from './core/narrative-analyzer';
import { HybridProcessor } from './ml-integration/hybrid-processor';
import { TSPM } from '@webtoon-narrador/tspm';
import { OutputFormatter } from './services/output-formatter';

class REyGModule {
  private tspm: TSPM | null = null;
  private textProcessor: TextProcessor | null = null;
  private entityExtractor: EntityExtractor | null = null;
  private sceneSegmenter: SceneSegmenter | null = null;
  private narrativeAnalyzer: NarrativeAnalyzer | null = null;
  private hybridProcessor: HybridProcessor | null = null;
  private spmAdapter: TSPM | null = null;
  private outputFormatter: OutputFormatter | null = null;
  private isInitialized: boolean = false;

  constructor() {
    this.tspm = null;
    this.textProcessor = null;
    this.entityExtractor = null;
    this.sceneSegmenter = null;
    this.narrativeAnalyzer = null;
    this.hybridProcessor = null;
    this.spmAdapter = null;
    this.outputFormatter = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo REyG completo
   * @returns Promise<boolean> Indica si la inicialización fue exitosa
   */
  async initialize(): Promise<boolean> {
    try {
      // Initialize TSPM
      this.tspm = new TSPM();
      await this.tspm.initialize();
      
      // Inicializar componentes principales
      this.textProcessor = new TextProcessor();
      this.entityExtractor = new EntityExtractor();
      this.sceneSegmenter = new SceneSegmenter();
      this.narrativeAnalyzer = new NarrativeAnalyzer();
      this.hybridProcessor = new HybridProcessor();
      this.spmAdapter = this.tspm;
      this.outputFormatter = new OutputFormatter();
      
      // Inicializar subcomponentes
      await this.textProcessor.initialize();
      await this.hybridProcessor.initialize();
      
      this.isInitialized = true;
      console.log('REyG Module initialized successfully');
      return true;
    } catch (error: any) {
      console.error('Error initializing REyG Module:', error);
      throw error;
    }
  }

  /**
   * Procesa un texto completo para extracción de entidades y guionizado
   * @param projectId - ID del proyecto en SPM
   * @param text - Texto a procesar
   * @returns Promise<Object> Resultados del procesamiento
   */
  async processText(projectId: string, text: string): Promise<any> {
    if (!this.isInitialized) {
      throw new Error('REyG Module not initialized. Call initialize() first.');
    }

    try {
      console.log(`Processing text for project ${projectId}`);
      
      // 1. Preprocesamiento del texto
      const preprocessedText = await this.textProcessor!.preprocess(text);
      
      // 2. Obtener contexto existente del SPM
      const projectContext = await this.spmAdapter!.getProjectContext(projectId);
      
      // 3. Extracción híbrida de entidades
      const entities = await this.entityExtractor!.extractEntities(
        preprocessedText, 
        projectContext
      );
      
      // 4. Segmentación de escenas
      const scenes = await this.sceneSegmenter!.segmentScenes(
        preprocessedText, 
        entities
      );
      
      // 5. Análisis narrativo
      const narrativeAnalysis = await this.narrativeAnalyzer!.analyze(
        preprocessedText, 
        entities, 
        scenes
      );
      
      // 6. Enriquecimiento con procesamiento híbrido
      const enrichedResults = await this.hybridProcessor!.enrich(
        preprocessedText,
        entities,
        scenes,
        narrativeAnalysis
      );
      
      // 7. Validación y consistencia con SPM
      const validatedResults = await this.spmAdapter!.validateAndSync(
        projectId,
        enrichedResults
      );
      
      // 8. Formateo de salida
      const formattedOutput = this.outputFormatter!.format(validatedResults);
      
      // 9. Persistencia en SPM
      await this.spmAdapter!.saveResults(projectId, formattedOutput);
      
      console.log(`Text processing completed for project ${projectId}`);
      return formattedOutput;
    } catch (error: any) {
      console.error('Error processing text:', error);
      throw error;
    }
  }

  /**
   * Procesa solo la extracción de entidades de un texto
   * @param projectId - ID del proyecto en SPM
   * @param text - Texto a procesar
   * @returns Promise<Object> Entidades extraídas
   */
  async extractEntities(projectId: string, text: string): Promise<any> {
    if (!this.isInitialized) {
      throw new Error('REyG Module not initialized. Call initialize() first.');
    }

    try {
      console.log(`Extracting entities for project ${projectId}`);
      
      // 1. Preprocesamiento del texto
      const preprocessedText = await this.textProcessor!.preprocess(text);
      
      // 2. Obtener contexto existente del SPM
      const projectContext = await this.spmAdapter!.getProjectContext(projectId);
      
      // 3. Extracción híbrida de entidades
      const entities = await this.entityExtractor!.extractEntities(
        preprocessedText, 
        projectContext
      );
      
      // 4. Validación y consistencia con SPM
      const validatedEntities = await this.spmAdapter!.validateEntities(
        projectId,
        entities
      );
      
      console.log(`Entity extraction completed for project ${projectId}`);
      return validatedEntities;
    } catch (error: any) {
      console.error('Error extracting entities:', error);
      throw error;
    }
  }

  /**
   * Procesa solo la segmentación de escenas de un texto
   * @param projectId - ID del proyecto en SPM
   * @param text - Texto a procesar
   * @returns Promise<Object> Escenas segmentadas
   */
  async segmentScenes(projectId: string, text: string): Promise<any> {
    if (!this.isInitialized) {
      throw new Error('REyG Module not initialized. Call initialize() first.');
    }

    try {
      console.log(`Segmenting scenes for project ${projectId}`);
      
      // 1. Preprocesamiento del texto
      const preprocessedText = await this.textProcessor!.preprocess(text);
      
      // 2. Obtener contexto existente del SPM
      const projectContext = await this.spmAdapter!.getProjectContext(projectId);
      
      // 3. Extracción de entidades (necesaria para segmentación)
      const entities = await this.entityExtractor!.extractEntities(
        preprocessedText, 
        projectContext
      );
      
      // 4. Segmentación de escenas
      const scenes = await this.sceneSegmenter!.segmentScenes(
        preprocessedText, 
        entities
      );
      
      console.log(`Scene segmentation completed for project ${projectId}`);
      return scenes;
    } catch (error: any) {
      console.error('Error segmenting scenes:', error);
      throw error;
    }
  }

  /**
   * Cierra todas las conexiones y recursos del módulo
   */
  async shutdown(): Promise<void> {
    try {
      // Close TSPM connection
      if (this.tspm) {
        await this.tspm.close();
      }
      console.log('REyG Module shutdown completed');
    } catch (error: any) {
      console.error('Error during REyG Module shutdown:', error);
      throw error;
    }
  }
}

export { REyGModule };