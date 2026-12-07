export type ProblemType =
  | 'tela_quebrada'
  | 'nao_liga'
  | 'nao_carrega'
  | 'bateria'
  | 'audio'
  | 'camera'
  | 'software'
  | 'outro';

export type ServiceStatus =
  | 'Solicitação recebida'
  | 'Aguardando avaliação'
  | 'Em diagnóstico'
  | 'Orçamento enviado'
  | 'Aguardando aprovação'
  | 'Em manutenção'
  | 'Concluído'
  | 'Entregue';

export const SERVICE_STATUS_OPTIONS: ServiceStatus[] = [
  'Solicitação recebida',
  'Aguardando avaliação',
  'Em diagnóstico',
  'Orçamento enviado',
  'Aguardando aprovação',
  'Em manutenção',
  'Concluído',
  'Entregue',
];

export interface ProblemTypeOption {
  value: ProblemType;
  label: string;
}

export const PROBLEM_TYPE_OPTIONS: ProblemTypeOption[] = [
  { value: 'tela_quebrada', label: 'Tela quebrada' },
  { value: 'nao_liga', label: 'Não liga' },
  { value: 'nao_carrega', label: 'Não carrega' },
  { value: 'bateria', label: 'Bateria com problema' },
  { value: 'audio', label: 'Problema de áudio' },
  { value: 'camera', label: 'Problema de câmera' },
  { value: 'software', label: 'Problema de software' },
  { value: 'outro', label: 'Outro' },
];

export const PROBLEM_TYPE_LABELS: Record<ProblemType, string> = {
  tela_quebrada: 'Tela quebrada',
  nao_liga: 'Não liga',
  nao_carrega: 'Não carrega',
  bateria: 'Bateria com problema',
  audio: 'Problema de áudio',
  camera: 'Problema de câmera',
  software: 'Problema de software',
  outro: 'Outro',
};

export interface ServiceCategoryItem {
  id: string;
  name: string;
  description: string;
  defaultProblemType: ProblemType;
  iconKey:
    | 'screen'
    | 'battery'
    | 'charging'
    | 'audio'
    | 'camera'
    | 'software'
    | 'diagnostic'
    | 'other';
}

export interface ServiceRequestInput {
  customerName: string;
  whatsapp: string;
  deviceBrand: string;
  deviceModel: string;
  problemType: ProblemType;
  serviceCategory: string;
  defectDescription: string;
  additionalNotes: string;
}

export interface ServiceRequestRecord extends ServiceRequestInput {
  id: string;
  protocolCode: string;
  status: ServiceStatus;
  technicalNotes: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ServiceHistoryEntry {
  id: string;
  status: ServiceStatus;
  note: string;
  updatedByUid: string;
  updatedByEmail: string;
  createdAt: Date | null;
}

export interface PublicSiteConfig {
  whatsappNumber: string;
  phoneDisplay: string;
  businessHours: string;
  officialLogoUrl: string;
  updatedAt?: Date | null;
}

/**
 * Limits and patterns synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */
export const BLUEPRINT_CONSTRAINTS = {
  protocolCode: {
    minLength: 6,
    maxLength: 24,
    pattern: /^OC-[0-9]{4}-[A-Z0-9]{6}$/,
  },
  customerName: {
    minLength: 2,
    maxLength: 120,
  },
  whatsapp: {
    minLength: 10,
    maxLength: 20,
    pattern: /^[0-9()+\- ]{10,20}$/,
  },
  deviceBrand: {
    minLength: 1,
    maxLength: 60,
  },
  deviceModel: {
    minLength: 1,
    maxLength: 80,
  },
  serviceCategory: {
    maxLength: 80,
  },
  defectDescription: {
    minLength: 5,
    maxLength: 1000,
  },
  additionalNotes: {
    maxLength: 500,
  },
  technicalNotes: {
    maxLength: 1000,
  },
  historyNote: {
    maxLength: 500,
  },
  siteConfig: {
    whatsappNumberPattern: /^$|^[0-9]{10,15}$/,
    phoneDisplayMaxLength: 30,
    businessHoursMaxLength: 200,
    officialLogoUrlMaxLength: 500,
  },
} as const;
