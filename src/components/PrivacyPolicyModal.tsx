import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacidade-titulo"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface-pure)] text-[var(--ink)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <h2
              id="privacidade-titulo"
              className="font-display text-lg font-bold text-[var(--ink)]"
            >
              {isEn ? 'Privacy Policy' : 'Política de Privacidade'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={
              isEn ? 'Close privacy policy' : 'Fechar política de privacidade'
            }
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--ink-muted)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-[var(--ink-muted)]">
          {isEn ? (
            <>
              <p className="font-semibold text-[var(--ink)]">
                EXERCISE & ACTIVITY · Last updated: 2026
              </p>

              <p>
                The <strong className="text-[var(--ink)]">EXERCISE & ACTIVITY</strong>{' '}
                app was created for educational and entertainment purposes.
              </p>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Data collection</h3>
                <p className="mt-1">
                  This app{' '}
                  <strong className="text-[var(--ink)]">
                    does not collect, send to external servers, or share
                  </strong>{' '}
                  personal user data (such as name, email, location, photos, or contacts).
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">On-device storage</h3>
                <p className="mt-1">
                  Memory Game progress, Race Track points and accessories, and theme/language preferences are stored{' '}
                  <strong className="text-[var(--ink)]">only on your device</strong>. You can clear this data at any time by clearing the app data.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Ads & third parties</h3>
                <p className="mt-1">
                  The app does not require sign-up or login, displays no ads, and uses no tracking tools.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Children & families</h3>
                <p className="mt-1">
                  The app does not request personal information from children or adults.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Contact</h3>
                <p className="mt-1">
                  If you have any questions about this policy, please contact us using the support email shown on the Google Play Store app page.
                </p>
              </section>
            </>
          ) : (
            <>
              <p className="font-semibold text-[var(--ink)]">
                EXERCÍCIO E ATIVIDADE · Última atualização: 2026
              </p>

              <p>
                O aplicativo{' '}
                <strong className="text-[var(--ink)]">EXERCÍCIO E ATIVIDADE</strong>{' '}
                foi criado para fins educativos e de entretenimento.
              </p>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Coleta de dados</h3>
                <p className="mt-1">
                  Este aplicativo{' '}
                  <strong className="text-[var(--ink)]">
                    não coleta, não envia para servidores externos e não compartilha
                  </strong>{' '}
                  dados pessoais dos usuários (como nome, e-mail, localização, fotos ou contatos).
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Armazenamento no aparelho</h3>
                <p className="mt-1">
                  O progresso do Jogo da Memória, os pontos e acessórios da Pista de Corrida e a preferência de tema (claro ou escuro) ficam salvos{' '}
                  <strong className="text-[var(--ink)]">apenas no próprio dispositivo</strong>. Você pode apagar esses dados a qualquer momento limpando os dados do aplicativo.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Anúncios e terceiros</h3>
                <p className="mt-1">
                  O aplicativo não exige cadastro ou login, não exibe anúncios e não utiliza ferramentas de rastreamento.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Crianças e famílias</h3>
                <p className="mt-1">
                  O aplicativo não solicita informações pessoais de crianças nem de adultos.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-[var(--ink)]">Contato</h3>
                <p className="mt-1">
                  Em caso de dúvidas sobre esta política, entre em contato pelo e-mail de suporte exibido na página do aplicativo na Google Play Store.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="border-t border-[var(--line)] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            {isEn ? 'Got it' : 'Entendi'}
          </button>
        </div>
      </div>
    </div>
  );
}
