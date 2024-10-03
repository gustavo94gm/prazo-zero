import React from 'react';

type TypographyProps = {
  children: React.ReactNode;
  className?: string;
};

export const H1: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h1 className={`text-5xl font-bold ${className}`}>{children}</h1>
);

export const H2: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h2 className={`text-3xl font-semibold ${className}`}>{children}</h2>
);

export const P: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`text-base ${className}`}>{children}</p>
);
