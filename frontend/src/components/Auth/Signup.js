import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../UI/Button';

const EarWave = () => (
  <div style={{ position: 'absolute', bottom: '40px', left: '40px', opacity: 0.6, pointerEvents: 'none', zIndex: 1 }}>
    <svg width="220" height="120" viewBox="0 0 220 120">
      <path
        d="M10 60 Q 60 20, 110 60 T 210 60"
        stroke="#4d9cf8"
        strokeWidth="3"
        fill="none"
      >
        <animate
          attributeName="d"
          dur="3s"
          repeatCount="indefinite"
          values="
            M10 60 Q 60 20, 110 60 T 210 60;
            M10 60 Q 60 100, 110 60 T 210 60;
            M10 60 Q 60 20, 110 60 T 210 60
          "
        />
      </path>
    </svg>
  </div>
);

const WaveBars = () => (
  <div style={{ display: 'flex', alignItems: 'center', opacity: 0.8, marginLeft: '16px' }}>
    <div className="wave-bar"></div>
    <div className="wave-bar"></div>
    <div className="wave-bar"></div>
    <div className="wave-bar"></div>
  </div>
);

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="split-layout">
      <div className="split-left">
        <div className="brand-logo">Sound<span style={{ color: '#93c5fd' }}>Sense</span></div>
        
        {/* Animated Visual Effect */}
        <div className="pulse-container">
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
        </div>
        
        <div className="split-left-content">
          <h1>Understand Your Hearing. Protect It Early.</h1>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '40px' }}>
            <p className="subtext" style={{ marginBottom: 0 }}>
              Clinical-style hearing screening, risk insights, and prevention — all in your browser.
            </p>
            <WaveBars />
          </div>

          <div className="feature-list">
            <div className="feature-pill"><span>🎧</span> Hearing Test</div>
            <div className="feature-pill"><span>📊</span> Risk Insights</div>
            <div className="feature-pill"><span>🔊</span> Noise Monitoring</div>
          </div>

          <div className="mock-dashboard">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Health Score</div>
              <div style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>Low Risk</div>
            </div>
            <div style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '24px', lineHeight: 1 }}>92</div>
            
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '60px' }}>
              {[40, 60, 45, 80, 50, 90, 75].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, background: 'rgba(255,255,255,0.4)', borderRadius: '4px 4px 0 0' }}></div>
              ))}
            </div>
          </div>
        </div>

        <EarWave />
      </div>

      <div className="split-right">
        <div className="login-form-container">
          <form onSubmit={handleSignup}>
            <h2>Create Account</h2>
            <p className="subtitle">Start your journey to better hearing health</p>
            
            {error && <p style={{ color: 'var(--danger-color)', marginTop: 0, marginBottom: '16px', fontSize: '0.875rem', fontWeight: 500 }}>{error}</p>}

            <div className="input-group">
              <span className="input-icon">✉️</span>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Email Address"
                required 
              />
            </div>

            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Password (Min. 6 characters)"
                required 
                minLength="6"
              />
            </div>

            <Button type="submit" style={{ width: '100%', padding: '14px', fontSize: '1rem', boxShadow: '0 4px 14px rgba(37,99,235,0.3)', marginTop: '8px' }}>Sign Up</Button>

            <div className="divider"><span>OR</span></div>

            <p style={{ textAlign: 'center', marginTop: '32px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Login</Link>
            </p>
          </form>

          <div className="trust-footer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            No audio is recorded. Privacy-first design.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
