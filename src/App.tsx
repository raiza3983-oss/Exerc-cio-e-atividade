/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AbcNumberGameView } from './components/AbcNumberGameView';
import { HomeView } from './components/HomeView';
import { MemoryGameView } from './components/MemoryGameView';
import { MobileTabBar } from './components/MobileTabBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RaceTrackView } from './components/RaceTrackView';
import { Screen, TopBar } from './components/TopBar';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import {
  AbcNumberMode,
  AbcNumberSave,
  loadAbcNumberSave,
  saveAbcNumberWin,
} from './game/abcNumberData';
import { CategoryId } from './game/categories';
import { loadProgress, ProgressMap, recordCategoryWin } from './game/progress';
import { loadRaceSave, RaceSave, saveRaceData } from './game/raceData';

function AppContent() {
  const { lang } = useLanguage();
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryId>('Natureza e plantas');
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [raceSave, setRaceSave] = useState<RaceSave>(() => loadRaceSave());
  const [abcSave, setAbcSave] = useState<AbcNumberSave>(() =>
    loadAbcNumberSave()
  );

  const openMemory = (category?: CategoryId) => {
    if (category) {
      setSelectedCategory(category);
    }
    setScreen('memory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRace = () => {
    setScreen('race');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAbc = () => {
    setScreen('abc');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordWin = (category: CategoryId, moves: number) => {
    const updated = recordCategoryWin(category, moves);
    setProgress(updated);
  };

  const handleUpdateRaceSave = (next: RaceSave) => {
    setRaceSave(next);
    saveRaceData(next);
  };

  const handleRecordAbcWin = (mode: AbcNumberMode, seconds: number) => {
    const updated = saveAbcNumberWin(mode, seconds);
    setAbcSave(updated);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        activeScreen={screen}
        onGoHome={goHome}
        onOpenMemory={() => openMemory()}
        onOpenRace={openRace}
        onOpenAbc={openAbc}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {screen === 'home' ? (
          <HomeView
            progress={progress}
            raceSave={raceSave}
            abcSave={abcSave}
            onStartMemory={openMemory}
            onStartRace={openRace}
            onStartAbc={openAbc}
          />
        ) : screen === 'memory' ? (
          <MemoryGameView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            progress={progress}
            onRecordWin={handleRecordWin}
            onGoHome={goHome}
          />
        ) : screen === 'abc' ? (
          <AbcNumberGameView
            save={abcSave}
            onRecordWin={handleRecordAbcWin}
            onGoHome={goHome}
          />
        ) : (
          <RaceTrackView
            raceSave={raceSave}
            onUpdateRaceSave={handleUpdateRaceSave}
            onGoHome={goHome}
          />
        )}
      </main>

      <footer className="hidden border-t border-[var(--line)] py-6 text-center text-xs text-[var(--ink-muted)] md:block">
        {lang === 'en'
          ? 'EXERCISE & ACTIVITY · Learning through play'
          : 'EXERCÍCIO E ATIVIDADE · Aprender brincando'}
      </footer>

      <MobileTabBar
        activeScreen={screen}
        onGoHome={goHome}
        onOpenMemory={() => openMemory()}
        onOpenRace={openRace}
        onOpenAbc={openAbc}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}
