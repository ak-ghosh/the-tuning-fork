import { midiToFrequency } from "../utils/pitchMath";
import styles from "./NoteDisplay.module.css";

const STATUS_CLASS = {
  idle: "",
  "in-tune": styles.inTune,
  flat: styles.flat,
  sharp: styles.sharp,
};

export function NoteDisplay({
  evaluation,
  activeString,
  a4Freq,
  autoMode,
  isTuned,
  confirmProgress,
}) {
  const status = evaluation?.status ?? (isTuned ? "in-tune" : "idle");

  let badgeText = "Pluck a string";
  if (!autoMode && !activeString) {
    badgeText = "Pick a string below";
  } else if (isTuned && (!evaluation || evaluation.status === "in-tune")) {
    badgeText = "Tuned ✓";
  } else if (evaluation?.status === "in-tune") {
    badgeText = "Hold steady…";
  } else if (evaluation?.status === "flat") {
    badgeText = "Too Flat — Tune Up";
  } else if (evaluation?.status === "sharp") {
    badgeText = "Too Sharp — Tune Down";
  } else if (!autoMode && activeString) {
    badgeText = `Pluck string #${activeString.number} (${activeString.label})`;
  }

  const targetHz = activeString
    ? midiToFrequency(activeString.midi, a4Freq).toFixed(1)
    : null;

  return (
    <section
      className={[styles.display, STATUS_CLASS[status]]
        .filter(Boolean)
        .join(" ")}
      aria-live="polite"
    >
      <div className={styles.targetLabel}>
        {activeString
          ? `Target: String #${activeString.number} · ${activeString.label} (${targetHz} Hz)`
          : autoMode
            ? "Auto-detecting closest string"
            : "Manual mode — select a string"}
      </div>

      <div className={styles.noteMain}>
        <span className={styles.noteLetter}>
          {evaluation ? evaluation.detectedNote : activeString ? activeString.label.replace(/\d+$/, "") : "—"}
        </span>
        <span className={styles.noteOctave}>
          {evaluation
            ? evaluation.detectedOctave
            : activeString
              ? activeString.label.match(/\d+$/)?.[0]
              : ""}
        </span>
      </div>

      <div className={styles.noteMeta}>
        <span className={styles.frequencyReadout}>
          {evaluation ? `${evaluation.frequency.toFixed(1)} Hz` : "0.0 Hz"}
        </span>
        <span className={styles.statusBadge}>{badgeText}</span>
      </div>

      <div
        className={[
          styles.confirmTrack,
          confirmProgress > 0 && styles.confirmTrackVisible,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden={confirmProgress === 0}
      >
        <div
          className={styles.confirmFill}
          style={{ width: `${Math.round(confirmProgress * 100)}%` }}
        />
      </div>
    </section>
  );
}