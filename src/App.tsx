/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { HomeView } from './components/HomeView';
import { MemoryGameView } from './components/MemoryGameView';
import { MobileTabBar } from './components/MobileTabBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RaceTrackView } from './components/RaceTrackView';
import { Screen, TopBar } from './components/TopBar';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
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

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        activeScreen={screen}
        onGoHome={goHome}
        onOpenMemory={() => openMemory()}
        onOpenRace={openRace}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {screen === 'home' ? (
          <HomeView
            progress={progress}
            raceSave={raceSave}
            onStartMemory={openMemory}
            onStartRace={openRace}
          />
        ) : screen === 'memory' ? (
          <MemoryGameView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            progress={progress}
            onRecordWin={handleRecordWin}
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
