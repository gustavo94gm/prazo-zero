"use client";

import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { QrCode, Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useProductForm } from "./hooks/useProductForm";
import { ProductForm } from "./components/ProductForm";
import { ProductSearch } from "./components/ProductSearch";
import { BarcodeScanner } from "./components/BarcodeScanner";

function ProductRegistrationContent() {
  const { form, onSubmit, fillFromSearch, fillFromScan, isSubmitting } = useProductForm();

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Cadastro de Produtos</h1>
          <p className="text-muted-foreground">
            Cadastre novos produtos no sistema digitando manualmente ou escaneando códigos de barras
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Buscar por EAN
                </CardTitle>
                <CardDescription>
                  Digite o EAN para buscar produtos existentes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProductSearch form={form} onProductFound={fillFromSearch} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Scanner de Código
                </CardTitle>
                <CardDescription>
                  Use a câmera para escanear códigos de barras
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BarcodeScanner onScan={fillFromScan} />
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Plus className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-blue-900">Dica</h4>
                    <p className="text-sm text-blue-700">
                      Se o produto já existir, os campos nome e peso serão preenchidos automaticamente
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <ProductForm form={form} onSubmit={onSubmit} isSubmitting={isSubmitting} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    }>
      <ProductRegistrationContent />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </Suspense>
  );
}
