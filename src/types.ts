export type ServiceType = '1ª Via Mercosul' | '2ª Via CRNM' | 'CPF';

export type ProcessStatus =
  | 'Em análise'
  | 'Aguardando docs'
  | 'Agendado'
  | 'Concluído';

export type AppView =
  | 'login'
  | 'dashboard'
  | 'new-process'
  | 'client-detail'
  | 'mobile-capture'
  | 'appointments'
  | 'pdf-templates'
  | 'settings'
  | 'client-status';

export interface ChecklistItem {
  id: string;
  group: 'Identidade' | 'Antecedentes' | 'Endereço' | 'Taxas-Isenção';
  label: string;
  checked: boolean;
  status: 'Pronto' | 'Pendente' | 'Não Aplicável';
  strikethrough?: boolean;
}

export interface AuditLogEntry {
  id: string;
  description: string;
  timestamp: string;
}

export interface ProcessRecord {
  id: string;
  nome: string;
  sobrenome: string;
  nacionalidade: string;
  servico: ServiceType;
  numeroCI: string;
  protocoloSismigra: string;
  cpf?: string;
  dataNascimento: string;
  estadoCivil: string;
  nomePai: string;
  nomeMae: string;
  dataEntrada: string;
  cidadeFronteira: string;
  cep: string;
  telefone: string;
  enderecoSP: string;
  status: ProcessStatus;
  proximaAcao: string;
  proximaAcaoTipo: 'warning' | 'danger' | 'schedule' | 'done';
  camposConferir: string[];
  agendamento?: {
    unidade: string;
    dataHora: string;
    status: 'Agendado' | 'Monitorando';
  };
  usarHipossuficiencia: boolean;
  lgpdExpiracaoDias: number;
  lgpdFotosApagadas: boolean;
  ultimaMensagemWhatsapp: string;
  checklist: ChecklistItem[];
  historico: AuditLogEntry[];
}

export interface RadarWatch {
  id: string;
  processId: string;
  cliente: string;
  unidade: string;
  janelaDesejada: string;
  status: 'Vaga encontrada' | 'Monitorando' | 'Agendado';
  ultimaVerificacao: string;
}

export interface RadarSlot {
  id: string;
  unidade: string;
  dataHora: string;
  servico: string;
  vagasTexto: string;
  horaDetectada: string;
  isNew: boolean;
}

export interface PdfFieldPlacement {
  key: string;
  label: string;
  xPercent: number;
  yPercent: number;
  active: boolean;
}

export interface PdfTemplate {
  id: string;
  title: string;
  category: string;
  version: number;
  editedLabel: string;
  bodyText: string;
  fields: PdfFieldPlacement[];
}

export interface AppSettings {
  aiPrimary: string;
  aiBackup: string;
  aiLocal: string;
  aiMonthlySpendBRL: number;
  aiAvgPerProcessBRL: number;
  aiBudgetLimitBRL: number;
  lgpdRetentionDays: 7 | 30 | 90;
  whatsappConnected: boolean;
  whatsappPhone: string;
  extensionInstalled: boolean;
  extensionMappingVersion: number;
  radarActive: boolean;
  radarWhatsappAlerts: boolean;
  radarDefaultUnit: string;
  radarDefaultService: string;
  officeName: string;
  specialistName: string;
  specialistEmail: string;
}
