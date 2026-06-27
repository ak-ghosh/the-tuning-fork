import { useMemo, useState } from "react";
import { TUNINGS, IN_TUNE_CENTS_TOLERANCE } from "./constants/tunings";
import { findClosestString, frequencyToNoteData } from "./utils/pitchMath";
import { usePitchDetector } from "./hooks/usePitchDetector";
import { TunerHeader } from "./components/TunerHeader";
import { TunerGauge } from "./components/TunerGauge";
import { NoteDisplay } from "./components/NoteDisplay";
import { StringSelector } from "./components/StringSelector";
import { MicControls } from "./components/MicControls";
import styles from "./App.module.css";

export default function App() {
  const [selectedTuningId, setSelectedTuningId] = useState("standard");
  const [a4Freq, setA4Freq] = useState(440);

  const { isListening, pitch, clarity, error, start, stop } =
    usePitchDetector();

  const currentTuning = TUNINGS[selectedTuningId];

  const noteData = useMemo(
    () => (pitch ? frequencyToNoteData(pitch, a4Freq) : null),
    [pitch, a4Freq]
  );

  const closestString = useMemo(
    () =>
      pitch ? findClosestString(pitch, currentTuning.strings, a4Freq) : null,
    [pitch, currentTuning.strings, a4Freq]
  );

  return (
    <main className={styles.appShell}>
      <div className={styles.tunerCard}>
        <TunerHeader
          selectedTuningId={selectedTuningId}
          onSelectTuning={setSelectedTuningId}
          a4Freq={a4Freq}
          onChangeA4={setA4Freq}
        />

        <TunerGauge
          cents={noteData?.cents ?? null}
          tolerance={IN_TUNE_CENTS_TOLERANCE}
        />

        <NoteDisplay
          noteData={noteData}
          tolerance={IN_TUNE_CENTS_TOLERANCE}
        />

        <StringSelector
          strings={currentTuning.strings}
          a4Freq={a4Freq}
          activeStringNumber={closestString?.number ?? null}
          detectedCents={noteData?.cents ?? null}
          tolerance={IN_TUNE_CENTS_TOLERANCE}
        />

        <MicControls
          isListening={isListening}
          clarity={clarity}
          error={error}
          onStart={start}
          onStop={stop}
        />
      </div>
    </main>
  );
}