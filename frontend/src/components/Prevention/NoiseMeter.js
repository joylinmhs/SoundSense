import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Badge from '../UI/Badge';
import { useNoiseAnalyzer } from '../../hooks/useNoiseAnalyzer';
import { 
  updateExposureStats, 
  getExposureData, 
} from '../../utils/preventionStats';

const NoiseMeter = ({ tests }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [exposureData, setExposureData] = useState(getExposureData());
  const [alert, setAlert] = useState(null);
  
  const { isCalibrating, baseline, currentLevel, status } = useNoiseAnalyzer(isRecording);
  
  const sustainedTimerRef = useRef(0);

  // Auto-start on mount
  useEffect(() => {
    setIsRecording(true);
  }, []);

  // Sync exposure stats every second if monitoring
  useEffect(() => {
    if (status !== 'monitoring') return;
    
    const interval = setInterval(() => {
      updateExposureStats(currentLevel, 1);
      setExposureData(getExposureData());
    }, 1000);

    return () => clearInterval(interval);
  }, [status, currentLevel]);

  // Sustained Danger Logic: > 40 for 8s
  useEffect(() => {
    if (status !== 'monitoring') {
      sustainedTimerRef.current = 0;
      return;
    }

    if (currentLevel > 40) {
      sustainedTimerRef.current += 1;
      if (sustainedTimerRef.current >= 8) {
        setAlert({ 
          type: 'danger', 
          text: "🚨 HIGH EXPOSURE: Sustained loud noise detected. Please use hearing protection." 
        });
      }
    } else {
      sustainedTimerRef.current = 0;
      if (alert?.type === 'danger') setAlert(null);
    }
  }, [currentLevel, status, alert?.type]);

  const [lastLabel, setLastLabel] = useState('Quiet');

  const getClassification = (val) => {
    if (status === 'calibrating') return { label: 'Calibrating...', color: '#f59e0b' };
    
    // Hysteresis logic: use a margin of 2 units to prevent flickering
    let newLabel = lastLabel;
    
    if (val < 3) newLabel = 'Very Quiet';
    else if (val < 13 && lastLabel !== 'Very Quiet') newLabel = 'Quiet';
    else if (val > 17 && val < 28) newLabel = 'Moderate';
    else if (val > 32 && val < 43) newLabel = 'Loud';
    else if (val > 47) newLabel = 'Very Loud';

    // Simple threshold fallback for initial or large jumps
    if (val < 5 && lastLabel === 'Moderate') newLabel = 'Quiet';
    if (val > 30 && lastLabel === 'Quiet') newLabel = 'Moderate';
    if (val > 45 && lastLabel === 'Moderate') newLabel = 'Loud';
    if (val < 25 && lastLabel === 'Loud') newLabel = 'Moderate';

    if (newLabel !== lastLabel) {
      setLastLabel(newLabel);
    }

    const map = {
      'Very Quiet': { label: 'Very Quiet', color: '#10b981' },
      'Quiet': { label: 'Quiet', color: '#34d399' },
      'Moderate': { label: 'Moderate', color: '#f59e0b' },
      'Loud': { label: 'Loud', color: '#f97316' },
      'Very Loud': { label: 'Very Loud', color: '#ef4444' },
      'Calibrating...': { label: 'Calibrating...', color: '#f59e0b' }
    };

    return map[newLabel] || map['Quiet'];
  };

  const classification = getClassification(currentLevel);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AnimatePresence mode="wait">
        {alert && (
          <motion.div 
            key="alert"
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              background: alert.type === 'danger' ? '#fee2e2' : '#f1f5f9',
              color: alert.type === 'danger' ? '#ef4444' : 'var(--text-secondary)',
              padding: '16px 20px',
              borderRadius: '12px',
              fontSize: '0.875rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              border: `1px solid ${alert.type === 'danger' ? '#fecaca' : '#e2e8f0'}`,
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)'
            }}>
              <span style={{ fontSize: '1.25rem' }}>{alert.type === 'danger' ? '⚠️' : 'ℹ️'}</span>
              {alert.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#fff7ed', padding: '10px', borderRadius: '10px', color: '#f97316' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <h3 style={{ margin: 0 }}>Intelligent Prevention Layer</h3>
        </div>
        {isRecording && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <motion.div 
              animate={{ 
                scale: [1, 1.4, 1],
                opacity: [1, 0.5, 1]
              }}
              transition={{ 
                repeat: Infinity, 
                duration: 1.5,
                ease: "easeInOut"
              }}
              style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                background: status === 'calibrating' ? '#f59e0b' : '#10b981'
              }}
            />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {status === 'calibrating' ? 'CALIBRATING...' : 'LIVE MONITORING'}
            </span>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '32px' }}>
        {/* Left: Live Monitoring */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <motion.div 
            layout
            style={{ 
              padding: '40px 24px', 
              background: '#f8fafc', 
              borderRadius: '20px', 
              border: '1px solid var(--card-border)', 
              textAlign: 'center',
              position: 'relative',
              minHeight: '220px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <AnimatePresence mode="wait">
              {status === 'calibrating' ? (
                <motion.div 
                  key="calibrating"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  transition={{ duration: 0.4 }}
                >
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f59e0b', marginBottom: '8px' }}>Environment Calibration</div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Collecting baseline silence. Please wait...</p>
                </motion.div>
              ) : status === 'error' ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ color: '#ef4444' }}
                >
                  <p>Microphone access denied or error.</p>
                  <button onClick={() => window.location.reload()} style={{ padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Retry</button>
                </motion.div>
              ) : (
                <motion.div 
                  key="monitoring"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.1em', marginBottom: '8px' }}>ESTIMATED NOISE LEVEL</div>
                  <motion.div 
                    animate={{ 
                      scale: currentLevel > 40 ? [1, 1.05, 1] : 1,
                      color: classification.color
                    }}
                    transition={{ duration: 0.3 }}
                    style={{ 
                      fontSize: '5rem', 
                      fontWeight: '900', 
                      lineHeight: 1
                    }}
                  >
                    {currentLevel}
                  </motion.div>
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: '16px' }}
                  >
                    <span style={{ 
                      padding: '8px 20px', 
                      background: classification.color + '20', 
                      color: classification.color, 
                      borderRadius: '99px', 
                      fontSize: '0.875rem', 
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {classification.label}
                    </span>
                  </motion.div>
                  <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '24px', opacity: 0.7 }}>
                    Based on relative microphone input.<br/>Not clinically calibrated.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <button 
            className={`btn ${isRecording ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setIsRecording(!isRecording)} 
            style={{ width: '100%', padding: '16px', fontSize: '1rem' }}
          >
            {isRecording ? (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg> STOP ANALYSIS</>
            ) : (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg> START ANALYSIS</>
            )}
          </button>
        </div>

        {/* Right: Insights & Recs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <motion.div 
              whileHover={{ y: -5 }}
              style={{ padding: '20px', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600, marginBottom: '8px' }}>DAILY EXPOSURE</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <strong style={{ fontSize: '1.75rem', fontWeight: 800 }}>{Math.round(exposureData.totalListeningTime)}</strong>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>mins</span>
              </div>
            </motion.div>
            <motion.div 
              whileHover={{ y: -5 }}
              style={{ padding: '20px', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600, marginBottom: '8px' }}>ENVIRONMENT</span>
              <Badge level={classification.label.includes('Quiet') ? 'Low' : classification.label.includes('Loud') ? 'High' : 'Medium'} />
            </motion.div>
          </div>
          
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0, textAlign: 'center' }}>
            Privacy: No audio is recorded or sent to servers. Processing happens entirely in your browser.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NoiseMeter;
