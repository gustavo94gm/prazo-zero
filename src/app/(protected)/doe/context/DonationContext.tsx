"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";
import type { DonationProduct, CollectionData } from "../types";
import type { Product as ProductType } from "@/types/product";

type TabValue = "select-products" | "set-quantity" | "collection-data" | "review";

interface DonationContextProps {
  selectedProducts: ProductType[];
  setSelectedProducts: (products: ProductType[]) => void;
  donationProducts: DonationProduct[];
  setDonationProducts: (products: DonationProduct[]) => void;
  collectionData: CollectionData;
  setCollectionData: (data: CollectionData) => void;
  reset: () => void;
  currentTab: TabValue;
  setCurrentTab: (tab: TabValue) => void;
  // Funções auxiliares para navegação
  goToNextTab: () => void;
  goToPreviousTab: () => void;
}

const DonationContext = createContext<DonationContextProps | undefined>(undefined);

export function useDonation() {
  const context = useContext(DonationContext);
  if (!context) throw new Error("useDonation deve ser usado dentro de DonationProvider");
  return context;
}

export function DonationProvider({ children }: { children: ReactNode }) {
  const [selectedProducts, setSelectedProducts] = useState<ProductType[]>([]);
  const [donationProducts, setDonationProducts] = useState<DonationProduct[]>([]);
  const [collectionData, setCollectionData] = useState<CollectionData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  });
  const [currentTab, setCurrentTab] = useState<TabValue>("select-products");

  const tabOrder: TabValue[] = [
    "select-products",
    "set-quantity",
    "collection-data",
    "review"
  ];

  function reset() {
    setSelectedProducts([]);
    setDonationProducts([]);
    setCollectionData({
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip: "",
    });
    setCurrentTab("select-products");
  }

  function goToNextTab() {
    const currentIndex = tabOrder.indexOf(currentTab);
    if (currentIndex < tabOrder.length - 1) {
      setCurrentTab(tabOrder[currentIndex + 1]);
    }
  }

  function goToPreviousTab() {
    const currentIndex = tabOrder.indexOf(currentTab);
    if (currentIndex > 0) {
      setCurrentTab(tabOrder[currentIndex - 1]);
    }
  }

  return (
    <DonationContext.Provider
      value={{
        selectedProducts,
        setSelectedProducts,
        donationProducts,
        setDonationProducts,
        collectionData,
        setCollectionData,
        currentTab,
        setCurrentTab,
        goToNextTab,
        goToPreviousTab,
        reset,
      }}
    >
      {children}
    </DonationContext.Provider>
  );
}
