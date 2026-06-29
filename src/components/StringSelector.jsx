import { midiToFrequency } from "../utils/pitchMath";
import styles from "./StringSelector.module.css";

export function StringSelector({
  strings,
  a4Freq,
  autoMode,
  activeStringNumber,
  selectedStringNumber,
  tunedStrings,
  onSelectString,
  onPlayTone,
}) {
  return (
    <section aria-label="Guitar strings">
      <p className={styles.hint}>
        {autoMode
          ? "Pluck any string — closest match is judged automatically"
          : "Select a string to tune it until marked ✓"}
      </p>

      <div className={styles.grid}>
        {strings.map((string) => {
          const freq = midiToFrequency(string.midi, a4Freq);
          const isTuned = tunedStrings.has(string.number);
          const isActive = activeStringNumber === string.number;
          const isSelected = !autoMode && selectedStringNumber === string.number;

          return (
            <div key={string.number} className={styles.slot}>
              <button
                type="button"
                className={[
                  styles.button,
                  autoMode && styles.autoReadonly,
                  isActive && !isTuned && styles.active,
                  isSelected && styles.selected,
                  isTuned && styles.tuned,
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  if (!autoMode) onSelectString(string.number);
                }}
                aria-pressed={isSelected}
                aria-label={`String ${string.number} ${string.label}${isTuned ? ", tuned" : ""}`}
              >
                {isTuned && (
                  <span className={styles.tickBadge} aria-hidden="true">
                    ✓
                  </span>
                )}
                <span className={styles.stringNum}>#{string.number}</span>
                <span className={styles.stringNote}>{string.label}</span>
                <span className={styles.stringHz}>{freq.toFixed(0)} Hz</span>
              </button>

              <button
                type="button"
                className={styles.toneBtn}
                onClick={() => onPlayTone(freq)}
                title={`Play ${string.label} reference tone (${freq.toFixed(1)} Hz)`}
                aria-label={`Play ${string.label} reference tone`}
              >
                ♪
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}