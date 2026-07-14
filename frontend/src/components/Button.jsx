import React from 'react';

export const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) => {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 duration-200 cursor-pointer";
  
  const variants = {
    primary: "bg-primary hover:bg-primary-hover text-white focus:ring-primary",
    secondary: "border border-border-custom bg-bg-card hover:bg-slate-50 text-text-main focus:ring-primary",
    danger: "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500",
    purple: "bg-purple-600 hover:bg-purple-700 text-white focus:ring-purple-500",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
    >
      {children}
    </button>
  );
};
export default Button;
