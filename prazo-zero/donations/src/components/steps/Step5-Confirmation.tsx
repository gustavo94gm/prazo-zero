import { Button, Card, CardContent } from '@prazo-zero/design-system';
import { CheckCircle, Mail } from 'lucide-react';

interface ConfirmationProps {
  donorInfo: { name: string; marketName: string };
  onReset: () => void;
}

export default function Confirmation({
  donorInfo,
  onReset,
}: ConfirmationProps) {
  return (
    <Card className='max-w-2xl mx-auto'>
      <CardContent className='pt-12 pb-8 text-center space-y-6'>
        <div className='flex justify-center'>
          <CheckCircle className='w-20 h-20 text-green-500' />
        </div>

        <div className='space-y-2'>
          <h2 className='text-2xl font-bold text-gray-900'>
            Doação Confirmada!
          </h2>
          <p className='text-gray-600'>
            Obrigado, <span className='font-semibold'>{donorInfo.name}</span>!
          </p>
        </div>

        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2'>
          <div className='flex items-center justify-center gap-2 text-blue-700'>
            <Mail className='w-5 h-5' />
            <span className='font-medium'>E-mail enviado</span>
          </div>
          <p className='text-sm text-blue-600'>
            Um e-mail de confirmação foi enviado com os detalhes da sua doação.
          </p>
        </div>

        <div className='text-sm text-gray-600 space-y-1'>
          <p>
            A equipe de{' '}
            <span className='font-medium'>{donorInfo.marketName}</span> entrará
            em contato em breve para coordenar a retirada dos produtos.
          </p>
          <p className='text-xs text-gray-500 pt-2'>
            Sua generosidade faz a diferença na vida de muitas pessoas.
          </p>
        </div>

        <div className='pt-4'>
          <Button
            onClick={onReset}
            variant='outline'
            className='w-full sm:w-auto'
          >
            Fazer Nova Doação
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
