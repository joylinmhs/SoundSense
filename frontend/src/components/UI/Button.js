import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ children, onClick, variant = 'primary', className = '', style = {}, disabled = false }) => {
  return (
    <motion.button 
      className={`btn btn-${variant} ${className}`} 
      onClick={onClick} 
      style={style}
      disabled={disabled}
      whileHover={!disabled ? { 
        scale: 1.03,
        boxShadow: variant === 'primary' ? "0 0 15px rgba(37, 99, 235, 0.3)" : "0 4px 10px rgba(0,0,0,0.05)"
      } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.button>
  );
};

export default Button;
