export interface SolutionModule {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  objective: string;
  inputsOutputs: {
    inputs: string[];
    outputs: string[];
  };
  criticalParameters: string[];
  consultantFocus: string;
  managerFocus: string;
}

export interface StakeholderRole {
  id: string;
  title: string;
  scope: string;
  primaryDecisions: string;
  dedication: string;
}

export interface PhaseTask {
  id: string;
  role: 'consultor' | 'gestor' | 'ambos';
  title: string;
  detail: string;
}

export interface PhaseChecklistItem {
  id: string;
  label: string;
  owner: string;
}

export interface ImplementationPhase {
  id: string;
  number: string;
  shortTitle: string;
  title: string;
  duration: string;
  objective: string;
  entryCriteria: string;
  exitCriteria: string;
  deliverables: string[];
  tasks: PhaseTask[];
  risks: {
    risk: string;
    mitigation: string;
  }[];
  checklist: PhaseChecklistItem[];
}

export interface RaciRow {
  milestone: string;
  phase: string;
  consultorFuncional: string;
  consultorTecnico: string;
  gestorProjeto: string;
  keyUserCliente: string;
}

export interface SupportTier {
  level: string;
  name: string;
  scope: string;
  responseSla: string;
  resolutionTarget: string;
  window: string;
  escalationRule: string;
}

export interface SeverityRow {
  code: 'P1' | 'P2' | 'P3' | 'P4';
  label: string;
  impact: string;
  firstResponse: string;
  workaroundTarget: string;
  example: string;
}

export interface TriageScenario {
  id: string;
  title: string;
  defaultSeverity: string;
  recommendedTier: string;
  diagnosticSteps: string[];
  requiredEvidence: string[];
}

export interface KnowledgeArticle {
  id: string;
  category: string;
  question: string;
  answer: string;
  audience: string;
}

export type CustomBlockKind = 'quadro' | 'tabela' | 'imagem';
export type TargetSectionKey = 'hero' | 'solution' | 'implementation' | 'support' | `sec-${string}`;

export interface CustomQuadroCard {
  id: string;
  kicker: string;
  title: string;
  body: string;
}

export interface CustomQuadroBlock {
  id: `custom-${string}`;
  kind: 'quadro';
  section: TargetSectionKey;
  title: string;
  subtitle: string;
  variant: 'light' | 'accent' | 'dark';
  columns: 1 | 2 | 3 | 4;
  width?: 'full' | 'medium';
  cards: CustomQuadroCard[];
}

export interface TableRowMeta {
  isGroup?: boolean;
  collapsed?: boolean;
}

export interface CustomTableBlock {
  id: `custom-${string}`;
  kind: 'tabela';
  section: TargetSectionKey;
  title: string;
  subtitle: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
  headers: string[];
  rows: string[][];
  rowMeta?: TableRowMeta[];
  groupedByCol?: number | null;
}

export interface CustomImageBlock {
  id: `custom-${string}`;
  kind: 'imagem';
  section: TargetSectionKey;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspect: 'video' | 'wide' | 'auto';
  width: 'full' | 'medium';
  align?: 'left' | 'center' | 'right';
}

export type CustomContentBlock = CustomQuadroBlock | CustomTableBlock | CustomImageBlock;

export function createDefaultCustomBlock(
  kind: CustomBlockKind,
  section: TargetSectionKey,
  darkSurface?: boolean
): CustomContentBlock {
  const isDark = darkSurface ?? section === 'hero';
  const id: `custom-${string}` = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (kind === 'quadro') {
    return {
      id,
      kind: 'quadro',
      section,
      title: 'Novo Quadro Informativo',
      subtitle: 'Clique nos textos para personalizar este quadro ou adicione novos cartões.',
      variant: isDark ? 'dark' : 'light',
      columns: 2,
      width: 'full',
      cards: [
        {
          id: `card-${Date.now()}-1`,
          kicker: 'Ponto de Atenção 01',
          title: 'Título do Cartão',
          body: 'Descreva aqui orientações técnicas, regras de negócio ou decisões acordadas.',
        },
        {
          id: `card-${Date.now()}-2`,
          kicker: 'Ponto de Atenção 02',
          title: 'Segundo Cartão',
          body: 'Você pode editar, reordenar, adicionar mais cartões ou excluir este item.',
        },
      ],
    };
  }
  if (kind === 'tabela') {
    return {
      id,
      kind: 'tabela',
      section,
      title: 'Nova Tabela de Referência',
      subtitle: 'Edite cabeçalhos e células diretamente na tela ou adicione linhas e colunas.',
      variant: isDark ? 'dark' : 'light',
      compact: false,
      headers: ['Item / Parâmetro', 'Responsável', 'Prazo / SLA', 'Observações'],
      rows: [
        ['Validação cadastral inicial', 'Consultor Funcional', 'Semana 01', 'Confirmar De-Para aprovado'],
        ['Liberação de credenciais ERP', 'TI / Infraestrutura', 'Antes da Fase 03', 'Ambiente HML e PRD'],
      ],
    };
  }
  return {
    id,
    kind: 'imagem',
    section,
    title: 'Nova Imagem de Apoio',
    caption: 'Adicione uma legenda explicativa ou diagrama operacional para consultores e gestores.',
    src: '',
    alt: 'Imagem ilustrativa inserida no guia TRE',
    aspect: 'video',
    width: 'full',
    align: 'center',
  };
}

export interface GuideContent {
  nav: {
    brand: string;
    links: {
      apresentacao: string;
      implantacao: string;
      checklist: string;
      suporte: string;
    };
    summaryButtonLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    primaryCtaHref: string;
    secondaryCta: string;
    secondaryCtaHref: string;
    imageCaptionKicker: string;
    imageCaptionTitle: string;
    imageCode: string;
    imageUrl: string;
    pillars: {
      index: string;
      title: string;
      summary: string;
      href: string;
    }[];
  };
  solution: {
    kicker: string;
    title: string;
    description: string;
    videoUrl: string;
    videoTitle: string;
    imageUrl: string;
    tdnSectionLabel: string;
    tdnButtonLabel: string;
    tdnButtonUrl: string;
    highlights: {
      metric: string;
      title: string;
      description: string;
    }[];
    explorerTitle: string;
    explorerSubtitle: string;
    explorerBadge: string;
    moduleSpecLabel: string;
    inputsTitle: string;
    outputsTitle: string;
    paramsTitle: string;
    consultantFocusTitle: string;
    managerFocusTitle: string;
    rolesTitle: string;
    roleDecisionLabel: string;
    roleDedicationLabel: string;
    modules: SolutionModule[];
    roles: StakeholderRole[];
    showMediaBox?: boolean;
    showInputsSection?: boolean;
    showOutputsSection?: boolean;
    showParamsSection?: boolean;
    showConsultantFocus?: boolean;
    showManagerFocus?: boolean;
  };
  implementation: {
    kicker: string;
    title: string;
    description: string;
    imageUrl: string;
    filterLabel: string;
    showRoleFilter?: boolean;
    showPhaseVerificationSummary?: boolean;
    showPhaseProgressCounter?: boolean;
    entryCriteriaTitle: string;
    exitCriteriaTitle: string;
    showEntryCriteria?: boolean;
    showExitCriteria?: boolean;
    tasksTitle: string;
    showTasks?: boolean;
    deliverablesTitle: string;
    showDeliverables?: boolean;
    risksTitle: string;
    showRisks?: boolean;
    checklistTitle: string;
    checklistSubtitle: string;
    showChecklist?: boolean;
    notesTitle: string;
    showNotes?: boolean;
    phases: ImplementationPhase[];
    raciTitle: string;
    raciSubtitle: string;
    showRaciSearch?: boolean;
    raciSearchPlaceholder?: string;
    hiddenRaciCols?: (keyof RaciRow)[];
    raciColumns: {
      milestone: string;
      phase: string;
      consultorFuncional: string;
      consultorTecnico: string;
      gestorProjeto: string;
      keyUserCliente: string;
    };
    raciRows: RaciRow[];
  };
  support: {
    kicker: string;
    title: string;
    description: string;
    imageUrl: string;
    tierPrefix: string;
    tierResponsePrefix: string;
    tierMetaPrefix: string;
    tierEscalationLabel: string;
    tiers: SupportTier[];
    severityTitle: string;
    severitySubtitle: string;
    hiddenSeverityCols?: ('level' | 'impact' | 'firstResponse' | 'workaroundTarget' | 'example')[];
    severityColumns: {
      level: string;
      impact: string;
      firstResponse: string;
      workaroundTarget: string;
      example: string;
    };
    severities: SeverityRow[];
    triageKicker: string;
    triageTitle: string;
    triageSubtitle: string;
    triageStep1Title: string;
    triageStep2Title: string;
    triageStep3Title: string;
    triageClientLabel: string;
    triageEnvLabel: string;
    triageSummaryLabel: string;
    triageHelperNote: string;
    triageCopyButtonLabel: string;
    showDiagnosticSteps?: boolean;
    showEvidenceChecklist?: boolean;
    showTriageClientField?: boolean;
    showTriageEnvField?: boolean;
    showTriageSummaryField?: boolean;
    showTriageCopyBar?: boolean;
    triageScenarios: TriageScenario[];
    kbTitle: string;
    kbSubtitle: string;
    showKbSearch?: boolean;
    kbArticles: KnowledgeArticle[];
  };
  footer: {
    brand: string;
    description: string;
    col1Title: string;
    col1Links: string[];
    col1Hrefs: string[];
    col2Title: string;
    col2Links: string[];
    col2Hrefs: string[];
    bottomLeft: string;
    bottomRight: string;
  };
  customBlocks: CustomContentBlock[];
}

export const DEFAULT_GUIDE_CONTENT: GuideContent = {
  nav: {
    brand: 'Guia TRE',
    links: {
      apresentacao: 'Apresentação',
      implantacao: 'Implantação',
      checklist: 'Checklist',
      suporte: 'Suporte',
    },
    summaryButtonLabel: 'Resumo',
  },
  hero: {
    kicker: 'Referência Oficial · Consultores e Gestores de Projeto',
    headline: 'Guia de implantação do sistema TRE com governança ponta a ponta',
    subtitle:
      'Centralize decisões técnicas e gerenciais em um roteiro único: da apresentação dos módulos à condução das 6 fases de implantação e atendimento estruturado durante a virada.',
    primaryCta: 'Explorar Guia de Implantação',
    primaryCtaHref: '#implantacao',
    secondaryCta: 'Ver matriz de suporte N1–N3',
    secondaryCtaHref: '#suporte',
    imageCaptionKicker: 'Metodologia Estruturada · Padrão Corporativo',
    imageCaptionTitle: '3 Grandes Chaves para previsibilidade de entrega',
    imageCode: 'TRE-REF',
    imageUrl: '/src/assets/images/hero_tre_enterprise_1796840716224.jpg',
    pillars: [
      {
        index: '01',
        title: 'Apresentação da Solução',
        summary: 'Arquitetura, módulos e papéis',
        href: '#apresentacao',
      },
      {
        index: '02',
        title: 'Guia de Implantação',
        summary: '6 fases, RACI e checklist vivo',
        href: '#implantacao',
      },
      {
        index: '03',
        title: 'Suporte na Implantação',
        summary: 'Camadas N1–N3, SLA e triagem',
        href: '#suporte',
      },
      {
        index: '04',
        title: 'Operação Assistida',
        summary: 'Critérios de virada e handover',
        href: '#checklist',
      },
    ],
  },
  solution: {
    kicker: '01 · Grande Chave — Apresentação da Solução',
    title: 'Arquitetura modular do sistema TRE para operação auditável e integrada',
    description:
      'O sistema TRE estrutura o fluxo operacional desde o saneamento cadastral até o fechamento gerencial. Consultores utilizam esta visão para alinhar fronteiras de escopo nas oficinas iniciais; gestores utilizam para validar dependências com o ERP corporativo e responsabilidades de cada área.',
    videoUrl: 'https://www.youtube.com/watch?v=puiKLOWjst8&pp=ygUJdG90dnMgdHJl',
    videoTitle: 'Vídeo de Apresentação · Sistema TOTVS TRE',
    imageUrl: '/src/assets/images/solution_tre_architecture_1796840716792.jpg',
    tdnSectionLabel: 'Documentação Oficial · TDN TOTVS',
    tdnButtonLabel: 'Documentação TDN TOTVS',
    tdnButtonUrl: 'https://tdn.totvs.com/pages/releaseview.action?pageId=576613438',
    highlights: [
      {
        metric: '04 Módulos',
        title: 'Núcleo Integrado',
        description: 'Cadastros, Motor de Regras, Conectores ERP e Auditoria.',
      },
      {
        metric: '100% Rastreável',
        title: 'Memória de Cálculo',
        description: 'Simulação prévia sem efeito definitivo e trilha imutável.',
      },
      {
        metric: 'API + Filas',
        title: 'Conectividade Segura',
        description: 'Chave de idempotência e fila de contingência controlada.',
      },
    ],
    explorerTitle: 'Explorador Funcional de Módulos',
    explorerSubtitle:
      'Selecione um módulo para consultar entradas, saídas, parâmetros críticos e foco por papel.',
    explorerBadge: 'Referência de Escopo · 4 Componentes',
    moduleSpecLabel: 'Especificação Funcional de Referência',
    inputsTitle: 'Entradas Obrigatórias',
    outputsTitle: 'Entregas e Saídas do Módulo',
    paramsTitle: 'Parâmetros Críticos de Implantação',
    consultantFocusTitle: 'Foco do Consultor',
    managerFocusTitle: 'Foco do Gestor',
    rolesTitle: 'Papéis e Responsabilidades na Implantação',
    roleDecisionLabel: 'Decisão Principal',
    roleDedicationLabel: 'Dedicação Esperada',
    modules: [
      {
        id: 'cadastros-base',
        code: 'MOD-01',
        name: 'Núcleo de Cadastros e Estruturas Base',
        subtitle: 'Unidades, perfis operacionais, tabelas de referência e alçadas',
        objective:
          'Garantir unicidade cadastral e integridade referencial antes do processamento de qualquer regra de negócio ou carga histórica.',
        inputsOutputs: {
          inputs: [
            'Plano de empresas, filiais e centros de custo do ERP',
            'Matriz de usuários, perfis de acesso e alçadas de aprovação',
            'Tabelas auxiliares de enquadramento e calendários operacionais',
          ],
          outputs: [
            'Base mestre validada e versionada para homologação',
            'Perfis de segurança segregados por unidade de negócio',
            'Chaves de correlação De-Para entre sistema legado e TRE',
          ],
        },
        criticalParameters: [
          'PARAM_UNIDADE_PADRAO: define o agrupamento contábil e operacional raiz',
          'PARAM_EXIGE_ALCADA: ativa validação dupla em movimentações sensíveis',
          'PARAM_CHAVE_EXTERNA: obriga preenchimento do ID de origem do ERP',
        ],
        consultantFocus:
          'Validar saneamento da base do cliente antes da importação inicial; inconsistências de CNPJ, código de filial ou duplicidades bloqueiam o motor de regras nas fases seguintes.',
        managerFocus:
          'Assegurar que os donos de dados do cliente entreguem o De-Para aprovado até o fechamento da fase de Levantamento para evitar retrabalho na parametrização.',
      },
      {
        id: 'motor-regras',
        code: 'MOD-02',
        name: 'Motor de Regras, Apuração e Validações',
        subtitle: 'Processamento transacional, exceções e rastreabilidade de cálculo',
        objective:
          'Executar as regras operacionais e normativas do sistema TRE com log auditável por lote, permitindo simulações prévias antes da efetivação.',
        inputsOutputs: {
          inputs: [
            'Movimentações diárias recebidas via mensageria ou importação',
            'Fórmulas e tabelas de vigência configuradas por período',
            'Exceções aprovadas e ajustes manuais justificados',
          ],
          outputs: [
            'Lotes apurados com memória de cálculo detalhada por registro',
            'Relatório de inconsistências bloqueantes e alertas preventivos',
            'Eventos consolidados prontos para contabilização e fechamento',
          ],
        },
        criticalParameters: [
          'PARAM_MODO_SIMULACAO: executa apuração sem gravar saldo definitivo',
          'PARAM_TOLERANCIA_DIVERGENCIA: define limite em centavos para travas automáticas',
          'PARAM_RETROATIVIDADE_DIAS: controla janela permitida para reprocessamento',
        ],
        consultantFocus:
          'Documentar cada regra personalizada na especificação funcional (ET) e validar 100% dos cenários de borda com massa real durante os testes integrados.',
        managerFocus:
          'Monitorar desvios de escopo: novas regras fora do padrão contratado devem seguir fluxo formal de controle de mudanças (GMUD) antes de serem configuradas.',
      },
      {
        id: 'integracoes-erp',
        code: 'MOD-03',
        name: 'Barramento de Integrações e Conectores ERP',
        subtitle: 'APIs REST, filas assíncronas, conciliação e reenvio automático',
        objective:
          'Conectar o sistema TRE ao ERP corporativo, sistemas fiscais e plataformas satélite com garantia de entrega, idempotência e monitoria de falhas.',
        inputsOutputs: {
          inputs: [
            'Credenciais OAuth2 / Token por ambiente (Homologação e Produção)',
            'Payloads padronizados de entidades mestras e transações',
            'Agendamentos de sincronização em janela noturna ou tempo real',
          ],
          outputs: [
            'Protocolos de retorno com status HTTP e identificador único de rastreio',
            'Fila de contingência (Dead Letter) para reprocessamento controlado',
            'Painel de conciliação entre enviados, aceitos e rejeitados',
          ],
        },
        criticalParameters: [
          'PARAM_RETRY_MAXIMO: número de tentativas automáticas antes do alerta N2',
          'PARAM_TIMEOUT_CONECTOR: tempo limite em segundos para resposta do ERP',
          'PARAM_IDEMPOTENCIA_CHAVE: impede duplicação de títulos em reenvios',
        ],
        consultantFocus:
          'Testar cenários de queda de rede, timeout e payload inválido em homologação, validando se o reprocessamento manual preserva a integridade sem duplicar registros.',
        managerFocus:
          'Alinhar antecipadamente com a equipe de TI/Infraestrutura do cliente a liberação de firewall, certificados e janelas de manutenção do ERP.',
      },
      {
        id: 'auditoria-painel',
        code: 'MOD-04',
        name: 'Painel Gerencial, Fechamento e Auditoria',
        subtitle: 'Indicadores operacionais, trilhas de auditoria e trancamento de período',
        objective:
          'Oferecer visibilidade executiva do andamento operacional, controlar o fechamento mensal e preservar histórico imutável de quem alterou parâmetros ou registros.',
        inputsOutputs: {
          inputs: [
            'Lotes efetivados e status de conciliação das integrações',
            'Logs de acesso, alterações de parâmetros e aprovações de alçada',
            'Metas de fechamento e calendário de obrigações do cliente',
          ],
          outputs: [
            'Visão consolidada por filial, status de fechamento e pendências',
            'Trilha completa de auditoria exportável em CSV e PDF oficial',
            'Termo digital de encerramento de competência',
          ],
        },
        criticalParameters: [
          'PARAM_BLOQUEIO_PERIODO: impede lançamentos após assinatura do fechamento',
          'PARAM_RETENCAO_LOG_DIAS: tempo mínimo de guarda da trilha de auditoria',
          'PARAM_ALERTA_PENDENCIA_HORAS: prazo para notificação de aprovações paradas',
        ],
        consultantFocus:
          'Realizar pelo menos um ciclo completo de fechamento simulado junto aos Key Users antes do Go-Live, validando todos os relatórios oficiais.',
        managerFocus:
          'Usar o painel de auditoria como critério objetivo para encerramento da Operação Assistida (Handover) após o primeiro fechamento mensal em produção.',
      },
    ],
    roles: [
      {
        id: 'consultor-funcional',
        title: 'Consultor Funcional TRE',
        scope:
          'Mapeamento de processos, parametrização de regras, condução de testes e treinamento de usuários-chave.',
        primaryDecisions:
          'Desenho da solução aderente ao padrão TRE e aprovação funcional de cadastros e cenários de teste.',
        dedication: 'Integral nas fases de Levantamento, Parametrização e Virada',
      },
      {
        id: 'consultor-tecnico',
        title: 'Consultor Técnico / Integrações',
        scope:
          'Conectores ERP, scripts de saneamento/carga inicial, ajustes de layout, APIs e troubleshooting de ambiente.',
        primaryDecisions:
          'Arquitetura de integração, performance de lotes e resolução de erros técnicos N2/N3.',
        dedication: 'Sob demanda planejada em Carga Base, Testes Integrados e Go-Live',
      },
      {
        id: 'gestor-projeto',
        title: 'Gestor de Implantação',
        scope:
          'Cronograma, gestão de riscos, controle de escopo, alinhamento executivo e governança de aprovações.',
        primaryDecisions:
          'Aprovação de mudança de escopo, liberação de virada (Go/No-Go) e encerramento formal (Handover).',
        dedication: 'Ritos semanais, comitês executivos e marcos de transição de fase',
      },
      {
        id: 'key-user',
        title: 'Key User / Gestor do Cliente',
        scope:
          'Validação das regras de negócio, saneamento da base legada, execução dos testes de aceite e multiplicação interna.',
        primaryDecisions:
          'Homologação formal dos processos (UAT) e aceite dos entregáveis operacionais.',
        dedication: 'Dedicado nas agendas de levantamento, homologação e primeira virada',
      },
    ],
  },
  implementation: {
    kicker: '02 · Grande Chave — Guia de Implantação',
    title: 'Metodologia em 6 fases do Kickoff ao Handover assistido',
    description:
      'Cada fase define critérios objetivos de entrada e saída para impedir avanços sem validação. Alterne a visão entre Consultor e Gestor para isolar responsabilidades ou registre o progresso real no checklist salvo localmente neste navegador.',
    imageUrl: '/src/assets/images/implementation_workshop_1796840717279.jpg',
    filterLabel: 'Filtrar atividades por:',
    entryCriteriaTitle: 'Critério de Entrada (Portão Inicial)',
    exitCriteriaTitle: 'Critério de Saída (Aprovação de Fase)',
    tasksTitle: 'Atividades-Chave da Fase',
    deliverablesTitle: 'Entregáveis',
    risksTitle: 'Riscos e Mitigação',
    checklistTitle: 'Checklist de Prontidão',
    checklistSubtitle:
      'Edite, marque ou exclua itens diretamente. Você também pode incluir novos itens ao checklist desta fase.',
    notesTitle: 'Anotações de Campo',
    phases: [
      {
        id: 'fase-01',
        number: '01',
        shortTitle: 'Kickoff e Governança',
        title: '01. Kickoff, Alinhamento e Governança',
        duration: 'Semana 01',
        objective:
          'Estabelecer o plano de trabalho oficial, validar o escopo contratado, nomear responsáveis na matriz RACI e liberar acessos iniciais de ambiente.',
        entryCriteria: 'Contrato assinado, ordem de serviço emitida e equipe do projeto designada.',
        exitCriteria:
          'Ata de Kickoff assinada, cronograma base publicado e ambiente de homologação acessível.',
        deliverables: [
          'Apresentação executiva de Kickoff e cronograma macro',
          'Matriz RACI nominal validada entre consultoria e cliente',
          'Plano de comunicação e cadência de comitês semanais',
          'Checklist de pré-requisitos técnicos e acessos liberados',
        ],
        tasks: [
          {
            id: 't1-1',
            role: 'gestor',
            title: 'Conduzir reunião de Kickoff com patrocinadores',
            detail:
              'Alinhar objetivos do sistema TRE, fronteiras de escopo e regras de controle de mudança.',
          },
          {
            id: 't1-2',
            role: 'gestor',
            title: 'Definir calendário de Status Report e comitê',
            detail:
              'Estabelecer dia fixo semanal para acompanhamento de marcos, desvios e impedimentos.',
          },
          {
            id: 't1-3',
            role: 'consultor',
            title: 'Validar provisionamento do ambiente de homologação',
            detail:
              'Testar acesso VPN, permissões administrativas, versão instalada do TRE e conectividade inicial.',
          },
          {
            id: 't1-4',
            role: 'ambos',
            title: 'Entregar templates de levantamento e carga inicial',
            detail:
              'Orientar os Key Users sobre o preenchimento das planilhas de De-Para e cadastros mestres.',
          },
        ],
        risks: [
          {
            risk: 'Ausência de Key Users definidos com autonomia de decisão',
            mitigation:
              'Exigir nomeação formal na Ata de Kickoff antes de iniciar as oficinas de levantamento.',
          },
          {
            risk: 'Atraso na liberação de acessos e infraestrutura pelo cliente',
            mitigation:
              'Enviar checklist técnico D-5 antes do Kickoff e registrar pendência no Status Report.',
          },
        ],
        checklist: [
          { id: 'c1-1', label: 'Ata de Kickoff validada com nomes da matriz RACI', owner: 'Gestor' },
          { id: 'c1-2', label: 'Cronograma base aprovado no repositório oficial', owner: 'Gestor' },
          { id: 'c1-3', label: 'Ambiente TRE de Homologação testado e acessível', owner: 'Consultor' },
          { id: 'c1-4', label: 'Templates de carga e De-Para entregues ao cliente', owner: 'Consultor' },
        ],
      },
      {
        id: 'fase-02',
        number: '02',
        shortTitle: 'Levantamento e Fit-Gap',
        title: '02. Levantamento de Processos e Fit-Gap',
        duration: 'Semanas 02 – 03',
        objective:
          'Mapear os fluxos atuais do cliente frente ao comportamento nativo do TRE, identificando aderências, ajustes de parametrização e eventuais gaps.',
        entryCriteria: 'Ambiente acessível, Key Users disponíveis e templates preliminares recebidos.',
        exitCriteria:
          'Documento de Escopo Funcional / Fit-Gap aprovado e eventuais GMUDs precificadas.',
        deliverables: [
          'Caderno de Levantamento e Mapeamento de Processos (As-Is / To-Be)',
          'Matriz Fit-Gap classificada (Padrão, Parametrização, Gap Crítico)',
          'Especificação Funcional de integrações e layouts',
          'Plano de saneamento de dados legados',
        ],
        tasks: [
          {
            id: 't2-1',
            role: 'consultor',
            title: 'Realizar oficinas temáticas por módulo do TRE',
            detail:
              'Demonstrar fluxo padrão do sistema e registrar regras particulares de cada filial ou operação.',
          },
          {
            id: 't2-2',
            role: 'consultor',
            title: 'Classificar lacunas na Matriz Fit-Gap',
            detail:
              'Separar o que é resolvido por parâmetro nativo do que exige contorno operacional ou customização.',
          },
          {
            id: 't2-3',
            role: 'gestor',
            title: 'Gerenciar aprovações de escopo e impacto em prazo',
            detail:
              'Avaliar solicitações fora do contrato original e formalizar termo aditivo ou priorização em fase 2.',
          },
          {
            id: 't2-4',
            role: 'ambos',
            title: 'Validar dicionário de dados para integrações ERP',
            detail:
              'Confirmar campos obrigatórios, formatos, chaves únicas e periodicidade de troca.',
          },
        ],
        risks: [
          {
            risk: 'Tentativa de replicar vícios do sistema legado dentro do TRE',
            mitigation:
              'Priorizar processo padrão do produto e demonstrar ganhos de governança antes de aceitar customizações.',
          },
          {
            risk: 'Regras ocultas descobertas apenas na homologação',
            mitigation:
              'Exigir exemplos reais de documentos e movimentações atípicas durante as oficinas de levantamento.',
          },
        ],
        checklist: [
          { id: 'c2-1', label: 'Oficinas de todos os módulos concluídas e documentadas', owner: 'Consultor' },
          { id: 'c2-2', label: 'Matriz Fit-Gap assinada pelos Key Users e Gestor', owner: 'Gestor' },
          {
            id: 'c2-3',
            label: 'Especificação de integrações aprovada pelas equipes técnicas',
            owner: 'Consultor',
          },
          { id: 'c2-4', label: 'Pendências de escopo tratadas via GMUD formal', owner: 'Gestor' },
        ],
      },
      {
        id: 'fase-03',
        number: '03',
        shortTitle: 'Parametrização e Carga',
        title: '03. Parametrização, Integrações e Carga Base',
        duration: 'Semanas 04 – 06',
        objective:
          'Configurar parâmetros do sistema TRE, construir/ativar conectores de integração e realizar a carga saneada dos cadastros e saldos iniciais.',
        entryCriteria:
          'Documento Fit-Gap aprovado e planilhas de dados saneadas entregues pelo cliente.',
        exitCriteria:
          'Ambiente parametrizado, cargas concluídas sem erros bloqueantes e testes unitários aprovados.',
        deliverables: [
          'Caderno de Parametrização atualizado (com valores e justificativas)',
          'Logs de importação e saneamento da carga inicial',
          'Conectores configurados e testados ponta a ponta em homologação',
          'Roteiro de testes unitários executado pela consultoria',
        ],
        tasks: [
          {
            id: 't3-1',
            role: 'consultor',
            title: 'Configurar parâmetros gerais, alçadas e regras',
            detail:
              'Aplicar decisões do Fit-Gap mantendo registro do valor anterior e motivação de cada parâmetro.',
          },
          {
            id: 't3-2',
            role: 'consultor',
            title: 'Executar carga de dados em lote e validar integridade',
            detail:
              'Rodar scripts de validação prévia, corrigir rejeições junto ao cliente e confirmar totais de controle.',
          },
          {
            id: 't3-3',
            role: 'consultor',
            title: 'Testar conectores de entrada e saída com o ERP',
            detail:
              'Validar criação, atualização, cancelamento e tratamento de erro na fila de contingência.',
          },
          {
            id: 't3-4',
            role: 'gestor',
            title: 'Acompanhar cumprimento do prazo de entrega de dados',
            detail:
              'Escalar imediatamente atrasos no saneamento de base que coloquem em risco a janela de homologação.',
          },
        ],
        risks: [
          {
            risk: 'Base legada com códigos duplicados ou campos obrigatórios vazios',
            mitigation:
              'Executar pré-validação automatizada antes da carga oficial e devolver relatório de saneamento ao cliente.',
          },
          {
            risk: 'Alteração de parâmetros sem rastreio entre consultores',
            mitigation:
              'Centralizar alterações no Caderno de Parametrização e congelar mudanças antes do início da Fase 04.',
          },
        ],
        checklist: [
          { id: 'c3-1', label: 'Parâmetros dos 4 módulos configurados e documentados', owner: 'Consultor' },
          { id: 'c3-2', label: 'Carga inicial validada com 100% de batimento de totais', owner: 'Consultor' },
          {
            id: 'c3-3',
            label: 'Integrações ERP testadas com cenários de sucesso e falha',
            owner: 'Consultor',
          },
          { id: 'c3-4', label: 'Congelamento de parâmetros aprovado para Homologação', owner: 'Gestor' },
        ],
      },
      {
        id: 'fase-04',
        number: '04',
        shortTitle: 'Testes e Homologação',
        title: '04. Capacitação, Testes Integrados e Homologação (UAT)',
        duration: 'Semanas 07 – 08',
        objective:
          'Capacitar os usuários-chave, executar cenários ponta a ponta com massa real e obter o aceite formal de homologação para entrada em produção.',
        entryCriteria: 'Parametrização congelada, carga concluída e roteiro de testes estruturado.',
        exitCriteria: 'Zero defeitos bloqueantes (P1/P2) em aberto e Termo de Aceite (UAT) assinado.',
        deliverables: [
          'Lista de presença e gravação/material dos treinamentos dos Key Users',
          'Caderno de Evidências de Testes Integrados (UAT)',
          'Registro de apontamentos resolvidos durante a homologação',
          'Termo Formal de Homologação e Autorização de Virada',
        ],
        tasks: [
          {
            id: 't4-1',
            role: 'consultor',
            title: 'Treinar Key Users nos processos operacionais do TRE',
            detail:
              'Conduzir sessões práticas baseadas no fluxo real do cliente, incluindo tratamento de exceções.',
          },
          {
            id: 't4-2',
            role: 'consultor',
            title: 'Acompanhar execução do caderno de testes (UAT)',
            detail:
              'Apoiar usuários na execução, classificar eventuais desvios e aplicar correções ou orientações.',
          },
          {
            id: 't4-3',
            role: 'consultor',
            title: 'Simular fechamento completo e conciliação',
            detail:
              'Executar ciclo de apuração, geração de relatórios oficiais e conferência contra dados legados.',
          },
          {
            id: 't4-4',
            role: 'gestor',
            title: 'Conduzir reunião de Go/No-Go pré-virada',
            detail:
              'Avaliar critérios objetivos de qualidade, pendências residuais e prontidão organizacional do cliente.',
          },
        ],
        risks: [
          {
            risk: 'Key Users assinam homologação sem testar cenários críticos do dia a dia',
            mitigation:
              'Exigir evidência anexada (print/protocolo) para cada item obrigatório do caderno UAT.',
          },
          {
            risk: 'Solicitação de novas funcionalidades confundida com erro de teste',
            mitigation:
              'Triar cada apontamento: erro contra especificação vai para correção; melhoria vai para backlog pós-Go-Live.',
          },
        ],
        checklist: [
          { id: 'c4-1', label: 'Capacitação dos Key Users concluída com material entregue', owner: 'Consultor' },
          { id: 'c4-2', label: '100% dos cenários críticos UAT executados com evidência', owner: 'Consultor' },
          { id: 'c4-3', label: 'Nenhum incidente P1 ou P2 aberto na fila de homologação', owner: 'Gestor' },
          { id: 'c4-4', label: 'Termo de Homologação e Go/No-Go assinados', owner: 'Gestor' },
        ],
      },
      {
        id: 'fase-05',
        number: '05',
        shortTitle: 'Virada e Go-Live',
        title: '05. Plano de Virada (Cutover) e Go-Live',
        duration: 'Semana 09',
        objective:
          'Executar a transição controlada para o ambiente de Produção seguindo o roteiro minuto a minuto, com congelamento do legado e validação pós-virada.',
        entryCriteria:
          'Go/No-Go aprovado, backup do ambiente produtivo garantido e plano de cutover revisado.',
        exitCriteria: 'Sistema TRE em produção, integrações ativas e primeiras transações validadas.',
        deliverables: [
          'Roteiro de Cutover minuto a minuto com responsáveis e horários',
          'Plano de Rollback (contingência) validado antes da janela',
          'Checklist de validação pós-virada (Smoke Test em Produção)',
          'Comunicado oficial de entrada em produção',
        ],
        tasks: [
          {
            id: 't5-1',
            role: 'gestor',
            title: 'Coordenar sala de guerra da virada (War Room)',
            detail:
              'Controlar sequência de atividades, horários limite de decisão e comunicação com liderança.',
          },
          {
            id: 't5-2',
            role: 'consultor',
            title: 'Migrar parâmetros e executar carga final de saldos',
            detail:
              'Aplicar pacote validado de homologação em produção e conferir saldos de abertura após corte do legado.',
          },
          {
            id: 't5-3',
            role: 'consultor',
            title: 'Ativar conectores produtivos e executar Smoke Test',
            detail:
              'Validar criação de registros piloto, envio de integrações e permissões reais dos usuários.',
          },
          {
            id: 't5-4',
            role: 'ambos',
            title: 'Validar plano de contingência antes do bloqueio do legado',
            detail:
              'Confirmar ponto de retorno seguro caso algum pré-requisito crítico falhe durante a janela.',
          },
        ],
        risks: [
          {
            risk: 'Movimentações realizadas no sistema legado após o horário de corte',
            mitigation:
              'Bloquear permissões de gravação no sistema anterior no início formal da janela de cutover.',
          },
          {
            risk: 'Divergência entre parâmetros de homologação e produção',
            mitigation:
              'Utilizar exportação/checklist comparativo automatizado antes de liberar acesso aos usuários.',
          },
        ],
        checklist: [
          { id: 'c5-1', label: 'Backup e plano de rollback confirmados antes do cutover', owner: 'Gestor' },
          { id: 'c5-2', label: 'Parâmetros e cargas finais conferidos em Produção', owner: 'Consultor' },
          { id: 'c5-3', label: 'Smoke test produtivo e integrações validados sem erro', owner: 'Consultor' },
          { id: 'c5-4', label: 'Comunicado oficial de Go-Live enviado ao cliente', owner: 'Gestor' },
        ],
      },
      {
        id: 'fase-06',
        number: '06',
        shortTitle: 'Operação Assistida',
        title: '06. Operação Assistida (Hypercare) e Handover',
        duration: 'Semanas 10 – 12',
        objective:
          'Acompanhar os primeiros ciclos operacionais e o primeiro fechamento mensal em produção, estabilizando chamados e transferindo o cliente ao suporte contínuo.',
        entryCriteria: 'Sistema em Produção com usuários operando e canal de suporte Hypercare ativo.',
        exitCriteria:
          'Primeiro fechamento mensal concluído com sucesso e Termo de Encerramento (Handover) assinado.',
        deliverables: [
          'Relatório diário/semanal de incidentes durante o Hypercare',
          'Acompanhamento documentado do 1º fechamento mensal em Produção',
          'Dossiê de passagem de bastão (Handover) para o Suporte Sustentação',
          'Termo de Encerramento do Projeto e Lições Aprendidas',
        ],
        tasks: [
          {
            id: 't6-1',
            role: 'consultor',
            title: 'Acompanhar rotinas diárias e orientar usuários finais',
            detail:
              'Responder dúvidas operacionais rápidas e diferenciar curva de aprendizado de erro de parametrização.',
          },
          {
            id: 't6-2',
            role: 'consultor',
            title: 'Validar o primeiro fechamento mensal em produção',
            detail:
              'Conferir apurações, conciliações com o ERP e trancamento do período junto ao gestor do cliente.',
          },
          {
            id: 't6-3',
            role: 'gestor',
            title: 'Conduzir reunião de transição para Sustentação (Handover)',
            detail:
              'Apresentar dossiê técnico, particularidades do ambiente e backlog residual ao time de suporte contínuo.',
          },
          {
            id: 't6-4',
            role: 'gestor',
            title: 'Coletar assinatura do Termo de Encerramento',
            detail:
              'Formalizar entrega integral do escopo e registrar lições aprendidas para futuras implantações.',
          },
        ],
        risks: [
          {
            risk: 'Encerramento prematuro antes do primeiro fechamento mensal',
            mitigation:
              'Vincular contratualmente e no plano de projeto o fim do Hypercare ao fechamento da primeira competência.',
          },
          {
            risk: 'Time de sustentação recebe o cliente sem documentação atualizada',
            mitigation:
              'Exigir Caderno de Parametrização final e inventário de integrações anexados ao Handover.',
          },
        ],
        checklist: [
          { id: 'c6-1', label: 'Fila de incidentes P1/P2 do Hypercare zerada', owner: 'Consultor' },
          { id: 'c6-2', label: 'Primeiro fechamento mensal em Produção validado', owner: 'Consultor' },
          { id: 'c6-3', label: 'Reunião de Handover realizada com Suporte Sustentação', owner: 'Gestor' },
          { id: 'c6-4', label: 'Termo de Encerramento do Projeto assinado pelo cliente', owner: 'Gestor' },
        ],
      },
    ],
    raciTitle: 'Matriz RACI de Governança',
    raciSubtitle: 'R: Responsável pela execução · A: Aprovador final · C: Consultado · I: Informado',
    raciColumns: {
      milestone: 'Marco / Entregável',
      phase: 'Fase',
      consultorFuncional: 'Consultor Funcional',
      consultorTecnico: 'Consultor Técnico',
      gestorProjeto: 'Gestor Projeto',
      keyUserCliente: 'Key User Cliente',
    },
    raciRows: [
      {
        milestone: 'Ata de Kickoff e Cronograma Base',
        phase: 'Fase 01',
        consultorFuncional: 'C',
        consultorTecnico: 'I',
        gestorProjeto: 'R',
        keyUserCliente: 'A',
      },
      {
        milestone: 'Levantamento de Processos e Matriz Fit-Gap',
        phase: 'Fase 02',
        consultorFuncional: 'R',
        consultorTecnico: 'C',
        gestorProjeto: 'A',
        keyUserCliente: 'C',
      },
      {
        milestone: 'Aprovação de Controle de Mudanças (GMUD)',
        phase: 'Fase 02',
        consultorFuncional: 'C',
        consultorTecnico: 'C',
        gestorProjeto: 'R',
        keyUserCliente: 'A',
      },
      {
        milestone: 'Saneamento e Envio da Base Legada',
        phase: 'Fase 03',
        consultorFuncional: 'C',
        consultorTecnico: 'C',
        gestorProjeto: 'I',
        keyUserCliente: 'R',
      },
      {
        milestone: 'Parametrização do Sistema e Conectores ERP',
        phase: 'Fase 03',
        consultorFuncional: 'R',
        consultorTecnico: 'R',
        gestorProjeto: 'I',
        keyUserCliente: 'C',
      },
      {
        milestone: 'Execução e Aceite dos Testes Integrados (UAT)',
        phase: 'Fase 04',
        consultorFuncional: 'C',
        consultorTecnico: 'C',
        gestorProjeto: 'I',
        keyUserCliente: 'R',
      },
      {
        milestone: 'Decisão Go / No-Go e Plano de Cutover',
        phase: 'Fase 05',
        consultorFuncional: 'C',
        consultorTecnico: 'C',
        gestorProjeto: 'R',
        keyUserCliente: 'A',
      },
      {
        milestone: 'Primeiro Fechamento Mensal e Handover',
        phase: 'Fase 06',
        consultorFuncional: 'R',
        consultorTecnico: 'I',
        gestorProjeto: 'A',
        keyUserCliente: 'C',
      },
    ],
  },
  support: {
    kicker: '03 · Grande Chave — Suporte durante a Implantação',
    title: 'Estrutura de atendimento N1–N3, SLAs e protocolo de triagem',
    description:
      'Durante o projeto e o Hypercare, consultores e gestores contam com fluxo definido de escalonamento para evitar filas paradas. Utilize o construtor de triagem abaixo para reunir evidências obrigatórias antes de encaminhar incidentes ao suporte especializado.',
    imageUrl: '/src/assets/images/support_command_desk_1796840718781.jpg',
    tierPrefix: 'Camada',
    tierResponsePrefix: 'Resp.',
    tierMetaPrefix: 'Meta:',
    tierEscalationLabel: 'Critério de Escalonamento',
    tiers: [
      {
        level: 'N1',
        name: 'Atendimento Funcional de Implantação',
        scope:
          'Dúvidas de operação, orientação de preenchimento, checagem inicial de cadastros, permissões e leitura de mensagens de validação.',
        responseSla: 'Até 30 min',
        resolutionTarget: 'Até 4 h úteis',
        window: 'Seg–Sex · 08h às 18h',
        escalationRule:
          'Escalar para N2 quando houver erro sistemático de regra, falha de conector ou impossibilidade de contorno funcional.',
      },
      {
        level: 'N2',
        name: 'Especialista de Implantação e Integração',
        scope:
          'Análise de logs de API/mensageria, ajustes complexos de parametrização, diagnóstico de scripts de carga e gargalos de performance.',
        responseSla: 'Até 1 h',
        resolutionTarget: 'Até 8 h úteis',
        window: 'Seg–Sex · 08h às 20h (Plantão na Virada)',
        escalationRule:
          'Escalar para N3 com pacote completo de evidências se comprovado defeito de código-fonte ou regressão de versão.',
      },
      {
        level: 'N3',
        name: 'Engenharia de Produto e Correção Crítica',
        scope:
          'Correção de defeitos em código (Hotfix), ajustes estruturais em conectores oficiais e análise de travamentos críticos em banco de dados.',
        responseSla: 'Até 2 h',
        resolutionTarget: 'Conforme severidade P1–P4',
        window: '24x7 para incidentes P1 em Produção',
        escalationRule:
          'Acionamento conjunto entre Gestor de Implantação e Líder Técnico com histórico reproduzível em homologação.',
      },
    ],
    severityTitle: 'Classificação de Severidade e Acordo de Nível de Serviço (SLA)',
    severitySubtitle:
      'Classifique a criticidade pelo impacto operacional real na janela de implantação ou produção.',
    severityColumns: {
      level: 'Nível',
      impact: 'Definição de Impacto',
      firstResponse: '1ª Resposta',
      workaroundTarget: 'Meta de Contorno',
      example: 'Exemplo Típico na Implantação',
    },
    severities: [
      {
        code: 'P1',
        label: 'Crítico · Parada Total',
        impact:
          'Sistema indisponível em Produção ou bloqueio total de virada/fechamento sem contorno.',
        firstResponse: '15 min',
        workaroundTarget: '4 horas',
        example:
          'Falha generalizada de autenticação ou parada do barramento ERP em dia de Go-Live.',
      },
      {
        code: 'P2',
        label: 'Alto · Processo Essencial',
        impact:
          'Funcionalidade central degradada ou travamento de teste crítico em UAT com prazo próximo.',
        firstResponse: '30 min',
        workaroundTarget: '8 horas úteis',
        example:
          'Erro de apuração afetando uma filial inteira ou rejeição em lote na carga de títulos.',
      },
      {
        code: 'P3',
        label: 'Moderado · Impacto Parcial',
        impact: 'Erro localizado com alternativa operacional disponível sem paralisar o fluxo principal.',
        firstResponse: '2 horas',
        workaroundTarget: '24 horas úteis',
        example: 'Filtro específico de relatório gerencial exibindo ordenação incorreta.',
      },
      {
        code: 'P4',
        label: 'Baixo · Dúvida ou Melhoria',
        impact: 'Esclarecimento funcional, orientação de boas práticas ou solicitação de ajuste cosmético.',
        firstResponse: '4 horas',
        workaroundTarget: '72 horas úteis',
        example: 'Dúvida sobre melhor configuração de alerta de e-mail para aprovadores.',
      },
    ],
    triageKicker: 'Protocolo Prático de Escalonamento',
    triageTitle: 'Construtor de Triagem e Modelo de Chamado',
    triageSubtitle:
      'Selecione o cenário, valide os passos diagnósticos e copie o chamado já estruturado para envio ao N1/N2/N3.',
    triageStep1Title: '1. Tipo de Ocorrência',
    triageStep2Title: '2. Checagem Prévia pelo Consultor',
    triageStep3Title: '3. Evidências Obrigatórias',
    triageClientLabel: 'Projeto / Cliente',
    triageEnvLabel: 'Ambiente Afetado',
    triageSummaryLabel: 'Resumo do Comportamento Observado',
    triageHelperNote:
      'O texto copiado inclui severidade, fila recomendada e checklist de evidências.',
    triageCopyButtonLabel: 'Copiar Modelo de Chamado',
    triageScenarios: [
      {
        id: 'erro-integracao',
        title: 'Erro de Integração ERP / Conector',
        defaultSeverity: 'P2',
        recommendedTier: 'N2 · Especialista de Integração',
        diagnosticSteps: [
          'Confirmar se o token/credencial do ambiente (HML ou PRD) não expirou.',
          'Consultar o Monitor de Filas para identificar o código HTTP retornado (400, 401, 500 ou Timeout).',
          'Verificar se o registro de origem existe no De-Para da empresa/filial correspondente.',
        ],
        requiredEvidence: [
          'ID do lote ou chave única da transação rejeitada',
          'Payload JSON/XML completo de envio e resposta de erro',
          'Horário exato da tentativa e URL do endpoint acionado',
        ],
      },
      {
        id: 'duvida-parametrizacao',
        title: 'Divergência de Regra ou Parametrização',
        defaultSeverity: 'P3',
        recommendedTier: 'N1 · Atendimento Funcional (escalável a N2)',
        diagnosticSteps: [
          'Comparar o comportamento observado com o registrado no Caderno de Parametrização da Fase 03.',
          'Executar simulação em modo teste para visualizar a memória de cálculo linha a linha.',
          'Checar se houve alteração recente de vigência ou perfil de acesso do usuário executor.',
        ],
        requiredEvidence: [
          'Código dos parâmetros envolvidos (ex: PARAM_TOLERANCIA_DIVERGENCIA)',
          'Print ou exportação da memória de cálculo esperada vs. gerada',
          'Nome do usuário utilizado e filial selecionada',
        ],
      },
      {
        id: 'falha-carga',
        title: 'Rejeição na Carga Inicial de Dados',
        defaultSeverity: 'P2',
        recommendedTier: 'N2 · Especialista de Implantação',
        diagnosticSteps: [
          'Conferir se o arquivo obedece à codificação UTF-8 e ao separador oficial do layout.',
          'Verificar se os cadastros pais (empresas, centros de custo) foram importados antes dos filhos.',
          'Isolar as 5 primeiras linhas com erro no log de importação para identificar padrão de inconsistência.',
        ],
        requiredEvidence: [
          'Arquivo de log completo gerado pelo importador TRE',
          'Amostra anonimizada das linhas rejeitadas no arquivo de origem',
          'Quantidade total processada versus quantidade rejeitada',
        ],
      },
      {
        id: 'bloqueio-virada',
        title: 'Incidente Bloqueante em Cutover ou Produção',
        defaultSeverity: 'P1',
        recommendedTier: 'N3 · Plantão de Virada & Engenharia',
        diagnosticSteps: [
          'Acionar imediatamente o Gestor de Implantação e registrar impacto na janela de corte.',
          'Confirmar se o incidente impede a operação ou se há contingência operacional temporária.',
          'Coletar log do servidor de aplicação antes de qualquer reinício de serviço.',
        ],
        requiredEvidence: [
          'Ambiente afetado (Produção / Homologação) e número de usuários impactados',
          'Print da mensagem exata em tela + horário UTC/Brasília',
          'Logs de aplicação dos últimos 15 minutos anteriores à falha',
        ],
      },
    ],
    kbTitle: 'Base Rápida de Decisões e Dúvidas Frequentes',
    kbSubtitle: 'Consulte respostas padronizadas antes de abrir chamados ou alterar parâmetros.',
    kbArticles: [
      {
        id: 'kb-1',
        category: 'Carga de Dados',
        question:
          'Como evitar duplicidade ao reprocessar uma planilha de carga inicial que falhou parcialmente?',
        answer:
          'Utilize sempre o identificador único da coluna CHAVE_EXTERNA e ative o modo de atualização incremental. Antes de reenviar, confira no log quais lotes tiveram status EFETIVADO e filtre apenas os registros REJEITADOS.',
        audience: 'Consultor Técnico · Fase 03',
      },
      {
        id: 'kb-2',
        category: 'Governança e Escopo',
        question:
          'O cliente solicitou um novo relatório específico durante os testes UAT. Deve entrar na implantação atual?',
        answer:
          'Não sem validação de impacto. Classifique o pedido na lista de melhorias pós-Go-Live ou abra uma GMUD formal para avaliação do Gestor de Projeto, preservando a data de virada acordada no Kickoff.',
        audience: 'Gestor de Projeto · Fase 04',
      },
      {
        id: 'kb-3',
        category: 'Integrações ERP',
        question:
          'Erro HTTP 401 ou 403 intermitente na integração durante testes noturnos: o que checar primeiro?',
        answer:
          'Verifique a política de expiração de token OAuth2 do ERP cliente e se o renovador automático do conector TRE está configurado com margem mínima de 120 segundos antes do vencimento.',
        audience: 'Consultor Técnico · Suporte N2',
      },
      {
        id: 'kb-4',
        category: 'Virada e Go-Live',
        question:
          'Qual é o critério objetivo para aprovar a transição da Fase 04 para o Go-Live (Go/No-Go)?',
        answer:
          '100% dos cenários críticos do caderno UAT executados com evidência, zero incidentes P1 ou P2 em aberto, carga de teste conciliada com o legado e plano de rollback validado com a TI do cliente.',
        audience: 'Gestor e Consultor · Fase 04/05',
      },
      {
        id: 'kb-5',
        category: 'Operação Assistida',
        question:
          'Quando o projeto pode ser oficialmente encerrado e transferido ao Suporte de Sustentação (Handover)?',
        answer:
          'Somente após a conclusão do primeiro fechamento mensal completo em ambiente produtivo, resolução de todas as pendências críticas do Hypercare e entrega do Caderno de Parametrização atualizado.',
        audience: 'Gestor de Projeto · Fase 06',
      },
    ],
  },
  footer: {
    brand: 'Guia TRE',
    description:
      'Portal de referência operacional para consultores funcionais, consultores técnicos e gestores conduzirem projetos de implantação do sistema TRE.',
    col1Title: 'Grandes Chaves',
    col1Links: [
      '01 · Apresentação da Solução',
      '02 · Guia de Implantação e RACI',
      '03 · Suporte durante a Implantação',
    ],
    col1Hrefs: ['#apresentacao', '#implantacao', '#suporte'],
    col2Title: 'Acesso Rápido',
    col2Links: ['Checklist de Prontidão', 'Construtor de Chamado', 'Voltar ao topo'],
    col2Hrefs: ['#checklist', '#triagem-suporte', '#topo'],
    bottomLeft: 'Guia de Referência para Implantação do Sistema TRE · Uso Consultivo e Gerencial',
    bottomRight: 'Edições e checklists salvos localmente no navegador',
  },
  customBlocks: [],
};
