import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  evaluatePitchAgainstString,
  findClosestString,
} from "../utils/pitchMath";

export function useTuningSession({
  strings,
  a4Freq,
  reading,
  tolerance = 5,
  confirmHoldMs = 650,
}) {
  const [autoMode, setAutoMode] = useState(true);
  const [selectedStringNumber, setSelectedStringNumber] = useState(null);
  const [tunedStrings, setTunedStrings] = useState(() => new Set());
  const [confirmProgress, setConfirmProgress] = useState(0);

  const holdStringRef = useRef(null);
  const holdStartRef = useRef(null);

  // Reset progress whenever the tuning preset or A4 reference changes
  useEffect(() => {
    setTunedStrings(new Set());
    setSelectedStringNumber(null);
    setConfirmProgress(0);
    holdStringRef.current = null;
    holdStartRef.current = null;
  }, [strings, a4Freq]);

  const activeString = useMemo(() => {
    if (autoMode) {
      return reading.pitch
        ? findClosestString(reading.pitch, strings, a4Freq)
        : null;
    }
    return strings.find((s) => s.number === selectedStringNumber) ?? null;
  }, [autoMode, reading.pitch, strings, a4Freq, selectedStringNumber]);

  const evaluation = useMemo(() => {
    if (!reading.pitch || !activeString) return null;
    return evaluatePitchAgainstString(
      reading.pitch,
      activeString,
      a4Freq,
      tolerance
    );
  }, [reading.pitch, activeString, a4Freq, tolerance]);

  // Confirm a string as ticked once it stays within tolerance for confirmHoldMs
  useEffect(() => {
    const stringNum = activeString?.number ?? null;
    const isInTune = evaluation?.status === "in-tune";
    const alreadyTuned = stringNum !== null && tunedStrings.has(stringNum);

    if (!isInTune || stringNum === null || alreadyTuned) {
      holdStringRef.current = null;
      holdStartRef.current = null;
      setConfirmProgress(0);
      return;
    }

    const now = reading.timestamp || performance.now();

    if (holdStringRef.current !== stringNum || holdStartRef.current === null) {
      holdStringRef.current = stringNum;
      holdStartRef.current = now;
      setConfirmProgress(0);
      return;
    }

    const elapsed = now - holdStartRef.current;
    const progress = Math.min(1, elapsed / confirmHoldMs);
    setConfirmProgress(progress);

    if (elapsed >= confirmHoldMs) {
      setTunedStrings((prev) => {
        if (prev.has(stringNum)) return prev;
        const next = new Set(prev);
        next.add(stringNum);
        return next;
      });
      holdStringRef.current = null;
      holdStartRef.current = null;
      setConfirmProgress(0);
    }
  }, [reading, activeString, evaluation, tunedStrings, confirmHoldMs]);

  const toggleAutoMode = useCallback(() => {
    setAutoMode((prev) => {
      const next = !prev;
      // Clear manual selection when toggling so manual mode asks the user to pick
      if (!next) setSelectedStringNumber(null);
      return next;
    });
    holdStringRef.current = null;
    holdStartRef.current = null;
    setConfirmProgress(0);
  }, []);

  const selectString = useCallback((stringNumber) => {
    setSelectedStringNumber(stringNumber);
    holdStringRef.current = null;
    holdStartRef.current = null;
    setConfirmProgress(0);
  }, []);

  const startOver = useCallback(() => {
    setTunedStrings(new Set());
    setSelectedStringNumber(null);
    setConfirmProgress(0);
    holdStringRef.current = null;
    holdStartRef.current = null;
  }, []);

  return {
    autoMode,
    toggleAutoMode,
    selectedStringNumber,
    selectString,
    activeString,
    evaluation,
    tunedStrings,
    allTuned: tunedStrings.size === strings.length,
    confirmProgress,
    startOver,
  };
}