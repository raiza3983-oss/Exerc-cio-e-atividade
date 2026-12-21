import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

export type AppTheme = 'claro' | 'escuro';

interface ThemeContextValue {
  temaAtual: AppTheme;
  alternarTema: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const THEME_STORAGE_KEY = 'exercicio_com_atividade_tema_v1';

function getInitialTheme(): AppTheme {
  if (typeof window === 'undefined') return 'claro';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'escuro' || saved === 'claro') return saved;
  } catch {
    // Ignore storage read errors.
  }
  return 'claro';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [temaAtual, setTemaAtual] = useState<AppTheme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (temaAtual === 'escuro') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        temaAtual === 'escuro' ? '#112119' : '#1f7a4c'
      );
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, temaAtual);
    } catch {
      // Ignore storage write errors.
    }
  }, [temaAtual]);

  const alternarTema = () => {
    setTemaAtual((prev) => (prev === 'claro' ? 'escuro' : 'claro'));
  };

  return (
    <ThemeContext.Provider value={{ temaAtual, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme precisa ser usado dentro de ThemeProvider.');
  }
  return ctx;
}
