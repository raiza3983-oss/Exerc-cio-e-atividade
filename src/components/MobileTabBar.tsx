import { Flag, Home, Puzzle, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Screen } from './TopBar';

interface MobileTabBarProps {
  activeScreen: Screen;
  onGoHome: () => void;
  onOpenMemory: () => void;
  onOpenRace: () => void;
  onOpenAbc: () => void;
}

export function MobileTabBar({
  activeScreen,
  onGoHome,
  onOpenMemory,
  onOpenRace,
  onOpenAbc,
}: MobileTabBarProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const items: Array<{
    id: Screen;
    label: string;
    onClick: () => void;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: isEn ? 'Home' : 'Início', onClick: onGoHome, Icon: Home },
    { id: 'memory', label: isEn ? 'Memory' : 'Memória', onClick: onOpenMemory, Icon: Puzzle },
    { id: 'race', label: isEn ? 'Race' : 'Corrida', onClick: onOpenRace, Icon: Flag },
    { id: 'abc', label: isEn ? 'ABC&#' : 'ABC&Nº', onClick: onOpenAbc, Icon: Search },
  ];

  return (
    <nav
      aria-label={isEn ? 'Mobile bottom navigation' : 'Navegação inferior móvel'}
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {items.map(({ id, label, onClick, Icon }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={onClick}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon
                className="h-5 w-5"
                strokeWidth={isActive ? 2.5 : 2}
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold leading-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
