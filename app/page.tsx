'use client';

import { useState, useRef } from 'react';
import { useAudioContext } from '@/lib/hooks/useAudioContext';
import { TunerDisplay } from '@/components/TunerDisplay';
import { Visualizer } from '@/components/Visualizer';
import { TuningSelector } from '@/components/TuningSelector';
import { PermissionOverlay } from '@/components/PermissionOverlay';
import { Settings, Info } from 'lucide-react';

export default function Home() {
  const { frequency, volume, isActive, error, startAudio, stopAudio } = useAudioContext();
  const [selectedTuning, setSelectedTuning] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleStartAudio = async () => {
    await startAudio();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Permission Overlay */}
      {!isActive && !error && <PermissionOverlay onRequestPermission={handleStartAudio} />}

      {/* Error State */}
      {error && (
        <div className="fixed inset-0 bg-slate-900 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-3">
              Microphone Access Denied
            </h2>
            <p className="text-slate-400 mb-6">
              {error}
            </p>
            <button
              onClick={handleStartAudio}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Main App */}
      {isActive && (
        <div className="flex flex-col min-h-screen">
          {/* Header */}
          <header className="flex items-center justify-between p-4 border-b border-slate-800">
            <h1 className="text-2xl font-bold text-white">Tuner</h1>
            <div className="flex items-center gap-2">
              <TuningSelector
                selectedTuning={selectedTuning}
                onTuningChange={setSelectedTuning}
              />
              <button
                onClick={() => setShowInfo(!showInfo)}
                className="p-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Info Panel */}
          {showInfo && (
            <div className="bg-slate-800/50 border-b border-slate-700 p-4">
              <div className="max-w-2xl mx-auto text-sm text-slate-300">
                <p className="mb-2">
                  <strong className="text-white">How to use:</strong> Play a single note on your guitar. 
                  The tuner will detect the pitch and show you how many cents sharp or flat you are.
                </p>
                <p>
                  <strong className="text-white">Tip:</strong> Aim to get within ±5 cents for perfect tuning.
                </p>
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-2xl">
              {/* Tuner Display */}
              <TunerDisplay frequency={frequency} volume={volume} />

              {/* Visualizer */}
              <div className="mt-8">
                <Visualizer
                  audioContext={audioContextRef.current}
                  analyser={analyserRef.current}
                  isActive={isActive}
                />
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="p-4 text-center text-sm text-slate-500">
            <p>Audio is processed locally. No data is sent to any server.</p>
          </footer>
        </div>
      )}
    </div>
  );
}
