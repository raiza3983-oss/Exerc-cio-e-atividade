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
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/92 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-left text-lg font-extrabold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-xl"
        >
          Exercício com atividade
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

        <button
          type="button"
          onClick={activeScreen === 'home' ? onOpenMemory : onGoHome}
          className="shrink-0 cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          {activeScreen === 'home' ? 'Jogar agora' : 'Voltar ao início'}
        </button>
      </div>
    </header>
  );
}
