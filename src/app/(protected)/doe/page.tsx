import React from "react";
import { DonationProvider } from "./context/DonationContext";
import DonationTabs from "./components/DonationTabs";

export default function Doe() {
  return (
    <DonationProvider>
      <div className="container mx-auto py-8 flex flex-col">
        <h1 className="text-2xl font-bold mb-6">Faça sua Doação</h1>
        <DonationTabs />
      </div>
    </DonationProvider>
  );
}
