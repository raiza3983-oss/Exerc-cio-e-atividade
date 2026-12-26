import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flag,
  Puzzle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { AbcNumberSave } from '../game/abcNumberData';
import { CATEGORIES, CategoryId } from '../game/categories';
import { ProgressMap } from '../game/progress';
import { RaceSave } from '../game/raceData';
import { CATEGORY_TRANSLATIONS } from '../i18n/translations';
import heroImg from '../assets/images/hero_games_equipment_1797815010711.jpg';
import memoryImg from '../assets/images/card_memory_game_1797808187731.jpg';
import raceImg from '../assets/images/card_running_track_1797815111630.jpg';
import abcNumberImg from '../assets/images/card_abc_number_clean_1798278879139.jpg';
import { PWAInstallButton } from './PWAInstallButton';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

const HERO_IMG = heroImg;
const MEMORY_IMG = memoryImg;
const RACE_IMG = raceImg;
const ABC_NUMBER_IMG = abcNumberImg;

interface HomeViewProps {
  progress: ProgressMap;
  raceSave: RaceSave;
  abcSave: AbcNumberSave;
  onStartMemory: (category?: CategoryId) => void;
  onStartRace: () => void;
  onStartAbc: () => void;
}

function ImageWithFallback({
  src,
  alt,
  className,
  fallbackLabel,
  fallbackIcon,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  fallbackIcon: 'puzzle' | 'flag' | 'abc';
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#e5f4e8] to-[#f7f2dc] text-[var(--accent)] ${className ?? ''}`}
        role="img"
        aria-label={alt}
      >
        {fallbackIcon === 'puzzle' ? (
          <Puzzle className="h-12 w-12" strokeWidth={1.75} />
        ) : fallbackIcon === 'abc' ? (
          <Search className="h-12 w-12" strokeWidth={1.75} />
        ) : (
          <Flag className="h-12 w-12" strokeWidth={1.75} />
        )}
        <span className="font-display text-lg font-bold text-[var(--ink)]">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HomeView({
  progress,
  raceSave,
  abcSave,
  onStartMemory,
  onStartRace,
  onStartAbc,
}: HomeViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const catText = CATEGORY_TRANSLATIONS[lang];
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const completedCount = CATEGORIES.filter((c) => progress[c.id]?.completions).length;
  const totalWins = CATEGORIES.reduce(
    (sum, c) => sum + (progress[c.id]?.completions ?? 0),
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-12">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-3 text-sm font-semibold text-[var(--accent)]">
            {isEn
              ? 'Educational games · English & Portuguese'
              : 'Jogos educativos · Português e Inglês'}
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.4rem]">
            {isEn ? 'Learn through play!' : 'Aprender brincando!'}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
            {isEn
              ? 'Visual activities to train memory and recognize letters, numbers, symbols, and nature elements at your own pace.'
              : 'Atividades visuais para exercitar a memória, reconhecer letras, números, símbolos e elementos da natureza no seu próprio ritmo.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
            <button
              type="button"
              onClick={() => onStartMemory()}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] sm:px-6 sm:text-base"
            >
              {isEn ? 'Play memory' : 'Jogar memória'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onStartRace}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)] sm:text-base"
            >
              {isEn ? 'Play race' : 'Jogar corrida'}
            </button>
            <button
              type="button"
              onClick={onStartAbc}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)] sm:text-base"
            >
              {isEn ? 'ABC&Number' : 'ABC&Número'}
            </button>
            <PWAInstallButton />
          </div>
          <p className="mt-6 text-sm text-[var(--ink-muted)] tabular-nums">
            {isEn ? '5 illustrated categories' : '5 categorias ilustradas'}
            <span aria-hidden="true" className="mx-2 text-[var(--line)]">
              ·
            </span>
            {isEn ? '6 pairs per round' : '6 pares por partida'}
            <span aria-hidden="true" className="mx-2 text-[var(--line)]">
              ·
            </span>
            {isEn ? 'No rushed timer' : 'Sem cronômetro apressado'}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-3xl bg-[var(--surface-pure)] shadow-[0_14px_38px_rgba(22,59,41,0.09)]">
            <ImageWithFallback
              src={HERO_IMG}
              alt={
                isEn
                  ? 'Memory Game cards (flower, tree, plant, and rose) next to sneakers, a gold medal, a green cap, a stopwatch, checkered flag, and runners.'
                  : 'Cartas do Jogo da Memória (flor, árvore, planta e rosa) ao lado de tênis, medalha dourada, boné verde, cronômetro, bandeira quadriculada e corredores.'
              }
              fallbackLabel={
                isEn ? 'EXERCISE & ACTIVITY' : 'EXERCÍCIO E ATIVIDADE'
              }
              fallbackIcon="puzzle"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="atividades-titulo" className="mt-14 md:mt-18">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="atividades-titulo"
              className="font-display text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl"
            >
              {isEn ? 'Choose an activity' : 'Escolha uma atividade'}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {isEn
                ? 'Pick a game to start right away.'
                : 'Selecione um jogo para começar agora mesmo.'}
            </p>
          </div>
          <p className="text-sm font-medium text-[var(--ink-muted)] tabular-nums">
            {isEn
              ? `${completedCount} of ${CATEGORIES.length} categories completed`
              : `${completedCount} de ${CATEGORIES.length} categorias concluídas`}
            {totalWins > 0
              ? isEn
                ? ` · ${totalWins} ${totalWins === 1 ? 'win' : 'wins'}`
                : ` · ${totalWins} ${totalWins === 1 ? 'vitória' : 'vitórias'}`
              : ''}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-3">
          <article className="flex flex-col overflow-hidden rounded-3xl bg-[var(--surface-pure)] shadow-[0_10px_28px_rgba(22,59,41,0.07)] transition-transform duration-200 hover:-translate-y-1">
            <div className="overflow-hidden bg-[var(--accent-soft)]">
              <ImageWithFallback
                src={MEMORY_IMG}
                alt={
                  isEn
                    ? 'Illustrated square cards showing flower, tree, sprout, and sun.'
                    : 'Cartas quadradas ilustradas com flor, árvore, broto e sol.'
                }
                fallbackLabel={isEn ? 'Memory Game' : 'Jogo da Memória'}
                fallbackIcon="puzzle"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold text-[var(--accent)]">
                {isEn
                  ? 'Available now · 5 categories'
                  : 'Disponível agora · 5 categorias'}
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[var(--ink)]">
                {isEn ? 'Memory Game' : 'Jogo da Memória'}
              </h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-[var(--ink-muted)]">
                {isEn
                  ? 'Observe the pictures and match six pairs in each category, with optional read-aloud audio.'
                  : 'Observe as imagens e encontre os seis pares iguais em cada categoria, com leitura em voz alta opcional.'}
              </p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onStartMemory()}
                  className="cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {isEn ? 'Play now' : 'Jogar agora'}
                </button>
                <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                  {isEn
                    ? `${completedCount}/${CATEGORIES.length} complete`
                    : `${completedCount}/${CATEGORIES.length} completas`}
                </span>
              </div>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-3xl bg-[var(--surface-pure)] shadow-[0_10px_28px_rgba(22,59,41,0.07)] transition-transform duration-200 hover:-translate-y-1">
            <div className="overflow-hidden bg-[var(--gold-soft)]">
              <ImageWithFallback
                src={RACE_IMG}
                alt={
                  isEn
                    ? 'Runners racing on the stadium track with green stands and checkered finish flags.'
                    : 'Corredoras em movimento na pista de corrida do estádio com arquibancadas verdes e bandeiras quadriculadas na chegada.'
                }
                fallbackLabel={isEn ? 'Race Track' : 'Pista de Corrida'}
                fallbackIcon="flag"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold text-[var(--accent)]">
                {isEn
                  ? 'Available now · 20 m sprint'
                  : 'Disponível agora · Desafio de 20 m'}
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[var(--ink)]">
                {isEn ? 'Race Track' : 'Pista de Corrida'}
              </h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-[var(--ink-muted)]">
                {isEn
                  ? 'Pick your runner, race on three track surfaces, boost with sprint at the right moment, and unlock accessories.'
                  : 'Escolha seu competidor, acelere em três tipos de pista, use o sprint no momento certo e troque seus pontos por acessórios.'}
              </p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onStartRace}
                  className="cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {isEn ? 'Play now' : 'Jogar agora'}
                </button>
                <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                  {isEn
                    ? `${raceSave.points} pts · ${raceSave.owned.length}/10 items`
                    : `${raceSave.points} pts · ${raceSave.owned.length}/10 itens`}
                </span>
              </div>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-3xl bg-[var(--surface-pure)] shadow-[0_10px_28px_rgba(22,59,41,0.07)] transition-transform duration-200 hover:-translate-y-1">
            <div className="overflow-hidden bg-[#edf6ee]">
              <ImageWithFallback
                src={ABC_NUMBER_IMG}
                alt={
                  isEn
                    ? 'Illustrated wooden tiles pairing letters and numbers: A-1, B-2, C-3, D-4, E-5, and F-6.'
                    : 'Blocos de madeira ilustrados combinando letras e números: A-1, B-2, C-3, D-4, E-5 e F-6.'
                }
                fallbackLabel={isEn ? 'FIND ABC&NUMBER' : 'ENCONTRE ABC&NÚMERO'}
                fallbackIcon="abc"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold text-[var(--accent)]">
                {isEn
                  ? 'New · A-1 through Z-26'
                  : 'Novo · De A-1 até Z-26'}
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[var(--ink)]">
                {isEn ? 'FIND ABC&NUMBER' : 'ENCONTRE ABC&NÚMERO'}
              </h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-[var(--ink-muted)]">
                {isEn
                  ? 'Find all 26 letters paired with their exact position number in order or random challenge.'
                  : 'Encontre todas as 26 letras acompanhadas da sua numeração em ordem ou no desafio aleatório.'}
              </p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onStartAbc}
                  className="cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {isEn ? 'Play now' : 'Jogar agora'}
                </button>
                <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                  {abcSave.bestTimeOrder !== null
                    ? isEn
                      ? `Best: ${abcSave.bestTimeOrder}s`
                      : `Recorde: ${abcSave.bestTimeOrder}s`
                    : isEn
                    ? '26 pairs'
                    : '26 pares'}
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="categorias-atalho" className="mt-14 md:mt-16">
        <h2
          id="categorias-atalho"
          className="font-display text-xl font-bold text-[var(--ink)] sm:text-2xl"
        >
          {isEn ? 'Memory Game Categories' : 'Categorias do Jogo da Memória'}
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {isEn
            ? 'Tap a category to open the board directly.'
            : 'Toque em uma categoria para abrir o tabuleiro diretamente nela.'}
        </p>

        <div className="mt-5 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {CATEGORIES.map((cat) => {
            const record = progress[cat.id];
            const localized = catText[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onStartMemory(cat.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[var(--surface-pure)]/65 sm:px-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold text-[var(--ink)]">
                      {localized.label}
                    </span>
                    {record?.completions ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[var(--accent)]"
                        aria-label={
                          isEn ? 'Category completed' : 'Categoria concluída'
                        }
                      />
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--ink-muted)]">
                    {localized.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="hidden text-sm font-medium text-[var(--ink-muted)] tabular-nums sm:inline">
                    {record
                      ? isEn
                        ? `Best: ${record.bestMoves} moves`
                        : `Recorde: ${record.bestMoves} jogadas`
                      : isEn
                      ? '6 pairs'
                      : '6 pares'}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[var(--line)] pt-6 text-center text-sm text-[var(--ink-muted)] sm:flex-row sm:text-left">
        <p>
          {isEn
            ? 'EXERCISE & ACTIVITY · Ad-free educational games'
            : 'EXERCÍCIO E ATIVIDADE · Jogos educativos sem anúncios'}
        </p>
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-[var(--accent)] underline-offset-4 transition-colors hover:bg-[var(--accent-soft)] hover:underline"
        >
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          {isEn ? 'Privacy Policy' : 'Política de Privacidade'}
        </button>
      </footer>

      <PrivacyPolicyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
