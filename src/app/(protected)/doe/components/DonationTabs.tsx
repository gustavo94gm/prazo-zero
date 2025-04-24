"use client";

import { useDonation } from "../context/DonationContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductSelectionTab } from "./ProductSelectionTab";
import { QuantityInputTab } from "./QuantityInputTab";
import { CollectionDataTab } from "./CollectionDataTab";
import { ReviewTab } from "./ReviewTab";
import { Product } from "@/types/product";

interface DonationTabsProps {
  produtos: Product[];
}

export default function DonationTabs({ produtos }: DonationTabsProps) {
  const { currentTab, setCurrentTab } = useDonation();

  // Sincroniza a mudança de aba com o contexto
  type TabValue = "select-products" | "set-quantity" | "collection-data" | "review";
  
  const handleTabChange = (value: string) => {
    setCurrentTab(value as TabValue);
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 gap-2 mb-6">
        <TabsTrigger value="select-products">1. Selecionar Produtos</TabsTrigger>
        <TabsTrigger value="set-quantity">2. Informar Quantidade</TabsTrigger>
        <TabsTrigger value="collection-data">3. Dados de Coleta</TabsTrigger>
        <TabsTrigger value="review">4. Revisar e Confirmar</TabsTrigger>
      </TabsList>

      <TabsContent value="select-products">
        <ProductSelectionTab produtos={produtos} />
      </TabsContent>
      
      <TabsContent value="set-quantity">
        <QuantityInputTab />
      </TabsContent>
      
      <TabsContent value="collection-data">
        <CollectionDataTab />
      </TabsContent>
      
      <TabsContent value="review">
        <ReviewTab />
      </TabsContent>
    </Tabs>
  );
}
