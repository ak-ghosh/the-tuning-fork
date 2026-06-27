import { midiToFrequency, getTuningStatus } from "../utils/pitchMath";
import { playReferenceTone } from "../utils/tonePlayer";
import styles from "./StringSelector.module.css";

export function StringSelector({
  strings,
  a4Freq,
  activeStringNumber,
  detectedCents,
  tolerance = 5,
}) {
  const status = getTuningStatus(detectedCents, tolerance);

  return (
    <section aria-label="Reference strings">
      <p className={styles.hint}>Click any string to hear its reference tone</p>
      <div className={styles.grid}>
        {strings.map((string) => {
          const freq = midiToFrequency(string.midi, a4Freq);
          const isActive = activeStringNumber === string.number;
          const isInTune = isActive && status === "in-tune";

          return (
            <button
              key={string.number}
              type="button"
              className={[
                styles.button,
                isActive && styles.active,
                isInTune && styles.inTune,
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => playReferenceTone(freq)}
              title={`Play string ${string.number} (${string.label}, ${freq.toFixed(1)} Hz)`}
            >
              <span className={styles.stringNum}>#{string.number}</span>
              <span className={styles.stringNote}>{string.label}</span>
              <span className={styles.stringHz}>{freq.toFixed(0)} Hz</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}