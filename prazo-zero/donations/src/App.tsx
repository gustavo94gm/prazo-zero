import { useState } from 'react';
import type { Product } from '@prazo-zero/api';
import type {
  DonationState,
  DonationStep,
  DonationItem,
  DonorInfo,
} from './types/donation';
import StepIndicator from './components/StepIndicator';
import ProductSelection from './components/steps/Step1-ProductSelection';
import QuantityDefinition from './components/steps/Step2-QuantityDefinition';
import DonorInformation from './components/steps/Step3-DonorInformation';
import CheckoutReview from './components/steps/Step4-CheckoutReview';
import Confirmation from './components/steps/Step5-Confirmation';
import { HeartHandshake } from 'lucide-react';

export default function Donations() {
  const [currentStep, setCurrentStep] = useState<DonationStep>(1);
  const [loading, setLoading] = useState(false);

  const [donationState, setDonationState] = useState<DonationState>({
    selectedProducts: [],
    donationItems: [],
    donorInfo: null,
  });

  const handleSelectProducts = (products: Product[]) => {
    setDonationState((prev) => ({ ...prev, selectedProducts: products }));
  };

  const handleDefineQuantities = (items: DonationItem[]) => {
    setDonationState((prev) => ({ ...prev, donationItems: items }));
  };

  const handleSubmitDonorInfo = (info: DonorInfo) => {
    setDonationState((prev) => ({ ...prev, donorInfo: info }));
  };

  const handleConfirmDonation = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setLoading(false);
    setCurrentStep(5);
  };

  const handleReset = () => {
    setDonationState({
      selectedProducts: [],
      donationItems: [],
      donorInfo: null,
    });
    setCurrentStep(1);
  };

  return (
    <div className='p-5'>
      <div>
        <div className='text-center mb-8'>
          <div className='flex items-center justify-center gap-3 mb-2'>
            <HeartHandshake className='w-8 h-8 text-blue-600' />
            <h1 className='text-3xl font-bold text-gray-900'>
              Doação de Produtos
            </h1>
          </div>
          <p className='text-gray-600'>
            Os produtos doados serão entregues diretamente para o SESC Mesa
            Brasil. Se você tiver dúvidas sobre o processo de doação, entre em
            contato conosco.
          </p>
        </div>

        {currentStep < 5 && <StepIndicator currentStep={currentStep} />}

        <div className='mt-8'>
          {currentStep === 1 && (
            <ProductSelection
              selectedProducts={donationState.selectedProducts}
              onSelectProducts={handleSelectProducts}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <QuantityDefinition
              selectedProducts={donationState.selectedProducts}
              onDefineQuantities={handleDefineQuantities}
              onBack={() => setCurrentStep(1)}
              onNext={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 3 && (
            <DonorInformation
              onSubmitInfo={handleSubmitDonorInfo}
              onBack={() => setCurrentStep(2)}
              onNext={() => setCurrentStep(4)}
            />
          )}

          {currentStep === 4 && donationState.donorInfo && (
            <CheckoutReview
              donationItems={donationState.donationItems}
              donorInfo={donationState.donorInfo}
              onBack={() => setCurrentStep(3)}
              onConfirm={handleConfirmDonation}
              loading={loading}
            />
          )}

          {currentStep === 5 && donationState.donorInfo && (
            <Confirmation
              donorInfo={donationState.donorInfo}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}
