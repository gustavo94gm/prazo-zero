import React, { useState, useEffect } from 'react';
import { sessionManager } from '@prazo-zero/session';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@prazo-zero/design-system';

const UserInfoCard: React.FC = () => {
  const [userInfo, setUserInfo] = useState({
    userId: '',
    email: '',
    role: '',
    fullName: '',
    expiresAt: '',
    issuedAt: '',
    sessionId: '',
    accessToken: '',
    isValid: false,
  });

  useEffect(() => {
    const updateUserInfo = () => {
      const sessionData = sessionManager.getSessionData();

      if (sessionData) {
        setUserInfo({
          userId: sessionData.userId,
          email: sessionData.email,
          role: sessionData.role,
          fullName: sessionManager.getUserFullName() || 'N/A',
          expiresAt: new Date(sessionData.expiresAt * 1000).toLocaleString(),
          issuedAt: new Date(sessionData.issuedAt * 1000).toLocaleString(),
          sessionId: sessionData.sessionId,
          accessToken: sessionData.accessToken || 'N/A',
          isValid: sessionManager.isSessionValid(),
        });
      } else {
        setUserInfo({
          userId: 'N/A',
          email: 'N/A',
          role: 'N/A',
          fullName: 'N/A',
          expiresAt: 'N/A',
          issuedAt: 'N/A',
          sessionId: 'N/A',
          accessToken: 'N/A',
          isValid: false,
        });
      }
    };

    updateUserInfo();

    const handleSessionChange = () => {
      updateUserInfo();
    };

    sessionManager.on('onSessionChanged', handleSessionChange);

    return () => {
      sessionManager.off('onSessionChanged', handleSessionChange);
    };
  }, []);

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle>Informações do Usuário</CardTitle>
        <CardDescription>
          Detalhes recuperados do cookie auth-session
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div className='space-y-2'>
            <h3 className='font-semibold'>ID do Usuário:</h3>
            <p className='text-sm text-gray-600 break-all'>{userInfo.userId}</p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Nome Completo:</h3>
            <p className='text-sm text-gray-600'>{userInfo.fullName}</p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>E-mail:</h3>
            <p className='text-sm text-gray-600 break-all'>{userInfo.email}</p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Função:</h3>
            <p className='text-sm text-gray-600'>{userInfo.role}</p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>ID da Sessão:</h3>
            <p className='text-sm text-gray-60 break-all'>
              {userInfo.sessionId}
            </p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Access Token:</h3>
            <p className='text-sm text-gray-600 break-all'>
              {userInfo.accessToken}
            </p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Sessão Válida:</h3>
            <p
              className={`text-sm ${
                userInfo.isValid ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {userInfo.isValid ? 'Sim' : 'Não'}
            </p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Emitido em:</h3>
            <p className='text-sm text-gray-600'>{userInfo.issuedAt}</p>
          </div>

          <div className='space-y-2'>
            <h3 className='font-semibold'>Expira em:</h3>
            <p className='text-sm text-gray-600'>{userInfo.expiresAt}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserInfoCard;
