import { cn } from '@prazo-zero/design-system';
import { Check } from 'lucide-react';

interface Step {
  number: number;
  title: string;
}

const steps: Step[] = [
  { number: 1, title: 'Seleção' },
  { number: 2, title: 'Quantidade' },
  { number: 3, title: 'Dados' },
  { number: 4, title: 'Revisão' },
  { number: 5, title: 'Confirmação' },
];

interface StepIndicatorProps {
  currentStep: number;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className='w-full py-6'>
      <div className='flex items-center justify-between max-w-4xl mx-auto px-4'>
        {steps.map((step, index) => (
          <div key={step.number} className='flex items-center flex-1'>
            <div className='flex flex-col items-center'>
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all',
                  currentStep > step.number
                    ? 'bg-green-600 text-white'
                    : currentStep === step.number
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                )}
              >
                {currentStep > step.number ? (
                  <Check className='w-5 h-5' />
                ) : (
                  <span>{step.number}</span>
                )}
              </div>
              <div
                className={cn(
                  'mt-2 text-xs font-medium text-center',
                  currentStep >= step.number ? 'text-gray-900' : 'text-gray-500'
                )}
              >
                {step.title}
              </div>
            </div>

            {index < steps.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-0.5 mx-2 transition-all mb-5',
                  currentStep > step.number ? 'bg-green-600' : 'bg-gray-200'
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
