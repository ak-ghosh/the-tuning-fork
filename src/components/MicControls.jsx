import styles from "./MicControls.module.css";

export function MicControls({ isListening, clarity, error, onStart, onStop }) {
  const clarityPercent = Math.round(clarity * 100);

  return (
    <footer className={styles.controls}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          {error}
        </div>
      )}

      <div className={styles.actionRow}>
        <button
          type="button"
          className={[styles.micBtn, isListening && styles.listening]
            .filter(Boolean)
            .join(" ")}
          onClick={isListening ? onStop : onStart}
        >
          {isListening ? "Stop Tuner" : "Start Tuner"}
        </button>

        {isListening && (
          <div className={styles.clarityMeter} title="Pitch detection confidence">
            <span>Signal</span>
            <div className={styles.clarityTrack}>
              <div
                className={styles.clarityFill}
                style={{ width: `${clarityPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}