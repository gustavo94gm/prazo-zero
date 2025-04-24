import React from "react";
import { DonationProvider } from "./context/DonationContext";
import { getProdutos } from "@/services/produtos";
import DonationTabs from "./components/DonationTabs";

export default async function Doe() {
  const produtos = await getProdutos();

  return (
    <DonationProvider>
      <div className="container mx-auto py-8 flex flex-col">
        <h1 className="text-2xl font-bold mb-6">Faça sua Doação</h1>
        <DonationTabs produtos={produtos} />
      </div>
    </DonationProvider>
  );
}
