import { useState, useEffect } from 'react';
import type { Product } from '@prazo-zero/api';
import type { DonationItem } from '../../types/donation';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@prazo-zero/design-system';
import { Minus, Plus } from 'lucide-react';

interface QuantityDefinitionProps {
  selectedProducts: Product[];
  onDefineQuantities: (items: DonationItem[]) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function QuantityDefinition({
  selectedProducts,
  onDefineQuantities,
  onBack,
  onNext,
}: QuantityDefinitionProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    const initial: Record<string, number> = {};
    selectedProducts.forEach((p) => {
      initial[p.id] = Math.min(1, Math.max(1, p.total_stock));
    });
    setQuantities(initial);
  }, [selectedProducts]);

  const updateQuantity = (productId: string, value: number) => {
    const prod = selectedProducts.find((p) => p.id === productId);
    const max = Math.max(0, prod?.total_stock ?? 0);
    const min = max === 0 ? 0 : 1;
    const clamped = Math.max(min, Math.min(value, max));
    setQuantities((prev) => ({
      ...prev,
      [productId]: clamped,
    }));
  };

  const handleNext = () => {
    const items: DonationItem[] = selectedProducts.map((product) => ({
      product,
      quantity: quantities[product.id] || 1,
    }));
    onDefineQuantities(items);
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Definir Quantidades</CardTitle>
        <CardDescription>
          Informe a quantidade de cada produto a ser doado
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          {selectedProducts.map((product) => (
            <div
              key={product.id}
              className='flex items-center justify-between p-3 border rounded-lg'
            >
              <div className='flex-1'>
                <div className='font-medium'>
                  {product.display_name || product.name}
                </div>
                <div className='text-sm text-gray-500'>
                  {product.brand && `${product.brand} • `}
                  Estoque: {product.total_stock} {product.unit}
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    updateQuantity(
                      product.id,
                      (quantities[product.id] ?? 0) - 1
                    )
                  }
                  disabled={
                    (quantities[product.id] ?? 0) <= 1 ||
                    product.total_stock === 0
                  }
                >
                  <Minus className='w-4 h-4' />
                </Button>
                <Input
                  type='number'
                  value={quantities[product.id] ?? 0}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    const nextVal = Number.isNaN(parsed) ? 0 : parsed;
                    updateQuantity(product.id, nextVal);
                  }}
                  className='w-20 text-center'
                  min={product.total_stock === 0 ? 0 : 1}
                  max={product.total_stock}
                />
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    updateQuantity(
                      product.id,
                      (quantities[product.id] ?? 0) + 1
                    )
                  }
                  disabled={
                    (quantities[product.id] ?? 0) >= product.total_stock
                  }
                >
                  <Plus className='w-4 h-4' />
                </Button>
                <span className='text-sm text-gray-500 ml-2 min-w-12'>
                  {product.unit}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className='flex justify-between'>
        <Button variant='outline' onClick={onBack}>
          Voltar
        </Button>
        <Button
          onClick={handleNext}
          disabled={selectedProducts.some(
            (p) =>
              (quantities[p.id] ?? 0) < 1 ||
              (quantities[p.id] ?? 0) > p.total_stock
          )}
        >
          Próximo
        </Button>
      </CardFooter>
    </Card>
  );
}
