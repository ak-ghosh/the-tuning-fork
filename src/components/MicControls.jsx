import styles from "./MicControls.module.css";

export function MicControls({
  micStatus,
  clarity,
  error,
  tunedCount,
  totalStrings,
  allTuned,
  onStartOver,
  onRetryMic,
}) {
  const clarityPercent = Math.round(clarity * 100);

  return (
    <footer className={styles.controls}>
      {error && (
        <div className={`${styles.banner} ${styles.errorBanner}`} role="alert">
          <span>{error}</span>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={onRetryMic}
          >
            Retry Mic
          </button>
        </div>
      )}

      {micStatus === "suspended" && !error && (
        <div className={`${styles.banner} ${styles.infoBanner}`} role="status">
          <span>Click anywhere on the page to activate live microphone audio.</span>
        </div>
      )}

      <div className={styles.statusRow}>
        <span className={styles.micIndicator}>
          <span
            className={[
              styles.dot,
              micStatus === "listening" && styles.dotLive,
            ]
              .filter(Boolean)
              .join(" ")}
          />
          {micStatus === "listening"
            ? "Mic active"
            : micStatus === "starting"
              ? "Starting mic…"
              : micStatus === "suspended"
                ? "Mic waiting for click"
                : "Mic unavailable"}
        </span>

        <span
          className={[
            styles.progressText,
            allTuned && styles.progressComplete,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {allTuned
            ? "All strings tuned ✓"
            : `${tunedCount} / ${totalStrings} tuned`}
        </span>
      </div>

      <div className={styles.actionRow}>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={onStartOver}
        >
          Start Over
        </button>

        <div className={styles.clarityMeter} title="Pitch detection confidence">
          <span>Signal</span>
          <div className={styles.clarityTrack}>
            <div
              className={styles.clarityFill}
              style={{ width: `${clarityPercent}%` }}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}