import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export type Screen = 'home' | 'memory' | 'race';

interface TopBarProps {
  activeScreen: Screen;
  onGoHome: () => void;
  onOpenMemory: () => void;
  onOpenRace: () => void;
}

export function TopBar({
  activeScreen,
  onGoHome,
  onOpenMemory,
  onOpenRace,
}: TopBarProps) {
  const { temaAtual, alternarTema } = useTheme();
  const isDark = temaAtual === 'escuro';

  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm md:sticky md:top-0 md:z-30">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
        <button
          type="button"
          onClick={onGoHome}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-left text-[15px] font-extrabold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-lg lg:text-xl"
        >
          EXERCÍCIO E ATIVIDADE
        </button>

        <nav
          aria-label="Navegação principal"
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
            Início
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
            Jogo da Memória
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
            Pista de Corrida
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={alternarTema}
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={isDark ? 'Tema claro' : 'Tema escuro'}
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
            {activeScreen === 'home' ? 'Jogar agora' : 'Voltar ao início'}
          </button>
        </div>
      </div>
    </header>
  );
}
