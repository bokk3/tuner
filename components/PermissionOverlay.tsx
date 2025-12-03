'use client';

import { Mic } from 'lucide-react';

interface PermissionOverlayProps {
  onRequestPermission: () => void;
}

export function PermissionOverlay({ onRequestPermission }: PermissionOverlayProps) {
  return (
    <div className="fixed inset-0 bg-slate-900 flex items-center justify-center p-4 z-50">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl p-8 text-center">
        <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mic className="w-10 h-10 text-blue-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-3">
          Guitar Tuner
        </h1>
        
        <p className="text-slate-400 mb-8">
          This app needs access to your microphone to detect the pitch of your guitar strings.
        </p>
        
        <button
          onClick={onRequestPermission}
          className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
        >
          Enable Microphone
        </button>
        
        <p className="text-xs text-slate-500 mt-4">
          Your audio is processed locally and never sent to any server.
        </p>
      </div>
    </div>
  );
}
