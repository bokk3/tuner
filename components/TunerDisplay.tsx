'use client';

import { frequencyToNote, getCentsOff, getClosestNoteFrequency } from '@/lib/audio/noteUtils';
import { useMemo } from 'react';

interface TunerDisplayProps {
  frequency: number;
  volume: number;
}

export function TunerDisplay({ frequency, volume }: TunerDisplayProps) {
  const tuningInfo = useMemo(() => {
    if (frequency <= 0) {
      return {
        note: { name: '-', octave: 0, frequency: 0 },
        centsOff: 0,
        isInTune: false,
      };
    }

    const note = frequencyToNote(frequency);
    const targetFreq = getClosestNoteFrequency(frequency);
    const centsOff = getCentsOff(frequency, targetFreq);
    const isInTune = Math.abs(centsOff) < 5; // Within 5 cents is "in tune"

    return { note, centsOff, isInTune };
  }, [frequency]);

  const { note, centsOff, isInTune } = tuningInfo;

  // Calculate needle rotation (-50 to +50 cents = -90deg to +90deg)
  const needleRotation = Math.max(-90, Math.min(90, (centsOff / 50) * 90));

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      {/* Note Display */}
      <div className="text-center">
        <div className="text-8xl font-bold text-white mb-2">
          {note.name}
          {note.octave > 0 && (
            <span className="text-4xl text-slate-400">{note.octave}</span>
          )}
        </div>
        {frequency > 0 && (
          <div className="text-lg text-slate-400">
            {frequency.toFixed(2)} Hz
          </div>
        )}
      </div>

      {/* Tuning Gauge */}
      <div className="relative w-full max-w-md h-40">
        {/* Background arc */}
        <svg
          viewBox="0 0 200 100"
          className="w-full h-full"
          style={{ overflow: 'visible' }}
        >
          {/* Gauge background */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="rgb(51, 65, 85)" // slate-700
            strokeWidth="8"
          />
          
          {/* Center zone (green) */}
          <path
            d="M 90 25 A 80 80 0 0 1 110 25"
            fill="none"
            stroke="rgb(34, 197, 94)" // green-500
            strokeWidth="8"
          />
          
          {/* Tick marks */}
          {[-50, -25, 0, 25, 50].map((cents) => {
            const angle = (cents / 50) * 90;
            const rad = ((angle - 90) * Math.PI) / 180;
            const x1 = 100 + 70 * Math.cos(rad);
            const y1 = 90 + 70 * Math.sin(rad);
            const x2 = 100 + 80 * Math.cos(rad);
            const y2 = 90 + 80 * Math.sin(rad);
            
            return (
              <line
                key={cents}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgb(148, 163, 184)" // slate-400
                strokeWidth="2"
              />
            );
          })}
          
          {/* Needle */}
          <line
            x1="100"
            y1="90"
            x2="100"
            y2="30"
            stroke={isInTune ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'} // green-500 : red-500
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              transformOrigin: '100px 90px',
              transform: `rotate(${needleRotation}deg)`,
              transition: 'transform 0.1s ease-out',
            }}
          />
          
          {/* Center dot */}
          <circle cx="100" cy="90" r="4" fill="rgb(148, 163, 184)" />
        </svg>
      </div>

      {/* Cents Display */}
      <div className="text-center">
        <div
          className={`text-3xl font-bold ${
            isInTune
              ? 'text-green-500'
              : centsOff > 0
              ? 'text-red-500'
              : 'text-yellow-500'
          }`}
        >
          {frequency > 0 ? (
            <>
              {centsOff > 0 ? '+' : ''}
              {centsOff} cents
            </>
          ) : (
            '---'
          )}
        </div>
        <div className="text-sm text-slate-400 mt-1">
          {isInTune && frequency > 0 ? '✓ In Tune' : frequency > 0 ? (centsOff > 0 ? 'Sharp ↑' : 'Flat ↓') : 'Play a note'}
        </div>
      </div>

      {/* Volume indicator */}
      <div className="w-full max-w-md">
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-100"
            style={{ width: `${Math.min(100, volume * 500)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
