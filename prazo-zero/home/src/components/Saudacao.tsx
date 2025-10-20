import React, { useState, useEffect } from 'react';
import { sessionManager } from '@prazo-zero/session';

function saudacaoPorHorario() {
  const hora = new Date().getHours();
  if (hora >= 1 && hora < 12) return 'Bom dia';
  if (hora >= 12 && hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

const Saudacao: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const saudacao = saudacaoPorHorario();

  useEffect(() => {
    const sessionData = sessionManager.getSessionData();
    if (sessionData) {
      const fullName = sessionManager.getUserFullName();
      setUserName(fullName || sessionData.firstName || 'Usuário');
    } else {
      setUserName('Usuário');
    }
  }, []);

  return (
    <h1 className='text-2xl text-center font-bold mb-4'>
      {saudacao}, {userName}
    </h1>
  );
};

export default Saudacao;
