import React, { useState, useEffect } from 'react';
import Card from '../UI/Card';
import Button from '../UI/Button';
import { playTone } from '../../utils/audioEngine';

const VolumeSensitivityGame = ({ onBack, onUpdateStats }) => {
  const levels = [0.1, 0.08, 0.06, 0.04, 0.02];
  const [currentLevel, setCurrentLevel] = useState(0); // Index in levels
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wasTonePlayed, setWasTonePlayed] = useState(false);

  const startNewRound = () => {
    // Sometimes play silence to ensure they are actually listening
    const shouldPlay = Math.random() > 0.2;
    setWasTonePlayed(shouldPlay);
    setFeedback(null);
  };

  useEffect(() => {
    startNewRound();
  }, []);

  const handlePlaySound = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      if (wasTonePlayed) {
        playTone(1000, 1000, levels[currentLevel]);
      }
      setTimeout(() => setIsPlaying(false), 1200);
    }
  };

  const handleAnswer = (heard) => {
    if (feedback || isPlaying) return;

    const isCorrect = (heard === wasTonePlayed);
    setAttempts(prev => prev + 1);
    
    if (isCorrect) {
      setCorrect(prev => prev + 1);
      if (heard) {
        setFeedback({ type: 'success', message: `✅ Great! You detected a level ${currentLevel + 1} sound.` });
        // Increase difficulty
        if (currentLevel < levels.length - 1) setCurrentLevel(prev => prev + 1);
      } else {
        setFeedback({ type: 'success', message: '✅ Correct, there was no sound.' });
      }
    } else {
      if (heard) {
        setFeedback({ type: 'error', message: '❌ Oops! No sound was played.' });
      } else {
        setFeedback({ type: 'error', message: `❌ Missed it! A level ${currentLevel + 1} sound was played.` });
        // Decrease difficulty slightly
        if (currentLevel > 0) setCurrentLevel(prev => prev - 1);
      }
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

      <h2 style={{ marginBottom: '8px' }}>Volume Sensitivity</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
        Can you hear the faint level {currentLevel + 1} tone?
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
          variant="success"
          onClick={() => handleAnswer(true)}
          disabled={!!feedback || isPlaying}
          style={{ padding: '20px', fontSize: '1.125rem' }}
        >
          I Hear It
        </Button>
        <Button
          variant="secondary"
          onClick={() => handleAnswer(false)}
          disabled={!!feedback || isPlaying}
          style={{ padding: '20px', fontSize: '1.125rem' }}
        >
          I Don't Hear It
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

export default VolumeSensitivityGame;
