import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  MessageSquare,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CardIllustration } from '../game/CardIllustration';
import { CATEGORIES, CATEGORY_MAP, CategoryId } from '../game/categories';
import { ProgressMap } from '../game/progress';
import {
  cancelSpeech,
  playFlipSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  speakText,
} from '../game/sound';
import { CATEGORY_TRANSLATIONS } from '../i18n/translations';

interface DeckCard {
  uid: string;
  pairId: number;
  label: string;
  type: string;
}

type FeedbackTone = 'neutral' | 'success' | 'retry' | 'victory';

interface MemoryGameViewProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  progress: ProgressMap;
  onRecordWin: (category: CategoryId, moves: number) => void;
  onGoHome: () => void;
}

function buildShuffledDeck(categoryId: CategoryId): DeckCard[] {
  const category = CATEGORY_MAP[categoryId];
  const deck: DeckCard[] = [];
  category.items.forEach((item, index) => {
    for (let copy = 0; copy < 2; copy++) {
      deck.push({
        uid: `${categoryId}-${index}-${copy}`,
        pairId: index,
        label: item.label,
        type: item.type,
      });
    }
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const CONFETTI_COLORS = ['#1f7a4c', '#d9a734', '#d95b79', '#4a90c2', '#64b277'];

export function MemoryGameView({
  selectedCategory,
  onSelectCategory,
  progress,
  onRecordWin,
  onGoHome,
}: MemoryGameViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const catText = CATEGORY_TRANSLATIONS[lang];
  const [deck, setDeck] = useState<DeckCard[]>(() =>
    buildShuffledDeck(selectedCategory)
  );
  const [dealSeed, setDealSeed] = useState(0);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedUids, setMatchedUids] = useState<string[]>([]);
  const [mismatchUids, setMismatchUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [feedbackKey, setFeedbackKey] = useState<{
    kind: 'start' | 'match' | 'retry' | 'victory';
    tone: FeedbackTone;
  }>({
    kind: 'start',
    tone: 'neutral',
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const timeoutRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const resetBoard = useCallback(
    (categoryId: CategoryId) => {
      clearPendingTimeout();
      cancelSpeech();
      setDeck(buildShuffledDeck(categoryId));
      setDealSeed((prev) => prev + 1);
      setFlippedUids([]);
      setMatchedUids([]);
      setMismatchUids([]);
      setMoves(0);
      setIsLocked(false);
      setHasWon(false);
      setIsNewRecord(false);
      setElapsedSeconds(0);
      setHasStarted(false);
      startedAtRef.current = null;
      setFeedbackKey({ kind: 'start', tone: 'neutral' });
    },
    [clearPendingTimeout]
  );

  useEffect(() => {
    resetBoard(selectedCategory);
  }, [selectedCategory, resetBoard]);

  useEffect(() => {
    return () => {
      clearPendingTimeout();
      cancelSpeech();
    };
  }, [clearPendingTimeout]);

  const activeMeta = CATEGORY_MAP[selectedCategory];
  const pairsFound = matchedUids.length / 2;
  const currentRecord = progress[selectedCategory]?.bestMoves;

  const nextCategoryId = useMemo(() => {
    const idx = CATEGORIES.findIndex((c) => c.id === selectedCategory);
    return CATEGORIES[(idx + 1) % CATEGORIES.length].id;
  }, [selectedCategory]);

  const handleCardClick = (card: DeckCard) => {
    if (
      isLocked ||
      hasWon ||
      flippedUids.includes(card.uid) ||
      matchedUids.includes(card.uid)
    ) {
      return;
    }

    if (!hasStarted) {
      setHasStarted(true);
      startedAtRef.current = Date.now();
    }

    const cardDisplayLabel =
      catText[selectedCategory]?.items[card.type] ?? card.label;

    if (soundEnabled) playFlipSound();
    if (speechEnabled) speakText(cardDisplayLabel, lang);

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
    if (!firstCard) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (firstCard.pairId === card.pairId) {
      const nextMatched = [...matchedUids, firstCard.uid, card.uid];
      setMatchedUids(nextMatched);
      setFlippedUids([]);

      if (nextMatched.length === deck.length) {
        const prevBest = progress[selectedCategory]?.bestMoves;
        const beatBest = prevBest !== undefined && nextMoves < prevBest;
        setIsNewRecord(beatBest);
        setHasWon(true);
        if (startedAtRef.current) {
          setElapsedSeconds(
            Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
          );
        }
        onRecordWin(selectedCategory, nextMoves);
        setFeedbackKey({ kind: 'victory', tone: 'victory' });
        if (soundEnabled) playVictorySound();
      } else {
        setFeedbackKey({ kind: 'match', tone: 'success' });
        if (soundEnabled) playMatchSound();
      }
    } else {
      setIsLocked(true);
      setMismatchUids([firstCard.uid, card.uid]);
      setFeedbackKey({ kind: 'retry', tone: 'retry' });
      if (soundEnabled) playMismatchSound();

      timeoutRef.current = window.setTimeout(() => {
        setFlippedUids([]);
        setMismatchUids([]);
        setIsLocked(false);
        timeoutRef.current = null;
      }, 900);
    }
  };

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${6 + (i * 5.2) % 88}%`,
      delay: `${(i % 6) * 0.08}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      driftX: `${((i % 5) - 2) * 18}px`,
      spin: `${(i % 2 === 0 ? 1 : -1) * (180 + i * 18)}deg`,
    }));
  }, []);

  const feedbackText =
    feedbackKey.kind === 'victory'
      ? isEn
        ? 'Congratulations! You found all pairs!'
        : 'Parabéns! Você encontrou todos os pares!'
      : feedbackKey.kind === 'match'
      ? isEn
        ? 'Great job! You found a pair!'
        : 'Muito bem! Você encontrou um par!'
      : feedbackKey.kind === 'retry'
      ? isEn
        ? 'Almost! Try again.'
        : 'Quase! Tente novamente.'
      : isEn
      ? 'Find the matching pairs!'
      : 'Encontre os pares iguais!';

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 md:pt-10">
      <div className="rounded-3xl bg-[var(--surface)] px-4 py-6 shadow-[0_12px_34px_rgba(22,59,41,0.08)] sm:px-8 sm:py-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {isEn ? 'Memory Game' : 'Jogo da Memória'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)] sm:text-base">
            {isEn
              ? 'Choose a category and match all six pairs.'
              : 'Escolha uma categoria e encontre os seis pares iguais.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={isEn ? 'Game categories' : 'Categorias do jogo'}
          className="mt-6 flex flex-wrap justify-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const isActive = category.id === selectedCategory;
            const isCompleted = Boolean(progress[category.id]?.completions);
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-pure)] text-[var(--ink)] ring-1 ring-[var(--line)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                {catText[category.id].label}
                {isCompleted ? (
                  <Check
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-white' : 'text-[var(--accent)]'
                    }`}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-y border-[var(--line)] py-3.5 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm font-semibold text-[var(--ink)] tabular-nums">
            <span>
              {isEn ? 'Moves:' : 'Jogadas:'}{' '}
              <strong className="font-bold">{moves}</strong>
            </span>
            <span aria-hidden="true" className="text-[var(--line)]">
              ·
            </span>
            <span>
              {isEn ? 'Pairs:' : 'Pares:'}{' '}
              <strong className="font-bold">
                {isEn
                  ? `${pairsFound} of ${activeMeta.items.length}`
                  : `${pairsFound} de ${activeMeta.items.length}`}
              </strong>
            </span>
            {currentRecord !== undefined ? (
              <>
                <span aria-hidden="true" className="text-[var(--line)]">
                  ·
                </span>
                <span className="text-[var(--ink-muted)]">
                  {isEn ? 'Best:' : 'Recorde:'}{' '}
                  <strong className="text-[var(--ink)]">{currentRecord}</strong>
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-pressed={soundEnabled}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                soundEnabled
                  ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                  : 'bg-[var(--surface-pure)] text-[var(--ink-muted)] ring-1 ring-[var(--line)]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isEn
                ? soundEnabled
                  ? 'Sound on'
                  : 'Sound off'
                : soundEnabled
                ? 'Som ligado'
                : 'Som desligado'}
            </button>

            <button
              type="button"
              onClick={() => {
                setSpeechEnabled((v) => {
                  const next = !v;
                  if (!next) cancelSpeech();
                  return next;
                });
              }}
              aria-pressed={speechEnabled}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                speechEnabled
                  ? 'bg-[var(--gold-soft)] text-[var(--ink)]'
                  : 'bg-[var(--surface-pure)] text-[var(--ink-muted)] ring-1 ring-[var(--line)]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {isEn
                ? speechEnabled
                  ? 'Speech on'
                  : 'Read card'
                : speechEnabled
                ? 'Fala ligada'
                : 'Ler carta'}
            </button>
          </div>
        </div>

        <div
          aria-live="polite"
          className={`mt-4 flex min-h-[2rem] items-center justify-center gap-2 text-center text-sm font-semibold sm:text-base ${
            feedbackKey.tone === 'success' || feedbackKey.tone === 'victory'
              ? 'text-[var(--accent)]'
              : feedbackKey.tone === 'retry'
              ? 'text-[var(--rose)]'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          {feedbackKey.tone === 'victory' ? (
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : feedbackKey.tone === 'success' ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
          <span>{feedbackText}</span>
        </div>

        <div
          key={`${selectedCategory}-${dealSeed}`}
          className="mx-auto mt-5 grid max-w-[640px] grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          {deck.map((card, index) => {
            const isMatched = matchedUids.includes(card.uid);
            const isFlipped = flippedUids.includes(card.uid) || isMatched;
            const isMismatch = mismatchUids.includes(card.uid);
            const displayLabel =
              catText[selectedCategory]?.items[card.type] ?? card.label;

            return (
              <div
                key={card.uid}
                className="memory-card-perspective animate-card-deal aspect-[5/6]"
                style={{ animationDelay: `${index * 22}ms` }}
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(card)}
                  disabled={isMatched}
                  aria-label={
                    isMatched
                      ? isEn
                        ? `${displayLabel} — pair matched`
                        : `${displayLabel} — par encontrado`
                      : isFlipped
                      ? isEn
                        ? `${displayLabel} — card open`
                        : `${displayLabel} — carta aberta`
                      : isEn
                      ? `Closed card ${index + 1}`
                      : `Carta fechada ${index + 1}`
                  }
                  className="group relative h-full w-full cursor-pointer disabled:cursor-default"
                >
                  <div
                    className={`memory-card-inner ${
                      isFlipped ? 'is-flipped' : ''
                    } ${isMatched ? 'animate-match-pop' : ''} ${
                      isMismatch ? 'animate-mismatch-shake' : ''
                    }`}
                  >
                    <div className="memory-card-face flex flex-col items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br from-[#2d8e59] to-[#17613b] shadow-[0_6px_16px_rgba(22,59,41,0.16)] transition-transform duration-150 group-hover:scale-[1.03]">
                      <div className="flex h-[calc(100%-16px)] w-[calc(100%-16px)] items-center justify-center rounded-xl border border-white/40">
                        <span
                          aria-hidden="true"
                          className="font-display text-3xl font-bold text-white/95 sm:text-4xl"
                        >
                          ✦
                        </span>
                      </div>
                    </div>

                    <div
                      className={`memory-card-face memory-card-front flex flex-col items-center justify-between overflow-hidden rounded-2xl border-2 bg-white p-1.5 shadow-[0_6px_18px_rgba(22,59,41,0.12)] sm:p-2 ${
                        isMatched
                          ? 'border-[var(--accent)] opacity-90'
                          : isMismatch
                          ? 'border-[var(--rose)]'
                          : 'border-[#d6e4d8]'
                      }`}
                    >
                      {isMatched ? (
                        <span
                          aria-hidden="true"
                          className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-white"
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : null}
                      <div className="min-h-0 flex-1 w-full">
                        <CardIllustration
                          type={card.type}
                          label={displayLabel}
                          tileBg={activeMeta.tileBg}
                          glyphColor={activeMeta.glyphColor}
                        />
                      </div>
                      <span className="mt-1 block w-full truncate text-center text-[11px] font-bold leading-tight text-[#163b29] sm:text-xs">
                        {displayLabel}
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {hasWon ? (
          <div className="relative mx-auto mt-7 max-w-[640px] overflow-hidden rounded-2xl bg-[var(--accent-soft)] px-6 py-6 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden"
            >
              {confettiPieces.map((piece) => (
                <span
                  key={piece.id}
                  className="confetti-piece absolute top-0 h-2.5 w-2 rounded-sm"
                  style={
                    {
                      left: piece.left,
                      animationDelay: piece.delay,
                      backgroundColor: piece.color,
                      '--drift-x': piece.driftX,
                      '--spin': piece.spin,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <div className="relative">
              <p className="font-display text-2xl font-extrabold text-[var(--ink)]">
                {isEn
                  ? 'Well done! Category complete'
                  : 'Muito bem! Categoria concluída'}
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--ink-muted)] tabular-nums">
                {isEn
                  ? `${moves} moves · ${elapsedSeconds}s`
                  : `${moves} jogadas · ${elapsedSeconds}s`}
                {isNewRecord
                  ? isEn
                    ? ' · New best!'
                    : ' · Novo recorde!'
                  : ''}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => resetBoard(selectedCategory)}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--surface-pure)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-white"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {isEn ? 'Play again' : 'Jogar novamente'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCategory(nextCategoryId)}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {isEn ? 'Next category' : 'Próxima categoria'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => resetBoard(selectedCategory)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {isEn ? 'Restart' : 'Recomeçar'}
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--surface-pure)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isEn ? 'Back to home' : 'Voltar ao início'}
          </button>
        </div>
      </div>
    </div>
  );
}
