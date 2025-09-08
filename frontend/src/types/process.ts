import { Enterprise } from './enterprise';

export interface Process {
  id: number;
  processNumber: string;
  protocolDate: string;
  processType: string;
  subType: string;  // Sub tipo de processo
  object: string;
  client?: string;
  municipality: string;
  status?: 'Em Andamento' | 'Pendente' | 'Concluído' | 'Cancelado' | 'Suspenso';
  responsibleUser?: string;
  observations?: string;
  enterprise_id?: number;  // Novo campo para integração
  enterprise?: Enterprise; // Relacionamento com empreendimento
  createdAt: string;
  updatedAt?: string;
}

export interface ProcessFormData {
  processNumber: string;
  protocolDate: string;
  processType: string;
  subType: string;  // Sub tipo de processo
  object: string;
  client?: string;
  municipality: string;
  status?: 'Em Andamento' | 'Pendente' | 'Concluído' | 'Cancelado' | 'Suspenso';
  responsibleUser?: string;
  observations?: string;
  enterprise_id?: number;  // Novo campo para integração
}

export const emptyProcessForm: ProcessFormData = {
  processNumber: '',
  protocolDate: '',
  processType: '',
  subType: '',
  object: '',
  client: '',
  municipality: '',
  status: 'Em Andamento',
  responsibleUser: '',
  observations: '',
  enterprise_id: undefined
};

// Opções para dropdowns
export const statusOptions = ['Em Andamento', 'Pendente', 'Concluído', 'Cancelado', 'Suspenso'];

export const processTypeOptions = [
  'Licença Ambiental',
  'EIA/RIMA',
  'RAS',
  'CAR',
  'Outorga de Água',
  'Plano de Controle Ambiental',
  'Relatório de Controle Ambiental',
  'Auditoria Ambiental',
  'Outro'
];

// Sub tipos organizados por tipo de processo
export const processSubTypes: Record<string, string[]> = {
  'Licença Ambiental': [
    'Licença Prévia (LP)',
    'Licença de Instalação (LI)',
    'Licença de Operação (LO)',
    'Licença de Operação Corretiva (LOC)',
    'Licença de Operação Simplificada (LOS)',
    'Licença Ambiental Simplificada (LAS)',
    'Licença Ambiental Unificada (LAU)',
    'Licença de Supressão de Vegetação',
    'Licença de Intervenção em APP',
    'Outro'
  ],
  'EIA/RIMA': [
    'Estudo de Impacto Ambiental',
    'Relatório de Impacto Ambiental',
    'Relatório Ambiental Simplificado',
    'Outro'
  ],
  'RAS': [
    'Relatório Ambiental Simplificado',
    'Relatório Ambiental Simplificado - Mineração',
    'Relatório Ambiental Simplificado - Indústria',
    'Outro'
  ],
  'CAR': [
    'Cadastro Ambiental Rural',
    'Recuperação de Área Degradada',
    'Outro'
  ],
  'Outorga de Água': [
    'Outorga de Captação',
    'Outorga de Lançamento',
    'Outorga de Uso',
    'Outorga de Barramento',
    'Outro'
  ],
  'Plano de Controle Ambiental': [
    'PCA - Construção',
    'PCA - Operação',
    'PCA - Desativação',
    'Outro'
  ],
  'Relatório de Controle Ambiental': [
    'RCA - Construção',
    'RCA - Operação',
    'RCA - Desativação',
    'Outro'
  ],
  'Auditoria Ambiental': [
    'Auditoria de Conformidade',
    'Auditoria de Gestão',
    'Auditoria de Desempenho',
    'Outro'
  ],
  'Outro': []
};

export const clientOptions = [
  'Empresa ABC Ltda',
  'Indústria XYZ S.A.',
  'Construtora Verde Ltda',
  'Agropecuária Sustentável',
  'Mineração Responsável S.A.',
  'Outro'
];

export const responsibleUserOptions = [
  'Ana Silva',
  'Carlos Santos',
  'Maria Oliveira',
  'João Costa',
  'Pedro Almeida',
  'Outro'
];
