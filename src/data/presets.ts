export interface ExamplePreset {
  id: string;
  category: 'Laboral / Corporativo' | 'Liderazgo & Feedback' | 'Conflicto & Pareja' | 'Pasivo-Agresivo' | 'Texto Asertivo';
  text: string;
  contextHint: string;
  briefDescription: string;
}

export const PRESET_EXAMPLES: ExamplePreset[] = [
  {
    id: 'p1',
    category: 'Laboral / Corporativo',
    text: 'Siempre tengo que estar recordando las fechas límite porque a nadie le importa el cronograma del proyecto.',
    contextHint: 'laboral',
    briefDescription: 'Cuantificador absoluto («siempre»), generalización y juicio moral («a nadie le importa»).',
  },
  {
    id: 'p2',
    category: 'Pasivo-Agresivo',
    text: 'Haz lo que quieras, al final siempre se hace a tu manera y si sale mal luego no digas que no te lo advertí.',
    contextHint: 'conflicto',
    briefDescription: 'Falsa concesión, condena anticipada y deslinde punitivo de responsabilidad.',
  },
  {
    id: 'p3',
    category: 'Liderazgo & Feedback',
    text: 'Ya te lo expliqué tres veces, a ver si pones un poco más de atención porque tu propuesta es inviable.',
    contextHint: 'liderazgo',
    briefDescription: 'Acusación directa de incompetencia, condescendencia y descalificación categórica.',
  },
  {
    id: 'p4',
    category: 'Conflicto & Pareja',
    text: 'Tú nunca me escuchas y solo te importa tener la razón en todo lo que discutimos.',
    contextHint: 'personal',
    briefDescription: 'Clásica proyección de culpa en segunda persona con binomio de absolutos («nunca», «todo»).',
  },
  {
    id: 'p5',
    category: 'Pasivo-Agresivo',
    text: 'No es tan difícil de entender, cualquier persona con sentido común lo vería sin necesidad de debate.',
    contextHint: 'laboral',
    briefDescription: 'Invalidador intelectual, condescendencia pasiva y exclusión del interlocutor.',
  },
  {
    id: 'p6',
    category: 'Texto Asertivo',
    text: 'He revisado el informe final y observo una discrepancia en las cifras de la página 4. Propongo agendar 10 minutos para cotejarlas antes del envío.',
    contextHint: 'laboral',
    briefDescription: 'Ejemplo de entrada ya asertiva: basada en hechos concretos, primera persona y propuesta accionable.',
  },
];

export const METHODOLOGY_INFO = [
  {
    pillar: '1. Lógica de la demanda',
    description: 'Detecta juicios de valor moralizantes, cuantificadores absolutos irreales ("siempre", "nunca", "todo") y la transferencia de responsabilidad mediante la segunda persona acusatoria ("tú hiciste", "tú provocas").',
    tag: 'Desarticulación de sesgos',
  },
  {
    pillar: '2. Impacto psicológico',
    description: 'Examina cómo la estructura sintáctica produce cierre cognitivo en el receptor, activando mecanismos defensivos, sensación de invalidador emocional o desgaste relacional.',
    tag: 'Seguridad psicológica',
  },
  {
    pillar: '3. Giro léxico-sintáctico',
    description: 'Reconstruye el enunciado desde la primera persona subjetiva y responsable ("yo observo", "yo requiero"), integrando verbos de co-responsabilidad y los 4 pasos de la CNV (Hechos → Sentimientos → Necesidades → Peticiones).',
    tag: 'Empatía estratégica',
  },
];
