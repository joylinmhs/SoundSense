import React, { useState, useEffect } from 'react';
import Card from '../UI/Card';
import Button from '../UI/Button';
import { playTone } from '../../utils/audioEngine';

const EarDetectionGame = ({ onBack, onUpdateStats }) => {
  const [targetEar, setTargetEar] = useState(null); // 'left' or 'right'
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const startNewRound = () => {
    const randomEar = Math.random() < 0.5 ? 'left' : 'right';
    setTargetEar(randomEar);
    setFeedback(null);
  };

  useEffect(() => {
    startNewRound();
  }, []);

  const handlePlaySound = () => {
    if (targetEar && !isPlaying) {
      setIsPlaying(true);
      const panValue = targetEar === 'left' ? -1 : 1;
      playTone(1000, 1000, 0.1, panValue);
      setTimeout(() => setIsPlaying(false), 1200);
    }
  };

  const handleAnswer = (selected) => {
    if (feedback || isPlaying) return;

    const isCorrect = selected === targetEar;
    setAttempts(prev => prev + 1);
    if (isCorrect) {
      setCorrect(prev => prev + 1);
      setFeedback({ type: 'success', message: '✅ Correct!' });
    } else {
      setFeedback({ type: 'error', message: `❌ Wrong! It was the ${targetEar} ear` });
    }

    if (onUpdateStats) {
      onUpdateStats(isCorrect);
    }
  };

  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

  return (
    <Card style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '40px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1rem' }}>
          ← Back to Training
        </button>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>Score: {correct}/{attempts}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Accuracy: {accuracy}%</div>
        </div>
      </div>

      <h2 style={{ marginBottom: '8px' }}>Ear Detection</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
        Identify which ear the sound is playing in.
      </p>
      <p style={{ fontSize: '0.75rem', color: 'var(--success-color)', marginBottom: '24px' }}>
        🛡️ Volume is kept at safe levels to protect your hearing
      </p>

      <div style={{ marginBottom: '40px' }}>
        <Button 
          variant="primary" 
          onClick={handlePlaySound}
          disabled={isPlaying}
          style={{ width: '120px', height: '120px', borderRadius: '50%', fontSize: '1.25rem', boxShadow: '0 8px 20px rgba(37, 99, 235, 0.2)' }}
        >
          {isPlaying ? '...' : '▶ Play'}
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', maxWidth: '400px', margin: '0 auto' }}>
        <Button
          variant="secondary"
          onClick={() => handleAnswer('left')}
          disabled={!!feedback || isPlaying}
          style={{ 
            padding: '30px', 
            fontSize: '1.25rem',
            backgroundColor: feedback && targetEar === 'left' ? 'var(--success-color)' : '',
            color: feedback && targetEar === 'left' ? 'white' : ''
          }}
        >
          Left Ear
        </Button>
        <Button
          variant="secondary"
          onClick={() => handleAnswer('right')}
          disabled={!!feedback || isPlaying}
          style={{ 
            padding: '30px', 
            fontSize: '1.25rem',
            backgroundColor: feedback && targetEar === 'right' ? 'var(--success-color)' : '',
            color: feedback && targetEar === 'right' ? 'white' : ''
          }}
        >
          Right Ear
        </Button>
      </div>

      {feedback && (
        <div style={{ marginTop: '32px', animation: 'fadeIn 0.3s ease-in' }}>
          <p style={{ 
            fontSize: '1.25rem', 
            fontWeight: 'bold', 
            color: feedback.type === 'success' ? 'var(--success-color)' : 'var(--danger-color)',
            marginBottom: '16px'
          }}>
            {feedback.message}
          </p>
          <Button variant="primary" onClick={startNewRound}>Next Round</Button>
        </div>
      )}
    </Card>
  );
};

export default EarDetectionGame;
