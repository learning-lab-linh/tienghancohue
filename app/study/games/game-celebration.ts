import confetti from "canvas-confetti";

export const victoryNotes = [
  { frequency: 523.25, delay: 0 },
  { frequency: 659.25, delay: 0.11 },
  { frequency: 783.99, delay: 0.22 },
  { frequency: 1046.5, delay: 0.36 },
] as const;

function playVictorySound() {
  try {
    const audio = new AudioContext();
    const start = audio.currentTime;
    for (const note of victoryNotes) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const noteStart = start + note.delay;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(note.frequency, noteStart);
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.18, noteStart + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.22);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.23);
    }
    window.setTimeout(() => void audio.close(), 900);
  } catch {
    // Some browsers or device policies may disable Web Audio.
  }
}

export function playGameCelebration() {
  playVictorySound();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#9ec4ff", "#f6c453", "#ffffff", "#0941a2", "#ff7185"];
  confetti({ particleCount: 100, spread: 76, startVelocity: 44, origin: { x: 0.2, y: 0.72 }, colors, disableForReducedMotion: true });
  confetti({ particleCount: 100, spread: 76, startVelocity: 44, origin: { x: 0.8, y: 0.72 }, colors, disableForReducedMotion: true });
}
