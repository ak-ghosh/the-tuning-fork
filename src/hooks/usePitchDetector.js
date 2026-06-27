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

  const [isListening, setIsListening] = useState(false);
  const [pitch, setPitch] = useState(null);
  const [clarity, setClarity] = useState(0);
  const [error, setError] = useState(null);

  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const rafIdRef = useRef(null);
  const recentPitchesRef = useRef([]);
  const lastValidTimeRef = useRef(0);
  const lastUiCommitRef = useRef(0);
  const isMountedRef = useRef(true);

  const stop = useCallback(() => {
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
    setIsListening(false);
    setPitch(null);
    setClarity(0);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    stop();

    if (!navigator.mediaDevices?.getUserMedia) {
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

      if (!isMountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);

      // Trim high-frequency pick scratch and room hiss before pitch detection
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
      setIsListening(true);

      const detectLoop = (timestamp) => {
        analyser.getFloatTimeDomainData(inputBuffer);
        const [rawPitch, rawClarity] = detector.findPitch(
          inputBuffer,
          audioCtx.sampleRate
        );

        const isValidReading =
          rawClarity >= options.minClarity &&
          rawPitch >= options.minFreq &&
          rawPitch <= options.maxFreq;

        if (isValidReading) {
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

        // Throttle React state updates (~25 fps) while CSS transitions smooth motion
        if (timestamp - lastUiCommitRef.current >= options.uiUpdateIntervalMs) {
          lastUiCommitRef.current = timestamp;
          const smoothed = getMedian(recentPitchesRef.current);
          setPitch(smoothed);
          setClarity(smoothed ? rawClarity : 0);
        }

        rafIdRef.current = requestAnimationFrame(detectLoop);
      };

      rafIdRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      stop();
      setError(
        err.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow mic access in your browser settings."
          : `Could not access microphone: ${err.message}`
      );
    }
  }, [
    options.fftSize,
    options.maxFreq,
    options.minClarity,
    options.minFreq,
    options.minVolumeDecibels,
    options.silenceTimeoutMs,
    options.smoothingWindow,
    options.uiUpdateIntervalMs,
    stop,
  ]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stop();
    };
  }, [stop]);

  return { isListening, pitch, clarity, error, start, stop };
}