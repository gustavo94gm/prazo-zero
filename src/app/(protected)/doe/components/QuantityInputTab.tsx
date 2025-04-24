"use client";

import { useState, useEffect } from "react";
import { useDonation } from "../context/DonationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { donationQuantitySchema } from "../types";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LuCircleAlert } from "react-icons/lu";

export function QuantityInputTab() {
  const { selectedProducts, donationProducts, setDonationProducts, goToNextTab, goToPreviousTab } = useDonation();
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // Inicializa as quantidades com os valores existentes ou 1
  useEffect(() => {
    const initialQuantities: Record<number, number> = {};
    selectedProducts.forEach((product) => {
      const existing = donationProducts.find((item) => item.product.id === product.id);
      initialQuantities[product.id] = existing ? existing.quantity : 1;
    });
    setQuantities(initialQuantities);
  }, [selectedProducts, donationProducts]);

  // Valida as quantidades
  const validateQuantity = (productId: number, value: number) => {
    const product = selectedProducts.find(p => p.id === productId);
    if (!product) return "Produto não encontrado";

    try {
      // Valida com o schema zod básico
      donationQuantitySchema.parse({ quantity: value });
      
      // Valida adicionalmente o estoque
      if (value > product.quantidade_em_estoque) {
        return `Quantidade excede o estoque disponível (${product.quantidade_em_estoque})`;
      }
      
      return "";
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.errors[0].message;
      }
      return "Quantidade inválida";
    }
  };

  const handleQuantityChange = (productId: number, valueStr: string) => {
    const value = parseInt(valueStr, 10);
    if (isNaN(value)) {
      setErrors(prev => ({ ...prev, [productId]: "Quantidade deve ser um número" }));
      return;
    }

    setQuantities(prev => ({ ...prev, [productId]: value }));
    const error = validateQuantity(productId, value);
    setErrors(prev => ({ ...prev, [productId]: error }));
  };

  const validateAllQuantities = () => {
    setHasAttemptedSubmit(true);
    const newErrors: Record<number, string> = {};
    let isValid = true;

    selectedProducts.forEach(product => {
      const quantity = quantities[product.id] || 0;
      const error = validateQuantity(product.id, quantity);
      if (error) {
        newErrors[product.id] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleNext = () => {
    if (validateAllQuantities()) {
      const newDonationProducts = selectedProducts.map(product => ({
        product,
        quantity: quantities[product.id] || 1,
      }));
      
      setDonationProducts(newDonationProducts);
      goToNextTab();
    }
  };

  // Determina se existem erros para exibir o alerta
  const hasErrors = hasAttemptedSubmit && Object.values(errors).some(error => error !== "");

  return (
    <div className="space-y-4">
      <div className="text-muted-foreground">
        <p>Defina a quantidade de cada produto para doação.</p>
        <p className="text-sm mt-1">Você só pode doar quantidades que estejam disponíveis em estoque.</p>
      </div>

      {hasErrors && (
        <Alert variant="destructive">
          <LuCircleAlert className="h-4 w-4" />
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>
            Por favor, corrija os erros antes de continuar.
          </AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Quantidade em Estoque</TableHead>
              <TableHead>Quantidade a Doar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {selectedProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.nome_do_produto}</TableCell>
                <TableCell>{product.quantidade_em_estoque}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1 max-w-[180px]">
                    <Input
                      type="number"
                      min={1}
                      max={product.quantidade_em_estoque}
                      value={quantities[product.id] || ""}
                      onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                      className={errors[product.id] ? "border-red-500" : ""}
                    />
                    {errors[product.id] && (
                      <span className="text-xs text-red-500">{errors[product.id]}</span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="flex justify-between">
        <Button variant="outline" onClick={goToPreviousTab}>
          Voltar: Selecionar Produtos
        </Button>
        <Button onClick={handleNext}>
          Próximo: Dados de Coleta
        </Button>
      </div>
    </div>
  );
}
