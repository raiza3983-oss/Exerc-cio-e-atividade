let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {
      // Ignore autoplay resume rejection before user gesture.
    });
  }
  return audioContext;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
  delaySeconds = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delaySeconds;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.02);
}

export function playFlipSound() {
  playTone(440, 85, 'triangle', 0.055);
}

export function playMatchSound() {
  playTone(523.25, 130, 'sine', 0.08, 0);
  playTone(659.25, 150, 'sine', 0.08, 0.09);
  playTone(783.99, 220, 'sine', 0.07, 0.18);
}

export function playMismatchSound() {
  playTone(290, 120, 'triangle', 0.05, 0);
  playTone(240, 160, 'triangle', 0.045, 0.1);
}

export function playVictorySound() {
  playTone(523.25, 140, 'sine', 0.09, 0);
  playTone(659.25, 140, 'sine', 0.09, 0.12);
  playTone(783.99, 140, 'sine', 0.09, 0.24);
  playTone(1046.5, 340, 'sine', 0.1, 0.36);
}

export function playCountdownBeep() {
  playTone(520, 120, 'triangle', 0.065, 0);
}

export function playRaceStartSound() {
  playTone(587.33, 95, 'sine', 0.075, 0);
  playTone(880, 220, 'sine', 0.085, 0.12);
}

export function playFinishSound() {
  playTone(659.25, 120, 'sine', 0.08, 0);
  playTone(783.99, 130, 'sine', 0.08, 0.1);
  playTone(1046.5, 280, 'sine', 0.09, 0.22);
}

export function playPurchaseSound() {
  playTone(659.25, 80, 'triangle', 0.06, 0);
  playTone(987.77, 160, 'sine', 0.07, 0.07);
}

export function speakText(text: string, lang: 'pt' | 'en' = 'pt') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'pt-BR';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers.
  }
}

export function speakPortuguese(text: string) {
  speakText(text, 'pt');
}

export function cancelSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore.
  }
}
