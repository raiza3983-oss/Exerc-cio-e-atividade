import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  ABC_NUMBER_PAIRS,
  AbcNumberMode,
  AbcNumberPair,
  AbcNumberSave,
  shufflePairs,
} from '../game/abcNumberData';
import {
  cancelSpeech,
  playFlipSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  speakText,
} from '../game/sound';

interface AbcNumberGameViewProps {
  save: AbcNumberSave;
  onRecordWin: (mode: AbcNumberMode, seconds: number) => void;
  onGoHome: () => void;
}

const CONFETTI_COLORS = ['#1f7a4c', '#d9a734', '#d95b79', '#4a90c2', '#64b277'];

function buildTargetQueue(mode: AbcNumberMode): AbcNumberPair[] {
  return mode === 'random'
    ? shufflePairs(ABC_NUMBER_PAIRS)
    : [...ABC_NUMBER_PAIRS];
}

export function AbcNumberGameView({
  save,
  onRecordWin,
  onGoHome,
}: AbcNumberGameViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [mode, setMode] = useState<AbcNumberMode>('order');
  const [board, setBoard] = useState<AbcNumberPair[]>(() =>
    shufflePairs(ABC_NUMBER_PAIRS)
  );
  const [queue, setQueue] = useState<AbcNumberPair[]>(() =>
    buildTargetQueue('order')
  );
  const [foundIndices, setFoundIndices] = useState<number[]>([]);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'start' | 'hit' | 'miss' | 'hint' | 'win';
    label?: string;
  }>({ kind: 'start' });

  const wrongTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    if (tickRef.current !== null) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  const currentTarget = queue[foundIndices.length] ?? null;

  const startNewGame = useCallback(
    (nextMode: AbcNumberMode) => {
      clearTimers();
      cancelSpeech();
      setMode(nextMode);
      setBoard(shufflePairs(ABC_NUMBER_PAIRS));
      setQueue(buildTargetQueue(nextMode));
      setFoundIndices([]);
      setWrongIndex(null);
      setHintIndex(null);
      setMistakes(0);
      setElapsedSeconds(0);
      setHasStarted(false);
      setHasWon(false);
      setIsNewRecord(false);
      startedAtRef.current = null;
      setFeedback({ kind: 'start' });
    },
    [clearTimers]
  );

  useEffect(() => {
    return () => {
      clearTimers();
      cancelSpeech();
    };
  }, [clearTimers]);

  useEffect(() => {
    if (!hasStarted || hasWon) return;
    tickRef.current = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedSeconds(
          Math.floor((Date.now() - startedAtRef.current) / 1000)
        );
      }
    }, 500);
    return () => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };
  }, [hasStarted, hasWon]);

  const speakTarget = useCallback(
    (pair: AbcNumberPair) => {
      const spoken = `${pair.letter} ${pair.number}`;
      speakText(spoken, lang);
    },
    [lang]
  );

  const handleTileClick = (pair: AbcNumberPair) => {
    if (hasWon || !currentTarget || foundIndices.includes(pair.index)) return;

    if (!hasStarted) {
      setHasStarted(true);
      startedAtRef.current = Date.now();
    }

    if (pair.index === currentTarget.index) {
      const nextFound = [...foundIndices, pair.index];
      setFoundIndices(nextFound);
      setWrongIndex(null);
      setHintIndex(null);

      if (nextFound.length === ABC_NUMBER_PAIRS.length) {
        const finalSeconds = startedAtRef.current
          ? Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
          : 1;
        setElapsedSeconds(finalSeconds);
        const prevBest =
          mode === 'order' ? save.bestTimeOrder : save.bestTimeRandom;
        setIsNewRecord(prevBest === null || finalSeconds < prevBest);
        setHasWon(true);
        setFeedback({ kind: 'win' });
        onRecordWin(mode, finalSeconds);
        if (soundEnabled) playVictorySound();
        if (speechEnabled) {
          speakText(
            isEn ? 'Congratulations! You found them all!' : 'Parabéns! Você encontrou todos!',
            lang
          );
        }
      } else {
        setFeedback({ kind: 'hit', label: pair.label });
        if (soundEnabled) playMatchSound();
        const nextPair = queue[nextFound.length];
        if (speechEnabled && nextPair) {
          speakTarget(nextPair);
        }
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongIndex(pair.index);
      setFeedback({ kind: 'miss', label: currentTarget.label });
      if (soundEnabled) playMismatchSound();
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
      wrongTimerRef.current = window.setTimeout(() => {
        setWrongIndex(null);
        wrongTimerRef.current = null;
      }, 420);
    }
  };

  const handleShowHint = () => {
    if (!currentTarget || hasWon) return;
    if (soundEnabled) playFlipSound();
    setHintIndex(currentTarget.index);
    setFeedback({ kind: 'hint', label: currentTarget.label });
    if (speechEnabled) speakTarget(currentTarget);
  };

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 5.2) % 88)}%`,
      delay: `${(i % 6) * 0.08}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      driftX: `${((i % 5) - 2) * 18}px`,
      spin: `${(i % 2 === 0 ? 1 : -1) * (180 + i * 18)}deg`,
    }));
  }, []);

  const currentBest =
    mode === 'order' ? save.bestTimeOrder : save.bestTimeRandom;
  const progressPct = (foundIndices.length / ABC_NUMBER_PAIRS.length) * 100;

  const feedbackText =
    feedback.kind === 'win'
      ? isEn
        ? 'Awesome! You found all 26 pairs from A-1 to Z-26!'
        : 'Parabéns! Você encontrou todos os 26 pares de A-1 até Z-26!'
      : feedback.kind === 'hit'
      ? isEn
        ? `Great! You found ${feedback.label}!`
        : `Muito bem! Você encontrou ${feedback.label}!`
      : feedback.kind === 'miss'
      ? isEn
        ? `Almost! Look for ${feedback.label}.`
        : `Quase! Procure por ${feedback.label}.`
      : feedback.kind === 'hint'
      ? isEn
        ? `Hint: ${feedback.label} is highlighted in gold!`
        : `Dica: ${feedback.label} está destacado em dourado!`
      : isEn
      ? 'Tap the matching letter and number pair on the board!'
      : 'Toque no par de letra e número indicado acima!';

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3 sm:px-4 md:pt-5">
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-4 shadow-[0_10px_28px_rgba(22,59,41,0.08)] sm:px-5 sm:py-5">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">
            {isEn ? 'A-1 through Z-26 · 26 pairs' : 'A-1 até Z-26 · 26 pares'}
          </p>
          <h1 className="font-display mt-0.5 text-xl font-extrabold tracking-tight text-[var(--ink)] sm:text-2xl">
            {isEn ? 'FIND ABC&NUMBER' : 'ENCONTRE ABC&NÚMERO'}
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)] sm:text-sm">
            {isEn
              ? 'Find every letter paired with its exact position number.'
              : 'Encontre todas as letras acompanhadas da sua numeração.'}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <button
            type="button"
            onClick={() => startNewGame('order')}
            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              mode === 'order'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface-pure)] text-[var(--ink)] ring-1 ring-[var(--line)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            {isEn ? 'In order (A-1 → Z-26)' : 'Em ordem (A-1 → Z-26)'}
          </button>
          <button
            type="button"
            onClick={() => startNewGame('random')}
            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              mode === 'random'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface-pure)] text-[var(--ink)] ring-1 ring-[var(--line)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            {isEn ? 'Random order' : 'Aleatório'}
          </button>
        </div>

        {/* Target banner */}
        <div className="mt-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-2.5 text-center sm:px-4 sm:py-3">
          {currentTarget && !hasWon ? (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <div className="flex items-baseline gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {isEn ? 'Find:' : 'Encontre:'}
                </p>
                <div className="font-display text-3xl font-extrabold tracking-tight text-[var(--accent)] tabular-nums sm:text-4xl">
                  {currentTarget.label}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakTarget(currentTarget)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[var(--surface-pure)] px-2.5 py-1 text-xs font-bold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-[var(--surface)]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  {isEn ? 'Listen' : 'Ouvir'}
                </button>
                <button
                  type="button"
                  onClick={handleShowHint}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-bold text-[#78530b] ring-1 ring-[#d9a734]/40 transition-colors hover:opacity-90 dark:text-[#f5cf6e]"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEn ? 'Hint' : 'Dica'}
                </button>
              </div>
            </div>
          ) : (
            <div className="font-display text-lg font-extrabold text-[var(--accent)] sm:text-xl">
              {isEn ? 'A-1 → Z-26 Complete!' : 'A-1 → Z-26 Completo!'}
            </div>
          )}

          {/* Progress bar */}
          <div className="mx-auto mt-2.5 max-w-sm">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-pure)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats + Audio controls */}
        <div className="mt-3 flex flex-col items-center justify-between gap-2 border-y border-[var(--line)] py-2 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-[var(--ink)] tabular-nums">
            <span>
              {isEn ? 'Found:' : 'Encontrados:'}{' '}
              <strong className="font-bold">
                {foundIndices.length}/{ABC_NUMBER_PAIRS.length}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[var(--line)]">
              ·
            </span>
            <span>
              {isEn ? 'Time:' : 'Tempo:'}{' '}
              <strong className="font-bold">{elapsedSeconds}s</strong>
            </span>
            <span aria-hidden="true" className="text-[var(--line)]">
              ·
            </span>
            <span>
              {isEn ? 'Misses:' : 'Erros:'}{' '}
              <strong className="font-bold">{mistakes}</strong>
            </span>
            {currentBest !== null ? (
              <>
                <span aria-hidden="true" className="text-[var(--line)]">
                  ·
                </span>
                <span className="text-[var(--ink-muted)]">
                  {isEn ? 'Best:' : 'Recorde:'}{' '}
                  <strong className="text-[var(--ink)]">{currentBest}s</strong>
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-pressed={soundEnabled}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                soundEnabled
                  ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                  : 'bg-[var(--surface-pure)] text-[var(--ink-muted)] ring-1 ring-[var(--line)]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3 w-3" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3 w-3" aria-hidden="true" />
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
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                speechEnabled
                  ? 'bg-[var(--gold-soft)] text-[var(--ink)]'
                  : 'bg-[var(--surface-pure)] text-[var(--ink-muted)] ring-1 ring-[var(--line)]'
              }`}
            >
              <MessageSquare className="h-3 w-3" aria-hidden="true" />
              {isEn
                ? speechEnabled
                  ? 'Voice on'
                  : 'Auto read'
                : speechEnabled
                ? 'Voz ligada'
                : 'Ler auto'}
            </button>
          </div>
        </div>

        {/* Live feedback */}
        <div
          aria-live="polite"
          className={`mt-2 flex min-h-[1.25rem] items-center justify-center gap-1.5 text-center text-xs font-semibold sm:text-sm ${
            feedback.kind === 'hit' || feedback.kind === 'win'
              ? 'text-[var(--accent)]'
              : feedback.kind === 'miss'
              ? 'text-[var(--rose)]'
              : feedback.kind === 'hint'
              ? 'text-[#9c6e10] dark:text-[#f5cf6e]'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          {feedback.kind === 'win' ? (
            <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : feedback.kind === 'hit' ? (
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : null}
          <span>{feedbackText}</span>
        </div>

        {/* 26 Pair tiles board */}
        <div className="mx-auto mt-3 grid max-w-[600px] grid-cols-5 gap-1.5 sm:grid-cols-7 sm:gap-2">
          {board.map((pair) => {
            const isFound = foundIndices.includes(pair.index);
            const isWrong = wrongIndex === pair.index;
            const isHint = hintIndex === pair.index && !isFound;

            return (
              <button
                key={pair.index}
                type="button"
                disabled={isFound || hasWon}
                onClick={() => handleTileClick(pair)}
                aria-label={
                  isFound
                    ? isEn
                      ? `${pair.label} — found`
                      : `${pair.label} — encontrado`
                    : pair.label
                }
                className={`relative flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl border px-1 py-1 text-center font-display text-sm font-extrabold tabular-nums transition-all sm:min-h-[46px] sm:text-base ${
                  isFound
                    ? 'cursor-default border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] opacity-75'
                    : isWrong
                    ? 'animate-mismatch-shake border-[var(--rose)] bg-[var(--rose-soft)] text-[var(--rose)]'
                    : isHint
                    ? 'scale-[1.04] border-[#d9a734] bg-[var(--gold-soft)] text-[#78530b] shadow-[0_0_0_3px_rgba(217,167,52,0.3)] dark:text-[#f5cf6e]'
                    : 'border-[var(--line)] bg-[var(--surface-pure)] text-[var(--ink)] shadow-[0_2px_0_rgba(22,59,41,0.08)] hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0.5'
                }`}
              >
                {isFound ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--accent)] text-white"
                  >
                    <Check className="h-2 w-2" strokeWidth={3} />
                  </span>
                ) : null}
                <span>{pair.label}</span>
              </button>
            );
          })}
        </div>

        {/* Victory card */}
        {hasWon ? (
          <div className="relative mx-auto mt-4 max-w-[520px] overflow-hidden rounded-xl bg-[var(--accent-soft)] px-4 py-4 text-center">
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
              <p className="font-display text-lg font-extrabold text-[var(--ink)] sm:text-xl">
                {isEn
                  ? 'You completed ABC&NUMBER!'
                  : 'Você completou ENCONTRE ABC&NÚMERO!'}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--ink-muted)] tabular-nums sm:text-sm">
                {isEn
                  ? `${elapsedSeconds}s · ${mistakes} misses`
                  : `${elapsedSeconds}s · ${mistakes} erros`}
                {isNewRecord
                  ? isEn
                    ? ' · New best!'
                    : ' · Novo recorde!'
                  : ''}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startNewGame(mode)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEn ? 'Play again' : 'Jogar novamente'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    startNewGame(mode === 'order' ? 'random' : 'order')
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--surface-pure)] px-4 py-2 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-white"
                >
                  <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                  {mode === 'order'
                    ? isEn
                      ? 'Try random order'
                      : 'Tentar aleatório'
                    : isEn
                    ? 'Try in order'
                    : 'Tentar em ordem'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Bottom actions */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => startNewGame(mode)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isEn ? 'Shuffle & restart' : 'Embaralhar e recomeçar'}
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--surface-pure)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {isEn ? 'Back to home' : 'Voltar ao início'}
          </button>
        </div>
      </div>
    </div>
  );
}
