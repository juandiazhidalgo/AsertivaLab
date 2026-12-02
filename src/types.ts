export interface LogicaDemanda {
  juiciosDeValor: string[];
  cuantificadoresAbsolutos: string[];
  proyeccionCulpa: string[];
}

export interface PropuestaReescritura {
  nivel: 'Directo / Profesional' | 'Colaborativo / De Mediación' | 'Establecimiento de Límites' | string;
  texto: string;
  enfoque: string;
}

export interface MatizLexico {
  sustituir: string;
  por: string;
  fundamentacion: string;
}

export interface LinguisticAnalysis {
  isAlreadyAssertive: boolean;
  mecanismoReactivo: string;
  impacto: string;
  logicaDemanda: LogicaDemanda;
  propuestas: PropuestaReescritura[];
  maticesLexicos: MatizLexico[];
  optimizacionEstilistica?: string;
  formattedMarkdown: string;
}

export interface AnalysisRecord {
  id: string;
  timestamp: number;
  originalText: string;
  context: string;
  data: LinguisticAnalysis;
}

export type CommunicativeContext =
  | 'general'
  | 'laboral'
  | 'liderazgo'
  | 'personal'
  | 'conflicto';
