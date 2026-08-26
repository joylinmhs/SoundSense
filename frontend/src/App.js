import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';

import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Home from './components/Pages/Home';
import Dashboard from './components/Dashboard/Dashboard';
import Reports from './components/Pages/Reports';
import HearingTest from './components/HearingTest/HearingTest';
import Report from './components/Report/Report';
import Training from './components/Training/Training';
import AppLayout from './components/Layout/AppLayout';
import BackgroundAnimation from './components/UI/BackgroundAnimation';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <Router>
      <BackgroundAnimation />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
        
        <Route path="/" element={user ? <AppLayout><Home /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/dashboard" element={user ? <AppLayout><Dashboard /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/reports" element={user ? <AppLayout><Reports /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/training" element={user ? <AppLayout><Training /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/test" element={user ? <AppLayout><HearingTest user={user} /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/report/:id" element={user ? <AppLayout><Report /></AppLayout> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
