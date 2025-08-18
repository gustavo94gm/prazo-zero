import React from 'react';

type TypographyProps = {
  children: React.ReactNode;
  className?: string;
};

export const H1: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h1 className={`scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl ${className}`}>{children}</h1>
);

export const H2: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h2 className={`scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0 ${className}`}>{children}</h2>
);

export const H3: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h3 className={`scroll-m-20 text-2xl font-semibold tracking-tight ${className}`}>{children}</h3>
);

export const H4: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h4 className={`scroll-m-20 text-xl font-semibold tracking-tight ${className}`}>{children}</h4>
);

export const P: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`leading-7 [&:not(:first-child)]:mt-6 ${className}`}>{children}</p>
);

export const Blockquote: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <blockquote className={`mt-2 border-l-2 pl-2 italic ${className}`}>{children}</blockquote>
);
