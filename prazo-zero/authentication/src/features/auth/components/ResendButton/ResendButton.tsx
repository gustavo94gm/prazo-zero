import * as Typography from '@/components/Typography';

interface ResendButtonProps {
  countdown: number;
  onResend: () => void;
  loading: boolean;
}

export function ResendButton({
  countdown,
  onResend,
  loading,
}: ResendButtonProps) {
  return (
    <div className='text-center'>
      <Typography.P className='text-sm text-gray-600'>
        Não recebeu o código?{' '}
        {countdown > 0 ? (
          <span className='text-gray-400'>Reenviar em {countdown}s</span>
        ) : (
          <button
            onClick={onResend}
            disabled={loading}
            className='text-[#007a55] hover:underline font-medium cursor-pointer'
          >
            {loading ? 'Enviando...' : 'Reenviar código'}
          </button>
        )}
      </Typography.P>
    </div>
  );
}
