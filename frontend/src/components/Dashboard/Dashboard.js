import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../../services/firebase';
import NoiseMeter from '../Prevention/NoiseMeter';
import { average } from '../../utils/mlModel';
import Card from '../UI/Card';
import Badge from '../UI/Badge';
import { staggerContainer, AnimatedCard } from '../UI/MotionWrappers';

const Dashboard = () => {
  const [tests, setTests] = useState([]);
  const [currentRisk, setCurrentRisk] = useState({ label: 'Low', reason: 'Take a test to establish your baseline.' });
  const [healthScore, setHealthScore] = useState(100);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      const q = query(collection(db, "tests"), where("userId", "==", auth.currentUser.uid));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      results.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTests(results);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const updateRiskData = async () => {
      let latestTest = { leftEar: [], rightEar: [] };
      if (tests.length > 0) {
        latestTest = tests[0];
        const avgThresh = (average(latestTest.leftEar) + average(latestTest.rightEar)) / 2;
        setHealthScore(Math.max(0, 100 - Math.round(avgThresh)));
      }
      
      const avgLeft = average(latestTest.leftEar);
      const avgRight = average(latestTest.rightEar);
      const avg = (avgLeft + avgRight) / 2;
      
      if (avg > 40) setCurrentRisk({ label: "High", reason: "Significant threshold shift detected in clinical tests." });
      else if (avg > 25) setCurrentRisk({ label: "Medium", reason: "Mild changes in hearing detected in clinical tests." });
      else setCurrentRisk({ label: "Low", reason: "Clinical hearing thresholds are within normal limits." });
    };
    
    updateRiskData();
  }, [tests]);

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <motion.div 
      initial="initial"
      animate="animate"
      variants={staggerContainer}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Hearing Health Dashboard</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>Welcome back. Here is your overview.</p>
        </div>
      </div>

      <AnimatedCard delay={0.1}>
        <Card style={{ marginBottom: '24px', background: 'var(--primary-gradient)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: '0 0 8px', color: 'rgba(255,255,255,0.9)' }}>Overall Health Score</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                <motion.span 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 1 }}
                  style={{ fontSize: '4rem', fontWeight: 'bold', lineHeight: 1 }}
                >
                  {healthScore}
                </motion.span>
                <span style={{ fontSize: '1.25rem', opacity: 0.8 }}>/ 100</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 12px', color: 'rgba(255,255,255,0.9)' }}>Weekly Activity</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                {days.map((d, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      style={{ width: '12px', height: '12px', borderRadius: '50%', background: i < 3 ? '#10b981' : 'rgba(255,255,255,0.2)' }}
                    />
                    <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{d}</span>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: '16px', fontSize: '0.875rem' }}>Total Tests: <strong>{tests.length}</strong></p>
            </div>
          </div>
        </Card>
      </AnimatedCard>

      <div className="dashboard-grid">
        <AnimatedCard delay={0.2} className="full-width">
          <Card>
            <NoiseMeter tests={tests} />
          </Card>
        </AnimatedCard>

        <AnimatedCard delay={0.3}>
          <Card style={{ height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '12px', color: '#2563eb' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <h3 style={{ margin: 0 }}>Clinical Baseline</h3>
            </div>
            <div style={{ margin: '16px 0' }}>
              <Badge level={currentRisk.label} />
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{currentRisk.reason}</p>
          </Card>
        </AnimatedCard>

        <AnimatedCard delay={0.4}>
          <Card style={{ height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: '#f5f3ff', padding: '12px', borderRadius: '12px', color: '#7c3aed' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <h3 style={{ margin: 0 }}>Latest Test Summary</h3>
            </div>
            {tests.length > 0 ? (
              <div style={{ marginTop: '16px' }}>
                <div style={{ padding: '12px 0', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Last Test Date</span>
                  <strong>{new Date(tests[0].date).toLocaleDateString()}</strong>
                </div>
                <div style={{ padding: '12px 0', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Avg. Threshold</span>
                  <strong>{Math.round((average(tests[0].leftEar) + average(tests[0].rightEar)) / 2)} dB</strong>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No clinical data available yet. Please complete a hearing test.</p>
            )}
          </Card>
        </AnimatedCard>
      </div>
    </motion.div>
  );
};

export default Dashboard;
