'use client';

import { TUNING_PRESETS } from '@/lib/audio/noteUtils';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface TuningSelectorProps {
  selectedTuning: number;
  onTuningChange: (index: number) => void;
}

export function TuningSelector({ selectedTuning, onTuningChange }: TuningSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
      >
        <span className="text-sm font-medium">
          {TUNING_PRESETS[selectedTuning].name}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute top-full left-0 mt-2 w-64 bg-slate-800 rounded-lg shadow-xl z-20 overflow-hidden">
            {TUNING_PRESETS.map((preset, index) => (
              <button
                key={index}
                onClick={() => {
                  onTuningChange(index);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 hover:bg-slate-700 transition-colors ${
                  index === selectedTuning ? 'bg-slate-700' : ''
                }`}
              >
                <div className="text-sm font-medium text-white">
                  {preset.name}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {preset.notes.map((n) => n.name).join(' ')}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
