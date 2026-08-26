import React from 'react';

const BackgroundAnimation = () => {
  return (
    <div className="animated-bg">
      <div className="blob" style={{ top: '10%', left: '10%', animationDelay: '0s' }}></div>
      <div className="blob" style={{ bottom: '10%', right: '10%', animationDelay: '-5s', background: '#3b82f6' }}></div>
      <div className="blob" style={{ top: '40%', right: '20%', animationDelay: '-10s', background: '#10b981' }}></div>
      
      <div className="sonic-circle" style={{ width: '400px', height: '400px', top: '-100px', left: '-100px', animationDelay: '0s' }}></div>
      <div className="sonic-circle" style={{ width: '300px', height: '300px', bottom: '50px', right: '-50px', animationDelay: '-7s' }}></div>
      <div className="sonic-circle" style={{ width: '200px', height: '200px', top: '20%', right: '30%', animationDelay: '-14s' }}></div>
    </div>
  );
};

export default BackgroundAnimation;
