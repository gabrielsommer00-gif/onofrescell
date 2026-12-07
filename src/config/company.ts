import { ServiceCategoryItem } from '../types/repair';

export const COMPANY_INFO = {
  brandName: "ONOFRE'S CELL",
  addressLine1: 'Rua Maceió, 734',
  neighborhood: 'Bairro Barcelona',
  cityState: 'São Caetano do Sul — SP',
  fullAddress: 'Rua Maceió, 734 — Bairro Barcelona, São Caetano do Sul — SP',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+Macei%C3%B3%2C+734+-+Barcelona%2C+S%C3%A3o+Caetano+do+Sul+-+SP',
  officialWhatsappNumber: '5511999627414',
  officialWhatsappDisplay: '(11) 99962-7414',
  officialWhatsappUrl: 'https://wa.me/5511999627414',
  officialLogoPath: '/assets/logo-onofres-cell.png',
  heroImagePath: '/src/assets/images/hero_smartphone_tech_1796661053027.jpg',
  hardwareImagePath: '/src/assets/images/repair_precision_hardware_1796661054109.jpg',
} as const;

export const QUOTE_SERVICE_OPTIONS = [
  'Troca de tela',
  'Troca de bateria',
  'Reparo de conector de carga',
  'Problemas de software',
  'Aparelho não liga',
  'Problemas de áudio',
  'Câmera',
  'Outros reparos',
  'Outro problema (descrever abaixo)',
] as const;

export const BENEFIT_ITEMS = [
  {
    index: '01',
    title: 'Atendimento especializado',
    description:
      'Recepção técnica preparada para ouvir o relato do defeito e orientar cada etapa do atendimento.',
  },
  {
    index: '02',
    title: 'Diagnóstico técnico',
    description:
      'Avaliação criteriosa do aparelho em bancada antes de qualquer intervenção ou substituição de peça.',
  },
  {
    index: '03',
    title: 'Transparência no orçamento',
    description:
      'Apresentação clara da condição identificada e aprovação prévia antes da execução do serviço.',
  },
  {
    index: '04',
    title: 'Cuidado com seu aparelho',
    description:
      'Manuseio organizado, proteção de componentes sensíveis e registro individual de cada atendimento.',
  },
] as const;

export const SERVICE_CATEGORIES: ServiceCategoryItem[] = [
  {
    id: 'troca-de-tela',
    name: 'Troca de tela',
    description:
      'Avaliação de vidro trincado, falhas no toque ou display sem imagem, sujeita à disponibilidade de peça.',
    defaultProblemType: 'tela_quebrada',
    iconKey: 'screen',
  },
  {
    id: 'troca-de-bateria',
    name: 'Troca de bateria',
    description:
      'Verificação de desgaste acentuado, desligamentos inesperados ou aquecimento fora do padrão.',
    defaultProblemType: 'bateria',
    iconKey: 'battery',
  },
  {
    id: 'conector-de-carga',
    name: 'Reparo de conector de carga',
    description:
      'Análise de mau contato no cabo, carregamento intermitente ou ausência de reconhecimento de energia.',
    defaultProblemType: 'nao_carrega',
    iconKey: 'charging',
  },
  {
    id: 'audio-e-microfone',
    name: 'Problemas de áudio e microfone',
    description:
      'Inspeção de alto-falantes, auricular e captação de voz em chamadas ou gravações.',
    defaultProblemType: 'audio',
    iconKey: 'audio',
  },
  {
    id: 'cameras',
    name: 'Problemas de câmeras',
    description:
      'Avaliação de módulos traseiros e frontais, foco instável, manchas na lente ou falha de abertura.',
    defaultProblemType: 'camera',
    iconKey: 'camera',
  },
  {
    id: 'software',
    name: 'Problemas de software',
    description:
      'Atendimento para falhas de sistema, travamentos recorrentes e instabilidade após atualizações.',
    defaultProblemType: 'software',
    iconKey: 'software',
  },
  {
    id: 'diagnostico-tecnico',
    name: 'Diagnóstico técnico',
    description:
      'Inspeção inicial completa para identificar a origem do defeito quando o sintoma não é evidente.',
    defaultProblemType: 'outro',
    iconKey: 'diagnostic',
  },
  {
    id: 'outros-reparos',
    name: 'Outros reparos',
    description:
      'Solicitações diversas relacionadas a botões físicos, sensores, conectividade ou danos específicos.',
    defaultProblemType: 'outro',
    iconKey: 'other',
  },
];

export const COMMON_BRANDS = [
  'Apple',
  'Samsung',
  'Motorola',
  'Xiaomi',
  'Realme',
  'Outra marca',
] as const;

export const FUTURE_EXPANSION_SLOTS = [
  {
    title: 'Identidade visual definitiva',
    description: 'Espaço preparado no cabeçalho e rodapé para receber o arquivo oficial da marca.',
  },
  {
    title: 'Fotografias reais da loja e equipe',
    description: 'Módulos institucionais prontos para exibição de fotos reais quando fornecidas.',
  },
  {
    title: 'Área do cliente e acompanhamento',
    description: 'Estrutura de protocolos e histórico já organizada para consulta futura online.',
  },
  {
    title: 'Catálogo e ordens avançadas',
    description: 'Arquitetura modular desacoplada para futura ampliação operacional sem retrabalho.',
  },
] as const;
