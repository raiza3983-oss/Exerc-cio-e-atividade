import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--accent-soft)]"
        >
          <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          {isEn ? 'Install app' : 'Instalar app'}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--accent-soft)]"
        >
          <Smartphone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          {isEn ? 'Add to phone' : 'Adicionar ao celular'}
        </button>
      )}

      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0a1b12]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-[var(--surface-pure)] p-6 pb-8 shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:rounded-3xl sm:pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[var(--line)] sm:hidden"
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="pwa-guide-title"
                  className="font-display text-xl font-extrabold text-[var(--ink)]"
                >
                  {isEn ? 'Use as an app on your phone' : 'Usar como app no celular'}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  {isEn
                    ? 'Add it to your home screen to launch full screen.'
                    : 'Adicione à tela inicial para abrir em tela cheia.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={isEn ? 'Close instructions' : 'Fechar instruções'}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--ink)] transition-colors hover:bg-[var(--line)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 rounded-2xl bg-[var(--surface)] p-4 text-sm text-[var(--ink)]">
              {isIOS ? (
                isEn ? (
                  <>
                    <p>
                      <strong>1.</strong> Tap the <strong>Share</strong> button in
                      the Safari toolbar.
                    </p>
                    <p>
                      <strong>2.</strong> Scroll down and tap{' '}
                      <strong>Add to Home Screen</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>1.</strong> Toque no botão{' '}
                      <strong>Compartilhar</strong> na barra do Safari.
                    </p>
                    <p>
                      <strong>2.</strong> Role para baixo e toque em{' '}
                      <strong>Adicionar à Tela de Início</strong>.
                    </p>
                  </>
                )
              ) : isEn ? (
                <>
                  <p>
                    <strong>On Android (Chrome):</strong> tap the{' '}
                    <strong>⋮</strong> menu and choose{' '}
                    <strong>Install app</strong> or{' '}
                    <strong>Add to Home screen</strong>.
                  </p>
                  <p>
                    <strong>On iPhone (Safari):</strong> tap{' '}
                    <strong>Share</strong> and then{' '}
                    <strong>Add to Home Screen</strong>.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>No Android (Chrome):</strong> toque no menu{' '}
                    <strong>⋮</strong> e escolha{' '}
                    <strong>Instalar aplicativo</strong> ou{' '}
                    <strong>Adicionar à tela inicial</strong>.
                  </p>
                  <p>
                    <strong>No iPhone (Safari):</strong> toque em{' '}
                    <strong>Compartilhar</strong> e depois em{' '}
                    <strong>Adicionar à Tela de Início</strong>.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[46px] w-full cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {isEn ? 'Got it' : 'Entendi'}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
