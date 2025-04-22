import * as React from "react";

interface EmailTemplateProps {
  firstName: string;
}

// Garantindo que o componente retorna um ReactNode puro sem Promise
export const EmailTemplate = ({ firstName }: Readonly<EmailTemplateProps>) => {
  return (
    <div>
      <h1>Welcome, {firstName}!</h1>
    </div>
  );
};
