import { getTuningStatus } from "../utils/pitchMath.js";
import styles from "./TunerGauge.module.css";

const TICKS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];
const MAX_ANGLE = 60;

const STATUS_CLASS = {
  idle: "",
  "in-tune": styles.inTune,
  flat: styles.flat,
  sharp: styles.sharp,
};

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function TunerGauge({ cents = null, tolerance = 5 }) {
  const clampedCents =
    cents === null ? 0 : Math.max(-50, Math.min(50, cents));
  const needleAngle = (clampedCents / 50) * MAX_ANGLE;
  const status = getTuningStatus(cents, tolerance);

  return (
    <div className={[styles.wrapper, STATUS_CLASS[status]].filter(Boolean).join(" ")}>
      <svg
        viewBox="0 0 300 175"
        className={styles.svg}
        role="img"
        aria-label={
          cents === null
            ? "Tuner gauge idle"
            : `Pitch offset ${cents > 0 ? `+${cents}` : cents} cents`
        }
      >
        <path
          d="M 48 91 A 118 118 0 0 1 252 91"
          fill="none"
          stroke="var(--gauge-track)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {TICKS.map((tick) => {
          const angle = (tick / 50) * MAX_ANGLE;
          const isMajor = tick % 25 === 0 || tick === 0;
          const outer = polarToCartesian(150, 150, 118, angle);
          const inner = polarToCartesian(
            150,
            150,
            isMajor ? 98 : 106,
            angle
          );

          return (
            <line
              key={tick}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              className={tick === 0 ? styles.tickCenter : styles.tickMark}
              strokeWidth={tick === 0 ? 3.5 : isMajor ? 2.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        <text x="34" y="108" className={styles.symbol}>♭</text>
        <text x="258" y="108" className={styles.symbol}>♯</text>

        <g
          className={styles.needle}
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: "150px 150px",
          }}
        >
          <line
            x1="150"
            y1="150"
            x2="150"
            y2="42"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>

        <circle cx="150" cy="150" r="8" className={styles.pivot} />
      </svg>

      <div className={styles.readout}>
        {cents === null
          ? "-- cents"
          : `${cents > 0 ? "+" : ""}${cents} cents`}
      </div>
    </div>
  );
}