import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useNoiseAnalyzer Hook
 * A production-grade audio analysis hook that handles calibration and stable monitoring.
 */
export const useNoiseAnalyzer = (isActive = false) => {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [baseline, setBaseline] = useState(-100);
  const [status, setStatus] = useState('idle'); // idle, calibrating, monitoring, error

  // Audio Context & Nodes
  const audioCtxRef = useRef(null);
  const analyzerRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  
  // Logic State (Refs to avoid stale closures in RAF loop)
  const isCalibratingRef = useRef(false);
  const baselineRef = useRef(-100);
  const samplesRef = useRef([]);
  const readingsRef = useRef([]); // For moving average

  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    analyzerRef.current = null;
    setStatus('idle');
    setIsCalibrating(false);
    setCurrentLevel(0);
    console.log("Audio analyzer cleanup completed.");
  }, []);

  const initializeAudio = useCallback(async () => {
    try {
      console.log("Initializing audio analyzer...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const analyzer = ctx.createAnalyser();
      analyzer.fftSize = 2048; // Higher resolution for accuracy
      
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyzer);
      
      audioCtxRef.current = ctx;
      analyzerRef.current = analyzer;
      
      return true;
    } catch (err) {
      console.error("Microphone access denied or audio error:", err);
      setStatus('error');
      return false;
    }
  }, []);

  const startAnalysis = useCallback(async () => {
    const success = await initializeAudio();
    if (!success) return;

    console.log("Calibration started...");
    setStatus('calibrating');
    setIsCalibrating(true);
    isCalibratingRef.current = true;
    samplesRef.current = [];
    readingsRef.current = [];
    
    const calibrationStartTime = Date.now();
    const dataArray = new Float32Array(analyzerRef.current.fftSize);

    const loop = () => {
      if (!analyzerRef.current) return;
      
      analyzerRef.current.getFloatTimeDomainData(dataArray);
      
      // 1. RMS Calculation
      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sumSquares += dataArray[i] * dataArray[i];
      }
      const rms = Math.sqrt(sumSquares / dataArray.length);
      
      // 2. dBFS Calculation (Relative to 0dBFS max)
      const dbfs = rms > 0 ? 20 * Math.log10(rms) : -100;

      const elapsed = Date.now() - calibrationStartTime;

      if (isCalibratingRef.current) {
        // --- CALIBRATION MODE ---
        samplesRef.current.push(dbfs);
        
        if (elapsed >= 2000) {
          // Finish calibration
          const avgBaseline = samplesRef.current.reduce((a, b) => a + b, 0) / samplesRef.current.length;
          baselineRef.current = avgBaseline;
          setBaseline(avgBaseline);
          setIsCalibrating(false);
          isCalibratingRef.current = false;
          setStatus('monitoring');
          console.log(`Calibration completed: ${avgBaseline.toFixed(2)} dBFS`);
        }
      } else {
        // --- MONITORING MODE ---
        // Normalize relative to baseline (0-60 scale)
        let relative = dbfs - baselineRef.current;
        if (relative < 0) relative = 0;
        relative = Math.min(60, relative);

        // Smoothing (Moving average over last 40 frames for stability)
        readingsRef.current = [...readingsRef.current.slice(-39), relative];
        const avg = readingsRef.current.reduce((a, b) => a + b, 0) / readingsRef.current.length;
        
        // Final exponential smoothing for "liquid" feel (low-pass filter)
        setCurrentLevel(prev => {
          const alpha = 0.15; // Lower = more stable, higher = more responsive
          const result = (alpha * avg) + (1 - alpha) * prev;
          return Math.round(result);
        });
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);
  }, [initializeAudio]);

  useEffect(() => {
    if (isActive) {
      startAnalysis();
    } else {
      cleanup();
    }
    return () => cleanup();
  }, [isActive, startAnalysis, cleanup]);

  return { isCalibrating, baseline, currentLevel, status };
};
