// Note frequency mappings and utilities

export interface Note {
  name: string;
  octave: number;
  frequency: number;
}

export interface TuningPreset {
  name: string;
  notes: Note[];
}

// Standard guitar tuning frequencies (E2, A2, D3, G3, B3, E4)
const STANDARD_TUNING_FREQUENCIES = [
  82.41, // E2
  110.0, // A2
  146.83, // D3
  196.0, // G3
  246.94, // B3
  329.63, // E4
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Convert frequency to note name and octave
 */
export function frequencyToNote(frequency: number): Note {
  // A4 = 440 Hz is our reference
  const A4 = 440;
  const C0 = A4 * Math.pow(2, -4.75); // C0 frequency
  
  if (frequency <= 0) {
    return { name: '-', octave: 0, frequency: 0 };
  }

  const halfSteps = 12 * Math.log2(frequency / C0);
  const noteIndex = Math.round(halfSteps) % 12;
  const octave = Math.floor(halfSteps / 12);

  return {
    name: NOTE_NAMES[noteIndex],
    octave,
    frequency,
  };
}

/**
 * Calculate how many cents off the detected frequency is from the target note
 * Positive = sharp, Negative = flat
 */
export function getCentsOff(detectedFreq: number, targetFreq: number): number {
  if (detectedFreq <= 0 || targetFreq <= 0) return 0;
  return Math.floor(1200 * Math.log2(detectedFreq / targetFreq));
}

/**
 * Get the closest note frequency from a detected frequency
 */
export function getClosestNoteFrequency(frequency: number): number {
  const note = frequencyToNote(frequency);
  const A4 = 440;
  const C0 = A4 * Math.pow(2, -4.75);
  
  const noteIndex = NOTE_NAMES.indexOf(note.name);
  const halfSteps = note.octave * 12 + noteIndex;
  
  return C0 * Math.pow(2, halfSteps / 12);
}

/**
 * Tuning presets
 */
export const TUNING_PRESETS: TuningPreset[] = [
  {
    name: 'Standard (E A D G B E)',
    notes: STANDARD_TUNING_FREQUENCIES.map((freq, i) => ({
      ...frequencyToNote(freq),
      frequency: freq,
    })),
  },
  {
    name: 'Drop D (D A D G B E)',
    notes: [
      { name: 'D', octave: 2, frequency: 73.42 },
      { name: 'A', octave: 2, frequency: 110.0 },
      { name: 'D', octave: 3, frequency: 146.83 },
      { name: 'G', octave: 3, frequency: 196.0 },
      { name: 'B', octave: 3, frequency: 246.94 },
      { name: 'E', octave: 4, frequency: 329.63 },
    ],
  },
  {
    name: 'Half Step Down (Eb Ab Db Gb Bb Eb)',
    notes: STANDARD_TUNING_FREQUENCIES.map((freq) => {
      const newFreq = freq * Math.pow(2, -1 / 12);
      return {
        ...frequencyToNote(newFreq),
        frequency: newFreq,
      };
    }),
  },
  {
    name: 'Open G (D G D G B D)',
    notes: [
      { name: 'D', octave: 2, frequency: 73.42 },
      { name: 'G', octave: 2, frequency: 98.0 },
      { name: 'D', octave: 3, frequency: 146.83 },
      { name: 'G', octave: 3, frequency: 196.0 },
      { name: 'B', octave: 3, frequency: 246.94 },
      { name: 'D', octave: 4, frequency: 293.66 },
    ],
  },
];
