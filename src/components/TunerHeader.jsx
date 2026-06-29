import { TUNINGS } from "../constants/tunings";
import styles from "./TunerHeader.module.css";

export function TunerHeader({
  selectedTuningId,
  onSelectTuning,
  a4Freq,
  onChangeA4,
  autoMode,
  onToggleAutoMode,
}) {
  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <h1 className={styles.title}>Guitar Tuner</h1>

        <button
          type="button"
          role="switch"
          aria-checked={autoMode}
          className={styles.autoToggle}
          onClick={onToggleAutoMode}
        >
          <span>Auto Mode</span>
          <span
            className={[
              styles.switchTrack,
              autoMode && styles.switchTrackOn,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className={styles.switchThumb} />
          </span>
        </button>
      </div>

      <div className={styles.controls}>
        <label className={styles.controlGroup}>
          <span>Tuning</span>
          <select
            className={styles.field}
            value={selectedTuningId}
            onChange={(e) => onSelectTuning(e.target.value)}
          >
            {Object.values(TUNINGS).map((tuning) => (
              <option key={tuning.id} value={tuning.id}>
                {tuning.name}
              </option>
            ))}
          </select>
        </label>

        <label className={`${styles.controlGroup} ${styles.a4Group}`}>
          <span>A4 (Hz)</span>
          <input
            className={styles.field}
            type="number"
            min={415}
            max={465}
            step={1}
            value={a4Freq}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (parsed >= 415 && parsed <= 465) onChangeA4(parsed);
            }}
          />
        </label>
      </div>
    </header>
  );
}