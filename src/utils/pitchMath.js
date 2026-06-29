const NOTE_NAMES = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B",
];

export function midiToFrequency(midi, a4 = 440) {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToMidi(frequency, a4 = 440) {
  return 12 * Math.log2(frequency / a4) + 69;
}

export function frequencyToNoteData(frequency, a4 = 440) {
  const midiFloat = frequencyToMidi(frequency, a4);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const note = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;

  return {
    note,
    octave,
    midi,
    cents,
    frequency,
    targetFrequency: midiToFrequency(midi, a4),
  };
}

export function findClosestString(frequency, strings, a4 = 440) {
  if (!frequency || !strings.length) return null;

  const detectedMidi = frequencyToMidi(frequency, a4);
  let closest = strings[0];
  let minDistance = Infinity;

  for (const string of strings) {
    const distance = Math.abs(detectedMidi - string.midi);
    if (distance < minDistance) {
      minDistance = distance;
      closest = string;
    }
  }

  return closest;
}

export function evaluatePitchAgainstString(
  frequency,
  targetString,
  a4 = 440,
  tolerance = 5
) {
  if (!frequency || !targetString) return null;

  const detectedMidi = frequencyToMidi(frequency, a4);
  const centsFromTarget = Math.round((detectedMidi - targetString.midi) * 100);
  const detectedNote = frequencyToNoteData(frequency, a4);

  return {
    detectedNote: detectedNote.note,
    detectedOctave: detectedNote.octave,
    frequency,
    targetString,
    targetFrequency: midiToFrequency(targetString.midi, a4),
    cents: centsFromTarget,
    status: getTuningStatus(centsFromTarget, tolerance),
  };
}

export function getMedian(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function getTuningStatus(cents, tolerance = 5) {
  if (cents === null || cents === undefined) return "idle";
  if (Math.abs(cents) <= tolerance) return "in-tune";
  return cents < 0 ? "flat" : "sharp";
}