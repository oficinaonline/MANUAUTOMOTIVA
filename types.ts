export enum VehicleSystem {
  MOTOR = "Motor",
  ARREFECIMENTO = "Arrefecimento",
  TRANSMISSAO = "Transmissão (AT/MT/CVT)",
  INJECAO = "Injeção Eletrônica",
  IGNICAO = "Ignição",
  ELETRICA = "Elétrica / Partida / Carga",
  CLIMATIZACAO = "Ar Condicionado / Climatização",
  FREIOS = "Freios (ABS/EBS)",
  DIRECAO_SUSPENSAO = "Direção / Suspensão",
  EXAUSTAO = "Exaustão / Emissões",
  BODY_CONTROL = "Body Control (BCM/ECU/TCU)"
}

export interface VehicleData {
  id: string;
  brand: string;
  model: string;
  year: string;
  engine: string;
  fuel: string;
  transmission: string;
  mileage: string;
  customerHistory?: string;
}

export interface DiagnosticResult {
  diagnosisTitle: string;
  summary: string;
  probableCauses: {
    cause: string;
    probability: string;
    reasoning: string;
  }[];
  recommendedTests: {
    testName: string;
    procedure: string;
    tools: string;
  }[];
  partsInvolved: {
    partName: string;
    location: string;
  }[];
  riskAssessment: {
    level: "BAIXO" | "MÉDIO" | "ALTO" | "CRÍTICO";
    description: string;
    safetyWarning?: string;
  };
  obdCodes?: string[];
}

export interface SavedRecord {
  id: string;
  date: string;
  vehicle: VehicleData;
  symptoms: string;
  system: VehicleSystem;
  result: DiagnosticResult;
  notes?: string;
  checklist?: Record<string, boolean>;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}