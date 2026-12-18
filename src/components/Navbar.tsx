import { Trash2 } from 'lucide-react';
import { GuideContent } from '../data/treGuideData';
import {
  ACCENT_THEMES,
  CONTAINER_WIDTH_CLASSES,
  LayoutConfig,
} from '../utils/layoutTheme';
import { EditableText } from './EditableText';

interface NavbarProps {
  navContent: GuideContent['nav'];
  onUpdateNav: (next: GuideContent['nav']) => void;
  editMode: boolean;
  layoutConfig: LayoutConfig;
}

export function Navbar({
  navContent,
  onUpdateNav,
  editMode,
  layoutConfig,
}: NavbarProps) {
  const containerClass = CONTAINER_WIDTH_CLASSES[layoutConfig.containerWidth];
  const accent = ACCENT_THEMES[layoutConfig.accent];

  const navItems: {
    key: keyof GuideContent['nav']['links'];
    href: string;
    placeholder: string;
    ariaLabel: string;
  }[] = [
    {
      key: 'apresentacao',
      href: '#apresentacao',
      placeholder: 'Link 1...',
      ariaLabel: 'Editar link Apresentação',
    },
    {
      key: 'implantacao',
      href: '#implantacao',
      placeholder: 'Link 2...',
      ariaLabel: 'Editar link Implantação',
    },
    {
      key: 'checklist',
      href: '#checklist',
      placeholder: 'Link 3...',
      ariaLabel: 'Editar link Checklist',
    },
    {
      key: 'suporte',
      href: '#suporte',
      placeholder: 'Link 4...',
      ariaLabel: 'Editar link Suporte',
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className={`${containerClass} mx-auto px-6 h-16 flex items-center justify-between gap-8`}>
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#topo"
          className="font-display text-lg font-extrabold tracking-tight text-[#0A1628] whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span className={`inline-block w-2.5 h-2.5 ${accent.barBg} rounded-[2px]`} aria-hidden="true" />
          <EditableText
            value={navContent.brand}
            onChange={(brand) => onUpdateNav({ ...navContent, brand })}
            editMode={editMode}
            insideInteractive
            ariaLabel="Editar nome da marca"
          />
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const val = navContent.links[item.key];
            if (!val.trim() && !editMode) return null;
            return (
              <div key={item.key} className="group/nav inline-flex items-center gap-1">
                <a
                  href={item.href}
                  className={`${accent.navHover} hover:underline underline-offset-8 decoration-2 transition-colors whitespace-nowrap shrink-0`}
                >
                  <EditableText
                    allowEmpty
                    placeholder={item.placeholder}
                    value={val}
                    onChange={(nextVal) =>
                      onUpdateNav({
                        ...navContent,
                        links: { ...navContent.links, [item.key]: nextVal },
                      })
                    }
                    editMode={editMode}
                    insideInteractive
                    ariaLabel={item.ariaLabel}
                  />
                </a>
                {val.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNav({
                        ...navContent,
                        links: { ...navContent.links, [item.key]: '' },
                      })
                    }
                    title={`Remover link ${val}`}
                    aria-label={`Remover link ${val}`}
                    className={`p-0.5 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                      editMode
                        ? 'opacity-100'
                        : 'opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
