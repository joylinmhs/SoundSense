import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useNoiseMonitor Hook
 * Encapsulates stable, calibrated, and smoothed noise monitoring using Web Audio API.
 */
export const useNoiseMonitor = (isActive = false) => {
  const [level, setLevel] = useState(0);
  const [status, setStatus] = useState('idle'); // idle, calibrating, monitoring, error
  const [trend, setTrend] = useState([]); // Mini trend graph (last 10s)
  
  const audioCtxRef = useRef(null);
  const analyzerRef = useRef(null);
  const streamRef = useRef(null);
  const readingsRef = useRef([]); // Moving average window
  const baselineRef = useRef(-100); // Baseline dBFS
  const calibrationSamplesRef = useRef([]);
  const sustainedDangerRef = useRef(0); // Counter for sustained danger
  const animationFrameRef = useRef(null);

  const stopMonitoring = useCallback(() => {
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
    setLevel(0);
  }, []);

  const startMonitoring = useCallback(async () => {
    try {
      if (audioCtxRef.current) return;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContext();
      analyzerRef.current = audioCtxRef.current.createAnalyser();
      analyzerRef.current.fftSize = 512;
      
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      source.connect(analyzerRef.current);

      const dataArray = new Float32Array(analyzerRef.current.fftSize);
      
      setStatus('calibrating');
      const startTime = Date.now();
      calibrationSamplesRef.current = [];
      readingsRef.current = [];
      sustainedDangerRef.current = 0;

      const updateLoop = () => {
        if (!analyzerRef.current) return;
        
        analyzerRef.current.getFloatTimeDomainData(dataArray);
        
        // 1. Compute RMS
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / dataArray.length);
        
        // 2. Compute dBFS (Relative dB)
        // reference level 1.0 (max digital volume)
        let dbfs = 20 * Math.log10(rms || 0.00001); 

        const now = Date.now();
        const elapsed = now - startTime;

        if (elapsed < 2000) {
          // Calibration Phase
          calibrationSamplesRef.current.push(dbfs);
        } else {
          if (status === 'calibrating') {
            // End Calibration
            const sumBaseline = calibrationSamplesRef.current.reduce((a, b) => a + b, 0);
            baselineRef.current = sumBaseline / calibrationSamplesRef.current.length;
            setStatus('monitoring');
          }

          // 3. Normalize relative to baseline
          // We want a scale of 0-60. 
          // baselineRef.current is the "zero" point.
          let relative = dbfs - baselineRef.current;
          if (relative < 0) relative = 0;
          relative = Math.min(60, relative);

          // 4. Smoothing (Moving Average over ~10 samples)
          readingsRef.current = [...readingsRef.current.slice(-11), relative];
          const smoothed = readingsRef.current.reduce((a, b) => a + b, 0) / readingsRef.current.length;
          
          setLevel(Math.round(smoothed));

          // 5. Trend Update (every ~1s)
          if (Math.round(elapsed) % 1000 < 20) {
             setTrend(prev => [...prev.slice(-9), Math.round(smoothed)]);
          }
        }

        animationFrameRef.current = requestAnimationFrame(updateLoop);
      };

      updateLoop();
    } catch (err) {
      console.error("Noise monitoring failed:", err);
      setStatus('error');
    }
  }, [status]);

  useEffect(() => {
    if (isActive) {
      startMonitoring();
    } else {
      stopMonitoring();
    }
    return () => stopMonitoring();
  }, [isActive]);

  const getClassification = (val) => {
    if (status === 'calibrating') return { label: 'Calibrating...', color: '#f59e0b' };
    if (val < 5) return { label: 'Very Quiet', color: '#10b981' };
    if (val < 15) return { label: 'Quiet', color: '#34d399' };
    if (val < 30) return { label: 'Moderate', color: '#f59e0b' };
    if (val < 45) return { label: 'Loud', color: '#f97316' };
    return { label: 'Very Loud', color: '#ef4444' };
  };

  return { level, status, trend, classification: getClassification(level) };
};
