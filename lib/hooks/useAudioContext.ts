'use client';

import { useEffect, useRef, useState } from 'react';
import { detectPitch, calculateRMS } from '../audio/pitchDetector';

export interface AudioContextState {
  isActive: boolean;
  frequency: number;
  volume: number;
  error: string | null;
}

export function useAudioContext() {
  const [state, setState] = useState<AudioContextState>({
    isActive: false,
    frequency: -1,
    volume: 0,
    error: null,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startAudio = async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      streamRef.current = stream;

      // Create audio context
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      // Create analyser node
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 4096; // Higher FFT size for better low-frequency resolution
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      // Connect microphone to analyser
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      setState((prev) => ({ ...prev, isActive: true, error: null }));

      // Start analysis loop
      analyzeAudio();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to access microphone';
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  };

  const stopAudio = () => {
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;

    setState({
      isActive: false,
      frequency: -1,
      volume: 0,
      error: null,
    });
  };

  const analyzeAudio = () => {
    if (!analyserRef.current || !audioContextRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.fftSize;
    const dataArray = new Float32Array(bufferLength);

    const analyze = () => {
      if (!analyser || !audioContextRef.current) return;

      analyser.getFloatTimeDomainData(dataArray);

      // Calculate volume (RMS)
      const volume = calculateRMS(dataArray);

      // Only detect pitch if volume is above threshold
      let frequency = -1;
      if (volume > 0.01) {
        frequency = detectPitch(dataArray, audioContextRef.current.sampleRate);
      }

      setState((prev) => ({
        ...prev,
        frequency,
        volume,
      }));

      animationFrameRef.current = requestAnimationFrame(analyze);
    };

    analyze();
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  return {
    ...state,
    startAudio,
    stopAudio,
  };
}
