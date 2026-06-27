let toneContext = null;
let activeOscillator = null;

function getToneContext() {
  if (!toneContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    toneContext = new AudioCtx();
  }
  if (toneContext.state === "suspended") {
    toneContext.resume();
  }
  return toneContext;
}

export function playReferenceTone(frequency, durationSec = 1.6) {
  const ctx = getToneContext();

  if (activeOscillator) {
    try {
      activeOscillator.stop();
    } catch {
      // Already stopped
    }
  }

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1400, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec);
  activeOscillator = osc;
}