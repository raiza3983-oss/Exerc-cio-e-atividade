import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flag,
  Play,
  RotateCcw,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { AccessoryArtwork } from '../game/AccessoryArtwork';
import { RunnerSvg } from '../game/RunnerSvg';
import {
  ACCESSORY_TRANSLATIONS,
  RUNNER_STYLE_TRANSLATIONS,
  TRACK_TRANSLATIONS,
  formatDecimal,
  formatOrdinal,
} from '../i18n/translations';
import {
  ACCESSORIES,
  AccessoryItem,
  COMPETITORS,
  CompetitionGender,
  Competitor,
  PLACE_POINTS,
  RACE_DISTANCE_METERS,
  RUNNER_STYLES,
  RaceSave,
  RunnerStyle,
  TRACKS,
  TRACK_MAP,
  TrackType,
} from '../game/raceData';
import {
  playCountdownBeep,
  playFinishSound,
  playPurchaseSound,
  playRaceStartSound,
} from '../game/sound';

interface RunnerState {
  id: number;
  person: Competitor;
  isPlayer: boolean;
  style: RunnerStyle;
  lane: number;
  distance: number;
  speed: number;
  energy: number;
  done: boolean;
  time: number | null;
}

interface RaceResult {
  place: number;
  awarded: number;
  order: RunnerState[];
}

interface RaceTrackViewProps {
  raceSave: RaceSave;
  onUpdateRaceSave: (next: RaceSave) => void;
  onGoHome: () => void;
}

function createInitialRunners(
  gender: CompetitionGender,
  selectedIndex: number
): RunnerState[] {
  const list = COMPETITORS[gender];
  const player = list[selectedIndex] ?? list[0];
  const bots = list.filter((_, i) => i !== selectedIndex);
  const allStyles: RunnerStyle[] = [
    'Veloz',
    'Resistente',
    'Explosivo',
    'Equilibrado',
  ];
  const remainingStyles = allStyles.filter((s) => s !== player.style);

  return [
    {
      id: 0,
      person: player,
      isPlayer: true,
      style: player.style,
      lane: 0,
      distance: 0,
      speed: 0,
      energy: 100,
      done: false,
      time: null,
    },
    ...bots.map((person, idx) => ({
      id: idx + 1,
      person,
      isPlayer: false,
      style: remainingStyles[idx] ?? 'Equilibrado',
      lane: idx + 1,
      distance: 0,
      speed: 0,
      energy: 100,
      done: false,
      time: null,
    })),
  ];
}

function botTargetSpeed(style: RunnerStyle, phase: number): number {
  if (style === 'Veloz') {
    return phase < 0.34 ? 1.35 : 1.0;
  }
  if (style === 'Resistente') {
    return 1.1;
  }
  if (style === 'Explosivo') {
    return phase > 0.66 ? 1.4 : 0.84;
  }
  return 1.02 + Math.sin(phase * 5) * 0.04;
}

function formatPtNumber(value: number, decimals: number): string {
  return value.toFixed(decimals).replace('.', ',');
}

export function RaceTrackView({
  raceSave,
  onUpdateRaceSave,
  onGoHome,
}: RaceTrackViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const styleText = RUNNER_STYLE_TRANSLATIONS[lang];
  const trackText = TRACK_TRANSLATIONS[lang];
  const accText = ACCESSORY_TRANSLATIONS[lang];

  const [gender, setGender] = useState<CompetitionGender>('girls');
  const [trackType, setTrackType] = useState<TrackType>('stadium');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [raceActive, setRaceActive] = useState(false);
  const [countdown, setCountdown] = useState<number | 'GO' | null>(null);
  const [runners, setRunners] = useState<RunnerState[]>(() =>
    createInitialRunners('girls', 0)
  );
  const [elapsed, setElapsed] = useState(0);
  const [accelHeld, setAccelHeld] = useState(false);
  const [sprintHeld, setSprintHeld] = useState(false);
  const [statusKind, setStatusKind] = useState<
    | 'pick'
    | 'ready'
    | 'countdown'
    | 'go'
    | 'sprintHint'
    | 'reset'
    | 'done'
  >('pick');
  const [lastPlace, setLastPlace] = useState<number>(1);
  const [result, setResult] = useState<RaceResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const runnersRef = useRef<RunnerState[]>(runners);
  const accelRef = useRef<boolean>(false);
  const sprintRef = useRef<boolean>(false);
  const finishOrderRef = useRef<RunnerState[]>([]);
  const trackTypeRef = useRef<TrackType>(trackType);
  const raceSaveRef = useRef<RaceSave>(raceSave);
  const soundRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    trackTypeRef.current = trackType;
  }, [trackType]);

  useEffect(() => {
    raceSaveRef.current = raceSave;
  }, [raceSave]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const stopLoop = useCallback(() => {
    clearCountdownTimer();
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [clearCountdownTimer]);

  const syncRunnersToSetup = useCallback(
    (nextGender: CompetitionGender, nextIndex: number) => {
      stopLoop();
      const fresh = createInitialRunners(nextGender, nextIndex);
      runnersRef.current = fresh;
      finishOrderRef.current = [];
      elapsedRef.current = 0;
      accelRef.current = false;
      sprintRef.current = false;
      setRaceActive(false);
      setCountdown(null);
      setAccelHeld(false);
      setSprintHeld(false);
      setElapsed(0);
      setResult(null);
      setRunners(fresh);
    },
    [stopLoop]
  );

  const handleGenderChange = (nextGender: CompetitionGender) => {
    setGender(nextGender);
    setSelectedIndex(0);
    syncRunnersToSetup(nextGender, 0);
    setStatusKind('pick');
  };

  const handleCompetitorChange = (idx: number) => {
    setSelectedIndex(idx);
    syncRunnersToSetup(gender, idx);
    setStatusKind('ready');
  };

  const finishRace = useCallback(() => {
    stopLoop();
    accelRef.current = false;
    sprintRef.current = false;
    setAccelHeld(false);
    setSprintHeld(false);
    setRaceActive(false);

    const ordered = [...finishOrderRef.current].sort(
      (a, b) => (a.time ?? 99) - (b.time ?? 99)
    );
    const playerPlace = Math.max(
      1,
      ordered.findIndex((r) => r.isPlayer) + 1
    );
    const awarded = PLACE_POINTS[playerPlace - 1] ?? 0;

    const currentSave = raceSaveRef.current;
    onUpdateRaceSave({
      ...currentSave,
      points: currentSave.points + awarded,
      racesCompleted: currentSave.racesCompleted + 1,
    });

    setLastPlace(playerPlace);
    setResult({
      place: playerPlace,
      awarded,
      order: ordered,
    });
    setStatusKind('done');
    if (soundRef.current) playFinishSound();
  }, [onUpdateRaceSave, stopLoop]);

  const stepLoop = useCallback(
    (timestamp: number) => {
      if (!lastFrameRef.current) lastFrameRef.current = timestamp;
      const dt = Math.min((timestamp - lastFrameRef.current) / 1000, 0.04);
      lastFrameRef.current = timestamp;
      elapsedRef.current += dt;

      const terrain = TRACK_MAP[trackTypeRef.current].multiplier;
      const nextRunners = runnersRef.current.map((r) => ({ ...r }));

      // Player physics
      const player = nextRunners[0];
      if (player && !player.done) {
        if (accelRef.current) {
          const usingSprint = sprintRef.current && player.energy > 0;
          const acceleration = usingSprint ? 1.65 : 1.15;
          let nextRawSpeed = Math.min(
            player.speed / terrain + acceleration * dt,
            usingSprint ? 1.75 : 1.35
          );
          if (usingSprint) {
            player.energy = Math.max(0, player.energy - 25 * dt);
            if (player.energy <= 0) {
              sprintRef.current = false;
              setSprintHeld(false);
            }
          } else {
            player.energy = Math.max(0, player.energy - 5 * dt);
          }
          player.speed = nextRawSpeed * terrain;
        } else {
          const slowedRaw = Math.max(0.12, player.speed / terrain - 1.25 * dt);
          player.speed = slowedRaw * terrain;
          player.energy = Math.min(100, player.energy + 19 * dt);
        }

        player.distance = Math.min(
          RACE_DISTANCE_METERS,
          player.distance + player.speed * dt
        );
        if (player.distance >= RACE_DISTANCE_METERS) {
          player.distance = RACE_DISTANCE_METERS;
          player.done = true;
          player.time = elapsedRef.current;
          finishOrderRef.current.push({ ...player });
        }
      }

      // Bot physics
      for (let i = 1; i < nextRunners.length; i++) {
        const bot = nextRunners[i];
        if (bot.done) continue;
        const phase = bot.distance / RACE_DISTANCE_METERS;
        const target = botTargetSpeed(bot.style, phase);
        const skill = RUNNER_STYLES[bot.style];
        bot.speed += (target - bot.speed) * Math.min(1, skill.accel * dt * 2.1);
        bot.distance = Math.min(
          RACE_DISTANCE_METERS,
          bot.distance + bot.speed * terrain * dt
        );
        if (bot.distance >= RACE_DISTANCE_METERS) {
          bot.distance = RACE_DISTANCE_METERS;
          bot.done = true;
          bot.time = elapsedRef.current;
          finishOrderRef.current.push({ ...bot });
        }
      }

      // Safety cap at 90s for the 20m track
      if (elapsedRef.current > 90) {
        nextRunners.forEach((r) => {
          if (!r.done) {
            r.done = true;
            r.distance = RACE_DISTANCE_METERS;
            r.time = elapsedRef.current;
            finishOrderRef.current.push({ ...r });
          }
        });
      }

      runnersRef.current = nextRunners;
      setRunners(nextRunners);
      setElapsed(elapsedRef.current);

      if (nextRunners.every((r) => r.done)) {
        finishRace();
        return;
      }

      rafRef.current = window.requestAnimationFrame(stepLoop);
    },
    [finishRace]
  );

  const startRace = useCallback(() => {
    stopLoop();
    const fresh = createInitialRunners(gender, selectedIndex);
    runnersRef.current = fresh;
    finishOrderRef.current = [];
    elapsedRef.current = 0;
    lastFrameRef.current = 0;
    accelRef.current = false;
    sprintRef.current = false;

    setRunners(fresh);
    setElapsed(0);
    setResult(null);
    setAccelHeld(false);
    setSprintHeld(false);
    setRaceActive(false);
    setCountdown(3);
    setStatusKind('countdown');
    if (soundRef.current) playCountdownBeep();

    const stepCountdown = (value: number) => {
      if (value > 0) {
        setCountdown(value);
        if (soundRef.current) playCountdownBeep();
        countdownTimerRef.current = window.setTimeout(
          () => stepCountdown(value - 1),
          750
        );
      } else {
        setCountdown('GO');
        setRaceActive(true);
        setStatusKind('go');
        if (soundRef.current) playRaceStartSound();
        rafRef.current = window.requestAnimationFrame(stepLoop);
        countdownTimerRef.current = window.setTimeout(() => {
          setCountdown(null);
          countdownTimerRef.current = null;
        }, 700);
      }
    };

    countdownTimerRef.current = window.setTimeout(() => stepCountdown(2), 750);
  }, [gender, selectedIndex, stepLoop, stopLoop]);

  const resetRace = useCallback(() => {
    syncRunnersToSetup(gender, selectedIndex);
    setStatusKind('reset');
  }, [gender, selectedIndex, syncRunnersToSetup]);

  useEffect(() => {
    return () => {
      stopLoop();
    };
  }, [stopLoop]);

  // Pointer release safety + keyboard controls (ArrowRight / D / Space = Accelerate, Shift / ArrowUp = Sprint)
  useEffect(() => {
    const releaseAll = () => {
      accelRef.current = false;
      sprintRef.current = false;
      setAccelHeld(false);
      setSprintHeld(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!raceActive) return;
      if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'KeyD') {
        e.preventDefault();
        accelRef.current = true;
        setAccelHeld(true);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'ArrowUp') {
        e.preventDefault();
        sprintRef.current = true;
        setSprintHeld(true);
        if (!accelRef.current) {
          setStatusKind('sprintHint');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'KeyD') {
        accelRef.current = false;
        setAccelHeld(false);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'ArrowUp') {
        sprintRef.current = false;
        setSprintHeld(false);
      }
    };

    window.addEventListener('pointerup', releaseAll);
    window.addEventListener('pointercancel', releaseAll);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('pointerup', releaseAll);
      window.removeEventListener('pointercancel', releaseAll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [raceActive]);

  const handleBuyOrToggle = (item: AccessoryItem) => {
    const isOwned = raceSave.owned.includes(item.id);
    if (isOwned) {
      const isEquipped = raceSave.equipped.includes(item.id);
      const nextEquipped = isEquipped
        ? raceSave.equipped.filter((id) => id !== item.id)
        : [...raceSave.equipped, item.id];
      onUpdateRaceSave({ ...raceSave, equipped: nextEquipped });
      return;
    }

    if (raceSave.points < item.price) return;
    if (soundEnabled) playPurchaseSound();
    onUpdateRaceSave({
      ...raceSave,
      points: raceSave.points - item.price,
      owned: [...raceSave.owned, item.id],
      equipped: [...raceSave.equipped, item.id],
    });
  };

  const player = runners[0];
  const isCountingDown = typeof countdown === 'number';
  const controlsLocked = raceActive || isCountingDown;
  const isSprinting =
    raceActive && accelHeld && sprintHeld && (player?.energy ?? 0) > 0;
  const currentTrack = TRACK_MAP[trackType];
  const competitorsList = COMPETITORS[gender];

  const liveRanking = useMemo(() => {
    return [...runners].sort((a, b) => {
      if (a.done && b.done) return (a.time ?? 0) - (b.time ?? 0);
      if (a.done) return -1;
      if (b.done) return 1;
      return b.distance - a.distance;
    });
  }, [runners]);

  const trackSurfaceClass =
    trackType === 'dirt'
      ? 'track-surface-dirt'
      : trackType === 'pro'
      ? 'track-surface-pro'
      : 'track-surface-stadium';

  const resultTitle =
    result?.place === 1
      ? isEn
        ? 'You won!'
        : 'Você venceu!'
      : result?.place === 2
      ? isEn
        ? 'Great race!'
        : 'Ótima corrida!'
      : result?.place === 3
      ? isEn
        ? 'Close finish!'
        : 'Boa disputa!'
      : isEn
      ? 'Race finished!'
      : 'Corrida concluída!';

  const statusText =
    statusKind === 'ready'
      ? isEn
        ? 'Runner ready! Press Start race.'
        : 'Competidor pronto! Pressione Iniciar corrida.'
      : statusKind === 'countdown'
      ? isEn
        ? 'Get ready... put your thumb on Accelerate!'
        : 'Atenção... prepare o dedo em Acelerar!'
      : statusKind === 'go'
      ? isEn
        ? 'GO! Hold Accelerate to build speed.'
        : 'JÁ! Segure Acelerar para ganhar velocidade.'
      : statusKind === 'sprintHint'
      ? isEn
        ? 'Hold Accelerate together with Sprint to boost!'
        : 'Segure Acelerar junto com Sprint para usar o impulso!'
      : statusKind === 'reset'
      ? isEn
        ? 'Race reset. Get ready at the start line!'
        : 'Corrida reiniciada. Prepare-se para a largada!'
      : statusKind === 'done'
      ? isEn
        ? `Race finished! You placed ${formatOrdinal(lastPlace, 'en')}.`
        : `Corrida concluída! Você terminou em ${lastPlace}º lugar.`
      : isEn
      ? 'Pick your runner and press Start race.'
      : 'Escolha seu competidor e pressione Iniciar corrida.';

  const localizedTrack = trackText[currentTrack.id];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 md:pt-9">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[var(--accent)]">
            {isEn
              ? 'Track Race · 20-meter dash'
              : 'Corrida de Pista · Desafio de 20 metros'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {isEn ? 'Race Track' : 'Pista de Corrida'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-pressed={soundEnabled}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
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
            onClick={onGoHome}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface-pure)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {isEn ? 'Home' : 'Início'}
          </button>
        </div>
      </div>

      {/* Setup bar */}
      <section
        aria-label={isEn ? 'Race setup' : 'Configuração da corrida'}
        className="mt-6 rounded-3xl bg-[var(--surface)] p-5 shadow-[0_10px_28px_rgba(22,59,41,0.07)] sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="race-gender"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              {isEn ? 'Competition' : 'Tipo de competição'}
            </label>
            <select
              id="race-gender"
              value={gender}
              disabled={controlsLocked}
              onChange={(e) =>
                handleGenderChange(e.target.value as CompetitionGender)
              }
              className="w-full cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="girls">
                {isEn ? "Women's race" : 'Competição feminina'}
              </option>
              <option value="boys">
                {isEn ? "Men's race" : 'Competição masculina'}
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="race-track"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              {isEn ? 'Track type' : 'Tipo de pista'}
            </label>
            <select
              id="race-track"
              value={trackType}
              disabled={controlsLocked}
              onChange={(e) => setTrackType(e.target.value as TrackType)}
              className="w-full cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {TRACKS.map((t) => {
                const tr = trackText[t.id];
                return (
                  <option key={t.id} value={t.id}>
                    {tr.label} — {tr.surfaceNote}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="race-player"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              {isEn ? 'Your runner' : 'Seu competidor'}
            </label>
            <select
              id="race-player"
              value={selectedIndex}
              disabled={controlsLocked}
              onChange={(e) => handleCompetitorChange(Number(e.target.value))}
              className="w-full cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--surface-pure)] px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {competitorsList.map((c, i) => (
                <option key={c.name} value={i}>
                  {c.name} ({styleText[c.style].label})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {competitorsList.map((person, idx) => {
            const isActive = idx === selectedIndex;
            const styleInfo = styleText[person.style];
            return (
              <button
                key={person.name}
                type="button"
                disabled={controlsLocked}
                onClick={() => handleCompetitorChange(idx)}
                className={`group flex cursor-pointer flex-col items-center overflow-hidden rounded-2xl text-center transition-all disabled:cursor-not-allowed disabled:opacity-70 ${
                  isActive
                    ? 'bg-[var(--surface-pure)] shadow-[0_8px_22px_rgba(31,122,76,0.16)] ring-2 ring-[var(--accent)]'
                    : 'bg-[var(--surface-pure)] ring-1 ring-[var(--line)] hover:ring-[var(--accent)]/50'
                }`}
              >
                <div
                  className={`flex w-full items-end justify-center pt-3 pb-1 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#d8f0de] to-[#eef8f0] dark:from-[#214533] dark:to-[#183024]'
                      : 'bg-gradient-to-b from-[#e8f0ea] to-[#f7faf7] dark:from-[#20332a] dark:to-[#18261f]'
                  }`}
                >
                  <div className="h-24 w-24 transition-transform duration-200 group-hover:scale-[1.04]">
                    <RunnerSvg
                      person={person}
                      laneIndex={idx}
                      running={false}
                      equippedIds={isActive ? raceSave.equipped : []}
                      variant="card"
                      className="h-full w-full drop-shadow-[0_4px_5px_rgba(16,41,28,0.18)]"
                    />
                  </div>
                </div>
                <div className="w-full px-3 py-2.5">
                  <div className="truncate font-display text-sm font-extrabold text-[var(--ink)]">
                    {person.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-semibold text-[var(--accent)]">
                    {styleInfo.label}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ink-muted)]">
                    {styleInfo.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main layout: Track stage + sidebar */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-[0_12px_34px_rgba(22,59,41,0.08)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                {isEn ? 'Race arena' : 'Arena de corrida'}
              </h2>
            </div>
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {localizedTrack.label} · {localizedTrack.surfaceNote}
            </span>
          </div>

          {/* Stadium & track viewport */}
          <div className="relative h-[340px] w-full overflow-hidden bg-gradient-to-b from-[#6ca074] via-[#4a8058] to-[#2e5a41] sm:h-[440px] lg:h-[470px]">
            {/* Subtle turf texture dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(#f2ffe8 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />

            {/* Stadium stands */}
            <div
              aria-hidden="true"
              className="absolute inset-x-3 top-2.5 flex h-[54px] justify-between gap-1.5 sm:inset-x-5 sm:top-3 sm:h-[84px] sm:gap-2"
            >
              {[0, 1, 2, 3, 4].map((stand) => (
                <div
                  key={stand}
                  className="stand-tiers relative flex-1 overflow-hidden rounded-t-xl border-2 border-[#b9d4c4]/55 shadow-md"
                >
                  <div
                    className={`stand-crowd absolute inset-x-2 top-2 h-1.5 rounded-full opacity-90 ${
                      raceActive ? 'stand-crowd-cheering' : ''
                    }`}
                    style={{ animationDelay: `${stand * 0.08}s` }}
                  />
                  <div
                    className={`stand-crowd absolute inset-x-2 top-7 h-1.5 rounded-full opacity-75 ${
                      raceActive ? 'stand-crowd-cheering' : ''
                    }`}
                    style={{ animationDelay: `${stand * 0.11 + 0.12}s` }}
                  />
                  <div
                    className={`stand-crowd absolute inset-x-2 top-12 h-1.5 rounded-full opacity-65 ${
                      raceActive ? 'stand-crowd-cheering' : ''
                    }`}
                    style={{ animationDelay: `${stand * 0.07 + 0.2}s` }}
                  />
                </div>
              ))}
            </div>

            {/* Banner strip */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-[62px] flex justify-around px-6 text-[10px] font-bold text-[#f7f4e4] opacity-90 sm:top-[94px] sm:px-8 sm:text-[11px]"
            >
              <span>{isEn ? 'START' : 'SAÍDA'}</span>
              <span>·</span>
              <span>{isEn ? '20 METERS' : '20 METROS'}</span>
              <span>·</span>
              <span>{isEn ? 'FINISH' : 'CHEGADA'}</span>
            </div>

            {/* Running Track */}
            <div
              className={`absolute inset-x-2.5 bottom-7 top-[80px] overflow-hidden rounded-2xl border-4 border-[#ece2c6] shadow-[0_14px_26px_rgba(11,30,20,0.35)] sm:inset-x-5 sm:bottom-9 sm:top-[118px] ${trackSurfaceClass}`}
            >
              {/* Lane dividers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col"
              >
                {[0, 1, 2, 3].map((lane) => (
                  <div
                    key={lane}
                    className={`relative flex-1 ${
                      lane < 3 ? 'border-b-2 border-white/80' : ''
                    }`}
                  >
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold tracking-wide text-white/60 sm:left-3">
                      {lane + 1}
                    </span>
                  </div>
                ))}
              </div>

              {/* Start & finish checkered lines */}
              <div
                aria-hidden="true"
                className="track-checker absolute inset-y-0 left-[7%] w-1.5 opacity-95"
              />
              <div
                aria-hidden="true"
                className="track-checker absolute inset-y-0 right-[8%] w-2.5 shadow-[0_0_12px_rgba(255,255,255,0.65)]"
              />

              {/* Subtle meter distance markers (5m, 10m, 15m) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-[7%] right-[8%]"
              >
                {[5, 10, 15].map((meter) => (
                  <div
                    key={meter}
                    className="absolute inset-y-0 border-l border-dashed border-white/25"
                    style={{ left: `${(meter / RACE_DISTANCE_METERS) * 100}%` }}
                  >
                    <span className="absolute left-1 top-1 text-[9px] font-bold text-white/55 sm:text-[10px]">
                      {meter}m
                    </span>
                  </div>
                ))}
              </div>

              {/* Runners inside each lane */}
              <div className="absolute inset-y-0 left-[7%] right-[8%] flex flex-col">
                {runners.map((runner, idx) => {
                  const progressPct = Math.min(
                    1,
                    runner.distance / RACE_DISTANCE_METERS
                  );
                  const isRunning = raceActive && !runner.done;
                  const showSprintBoost = runner.isPlayer && isSprinting && !runner.done;
                  return (
                    <div
                      key={runner.id}
                      className="relative flex flex-1 items-end pb-0.5"
                    >
                      <div
                        className="absolute bottom-0.5 left-0 flex flex-col items-center will-change-transform"
                        style={{
                          left: `calc(${progressPct * 100}% - ${
                            progressPct * 68
                          }px)`,
                        }}
                      >
                        {showSprintBoost ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-3 -left-6 flex flex-col gap-1.5 sm:bottom-5 sm:-left-8"
                          >
                            <span className="sprint-streak-line block h-1 w-6 rounded-full bg-[#ffe17d]" />
                            <span
                              className="sprint-streak-line block h-0.5 w-8 rounded-full bg-white/90"
                              style={{ animationDelay: '0.1s' }}
                            />
                            <span
                              className="sprint-streak-line block h-1 w-5 rounded-full bg-[#f5b935]"
                              style={{ animationDelay: '0.2s' }}
                            />
                          </div>
                        ) : null}
                        {runner.isPlayer ? (
                          <span
                            className={`mb-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow ${
                              showSprintBoost ? 'bg-[#d99b16]' : 'bg-[#124d30]'
                            }`}
                          >
                            {showSprintBoost ? 'SPRINT' : isEn ? 'YOU' : 'VOCÊ'}
                          </span>
                        ) : null}
                        <div className="h-[52px] w-[54px] sm:h-[68px] sm:w-[72px]">
                          <RunnerSvg
                            person={runner.person}
                            laneIndex={idx}
                            running={isRunning}
                            equippedIds={
                              runner.isPlayer ? raceSave.equipped : []
                            }
                            variant="track"
                            className="h-full w-full"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Countdown overlay (3 - 2 - 1 - GO!/JÁ!) */}
              {countdown !== null ? (
                <div
                  aria-live="assertive"
                  className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#10291c]/20"
                >
                  <div
                    key={String(countdown)}
                    className={`animate-countdown-pop font-display flex h-24 w-24 items-center justify-center rounded-full text-4xl font-extrabold shadow-[0_14px_34px_rgba(11,30,20,0.42)] ring-4 sm:h-28 sm:w-28 sm:text-5xl ${
                      countdown === 'GO'
                        ? 'bg-[#1f7a4c] text-white ring-[#f6da7e]'
                        : 'bg-[#fcfbf7] text-[#163b29] ring-[#f2c652]'
                    }`}
                  >
                    {countdown === 'GO' ? (isEn ? 'GO!' : 'JÁ!') : countdown}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom turf strip */}
            <div className="absolute inset-x-4 bottom-2 flex items-center justify-between text-[11px] font-semibold text-[#e6f7e7]">
              <span>{isEn ? 'Start · 0 m' : 'Saída · 0 m'}</span>
              <span>{isEn ? 'Finish · 20 m' : 'Chegada · 20 m'}</span>
            </div>
          </div>

          {/* Live Telemetry HUD */}
          <div className="grid grid-cols-3 divide-x divide-[var(--line)] border-b border-[var(--line)] bg-[var(--surface-pure)] py-3.5 text-center tabular-nums">
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                {isEn ? 'Distance' : 'Distância'}
              </div>
              <div className="font-display mt-0.5 text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                {formatDecimal(player?.distance ?? 0, 2, lang)} m
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                {isEn ? 'Time' : 'Tempo'}
              </div>
              <div className="font-display mt-0.5 text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                {formatDecimal(player?.time ?? elapsed, 2, lang)} s
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                {isEn ? 'Speed' : 'Velocidade'}
              </div>
              <div className="font-display mt-0.5 text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
                {formatDecimal(player?.speed ?? 0, 1, lang)}
              </div>
            </div>
          </div>

          {/* Energy bar & Controls */}
          <div className="p-5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                <Zap className="h-3.5 w-3.5 text-[#b88412]" aria-hidden="true" />
                {isEn ? 'Energy' : 'Energia'}
              </span>
              <span className="text-[var(--ink-muted)]">
                {Math.round(player?.energy ?? 100)}%{' '}
                {(player?.energy ?? 100) < 25
                  ? isEn
                    ? '· Low'
                    : '· Baixa'
                  : isEn
                  ? '· Ready'
                  : '· Pronta'}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#e3ebe4] dark:bg-[#23382d]">
              <div
                className="h-full rounded-full transition-[width] duration-100"
                style={{
                  width: `${player?.energy ?? 100}%`,
                  background:
                    (player?.energy ?? 100) < 25
                      ? 'linear-gradient(90deg, #cf5b4a, #e28d54)'
                      : 'linear-gradient(90deg, #1f7a4c, #64b876)',
                }}
              />
            </div>

            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5">
              <button
                type="button"
                disabled={controlsLocked}
                onClick={startRace}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isCountingDown
                  ? isEn
                    ? 'Get ready...'
                    : 'Preparando...'
                  : isEn
                  ? 'Start race'
                  : 'Iniciar corrida'}
              </button>
              <button
                type="button"
                onClick={resetRace}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[var(--surface-pure)] px-4 py-3 text-sm font-semibold text-[var(--ink)] ring-1 ring-[var(--line)] transition-colors hover:bg-[var(--accent-soft)]"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isEn ? 'Reset' : 'Reiniciar'}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!raceActive}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (!raceActive) return;
                  accelRef.current = true;
                  setAccelHeld(true);
                }}
                onPointerUp={() => {
                  accelRef.current = false;
                  setAccelHeld(false);
                }}
                onPointerLeave={() => {
                  accelRef.current = false;
                  setAccelHeld(false);
                }}
                className={`flex min-h-[72px] cursor-pointer select-none flex-col items-center justify-center rounded-2xl px-3 py-3 text-center transition-transform disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[64px] sm:px-4 ${
                  accelHeld
                    ? 'translate-y-0.5 bg-[#17613c] text-white shadow-inner'
                    : 'bg-[var(--accent)] text-white shadow-[0_5px_0_#134d30] hover:bg-[var(--accent-hover)]'
                }`}
                style={{ touchAction: 'none' }}
              >
                <span className="font-display text-base font-extrabold">
                  {isEn ? 'Accelerate' : 'Acelerar'}
                </span>
                <span className="text-[11px] font-medium text-white/85">
                  <span className="sm:hidden">
                    {isEn ? 'Hold' : 'Segure'}
                  </span>
                  <span className="hidden sm:inline">
                    {isEn
                      ? 'Hold to run · Space or →'
                      : 'Segure para correr · Espaço ou →'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                disabled={!raceActive}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (!raceActive) return;
                  sprintRef.current = true;
                  setSprintHeld(true);
                  if (!accelRef.current) {
                    setStatusKind('sprintHint');
                  }
                }}
                onPointerUp={() => {
                  sprintRef.current = false;
                  setSprintHeld(false);
                }}
                onPointerLeave={() => {
                  sprintRef.current = false;
                  setSprintHeld(false);
                }}
                className={`flex min-h-[72px] cursor-pointer select-none flex-col items-center justify-center rounded-2xl px-3 py-3 text-center transition-transform disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[64px] sm:px-4 ${
                  sprintHeld
                    ? 'translate-y-0.5 bg-[#b88616] text-white shadow-inner'
                    : 'bg-[#f2c652] text-[#163b29] shadow-[0_5px_0_#bd9021] hover:bg-[#e8b93d]'
                }`}
                style={{ touchAction: 'none' }}
              >
                <span className="font-display text-base font-extrabold">
                  Sprint
                </span>
                <span className="text-[11px] font-semibold opacity-80">
                  <span className="sm:hidden">
                    {isEn ? 'Boost' : 'Impulso'}
                  </span>
                  <span className="hidden sm:inline">
                    {isEn
                      ? 'Boost with Accelerate · Shift or ↑'
                      : 'Impulso junto com Acelerar · Shift ou ↑'}
                  </span>
                </span>
              </button>
            </div>

            <p
              aria-live="polite"
              className="mt-4 min-h-[1.5rem] text-center text-sm font-medium text-[var(--ink-muted)]"
            >
              {statusText}
            </p>
          </div>
        </section>

        {/* Sidebar: Ranking & Shop */}
        <aside className="flex flex-col gap-6 lg:col-span-4">
          <section className="rounded-3xl bg-[var(--surface)] p-5 shadow-[0_10px_28px_rgba(22,59,41,0.07)]">
            <div className="flex items-center gap-2">
              <Trophy
                className="h-4 w-4 text-[#b88412]"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                {isEn ? 'Live standings' : 'Classificação ao vivo'}
              </h2>
            </div>

            <div className="mt-3 divide-y divide-[var(--line)]">
              {liveRanking.map((r, i) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm tabular-nums"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        i === 0
                          ? 'bg-[var(--gold-soft)] text-[#8c6411] dark:text-[#f5cf6e]'
                          : 'bg-[var(--accent-soft)] text-[var(--ink)]'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`truncate ${
                        r.isPlayer
                          ? 'font-bold text-[var(--accent)]'
                          : 'font-medium text-[var(--ink)]'
                      }`}
                    >
                      {r.person.name}
                      {r.isPlayer ? (isEn ? ' (You)' : ' (Você)') : ''}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[var(--ink-muted)]">
                    {r.done && r.time !== null
                      ? `${formatDecimal(r.time, 2, lang)} s`
                      : `${formatDecimal(r.distance, 2, lang)} m`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-[var(--surface)] p-5 shadow-[0_10px_28px_rgba(22,59,41,0.07)]">
            <div className="flex items-end justify-between gap-2 border-b border-[var(--line)] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                  {isEn ? 'Accessory shop' : 'Loja de acessórios'}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  {isEn
                    ? 'Buy and equip on your runner'
                    : 'Compre e equipe no seu corredor'}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <div className="font-display text-2xl font-extrabold leading-none text-[#a3710c] dark:text-[#f5cf6e]">
                  {raceSave.points}
                </div>
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  {isEn ? 'points' : 'pontos'}
                </div>
              </div>
            </div>

            <div className="mt-2 max-h-[380px] divide-y divide-[var(--line)] overflow-y-auto pr-1">
              {ACCESSORIES.map((item) => {
                const owned = raceSave.owned.includes(item.id);
                const equipped = raceSave.equipped.includes(item.id);
                const canAfford = raceSave.points >= item.price;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl p-1 ${
                          equipped
                            ? 'bg-gradient-to-br from-[#dff4e4] to-[#f4fbf5] ring-2 ring-[var(--accent)]/60 dark:from-[#244a37] dark:to-[#1a3326]'
                            : 'bg-gradient-to-br from-[#f8f6ee] to-[#edf4ee] ring-1 ring-[var(--line)] dark:from-[#233329] dark:to-[#1b2921]'
                        }`}
                      >
                        <AccessoryArtwork kind={item.kind} className="h-full w-full" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[var(--ink)]">
                          {accText[item.id] ?? item.name}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {owned
                            ? isEn
                              ? 'Unlocked'
                              : 'Desbloqueado'
                            : isEn
                            ? `${item.price} points`
                            : `${item.price} pontos`}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => handleBuyOrToggle(item)}
                      className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        equipped
                          ? 'bg-[var(--accent)] text-white'
                          : owned
                          ? 'bg-[var(--accent-soft)] text-[var(--ink)] hover:opacity-90'
                          : 'bg-[var(--gold-soft)] text-[#78530b] hover:opacity-90 dark:text-[#f5cf6e]'
                      }`}
                    >
                      {isEn
                        ? equipped
                          ? 'Equipped'
                          : owned
                          ? 'Equip'
                          : 'Buy'
                        : equipped
                        ? 'Usando'
                        : owned
                        ? 'Usar'
                        : 'Comprar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* Results Overlay */}
      {result ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291c]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="race-result-title"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-[var(--surface-pure)] p-6 text-center shadow-[0_24px_60px_rgba(16,41,28,0.28)] sm:p-7">
            {/* Celebration confetti for podium finishes */}
            {result.place <= 3 ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden"
              >
                {[
                  { left: '8%', color: '#f2c652', drift: '-14px', spin: '210deg', delay: '0s' },
                  { left: '19%', color: '#38a86b', drift: '18px', spin: '-240deg', delay: '0.08s' },
                  { left: '31%', color: '#e0768b', drift: '-10px', spin: '280deg', delay: '0.15s' },
                  { left: '44%', color: '#f2c652', drift: '16px', spin: '220deg', delay: '0.04s' },
                  { left: '56%', color: '#38a86b', drift: '-16px', spin: '-200deg', delay: '0.12s' },
                  { left: '68%', color: '#5c9ce6', drift: '12px', spin: '260deg', delay: '0.06s' },
                  { left: '80%', color: '#e0768b', drift: '-12px', spin: '-250deg', delay: '0.18s' },
                  { left: '91%', color: '#f2c652', drift: '10px', spin: '240deg', delay: '0.1s' },
                ].map((piece, i) => (
                  <span
                    key={i}
                    className="confetti-piece absolute top-0 h-2.5 w-1.5 rounded-sm"
                    style={{
                      left: piece.left,
                      backgroundColor: piece.color,
                      animationDelay: piece.delay,
                      ['--drift-x' as string]: piece.drift,
                      ['--spin' as string]: piece.spin,
                    }}
                  />
                ))}
              </div>
            ) : null}

            <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[#9e6e10]">
              {result.place === 1 ? (
                <Trophy className="h-7 w-7" aria-hidden="true" />
              ) : (
                <Shield className="h-7 w-7" aria-hidden="true" />
              )}
            </div>
            <h2
              id="race-result-title"
              className="font-display relative mt-3 text-3xl font-extrabold text-[var(--ink)]"
            >
              {resultTitle}
            </h2>
            <p className="relative mt-1.5 text-sm text-[var(--ink-muted)] tabular-nums">
              {isEn ? (
                <>
                  You finished in{' '}
                  <strong>{formatOrdinal(result.place, 'en')} place</strong> and
                  earned <strong>{result.awarded} points</strong>.
                </>
              ) : (
                <>
                  Você terminou em <strong>{result.place}º lugar</strong> e
                  ganhou <strong>{result.awarded} pontos</strong>.
                </>
              )}
            </p>

            {/* Podium with runner avatars */}
            <div className="relative mt-5 flex items-end justify-center gap-2.5 sm:gap-3">
              {[
                { idx: 1, place: 2, height: 'h-16', bg: 'bg-[#dde5e9]', text: 'text-[#31424c]' },
                { idx: 0, place: 1, height: 'h-24', bg: 'bg-[#f6da7e]', text: 'text-[#6e4a07]' },
                { idx: 2, place: 3, height: 'h-14', bg: 'bg-[#e6c3a4]', text: 'text-[#5b361a]' },
              ].map((slot) => {
                const runner = result.order[slot.idx];
                const slotLabel = formatOrdinal(slot.place, lang);
                return (
                  <div
                    key={slot.place}
                    className="flex w-24 flex-col items-center"
                  >
                    {runner ? (
                      <div className="-mb-1 h-14 w-14 sm:h-16 sm:w-16">
                        <RunnerSvg
                          person={runner.person}
                          laneIndex={slot.idx}
                          running={false}
                          equippedIds={
                            runner.isPlayer ? raceSave.equipped : []
                          }
                          variant="card"
                          className="h-full w-full drop-shadow-[0_4px_5px_rgba(16,41,28,0.2)]"
                        />
                      </div>
                    ) : null}
                    <div
                      className={`flex w-full flex-col items-center justify-between rounded-t-2xl px-2 py-2 ${slot.height} ${slot.bg} ${slot.text}`}
                    >
                      <span className="font-display text-lg font-extrabold leading-none">
                        {slotLabel}
                      </span>
                      <span className="w-full truncate text-xs font-bold">
                        {runner?.person.name ?? '—'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Full results table */}
            <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)] text-left text-sm tabular-nums">
              {result.order.map((r, i) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <span
                    className={
                      r.isPlayer
                        ? 'font-bold text-[var(--accent)]'
                        : 'font-medium text-[var(--ink)]'
                    }
                  >
                    {formatOrdinal(i + 1, lang)} · {r.person.name}
                    {r.isPlayer ? (isEn ? ' (You)' : ' (Você)') : ''}
                  </span>
                  <span className="font-semibold text-[var(--ink-muted)]">
                    {formatDecimal(r.time ?? 0, 2, lang)} s
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startRace}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                {isEn ? 'Race again' : 'Nova corrida'}
              </button>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-[var(--accent-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[#d5ebd9]"
              >
                {isEn ? 'View track & shop' : 'Ver pista e loja'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
