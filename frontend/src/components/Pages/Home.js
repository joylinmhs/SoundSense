import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Card from '../UI/Card';
import Button from '../UI/Button';
import Badge from '../UI/Badge';
import { staggerContainer, AnimatedCard } from '../UI/MotionWrappers';

const Home = () => {
  return (
    <motion.div 
      className="home-container"
      initial="initial"
      animate="animate"
      variants={staggerContainer}
    >
      {/* Hero Section */}
      <div className="hero-section">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="hero-title">Smart Hearing Health, Simplified</h1>
          <p className="hero-description">
            Test your hearing, track changes, and prevent damage — all in one place.
          </p>
          <div className="hero-buttons">
            <Link to="/test" style={{ textDecoration: 'none' }}>
              <Button variant="primary" style={{ padding: '14px 32px', fontSize: '1.125rem' }}>Start Test</Button>
            </Link>
            <Link to="/reports" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" style={{ padding: '14px 32px', fontSize: '1.125rem' }}>View Reports</Button>
            </Link>
          </div>
        </motion.div>
        
        {/* Visual Preview Card */}
        <motion.div 
          className="hero-preview-card"
          initial={{ opacity: 0, x: 30, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -10 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Health Dashboard</h3>
            <Badge level="Low" />
          </div>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
            <div style={{ flex: 1, background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Health Score</div>
              <motion.div 
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success-color)' }}
              >
                92
              </motion.div>
            </div>
            <div style={{ flex: 1, background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Avg Hearing</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-color)' }}>12<span style={{ fontSize: '1rem' }}>dB</span></div>
            </div>
          </div>
          <div style={{ height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '85%' }}
              transition={{ duration: 1, delay: 0.5 }}
              style={{ height: '100%', background: 'var(--success-color)' }}
            />
          </div>
        </motion.div>
      </div>

      {/* Feature Section */}
      <div className="feature-grid">
        <AnimatedCard delay={0.2}>
          <Card className="feature-card" style={{ height: '100%' }}>
            <div className="feature-icon">🎧</div>
            <h3 className="feature-title">Hearing Test</h3>
            <p className="feature-desc">Clinical-grade audiometry testing right from your browser using standard frequencies.</p>
          </Card>
        </AnimatedCard>
        <AnimatedCard delay={0.3}>
          <Card className="feature-card" style={{ height: '100%' }}>
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Risk Analysis</h3>
            <p className="feature-desc">Machine learning powered risk assessment based on your habits and thresholds.</p>
          </Card>
        </AnimatedCard>
        <AnimatedCard delay={0.4}>
          <Card className="feature-card" style={{ height: '100%' }}>
            <div className="feature-icon">🎤</div>
            <h3 className="feature-title">Noise Monitoring</h3>
            <p className="feature-desc">Real-time environmental noise analysis to help you protect your ears daily.</p>
          </Card>
        </AnimatedCard>
      </div>

      {/* CTA Section */}
      <motion.div 
        className="cta-section"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Take control of your hearing health today</h2>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '32px' }}>
          No equipment needed • Takes 2 minutes
        </p>
        <Link to="/test" style={{ textDecoration: 'none' }}>
          <Button variant="primary" style={{ padding: '16px 48px', fontSize: '1.25rem' }}>Start Your Free Test</Button>
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default Home;
