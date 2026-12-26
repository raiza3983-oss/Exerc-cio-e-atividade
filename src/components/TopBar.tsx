import { Languages, Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export type Screen = 'home' | 'memory' | 'race' | 'abc';

interface TopBarProps {
  activeScreen: Screen;
  onGoHome: () => void;
  onOpenMemory: () => void;
  onOpenRace: () => void;
  onOpenAbc: () => void;
}

export function TopBar({
  activeScreen,
  onGoHome,
  onOpenMemory,
  onOpenRace,
  onOpenAbc,
}: TopBarProps) {
  const { temaAtual, alternarTema } = useTheme();
  const { lang, toggleLang } = useLanguage();
  const isDark = temaAtual === 'escuro';
  const isEn = lang === 'en';

  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm md:sticky md:top-0 md:z-30">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 md:h-16 md:gap-8">
        <button
          type="button"
          onClick={onGoHome}
          className="font-display min-w-0 truncate cursor-pointer text-left text-[13px] font-extrabold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)] min-[390px]:text-[15px] sm:shrink-0 sm:whitespace-nowrap sm:text-lg lg:text-xl"
        >
          {isEn ? 'EXERCISE & ACTIVITY' : 'EXERCÍCIO E ATIVIDADE'}
        </button>

        <nav
          aria-label={isEn ? 'Main navigation' : 'Navegação principal'}
          className="hidden items-center gap-7 md:flex"
        >
          <button
            type="button"
            onClick={onGoHome}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition-colors ${
              activeScreen === 'home'
                ? 'border-[var(--accent)] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'Home' : 'Início'}
          </button>
          <button
            type="button"
            onClick={onOpenMemory}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition-colors ${
              activeScreen === 'memory'
                ? 'border-[var(--accent)] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'Memory Game' : 'Jogo da Memória'}
          </button>
          <button
            type="button"
            onClick={onOpenRace}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition-colors ${
              activeScreen === 'race'
                ? 'border-[var(--accent)] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'Race Track' : 'Pista de Corrida'}
          </button>
          <button
            type="button"
            onClick={onOpenAbc}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition-colors ${
              activeScreen === 'abc'
                ? 'border-[var(--accent)] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'ABC&Number' : 'ABC&Número'}
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={
              isEn ? 'Mudar idioma para Português' : 'Switch language to English'
            }
            title={
              isEn
                ? 'English (EN) — Switch to Portuguese'
                : 'Português (PT) — Mudar para inglês'
            }
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-soft)] px-2.5 text-xs font-bold text-[var(--ink)] transition-colors hover:opacity-90 sm:px-3"
          >
            <Languages className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>{isEn ? 'EN' : 'PT'}</span>
          </button>
          <button
            type="button"
            onClick={alternarTema}
            aria-label={
              isEn
                ? isDark
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
                : isDark
                ? 'Ativar tema claro'
                : 'Ativar tema escuro'
            }
            title={
              isEn
                ? isDark
                  ? 'Light theme'
                  : 'Dark theme'
                : isDark
                ? 'Tema claro'
                : 'Tema escuro'
            }
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--ink)] transition-colors hover:opacity-90"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={activeScreen === 'home' ? onOpenMemory : onGoHome}
            className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] md:inline-flex"
          >
            {isEn
              ? activeScreen === 'home'
                ? 'Play now'
                : 'Back to home'
              : activeScreen === 'home'
              ? 'Jogar agora'
              : 'Voltar ao início'}
          </button>
        </div>
      </div>
    </header>
  );
}
