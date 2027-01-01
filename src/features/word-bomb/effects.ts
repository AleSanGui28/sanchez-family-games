import type { Settings } from "./config";
export function effects() {
  let audio: AudioContext | undefined;
  return {
    unlock() {
      try {
        if (window.AudioContext) {
          audio ??= new AudioContext();
          void audio.resume().catch(() => {});
        }
      } catch {
        /* Audio is optional. */
      }
    },
    tick(high: boolean) {
      if (!audio || audio.state !== "running") return;
      const now = audio.currentTime;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = "triangle";
      tone.frequency.setValueAtTime(high ? 1450 : 960, now);
      tone.frequency.exponentialRampToValueAtTime(
        high ? 720 : 480,
        now + 0.035,
      );
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + 0.055);
    },
    blast(s: Settings) {
      if (s.vibration) navigator.vibrate?.([100, 40, 160]);
      if (!audio || !s.sound) return;
      const now = audio.currentTime;
      for (const [delay, start, end] of [
        [0, 240, 38],
        [0.12, 480, 120],
        [0.21, 720, 220],
      ]) {
        const tone = audio.createOscillator(),
          gain = audio.createGain();
        tone.type = delay ? "sine" : "triangle";
        tone.frequency.setValueAtTime(start, now + delay);
        tone.frequency.exponentialRampToValueAtTime(end, now + delay + 0.25);
        gain.gain.setValueAtTime(delay ? 0.16 : 0.4, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.36);
        tone.connect(gain).connect(audio.destination);
        tone.start(now + delay);
        tone.stop(now + delay + 0.38);
      }
    },
    dispose() {
      void audio?.close();
      audio = undefined;
    },
  };
}
