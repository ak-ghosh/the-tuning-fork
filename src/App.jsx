import { useCallback, useState } from "react";
import {
  TUNINGS,
  IN_TUNE_CENTS_TOLERANCE,
  CONFIRM_HOLD_MS,
} from "./constants/tunings";
import { playReferenceTone } from "./utils/tonePlayer";
import { usePitchDetector } from "./hooks/usePitchDetector";
import { useTuningSession } from "./hooks/useTuningSession";
import { TunerHeader } from "./components/TunerHeader";
import { TunerGauge } from "./components/TunerGauge";
import { NoteDisplay } from "./components/NoteDisplay";
import { StringSelector } from "./components/StringSelector";
import { MicControls } from "./components/MicControls";
import styles from "./App.module.css";

export default function App() {
  const [selectedTuningId, setSelectedTuningId] = useState("standard");
  const [a4Freq, setA4Freq] = useState(440);

  const currentTuning = TUNINGS[selectedTuningId];

  const { micStatus, reading, error, retry, muteFor } = usePitchDetector();

  const {
    autoMode,
    toggleAutoMode,
    selectedStringNumber,
    selectString,
    activeString,
    evaluation,
    tunedStrings,
    allTuned,
    confirmProgress,
    startOver,
  } = useTuningSession({
    strings: currentTuning.strings,
    a4Freq,
    reading,
    tolerance: IN_TUNE_CENTS_TOLERANCE,
    confirmHoldMs: CONFIRM_HOLD_MS,
  });

  const handlePlayTone = useCallback(
    (frequency) => {
      // Pause mic evaluation briefly so the reference tone doesn't self-trigger
      muteFor(1700);
      playReferenceTone(frequency, 1.5);
    },
    [muteFor]
  );

  const activeIsTuned = activeString
    ? tunedStrings.has(activeString.number)
    : false;

  return (
    <main className={styles.appShell}>
      <div className={styles.tunerCard}>
        <TunerHeader
          selectedTuningId={selectedTuningId}
          onSelectTuning={setSelectedTuningId}
          a4Freq={a4Freq}
          onChangeA4={setA4Freq}
          autoMode={autoMode}
          onToggleAutoMode={toggleAutoMode}
        />

        <TunerGauge
          cents={evaluation?.cents ?? null}
          tolerance={IN_TUNE_CENTS_TOLERANCE}
        />

        <NoteDisplay
          evaluation={evaluation}
          activeString={activeString}
          a4Freq={a4Freq}
          autoMode={autoMode}
          isTuned={activeIsTuned}
          confirmProgress={confirmProgress}
        />

        <StringSelector
          strings={currentTuning.strings}
          a4Freq={a4Freq}
          autoMode={autoMode}
          activeStringNumber={activeString?.number ?? null}
          selectedStringNumber={selectedStringNumber}
          tunedStrings={tunedStrings}
          onSelectString={selectString}
          onPlayTone={handlePlayTone}
        />

        <MicControls
          micStatus={micStatus}
          clarity={reading.clarity}
          error={error}
          tunedCount={tunedStrings.size}
          totalStrings={currentTuning.strings.length}
          allTuned={allTuned}
          onStartOver={startOver}
          onRetryMic={retry}
        />
      </div>
    </main>
  );
}