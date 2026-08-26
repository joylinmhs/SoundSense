import React, { useState, useEffect } from 'react';
import Card from '../UI/Card';
import Button from '../UI/Button';
import { playTone } from '../../utils/audioEngine';

const FrequencyGame = ({ onBack, onUpdateStats }) => {
  const frequencies = [250, 500, 1000, 2000, 4000];
  const [currentFreq, setCurrentFreq] = useState(null);
  const [options, setOptions] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const startNewRound = () => {
    const randomFreq = frequencies[Math.floor(Math.random() * frequencies.length)];
    setCurrentFreq(randomFreq);
    
    let opts = new Set([randomFreq]);
    while (opts.size < 4) {
      const other = frequencies[Math.floor(Math.random() * frequencies.length)];
      opts.add(other);
    }
    setOptions(Array.from(opts).sort((a, b) => a - b));
    setFeedback(null);
  };

  useEffect(() => {
    startNewRound();
  }, []);

  const handlePlaySound = () => {
    if (currentFreq && !isPlaying) {
      setIsPlaying(true);
      playTone(currentFreq, 1000, 0.1);
      setTimeout(() => setIsPlaying(false), 1200);
    }
  };

  const handleAnswer = (selected) => {
    if (feedback || isPlaying) return;

    const isCorrect = selected === currentFreq;
    setAttempts(prev => prev + 1);
    if (isCorrect) {
      setCorrect(prev => prev + 1);
      setFeedback({ type: 'success', message: '✅ Correct!' });
    } else {
      setFeedback({ type: 'error', message: `❌ Wrong! It was ${currentFreq} Hz` });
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

      <h2 style={{ marginBottom: '8px' }}>Frequency Recognition</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
        Identify the frequency of the tone played.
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
        {options.map((freq) => (
          <Button
            key={freq}
            variant="secondary"
            onClick={() => handleAnswer(freq)}
            disabled={!!feedback || isPlaying}
            style={{ 
              padding: '20px', 
              fontSize: '1.125rem',
              backgroundColor: feedback && freq === currentFreq ? 'var(--success-color)' : '',
              color: feedback && freq === currentFreq ? 'white' : ''
            }}
          >
            {freq} Hz
          </Button>
        ))}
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

export default FrequencyGame;

