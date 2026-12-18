export type BuiltInSectionKey = 'hero' | 'solution' | 'implementation' | 'support';
export type CustomSectionId = `sec-${string}`;
export type SectionKey = BuiltInSectionKey | CustomSectionId;

export type HeroBlockKey = 'split' | 'pillars';
export type SolutionBlockKey = 'overview' | 'modules' | 'roles';
export type ImplementationBlockKey = 'header' | 'phases' | 'raci';
export type SupportBlockKey = 'header' | 'tiers' | 'severities' | 'triage' | 'kb';

export type BuiltInBlockKey =
  | 'hero:split'
  | 'hero:pillars'
  | 'solution:overview'
  | 'solution:modules'
  | 'solution:roles'
  | 'implementation:header'
  | 'implementation:phases'
  | 'implementation:raci'
  | 'support:header'
  | 'support:tiers'
  | 'support:severities'
  | 'support:triage'
  | 'support:kb';

export type CustomBlockId = `custom-${string}`;
export type AnyBlockKey = BuiltInBlockKey | CustomBlockId;

export type AnyHeroBlockKey = HeroBlockKey | CustomBlockId;
export type AnySolutionBlockKey = SolutionBlockKey | CustomBlockId;
export type AnyImplementationBlockKey = ImplementationBlockKey | CustomBlockId;
export type AnySupportBlockKey = SupportBlockKey | CustomBlockId;

export function isCustomBlockId(key: string): key is CustomBlockId {
  return key.startsWith('custom-');
}

export function isCustomSectionId(key: string): key is CustomSectionId {
  return key.startsWith('sec-');
}

export function isBuiltInSectionKey(key: string): key is BuiltInSectionKey {
  return key === 'hero' || key === 'solution' || key === 'implementation' || key === 'support';
}

export type MediaPosition = 'right' | 'left' | 'bottom' | 'hidden';
export type SplitRatio = '50-50' | '58-42' | '42-58';
export type DrawerPlacement = 'right' | 'left' | 'floating';
export type SectionSurface = 'dark' | 'white' | 'tint';
export type BlockWidthSpan = 'full' | 'half';

export interface SectionLayoutSettings {
  name?: string;
  surface?: SectionSurface;
  visible: boolean;
  mediaPosition: MediaPosition;
  splitRatio: SplitRatio;
  gridCols: 1 | 2 | 3 | 4;
}

export interface LayoutConfig {
  containerWidth: 'compact' | 'default' | 'wide';
  density: 'compact' | 'default' | 'spacious';
  radius: 'sharp' | 'default' | 'soft';
  accent: 'cyan' | 'cobalt' | 'emerald' | 'slate';
  drawerPlacement: DrawerPlacement;
  sectionOrder: SectionKey[];
  sectionBlocks: Record<string, AnyBlockKey[]>;
  customSections: Record<string, SectionLayoutSettings>;
  blockWidths: Record<string, BlockWidthSpan>;
  hero: SectionLayoutSettings;
  solution: SectionLayoutSettings;
  implementation: SectionLayoutSettings;
  support: SectionLayoutSettings;
}

export const BUILT_IN_SECTION_NAMES: Record<BuiltInSectionKey, string> = {
  hero: 'Capa Inicial (Hero)',
  solution: '01 · Apresentação da Solução',
  implementation: '02 · Guia de Implantação',
  support: '03 · Suporte na Implantação',
};

export const BUILT_IN_SECTION_SURFACES: Record<BuiltInSectionKey, SectionSurface> = {
  hero: 'dark',
  solution: 'white',
  implementation: 'tint',
  support: 'white',
};

export const ALL_BUILT_IN_BLOCKS: BuiltInBlockKey[] = [
  'hero:split',
  'hero:pillars',
  'solution:overview',
  'solution:modules',
  'solution:roles',
  'implementation:header',
  'implementation:phases',
  'implementation:raci',
  'support:header',
  'support:tiers',
  'support:severities',
  'support:triage',
  'support:kb',
];

export const BUILT_IN_BLOCK_LABELS: Record<BuiltInBlockKey, string> = {
  'hero:split': 'Capa · Texto Principal e Imagem',
  'hero:pillars': 'Capa · Cartões de Pilares',
  'solution:overview': 'Solução · Visão Geral e Vídeo TDN',
  'solution:modules': 'Solução · Explorador de Módulos',
  'solution:roles': 'Solução · Papéis e Responsabilidades',
  'implementation:header': 'Implantação · Introdução e Foto',
  'implementation:phases': 'Implantação · Fases e Checklist',
  'implementation:raci': 'Implantação · Matriz RACI',
  'support:header': 'Suporte · Introdução e Foto',
  'support:tiers': 'Suporte · Camadas N1–N3',
  'support:severities': 'Suporte · Severidades e SLA',
  'support:triage': 'Suporte · Triagem e Chamado',
  'support:kb': 'Suporte · Base de Dúvidas',
};

export const DEFAULT_SECTION_BLOCKS: Record<BuiltInSectionKey, AnyBlockKey[]> = {
  hero: ['hero:split', 'hero:pillars'],
  solution: ['solution:overview', 'solution:modules', 'solution:roles'],
  implementation: ['implementation:header', 'implementation:phases', 'implementation:raci'],
  support: ['support:header', 'support:tiers', 'support:severities', 'support:triage', 'support:kb'],
};

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  containerWidth: 'default',
  density: 'default',
  radius: 'default',
  accent: 'cyan',
  drawerPlacement: 'right',
  sectionOrder: ['hero', 'solution', 'implementation', 'support'],
  sectionBlocks: {
    hero: [...DEFAULT_SECTION_BLOCKS.hero],
    solution: [...DEFAULT_SECTION_BLOCKS.solution],
    implementation: [...DEFAULT_SECTION_BLOCKS.implementation],
    support: [...DEFAULT_SECTION_BLOCKS.support],
  },
  customSections: {},
  blockWidths: {},
  hero: {
    name: BUILT_IN_SECTION_NAMES.hero,
    surface: 'dark',
    visible: true,
    mediaPosition: 'right',
    splitRatio: '50-50',
    gridCols: 4,
  },
  solution: {
    name: BUILT_IN_SECTION_NAMES.solution,
    surface: 'white',
    visible: true,
    mediaPosition: 'right',
    splitRatio: '50-50',
    gridCols: 4,
  },
  implementation: {
    name: BUILT_IN_SECTION_NAMES.implementation,
    surface: 'tint',
    visible: true,
    mediaPosition: 'right',
    splitRatio: '58-42',
    gridCols: 4,
  },
  support: {
    name: BUILT_IN_SECTION_NAMES.support,
    surface: 'white',
    visible: true,
    mediaPosition: 'right',
    splitRatio: '58-42',
    gridCols: 3,
  },
};

export function getSectionSettings(
  layout: LayoutConfig,
  sectionKey: SectionKey
): SectionLayoutSettings {
  if (isBuiltInSectionKey(sectionKey)) {
    const s = layout[sectionKey];
    return {
      ...DEFAULT_LAYOUT_CONFIG[sectionKey],
      ...s,
      name: s?.name ?? BUILT_IN_SECTION_NAMES[sectionKey],
      surface: s?.surface ?? BUILT_IN_SECTION_SURFACES[sectionKey],
    };
  }
  const custom = layout.customSections[sectionKey];
  return {
    name: custom?.name ?? 'Nova Seção',
    surface: custom?.surface ?? 'white',
    visible: custom?.visible ?? true,
    mediaPosition: custom?.mediaPosition ?? 'right',
    splitRatio: custom?.splitRatio ?? '50-50',
    gridCols: custom?.gridCols ?? 3,
  };
}

export function getSectionDisplayName(layout: LayoutConfig, sectionKey: SectionKey): string {
  const settings = getSectionSettings(layout, sectionKey);
  if (settings.name && settings.name.trim()) return settings.name;
  return isBuiltInSectionKey(sectionKey) ? BUILT_IN_SECTION_NAMES[sectionKey] : 'Seção Personalizada';
}

export function getSectionSurface(layout: LayoutConfig, sectionKey: SectionKey): SectionSurface {
  return getSectionSettings(layout, sectionKey).surface ?? 'white';
}

export function getSectionBlocks(layout: LayoutConfig, sectionKey: SectionKey): AnyBlockKey[] {
  return layout.sectionBlocks[sectionKey] ?? [];
}

export function updateSectionSettings(
  layout: LayoutConfig,
  sectionKey: SectionKey,
  next: SectionLayoutSettings
): LayoutConfig {
  if (isBuiltInSectionKey(sectionKey)) {
    return { ...layout, [sectionKey]: next };
  }
  return {
    ...layout,
    customSections: {
      ...layout.customSections,
      [sectionKey]: next,
    },
  };
}

export function updateSectionBlocks(
  layout: LayoutConfig,
  sectionKey: SectionKey,
  blocks: AnyBlockKey[]
): LayoutConfig {
  return {
    ...layout,
    sectionBlocks: {
      ...layout.sectionBlocks,
      [sectionKey]: blocks,
    },
  };
}

export function createCustomSectionInLayout(
  layout: LayoutConfig,
  name?: string,
  surface: SectionSurface = 'white',
  afterSection?: SectionKey
): { nextLayout: LayoutConfig; newSectionId: CustomSectionId } {
  const existingCustomCount = Object.keys(layout.customSections).length + 1;
  const newSectionId: CustomSectionId = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const sectionName = name?.trim() || `Seção Personalizada ${existingCustomCount}`;
  const settings: SectionLayoutSettings = {
    name: sectionName,
    surface,
    visible: true,
    mediaPosition: 'right',
    splitRatio: '50-50',
    gridCols: 3,
  };

  let nextOrder = [...layout.sectionOrder, newSectionId];
  if (afterSection) {
    const idx = layout.sectionOrder.indexOf(afterSection);
    if (idx !== -1) {
      nextOrder = [
        ...layout.sectionOrder.slice(0, idx + 1),
        newSectionId,
        ...layout.sectionOrder.slice(idx + 1),
      ];
    }
  }

  return {
    newSectionId,
    nextLayout: {
      ...layout,
      sectionOrder: nextOrder,
      customSections: {
        ...layout.customSections,
        [newSectionId]: settings,
      },
      sectionBlocks: {
        ...layout.sectionBlocks,
        [newSectionId]: [],
      },
    },
  };
}

export function moveBlockAcrossSectionsInLayout(
  layout: LayoutConfig,
  blockKey: AnyBlockKey,
  targetSection: SectionKey,
  targetIndex?: number
): LayoutConfig {
  const nextSectionBlocks: Record<string, AnyBlockKey[]> = {};
  for (const key of Object.keys(layout.sectionBlocks)) {
    nextSectionBlocks[key] = (layout.sectionBlocks[key] ?? []).filter((b) => b !== blockKey);
  }
  const currentTargetBlocks = nextSectionBlocks[targetSection] ?? [];
  const insertAt =
    typeof targetIndex === 'number'
      ? Math.max(0, Math.min(currentTargetBlocks.length, targetIndex))
      : currentTargetBlocks.length;
  const updatedTargetBlocks = [...currentTargetBlocks];
  updatedTargetBlocks.splice(insertAt, 0, blockKey);
  nextSectionBlocks[targetSection] = updatedTargetBlocks;

  const nextSectionOrder = layout.sectionOrder.includes(targetSection)
    ? layout.sectionOrder
    : [...layout.sectionOrder, targetSection];

  const targetSettings = getSectionSettings(layout, targetSection);
  const withVisible = updateSectionSettings(
    {
      ...layout,
      sectionOrder: nextSectionOrder,
      sectionBlocks: nextSectionBlocks,
    },
    targetSection,
    { ...targetSettings, visible: true }
  );
  return withVisible;
}

export function groupSectionBlocksInto(
  layout: LayoutConfig,
  sourceSection: SectionKey,
  targetSection: SectionKey,
  removeSourceAfter = true
): LayoutConfig {
  if (sourceSection === targetSection) return layout;
  const sourceBlocks = getSectionBlocks(layout, sourceSection);
  const targetBlocks = getSectionBlocks(layout, targetSection).filter(
    (b) => !sourceBlocks.includes(b)
  );
  const merged = [...targetBlocks, ...sourceBlocks];

  const nextSectionBlocks: Record<string, AnyBlockKey[]> = {
    ...layout.sectionBlocks,
    [sourceSection]: [],
    [targetSection]: merged,
  };

  let nextSectionOrder = layout.sectionOrder.includes(targetSection)
    ? [...layout.sectionOrder]
    : [...layout.sectionOrder, targetSection];

  let nextCustomSections = { ...layout.customSections };
  if (removeSourceAfter) {
    nextSectionOrder = nextSectionOrder.filter((k) => k !== sourceSection);
    if (isCustomSectionId(sourceSection)) {
      delete nextCustomSections[sourceSection];
      delete nextSectionBlocks[sourceSection];
    }
  }

  const targetSettings = getSectionSettings(layout, targetSection);
  return updateSectionSettings(
    {
      ...layout,
      sectionOrder: nextSectionOrder,
      sectionBlocks: nextSectionBlocks,
      customSections: nextCustomSections,
    },
    targetSection,
    { ...targetSettings, visible: true }
  );
}

const LEGACY_BLOCK_MAP: Record<string, BuiltInBlockKey> = {
  split: 'hero:split',
  pillars: 'hero:pillars',
  overview: 'solution:overview',
  modules: 'solution:modules',
  roles: 'solution:roles',
  phases: 'implementation:phases',
  raci: 'implementation:raci',
  tiers: 'support:tiers',
  severities: 'support:severities',
  triage: 'support:triage',
  kb: 'support:kb',
};

function sanitizeBlockArray(
  raw: unknown,
  legacySectionPrefix: BuiltInSectionKey | undefined,
  validCustomBlockIds: Set<string>
): AnyBlockKey[] {
  if (!Array.isArray(raw)) return [];
  const validSet = new Set<string>(ALL_BUILT_IN_BLOCKS);
  const out: AnyBlockKey[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    let normalized = item;
    if (item === 'header' && (legacySectionPrefix === 'implementation' || legacySectionPrefix === 'support')) {
      normalized = `${legacySectionPrefix}:header`;
    } else if (item in LEGACY_BLOCK_MAP) {
      normalized = LEGACY_BLOCK_MAP[item];
    }
    const isValidBuiltIn = validSet.has(normalized);
    const isValidCustom = isCustomBlockId(normalized) && validCustomBlockIds.has(normalized);
    if ((isValidBuiltIn || isValidCustom) && !out.includes(normalized as AnyBlockKey)) {
      out.push(normalized as AnyBlockKey);
    }
  }
  return out;
}

export function normalizeLayoutConfig(
  parsed: unknown,
  validCustomBlockIds: Set<string>
): LayoutConfig {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_LAYOUT_CONFIG;
  const raw = parsed as Partial<LayoutConfig> & {
    heroBlockOrder?: unknown;
    solutionBlockOrder?: unknown;
    implementationBlockOrder?: unknown;
    supportBlockOrder?: unknown;
  };

  const customSections: Record<string, SectionLayoutSettings> = {};
  if (raw.customSections && typeof raw.customSections === 'object') {
    for (const [k, v] of Object.entries(raw.customSections)) {
      if (isCustomSectionId(k) && v && typeof v === 'object') {
        customSections[k] = {
          name: typeof v.name === 'string' ? v.name : 'Seção Personalizada',
          surface: v.surface === 'dark' || v.surface === 'tint' ? v.surface : 'white',
          visible: typeof v.visible === 'boolean' ? v.visible : true,
          mediaPosition: v.mediaPosition ?? 'right',
          splitRatio: v.splitRatio ?? '50-50',
          gridCols: v.gridCols ?? 3,
        };
      }
    }
  }

  let sectionOrder: SectionKey[] = DEFAULT_LAYOUT_CONFIG.sectionOrder;
  if (Array.isArray(raw.sectionOrder)) {
    const valid: SectionKey[] = [];
    const candidateList =
      raw.sectionOrder.length === 3 &&
      !raw.sectionOrder.includes('hero') &&
      !('heroBlockOrder' in raw) &&
      !('sectionBlocks' in raw)
        ? (['hero', ...raw.sectionOrder] as unknown[])
        : raw.sectionOrder;

    for (const item of candidateList) {
      if (typeof item !== 'string') continue;
      if (
        (isBuiltInSectionKey(item) || (isCustomSectionId(item) && item in customSections)) &&
        !valid.includes(item as SectionKey)
      ) {
        valid.push(item as SectionKey);
      }
    }
    sectionOrder = valid;
  }

  const sectionBlocks: Record<string, AnyBlockKey[]> = {};
  if (raw.sectionBlocks && typeof raw.sectionBlocks === 'object') {
    const seen = new Set<string>();
    for (const [secKey, list] of Object.entries(raw.sectionBlocks)) {
      if (!isBuiltInSectionKey(secKey) && !(isCustomSectionId(secKey) && secKey in customSections)) {
        continue;
      }
      const cleaned = sanitizeBlockArray(
        list,
        isBuiltInSectionKey(secKey) ? secKey : undefined,
        validCustomBlockIds
      ).filter((blk) => {
        if (seen.has(blk)) return false;
        seen.add(blk);
        return true;
      });
      sectionBlocks[secKey] = cleaned;
    }
    for (const builtInSec of ['hero', 'solution', 'implementation', 'support'] as BuiltInSectionKey[]) {
      if (!(builtInSec in sectionBlocks)) {
        sectionBlocks[builtInSec] = [];
      }
    }
  } else {
    sectionBlocks.hero = Array.isArray(raw.heroBlockOrder)
      ? sanitizeBlockArray(raw.heroBlockOrder, 'hero', validCustomBlockIds)
      : [...DEFAULT_SECTION_BLOCKS.hero];
    sectionBlocks.solution = Array.isArray(raw.solutionBlockOrder)
      ? sanitizeBlockArray(raw.solutionBlockOrder, 'solution', validCustomBlockIds)
      : [...DEFAULT_SECTION_BLOCKS.solution];
    sectionBlocks.implementation = Array.isArray(raw.implementationBlockOrder)
      ? sanitizeBlockArray(raw.implementationBlockOrder, 'implementation', validCustomBlockIds)
      : [...DEFAULT_SECTION_BLOCKS.implementation];
    sectionBlocks.support = Array.isArray(raw.supportBlockOrder)
      ? sanitizeBlockArray(raw.supportBlockOrder, 'support', validCustomBlockIds)
      : [...DEFAULT_SECTION_BLOCKS.support];
  }

  const blockWidths: Record<string, BlockWidthSpan> = {};
  if (raw.blockWidths && typeof raw.blockWidths === 'object') {
    for (const [k, v] of Object.entries(raw.blockWidths)) {
      if (v === 'half' || v === 'full') blockWidths[k] = v;
    }
  }

  return {
    ...DEFAULT_LAYOUT_CONFIG,
    containerWidth: raw.containerWidth ?? DEFAULT_LAYOUT_CONFIG.containerWidth,
    density: raw.density ?? DEFAULT_LAYOUT_CONFIG.density,
    radius: raw.radius ?? DEFAULT_LAYOUT_CONFIG.radius,
    accent: raw.accent ?? DEFAULT_LAYOUT_CONFIG.accent,
    drawerPlacement: raw.drawerPlacement ?? DEFAULT_LAYOUT_CONFIG.drawerPlacement,
    sectionOrder,
    sectionBlocks,
    customSections,
    blockWidths,
    hero: { ...DEFAULT_LAYOUT_CONFIG.hero, ...(raw.hero ?? {}) },
    solution: { ...DEFAULT_LAYOUT_CONFIG.solution, ...(raw.solution ?? {}) },
    implementation: { ...DEFAULT_LAYOUT_CONFIG.implementation, ...(raw.implementation ?? {}) },
    support: { ...DEFAULT_LAYOUT_CONFIG.support, ...(raw.support ?? {}) },
  };
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export const CONTAINER_WIDTH_CLASSES: Record<LayoutConfig['containerWidth'], string> = {
  compact: 'max-w-[1080px]',
  default: 'max-w-[1280px]',
  wide: 'max-w-[1440px]',
};

export const SECTION_DENSITY_CLASSES: Record<LayoutConfig['density'], string> = {
  compact: 'py-10 lg:py-14',
  default: 'py-16 lg:py-24',
  spacious: 'py-20 lg:py-32',
};

export const CARD_RADIUS_CLASSES: Record<LayoutConfig['radius'], string> = {
  sharp: 'rounded-none',
  default: 'rounded-lg',
  soft: 'rounded-2xl',
};

export const CONTROL_RADIUS_CLASSES: Record<LayoutConfig['radius'], string> = {
  sharp: 'rounded-none',
  default: 'rounded-md',
  soft: 'rounded-xl',
};

export interface AccentTheme {
  label: string;
  swatchClass: string;
  text: string;
  textOnDark: string;
  primaryBtn: string;
  primaryBtnOnDark: string;
  barBg: string;
  borderHover: string;
  navHover: string;
  activeTabDark: string;
}

export const ACCENT_THEMES: Record<LayoutConfig['accent'], AccentTheme> = {
  cyan: {
    label: 'TOTVS Ciano',
    swatchClass: 'bg-[#0077A3]',
    text: 'text-[#0077A3]',
    textOnDark: 'text-[#38BDF8]',
    primaryBtn: 'bg-[#0077A3] hover:bg-[#005F82] text-white',
    primaryBtnOnDark: 'bg-[#00B4D8] hover:bg-[#38BDF8] text-[#0A1628]',
    barBg: 'bg-[#0099CC]',
    borderHover: 'hover:border-[#0099CC]',
    navHover: 'hover:text-[#0077A3] decoration-[#0099CC]',
    activeTabDark: 'bg-[#0077A3] border-[#38BDF8] text-white',
  },
  cobalt: {
    label: 'Azul Executivo',
    swatchClass: 'bg-blue-700',
    text: 'text-blue-700',
    textOnDark: 'text-blue-400',
    primaryBtn: 'bg-blue-700 hover:bg-blue-800 text-white',
    primaryBtnOnDark: 'bg-blue-500 hover:bg-blue-400 text-white',
    barBg: 'bg-blue-600',
    borderHover: 'hover:border-blue-600',
    navHover: 'hover:text-blue-700 decoration-blue-600',
    activeTabDark: 'bg-blue-700 border-blue-400 text-white',
  },
  emerald: {
    label: 'Verde Operacional',
    swatchClass: 'bg-emerald-700',
    text: 'text-emerald-700',
    textOnDark: 'text-emerald-400',
    primaryBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    primaryBtnOnDark: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
    barBg: 'bg-emerald-600',
    borderHover: 'hover:border-emerald-600',
    navHover: 'hover:text-emerald-700 decoration-emerald-600',
    activeTabDark: 'bg-emerald-700 border-emerald-400 text-white',
  },
  slate: {
    label: 'Grafite Neutro',
    swatchClass: 'bg-slate-700',
    text: 'text-slate-700',
    textOnDark: 'text-slate-300',
    primaryBtn: 'bg-slate-800 hover:bg-slate-900 text-white',
    primaryBtnOnDark: 'bg-slate-200 hover:bg-white text-slate-950',
    barBg: 'bg-slate-700',
    borderHover: 'hover:border-slate-600',
    navHover: 'hover:text-slate-900 decoration-slate-700',
    activeTabDark: 'bg-slate-700 border-slate-400 text-white',
  },
};

export function getSplitLayoutClasses(
  mediaPosition: MediaPosition,
  splitRatio: SplitRatio,
  hasMedia: boolean
): { textColClass: string; mediaColClass: string; showMedia: boolean } {
  if (!hasMedia || mediaPosition === 'hidden') {
    return {
      textColClass: 'lg:col-span-12',
      mediaColClass: 'hidden',
      showMedia: false,
    };
  }

  if (mediaPosition === 'bottom') {
    return {
      textColClass: 'lg:col-span-12',
      mediaColClass: 'lg:col-span-12',
      showMedia: true,
    };
  }

  const ratioMap: Record<SplitRatio, { text: string; media: string }> = {
    '50-50': { text: 'lg:col-span-6', media: 'lg:col-span-6' },
    '58-42': { text: 'lg:col-span-7', media: 'lg:col-span-5' },
    '42-58': { text: 'lg:col-span-5', media: 'lg:col-span-7' },
  };

  const cols = ratioMap[splitRatio];
  if (mediaPosition === 'left') {
    return {
      textColClass: `${cols.text} lg:order-2`,
      mediaColClass: `${cols.media} lg:order-1`,
      showMedia: true,
    };
  }

  return {
    textColClass: `${cols.text} lg:order-1`,
    mediaColClass: `${cols.media} lg:order-2`,
    showMedia: true,
  };
}

export function getResponsiveGridColsClass(cols: 1 | 2 | 3 | 4): string {
  switch (cols) {
    case 1:
      return 'grid-cols-1';
    case 2:
      return 'grid-cols-1 md:grid-cols-2';
    case 3:
      return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    case 4:
    default:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
  }
}
