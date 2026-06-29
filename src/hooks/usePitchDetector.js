import { useCallback, useEffect, useRef, useState } from "react";
import { PitchDetector } from "pitchy";
import { getMedian } from "../utils/pitchMath";

const DEFAULT_OPTIONS = {
  fftSize: 4096,
  minClarity: 0.9,
  minVolumeDecibels: -30,
  minFreq: 60,
  maxFreq: 1200,
  smoothingWindow: 5,
  silenceTimeoutMs: 1200,
  uiUpdateIntervalMs: 40,
};

export function usePitchDetector(userOptions = {}) {
  const options = { ...DEFAULT_OPTIONS, ...userOptions };

  const [micStatus, setMicStatus] = useState("starting"); // starting | listening | suspended | error
  const [reading, setReading] = useState({ pitch: null, clarity: 0, timestamp: 0 });
  const [error, setError] = useState(null);

  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const rafIdRef = useRef(null);
  const recentPitchesRef = useRef([]);
  const lastValidTimeRef = useRef(0);
  const lastUiCommitRef = useRef(0);
  const mutedUntilRef = useRef(0);
  const runIdRef = useRef(0);

  const cleanup = useCallback(() => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    recentPitchesRef.current = [];
  }, []);

  const muteFor = useCallback((durationMs) => {
    mutedUntilRef.current = performance.now() + durationMs;
    recentPitchesRef.current = [];
    setReading({ pitch: null, clarity: 0, timestamp: performance.now() });
  }, []);

  const initMic = useCallback(async () => {
    const currentRunId = ++runIdRef.current;
    cleanup();
    setError(null);
    setMicStatus("starting");

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus("error");
      setError("Microphone access requires a modern browser over HTTPS or localhost.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      // Guard against StrictMode remounts or rapid retries
      if (runIdRef.current !== currentRunId) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();

      const source = audioCtx.createMediaStreamSource(stream);
      const lowPass = audioCtx.createBiquadFilter();
      lowPass.type = "lowpass";
      lowPass.frequency.value = options.maxFreq;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = options.fftSize;

      source.connect(lowPass);
      lowPass.connect(analyser);

      const detector = PitchDetector.forFloat32Array(analyser.fftSize);
      detector.minVolumeDecibels = options.minVolumeDecibels;
      const inputBuffer = new Float32Array(detector.inputLength);

      audioCtxRef.current = audioCtx;
      streamRef.current = stream;

      if (audioCtx.state === "suspended") {
        setMicStatus("suspended");
        const resumeOnGesture = async () => {
          if (audioCtxRef.current?.state === "suspended") {
            await audioCtxRef.current.resume();
            setMicStatus("listening");
          }
        };
        window.addEventListener("pointerdown", resumeOnGesture, { once: true });
        window.addEventListener("keydown", resumeOnGesture, { once: true });
      } else {
        setMicStatus("listening");
      }

      const detectLoop = (timestamp) => {
        if (runIdRef.current !== currentRunId) return;

        if (timestamp < mutedUntilRef.current || audioCtx.state !== "running") {
          rafIdRef.current = requestAnimationFrame(detectLoop);
          return;
        }

        analyser.getFloatTimeDomainData(inputBuffer);
        const [rawPitch, rawClarity] = detector.findPitch(
          inputBuffer,
          audioCtx.sampleRate
        );

        const isValid =
          rawClarity >= options.minClarity &&
          rawPitch >= options.minFreq &&
          rawPitch <= options.maxFreq;

        if (isValid) {
          lastValidTimeRef.current = timestamp;
          recentPitchesRef.current.push(rawPitch);
          if (recentPitchesRef.current.length > options.smoothingWindow) {
            recentPitchesRef.current.shift();
          }
        } else if (
          timestamp - lastValidTimeRef.current > options.silenceTimeoutMs
        ) {
          recentPitchesRef.current = [];
        }

        if (timestamp - lastUiCommitRef.current >= options.uiUpdateIntervalMs) {
          lastUiCommitRef.current = timestamp;
          const smoothed = getMedian(recentPitchesRef.current);
          setReading({
            pitch: smoothed,
            clarity: smoothed ? rawClarity : 0,
            timestamp,
          });
        }

        rafIdRef.current = requestAnimationFrame(detectLoop);
      };

      rafIdRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      if (runIdRef.current !== currentRunId) return;
      cleanup();
      setMicStatus("error");
      setError(
        err.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow mic access and retry."
          : `Could not access microphone: ${err.message}`
      );
    }
  }, [
    cleanup,
    options.fftSize,
    options.maxFreq,
    options.minClarity,
    options.minFreq,
    options.minVolumeDecibels,
    options.silenceTimeoutMs,
    options.smoothingWindow,
    options.uiUpdateIntervalMs,
  ]);

  useEffect(() => {
    initMic();
    return () => {
      runIdRef.current += 1;
      cleanup();
    };
  }, [initMic, cleanup]);

  return { micStatus, reading, error, retry: initMic, muteFor };
}