import React from 'react';

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label: React.FC<LabelProps> = ({ required, className = '', children, ...props }) => (
  <label className={`block text-sm font-medium text-gray-700 mb-1.5 ${className}`} {...props}>
    {children}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);
