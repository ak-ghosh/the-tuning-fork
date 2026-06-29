export const TUNINGS = {
  standard: {
    id: "standard",
    name: "Standard (EADGBE)",
    strings: [
      { number: 6, label: "E2", midi: 40 },
      { number: 5, label: "A2", midi: 45 },
      { number: 4, label: "D3", midi: 50 },
      { number: 3, label: "G3", midi: 55 },
      { number: 2, label: "B3", midi: 59 },
      { number: 1, label: "E4", midi: 64 },
    ],
  },
  dropD: {
    id: "dropD",
    name: "Drop D (DADGBE)",
    strings: [
      { number: 6, label: "D2", midi: 38 },
      { number: 5, label: "A2", midi: 45 },
      { number: 4, label: "D3", midi: 50 },
      { number: 3, label: "G3", midi: 55 },
      { number: 2, label: "B3", midi: 59 },
      { number: 1, label: "E4", midi: 64 },
    ],
  },
  halfStepDown: {
    id: "halfStepDown",
    name: "Half-Step Down (Eb)",
    strings: [
      { number: 6, label: "D#2", midi: 39 },
      { number: 5, label: "G#2", midi: 44 },
      { number: 4, label: "C#3", midi: 49 },
      { number: 3, label: "F#3", midi: 54 },
      { number: 2, label: "A#3", midi: 58 },
      { number: 1, label: "D#4", midi: 63 },
    ],
  },
  dadgad: {
    id: "dadgad",
    name: "DADGAD",
    strings: [
      { number: 6, label: "D2", midi: 38 },
      { number: 5, label: "A2", midi: 45 },
      { number: 4, label: "D3", midi: 50 },
      { number: 3, label: "G3", midi: 55 },
      { number: 2, label: "A3", midi: 57 },
      { number: 1, label: "D4", midi: 62 },
    ],
  },
};

export const IN_TUNE_CENTS_TOLERANCE = 5;
export const CONFIRM_HOLD_MS = 650;