import React from 'react';

export const Card = ({ children, className = '', hoverEffect = true }) => {
  return (
    <div
      className={`rounded-xl border border-border-custom bg-bg-card p-5 shadow-sm transition-all duration-300
        ${hoverEffect ? 'hover:shadow-md hover:-translate-y-0.5' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
export default Card;
