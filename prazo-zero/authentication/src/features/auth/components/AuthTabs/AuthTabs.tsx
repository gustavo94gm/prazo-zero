import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SignInForm } from '@/features/auth/components/SignInForm/SignInForm';
import { SignUpForm } from '@/features/auth/components/SignUpForm/SignUpForm';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

export function AuthTabs() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('signin');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'signup') {
      setActiveTab('signup');
    }
  }, [searchParams]);

  const handleNavigateToSignUp = () => {
    setActiveTab('signup');
  };

  return (
    <div className='w-full'>
      <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
        <TabsList className='grid w-full grid-cols-2 rounded-3xl'>
          <TabsTrigger
            value='signin'
            className='text-base font-bold rounded-2xl'
          >
            Sou cliente
          </TabsTrigger>
          <TabsTrigger
            value='signup'
            className='text-base font-bold rounded-2xl'
          >
            Quero ser cliente
          </TabsTrigger>
        </TabsList>

        <TabsContent value='signin' className='mt-6'>
          <SignInForm onNavigateToSignUp={handleNavigateToSignUp} />
        </TabsContent>

        <TabsContent value='signup' className='mt-6'>
          <SignUpForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
