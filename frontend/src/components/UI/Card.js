import React from 'react';

const Card = ({ children, className = '', style = {}, id, onClick }) => {
  return (
    <div id={id} className={`card ${className}`} style={style} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card;

