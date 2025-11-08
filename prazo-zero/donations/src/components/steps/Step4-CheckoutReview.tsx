import type { DonationItem, DonorInfo } from '../../types/donation';
import { formatPhoneBR } from '../../lib/utils';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Separator,
} from '@prazo-zero/design-system';
import { Package, User, Phone, MapPin, Building } from 'lucide-react';

interface CheckoutReviewProps {
  donationItems: DonationItem[];
  donorInfo: DonorInfo;
  onBack: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export default function CheckoutReview({
  donationItems,
  donorInfo,
  onBack,
  onConfirm,
  loading,
}: CheckoutReviewProps) {
  const totalItems = donationItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revisão da Doação</CardTitle>
        <CardDescription>Confira os dados antes de confirmar</CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        <div>
          <div className='flex items-center gap-2 mb-3'>
            <Package className='w-5 h-5 text-gray-600' />
            <h3 className='font-semibold'>Produtos a Doar</h3>
          </div>
          <div className='space-y-2 pl-7'>
            {donationItems.map((item) => (
              <div
                key={item.product.id}
                className='flex justify-between items-center p-2 bg-gray-50 rounded'
              >
                <div>
                  <div className='font-medium text-sm'>
                    {item.product.display_name || item.product.name}
                  </div>
                  {item.product.brand && (
                    <div className='text-xs text-gray-500'>
                      {item.product.brand}
                    </div>
                  )}
                </div>
                <div className='text-sm font-medium'>
                  {item.quantity} {item.product.unit}
                </div>
              </div>
            ))}
            <div className='pt-2 border-t'>
              <div className='flex justify-between font-semibold'>
                <span>Total de itens:</span>
                <span>{totalItems}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <div className='flex items-center gap-2 mb-3'>
            <User className='w-5 h-5 text-gray-600' />
            <h3 className='font-semibold'>Informações do Doador</h3>
          </div>
          <div className='space-y-2 pl-7'>
            <div className='flex items-start gap-2'>
              <User className='w-4 h-4 text-gray-500 mt-0.5' />
              <div>
                <div className='text-sm font-medium'>{donorInfo.name}</div>
              </div>
            </div>
            <div className='flex items-start gap-2'>
              <Building className='w-4 h-4 text-gray-500 mt-0.5' />
              <div>
                <div className='text-sm'>{donorInfo.marketName}</div>
              </div>
            </div>
            <div className='flex items-start gap-2'>
              <Phone className='w-4 h-4 text-gray-500 mt-0.5' />
              <div>
                <div className='text-sm'>{formatPhoneBR(donorInfo.contact)}</div>
              </div>
            </div>
            <div className='flex items-start gap-2'>
              <MapPin className='w-4 h-4 text-gray-500 mt-0.5' />
              <div>
                <div className='text-sm'>{donorInfo.address}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex justify-between'>
        <Button variant='outline' onClick={onBack} disabled={loading}>
          Voltar
        </Button>
        <Button onClick={onConfirm} disabled={loading}>
          {loading ? 'Processando...' : 'Confirmar Doação'}
        </Button>
      </CardFooter>
    </Card>
  );
}
