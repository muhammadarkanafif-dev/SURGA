import React from 'react';

export const Input = ({ label, id, name, type = 'text', value, onChange, placeholder = '', required = false, icon: Icon, error }) => {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-text-muted uppercase">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Icon className="h-5 w-5 text-slate-400" />
          </div>
        )}
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`block w-full rounded-lg border bg-slate-50 dark:bg-slate-900 py-3 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 text-text-main transition-colors
            ${Icon ? 'pl-10' : 'pl-3'}
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border-custom focus:border-primary focus:ring-primary'}
          `}
        />
      </div>
      {error && <p className="text-[11px] text-red-500 font-semibold">{error}</p>}
    </div>
  );
};
export default Input;
