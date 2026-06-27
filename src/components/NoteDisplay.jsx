import { getTuningStatus } from "../utils/pitchMath";
import styles from "./NoteDisplay.module.css";

const STATUS_LABELS = {
  idle: "Pluck a string",
  "in-tune": "In Tune",
  flat: "Too Flat — Tune Up",
  sharp: "Too Sharp — Tune Down",
};

const STATUS_CLASS = {
  idle: "",
  "in-tune": styles.inTune,
  flat: styles.flat,
  sharp: styles.sharp,
};

export function NoteDisplay({ noteData, tolerance = 5 }) {
  const status = getTuningStatus(noteData?.cents ?? null, tolerance);

  return (
    <section
      className={[styles.display, STATUS_CLASS[status]].filter(Boolean).join(" ")}
      aria-live="polite"
    >
      <div className={styles.noteMain}>
        <span className={styles.noteLetter}>
          {noteData ? noteData.note : "—"}
        </span>
        {noteData && (
          <span className={styles.noteOctave}>{noteData.octave}</span>
        )}
      </div>

      <div className={styles.noteMeta}>
        <span className={styles.frequencyReadout}>
          {noteData ? `${noteData.frequency.toFixed(1)} Hz` : "0.0 Hz"}
        </span>
        <span className={styles.statusBadge}>{STATUS_LABELS[status]}</span>
      </div>
    </section>
  );
}