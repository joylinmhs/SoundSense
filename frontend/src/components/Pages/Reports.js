import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../../services/firebase';
import TrendChart from '../Charts/TrendChart';
import Card from '../UI/Card';
import Button from '../UI/Button';
import Badge from '../UI/Badge';
import { staggerContainer, AnimatedCard } from '../UI/MotionWrappers';

const Reports = () => {
  const [tests, setTests] = useState([]);
  const [filter, setFilter] = useState('All');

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

  const filteredTests = tests.filter(t => {
    if (filter === 'All') return true;
    if (filter === 'Low') return t.riskScore === 'Low';
    if (filter === 'Medium+') return t.riskScore !== 'Low';
    if (filter === 'Last 7 Days') return (new Date() - new Date(t.date)) <= 7 * 24 * 60 * 60 * 1000;
    if (filter === 'Last 30 Days') return (new Date() - new Date(t.date)) <= 30 * 24 * 60 * 60 * 1000;
    return true;
  });

  if (tests.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 20px' }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', maxWidth: '400px' }}
        >
          <motion.div 
            animate={{ 
              y: [0, -10, 0],
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 2,
              ease: "easeInOut" 
            }}
            style={{ width: '120px', height: '120px', background: '#e0e7ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#4f46e5' }}
          >
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </motion.div>
          <h2 style={{ marginBottom: '16px' }}>No reports yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Your hearing tests will appear here. Start your first test to establish a baseline.</p>
          <Link to="/test" style={{ textDecoration: 'none' }}>
            <Button variant="primary" style={{ padding: '12px 24px' }}>Start Hearing Test</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const filters = ['All', 'Low', 'Medium+', 'Last 7 Days', 'Last 30 Days'];

  return (
    <motion.div 
      initial="initial"
      animate="animate"
      variants={staggerContainer}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>Hearing Reports</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          {filters.map(f => (
            <motion.button 
              key={f} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)} 
              style={{ 
                padding: '6px 12px', 
                borderRadius: '20px', 
                border: '1px solid var(--card-border)', 
                background: filter === f ? 'var(--primary-color)' : 'white', 
                color: filter === f ? 'white' : 'var(--text-secondary)', 
                cursor: 'pointer', 
                transition: 'background 0.2s, color 0.2s' 
              }}
            >
              {f}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatedCard delay={0.1}>
        <Card style={{ padding: 0, overflow: 'hidden', marginBottom: '40px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 2fr 1fr 1fr', padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid var(--card-border)', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <div>Date</div>
            <div>Risk</div>
            <div>Ears (L / R)</div>
            <div style={{ textAlign: 'center' }}>Avg (dB)</div>
            <div style={{ textAlign: 'right' }}>Action</div>
          </div>
          
          <AnimatePresence>
            {filteredTests.map((res, i) => {
              const avg = ((res.avgLeft || 0) + (res.avgRight || 0)) / 2;
              return (
                <motion.div 
                  key={res.id} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 2fr 1fr 1fr', alignItems: 'center', padding: '16px 24px', borderBottom: i < filteredTests.length - 1 ? '1px solid var(--card-border)' : 'none', transition: 'background 0.2s' }} 
                  className="list-item-hover"
                >
                  <div>
                    <strong style={{ display: 'block' }}>{new Date(res.date).toLocaleDateString()}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(res.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div><Badge level={res.riskScore} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', width: '12px', fontWeight: 600, color: '#3b82f6' }}>L</span>
                      <div style={{ flex: 1, height: '6px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(0, res.avgLeft))}%` }}
                          transition={{ duration: 0.8, delay: 0.2 + i * 0.05 }}
                          style={{ height: '100%', background: '#3b82f6' }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', width: '12px', fontWeight: 600, color: '#ef4444' }}>R</span>
                      <div style={{ flex: 1, height: '6px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(0, res.avgRight))}%` }}
                          transition={{ duration: 0.8, delay: 0.2 + i * 0.05 }}
                          style={{ height: '100%', background: '#ef4444' }}
                        />
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', fontWeight: 600 }}>{avg.toFixed(1)} dB</div>
                  <div style={{ textAlign: 'right' }}>
                    <Link to={`/report/${res.id}`} state={{ result: res }} style={{ textDecoration: 'none' }}>
                      <Button variant="secondary" style={{ padding: '6px 12px', fontSize: '0.875rem' }}>Details</Button>
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </Card>
      </AnimatedCard>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0 }}>Left vs Right Ear Trend</h3>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ background: '#e0e7ff', color: '#4f46e5', padding: '6px 12px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600 }}
        >
          💡 Insight: {
            (() => {
              if (tests.length < 2) return "Take more tests to generate trend insights.";
              const sorted = [...tests].sort((a, b) => new Date(a.date) - new Date(b.date));
              const recent = sorted[sorted.length - 1];
              const first = sorted[0];
              const asymmetry = Math.abs(recent.avgLeft - recent.avgRight);
              if (asymmetry > 15) return "Increasing asymmetry detected: One ear has a significantly higher threshold.";
              if (recent.avgLeft - first.avgLeft > 10 || recent.avgRight - first.avgRight > 10) return "Hearing levels show signs of worsening over time.";
              if (Math.abs(recent.avgLeft - first.avgLeft) <= 5 && Math.abs(recent.avgRight - first.avgRight) <= 5) return "Both ears are stable over time.";
              if (recent.avgRight > recent.avgLeft + 5) return "Right ear consistently higher threshold.";
              return "Hearing thresholds are relatively stable.";
            })()
          }
        </motion.div>
      </div>
      <AnimatedCard delay={0.3}>
        <Card style={{ height: '400px' }}>
          <TrendChart results={tests} />
        </Card>
      </AnimatedCard>
    </motion.div>
  );
};

export default Reports;
