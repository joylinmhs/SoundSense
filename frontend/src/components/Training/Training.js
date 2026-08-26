import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../UI/Card';
import FrequencyGame from './FrequencyGame';
import EarDetectionGame from './EarDetectionGame';
import VolumeSensitivityGame from './VolumeSensitivityGame';
import { getTrainingStats, recordTrainingSession, getAccuracy } from '../../utils/trainingStats';
import { staggerContainer, AnimatedCard } from '../UI/MotionWrappers';

const Training = () => {
  const [activeExercise, setActiveExercise] = useState(null); // 'freq', 'ear', 'vol'
  const [stats, setStats] = useState(getTrainingStats());

  const handleUpdateStats = (isCorrect) => {
    const newStats = recordTrainingSession(isCorrect);
    setStats(newStats);
  };

  const accuracy = getAccuracy(stats);

  return (
    <AnimatePresence mode="wait">
      {activeExercise === 'freq' && (
        <motion.div key="freq" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <FrequencyGame onBack={() => setActiveExercise(null)} onUpdateStats={handleUpdateStats} />
        </motion.div>
      )}
      {activeExercise === 'ear' && (
        <motion.div key="ear" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <EarDetectionGame onBack={() => setActiveExercise(null)} onUpdateStats={handleUpdateStats} />
        </motion.div>
      )}
      {activeExercise === 'vol' && (
        <motion.div key="vol" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <VolumeSensitivityGame onBack={() => setActiveExercise(null)} onUpdateStats={handleUpdateStats} />
        </motion.div>
      )}
      
      {!activeExercise && (
        <motion.div 
          key="selection"
          initial="initial"
          animate="animate"
          exit={{ opacity: 0, y: -20 }}
          variants={staggerContainer}
        >
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px' }}>Auditory Training</h2>
            <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>Improve your listening skills with interactive, safe exercises.</p>
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'inline-block', padding: '8px 16px', background: '#ecfdf5', color: '#059669', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500 }}
            >
              🛡️ Volume is kept at safe levels (max 20%) to protect your hearing
            </motion.div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            <AnimatedCard delay={0.1}>
              <Card style={{ background: 'var(--primary-gradient)', color: 'white', border: 'none', height: '100%' }}>
                <h4 style={{ margin: '0 0 8px', color: 'rgba(255,255,255,0.9)' }}>Accuracy</h4>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <motion.span 
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    style={{ fontSize: '3rem', fontWeight: 'bold', lineHeight: 1 }}
                  >
                    {accuracy}
                  </motion.span>
                  <span style={{ fontSize: '1.25rem', opacity: 0.8 }}>%</span>
                </div>
              </Card>
            </AnimatedCard>
            
            <AnimatedCard delay={0.2}>
              <Card style={{ height: '100%' }}>
                <h4 style={{ margin: '0 0 8px', color: 'var(--text-secondary)' }}>Total Questions</h4>
                <span style={{ fontSize: '3rem', fontWeight: 'bold', lineHeight: 1, color: 'var(--text-primary)' }}>{stats.totalQuestions}</span>
              </Card>
            </AnimatedCard>

            <AnimatedCard delay={0.3}>
              <Card style={{ height: '100%' }}>
                <h4 style={{ margin: '0 0 8px', color: 'var(--text-secondary)' }}>Best Streak</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '3rem', fontWeight: 'bold', lineHeight: 1, color: 'var(--warning-color)' }}>🔥 {stats.bestStreak}</span>
                </div>
              </Card>
            </AnimatedCard>
          </div>

          <h3 style={{ marginBottom: '24px' }}>Select an Exercise</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            
            <AnimatedCard delay={0.4}>
              <Card style={{ cursor: 'pointer', height: '100%' }} onClick={() => setActiveExercise('freq')} className="list-item-hover">
                <div style={{ width: '48px', height: '48px', background: '#e0e7ff', color: '#4f46e5', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12h4l2-9 5 18 3-9h6"/></svg>
                </div>
                <h4 style={{ margin: '0 0 8px', fontSize: '1.125rem' }}>Frequency Recognition</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Train your ability to identify specific sound frequencies accurately.</p>
              </Card>
            </AnimatedCard>

            <AnimatedCard delay={0.5}>
              <Card style={{ cursor: 'pointer', height: '100%' }} onClick={() => setActiveExercise('ear')} className="list-item-hover">
                <div style={{ width: '48px', height: '48px', background: '#fce7f3', color: '#db2777', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                </div>
                <h4 style={{ margin: '0 0 8px', fontSize: '1.125rem' }}>Ear Detection</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Improve your spatial awareness by detecting the audio source ear.</p>
              </Card>
            </AnimatedCard>

            <AnimatedCard delay={0.6}>
              <Card style={{ cursor: 'pointer', height: '100%' }} onClick={() => setActiveExercise('vol')} className="list-item-hover">
                <div style={{ width: '48px', height: '48px', background: '#ecfdf5', color: '#059669', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                </div>
                <h4 style={{ margin: '0 0 8px', fontSize: '1.125rem' }}>Volume Sensitivity</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Test your absolute hearing threshold with faint tones.</p>
              </Card>
            </AnimatedCard>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Training;


