import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { playFrequency } from '../../utils/audioUtils';
import { predictRisk, average } from '../../utils/mlModel';
import { saveTestResult } from '../../services/db';
import { startSession, updateVolumeBehavior, getBehaviorStats } from '../../utils/behaviorTracker';
import Card from '../UI/Card';
import Button from '../UI/Button';

const frequencies = [250, 500, 1000, 2000, 4000, 8000];

const HearingTest = ({ user }) => {
  const navigate = useNavigate();
  const [testStarted, setTestStarted] = useState(false);
  const [currentEar, setCurrentEar] = useState('left');
  const [freqIndex, setFreqIndex] = useState(0);
  const [volume, setVolume] = useState(5);
  const [leftEarResults, setLeftEarResults] = useState([]);
  const [rightEarResults, setRightEarResults] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const activeSoundRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close();
      }
    };
  }, []);

  useEffect(() => { setVolume(5); }, [freqIndex, currentEar]);

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => {
      if (activeSoundRef.current) activeSoundRef.current.stop();
      setIsPlaying(true);
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();
      
      const sound = playFrequency(audioCtxRef.current, frequencies[freqIndex], currentEar, volume);
      activeSoundRef.current = sound;
      
      setTimeout(() => {
        if (activeSoundRef.current === sound) {
          sound.stop();
          setIsPlaying(false);
        }
      }, 500);
    }, 1000);

    return () => {
      clearInterval(interval);
      if (activeSoundRef.current) activeSoundRef.current.stop();
    };
  }, [freqIndex, currentEar, volume, testStarted]);

  const handleStartTest = () => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();
    startSession();
    setTestStarted(true);
  };

  const handleIHearIt = async () => {
    if (currentEar === 'left') {
      const newResults = [...leftEarResults, volume];
      setLeftEarResults(newResults);
      if (freqIndex < frequencies.length - 1) {
        setFreqIndex(freqIndex + 1);
      } else {
        setCurrentEar('right');
        setFreqIndex(0);
      }
    } else {
      const newResults = [...rightEarResults, volume];
      setRightEarResults(newResults);
      if (freqIndex < frequencies.length - 1) {
        setFreqIndex(freqIndex + 1);
      } else {
        const stats = getBehaviorStats();
        const avgLeft = average(leftEarResults);
        const avgRight = average(newResults);
        const { label, reason } = await predictRisk(leftEarResults, newResults, stats, 0);
        
        const testData = {
          leftEar: leftEarResults, rightEar: newResults,
          avgLeft, avgRight, riskScore: label, riskReason: reason
        };
        const docId = await saveTestResult(user.uid, testData);
        navigate(`/report/${docId}`, { state: { result: { id: docId, ...testData, date: new Date().toISOString() } } });
      }
    }
  };

  const handleVolumeDown = () => {
    setVolume(v => {
      const newV = Math.max(0, v - 5);
      updateVolumeBehavior(newV);
      return newV;
    });
  };

  const handleVolumeUp = () => {
    setVolume(v => {
      const newV = Math.min(100, v + 5);
      updateVolumeBehavior(newV);
      return newV;
    });
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto' }}>
      <AnimatePresence mode="wait">
        {!testStarted ? (
          <motion.div
            key="start"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
          >
            <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
              <h2 style={{ marginBottom: '16px' }}>Ready for your Hearing Test?</h2>
              <p style={{ marginBottom: '32px' }}>Find a quiet place and connect your headphones. The test will take about 2 minutes.</p>
              <Button variant="primary" onClick={handleStartTest} style={{ fontSize: '1.125rem', padding: '12px 32px' }}>
                Begin Audio Test
              </Button>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="test"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
              <motion.h2 
                key={currentEar}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '32px' }}
              >
                Testing: <span style={{ color: currentEar === 'left' ? 'var(--primary-color)' : 'var(--danger-color)' }}>{currentEar.toUpperCase()} EAR</span>
              </motion.h2>
              
              <div style={{ margin: '32px 0', padding: '32px', background: 'var(--bg-color)', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
                {isPlaying && (
                  <motion.div 
                    initial={{ scale: 0, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity }}
                    style={{ 
                      position: 'absolute', 
                      top: '50%', 
                      left: '50%', 
                      width: '100px', 
                      height: '100px', 
                      background: 'var(--primary-color)', 
                      borderRadius: '50%', 
                      marginLeft: '-50px', 
                      marginTop: '-50px',
                      zIndex: 0
                    }}
                  />
                )}
                <motion.p 
                  key={frequencies[freqIndex]}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 16px', color: 'var(--text-primary)', position: 'relative', zIndex: 1 }}
                >
                  {frequencies[freqIndex]} Hz
                </motion.p>
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Volume Level</span>
                    <strong>{volume}%</strong>
                  </div>
                  <div style={{ width: '100%', height: '12px', background: 'var(--card-border)', borderRadius: '99px', overflow: 'hidden' }}>
                    <motion.div 
                      animate={{ width: `${volume}%` }}
                      style={{ height: '100%', background: 'var(--primary-color)' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '32px' }}>
                <Button variant="secondary" onClick={handleVolumeDown}>Decrease Vol (-)</Button>
                <Button variant="secondary" onClick={handleVolumeUp}>Increase Vol (+)</Button>
              </div>

              <Button variant="success" onClick={handleIHearIt} style={{ padding: '16px 48px', fontSize: '1.25rem', borderRadius: '99px' }}>
                I Hear It
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HearingTest;
